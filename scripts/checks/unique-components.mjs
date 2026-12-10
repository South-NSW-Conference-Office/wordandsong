// A component is defined once. SectionDivider was once defined three times,
// in components/ui and as local copies in two files, and the copies drifted.
// Import the shared one; wrap it if a caller needs something different.
import { read, repoFiles } from "../lib/repo.mjs";

// Route files name their default export by convention, and nothing imports it.
const ROUTE_FILE = /\/(page|layout|template|loading|error|global-error|not-found|default)\.tsx$/;
const DECLARATION = /^\s*(?:export\s+)?(?:default\s+)?(?:function\s+([A-Z]\w*)\s*\(|const\s+([A-Z]\w*)\s*(?::[^=]+)?=\s*(?:\(|function\b|React\.memo|memo|forwardRef))/gm;

export default {
  name: "unique-components",
  audit: ["F15"],
  async run() {
    const definedIn = new Map();
    for (const file of repoFiles().filter((f) => f.startsWith("src/") && f.endsWith(".tsx") && !ROUTE_FILE.test(f))) {
      for (const match of read(file).matchAll(DECLARATION)) {
        const name = match[1] ?? match[2];
        definedIn.set(name, [...(definedIn.get(name) ?? []), file]);
      }
    }
    return [...definedIn]
      .filter(([, files]) => files.length > 1)
      .map(([name, files]) => `${name} is defined in ${files.length} places: ${files.join(", ")}`);
  },
};
