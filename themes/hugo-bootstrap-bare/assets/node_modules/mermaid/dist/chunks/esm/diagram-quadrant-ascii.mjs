import {
  ChartEmphasis,
  ChartGrid,
  chartLabel
} from "./chunk-TCS3DXGD.mjs";
import {
  TextColours
} from "./chunk-76BDWCFG.mjs";
import {
  glyphSetOf,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  asciiOptions,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-quadrant/src/ascii/geometry.ts
function drawFrame(grid, f, g) {
  const horizontal = g.solid.h.repeat(f.halfWidth);
  const x = f.halfWidth + 1;
  const right = x * 2;
  for (let y = f.top + 1; y < f.bottom; y++) {
    for (const col of [0, x, right]) grid.write(col, y, g.solid.v, "border");
  }
  grid.write(0, f.top, g.solid.tl + horizontal + g.tee.down + horizontal + g.solid.tr, "border");
  grid.write(
    0,
    f.mid,
    g.tee.right + horizontal + (g.name === "ascii" ? "+" : "\u253C") + horizontal + g.tee.left,
    "border"
  );
  grid.write(0, f.bottom, g.solid.bl + horizontal + g.tee.up + horizontal + g.solid.br, "border");
}
function half(value, left, right) {
  return Math.round(left + (right - left) * value);
}
function position(f, x, y) {
  const middle = f.halfWidth + 1;
  const boxes = Math.floor(f.halfWidth / f.digits);
  const column = (v) => half(v, 0, boxes - 1) * f.digits;
  let col = middle;
  if (x < 0.5) col = 1 + column(x * 2);
  if (x > 0.5) {
    const rightSlots = Math.floor((f.halfWidth + 1 - f.digits) / f.digits);
    col = middle + f.digits + half(x * 2 - 1, 0, rightSlots - 1) * f.digits;
  }
  let row = f.mid;
  if (y > 0.5) row = half(2 - y * 2, f.top + 2, f.mid - 1);
  if (y < 0.5) row = half(1 - y * 2, f.mid + 2, f.bottom - 1);
  return { x: col, y: row };
}

// diagram-quadrant/src/ascii.ts
function label(anchor, ctx, asciiOnly = false) {
  const { text, markdown, trailingArrow } = anchor.label;
  const source = readLabel(
    asciiOnly && trailingArrow ? text.slice(0, -1) + "-->" : text,
    { markdown },
    ctx
  );
  const font = { family: "monospace", size: 1, weight: 400 };
  return chartLabel(
    layoutLabel(source.text, font, Infinity, ctx.measurer, {
      ...source,
      ...ctx.inline && { inline: ctx.inline }
    })
  );
}
function groups(model, layout, f) {
  const source = new Map(model.points.map((p, index) => [p.ast, { source: p, index }]));
  const cells = /* @__PURE__ */ new Map();
  for (const point of layout.points) {
    const data = source.get(point.ast);
    const pos = position(f, Number(data.source.x), Number(data.source.y));
    const key = `${pos.x},${pos.y}`;
    const group = cells.get(key) ?? { ...pos, occupants: [] };
    group.occupants.push({ point, ...data });
    cells.set(key, group);
  }
  return cells.values();
}
function pointColor(item, colours) {
  const { fill, ast } = item.point;
  return fill === void 0 ? colours.theme("quadrantPointFill", ast) : colours.literal(fill, ast);
}
function droppedStyle(item, model) {
  const shape = item.source.styles;
  const cls = model.classes.get(item.source.className ?? "")?.styles;
  return (shape.radius ?? cls?.radius) !== void 0 || item.point.stroke !== void 0 || item.point.strokeWidth > 0;
}
function drawKey(grid, group, at, model, ctx, colours) {
  const { start, y } = at;
  let col = start;
  for (const item of group.occupants) {
    if (item !== group.occupants[0]) {
      grid.write(col, y, " / ", "label");
      col += 3;
    }
    const pointLabel = label(item.point.text, ctx);
    const name = `${pointLabel.text} (${item.source.x}, ${item.source.y})`;
    const color = pointColor(item, colours);
    grid.write(
      col,
      y,
      { ...pointLabel, text: name },
      "label",
      item.index,
      color ? { foreground: color } : void 0
    );
    col += cellWidth(name);
    if (droppedStyle(item, model)) colours.lose(item.point.ast);
  }
}
function pointBackground(f, cell, backgrounds) {
  const centre = f.halfWidth + 1;
  if (cell.x === centre || cell.y === f.mid) return void 0;
  if (cell.y < f.mid) return backgrounds[cell.x > centre ? 0 : 1];
  return backgrounds[cell.x < centre ? 2 : 3];
}
function pointGroups(grid, model, layout, f, firstRow, { ctx, colours, backgrounds }) {
  let y = firstRow;
  let key = 0;
  for (const group of groups(model, layout, f)) {
    const marker = String(++key);
    const first = group.occupants[0];
    const ink = pointColor(first, colours);
    const foreground = ink ? { foreground: ink } : void 0;
    const background = pointBackground(f, group, backgrounds);
    grid.write(group.x, group.y, marker, "series", first.index, {
      ...foreground,
      ...background && { background }
    });
    grid.write(0, y, marker, "series", first.index, foreground);
    drawKey(grid, group, { start: marker.length + 2, y }, model, ctx, colours);
    y++;
  }
}
function ascii(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const grid = new ChartGrid(ctx.styleCells, ctx.limits.maxLayoutWork);
  const { charset, maxWidth = 65 } = asciiOptions(ctx.config);
  const emphasis = new ChartEmphasis(ctx);
  const colours = new TextColours(ctx);
  const read = (anchor, id) => {
    const value = label(anchor, ctx, charset === "ascii");
    emphasis.check(id, value.measured);
    return value;
  };
  const usedClasses = new Set(model.points.map((point) => point.className));
  for (const [name, cls] of model.classes) if (!usedClasses.has(name)) colours.lose(cls.ast);
  const names = layout.quadrants.map((q) => {
    const value = read(q.text, q.ast);
    return value.text ? value : { text: "Q" + q.quadrant };
  });
  for (const p of layout.points) read(p.text, p.ast);
  const endpoints = new Map(
    layout.axisLabels.map((a) => [a.axis + "-" + a.end, read(a.text, a.ast)])
  );
  const digits = String(Math.max(1, layout.points.length)).length;
  const halfWidth = Math.max(
    digits * 3,
    Math.min(Math.max(14, ...names.map((n) => cellWidth(n.text))), Math.floor((maxWidth - 3) / 2))
  );
  let y = 0;
  if (layout.title) grid.write(0, y++, read(layout.title, layout.title.ast), "label");
  const upper = endpoints.get("y-end");
  if (upper?.text) grid.write(0, y++, upper, "axis");
  const f = { top: y, mid: y + 6, bottom: y + 12, halfWidth, digits };
  const notes = [];
  drawFrame(grid, f, glyphSetOf(ctx.config));
  const backgrounds = drawNames(grid, layout, names, f, notes, { ctx, colours });
  y = f.bottom + 1;
  const lower = endpoints.get("y-start");
  if (lower?.text) grid.write(0, y++, lower, "axis");
  const start = endpoints.get("x-start") ?? { text: "" };
  const end = endpoints.get("x-end") ?? { text: "" };
  if (start.text || end.text) {
    grid.write(0, y, start, "axis");
    grid.write(
      Math.max(cellWidth(start.text) + 1, halfWidth * 2 + 3 - cellWidth(end.text)),
      y++,
      end,
      "axis"
    );
  }
  for (const note of notes) {
    grid.write(0, y, note.prefix, "label");
    grid.write(note.prefix.length, y++, note.value, "label");
  }
  pointGroups(grid, model, layout, f, y + 1, { ctx, colours, backgrounds });
  colours.finish();
  emphasis.finish();
  return grid.toString();
}
function drawNames(grid, layout, names, f, notes, { ctx, colours }) {
  const backgrounds = [];
  for (const q of layout.quadrants) {
    const right = q.quadrant === 1 || q.quadrant === 4;
    const lower = q.quadrant >= 3;
    const x = right ? f.halfWidth + 2 : 1;
    const top = lower ? f.mid + 1 : f.top + 1;
    let name = names[q.quadrant - 1];
    if (cellWidth(name.text) > f.halfWidth) {
      notes.push({ prefix: `Q${q.quadrant}  `, value: name });
      name = { text: `Q${q.quadrant}` };
    }
    const background = colours.theme(`quadrant${q.quadrant}Fill`, q.ast);
    backgrounds[q.quadrant - 1] = background;
    const foreground = colours.theme(`quadrant${q.quadrant}TextFill`, q.ast);
    fillQuadrant(ctx, x, top, f.halfWidth, background);
    grid.write(x, top, name, "label", void 0, {
      ...foreground && { foreground },
      ...background && { background }
    });
  }
  return backgrounds;
}
function fillQuadrant(ctx, x, top, width, background) {
  if (!background || !ctx.styleCells) return;
  for (let y = top; y < top + 5; y++)
    ctx.styleCells(x, y, width, { role: "fill", style: { background } });
}
export {
  ascii
};
