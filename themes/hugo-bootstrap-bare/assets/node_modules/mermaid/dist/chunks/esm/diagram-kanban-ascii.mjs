import {
  kanbanBoardOrder,
  kanbanLayoutInput,
  layoutKanban,
  priorityWarning,
  ticketUrl
} from "./chunk-CGB3PVHQ.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  droppedFeatures,
  finish,
  glyphSetOf,
  losesLabelStyle,
  markRuns
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  RIGHT,
  UP,
  armOf,
  asciiOptions,
  cellMeasurer,
  drawBox,
  drawText,
  glyphFor
} from "./chunk-WFDFES4D.mjs";
import {
  cls
} from "./chunk-VWTZUDWZ.mjs";
import {
  cellProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-kanban/src/ascii/draw.ts
var PRIORITY_TAGS = {
  "Very High": "!!",
  High: "!",
  Low: "-",
  "Very Low": "--"
};
var HEAVY = /* @__PURE__ */ new Set(["Very High", "High"]);
var CORNER = 1;
var RULE = 1;
var BESIDE = 1;
var SLACK = 1e-9;
var at = (v, origin) => Math.floor(v - origin + SLACK);
function cellRect(r, layout) {
  const x = at(r.x, layout.bounds.x);
  const y = at(r.y, layout.bounds.y);
  return {
    x,
    y,
    width: at(r.x + r.width, layout.bounds.x) - x,
    height: at(r.y + r.height, layout.bounds.y) - y
  };
}
function writeLabel(canvas, label, x, y, glyphs, align) {
  const { text } = label;
  text.lines.forEach((runs, i) => {
    let line = runs.map((r) => r.text).join("");
    if (glyphs.name === "ascii" && text.left) line = line.replace(/^(\s*)[•◦]/, "$1-");
    const width = text.widths[i] ?? 0;
    let lineX = x + (text.indents[i] ?? 0);
    if (!text.left && align === "right") lineX = x + text.width - width;
    else if (!text.left && typeof align === "object")
      lineX = x + Math.floor((align.centre - width) / 2);
    drawText(canvas, lineX, y + i, line);
    const owners = canvas.ownership;
    if (owners) markRuns(owners.mark.bind(owners), lineX, y + i, runs);
  });
}
function priorityEdge(canvas, glyphs, r, priority) {
  const heavy = HEAVY.has(priority);
  const bottom = r.y + r.height - 1;
  const side = heavy ? glyphs.thick.v : glyphs.dotted.v;
  for (let j = r.y + 1; j < bottom; j++) canvas.set(r.x, j, side);
  if (heavy && glyphs.name === "unicode") {
    canvas.set(r.x, r.y, glyphFor(armOf(DOWN, 2) | armOf(RIGHT, 1), glyphs));
    canvas.set(r.x, bottom, glyphFor(armOf(UP, 2) | armOf(RIGHT, 1), glyphs));
  }
  if (glyphs.name !== "ascii") return;
  const tag = `[${PRIORITY_TAGS[priority]}]`;
  const room = r.width - 2 * CORNER;
  if (room >= tag.length + 2 * RULE) drawText(canvas, r.x + CORNER + RULE, r.y, tag);
  else if (room >= tag.length) drawText(canvas, r.x + CORNER, r.y, tag);
}
function drawKanban(layout, glyphs, styleCells) {
  const canvas = new Canvas(0, 0, styleCells);
  const ox = layout.bounds.x;
  const oy = layout.bounds.y;
  for (const column of layout.columns) drawBox(canvas, glyphs, cellRect(column, layout));
  for (const card of layout.cards) {
    const r = cellRect(card, layout);
    drawBox(canvas, glyphs, r);
    if (card.bar) priorityEdge(canvas, glyphs, r, card.bar.priority);
  }
  for (const column of layout.columns) {
    const { title } = column;
    if (!title) continue;
    const r = cellRect(column, layout);
    const y = at(title.y, oy);
    const first = title.text.widths[0] ?? 0;
    const x = title.text.left ? at(title.x, ox) : r.x + Math.floor((r.width - first) / 2);
    if (y === r.y) {
      canvas.set(x - BESIDE, y, " ");
      canvas.set(x + first, y, " ");
    }
    if (title.text.left) writeLabel(canvas, title, x, y, glyphs, "left");
    else writeLabel(canvas, title, r.x, y, glyphs, { centre: r.width });
  }
  for (const card of layout.cards)
    for (const [label, align] of [
      [card.title, "left"],
      [card.ticket, "left"],
      [card.assignee, "right"]
    ])
      if (label) writeLabel(canvas, label, at(label.x, ox), at(label.y, oy), glyphs, align);
  return finish(canvas, void 0);
}

// diagram-kanban/src/ascii/warnings.ts
var WHAT = {
  style: "classes (:::)",
  emphasis: "support for some inline label styles",
  link: "ticket links (kanban.ticketBaseUrl)",
  icon: "icons (::icon() and @{ icon })",
  accessibility: "accTitle and accDescr"
};
var STATEMENTS = {
  accessibility: ["AccTitle", "AccDescr"]
};
function asciiWarnings(model, layout, ctx, ast, styledOutput = false) {
  const acc = model.accTitle.trim() !== "" || model.accDescr.trim() !== "";
  const dropped = droppedFeatures(WHAT, acc ? STATEMENTS : {});
  if (acc) dropped.add("accessibility");
  const drawnAs = /* @__PURE__ */ new Map();
  for (const c of layout.columns) drawnAs.set(c.ast, { labels: [c.title] });
  for (const c of layout.cards)
    drawnAs.set(c.ast, {
      labels: [c.title, c.ticket, c.assignee],
      ...c.ticket ? { ticket: c.ticket } : {}
    });
  const refused = [];
  const linkCtx = { ...ctx, warn: (w) => void refused.push(w) };
  for (const item of kanbanBoardOrder(model)) {
    const drawn = drawnAs.get(item.ast);
    if (!drawn) continue;
    if (cls(item.classes) !== "") dropped.add("style", item.ast);
    if (drawn.labels.some((l) => losesLabelStyle(l?.text, styledOutput)))
      dropped.add("emphasis", item.ast);
    if (drawn.ticket && ticketUrl(item.ticket, linkCtx)) dropped.add("link", item.ast);
    if (item.icon !== void 0 && item.icon.trim() !== "") dropped.add("icon", item.ast);
  }
  return dropped.warnings(ast);
}

// diagram-kanban/src/ascii.ts
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutKanban(kanbanLayoutInput(model), {
    ...ctx,
    measurer: cellMeasurer,
    units: cellProfile(padding)
  });
}
function ascii(model, layout, ctx) {
  const laid = layout.units === "cell" ? layout : layoutAscii(model, ctx);
  const glyphs = glyphSetOf(ctx.config);
  const items = new Map(model.items.map((item) => [item.ast, item]));
  const priority = priorityWarning(laid.cards.flatMap((c) => items.get(c.ast) ?? []));
  if (priority) ctx.warn(priority);
  for (const w of asciiWarnings(model, laid, ctx, ctx.ast, Boolean(ctx.styleCells))) ctx.warn(w);
  return drawKanban(laid, glyphs, ctx.styleCells);
}
export {
  ascii
};
