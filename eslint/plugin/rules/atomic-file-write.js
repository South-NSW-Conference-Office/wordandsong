// fs.writeFileSync truncates the file before it writes, so a crash or a reader
// in between sees an empty or half-written file. For data/subscribers.json
// that loses every subscriber. Write a temporary file and rename it over the
// original, as src/lib/newsletter.ts does: a rename is atomic.
const WRITES = new Set(["writeFileSync", "writeFile", "appendFileSync", "appendFile", "createWriteStream"]);
const RENAMES = new Set(["renameSync", "rename"]);

const calleeName = (callee) =>
  callee.type === "Identifier" ? callee.name : callee.type === "MemberExpression" && !callee.computed ? callee.property.name : null;

module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require a file write to go to a temporary file that the same function renames into place",
      audit: ["S8"],
    },
    schema: [],
    messages: {
      write: "{{name}} overwrites the file in place. Write a temporary file and rename it over the original in the same function.",
    },
  },
  create(context) {
    // One frame per function (and one for the module): its writes, and whether it renames.
    const frames = [];
    const enter = () => frames.push({ writes: [], renames: false });
    const exit = () => {
      const { writes, renames } = frames.pop();
      if (renames) return;
      for (const node of writes) context.report({ node, messageId: "write", data: { name: calleeName(node.callee) } });
    };

    return {
      Program: enter,
      "Program:exit": exit,
      ":function": enter,
      ":function:exit": exit,
      CallExpression(node) {
        const name = calleeName(node.callee);
        const frame = frames[frames.length - 1];
        if (WRITES.has(name)) frame.writes.push(node);
        if (RENAMES.has(name)) frame.renames = true;
      },
    };
  },
};
