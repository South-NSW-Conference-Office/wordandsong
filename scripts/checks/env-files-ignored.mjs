// Secrets live in .env files: deploy/.env.wordandsong on the server, a .env or
// .env.local on a developer's machine. git must ignore each of them wherever it
// sits, and still track the *.example templates that document them.
import { execFileSync } from "node:child_process";
import { ROOT, repoFiles } from "../lib/repo.mjs";

const SECRETS = [".env", ".env.local", ".env.production", ".env.development.local", "deploy/.env", "deploy/.env.wordandsong", "src/.env"];
const TEMPLATES = [".env.example", "deploy/.env.wordandsong.example"];
const ENV_FILE = /(^|\/)\.env(\.[^/]*)?$/;

/** Whether git would ignore `path`, tracked or not. */
function ignored(path) {
  try {
    execFileSync("git", ["check-ignore", "--no-index", "--quiet", path], { cwd: ROOT });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw err;
  }
}

export default {
  name: "env-files-ignored",
  audit: ["S12"],
  async run() {
    const failures = [];
    for (const path of SECRETS) {
      if (!ignored(path)) failures.push(`.gitignore does not ignore ${path}`);
    }
    for (const path of TEMPLATES) {
      if (ignored(path)) failures.push(`.gitignore ignores the template ${path}`);
    }
    for (const path of repoFiles().filter((f) => ENV_FILE.test(f) && !f.endsWith(".example"))) {
      failures.push(`${path} is tracked or would be committed`);
    }
    return failures;
  },
};
