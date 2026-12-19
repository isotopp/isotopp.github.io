import {
  unionRects
} from "./chunk-NFL4NRHO.mjs";
import {
  NUMERIC
} from "./chunk-KES5AG7G.mjs";
import {
  checkUrl,
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  fromPx,
  growRect
} from "./chunk-MY6BSTRB.mjs";

// diagram-kanban/src/codes.ts
var KANBAN_ITEM_WITHOUT_COLUMN = "KANBAN_ITEM_WITHOUT_COLUMN";
var KANBAN_DECORATION_BEFORE_ITEM = "KANBAN_DECORATION_BEFORE_ITEM";
var KANBAN_DATA_EMPTY = "KANBAN_DATA_EMPTY";
var KANBAN_SHAPE = "KANBAN_SHAPE";
var KANBAN_CONFIG_IGNORED = "KANBAN_CONFIG_IGNORED";
var KANBAN_PRIORITY = "KANBAN_PRIORITY";

// diagram-kanban/src/priority.ts
var BAR_PRIORITIES = ["Very High", "High", "Low", "Very Low"];
var NO_BAR_PRIORITY = "Medium";
var BAR = new Set(BAR_PRIORITIES);
var KNOWN = /* @__PURE__ */ new Set([...BAR_PRIORITIES, NO_BAR_PRIORITY]);
var isBarPriority = (p) => BAR.has(p);
var isKnownPriority = (p) => KNOWN.has(p);

// diagram-kanban/src/layout/extent.ts
function drawnRects(layout) {
  const halfStroke = layout.stroke / 2;
  const out = [];
  for (const column of layout.columns) {
    out.push(growRect(column, layout.columnStroke / 2));
    if (column.icon) out.push(column.icon);
    if (column.title) out.push(column.title);
  }
  for (const card of layout.cards) {
    out.push(growRect(card, halfStroke));
    if (card.icon) out.push(card.icon);
    for (const label of [card.title, card.ticket, card.assignee]) if (label) out.push(label);
    if (card.bar)
      out.push({
        x: card.bar.x - card.bar.width / 2,
        y: card.bar.y1,
        width: card.bar.width,
        height: card.bar.y2 - card.bar.y1
      });
  }
  return out;
}

// diagram-kanban/src/generated/config-defaults.ts
var kanbanConfigDefaults = {
  "useMaxWidth": true,
  "markdownAlwaysOn": true,
  "padding": 8,
  "sectionWidth": 200,
  "ticketBaseUrl": ""
};

