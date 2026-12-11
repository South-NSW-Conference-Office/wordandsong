// The site's URL space as src/app and public/ define it. Shared by the checks
// that validate paths named in code and in docs.
import { dirname } from "node:path";
import { repoFiles } from "./repo.mjs";

// Filesystem roots that read like routes in prose (`/tmp`, `/app/data`).
export const NOT_ROUTES = new Set(["tmp", "etc", "opt", "usr", "var", "home", "app", "public", "dev", "proc", "bin"]);

/** "src/app/(site)/sabbatical/page.tsx" -> "/sabbatical" */
function routeOf(file) {
  const segments = dirname(file).split("/").slice(2).filter((s) => !/^\(.*\)$/.test(s));
  return "/" + segments.join("/");
}

function routePattern(route) {
  const source = route.replace(/\[\.\.\.[^\]]+\]/g, ".+").replace(/\[[^\]]+\]/g, "[^/]+");
  return new RegExp(`^${source}$`);
}

export function siteRoutes(files = repoFiles()) {
  const routes = (kind) =>
    files
      .filter((f) => new RegExp(`^src/app/(.+/)?${kind}\\.(tsx?|jsx?)$`).test(f))
      .map((file) => ({ file, route: routeOf(file), pattern: routePattern(routeOf(file)) }));
  const pages = routes("page");
  // Metadata routes (robots.ts serves /robots.txt) answer like API routes.
  const metadata = files
    .map((file) => file.match(/^src\/app\/(robots|sitemap|manifest)\.(tsx?|jsx?)$/)?.[1])
    .filter(Boolean)
    .map((name) => `/${name}.${{ robots: "txt", sitemap: "xml", manifest: "webmanifest" }[name]}`)
    .map((route) => ({ route, pattern: new RegExp(`^${route.replace(".", "\\.")}$`) }));
  const apis = [...routes("route"), ...metadata];
  const publicFiles = files.filter((f) => f.startsWith("public/")).map((f) => f.slice("public".length));
  const known = [...pages, ...apis].map((r) => r.route).concat(publicFiles);

  return {
    /** The page that serves `path`, if one does. */
    page: (path) => pages.find(({ pattern }) => pattern.test(path)),
    /** Whether `path` is a page, an API route, a file in public/, or a prefix of one. */
    exists: (path) =>
      [...pages, ...apis].some(({ pattern }) => pattern.test(path)) ||
      publicFiles.includes(path) ||
      known.some((k) => k.startsWith(`${path}/`)),
  };
}
