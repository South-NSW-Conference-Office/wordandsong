// A <video> without `preload` leaves the choice to the browser, and Chrome
// picks "auto" for an autoplaying one: the rooms video downloaded 9.6 MB for
// every visitor, most of whom never scrolled to it. Say what each video needs:
// "auto" for one that must start at once, "none" for one loaded on approach.
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description: "Require an explicit preload on every <video>",
      audit: ["P2"],
    },
    schema: [],
    messages: {
      missing: '<video> needs an explicit preload ("none", "metadata" or "auto"); the browser default downloads the file on arrival.',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "video") return;
        const preload = node.attributes.some(
          (attr) => attr.type === "JSXAttribute" && attr.name.name === "preload"
        );
        if (!preload) context.report({ node, messageId: "missing" });
      },
    };
  },
};