// diagram-kanban/src/layout/metrics.ts
var SCHEMA_DEFAULTS = kanbanConfigDefaults;
var KANBAN_METRICS = {
  // The `kanban` config defaults (`pnpm gen:config`, the plugin's `configDefaults`).
  sectionWidth: SCHEMA_DEFAULTS.sectionWidth,
  padding: SCHEMA_DEFAULTS.padding,
  titleInset: 20,
  columnGap: 5,
  titleRow: 25,
  cardInset: 15,
  cardGap: 5,
  wrapInset: 35,
  minWrap: 1,
  labelInset: 10,
  iconGap: 6,
  cardPadY: 10,
  stackEnd: 30,
  stackMin: 50,
  radius: 5,
  barInsetX: 2,
  barInsetY: 2,
  barWidth: 4,
  stroke: 1
};
var METRIC_AXIS = {
  sectionWidth: "x",
  padding: "x",
  titleInset: "x",
  columnGap: "x",
  titleRow: "y",
  cardInset: "x",
  cardGap: "y",
  wrapInset: "x",
  minWrap: "x",
  labelInset: "x",
  iconGap: "x",
  cardPadY: "y",
  stackEnd: "y",
  stackMin: "y",
  radius: "x",
  barInsetX: "x",
  barInsetY: "y",
  barWidth: "x",
  stroke: "x"
};
var LENGTH_KEYS = Object.keys(KANBAN_METRICS).filter(
  (k) => k !== "sectionWidth" && k !== "padding"
);
var KANBAN_CELL_METRICS = {
  titleInset: 6,
  columnGap: 1,
  titleRow: 1,
  cardInset: 4,
  cardGap: 0,
  wrapInset: 8,
  minWrap: 1,
  labelInset: 2,
  iconGap: 0,
  cardPadY: 1,
  stackEnd: 2,
  stackMin: 3,
  radius: 0,
  barInsetX: 0,
  barInsetY: 0,
  barWidth: 1,
  stroke: 0
};
var PX_META_ROW = { grow: 0.5, lift: 0.25 };
var CELL_META_ROW = { grow: 1, lift: 0 };
var STACKED_META_ROW = { grow: 1, lift: 0 };
var CELL_UNITS = { lengths: KANBAN_CELL_METRICS, meta: CELL_META_ROW };
var COLUMN_TOP = 1.5;
var TITLE_PROBE = "M";
var FONT_WEIGHT = 400;
var MAX_LENGTH = 1e4;
var MIN_SECTION_WIDTH = KANBAN_METRICS.wrapInset + KANBAN_METRICS.minWrap;
function configLengths(config = {}, warn) {
  const ignored = (key, why, using) => warn?.({
    code: KANBAN_CONFIG_IGNORED,
    message: `Ignored kanban.${key}: ${why}; using ${using}`,
    path: `kanban.${key}`
  });
  const read = (key) => {
    const value = config[key];
    const fallback = KANBAN_METRICS[key];
    const n = typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
    if (typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= MAX_LENGTH) {
      if (key !== "sectionWidth") return n;
      if (n === 0) return fallback;
      if (n >= MIN_SECTION_WIDTH) return n;
      ignored(
        key,
        `a column narrower than ${MIN_SECTION_WIDTH} px leaves its cards no width`,
        MIN_SECTION_WIDTH
      );
      return MIN_SECTION_WIDTH;
    }
    if (value !== void 0) ignored(key, `it is not a number from 0 to ${MAX_LENGTH}`, fallback);
    return fallback;
  };
  return { sectionWidth: read("sectionWidth"), padding: read("padding") };
}

