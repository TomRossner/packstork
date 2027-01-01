/*
 * Moves uploaded files between the server's disk (UPLOADS_DIR) and the S3-compatible bucket in S3_*, such as
 * Cloudflare R2. Every copy is checked against its MD5. Safe to run again: what's already there is skipped.
 *
 *   node --env-file=... scripts/uploads-r2.mjs copy            disk to bucket
 *   node --env-file=... scripts/uploads-r2.mjs copy --exact    the same, and takes out of the bucket what isn't on disk
 *   node --env-file=... scripts/uploads-r2.mjs backup <folder> [days]
 *        bucket to folder/current. What was deleted from the bucket stays in folder/deleted for that many days (14).
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const AT_ONCE = 8;
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };
const md5 = (bytes) => createHash("md5").update(bytes).digest("hex");

function setting(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

const Bucket = setting("S3_BUCKET");
const client = new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: setting("S3_ENDPOINT"),
  credentials: { accessKeyId: setting("S3_ACCESS_KEY_ID"), secretAccessKey: setting("S3_SECRET_ACCESS_KEY") },
  forcePathStyle: true,
});

/** Every file in the bucket: its key and MD5. */
async function inBucket() {
  const found = new Map();
  let ContinuationToken;
  do {
    const page = await client.send(new ListObjectsV2Command({ Bucket, ContinuationToken }));
    for (const object of page.Contents ?? []) found.set(object.Key, object.ETag?.replaceAll('"', ""));
    ContinuationToken = page.NextContinuationToken;
  } while (ContinuationToken);
  return found;
}

/** Every file under a folder, as keys with forward slashes. Empty when there's no such folder. */
async function onDisk(root) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true }).catch((error) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  return entries.filter((entry) => entry.isFile()).map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
}

async function each(items, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
  }));
}

/** Where a key goes under a folder. A key that would leave it is refused. */
function inside(root, key) {
  const full = path.resolve(root, key);
  if (!full.startsWith(path.resolve(root) + path.sep)) throw new Error(`Refused the key ${key}`);
  return full;
}

async function copy(exact) {
  const root = setting("UPLOADS_DIR");
  const [files, there] = await Promise.all([onDisk(root), inBucket()]);
  if (files.length === 0) throw new Error(`No files in ${root}. Nothing was changed.`);
  let copied = 0;
  await each(files, async (key) => {
    const body = await readFile(path.join(root, key));
    const sum = md5(body);
    if (there.get(key) === sum) return;
    const ContentType = TYPES[key.split(".").pop().toLowerCase()] ?? "application/octet-stream";
    await client.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType }));
    copied += 1;
  });
  let removed = 0;
  if (exact) {
    const own = new Set(files);
    await each([...there.keys()].filter((key) => !own.has(key)), async (key) => {
      await client.send(new DeleteObjectCommand({ Bucket, Key: key }));
      removed += 1;
    });
  }
  // Ask the bucket again, rather than trust that each upload went well. A file deleted from the disk meanwhile is fine.
  const after = await inBucket();
  const wrong = [];
  await each(files, async (key) => {
    const body = await readFile(path.join(root, key)).catch(() => null);
    if (body && after.get(key) !== md5(body)) wrong.push(key);
  });
  if (wrong.length > 0) throw new Error(`${wrong.length} files in the bucket don't match the disk, such as ${wrong[0]}`);
  console.log(`${files.length} files on disk, ${copied} copied now, ${removed} removed from the bucket. All of them match.`);
}

async function backup(folder, days) {
  const current = path.join(folder, "current");
  const deleted = path.join(folder, "deleted");
  const [there, have] = await Promise.all([inBucket(), onDisk(current)]);
  const gone = have.filter((key) => !there.has(key));
  // A wrong bucket or a mass deletion shouldn't empty the backup.
  if (gone.length > 20 && gone.length > have.length / 2) {
    throw new Error(`${gone.length} of ${have.length} files are gone from the bucket. The backup was left as it is. Check the bucket.`);
  }
  const own = new Set(have);
  let fetched = 0;
  // A key is never used for another file, so what's here already is the same.
  await each([...there.keys()].filter((key) => !own.has(key)), async (key) => {
    const target = inside(current, key);
    const object = await client.send(new GetObjectCommand({ Bucket, Key: key })).catch((error) => {
      if (error.name === "NoSuchKey") return null;
      throw error;
    });
    if (!object) return;
    const body = Buffer.from(await object.Body.transformToByteArray());
    if (md5(body) !== there.get(key)) throw new Error(`${key} didn't arrive whole.`);
    await mkdir(path.dirname(target), { recursive: true });
    // Under another name first, so a download cut short isn't taken for the file.
    await writeFile(`${target}.part`, body, { mode: 0o600 });
    await rename(`${target}.part`, target);
    fetched += 1;
  });
  const today = new Date().toISOString().slice(0, 10);
  for (const key of gone) {
    if (key.endsWith(".part")) {
      await rm(path.join(current, key));
      continue;
    }
    const target = inside(path.join(deleted, today), key);
    await mkdir(path.dirname(target), { recursive: true });
    await rename(path.join(current, key), target);
  }
  const oldest = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const batches = await readdir(deleted).catch(() => []);
  for (const day of batches) if (/^\d{4}-\d{2}-\d{2}$/.test(day) && day < oldest) await rm(path.join(deleted, day), { recursive: true });
  console.log(`${there.size} files in the bucket, ${fetched} new ones backed up, ${gone.length} deleted since the last backup.`);
}

const [command, ...rest] = process.argv.slice(2);
try {
  if (command === "copy") await copy(rest.includes("--exact"));
  else if (command === "backup" && rest[0]) await backup(rest[0], Number(rest[1] ?? 14));
  else throw new Error("Use: copy [--exact], or backup <folder> [days]");
} catch (error) {
  console.error(`Failed: ${error.message}`);
  process.exit(1);
}
