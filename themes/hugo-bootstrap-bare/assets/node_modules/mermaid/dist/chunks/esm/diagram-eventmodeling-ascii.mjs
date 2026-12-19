import {
  TextColours
} from "./chunk-76BDWCFG.mjs";
import {
  finish,
  glyphSetOf,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  asciiOptions,
  cellWidth,
  checkCellWork,
  drawBox,
  drawText
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-eventmodeling/src/ascii.ts
var linesOf = (label) => label.lines.map(
  (line, i) => " ".repeat(label.indents[i] ?? 0) + line.map((run) => run.text).join("")
);
function railsFor(ends) {
  const active = [];
  const rails = ends.map((end, i) => {
    if (end < 0) return -1;
    const free = active.findIndex((last) => last < i);
    const slot = free < 0 ? active.length : free;
    active[slot] = end;
    return slot;
  });
  return { rails, count: active.length };
}
var variables = {
  ui: "emUi",
  cmd: "emCommand",
  evt: "emEvent",
  pcr: "emProcessor",
  rmo: "emReadModel"
};
function ink(role, series, foreground, background) {
  return {
    role,
    series,
    ...foreground || background ? { style: { ...foreground && { foreground }, ...background && { background } } } : {}
  };
}
function drawFrames(canvas, frames, x, glyphs, colours) {
  for (const { y, height, labels, lane, kind, ast } of frames) {
    const width = Math.max(...labels.map(cellWidth)) + 4;
    const fill = colours.theme(variables[kind] + "Fill", ast);
    const stroke = colours.theme(variables[kind] + "Stroke", ast);
    const foreground = colours.theme("emTextColor", ast);
    if (canvas.ownership) {
      const interior = ink("fill", lane, void 0, fill);
      for (let row = y + 1; row < y + height - 1; row++)
        canvas.ownership.mark(x + 1, row, width - 2, interior);
      canvas.ownership.owner = ink("border", lane, stroke);
    }
    drawBox(canvas, glyphs, { x, y, width, height });
    if (canvas.ownership) canvas.ownership.owner = ink("label", lane, foreground, fill);
    labels.forEach((text, i) => drawText(canvas, x + 2, y + 1 + i, text));
  }
}
function tap(canvas, from, to, y, glyphs, mode) {
  const crossing = glyphs.name === "ascii" ? "#" : "\u256A";
  const stroke = mode === "inferred" ? glyphs.dotted.h : glyphs.solid.h;
  for (let x = from + 1; x < to; x++) {
    canvas.set(x, y, canvas.get(x, y) === glyphs.solid.v ? crossing : stroke);
  }
  canvas.set(to, y, glyphs.tee.left);
  if (mode !== "out") canvas.set(to - 1, y, glyphs.head.right);
}
function ascii(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const glyphs = glyphSetOf(ctx.config);
  const { maxWidth, padding } = asciiOptions(ctx.config);
  const incoming = model.frames.map(() => []);
  const last = model.frames.map(() => -1);
  layout.relations.forEach((rel, i) => {
    incoming[rel.target].push(i);
    last[rel.source] = Math.max(last[rel.source], rel.target);
  });
  const { rails, count } = railsFor(last);
  const pitch = maxWidth === void 0 && padding === "roomy" ? 3 : 2;
  const left = count ? count * pitch + 1 : 0;
  let y = 0;
  let width = 0;
  const frames = layout.boxes.map((box) => {
    const frame = model.frames[box.frame];
    const labels = [
      frame.id + " " + frame.keyword + " " + frame.name,
      ...linesOf(layout.lanes[box.lane].label.text),
      ...box.data ? linesOf(box.data.text) : []
    ];
    width = Math.max(width, ...labels.map(cellWidth));
    const height = Math.max(labels.length, 1 + incoming[box.frame].length) + 2;
    const item = { y, height, labels, kind: box.kind, lane: box.lane, ast: frame.astId };
    y += height + 1;
    return item;
  });
  checkCellWork((left + width + 4) * Math.max(0, y - 1), ctx.limits.maxLayoutWork);
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  const colours = new TextColours(ctx);
  drawFrames(canvas, frames, left, glyphs, colours);
  let foreground;
  for (const relation of layout.relations)
    foreground = colours.theme("emRelationStroke", relation.astId);
  colours.finish();
  if (canvas.ownership) {
    canvas.ownership.owner = { role: "connector", ...foreground && { style: { foreground } } };
  }
  const endpoints = /* @__PURE__ */ new Map();
  incoming.forEach(
    (edges, i) => edges.forEach((edge, j) => endpoints.set(edge, frames[i].y + 2 + j))
  );
  const bottom = /* @__PURE__ */ new Map();
  layout.relations.forEach(
    (r, i) => bottom.set(r.source, Math.max(bottom.get(r.source) ?? 0, endpoints.get(i)))
  );
  for (const [source, end] of bottom) {
    const x = rails[source] * pitch;
    for (let row = frames[source].y + 2; row < end; row++) canvas.set(x, row, glyphs.solid.v);
  }
  for (const [source] of bottom) {
    const x = rails[source] * pitch;
    const row = frames[source].y + 1;
    canvas.set(x, row, glyphs.solid.tl);
    tap(canvas, x, left, row, glyphs, "out");
  }
  layout.relations.forEach((r, i) => {
    const row = endpoints.get(i);
    const x = rails[r.source] * pitch;
    canvas.set(x, row, row === bottom.get(r.source) ? glyphs.solid.bl : glyphs.tee.right);
    tap(canvas, x, left, row, glyphs, r.inferred ? "inferred" : "in");
  });
  return finish(canvas, ctx.title, maxWidth, ctx);
}
export {
  ascii
};