// diagram-kanban/src/layout/layout.ts
function unitsOf(units) {
  if (units.id === "cell") return CELL_UNITS;
  const lengths = {};
  for (const key of LENGTH_KEYS)
    lengths[key] = fromPx(units, KANBAN_METRICS[key], METRIC_AXIS[key]);
  lengths.minWrap = fromPx(units, KANBAN_METRICS.minWrap, "x", KANBAN_METRICS.minWrap);
  return { lengths, meta: PX_META_ROW };
}
function sectionWidthOf(ctx, lengths, asked, warnings) {
  const width = fromPx(ctx.units, asked, "x");
  const least = lengths.wrapInset + lengths.minWrap;
  if (width >= least) return width;
  const path = "kanban.sectionWidth";
  const at = warnings.findIndex((w) => w.path === path);
  const px = least * ctx.units.pxPerUnit.x;
  const warning = {
    code: KANBAN_CONFIG_IGNORED,
    message: `Ignored kanban.sectionWidth: a column narrower than ${least} ${ctx.units.id === "cell" ? "cells" : "px"} (${px} px) leaves its cards no width; using ${least}`,
    path
  };
  if (at < 0) warnings.unshift(warning);
  else warnings[at] = warning;
  return least;
}
function envOf(ctx) {
  const warnings = [];
  const config = configLengths(ctx.config.kanban ?? {}, (w) => warnings.push(w));
  const convert = (px, axis) => fromPx(ctx.units, px, axis);
  const { lengths, meta } = unitsOf(ctx.units);
  const sectionWidth = sectionWidthOf(ctx, lengths, config.sectionWidth, warnings);
  for (const w of warnings) ctx.warn(w);
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("fontSize"),
    weight: FONT_WEIGHT
  };
  const measure = (text, wrap, markdown, role) => {
    if (text === void 0) return void 0;
    const source = readLabel(text, { markdown }, ctx);
    const label = layoutLabel(source.text, font, wrap, ctx.measurer, {
      ...source,
      ...ctx.inline ? { inline: ctx.inline } : {},
      ...role ? { role } : {}
    });
    return label.lines.length === 0 ? void 0 : label;
  };
  const probe = measure(TITLE_PROBE, sectionWidth - lengths.titleInset);
  const line = heightOf(probe);
  return {
    lengths,
    meta,
    sectionWidth,
    padding: convert(config.padding, "x"),
    font,
    drawIcons: ctx.units.id !== "cell",
    iconSize: line,
    iconMinTitle: probe?.width ?? lengths.minWrap,
    titleRoom: Math.max(0, lengths.titleRow - line),
    measure
  };
}
var placed = (text, x, y) => ({
  x,
  y,
  width: text.width,
  height: text.height,
  text
});
var heightOf = (label) => label?.height ?? 0;
function measureHeader(env, source, room, role) {
  if (!env.drawIcons || source.icon === void 0) {
    const title2 = env.measure(source.title, room, source.markdown, role);
    return { ...title2 ? { title: title2 } : {}, height: heightOf(title2) };
  }
  const { iconGap } = env.lengths;
  const slot = env.iconSize + iconGap;
  const beside = room >= slot + env.iconMinTitle;
  const size = beside ? env.iconSize : Math.min(env.iconSize, room);
  const title = env.measure(source.title, beside ? room - slot : room, source.markdown, role);
  let height = size;
  if (title) height = beside ? Math.max(title.height, size) : size + iconGap + title.height;
  return {
    ...title ? { title } : {},
    icon: { size, reference: source.icon, beside },
    height
  };
}
function placeHeader(header, anchor, y, iconGap, align) {
  const start = (width) => align === "centre" ? anchor - width / 2 : anchor;
  if (!header.icon)
    return header.title ? { title: placed(header.title, start(header.title.width), y) } : {};
  const { size, reference, beside } = header.icon;
  if (!header.title) return { icon: { x: start(size), y, width: size, height: size, reference } };
  if (beside) {
    const iconX = start(size + iconGap + header.title.width);
    return {
      icon: { x: iconX, y, width: size, height: size, reference },
      title: placed(header.title, iconX + size + iconGap, y)
    };
  }
  return {
    icon: { x: start(size), y, width: size, height: size, reference },
    title: placed(header.title, start(header.title.width), y + size + iconGap)
  };
}
function cardOf(env, source, column, index, centre, top) {
  const { lengths } = env;
  const wrap = env.sectionWidth - lengths.wrapInset;
  const header = measureHeader(env, source, wrap, "node");
  const ticket = env.measure(source.ticket, wrap, void 0, "node");
  const assignee = env.measure(source.assigned, wrap, void 0, "node");
  const width = env.sectionWidth - lengths.cardInset;
  const left = centre - width / 2;
  const stacked = ticket !== void 0 && assignee !== void 0 && ticket.width + assignee.width >= width - 2 * lengths.labelInset;
  const meta = stacked ? STACKED_META_ROW : env.meta;
  const metaRow = stacked ? heightOf(ticket) + heightOf(assignee) : Math.max(heightOf(ticket), heightOf(assignee));
  const height = header.height + 2 * lengths.cardPadY + metaRow * meta.grow;
  const titleTop = top + lengths.cardPadY - metaRow * meta.lift;
  const metaTop = titleTop + header.height;
  const bar = source.priority !== void 0 && isBarPriority(source.priority) ? {
    x: left + lengths.barInsetX,
    y1: top + lengths.barInsetY,
    y2: top + height - lengths.barInsetY,
    width: lengths.barWidth,
    priority: source.priority
  } : void 0;
  return {
    ast: source.ast,
    column,
    index,
    x: left,
    y: top,
    width,
    height,
    ...placeHeader(header, left + lengths.labelInset, titleTop, lengths.iconGap, "left"),
    ...ticket ? { ticket: placed(ticket, left + lengths.labelInset, metaTop) } : {},
    ...assignee ? {
      assignee: placed(
        assignee,
        left + width - lengths.labelInset - assignee.width,
        stacked ? metaTop + heightOf(ticket) : metaTop
      )
    } : {},
    ...bar ? { bar } : {}
  };
}
function layoutKanban(input, ctx) {
  const env = envOf(ctx);
  const { lengths, sectionWidth: W } = env;
  const top = -COLUMN_TOP * W;
  const headers = input.columns.map((c) => measureHeader(env, c, W - lengths.titleInset, "group"));
  const titleRow = Math.max(lengths.titleRow, ...headers.map((h) => h.height + env.titleRoom));
  const columns = [];
  const cards = [];
  let ordinal = 0;
  input.columns.forEach((source, k) => {
    ordinal++;
    const left = W / 2 + k * (W + lengths.columnGap);
    const centre = left + W / 2;
    const stackTop = top + titleRow;
    let y = stackTop;
    source.cards.forEach((card, i) => {
      const laid = cardOf(env, card, k, i, centre, y);
      cards.push(laid);
      y += laid.height + lengths.cardGap;
    });
    columns.push({
      ast: source.ast,
      ordinal,
      x: left,
      y: top,
      width: W,
      height: Math.max(y - stackTop + lengths.stackEnd, lengths.stackMin) + titleRow - lengths.titleRow,
      ...placeHeader(headers[k], centre, top, lengths.iconGap, "centre")
    });
  });
  const stroke = lengths.stroke;
  const columnStroke = ctx.units.id === "cell" ? stroke : ctx.theme.number("kanbanColumnStrokeWidth");
  return {
    units: ctx.units.id,
    font: env.font,
    sectionWidth: W,
    titleRow,
    radius: lengths.radius,
    stroke,
    columnStroke,
    columns,
    cards,
    bounds: growRect(unionRects(drawnRects({ columns, cards, stroke, columnStroke })), env.padding)
  };
}

