// shared/src/ascii/outline.ts
function* outlineRows(roots, childrenOf, charset, narrow = false) {
  const unicode = charset === "unicode";
  const stem = unicode ? "\u2502" : "|";
  const dash = (unicode ? "\u2500" : "-").repeat(narrow ? 0 : 2);
  const tee = (unicode ? "\u251C" : "|") + dash + " ";
  const end = (unicode ? "\u2514" : "`") + dash + " ";
  const blank = " ".repeat(tee.length);
  const bar = stem + blank.slice(1);
  const stack = roots.map((node) => ({ node, prefix: "", continuation: "", above: "" })).reverse();
  while (stack.length) {
    const row = stack.pop();
    yield row;
    const children = childrenOf(row.node);
    for (let i = children.length - 1; i >= 0; i--) {
      const last = i === children.length - 1;
      stack.push({
        node: children[i],
        prefix: row.continuation + (last ? end : tee),
        continuation: row.continuation + (last ? blank : bar),
        above: row.continuation + stem
      });
    }
  }
}

export {
  outlineRows
};
