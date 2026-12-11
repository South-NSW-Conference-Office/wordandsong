// CLAUDE.md and README.md are what a newcomer, or an agent, reads first, and
// both drifted: CLAUDE.md named files and routes that had been deleted, and the
// README was create-next-app's. This fails when either names, in backticks, a
// repo file or a URL path that does not exist.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { ROOT, read, repoFiles } from "../lib/repo.mjs";
import { NOT_ROUTES, siteRoutes } from "../lib/routes.mjs";

const DOCS = ["CLAUDE.md", "README.md"];
const FILE_EXTENSION = /\.(tsx?|jsx?|mjs|cjs|json|ya?ml|md|css|html|txt|pdf|png|jpe?g|mp4|woff2?|ico|sh)$/;
const TOP_LEVEL = new Set(["src", "public", "docs", "deploy", "scripts", "eslint", ".github", "app", "components", "content", "lib"]);

function isIgnored(path) {
  try {
    execFileSync("git", ["check-ignore", "-q", path], { cwd: ROOT });
    return true;
  } catch {
    return false;
  }
}

/** Words inside backticks, outside fenced code blocks: `POST /api/x` gives two. */
function backticked(markdown) {
  return markdown
    .replace(/^```[\s\S]*?^```/gm, (block) => block.replace(/[^\n]/g, ""))
    .split("\n")
    .flatMap((line, i) =>
      [...line.matchAll(/`([^`\n]+)`/g)].flatMap((m) => m[1].split(/\s+/).map((text) => ({ text, line: i + 1 })))
    );
}

export default {
  name: "docs-drift",
  audit: ["F17"],
  async run() {
    const failures = [];
    const files = repoFiles();
    const routes = siteRoutes(files);
    const { default: nextConfig } = await import(pathToFileURL(join(ROOT, "next.config.mjs")));
    const redirected = new Set((await (nextConfig.redirects?.() ?? [])).map((r) => r.source));

    const fileExists = (path) =>
      files.some((f) => f === path || f.endsWith(`/${path}`) || f.startsWith(`${path}/`) || f.includes(`/${path}/`));

    const readme = read("README.md");
    if (/create-next-app|bootstrapped with/i.test(readme)) {
      failures.push("README.md is still create-next-app's boilerplate");
    }

    for (const doc of DOCS) {
      for (const { text, line } of backticked(read(doc))) {
        const where = `${doc}:${line}`;
        if (!text || /[<>=*@?]/.test(text) || text.startsWith("..") || text.startsWith("#")) continue;

        if (text.startsWith("/")) {
          const path = text.replace(/[#?].*$/, "").replace(/(.)\/$/, "$1");
          if (NOT_ROUTES.has(path.split("/")[1])) continue;
          if (path !== "/" && !routes.exists(path) && !redirected.has(path)) {
            failures.push(`${where} names ${text}, which is not a page, API route, redirect or file in public/`);
          }
          continue;
        }

        const path = text.replace(/\/$/, "");
        const looksLikePath = FILE_EXTENSION.test(path) || (path.includes("/") && TOP_LEVEL.has(path.split("/")[0]));
        if (looksLikePath && !fileExists(path) && !isIgnored(path)) {
          failures.push(`${where} names ${text}, which is not in the repository`);
        }
      }
    }
    return failures;
  },
};
