import {
  cellRect,
  writeLabel
} from "./chunk-JGLTC4SI.mjs";
import {
  drawBox,
  opposite
} from "./chunk-WFDFES4D.mjs";

// shared/src/ascii/graph.ts
var listWriter = (glyphs) => (canvas, label, x, y, width) => writeLabel(canvas, label, x, y, width, glyphs.name === "ascii" ? "-" : void 0);
function groupTitleRect(title, label) {
  return cellRect({ ...title, width: label.width, height: Math.max(label.height, 1) });
}
var CONNECTOR = Object.freeze({ role: "connector" });
function drawMarkers(canvas, glyphs, ends, layout, gaps, glyph) {
  clearGaps(canvas, glyphs, gaps);
  const framed = (end) => onFrame(layout, end);
  for (const end of ends) {
    const head = glyph(glyphs, framed(end) ? { ...end, into: opposite(end.into) } : end);
    if (!head) continue;
    canvas.set(end.cell.x, end.cell.y, head, 1, end.owner ?? CONNECTOR);
  }
  return framed;
}
function drawFrames(canvas, glyphs, groups, layout, write, gapsOf = blockGaps) {
  const gaps = [];
  for (const g of groups) {
    const box = layout.groups.get(g.id);
    if (!box) continue;
    drawBox(canvas, glyphs, cellRect(box));
    if (g.label.width === 0) continue;
    const at = groupTitleRect(box.title, g.label);
    write(canvas, g.label, at.x, at.y, at.width, g.style);
    gaps.push(...gapsOf(g.label, at));
  }
  return gaps;
}
function blockGaps(_label, at) {
  return [
    { x: at.x - 1, y: at.y },
    { x: at.x + at.width, y: at.y }
  ];
}
function clearGaps(canvas, glyphs, gaps) {
  for (const { x, y } of gaps) if (canvas.get(x, y) === glyphs.solid.h) canvas.clear(x, y);
}
function drawEdgeLabels(canvas, edges, layout, write) {
  for (const e of edges) {
    const at = layout.edges.get(e.id)?.label;
    if (!at || e.label.width === 0) continue;
    const r = cellRect({ ...at, width: e.label.width, height: Math.max(e.label.height, 1) });
    for (let y = r.y; y < r.y + r.height; y++)
      for (let x = r.x - 1; x <= r.x + r.width; x++) canvas.clear(x, y);
    write(canvas, e.label, r.x, r.y, r.width, e.style);
  }
}
function writeBoxLabel(canvas, label, r, write, style) {
  const top = r.y + Math.floor((r.height - label.lines.length) / 2);
  write(canvas, label, r.x + 1, top, r.width - 2, style);
}
function onFrame(layout, end) {
  const g = layout.groups.get(end.at);
  if (!g) return false;
  const r = cellRect(g);
  const { x, y } = end.cell;
  const inX = x >= r.x && x < r.x + r.width;
  const inY = y >= r.y && y < r.y + r.height;
  return inX && (y === r.y || y === r.y + r.height - 1) || inY && (x === r.x || x === r.x + r.width - 1);
}

export {
  listWriter,
  groupTitleRect,
  drawMarkers,
  drawFrames,
  clearGaps,
  drawEdgeLabels,
  writeBoxLabel,
  onFrame
};
