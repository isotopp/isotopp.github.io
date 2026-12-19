import {
  authoredColours
} from "./chunk-Z4MGY6NP.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import {
  fontWeightOf,
  lengthReader
} from "./chunk-KES5AG7G.mjs";
import {
  fontSizePx,
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  checkColor,
  checkCssColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-timeline/src/layout/metrics.ts
var TIMELINE_METRICS = {
  common: {
    originX: 50,
    originY: 50,
    heightEm: 1.1 * 0.5,
    fontSize: 16,
    titleBaseline: 20,
    titleFontSize: "4ex",
    titleFontWeight: 700,
    titleReferenceFontSize: 16,
    minWrap: 1,
    axisWidth: 4,
    connectorWidth: 2,
    ruleWidth: 3,
    gradientWidth: 2,
    arrowBack: 5,
    arrowAhead: 1,
    arrowHalf: 2,
    leftMargin: 150,
    padding: 50
  },
  lr: {
    wrap: 150,
    padding: 20,
    floorExtra: 20,
    pitch: 200,
    sectionTrim: 50,
    sectionGap: 50,
    axisGap: 50,
    eventLead: 200,
    eventAxisGap: 50,
    eventMinHeight: 50,
    eventGap: 10,
    axisEndMargins: 3
  },
  td: {
    periodWrap: 200,
    eventWrap: 300,
    padding: 5,
    taskAxisGap: 20,
    eventAxisGap: 50,
    eventGap: 10,
    sectionTaskGap: 20,
    rowGap: 30,
    sectionMinWrap: 50,
    axisTopEm: 2,
    axisBottomEm: 0.5,
    axisBottomPad: 20
  }
};

// diagram-timeline/src/layout/env.ts
var TIMELINE_CONFIG_IGNORED = "TIMELINE_CONFIG_IGNORED";
var ignoreWarning = () => void 0;
var WEIGHT_NORMAL = 400;
var WEIGHT_BOLD = 700;
function scaleColors(theme) {
  return theme.value("timelineScaleColors") === "true";
}
function boxStrokes(theme) {
  const { ruleWidth, gradientWidth } = TIMELINE_METRICS.common;
  if (!scaleColors(theme)) return { outline: theme.number("strokeWidth"), rule: 0 };
  return theme.gradient() ? { outline: gradientWidth, rule: gradientWidth } : { outline: 0, rule: ruleWidth };
}
function envOf(ctx) {
  const m = TIMELINE_METRICS;
  const conf = ctx.config.timeline ?? {};
  const lengthOf = lengthReader(TIMELINE_CONFIG_IGNORED, ctx.warn);
  const fontSize = ctx.theme.number("fontSize");
  const formulaSize = lengthOf(ctx.config.fontSize, m.common.fontSize, "fontSize");
  const family = ctx.theme.value("fontFamily");
  const font = {
    family,
    size: fontSize,
    weight: fontWeightOf(ctx.theme.value("fontWeight"), WEIGHT_BOLD, WEIGHT_NORMAL)
  };
  const titleSize = fontSizePx(m.common.titleFontSize, fontSize);
  const refSize = m.common.titleReferenceFontSize;
  const titleRefSize = fontSizePx(m.common.titleFontSize, refSize);
  const stroke = scaleColors(ctx.theme) ? void 0 : ctx.theme.number("strokeWidth");
  const reading = {
    config: ctx.config,
    warn: ctx.warn ?? ignoreWarning,
    ...ctx.inline ? { inline: ctx.inline } : {}
  };
  return {
    m,
    fontSize: formulaSize,
    leftMargin: lengthOf(conf.leftMargin, m.common.leftMargin, "timeline.leftMargin"),
    padding: lengthOf(conf.padding, m.common.padding, "timeline.padding"),
    multicolor: conf.disableMulticolor !== true,
    axisWidth: stroke ?? m.common.axisWidth,
    connectorWidth: stroke ?? m.common.connectorWidth,
    strokes: boxStrokes(ctx.theme),
    font,
    titleFont: { family, size: titleSize, weight: m.common.titleFontWeight },
    titleReferenceFont: { family, size: titleRefSize, weight: m.common.titleFontWeight },
    measure: (text, wrap, f = font) => {
      const source = readLabel(text, {}, reading);
      return layoutLabel(source.text, f, Math.max(wrap, m.common.minWrap), ctx.measurer, {
        ...source,
        inline: ctx.inline,
        keepWords: true
      });
    },
    boxHeight: (label, padding) => label.height + formulaSize * m.common.heightEm + padding
  };
}
function groupsOf(model) {
  const by = /* @__PURE__ */ new Map();
  model.periods.forEach((p, i) => {
    const list = by.get(p.section) ?? [];
    list.push(i);
    by.set(p.section, list);
  });
  const out = [];
  const lead = by.get(void 0);
  if (lead) out.push({ periods: lead });
  model.sections.forEach((_, s) => out.push({ section: s, periods: by.get(s) ?? [] }));
  return out;
}
function slotOf(env, model, p, index) {
  if (model.sections.length > 0) return p.section ?? 0;
  return env.multicolor ? index : 0;
}
function arrowAt(env, x1, y1, x2, y2, width) {
  const { arrowBack, arrowAhead, arrowHalf } = env.m.common;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const [dx, dy] = len > 0 ? [(x2 - x1) / len, (y2 - y1) / len] : [1, 0];
  const at = (along, across) => ({
    x: x2 + dx * along * width - dy * across * width,
    y: y2 + dy * along * width + dx * across * width
  });
  return {
    tip: at(arrowAhead, 0),
    left: at(-arrowBack, -arrowHalf),
    right: at(-arrowBack, arrowHalf)
  };
}
function line(env, x1, y1, x2, y2, width) {
  return { x1, y1, x2, y2, width, arrow: arrowAt(env, x1, y1, x2, y2, width) };
}
var overflow = (label, wrap) => Math.max(0, label.width - wrap);
var Bounds = class extends RectUnion {
  point(x, y) {
    super.add({ x, y, width: 0, height: 0 });
    return this;
  }
  add(r) {
    return this.point(r.x, r.y).point(r.x + r.width, r.y + r.height);
  }
  /** The line's ends only, as v12's `getBBox` measured it. */
  segment(l) {
    return this.point(l.x1, l.y1).point(l.x2, l.y2);
  }
  /** The line as drawn: its stroke and its arrowhead. */
  stroke(l) {
    const half = l.width / 2;
    for (const [x, y] of [
      [l.x1, l.y1],
      [l.x2, l.y2]
    ])
      this.point(x - half, y - half).point(x + half, y + half);
    for (const p of [l.arrow.tip, l.arrow.left, l.arrow.right]) this.point(p.x, p.y);
    return this;
  }
  get empty() {
    return this.rect().width < 0;
  }
  /** The box; a point at `origin` when nothing was added. */
  box(origin) {
    return this.empty ? { x: origin.x, y: origin.y, width: 0, height: 0 } : this.rect();
  }
};
function titleBlock(env, title) {
  if (title === void 0 || title.trim() === "") return { shift: 0 };
  const label = env.measure(title, Infinity, env.titleFont);
  const ref = env.measure(title, Infinity, env.titleReferenceFont);
  const refBottom = -ref.baseline + ref.lineHeight;
  const bottom = -label.baseline + label.height;
  return { label, shift: Math.max(0, bottom - refBottom) };
}
function titleAt(env, block, x) {
  const text = block.label;
  if (!text) return void 0;
  return {
    x,
    y: env.m.common.titleBaseline - text.baseline,
    width: text.width,
    height: text.height,
    text
  };
}
function placeTitle(env, heading, sections, periods, connectors, origin) {
  const content = new Bounds();
  for (const s of sections) content.add(s);
  for (const p of periods) {
    content.add(p);
    for (const e of p.events) content.add(e);
  }
  for (const c of connectors) content.segment(c);
  const box = content.box(origin);
  const title = titleAt(env, heading, box.width / 2 - env.leftMargin);
  return { content, box, title };
}

// diagram-timeline/src/codes.ts
var TIMELINE_PALETTE_IGNORED = "TIMELINE_PALETTE_IGNORED";

// diagram-timeline/src/render/paint.ts
var PALETTE_SLOTS = 12;
var EVENT_BRIGHTNESS = 1.2;
var EVENT_OFFSET_SHARE = 0.5;
var NORMAL_WEIGHT = 400;
var byte = (n) => Math.round(Math.min(Math.max(n, 0), 255)).toString(16).padStart(2, "0");
function brighter(c, rgba) {
  if (!rgba) return c;
  const up = (v) => byte(Math.round(Math.min(Math.max(v, 0), 255)) * EVENT_BRIGHTNESS);
  const alpha = rgba[3] >= 1 ? "" : byte(rgba[3] * 255);
  const hex = "#" + up(rgba[0]) + up(rgba[1]) + up(rgba[2]) + (alpha === "ff" ? "" : alpha);
  return checkColor(hex) ?? c;
}
function weightOf(value) {
  if (value === "bold" || value === "bolder") return 700;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : NORMAL_WEIGHT;
}
var RE_SCALE_SLOT = /^(cScale(?:Inv|Label)?)(0|[1-9]\d?)$/;
function unreadPalettes(theme) {
  return scaleColors(theme) ? [] : ["cScaleInv"];
}
function warnUnreadPalettes(ctx) {
  const unread = unreadPalettes(ctx.theme);
  if (unread.length === 0) return;
  const keys = [...authoredColours(ctx.config)].filter((key) => {
    const m = RE_SCALE_SLOT.exec(key);
    return m !== null && unread.includes(m[1]) && Number(m[2]) < PALETTE_SLOTS;
  });
  if (keys.length === 0) return;
  const them = keys.length === 1 ? "it" : "them";
  ctx.warn({
    code: TIMELINE_PALETTE_IGNORED,
    message: `The active theme's timeline draws no bottom rule, so it ignores ${keys.join(", ")}. Set theme: classic to use ${them}.`
  });
}
var MAX_PALETTE = 64;
function splitPalette(raw) {
  const out = [];
  let depth = 0;
  let start = 0;
  const push = (end) => {
    const item = raw.slice(start, end).trim();
    if (item !== "") out.push(item);
    start = end + 1;
  };
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return void 0;
    else if (ch === "," && depth === 0) push(i);
  }
  if (depth !== 0) return void 0;
  push(raw.length);
  return out;
}
function hasAuthoredList(config, name) {
  const vars = config.themeVariables;
  if (typeof vars !== "object" || vars === null || !Object.hasOwn(vars, name)) return false;
  const raw = vars[name];
  let items;
  if (Array.isArray(raw)) items = raw;
  else if (typeof raw === "string") items = splitPalette(raw);
  return items !== void 0 && items.length > 0 && items.length <= MAX_PALETTE && items.every((item) => typeof item === "string" && checkCssColor(item) !== void 0);
}
function scaleOverrides(ctx) {
  const { theme, config } = ctx;
  const authored = authoredColours(config);
  const lists = /* @__PURE__ */ new Map();
  const hasList = (name) => {
    let hit = lists.get(name);
    if (hit === void 0) {
      hit = hasAuthoredList(config, name);
      lists.set(name, hit);
    }
    return hit;
  };
  const has = (name, slot) => theme.palette(name).length > 0 && (hasList(name) || authored.has(`${name}${slot % PALETTE_SLOTS}`));
  const color = (name, slot, bright) => {
    if (!has(name, slot)) return void 0;
    const list = theme.palette(name);
    const i = slot % PALETTE_SLOTS % list.length;
    return bright ? brighter(list[i], theme.paletteRgba(name)[i]) : list[i];
  };
  return { has, color };
}
var tinted = (theme) => theme.value("timelineTintedBoxes") === "true" && theme.gradient() === void 0 && theme.palette("borderColorArray").length > 0;
function paints(ctx, titled, slots = []) {
  const { theme } = ctx;
  const overrides = scaleOverrides(ctx);
  const live = theme.autoDeclarations() !== void 0;
  const refs = /* @__PURE__ */ new Map();
  const named = (name, bright) => {
    let ref = refs.get(name);
    if (ref === void 0) refs.set(name, ref = theme.color(name));
    if (!bright || live) return ref;
    return brighter(ref, theme.rgba(name));
  };
  const on = (literal, name, bright) => {
    if (!live || !literal) return named(name, bright);
    const c = checkColor(theme.value(name));
    if (c === void 0) return named(name, bright);
    return bright ? brighter(c, theme.rgba(name)) : c;
  };
  const at = (slot, length) => slot % PALETTE_SLOTS % length;
  const slotted = (name, slot, bright) => {
    const list = theme.palette(name);
    if (list.length === 0) return void 0;
    const i = at(slot, list.length);
    return bright ? brighter(list[i], theme.paletteRgba(name)[i]) : list[i];
  };
  const gradient = theme.gradient() !== void 0;
  const widths = boxStrokes(theme);
  const weight = weightOf(theme.value("fontWeight"));
  const label = {
    "font-weight": weight === NORMAL_WEIGHT ? void 0 : String(weight)
  };
  let paintOf;
  let line2;
  let shadow;
  if (scaleColors(theme)) {
    const fill = theme.palette("cScale");
    const inv = theme.palette("cScaleInv");
    const text = theme.palette("cScaleLabel");
    line2 = slotted("cScaleLabel", PALETTE_SLOTS - 1, false) ?? named("nodeBorder", false);
    if (gradient || fill.length === 0) named("mainBkg", false);
    if (gradient || inv.length === 0 || text.length === 0) named("nodeBorder", false);
    const outline = gradient ? theme.outline("nodeBorder") : void 0;
    paintOf = (slot, bright) => {
      const tint = gradient ? overrides.color("cScale", slot, bright) : slotted("cScale", slot, bright);
      const lit = tint !== void 0;
      return {
        fill: tint ?? named("mainBkg", bright),
        stroke: outline,
        strokeWidth: gradient ? widths.outline : void 0,
        text: slotted("cScaleLabel", slot, bright) ?? on(lit, "nodeBorder", bright),
        rule: {
          stroke: gradient ? overrides.color("cScaleInv", slot, bright) ?? named("nodeBorder", bright) : slotted("cScaleInv", slot, bright) ?? on(lit, "nodeBorder", bright),
          width: widths.rule
        }
      };
    };
  } else if (tinted(theme)) {
    const count = theme.palette("borderColorArray").length;
    line2 = named("lineColor", false);
    shadow = theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow");
    const strokeWidth = theme.length("strokeWidth");
    const text = named("textColor", false);
    const tints = /* @__PURE__ */ new Map();
    paintOf = (slot) => {
      const k = slot % PALETTE_SLOTS;
      let p = tints.get(k);
      if (p === void 0) {
        const b = k % count;
        const customFill = overrides.color("cScale", slot, false);
        const customLabel = overrides.color("cScaleLabel", slot, false);
        p = {
          fill: customFill ?? named(`timelineSlotFill${b}`, false),
          stroke: customFill ?? named(`timelineSlotBorder${b}`, false),
          strokeWidth,
          text: customLabel ?? (customFill !== void 0 ? on(true, "textColor", false) : text),
          colorId: `color-${b}`
        };
        tints.set(k, p);
      }
      return p;
    };
    for (const slot of slots) paintOf(slot, false);
  } else {
    const border = theme.palette("borderColorArray");
    const solid = theme.palette("bkgColorArray").length > 0;
    line2 = named("nodeBorder", false);
    shadow = theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow");
    const outline = theme.outline("nodeBorder");
    const strokeWidth = theme.length("strokeWidth");
    if (!solid || border.length === 0) named("mainBkg", false);
    const fallbackStroke = (bright) => gradient ? outline : named("nodeBorder", bright);
    paintOf = (slot, bright) => {
      const custom = overrides.color("cScale", slot, bright);
      const tint = custom ?? slotted("borderColorArray", slot, bright);
      const solidFill = custom ?? (solid ? tint : void 0);
      return {
        fill: solidFill ?? named("mainBkg", bright),
        // The palette slot wins over the gradient (theming.md); an event's plain outline is
        // brightened with the rest of its group, a gradient one is not.
        stroke: tint ?? fallbackStroke(bright),
        strokeWidth,
        text: overrides.color("cScaleLabel", slot, bright) ?? on(solidFill !== void 0, "nodeBorder", bright),
        colorId: border.length > 0 ? `color-${at(slot, border.length)}` : void 0
      };
    };
  }
  const radius = theme.number("timelineRadius");
  const shift = theme.number("timelineEventLabelShift");
  return {
    box: (slot) => paintOf(slot, false),
    event: (slot) => paintOf(slot, true),
    line: line2,
    title: titled ? theme.color("textColor") : "none",
    radius,
    labelOffset: (padding) => theme.padding("timelineLabelOffset", padding),
    eventLabelOffset: (padding) => padding * EVENT_OFFSET_SHARE + shift,
    shadow,
    label
  };
}

export {
  TIMELINE_METRICS,
  scaleColors,
  envOf,
  groupsOf,
  slotOf,
  line,
  overflow,
  Bounds,
  titleBlock,
  placeTitle,
  PALETTE_SLOTS,
  warnUnreadPalettes,
  scaleOverrides,
  tinted,
  paints
};
