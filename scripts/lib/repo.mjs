// Shared by the repo checks in scripts/checks/.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** Files git tracks or would track (ignored files excluded), relative to ROOT. */
export function repoFiles() {
  return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\n")
    .filter((file) => file && existsSync(join(ROOT, file)));
}

export function read(file) {
  return readFileSync(join(ROOT, file), "utf8");
}
