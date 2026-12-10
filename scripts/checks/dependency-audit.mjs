// No production dependency may carry a high or critical advisory. What ships
// is what package-lock.json resolves, and npm audit sends that tree to the
// registry's advisory database, so this fails, rather than passes, when the
// registry cannot be reached. `npm audit --omit=dev` lists the advisories.
import { spawnSync } from "node:child_process";
import { ROOT } from "../lib/repo.mjs";

const BLOCKING = new Set(["high", "critical"]);

export default {
  name: "dependency-audit",
  audit: ["S4"],
  async run() {
    const npm = spawnSync("npm", ["audit", "--omit=dev", "--json"], { cwd: ROOT, encoding: "utf8" });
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
