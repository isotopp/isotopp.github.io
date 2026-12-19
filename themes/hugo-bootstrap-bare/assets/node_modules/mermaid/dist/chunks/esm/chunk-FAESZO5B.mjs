import {
  DOWN,
  LEFT,
  RIGHT,
  UP,
  armOf,
  cellWidth,
  drawBox,
  drawText,
  glyphFor
} from "./chunk-WFDFES4D.mjs";

// shared/src/ascii/embed.ts
function writeEmbedded(canvas, inner, x, y) {
  inner.styledRows?.forEach((row, i) => {
    let col = x;
    for (const { text, ...metadata } of row) {
      const width = cellWidth(text);
      canvas.ownership?.mark(col, y + i, width, metadata);
      col += width;
    }
  });
}
function drawBlock(canvas, glyphs, n, r, write) {
  const inner = n.embedText;
  drawBox(canvas, glyphs, r);
  let top = r.y + 1;
  if (n.label.width > 0) {
    write(canvas, n.label, r.x + 1, top, r.width - 2, n.style);
    top += n.label.lines.length;
    const right = r.x + r.width - 1;
    for (let x2 = r.x + 1; x2 < right; x2++) canvas.set(x2, top, glyphs.solid.h);
    canvas.set(r.x, top, glyphFor(armOf(UP, 1) | armOf(DOWN, 1) | armOf(RIGHT, 1), glyphs));
    canvas.set(right, top, glyphFor(armOf(UP, 1) | armOf(DOWN, 1) | armOf(LEFT, 1), glyphs));
    top += 1;
  }
  const rows = r.y + r.height - 1 - top;
  const x = r.x + Math.floor((r.width - inner.columns) / 2);
  const y = top + Math.floor((rows - inner.rows) / 2);
  drawText(canvas, x, y, inner.text);
  writeEmbedded(canvas, inner, x, y);
}
function drawFolded(canvas, glyphs, n, r, write) {
  const type = n.fold.label;
  drawBox(canvas, glyphs, r, { marker: "+" });
  const right = r.x + r.width - 1;
  const rows = n.label.lines.length;
  const top = r.y + Math.floor((r.height - rows - 2) / 2);
  write(canvas, n.label, r.x + 1, top, r.width - 2, n.style);
  const divider = top + rows;
  for (let x = r.x + 1; x < right; x++) canvas.set(x, divider, glyphs.dotted.h);
  canvas.set(r.x, divider, glyphFor(armOf(UP, 1) | armOf(DOWN, 1) | armOf(RIGHT, 1), glyphs));
  canvas.set(right, divider, glyphFor(armOf(UP, 1) | armOf(DOWN, 1) | armOf(LEFT, 1), glyphs));
  write(canvas, type, r.x + 1, divider + 1, r.width - 2, n.style);
}

export {
  drawBlock,
  drawFolded
};
