import {
  BOLD_WEIGHT,
  CELL_MAIN_CLEARANCE,
  CELL_RULE_ROOM,
  CELL_TEXT_METRICS,
  CELL_TEXT_ROOM,
  RAILROAD_CELL_LENGTHS,
  RAILROAD_CELL_METRICS,
  RAILROAD_COLOUR_KEYS,
  RAILROAD_LAYOUT_DEFAULTS,
  configLength,
  layoutRailroad,
  railroadSection
} from "./chunk-D7X5KKU2.mjs";
import "./chunk-IL6RMH45.mjs";
import {
  boxOwnership,
  dirOf,
  ownerFor
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  LEFT,
  RIGHT,
  UP,
  armOf,
  ascii,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawFrame,
  drawText,
  glyphFor,
  opposite,
  unicode
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-railroad/src/layout/cells.ts
function cellText(text) {
  return text.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ");
}
function cellBoxMeasurer(measurer) {
  return {
    id: `${measurer.id}+railroad`,
    width: (text, font, style) => measurer.width(cellText(text), font, style) + (font.weight >= BOLD_WEIGHT ? 0 : CELL_TEXT_ROOM),
    metrics: () => CELL_TEXT_METRICS
  };
}
var cellGuard = (items, tops, side, centre) => {
  let main = side.includes(0) ? Math.round(centre) : Math.ceil(centre);
  let above = -Infinity;
  items.forEach((it, i) => {
    if (side[i] < 0) above = Math.max(above, tops[i] + it.up + it.down);
  });
  const raise = Math.max(0, above + CELL_MAIN_CLEARANCE - main);
  main += raise;
  let below = Infinity;
  items.forEach((it, i) => {
    if (side[i] === 0) tops[i] = main - it.up;
    else if (side[i] > 0) below = Math.min(below, tops[i] = tops[i] + raise);
  });
  const lower = Math.max(0, main + CELL_MAIN_CLEARANCE - below);
  items.forEach((_, i) => {
    if (side[i] > 0) tops[i] = tops[i] + lower;
  });
  return main;
};
function cellOptions(units, measurer) {
  return {
    lengths: RAILROAD_CELL_LENGTHS[units === cellProfile("roomy") ? "roomy" : "compact"],
    metrics: RAILROAD_CELL_METRICS,
    measurer: cellBoxMeasurer(measurer),
    guard: cellGuard,
    ruleRoom: CELL_RULE_ROOM
  };
}
function layoutInCells(model, ctx) {
  return layoutRailroad(model, ctx, cellOptions(ctx.units, ctx.measurer));
}

// diagram-railroad/src/ascii/draw.ts
var LIGHT = 1;
var CORNERS = [
  [armOf(RIGHT, LIGHT) | armOf(DOWN, LIGHT), "tl"],
  [armOf(LEFT, LIGHT) | armOf(DOWN, LIGHT), "tr"],
  [armOf(UP, LIGHT) | armOf(RIGHT, LIGHT), "bl"],
  [armOf(UP, LIGHT) | armOf(LEFT, LIGHT), "br"]
];
function colourPrefix(kind) {
  if (kind === "terminal") return "terminal";
  if (kind === "nonterminal") return "nonTerminal";
  return "special";
}
var ASCII_TERMINAL = { tl: "/", tr: "\\", bl: "\\", br: "/" };
var Track = class {
  arms = /* @__PURE__ */ new Map();
  turns = /* @__PURE__ */ new Set();
  add(x, y, d) {
    const key = `${x},${y}`;
    const cell2 = this.arms.get(key);
    if (cell2) cell2.arms |= armOf(d, LIGHT);
    else this.arms.set(key, { x, y, arms: armOf(d, LIGHT) });
  }
  turn(x, y) {
    this.turns.add(`${x},${y}`);
  }
  /** Draws the arms over what is on `canvas` (box borders become tees). */
  paint(canvas, glyphs, stroke) {
    if (canvas.ownership)
      canvas.ownership.owner = ownerFor(
        "connector",
        stroke ? checkStyle(["stroke:" + stroke]) : void 0
      );
    for (const [key, { x, y, arms }] of this.arms) {
      const corner = this.turns.has(key) ? CORNERS.find(([a]) => a === arms)?.[1] : void 0;
      const glyph = corner ? glyphs.rounded[corner] : glyphFor(arms, glyphs);
      if (glyph) canvas.draw(x, y, glyph);
    }
    if (canvas.ownership) canvas.ownership.owner = canvas.ownership.defaultOwner;
  }
};
function line(track, ax, ay, bx, by) {
  if (ax === bx && ay === by) return;
  const d = dirOf({ x: ax, y: ay }, { x: bx, y: by });
  const back = opposite(d);
  const steps = Math.abs(bx - ax) + Math.abs(by - ay);
  const dx = Math.sign(bx - ax);
  const dy = Math.sign(by - ay);
  for (let i = 0; i <= steps; i++) {
    const x = ax + i * dx;
    const y = ay + i * dy;
    if (i < steps) track.add(x, y, d);
    if (i > 0) track.add(x, y, back);
  }
}
var cell = (p, dy) => [Math.floor(p.x), Math.floor(p.y - dy)];
function arc(track, p, q, sweep, dy) {
  const cross = (c) => (p.x - c.x) * (q.y - c.y) - (p.y - c.y) * (q.x - c.x);
  const first = { x: p.x, y: q.y };
  const corner = cross(first) > 0 === sweep ? { x: q.x, y: p.y } : first;
  const [px, py] = cell(p, dy);
  const [qx, qy] = cell(q, dy);
  const [cx, cy] = cell(corner, dy);
  line(track, px, py, cx, cy);
  line(track, cx, cy, qx, qy);
  track.turn(cx, cy);
}
function path(track, p, ox, oy, dy) {
  let from = { x: p.start.x + ox, y: p.start.y + oy };
  for (const s of p.segments) {
    const to = { x: s.x + ox, y: s.y + oy };
    if (s.kind === "arc") arc(track, from, to, s.sweep, dy);
    else line(track, ...cell(from, dy), ...cell(to, dy));
    from = to;
  }
}
function leaf(canvas, glyphs, e, origin, dy, colours) {
  const { x: ox, y: oy } = origin;
  const box = e.box;
  const [x0, y0] = cell({ x: ox + box.x, y: oy + box.y }, dy);
  const [x1, y1] = cell({ x: ox + box.x + box.width, y: oy + box.y + box.height }, dy);
  const rect = { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  if (canvas.ownership) {
    const prefix = colourPrefix(e.kind);
    const fill = colours[`${prefix}Fill`];
    const stroke = colours[`${prefix}Stroke`];
    const color = colours[prefix === "terminal" ? "terminalTextColor" : "nonTerminalTextColor"];
    const style = checkStyle(
      [fill && "fill:" + fill, stroke && "stroke:" + stroke, color && "color:" + color].filter(
        (v) => Boolean(v)
      )
    );
    boxOwnership(canvas, style, rect);
    canvas.ownership.label = ownerFor("label", style);
  }
  if (e.kind === "special") drawFrame(canvas, glyphs.dotted, rect);
  else if (e.kind === "nonterminal" || glyphs.name === "unicode")
    drawBox(canvas, glyphs, rect, { form: e.kind === "terminal" ? "rounded" : "square" });
  else drawFrame(canvas, { ...glyphs.solid, ...ASCII_TERMINAL }, rect);
  if (!e.text) return;
  const text = cellText(e.text.text);
  const [, row] = cell({ x: 0, y: oy + e.text.y }, dy);
  const inner = rect.width - 2;
  drawText(canvas, x0 + 1 + Math.max(0, Math.floor((inner - cellWidth(text)) / 2)), row, text);
}
function rule(canvas, track, glyphs, r, dy, colours) {
  const { x: rx, y: ry } = r.origin;
  const walk = (e, ox, oy) => {
    if (e.box) leaf(canvas, glyphs, e, { x: ox, y: oy }, dy, colours);
    for (const p of e.paths) path(track, p, ox, oy, dy);
    for (const c of e.children) walk(c, ox + c.x, oy + c.y);
  };
  walk(r.definition, rx + r.definition.x, ry + r.definition.y);
  path(track, r.leadIn, rx, ry, dy);
  path(track, r.leadOut, rx, ry, dy);
}
function drawRailroad(layout, glyphs, styleCells) {
  const canvas = new Canvas(0, 0, styleCells);
  const track = new Track();
  const dy = layout.rules[0]?.origin.y ?? 0;
  for (const r of layout.rules) rule(canvas, track, glyphs, r, dy, layout.config.colours);
  const { lineColor, ruleNameColor, markerFill } = layout.config.colours;
  track.paint(canvas, glyphs, lineColor);
  if (canvas.ownership) {
    canvas.ownership.label = ownerFor(
      "label",
      ruleNameColor ? checkStyle(["color:" + ruleNameColor]) : void 0
    );
    canvas.ownership.owner = ownerFor(
      "connector",
      markerFill ? checkStyle(["stroke:" + markerFill]) : void 0
    );
  }
  for (const r of layout.rules) {
    const { x: rx, y: ry } = r.origin;
    const [nx, ny] = cell({ x: rx + r.label.x, y: ry + r.label.y }, dy);
    drawText(canvas, nx, ny, cellText(r.label.text));
    for (const m of [r.start, r.end]) {
      const [mx, my] = cell({ x: rx + m.cx, y: ry + m.cy }, dy);
      canvas.set(mx, my, glyphs.circle);
    }
  }
  canvas.ownership?.finish(0, 0, []);
  return canvas.toString();
}

// diagram-railroad/src/ascii/warnings.ts
var WHAT = {
  style: "colours or fonts",
  lengths: "px lengths (text has its own)",
  accessibility: "accTitle and accDescr"
};
function statementIds(ast, types, out) {
  if (!ast) return;
  if (types.includes(ast.type)) out.push(ast.id);
  for (const child of ast.children ?? []) statementIds(child, types, out);
}
function configKeys(section) {
  const style = [...Object.keys(RAILROAD_COLOUR_KEYS), "fontFamily", "fontSize"].filter(
    (key) => section[key] !== void 0
  );
  const lengths = Object.keys(RAILROAD_LAYOUT_DEFAULTS).filter(
    (key) => section[key] !== void 0 && configLength(section[key]) !== RAILROAD_LAYOUT_DEFAULTS[key]
  );
  return { style, lengths };
}
function asciiWarnings(model, section, ast, styledOutput = false) {
  const keys = configKeys(section);
  if (styledOutput)
    keys.style = keys.style.filter(
      (key) => !(key in RAILROAD_COLOUR_KEYS) || typeof section[key] !== "string" || !parseColor(section[key])
    );
  const acc = [];
  statementIds(ast, ["AccTitle", "AccDescr"], acc);
  const out = [];
  for (const feature of ["style", "lengths"]) {
    if (keys[feature].length === 0) continue;
    const named = keys[feature].map((k) => `railroad.${k}`).join(", ");
    out.push({
      code: "ASCII_DROPPED",
      feature,
      astIds: [],
      message: `Text output has no ${WHAT[feature]}; ${named} dropped.`
    });
  }
  if (acc.length > 0 || model.accTitle.trim() !== "" || model.accDescr.trim() !== "")
    out.push({
      code: "ASCII_DROPPED",
      feature: "accessibility",
      astIds: acc,
      message: `Text output has no ${WHAT.accessibility}; dropped.`
    });
  return out;
}

// diagram-railroad/src/ascii.ts
function ascii2(model, layout, ctx) {
  const { charset, padding } = asciiOptions(ctx.config);
  const units = ctx.units.id === "cell" ? ctx.units : cellProfile(padding);
  const laid = layout?.units === "cell" ? layout : layoutInCells(model, { ...ctx, measurer: cellMeasurer, units });
  for (const w of asciiWarnings(model, railroadSection(ctx), ctx.ast, Boolean(ctx.styleCells)))
    ctx.warn(w);
  return drawRailroad(laid, charset === "ascii" ? ascii : unicode, ctx.styleCells);
}
export {
  ascii2 as ascii
};
