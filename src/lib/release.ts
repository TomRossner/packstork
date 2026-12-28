import path from "node:path";

/** The deploy that's running: its folder's name (deploy/deploy.sh makes releases/<timestamp>), or "dev". */
export function release() {
  const folder = path.basename(process.cwd());
  return /^\d{14}$/.test(folder) ? folder : "dev";
}
