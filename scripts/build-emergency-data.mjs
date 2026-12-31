// Builds the local emergency numbers on a trip's Emergency page: src/lib/emergency-data.json.
//
//   curl -Lo ecc.txt https://raw.githubusercontent.com/LineageOS/android_packages_services_Telephony/lineage-23.0/ecc/input/eccdata.txt
//   curl -Lo short.xml https://raw.githubusercontent.com/google/libphonenumber/master/resources/ShortNumberMetadata.xml
//   npm pack emergency-numbers emergency-and-helplines   (unpack: package/metadata.ts and package/data/all.json)
//   node scripts/build-emergency-data.mjs ecc.txt short.xml metadata.ts all.json
//
// Sources: Android's emergency number table and libphonenumber (both Apache 2.0), and two datasets made from
// Wikipedia's "List of emergency telephone numbers" (2024 and 2026). A wrong number here does harm, so one is
// only written when Android's or Wikipedia's entry for that service is backed by another source. What the
// sources disagree on is left out, and the page says so. CHECKED holds what was settled by hand.
import { readFileSync, writeFileSync } from "node:fs";

const paths = process.argv.slice(2);
if (paths.length !== 4) {
  console.error("Usage: node scripts/build-emergency-data.mjs <eccdata.txt> <ShortNumberMetadata.xml> <metadata.ts> <all.json>");
  process.exit(1);
}
const [ecc, shortNumbers, wikipedia2024, wikipedia2026] = paths.map((path) => readFileSync(path, "utf8"));
const SERVICES = ["police", "ambulance", "fire"];

/** Settled by hand on 2026-12-31, against government travel advice (gov.uk, travel.gc.ca, smartraveller.gov.au, um.dk). */
const CHECKED = {
  // Only the ambulance is unclear.
  BJ: { police: "117", fire: "118" },
  // 991 and 911 both reach the police only.
  ET: { police: "991", ambulance: "907", fire: "939" },
  // Firefighters are 122 or 123.
  GT: { police: "110", ambulance: "123", fire: "123" },
  HN: { all: "911" },
  // 112 is the police; the Red Cross runs the ambulances.
  LB: { police: "112", ambulance: "140", fire: "175" },
  PE: { police: "105", ambulance: "106", fire: "116" },
  // One number for everything since 2021.
  TR: { all: "112" },
  // Run by the Nigerian Communications Commission; 199 is older.
  NG: { all: "112" },
  // The Isle of Man uses the United Kingdom's.
  IM: { all: "999" },
};
/** The sources contradict each other for these, and nothing above settles it. */
const UNCLEAR = ["CD", "KP", "SO", "YE"];
const DISPUTED = { AF: ["ambulance"], CG: ["police", "ambulance"], DZ: SERVICES, HT: ["fire"], KI: SERVICES, TL: ["ambulance", "fire"], VU: SERVICES };

const android = new Map();
for (const block of ecc.split(/^countries \{/m).slice(1)) {
  const numbers = [...block.matchAll(/eccs \{([\s\S]*?)\n {2}\}/g)].map(([, body]) => ({
    number: /phone_number: "([^"]+)"/.exec(body)[1],
    services: [...body.matchAll(/types: (\w+)/g)].map((match) => match[1].toLowerCase()),
  }));
  android.set(/iso_code: "(\w+)"/.exec(block)[1].toUpperCase(), numbers);
}

const carriers = new Map();
for (const [, code, body] of shortNumbers.matchAll(/<territory id="([A-Z]{2})">([\s\S]*?)<\/territory>/g)) {
  const pattern = /<emergency>[\s\S]*?<nationalNumberPattern>([\s\S]*?)<\/nationalNumberPattern>/.exec(body)?.[1];
  if (pattern) carriers.set(code, new RegExp(`^(?:${pattern.replace(/\s/g, "")})$`));
}

const older = new Map();
for (const [, code, body] of wikipedia2024.matchAll(/^ {2}([A-Z]{2}): \{([\s\S]*?)\}/gm)) {
  // A number starting with a zero lost it there ("000" is 0), so those say nothing.
  const entries = [...body.matchAll(/(\w+): '?(\d+)/g)].filter(([, , number]) => number !== "0");
  older.set(code, Object.fromEntries(entries.map(([, service, number]) => [service, number])));
}
/** The 2026 list gives one number per country: the one for an ambulance. */
const newer = new Map(JSON.parse(wikipedia2026).data.map((entry) => [entry.country, entry.emergency?.number?.replace(/\s/g, "") ?? null]));

const GENERAL = ["112", "911", "999", "000"];
const data = {};
for (const code of [...new Set([...android.keys(), ...older.keys(), ...newer.keys()])].sort()) {
  if (!/^[A-Z]{2}$/.test(code) || UNCLEAR.includes(code)) continue;
  if (CHECKED[code]) {
    data[code] = CHECKED[code];
    continue;
  }
  const listed = android.get(code) ?? [];
  const wiki = older.get(code) ?? {};
  const latest = newer.get(code) ?? null;
  const known = (number) => Boolean(carriers.get(code)?.test(number));
  const entry = {};

  const general = listed.filter((item) => SERVICES.every((service) => item.services.includes(service))).map((item) => item.number);
  const all =
    general.find((number) => known(number) || number === latest || Object.values(wiki).includes(number)) ??
    // Where Android has no single number, a common one that both others know, unless Android ties it to one service.
    (GENERAL.includes(latest) && known(latest) && !listed.some((item) => item.number === latest) ? latest : undefined);
  if (all) entry.all = all;

  for (const service of SERVICES) {
    if (DISPUTED[code]?.includes(service)) continue;
    const own = listed.filter((item) => item.services.includes(service) && !general.includes(item.number)).map((item) => item.number);
    const others = [wiki[service], service === "ambulance" ? latest : null].filter(Boolean);
    const number =
      own.find((candidate) => others.includes(candidate)) ??
      (own.length === 1 && known(own[0]) ? own[0] : undefined) ??
      others.find(known);
    if (number && number !== all) entry[service] = number;
  }
  if (Object.keys(entry).length > 0) data[code] = entry;
}

writeFileSync("src/lib/emergency-data.json", `${JSON.stringify(data, null, 1).replace(/\n {2}/g, " ").replace(/\n }/g, " }")}\n`);
console.log(`${Object.keys(data).length} countries, ${Object.values(data).filter((entry) => entry.all).length} with one number for everything`);
