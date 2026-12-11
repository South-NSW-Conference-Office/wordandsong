// `next lint` is deprecated in Next 15.5 and removed in Next 16, and it only
// ran ESLint 9 in its legacy .eslintrc mode. `npm run lint` now runs the ESLint
// CLI on eslint.config.mjs. This fails if the script goes back to `next lint`,
// or if the flat config stops applying a rule that eslint/*.json switches on,
// since the audit registry counts those rules as live checks.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ESLint } from "eslint";
import { ROOT, read } from "../lib/repo.mjs";

// A site file: eslint/frontend.json switches some rules off under src/app/dashboard/.
const SAMPLE = "src/app/(site)/page.tsx";

const isOn = (setting) => {
  const severity = Array.isArray(setting) ? setting[0] : setting;
  return severity !== "off" && severity !== 0;
};

export default {
  name: "eslint-cli",
  audit: ["O9"],
  async run() {
    const failures = [];
    const lint = JSON.parse(read("package.json")).scripts?.lint ?? "";
    if (!/^eslint\b/.test(lint)) failures.push(`package.json's lint script is "${lint}"; run the ESLint CLI`);

    let applied;
    try {
      applied = (await new ESLint({ cwd: ROOT }).calculateConfigForFile(SAMPLE))?.rules ?? {};
    } catch (err) {
      return [...failures, `ESLint cannot resolve a config for ${SAMPLE}: ${err.message.split("\n")[0]}`];
    }
    for (const file of readdirSync(join(ROOT, "eslint")).filter((f) => f.endsWith(".json"))) {
      for (const [rule, setting] of Object.entries(JSON.parse(read(`eslint/${file}`)).rules ?? {})) {
        if (isOn(setting) && !isOn(applied[rule] ?? "off")) {
          failures.push(`eslint/${file} switches on ${rule}, but ESLint does not apply it to ${SAMPLE}`);
        }
      }
    }
    return failures;
  },
};
