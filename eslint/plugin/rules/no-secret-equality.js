// `candidate === password` stops at the first character that differs, so the
// response time tells an attacker how much of a guess was right. Compare
// secrets with a constant-time primitive (crypto.subtle.verify,
// crypto.timingSafeEqual), as src/lib/auth.ts does.
const SECRET = /password|secret|token|signature|hmac|digest|api_?key/i;
const EQUALITY = new Set(["===", "!==", "==", "!="]);

/** The name a reader would call this operand: `session.token` -> "token", `getPassword()` -> "getPassword". */
function nameOf(node) {
  switch (node.type) {
    case "Identifier":
      return node.name;
    case "MemberExpression":
      return node.computed ? null : node.property.name;
    case "CallExpression":
      return nameOf(node.callee);
    case "AwaitExpression":
      return nameOf(node.argument);
    case "ChainExpression":
    case "TSNonNullExpression":
    case "TSAsExpression":
      return nameOf(node.expression);
    default:
      return null;
  }
}

/** `x === null`, `typeof x === "string"`: comparisons that reveal nothing about a secret's value. */
const isShapeTest = (node) =>
  (node.type === "Literal" && typeof node.value !== "string") ||
  (node.type === "Identifier" && node.name === "undefined") ||
  (node.type === "UnaryExpression" && node.operator === "typeof");

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow comparing secrets with == or ===, which leaks their value through timing",
      audit: ["S6"],
    },
    schema: [],
    messages: {
      equality: "{{name}} is compared with {{operator}}, which takes longer the more of it matches. Use a constant-time comparison.",
    },
  },
  create(context) {
    return {
      BinaryExpression(node) {
        if (!EQUALITY.has(node.operator)) return;
        if (isShapeTest(node.left) || isShapeTest(node.right)) return;
        const name = [nameOf(node.left), nameOf(node.right)].find((n) => n && SECRET.test(n));
        if (name) context.report({ node, messageId: "equality", data: { name, operator: node.operator } });
      },
    };
  },
};
