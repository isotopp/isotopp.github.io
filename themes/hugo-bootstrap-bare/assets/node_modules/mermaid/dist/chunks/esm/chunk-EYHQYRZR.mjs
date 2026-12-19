import {
  dirOf,
  drawLineCells
} from "./chunk-JGLTC4SI.mjs";
import {
  LEFT,
  RIGHT,
  armOf,
  glyphFor
} from "./chunk-WFDFES4D.mjs";

// shared/src/ascii/sequence.ts
var openHead = (d) => d === LEFT ? "(" : ")";
function drawRun(canvas, glyphs, cells, dotted) {
  const last = cells.length - 1;
  const [intoSource, intoTarget] = last > 0 ? [dirOf(cells[1], cells[0]), dirOf(cells[last - 1], cells[last])] : [LEFT, RIGHT];
  drawLineCells(canvas, glyphs, cells, intoSource, intoTarget, {
    dotted: dotted ? glyphs.dotted : void 0
  });
}
function stub(canvas, glyphs, x, y, d) {
  if (canvas.get(x, y) === " ") return;
  canvas.draw(x, y, glyphFor(armOf(d, 1), glyphs));
}
var row = (x1, x2, y) => {
  const out = [];
  const step = x2 >= x1 ? 1 : -1;
  for (let x = x1; x !== x2 + step; x += step) out.push({ x, y });
  return out;
};
var column = (x, y1, y2) => {
  const out = [];
  for (let y = y1; y <= y2; y++) out.push({ x, y });
  return out;
};
function clear(canvas, r) {
  for (let y = r.y; y < r.y + r.height; y++)
    for (let x = r.x; x < r.x + r.width; x++) canvas.clear(x, y);
}

export {
  openHead,
  drawRun,
  stub,
  row,
  column,
  clear
};
