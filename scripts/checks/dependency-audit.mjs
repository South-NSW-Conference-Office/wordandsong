// No dependency may carry a high or critical advisory: not a production one,
// which ships, and not a development one, which runs in CI, in the image build
// and on every developer's machine. npm audit sends the tree
// package-lock.json resolves to the registry's advisory database, so this
// fails, rather than passes, when the registry cannot be reached. `npm audit`
// lists the advisories.
import { spawnSync } from "node:child_process";
import { ROOT } from "../lib/repo.mjs";

const BLOCKING = new Set(["high", "critical"]);

export default {
  name: "dependency-audit",
  audit: ["S4", "O3"],
  async run() {
    const npm = spawnSync("npm", ["audit", "--json"], { cwd: ROOT, encoding: "utf8" });
    let report;
    try {
      report = JSON.parse(npm.stdout);
    } catch {
      return [`npm audit did not report (exit ${npm.status}): ${npm.stderr.trim() || npm.stdout.trim()}`];
    }
    if (!report.vulnerabilities) {
      return [`npm audit failed: ${report.error?.summary ?? report.message ?? npm.stderr.trim()}`];
    }

    return Object.values(report.vulnerabilities)
      .filter(({ severity }) => BLOCKING.has(severity))
      .map(({ name, range, severity, via }) => {
        const own = via.filter((v) => typeof v === "object").length;
        const through = via.filter((v) => typeof v === "string");
        const sources = [own > 0 && `${own} ${own === 1 ? "advisory" : "advisories"}`, through.length > 0 && `via ${through.join(", ")}`];
        return `${name} ${range} is ${severity}: ${sources.filter(Boolean).join(", ")}`;
      });
  },
};
