import {
  pathBuilder,
  translate
} from "./chunk-MY6BSTRB.mjs";

// core/src/svg/folded.ts
var PAD_X = 16;
var TITLE_PAD = 6;
var ROW_PAD = 8;
var ICON = 0.8;
var ICON_W = 18 * ICON;
var ICON_H = 16 * ICON;
var ICON_GAP = 6;
var INSET = 4;
var ARM = 9;
var FOLDED_TYPE_SIZE = 10;
var FOLDED_TYPE_SPACING = 0.65;
var foldedTypeText = (type) => type.toUpperCase();
var rowWidth = (type, chars) => ICON_W + ICON_GAP + type.width + chars * FOLDED_TYPE_SPACING;
function foldedSize(title, type, chars) {
  return {
    width: Math.max(title.width, rowWidth(type, chars)) + 2 * PAD_X,
    height: title.height + 2 * TITLE_PAD + 2 * ROW_PAD + Math.max(ICON_H, type.height)
  };
}
function foldedCells(title, type, pad) {
  return {
    width: Math.max(title.width, type.width) + 2 * (pad.x + 1),
    height: title.rows + 2 + 2 * (pad.y + 1)
  };
}
function drawFolded(w, size, title, type, chars, paint) {
  const { width, height } = size;
  const left = -width / 2;
  const top = -height / 2;
  const { mark } = paint;
  const thin = { fill: "none", stroke: mark };
  w.outline("node", "rect", { x: left, y: top, width, height, rx: 2, ...paint.frame });
  for (const [sx, sy] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1]
  ]) {
    const x = -sx * (width / 2 - INSET);
    const y = -sy * (height / 2 - INSET);
    const d = pathBuilder().moveTo(x, y + sy * ARM).lineTo(x, y).lineTo(x + sx * ARM, y).done();
    w.outline("mark", "path", { class: "corner", d, ...thin, "stroke-width": 1.6 });
  }
  const divider = top + title.height + 2 * TITLE_PAD;
  w.label(title, 0, top + TITLE_PAD + title.height / 2, paint.title);
  w.outline("divider", "line", {
    class: "divider",
    x1: left + PAD_X,
    y1: divider,
    x2: -left - PAD_X,
    y2: divider,
    stroke: mark,
    "stroke-width": 1,
    "stroke-opacity": 0.55
  });
  const row = Math.max(ICON_H, type.height);
  const cy = divider + ROW_PAD + row / 2;
  const x0 = -rowWidth(type, chars) / 2;
  drawIcon(w, x0, cy - ICON_H / 2, paint);
  const spacing = FOLDED_TYPE_SPACING;
  w.label(type, x0 + ICON_W + ICON_GAP + (type.width + chars * spacing) / 2, cy, {
    fill: paint.muted,
    "font-size": FOLDED_TYPE_SIZE,
    "letter-spacing": spacing
  });
}
function drawIcon(w, x, y, paint) {
  const s = ICON;
  const line = { fill: "none", stroke: paint.mark, "stroke-width": 1.1 * s };
  w.open("g", { class: "diagram-icon", transform: translate(x, y) });
  w.outline("mark", "rect", {
    x: 0.5 * s,
    y: 0.5 * s,
    width: 17 * s,
    height: 15 * s,
    rx: s,
    ...line
  });
  for (const [nx, ny] of [
    [3, 4],
    [10.5, 8.8]
  ])
    w.outline("mark", "rect", {
      x: nx * s,
      y: ny * s,
      width: 4.5 * s,
      height: 3.2 * s,
      fill: paint.ink,
      stroke: "none"
    });
  const d = pathBuilder().moveTo(7.5 * s, 5.6 * s).lineTo(12.75 * s, 5.6 * s).lineTo(12.75 * s, 8.8 * s).done();
  w.outline("mark", "path", { d, ...line });
  w.close();
}

// core/src/svg/framed.ts
var INSET2 = 8;
var TITLE_PAD2 = 6;
var STAND_IN = { width: 120, height: 60 };
var PX_LENGTH = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/i;
function radiusPx(rx) {
  if (typeof rx === "number") return Number.isFinite(rx) ? rx : 0;
  const m = typeof rx === "string" ? PX_LENGTH.exec(rx) : null;
  return m ? Number(m[1]) : 0;
}
var titleStrip = (th) => th > 0 ? th + 2 * TITLE_PAD2 : 0;
function framedSize(inner, title) {
  const { width, height } = inner ?? STAND_IN;
  const strip = titleStrip(title.height);
  return {
    width: Math.max(width, title.width) + 2 * INSET2,
    height: strip > 0 ? strip + height + INSET2 : height + 2 * INSET2
  };
}
function drawFramed(w, size, th, inner, frame, panel) {
  const { width, height } = size;
  const top = -height / 2;
  w.outline("node", "rect", { x: -width / 2, y: top, width, height, ...frame });
  const s = titleStrip(th);
  const panelTop = top + (s > 0 ? s : INSET2);
  const panelWidth = width - 2 * INSET2;
  const panelHeight = height / 2 - INSET2 - panelTop;
  const panelRx = Math.max(0, radiusPx(frame.rx) - INSET2);
  if (panel !== void 0 && panelWidth > 0 && panelHeight > 0) {
    w.leaf("rect", {
      class: "embed-panel",
      x: -width / 2 + INSET2,
      y: panelTop,
      width: panelWidth,
      height: panelHeight,
      rx: panelRx > 0 ? panelRx : void 0,
      fill: panel,
      stroke: "none"
    });
  }
  if (inner) {
    w.open("g", { class: "embedded", transform: translate(-inner.width / 2, panelTop) });
    w.embed(inner.svg);
    w.close();
  }
  return top + s / 2;
}
function embedTextSize(inner, title, pad) {
  const strip = title.width > 0 ? title.rows + 1 : 0;
  const h = strip + inner.rows + 2 * (pad.y + 1);
  return {
    w: Math.max(inner.columns, title.width) + 2 * (pad.x + 1),
    h: strip > 0 ? Math.max(h, 2 * strip + 3) : h
  };
}

export {
  FOLDED_TYPE_SIZE,
  foldedTypeText,
  foldedSize,
  foldedCells,
  drawFolded,
  titleStrip,
  framedSize,
  drawFramed,
  embedTextSize
};
