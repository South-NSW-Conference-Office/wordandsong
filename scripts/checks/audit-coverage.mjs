// Every finding in docs/audit-2026-12.md names checks that exist and that
// declare its ID, so the registry cannot claim coverage nobody wrote.
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, read } from "../lib/repo.mjs";

// Rows still waiting for their PR may say `pending`. The last PR of the audit
// set this to false, so every row must name its PR and a real check.
const ALLOW_PENDING = false;

const REGISTRY = "docs/audit-2026-12.md";
const require = createRequire(import.meta.url);

function registryRows() {
  return read(REGISTRY)
    .split("\n")
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .filter((cells) => /^[A-Z]\d+$/.test(cells[1] ?? ""))
    .map(([, id, , fixedIn, check]) => ({ id, fixedIn, check }));
}

/** Rule ids switched on (not "off" / 0) in any eslint/*.json. */
function enabledEslintRules() {
  const enabled = new Set();
  for (const file of readdirSync(join(ROOT, "eslint")).filter((f) => f.endsWith(".json"))) {
    const { rules = {} } = JSON.parse(read(`eslint/${file}`));
    for (const [rule, setting] of Object.entries(rules)) {
      const severity = Array.isArray(setting) ? setting[0] : setting;
      if (severity !== "off" && severity !== 0) enabled.add(rule);
    }
  }
  return enabled;
}

async function repoChecks() {
  const checks = new Map();
  for (const file of readdirSync(join(ROOT, "scripts/checks")).filter((f) => f.endsWith(".mjs"))) {
    const { default: check } = await import(pathToFileURL(join(ROOT, "scripts/checks", file)));
    checks.set(file, check);
  }
  return checks;
}

function pluginRules() {
  const dir = join(ROOT, "eslint/plugin/rules");
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir)
      .filter((f) => f.endsWith(".js"))
      .map((f) => [basename(f, ".js"), require(join(dir, f))])
  );
}

/** IDs named in the describe() titles of a smoke test file. */
function smokeIds(file) {
  const titles = [...read(file).matchAll(/describe\(\s*["'`]([^"'`]*)/g)].map((m) => m[1]);
  return new Set(titles.flatMap((title) => title.match(/\b[A-Z]\d+\b/g) ?? []));
}

export default {
  name: "audit-coverage",
  audit: [],
  async run() {
    const failures = [];
    const rows = registryRows();
    const ids = new Set(rows.map((row) => row.id));
    const checks = await repoChecks();
    const rules = pluginRules();
    const enabled = enabledEslintRules();

    if (rows.length === 0) failures.push(`${REGISTRY} has no rows`);
    if (ids.size !== rows.length) failures.push(`${REGISTRY} lists an ID twice`);

    for (const { id, fixedIn, check } of rows) {
      if (!fixedIn) failures.push(`${id}: "Fixed in" is empty`);
      const pending = [fixedIn, check].some((cell) => /^pending\b/.test(cell));
      if (pending && !ALLOW_PENDING) failures.push(`${id}: still pending`);
      if (/^pending\b/.test(check)) continue;
      const names = [...check.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      if (names.length === 0) failures.push(`${id}: Check names nothing`);

      for (const name of names) {
        const where = `${id}: \`${name}\``;
        if (name.startsWith("checks/")) {
          const repoCheck = checks.get(name.slice("checks/".length));
          if (!repoCheck) failures.push(`${where} is not a file in scripts/checks/`);
          else if (!repoCheck.audit.includes(id)) failures.push(`${where} does not list ${id} in its audit`);
        } else if (name.startsWith("smoke/")) {
          const file = `scripts/${name}`;
          if (!name.endsWith(".test.mjs") || !existsSync(join(ROOT, file))) {
            failures.push(`${where} is not a test file in scripts/smoke/`);
          } else if (!smokeIds(file).has(id)) {
            failures.push(`${where} has no describe() title naming ${id}`);
          }
        } else if (name.startsWith("wordandsong/")) {
          const rule = rules.get(name.slice("wordandsong/".length));
          if (!rule) failures.push(`${where} is not a rule in eslint/plugin/rules/`);
          else if (!rule.meta?.docs?.audit?.includes(id)) failures.push(`${where} does not list ${id} in meta.docs.audit`);
          if (!enabled.has(name)) failures.push(`${where} is not enabled in eslint/*.json`);
        } else if (!enabled.has(name)) {
          failures.push(`${where} is not a check file, smoke test, or ESLint rule enabled in eslint/*.json`);
        }
      }
    }

    // The reverse direction: whatever claims an audit ID must name a real one.
    for (const [file, repoCheck] of checks) {
      if (repoCheck.name !== basename(file, ".mjs")) {
        failures.push(`scripts/checks/${file} is named "${repoCheck.name}"; name it after its file`);
      }
      for (const id of repoCheck.audit) {
        if (!ids.has(id)) failures.push(`scripts/checks/${file} claims ${id}, which is not in ${REGISTRY}`);
      }
    }
    for (const [name, rule] of rules) {
      for (const id of rule.meta?.docs?.audit ?? []) {
        if (!ids.has(id)) failures.push(`wordandsong/${name} claims ${id}, which is not in ${REGISTRY}`);
      }
    }
    return failures;
  },
};
