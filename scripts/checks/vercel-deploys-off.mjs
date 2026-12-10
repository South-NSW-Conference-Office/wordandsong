// The site deploys from GHCR to snswserver, not from Vercel, yet a Vercel
// integration attached to the repository built a preview of every push and
// posted its result as a check on every PR. vercel.json's
// `git.deploymentEnabled: false` tells Vercel to deploy no branch. An object
// there turns branches off one by one and leaves every unnamed branch on.
// Schema: https://openapi.vercel.sh/vercel.json
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, read } from "../lib/repo.mjs";

export default {
  name: "vercel-deploys-off",
  audit: ["O1"],
  async run() {
    if (!existsSync(join(ROOT, "vercel.json"))) return ["vercel.json is missing, so Vercel deploys every branch"];
    let config;
    try {
      config = JSON.parse(read("vercel.json"));
    } catch (err) {
      return [`vercel.json does not parse: ${err.message}`];
    }
    const enabled = config.git?.deploymentEnabled;
    return enabled === false ? [] : [`vercel.json sets git.deploymentEnabled to ${JSON.stringify(enabled)}; set it to false`];
  },
};
