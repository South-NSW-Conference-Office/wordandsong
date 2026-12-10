// The site's colours are the four in tailwind.config.ts (forest, cream,
// charcoal, gold) plus white and black, and its text has to be readable on the
// ground it sits on. This rule checks both.
//
// Off-palette (F14): any Tailwind default colour (`text-gray-500`,
// `bg-red-500`), arbitrary colour (`text-[#4a5a3a]`) or hex literal other
// than the palette's (`stroke="#4a5a3a"`).
//
// Contrast (F6): every text colour in a JSX className, against its ground, by
// WCAG 2 contrast computed from the palette's hex values: 4.5:1, or 3:1 for
// large text (24px, or 18.66px bold, at the className's smallest size). The
// ground is the className's own `bg-*`, else the nearest enclosing element in
// the file that sets one (`<Section band>` paints forest). With neither, light
// text is taken to sit on forest and other text on the cream page: the lighter
// dark ground and the darker light ground, so the worst case either way. Text
// laid over an image or video in the same file is skipped: its ground is the
// picture, which no class describes.
//
// What that works out to:
//   charcoal text: /65 or more on cream (/60 is 4.38:1), /60 or more on white
//   white text: /55 or more on forest (/50 is 4.26:1)
//   gold text: large only, and only on forest (4.496:1) or charcoal; on cream
//     it is 2.32:1
//   text on gold: charcoal (6.6:1), not white (2.6:1)
const fs = require("node:fs");
const path = require("node:path");
const tailwind = require("tailwindcss/colors");

const config = fs.readFileSync(path.join(__dirname, "../../../tailwind.config.ts"), "utf8");
const PALETTE = {
  ...Object.fromEntries([...config.matchAll(/(\w+):\s*"(#[0-9a-fA-F]{6})"/g)].map((m) => [m[1], m[2]])),
  white: "#ffffff",
  black: "#000000",
};
const ALLOWED_HEX = new Set([...Object.values(PALETTE), "#fff", "#000"].map((hex) => hex.toLowerCase()));
const KEYWORDS = new Set(["transparent", "current", "inherit"]);
const DEFAULT_NAMES = new Set(
  "slate gray zinc neutral stone red orange amber yellow lime green emerald teal cyan sky blue indigo violet purple fuchsia pink rose".split(" ")
);

const COLOR_UTILITY =
  /^(text|bg|border(?:-[xytrblse])?|divide|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|placeholder|caret|accent|shadow)-(.+)$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const MEDIA = new Set(["Image", "img", "picture", "video", "iframe"]);
const SIZES = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60 };

function rgb(hex) {
  const full = hex.length === 4 ? hex.replace(/\w/g, (c) => c + c) : hex;
  return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16));
}

function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

const over = (top, alpha, bottom) => top.map((c, i) => c * alpha + bottom[i] * (1 - alpha));

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * `text-charcoal/45` -> { kind: "text", name: "charcoal", rgb, alpha: 0.45 }.
 * Null for anything that is not a colour utility (`text-lg`, `border-b`).
 */
