// Runs every scripts/checks/*.mjs. Each one default-exports
//   { name, audit: ["X1"], run: async () => string[] }
// where `name` is its file name and run() resolves to failure messages (none
// means pass). `npm run check -- <name> ...` runs only the named checks.
import { readdirSync } from "node:fs";

const dir = new URL("./checks/", import.meta.url);
const only = process.argv.slice(2);
let failed = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith(".mjs")).sort()) {
  const { default: check } = await import(new URL(file, dir));
  if (only.length > 0 && !only.includes(check.name)) continue;

  const failures = await check.run();
  const label = check.audit.length > 0 ? `${check.name} [${check.audit.join(", ")}]` : check.name;
  if (failures.length === 0) {
    console.log(`PASS ${label}`);
    continue;
  }
  failed++;
  console.log(`FAIL ${label}`);
  for (const message of failures) console.log(`  - ${message}`);
}

if (failed > 0) {
  console.log(`\n${failed} check(s) failed.`);
  process.exit(1);
}
