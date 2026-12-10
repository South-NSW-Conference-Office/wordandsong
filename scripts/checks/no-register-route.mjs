// /api/register took anonymous posts and mailed their fields to staff
// unescaped. It was deleted in #5; the site takes applications through a
// Google Form.
import { repoFiles } from "../lib/repo.mjs";

export default {
  name: "no-register-route",
  audit: ["S2"],
  async run() {
    return repoFiles()
      .filter((file) => file.startsWith("src/app/api/register/"))
      .map((file) => `${file} brings back /api/register; applications go through the Google Form`);
  },
};