function parseColor(token) {
  const utility = token.split(":").pop().replace(/^!/, "");
  const match = utility.match(COLOR_UTILITY);
  if (!match) return null;
  const [, kind, value] = match;
  const [color, opacity] = value.split("/");
  const alpha = opacity === undefined ? 1 : Number(opacity.replace(/^\[|\]$/g, "")) / (opacity.startsWith("[") ? 1 : 100);
  const variant = utility !== token.replace(/^!/, "");
  if (/^\[(#|rgba?\(|hsla?\(|oklch\(|color\()/.test(color)) return { kind, name: color, offPalette: true, variant };
  if (PALETTE[color]) return { kind, name: color, rgb: rgb(PALETTE[color]), alpha, variant };
  if (KEYWORDS.has(color)) return null;
  const [, name, shade] = color.match(/^([a-z]+)-(\d{2,3})$/) ?? [];
  if (!DEFAULT_NAMES.has(name)) return null;
  return { kind, name: color, rgb: rgb(tailwind[name][shade]), alpha, offPalette: true, variant };
}

/** Every combination of class lists a className expression can produce. */
function classLists(node) {
  const product = (lists) =>
    lists.reduce((acc, options) => acc.flatMap((a) => options.map((b) => [...a, ...b])), [[]]).slice(0, 64);
  switch (node?.type) {
    case "Literal":
      return [typeof node.value === "string" ? node.value.split(/\s+/).filter(Boolean) : []];
    case "TemplateLiteral":
      return product([
        ...node.quasis.map((q) => [q.value.cooked.split(/\s+/).filter(Boolean)]),
        ...node.expressions.map(classLists),
      ]);
    case "JSXExpressionContainer":
      return classLists(node.expression);
    case "ConditionalExpression":
      return [...classLists(node.consequent), ...classLists(node.alternate)];
    case "LogicalExpression":
      return [...classLists(node.right), []];
    case "BinaryExpression":
      return node.operator === "+" ? product([classLists(node.left), classLists(node.right)]) : [[]];
    case "CallExpression":
      return product(node.arguments.map(classLists));
    default:
      return [[]];
  }
}

const classNameOf = (opening) =>
  opening.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "className");

/** The unprefixed background a class list sets, if any. */
function background(classes) {
  for (const token of classes) {
    const color = parseColor(token);
    if (color?.kind === "bg" && !color.variant && color.rgb) return color;
  }
  return null;
}

/**
 * The backgrounds painted under `attribute`'s element by its enclosing
 * elements in this file, innermost first, up to the first opaque one. An
 * enclosing element whose background depends on a condition ends the list
 * early, leaving the rest unknown. Null when an image or video is laid
 * alongside, so the ground is a picture.
 */
function enclosingGrounds(attribute) {
  const layers = [];
  for (let node = attribute.parent.parent.parent; node; node = node.parent) {
    if (node.type !== "JSXElement") continue;
    const opening = node.openingElement;
    if (node.children.some((child) => child.type === "JSXElement" && MEDIA.has(child.openingElement.name.name))) {
      return null;
    }
    if (opening.name.name === "Section" && opening.attributes.some((a) => a.name?.name === "band")) {
      layers.push({ rgb: rgb(PALETTE.forest), alpha: 1, name: "forest" });
      break;
    }
    const className = classNameOf(opening);
    if (!className?.value) continue;
    const grounds = classLists(className.value).map(background);
    if (grounds.every((g) => g === null)) continue;
    if (!grounds.every((g) => g && g.name === grounds[0].name && g.alpha === grounds[0].alpha)) break;
    layers.push(grounds[0]);
    if (grounds[0].alpha === 1) break;
  }
  return layers;
}

function fontSize(classes) {
  for (const token of classes) {
    if (token.includes(":")) continue;
    const named = token.match(/^text-(xs|sm|base|lg|[2-6]?xl)$/);
    if (named) return SIZES[named[1]];
    const px = token.match(/^text-\[(\d+(?:\.\d+)?)px\]$/);
    if (px) return Number(px[1]);
    const rem = token.match(/^text-\[(\d+(?:\.\d+)?)rem\]$/);
    if (rem) return Number(rem[1]) * 16;
  }
  return null;
}

const isBold = (classes) => classes.some((c) => /^font-(bold|extrabold|black)$/.test(c));

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Use only the palette's colours, and keep text at WCAG AA contrast against its ground",
      audit: ["F6", "F14"],
    },
    schema: [],
    messages: {
      offPalette: "`{{token}}` is not a palette colour. Use forest, cream, charcoal, gold, white or black (tailwind.config.ts).",
      offPaletteHex: "{{hex}} is not a palette colour. Use one of {{allowed}}.",
      contrast:
        "`{{token}}` on {{ground}} is {{ratio}}:1; {{size}} needs {{needed}}:1.",
    },
  },
  create(context) {
    function checkTokens(node, text) {
      for (const token of text.split(/\s+/)) {
        if (parseColor(token)?.offPalette) context.report({ node, messageId: "offPalette", data: { token } });
      }
    }

    function checkContrast(attribute) {
      const outer = enclosingGrounds(attribute);
      const reported = new Set();
      for (const classes of classLists(attribute.value)) {
        const own = background(classes);
        if (outer === null && own?.alpha !== 1) continue;
        const size = fontSize(classes);
        const large = size !== null && (size >= 24 || (size >= 18.66 && isBold(classes)));
        for (const token of classes) {
          const text = parseColor(token);
          if (text?.kind !== "text" || text.variant || !text.rgb) continue;

          if (reported.has(token)) continue;
          const layers = own ? [own, ...(outer ?? [])] : outer;
          const opaque = layers.length > 0 && layers[layers.length - 1].alpha === 1;
          const guess = luminance(text.rgb) > 0.5 ? "forest" : "cream";
          let ground = opaque ? layers[layers.length - 1].rgb : rgb(PALETTE[guess]);
          for (const layer of layers.slice(0, opaque ? -1 : undefined).reverse()) {
            ground = over(layer.rgb, layer.alpha, ground);
          }
          const ratio = contrast(over(text.rgb, text.alpha, ground), ground);
          const needed = large ? 3 : 4.5;
          if (ratio >= needed) continue;

          reported.add(token);
          const named = layers.map((l) => (l.alpha === 1 ? l.name : `${l.name}/${Math.round(l.alpha * 100)}`));
          context.report({
            node: attribute,
            messageId: "contrast",
            data: {
              token,
              ground: opaque ? named.join(" over ") : [...named, `${guess} (assumed: nothing in this file sets one)`].join(" over "),
              ratio: (Math.floor(ratio * 100) / 100).toFixed(2),
              size: large ? "large text" : size === null ? "text of unknown size" : `${size}px text`,
              needed,
            },
          });
        }
      }
    }

    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        if (HEX.test(node.value)) {
          if (!ALLOWED_HEX.has(node.value.toLowerCase())) {
            context.report({
              node,
              messageId: "offPaletteHex",
              data: { hex: node.value, allowed: Object.entries(PALETTE).map(([n, h]) => `${n} ${h}`).join(", ") },
            });
          }
          return;
        }
        checkTokens(node, node.value);
      },
      TemplateElement(node) {
        checkTokens(node, node.value.cooked ?? "");
      },
      JSXAttribute(node) {
        if (node.name.name === "className" && node.value) checkContrast(node);
      },
    };
  },
};
