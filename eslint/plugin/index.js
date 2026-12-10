// The project's own ESLint rules. Every rules/<name>.js is the rule
// `wordandsong/<name>`, and lists the audit IDs it covers in meta.docs.audit.
const fs = require("node:fs");
const path = require("node:path");

const dir = path.join(__dirname, "rules");

module.exports = {
  rules: Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith(".js"))
      .map((file) => [path.basename(file, ".js"), require(path.join(dir, file))])
  ),
};
