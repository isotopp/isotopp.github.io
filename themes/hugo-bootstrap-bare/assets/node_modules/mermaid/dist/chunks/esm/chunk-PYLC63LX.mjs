import {
  readLabel
} from "./chunk-VWTZUDWZ.mjs";

// diagram-ishikawa/src/model.ts
var sideOf = (index) => index % 2 === 0 ? "upper" : "lower";
function eachCause(causes, visit) {
  const stack = [];
  const push = (nodes, depth) => {
    for (let i = nodes.length - 1; i >= 0; i--)
      stack.push([nodes[i], depth, i === nodes.length - 1]);
  };
  push(causes, 1);
  for (let top = stack.pop(); top !== void 0; top = stack.pop()) {
    const [cause, depth, last] = top;
    visit(cause, depth, last);
    push(cause.causes, depth + 1);
  }
}
function causeCount(causes) {
  let n = 0;
  eachCause(causes, () => n++);
  return n;
}

// diagram-ishikawa/src/labels.ts
function ishikawaLabels(model) {
  const out = [];
  if (model.effect) out.push(model.effect.text);
  eachCause(model.causes, (c) => out.push(c.text));
  return out;
}
function plainLabel(lines, line = (t) => t) {
  return lines.map((runs) => line(runs.map((r) => r.text).join(""))).join(" ").replace(/\s+/g, " ").trim();
}
function plainTitle(title) {
  return title?.replace(/\s+/g, " ").trim() || void 0;
}

// diagram-ishikawa/src/label-source.ts
var ishikawaLabelSource = (text, ctx) => readLabel(text, void 0, ctx);

export {
  sideOf,
  eachCause,
  causeCount,
  ishikawaLabels,
  plainLabel,
  plainTitle,
  ishikawaLabelSource
};
