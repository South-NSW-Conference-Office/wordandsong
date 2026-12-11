// The ESLint CLI's flat config. eslint-config-next 15 and the project's own
// eslint/*.json are still in .eslintrc form, so FlatCompat loads them.
// scripts/checks/eslint-cli.mjs fails if a rule they switch on stops applying.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

export default [
  { ignores: [".next/", "node_modules/", "next-env.d.ts"] },
  ...compat.extends(
    "next/core-web-vitals",
    "next/typescript",
    "./eslint/cleanup.json",
    "./eslint/server.json",
    "./eslint/frontend.json",
    "./eslint/perf.json"
  ),
];