// diagram-kanban/src/layout/adapter.ts
var labelOf = (item) => item.markdown ? { title: item.label, markdown: true } : { title: item.label };
var iconOf = (item) => {
  const icon = item.icon?.trim();
  return icon ? { icon } : {};
};
function cardOf2(item) {
  return {
    ast: item.ast,
    ...labelOf(item),
    ...iconOf(item),
    ...item.ticket === void 0 ? {} : { ticket: item.ticket },
    ...item.assigned === void 0 ? {} : { assigned: item.assigned },
    ...item.priority !== void 0 && item.priorityKind !== "other" ? { priority: item.priority } : {}
  };
}
function kanbanLayoutInput(model) {
  const columns = [];
  for (const column of model.columns) {
    const item = model.items[column.item];
    if (!item) continue;
    const cards = [];
    for (const k of column.cards) {
      const card = model.items[k];
      if (card) cards.push(cardOf2(card));
    }
    columns.push({ ast: item.ast, ...labelOf(item), ...iconOf(item), cards });
  }
  return { columns };
}

// diagram-kanban/src/render/priority.ts
var SHOWN = 60;
function priorityWarning(cards) {
  const values = /* @__PURE__ */ new Map();
  for (const card of cards) {
    const p = card.priority;
    if (p === void 0 || card.priorityKind !== "other" && isKnownPriority(p)) continue;
    let ids = values.get(p);
    if (!ids) values.set(p, ids = []);
    ids.push(card.ast);
  }
  if (values.size === 0) return void 0;
  const names = [...values.keys()].map((v) => JSON.stringify(v.slice(0, SHOWN))).join(", ");
  return {
    code: KANBAN_PRIORITY,
    message: `Kanban priority ${names} is not drawn: use Very High, High, Medium, Low or Very Low (case-sensitive).`,
    astIds: [...values.values()].flat()
  };
}

// diagram-kanban/src/model.ts
function kanbanBoardOrder(model) {
  const out = [];
  for (const column of model.columns) {
    for (const k of [column.item, ...column.cards]) {
      const item = model.items[k];
      if (item) out.push(item);
    }
  }
  return out;
}

// diagram-kanban/src/render/links.ts
var PLACEHOLDER = "#TICKET#";
var RE_DRAWN_TAG = /<\/?(?:b|strong|i|em|u|ins|s|strike|del|sub|sup|br)(?:\s[^<>]*)?\/?>/gi;
function ticketUrl(ticket, ctx) {
  const base = ctx.config.kanban?.ticketBaseUrl;
  const text = ticket?.replace(RE_DRAWN_TAG, "");
  if (!text || typeof base !== "string" || base === "") return void 0;
  return checkUrl(
    base.replace(PLACEHOLDER, () => text),
    ctx
  );
}

export {
  KANBAN_ITEM_WITHOUT_COLUMN,
  KANBAN_DECORATION_BEFORE_ITEM,
  KANBAN_DATA_EMPTY,
  KANBAN_SHAPE,
  kanbanConfigDefaults,
  layoutKanban,
  kanbanLayoutInput,
  priorityWarning,
  kanbanBoardOrder,
  ticketUrl
};
