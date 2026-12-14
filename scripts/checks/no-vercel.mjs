// The site left Vercel for snswserver, and the Vercel project is gone. Vercel
// config or a `process.env.VERCEL` branch is dead code that still decides
// behaviour: newsletter.ts once stored signups in /tmp whenever VERCEL was set.
import { repoFiles, read } from "../lib/repo.mjs";

export default {
  name: "no-vercel",
  audit: ["O1", "O10"],
  async run() {
    const failures = [];
    for (const file of repoFiles()) {
      if (file === "vercel.json" || file.startsWith(".vercel/")) failures.push(`${file} is Vercel config; delete it`);
      else if (/\.(ts|tsx|js|mjs)$/.test(file) && !file.startsWith("scripts/checks/") && /process\.env\.VERCEL\b/.test(read(file))) {
        failures.push(`${file} branches on process.env.VERCEL; the site no longer runs on Vercel`);
      }
    }
    return failures;
  },
};
