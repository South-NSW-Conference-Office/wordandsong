// `process.env.DASHBOARD_PASSWORD ?? "literal"` puts the fallback in a public
// repository, which makes it no secret at all: any deployment that forgets the
// variable is open to whoever reads the source. Fail closed instead, as
// src/lib/auth.ts does.
const SECRET = /PASSWORD|SECRET|TOKEN|KEY|PASS(?:_|$)/;

function envName(node) {
  if (
    node.type !== "MemberExpression" ||
    node.object.type !== "MemberExpression" ||
    node.object.object.type !== "Identifier" ||
    node.object.object.name !== "process" ||
    node.object.property.type !== "Identifier" ||
    node.object.property.name !== "env"
  ) {
    return null;
  }
  if (!node.computed && node.property.type === "Identifier") return node.property.name;
  if (node.computed && node.property.type === "Literal") return String(node.property.value);
  return null;
}

const isLiteral = (node) =>
  (node.type === "Literal" && typeof node.value === "string") || node.type === "TemplateLiteral";

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow a literal fallback for a secret environment variable",
      audit: ["S1"],
    },
    schema: [],
    messages: {
      fallback:
        "{{name}} falls back to a literal, which is public in this repository. Fail closed when it is unset instead.",
    },
  },
  create(context) {
    const report = (node, name) => context.report({ node, messageId: "fallback", data: { name } });
    return {
      LogicalExpression(node) {
        if (node.operator !== "??" && node.operator !== "||") return;
        const name = envName(node.left);
        if (name && SECRET.test(name) && isLiteral(node.right)) report(node, name);
      },
      // const { DASHBOARD_PASSWORD = "literal" } = process.env
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern" || !node.init) return;
        const init = node.init;
        const fromEnv =
          init.type === "MemberExpression" &&
          init.object.type === "Identifier" &&
          init.object.name === "process" &&
          init.property.type === "Identifier" &&
          init.property.name === "env";
        if (!fromEnv) return;
        for (const prop of node.id.properties) {
          if (prop.type !== "Property" || prop.value.type !== "AssignmentPattern") continue;
          const name = prop.key.type === "Identifier" ? prop.key.name : String(prop.key.value);
          if (SECRET.test(name) && isLiteral(prop.value.right)) report(prop, name);
        }
      },
    };
  },
};
