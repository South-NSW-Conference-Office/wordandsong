// Paths named in src/ resolve, and comments do not say a component appears on
// a page that no longer renders it. Both kinds of drift outlived the
// single-page rebuild: comments described /about, /worship and /watch as live,
// and ApplySection said /sabbatical rendered it long after that stopped.
//
// 1. Every path like `/sabbatical` or `/images/x.jpg` in a comment or string
//    under src/ is a page, an API route, a file in public/, or a prefix of
//    one (`/api/dashboard`). A redirect source does not count: link to where
//    it redirects.
// 2. A comment in a component under src/components that names a page must
//    sit in a file that page renders, through its own imports or its layouts'.
import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT, read, repoFiles } from "../lib/repo.mjs";
import { NOT_ROUTES, siteRoutes } from "../lib/routes.mjs";

const MENTION = /(?<=^|[\s"'`(])\/[a-z][\w.-]*(?:\/[\w[\].-]+)*/g;
const REGEX_FLAGS = /^\/[dgimsuy]+$/;
const COMMENT = /\/\*[\s\S]*?\*\/|(?<![:"'`\w])\/\/[^\n]*/g;
const IMPORT = /(?:from\s+|import\s*\(?\s*)["']([^"']+)["']/g;

function resolveImport(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = join("src", spec.slice(2));
  else if (spec.startsWith(".")) base = join(dirname(from), spec);
  else return null;
  const candidates = ["", ".ts", ".tsx", ".js", ".mjs", "/index.ts", "/index.tsx"].map((ext) => base + ext);
  return candidates.find((c) => statSync(join(ROOT, c), { throwIfNoEntry: false })?.isFile()) ?? null;
}

export default {
  name: "route-mentions",
  audit: ["F13"],
  async run() {
    const files = repoFiles();
    const source = files.filter((f) => f.startsWith("src/") && /\.(tsx?|jsx?|mjs|css)$/.test(f));
    const routes = siteRoutes(files);

    const imports = new Map(
      source.map((file) => [
        file,
        [...read(file).matchAll(IMPORT)].map((m) => resolveImport(file, m[1])).filter(Boolean),
      ])
    );
    /** Every module a page renders: its own import tree and its layouts'. */
    function rendered(pageFile) {
      const roots = [pageFile];
      for (let dir = dirname(pageFile); dir.startsWith("src/app"); dir = dirname(dir)) {
        const layout = ["tsx", "ts", "jsx", "js"].map((ext) => `${dir}/layout.${ext}`).find((f) => imports.has(f));
        if (layout) roots.push(layout);
      }
      const seen = new Set();
      const visit = (file) => {
        if (seen.has(file)) return;
        seen.add(file);
        for (const next of imports.get(file) ?? []) visit(next);
      };
      roots.forEach(visit);
      return seen;
    }

    const failures = [];
    for (const file of source) {
      const text = read(file);
      const comments = [...text.matchAll(COMMENT)].map((m) => [m.index, m.index + m[0].length]);
      const inComment = (index) => comments.some(([start, end]) => index >= start && index < end);
      const lineOf = (index) => text.slice(0, index).split("\n").length;

      for (const match of text.matchAll(MENTION)) {
        const path = match[0].replace(/[/.]+$/, "");
        if (REGEX_FLAGS.test(path) || NOT_ROUTES.has(path.split("/")[1])) continue;
        const where = `${file}:${lineOf(match.index)}`;

        if (!routes.exists(path)) {
          failures.push(`${where} names ${path}, which is not a page, an API route or a file in public/`);
          continue;
        }
        const page = routes.page(path);
        if (page && inComment(match.index) && file.startsWith("src/components/") && !rendered(page.file).has(file)) {
          failures.push(`${where}: a comment names ${path}, but ${path} does not render this file`);
        }
      }
    }
    return failures;
  },
};
