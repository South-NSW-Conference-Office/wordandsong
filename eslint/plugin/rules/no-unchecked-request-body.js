// `await req.json()` in a route handler parses whatever body arrives, a
// text/plain one included, and a cross-site <form> can send text/plain without
// a CORS preflight. The handler then acts on a forged request with only
// SameSite cookies in the way. Read the body with readJson() from
// src/lib/request.ts, which refuses other origins and other content types.
const HANDLERS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
const READERS = new Set(["json", "text", "formData", "arrayBuffer", "blob"]);

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require route handlers to read request bodies through readJson()",
      audit: ["S10"],
    },
    schema: [],
    messages: {
      body: "{{request}}.{{reader}}() reads the body without checking its origin or content type. Use readJson() from @/lib/request.",
    },
  },
  create(context) {
    // The request parameter of each exported route handler being walked.
    const requests = [];
    const handlerParam = (fn) => (fn.params[0]?.type === "Identifier" ? fn.params[0].name : null);

    const enterDeclaration = (node) => requests.push(HANDLERS.has(node.id?.name) ? handlerParam(node) : null);
    const enterVariable = (node) => {
      const fn = node.init;
      const isHandler = node.id.type === "Identifier" && HANDLERS.has(node.id.name);
      requests.push(isHandler && fn && /FunctionExpression$/.test(fn.type) ? handlerParam(fn) : null);
    };
    const exit = () => requests.pop();

    return {
      "ExportNamedDeclaration > FunctionDeclaration": enterDeclaration,
      "ExportNamedDeclaration > FunctionDeclaration:exit": exit,
      "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator": enterVariable,
      "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:exit": exit,
      CallExpression(node) {
        const { callee } = node;
        if (callee.type !== "MemberExpression" || callee.computed || callee.object.type !== "Identifier") return;
        if (!READERS.has(callee.property.name) || !requests.includes(callee.object.name)) return;
        context.report({ node, messageId: "body", data: { request: callee.object.name, reader: callee.property.name } });
      },
    };
  },
};
