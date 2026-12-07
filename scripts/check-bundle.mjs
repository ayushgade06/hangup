// Fails if server-only prompt text leaked into the client bundle. Run after `next build`.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const SENTINEL = "HANGUP_SERVER_ONLY_SENTINEL";
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const hits = walk(".next/static").filter((f) => readFileSync(f, "utf8").includes(SENTINEL));
if (hits.length) {
  console.error("Server-only prompt text found in client bundle:", hits);
  process.exit(1);
}
console.log("OK: no server-only prompt text in .next/static");
