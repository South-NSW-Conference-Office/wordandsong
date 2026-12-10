// next/image picks which file to download from `sizes`, `width` and `priority`.
// Each of these makes it pick a bigger file than the page shows, or one the
// page never shows:
//
// - `fill` without `sizes` is treated as 100vw, so a half-width image fetches a
//   full-screen file.
// - A fixed `width` is the size it serves (twice that on a 2x screen), so a
//   580px logo drawn at `w-32` (128px) ships about 20 times the pixels.
// - `priority` preloads the image on every viewport, including the ones where
//   a `hidden` class keeps it off screen.

// The px width a Tailwind class sets, or undefined if it sets none, or NaN if
// it sets one this rule cannot measure (w-full, w-1/2, w-[50%]).
function classWidth(token) {
  const utility = token.split(":").pop();
  let match = utility.match(/^w-(\d+(?:\.5)?)$/);
  if (match) return Number(match[1]) * 4;
  match = utility.match(/^w-\[(\d+(?:\.\d+)?)px\]$/);
  if (match) return Number(match[1]);
  match = utility.match(/^w-\[(\d+(?:\.\d+)?)rem\]$/);
  if (match) return Number(match[1]) * 16;
  return /^w-/.test(utility) ? NaN : undefined;
}

/** Every string fragment in a className value, including both arms of a conditional. */
function classTokens(value) {
  const parts = [];
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "Literal" && typeof node.value === "string") parts.push(node.value);
    else if (node.type === "TemplateElement") parts.push(node.value.cooked ?? "");
    for (const key of Object.keys(node)) {
      if (key === "parent") continue;
      const child = node[key];
      if (Array.isArray(child)) child.forEach(visit);
      else if (child && typeof child.type === "string") visit(child);
    }
  };
  visit(value);
  return parts.join(" ").split(/\s+/).filter(Boolean);
}

const attribute = (opening, name) =>
  opening.attributes.find((attr) => attr.type === "JSXAttribute" && attr.name.name === name);

const isHidden = (tokens) => tokens.some((token) => token.split(":").pop() === "hidden");

function numericValue(attr) {
  const value = attr?.value;
  if (value?.type === "Literal" && typeof value.value === "number") return value.value;
  if (value?.type === "Literal" && /^\d+$/.test(String(value.value))) return Number(value.value);
  const inner = value?.type === "JSXExpressionContainer" ? value.expression : null;
  return inner?.type === "Literal" && typeof inner.value === "number" ? inner.value : undefined;
}

// A width up to this much above the widest rendered class is rounding, not waste.
const SLACK = 1.25;

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Keep next/image downloads to the size the page renders",
      audit: ["F11", "F12"],
    },
    schema: [],
    messages: {
      fillWithoutSizes:
        "next/image `fill` without `sizes` downloads a full-viewport-width file. Say how wide it renders, e.g. sizes=\"(min-width: 768px) 50vw, 100vw\".",
      widthOverRendered:
        "width={{width}} serves a {{width}}px file (twice that on 2x screens) for an image drawn at most {{rendered}}px wide. Set width to the rendered size, or give `sizes`.",
      hiddenPriority:
        "`priority` preloads this image on every viewport, but a `hidden` class keeps it off screen on some. Drop `priority` or the hiding.",
    },
  },
  create(context) {
    const imageNames = new Set();
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "next/image") return;
        for (const spec of node.specifiers) {
          if (spec.type === "ImportDefaultSpecifier") imageNames.add(spec.local.name);
        }
      },
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier" || !imageNames.has(node.name.name)) return;
        const className = attribute(node, "className");
        const tokens = className ? classTokens(className.value) : [];
        const sizes = attribute(node, "sizes");

        if (attribute(node, "fill") && !sizes) {
          context.report({ node, messageId: "fillWithoutSizes" });
        }

        const width = numericValue(attribute(node, "width"));
        if (width !== undefined && !sizes) {
          const widths = tokens.map(classWidth).filter((w) => w !== undefined);
          if (widths.length > 0 && widths.every(Number.isFinite)) {
            const rendered = Math.max(...widths);
            if (width > rendered * SLACK) {
              context.report({ node, messageId: "widthOverRendered", data: { width, rendered } });
            }
          }
        }

        if (attribute(node, "priority")) {
          let hidden = isHidden(tokens);
          for (let el = node.parent.parent; !hidden && el; el = el.parent) {
            if (el.type !== "JSXElement") continue;
            const cls = attribute(el.openingElement, "className");
            hidden = cls ? isHidden(classTokens(cls.value)) : false;
          }
          if (hidden) context.report({ node, messageId: "hiddenPriority" });
        }
      },
    };
  },
};
