import {
  eachCause,
  ishikawaLabelSource,
  plainLabel,
  plainTitle
} from "./chunk-PYLC63LX.mjs";
import {
  asciiDropped,
  flatRuns,
  glyphSetOf,
  losesEmphasis,
  markRuns
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  LEFT,
  RIGHT,
  armOf,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawText,
  glyphFor
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-ishikawa/src/ascii/outline.ts
var TREE = {
  unicode: { tee: "\u251C\u2500\u2500 ", last: "\u2514\u2500\u2500 ", bar: "\u2502   " },
  ascii: { tee: "|-- ", last: "`-- ", bar: "|   " }
};
var TRUNK = 2;
function drawOutline(effect, causes, textOf, glyphs, title, mark) {
  const plain = (l) => glyphs.name === "ascii" && l.left ? plainLabel(l.lines, (t2) => t2.replace(/^(\s*)[•◦]/u, "$1-")) : plainLabel(l.lines);
  const titleRows = title ? 1 : 0;
  const box = new Canvas();
  const width = cellWidth(plain(effect)) + 2 * TRUNK;
  drawBox(box, glyphs, { x: 0, y: 0, width, height: 3 });
  drawText(box, TRUNK, 1, plain(effect));
  if (mark) {
    for (let i = 0; i < 3; i++) mark(0, titleRows + i, width, { role: "border" });
    mark(1, titleRows + 1, width - 2, { role: "fill" });
    markRuns(mark, TRUNK, titleRows + 1, flatRuns(effect.lines, true));
  }
  if (causes.length > 0)
    box.set(TRUNK, 2, glyphFor(armOf(LEFT, 1) | armOf(RIGHT, 1) | armOf(DOWN, 1), glyphs));
  const lines = box.toString().split("\n");
  const t = TREE[glyphs.name];
  const prefixes = ["", " ".repeat(TRUNK)];
  eachCause(causes, (cause, depth, last) => {
    const prefix = prefixes[depth];
    const branch = prefix + (last ? t.last : t.tee);
    const label = textOf(cause);
    if (mark) {
      const y = titleRows + lines.length;
      mark(0, y, branch.length, { role: "connector" });
      markRuns(mark, branch.length, y, flatRuns(label.lines, true));
    }
    lines.push((branch + plain(label)).trimEnd());
    prefixes[depth + 1] = prefix + (last ? " ".repeat(t.bar.length) : t.bar);
  });
  if (title) {
    mark?.(0, 0, Infinity, { role: "label" });
    const across = lines.reduce((m, l) => Math.max(m, cellWidth(l)), 0);
    lines.unshift(" ".repeat(Math.max(0, Math.floor((across - cellWidth(title)) / 2))) + title);
  }
  return lines.join("\n");
}

// diagram-ishikawa/src/ascii.ts
var FONT = { family: "", size: 1, weight: 400 };
function ascii(model, _layout, ctx) {
  const { effect } = model;
  const title = plainTitle(model.title);
  if (!effect) {
    if (title) ctx.styleCells?.(0, 0, Infinity, { role: "label" });
    return title ?? "";
  }
  const glyphs = glyphSetOf(ctx.config);
  const options = ctx.inline ? { inline: ctx.inline } : {};
  const dropped = [];
  const measure = (text2, ast) => {
    const source = ishikawaLabelSource(text2, ctx);
    const label = layoutLabel(source.text, FONT, Infinity, cellMeasurer, {
      ...options,
      ...source
    });
    if (losesEmphasis(label, Boolean(ctx.styleCells))) dropped.push(ast);
    return label;
  };
  const head = measure(effect.text, effect.ast);
  const text = drawOutline(
    head,
    model.causes,
    (c) => measure(c.text, c.ast),
    glyphs,
    title,
    ctx.styleCells
  );
  if (dropped.length > 0)
    ctx.warn(asciiDropped("emphasis", dropped, "support for some inline label styles"));
  return text;
}
export {
  ascii
};
