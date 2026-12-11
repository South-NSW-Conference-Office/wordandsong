// Every file in public/, and every binary under src/, is referenced from the
// code. An unreferenced one still ships in the image and can still be fetched,
// and nobody can tell whether it is safe to delete.
import { basename } from "node:path";
import { read, repoFiles } from "../lib/repo.mjs";

const BINARY = /\.(png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|mp4|webm|mp3|pdf)$/i;
const TEXT = /\.(tsx?|jsx?|mjs|cjs|css|json|webmanifest|xml|txt|html)$/i;

// Served by Next.js or by browsers from their names alone.
const BY_CONVENTION = [
  /^src\/app\/(.+\/)?(favicon|icon\d*|apple-icon\d*|opengraph-image\d*|twitter-image\d*)\.\w+$/,
  /^public\/(robots\.txt|sitemap\.xml|favicon\.ico|manifest\.(json|webmanifest))$/,
  /^public\/\.well-known\//,
];

export default {
  name: "unused-assets",
  audit: ["D2"],
  async run() {
    const files = repoFiles();
    const code = files
      .filter((f) => (f.startsWith("src/") || f.startsWith("public/") || f === "next.config.mjs") && TEXT.test(f))
      .map((f) => ({ file: f, text: read(f) }));
    const mentions = (needle, self) => code.some(({ file, text }) => file !== self && text.includes(needle));

    return files
      .filter((f) => f.startsWith("public/") || (f.startsWith("src/") && BINARY.test(f)))
      .filter((f) => !BY_CONVENTION.some((pattern) => pattern.test(f)))
      .filter((f) => !mentions(f.startsWith("public/") ? f.slice("public".length) : basename(f), f))
      .map((f) => `${f} is referenced by nothing in src/, public/ or next.config.mjs`);
  },
};
