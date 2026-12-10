// knip finds files nothing imports, exports nothing uses, and dependencies
// nothing needs. Config is in knip.json; Next's entry points are found by
// knip's Next plugin. It does not see unused props or object fields.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { ROOT } from "../lib/repo.mjs";

export default {
  name: "dead-code",
  audit: ["D1"],
  async run() {
    const knip = spawnSync(join(ROOT, "node_modules/.bin/knip"), ["--reporter", "json", "--no-progress"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    let report;
    try {
      report = JSON.parse(knip.stdout);
    } catch {
      return [`knip did not report (exit ${knip.status}): ${knip.stderr.trim() || knip.stdout.trim()}`];
    }

    const failures = [];
    for (const issue of report.issues) {
      for (const [kind, found] of Object.entries(issue)) {
        if (!Array.isArray(found)) continue;
        for (const item of found) {
          const where = item.line ? `${issue.file}:${item.line}` : issue.file;
          failures.push(kind === "files" ? `${where} is imported by nothing` : `${where}: ${item.name} (knip: ${kind})`);
        }
      }
    }
    return failures;
  },
};
