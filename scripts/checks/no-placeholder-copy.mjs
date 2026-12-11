// Stand-in copy has been marked PLACEHOLDER in this codebase, and /about once
// served such copy as the ministry's own story. Nothing so marked ships.
import { read, repoFiles } from "../lib/repo.mjs";

const MARKERS = /\bPLACEHOLDER\b|[Ll]orem ipsum/;

export default {
  name: "no-placeholder-copy",
  audit: ["F4"],
  async run() {
    const failures = [];
    for (const file of repoFiles().filter((f) => f.startsWith("src/") && /\.(tsx?|mdx?)$/.test(f))) {
      read(file)
        .split("\n")
        .forEach((line, i) => {
          if (MARKERS.test(line)) {
            failures.push(`${file}:${i + 1} is marked as placeholder copy; ship the real copy or nothing`);
          }
        });
    }
    return failures;
  },
};
