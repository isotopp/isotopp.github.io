import {
  checkStyle,
  decodeEntities,
  layoutLabel,
  readLabel,
  tagsOnly
} from "./chunk-VWTZUDWZ.mjs";
import {
  checkCssColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-railroad/src/generated/config-defaults.ts
var railroadConfigDefaults = {
  "useMaxWidth": true,
  "compactMode": false,
  "padding": 10,
  "verticalSeparation": 8,
  "horizontalSeparation": 10,
  "arcRadius": 10,
  "strokeWidth": 2,
  "showMarkers": true,
  "markerRadius": 5
};

// diagram-railroad/src/config.ts
var LENGTH_KEYS = [
  "padding",
  "verticalSeparation",
  "horizontalSeparation",
  "arcRadius",
  "markerRadius",
  "strokeWidth"
];
var RAILROAD_LAYOUT_DEFAULTS = Object.freeze(
  Object.fromEntries(LENGTH_KEYS.map((key) => [key, railroadConfigDefaults[key]]))
);
var MAX_LENGTH = 1e4;
function configLength(value) {
  let n = Number.NaN;
  if (typeof value === "number") n = value;
  else if (typeof value === "string") n = Number.parseFloat(value);
  return Number.isFinite(n) && n >= 0 && n < MAX_LENGTH ? n : void 0;
}
function railroadLayoutConfig(section) {
  const given = section ?? {};
  const out = {};
  for (const key of LENGTH_KEYS)
    out[key] = configLength(given[key]) ?? RAILROAD_LAYOUT_DEFAULTS[key];
  return Object.freeze(out);
}
function checkFontFamily(value) {
  if (typeof value !== "string" || value.trim() === "") return void 0;
  return checkStyle([`font-family:${value.trim()}`]).text["font-family"];
}
function railroadFontOverride(section) {
  const given = section ?? {};
  const family = checkFontFamily(given.fontFamily);
  const size = configLength(given.fontSize);
  return {
    ...family === void 0 ? {} : { family },
    ...size === void 0 ? {} : { size }
  };
}
var RAILROAD_COLOUR_KEYS = {
  terminalFill: "railroadTerminalFill",
  terminalStroke: "railroadTerminalStroke",
  terminalTextColor: "railroadTerminalTextColor",
  nonTerminalFill: "railroadNonTerminalFill",
  nonTerminalStroke: "railroadNonTerminalStroke",
  nonTerminalTextColor: "railroadNonTerminalTextColor",
  lineColor: "railroadLineColor",
  markerFill: "railroadMarkerFill",
  specialFill: "railroadSpecialFill",
  specialStroke: "railroadSpecialStroke",
  ruleNameColor: "railroadRuleNameColor"
};
var RAILROAD_CONFIG_INVALID = "RAILROAD_CONFIG_INVALID";
var shown = (v) => typeof v === "string" ? JSON.stringify(v) : String(v);
function railroadSection(ctx) {
  return ctx.config.railroad ?? {};
}
function railroadConfig(section) {
  const given = section ?? {};
  const dropped = [];
  for (const key of LENGTH_KEYS) {
    if (given[key] !== void 0 && configLength(given[key]) === void 0)
      dropped.push(
        `railroad.${key} ${shown(given[key])} (the default ${RAILROAD_LAYOUT_DEFAULTS[key]})`
      );
  }
  const colours = {};
  for (const key of Object.keys(RAILROAD_COLOUR_KEYS)) {
    const value = given[key];
    if (value === void 0) continue;
    const colour = typeof value === "string" ? checkCssColor(value.trim()) : void 0;
    if (colour) colours[key] = colour;
    else dropped.push(`railroad.${key} ${shown(value)} (the theme's)`);
  }
  const font = railroadFontOverride(given);
  if (given.fontFamily !== void 0 && font.family === void 0)
    dropped.push(`railroad.fontFamily ${shown(given.fontFamily)} (the theme's)`);
  if (given.fontSize !== void 0 && font.size === void 0)
    dropped.push(`railroad.fontSize ${shown(given.fontSize)} (the theme's)`);
  return {
    lengths: railroadLayoutConfig(given),
    font,
    colours,
    useMaxWidth: given.useMaxWidth !== false,
    dropped
  };
}
function railroadConfigWarning(config) {
  if (config.dropped.length === 0) return void 0;
  return {
    code: RAILROAD_CONFIG_INVALID,
    message: `Not usable, so drawn with what each names instead: ${config.dropped.join(", ")}`,
    path: config.dropped[0].split(" ")[0]
  };
}

// diagram-railroad/src/layout/metrics.ts
var RAILROAD_METRICS = {
  terminalCornerRadius: 10,
  specialDash: [5, 3],
  nameGap: 20,
  definitionGap: 20,
  endGap: 10,
  minBaseline: 20,
  minRuleHeight: 40,
  emptyWidth: 200,
  emptyHeight: 100
};
var NORMAL_WEIGHT = 400;
var BOLD_WEIGHT = 700;
var RAILROAD_CELL_METRICS = {
  terminalCornerRadius: 1,
  specialDash: [1, 1],
  nameGap: 1,
  definitionGap: 2,
  endGap: 2,
  minBaseline: 0,
  minRuleHeight: 0,
  emptyWidth: 0,
  emptyHeight: 0
};
var RAILROAD_CELL_LENGTHS = {
  compact: {
    padding: 1,
    verticalSeparation: 1,
    horizontalSeparation: 2,
    arcRadius: 1,
    markerRadius: 0,
    strokeWidth: 0
  },
  roomy: {
    padding: 2,
    verticalSeparation: 1,
    horizontalSeparation: 2,
    arcRadius: 1,
    markerRadius: 0,
    strokeWidth: 0
  }
};
var CELL_TEXT_ROOM = 1;
var CELL_TEXT_METRICS = { ascent: 0, descent: 0, lineHeight: 0 };
var CELL_MAIN_CLEARANCE = 2;
var CELL_RULE_ROOM = 1;

// diagram-railroad/src/layout/geometry.ts
var Track = class _Track {
  constructor(start) {
    this.start = start;
  }
  segments = [];
  static from(x, y) {
    return new _Track({ x, y });
  }
  lineTo(x, y) {
    this.segments.push({ kind: "line", x, y });
    return this;
  }
  arcTo(radius, sweep, x, y) {
    this.segments.push({ kind: "arc", radius, sweep, x, y });
    return this;
  }
  done() {
    return { start: this.start, segments: this.segments };
  }
};
function pathPoints(path) {
  return [path.start, ...path.segments];
}
var Box = class {
  x0 = Infinity;
  y0 = Infinity;
  x1 = -Infinity;
  y1 = -Infinity;
  add(r) {
    this.x0 = Math.min(this.x0, r.x);
    this.y0 = Math.min(this.y0, r.y);
    this.x1 = Math.max(this.x1, r.x + r.width);
    this.y1 = Math.max(this.y1, r.y + r.height);
    return this;
  }
  get empty() {
    return this.x0 > this.x1;
  }
  rect() {
    return { x: this.x0, y: this.y0, width: this.x1 - this.x0, height: this.y1 - this.y0 };
  }
};
function shifted(r, dx, dy, grow = 0) {
  return {
    x: r.x + dx - grow,
    y: r.y + dy - grow,
    width: r.width + 2 * grow,
    height: r.height + 2 * grow
  };
}
function pathBox(path) {
  const box = new Box();
  for (const p of pathPoints(path)) box.add({ x: p.x, y: p.y, width: 0, height: 0 });
  return box.rect();
}
function visitExpressions(rule, fn) {
  const stack = [
    [rule.definition, rule.origin.x + rule.definition.x, rule.origin.y + rule.definition.y]
  ];
  for (let next = stack.pop(); next; next = stack.pop()) {
    const [e, dx, dy] = next;
    fn(e, dx, dy);
    for (let i = e.children.length - 1; i >= 0; i--) {
      const c = e.children[i];
      stack.push([c, dx + c.x, dy + c.y]);
    }
  }
}
function visitRule(rule, fn) {
  const { x: ox, y: oy } = rule.origin;
  fn({ part: "label", rect: shifted(rule.label.box, ox, oy), stroked: false });
  for (const m of [rule.start, rule.end]) {
    const rect = { x: m.cx - m.r, y: m.cy - m.r, width: 2 * m.r, height: 2 * m.r };
    fn({ part: "marker", rect: shifted(rect, ox, oy), stroked: false });
  }
  for (const p of [rule.leadIn, rule.leadOut]) {
    fn({ part: "path", rect: shifted(pathBox(p), ox, oy), stroked: true });
  }
  visitExpressions(rule, (e, dx, dy) => {
    for (const p of e.paths) fn({ part: "path", rect: shifted(pathBox(p), dx, dy), stroked: true });
    if (e.box) fn({ part: "box", rect: shifted(e.box, dx, dy), stroked: true });
    if (e.text) fn({ part: "text", rect: shifted(e.text.box, dx, dy), stroked: false });
  });
}

// diagram-railroad/src/layout/text.ts
var XML_BREAKS = /[\t\n\r]/g;
var XML_BREAK = /[\t\n\r]/;
var drawnText = (text) => text.replace(XML_BREAKS, " ");
var isBlankText = (text) => /^[ \t\n\r]*$/.test(text);
var keepsSpaces = (text) => !isBlankText(text) && (text.startsWith(" ") || text.endsWith(" ") || text.includes("  ") || XML_BREAK.test(text));
var oneLine = (text) => text.replace(XML_BREAKS, " ");
var isFormatted = (label) => label.lines.length !== 1 || label.lines[0].some((r) => r.style !== 0 || r.attrs !== void 0);
var plainText = (label) => label.lines.map((runs) => runs.map((r) => r.text).join("")).join(" ");

// diagram-railroad/src/layout/layout.ts
function layoutRailroad(model, ctx, cells) {
  const checked = railroadConfig(railroadSection(ctx));
  const invalid = cells || ctx.units?.id === "cell" ? void 0 : railroadConfigWarning(checked);
  if (invalid) ctx.warn?.(invalid);
  const config = cells ? { ...checked, lengths: cells.lengths } : checked;
  const options = config.lengths;
  const m = cells?.metrics ?? RAILROAD_METRICS;
  const measurer = cells?.measurer ?? ctx.measurer;
  const units = cells ? "cell" : "px";
  const font = config.font;
  const text = {
    family: font.family ?? ctx.theme.value("fontFamily"),
    size: font.size ?? ctx.theme.number("fontSize"),
    weight: NORMAL_WEIGHT
  };
  const ruleName = { ...text, weight: BOLD_WEIGHT };
  const fonts = { text, ruleName };
  if (model.rules.length === 0) {
    const canvas = { x: 0, y: 0, width: m.emptyWidth, height: m.emptyHeight };
    return { ...canvas, units, metrics: m, config, fonts, rules: [], bounds: canvas };
  }
  const place = new Placer(options, m, measurer, text, ruleName, {
    ...cells ?? { guard: pxGuard },
    ...ctx.inline ? { inline: ctx.inline } : {},
    labels: { config: ctx.config, warn: ctx.warn ?? ignore, inline: ctx.inline }
  });
  const rules = [];
  let y = options.padding;
  let widest = 0;
  for (const rule of model.rules) {
    const r = place.rule(rule, y);
    rules.push(r);
    y += r.height + options.verticalSeparation;
    widest = Math.max(widest, r.width);
  }
  const width = widest + 2 * options.padding;
  const height2 = y + options.padding;
  const box = new Box().add({ x: 0, y: 0, width, height: height2 });
  const half = options.strokeWidth / 2;
  for (const r of rules) {
    visitRule(r, (d) => void box.add(d.stroked ? shifted(d.rect, 0, 0, half) : d.rect));
  }
  return { width, height: height2, units, metrics: m, config, fonts, rules, bounds: box.rect() };
}
var ignore = () => void 0;
var at = (e, x, y) => ({ ...e, x, y });
var height = (e) => e.up + e.down;
var ON_LINE = 1e-6;
var onSide = (d) => Math.abs(d) <= ON_LINE ? 0 : Math.sign(d);
var pxGuard = (items, tops, side, centre, r) => {
  let nearAbove = Infinity;
  let nearBelow = Infinity;
  items.forEach((it, i) => {
    const d = Math.abs(tops[i] + it.up - centre);
    if (side[i] < 0) nearAbove = Math.min(nearAbove, d);
    else if (side[i] > 0) nearBelow = Math.min(nearBelow, d);
  });
  const raise = nearAbove < 2 * r ? 2 * r - nearAbove : 0;
  const lower = nearBelow < 2 * r ? 2 * r - nearBelow : 0;
  const main = centre + raise;
  items.forEach((it, i) => {
    if (side[i] === 0) tops[i] = main - it.up;
    else if (side[i] > 0) tops[i] = tops[i] + raise + lower;
  });
  return main;
};
var Placer = class {
  constructor(o, m, measurer, font, ruleFont, cells) {
    this.o = o;
    this.m = m;
    this.measurer = measurer;
    this.font = font;
    this.ruleFont = ruleFont;
    this.cells = cells;
    this.lineHeight = measurer.metrics(font).lineHeight;
  }
  widths = /* @__PURE__ */ new Map();
  lineHeight;
  /** A text's width at the box font, measured once per string (v12's `textCache`). */
  width(text) {
    let w = this.widths.get(text);
    if (w === void 0) {
      w = this.measurer.width(text, this.font, 0);
      this.widths.set(text, w);
    }
    return w;
  }
  /** v12's `renderRule` (L535-604): the rule's parts in its own coordinates. */
  rule(rule, y) {
    const { padding, markerRadius: mR } = this.o;
    const name = `${rule.name} =`;
    const nameWidth = this.measurer.width(name, this.ruleFont, 0);
    const markerX = nameWidth + this.m.nameGap;
    const defX = markerX + this.m.definitionGap;
    const def = this.expression(rule.definition);
    const baseline = Math.max(this.m.minBaseline, def.up);
    const defY = baseline - def.up;
    const defEnd = defX + def.width;
    const endX = defEnd + this.m.endGap;
    const { ascent, descent } = this.measurer.metrics(this.ruleFont);
    const label = {
      text: name,
      font: this.ruleFont,
      x: 0,
      y: baseline,
      anchor: "start",
      box: { x: 0, y: baseline - ascent, width: nameWidth, height: ascent + descent }
    };
    return {
      name: rule.name,
      ast: rule.astId,
      origin: { x: 0, y },
      baseline,
      label,
      start: { cx: markerX, cy: baseline, r: mR },
      end: { cx: endX, cy: baseline, r: mR },
      definition: at(def, defX, defY),
      leadIn: Track.from(markerX + mR, baseline).lineTo(defX, baseline).done(),
      leadOut: Track.from(defEnd, baseline).lineTo(endX - mR, baseline).done(),
      width: endX + mR,
      height: Math.max(
        this.m.minRuleHeight,
        defY + height(def) + (this.cells.ruleRoom ?? 2 * padding)
      )
    };
  }
  /** v12's `renderExpression` (L504-530). */
  expression(node) {
    switch (node.type) {
      case "terminal":
        return this.leaf(node, node.value, this.m.terminalCornerRadius);
      case "nonterminal":
        return this.leaf(node, node.name, 0);
      case "special":
        return this.special(node);
      case "sequence":
        return this.sequence(
          node,
          node.elements.map((e) => this.expression(e))
        );
      case "choice":
        return this.choice(
          node,
          node.alternatives.map((a) => this.expression(a))
        );
      case "optional":
        return this.optional(node, this.expression(node.element));
      case "repetition":
        return this.repetition(node, this.expression(node.element), node.min === 0);
    }
  }
  /**
   * A terminal, nonterminal or special: its text padded on every side (L98-162, L473-499).
   * A token is drawn as written (D710, amending D563): the parser has already turned each
   * `#name;` code into its character, and a tag, an `&name;` or Markdown the author typed is
   * text. A special's `drawn` text is laid out by the label rule.
   */
  leaf(node, written, cornerRadius, dash, drawn) {
    const text = drawn?.text ?? written;
    const label = drawn?.label;
    const { padding } = this.o;
    const [tw, th] = label ? [label.width, label.height] : this.textSize(node, text);
    const width = tw + 2 * padding;
    const h = th + 2 * padding;
    return {
      kind: node.type,
      ast: node.astId,
      width,
      up: h / 2,
      down: h / 2,
      children: [],
      paths: [],
      pathsAfter: [],
      box: { x: 0, y: 0, width, height: h, cornerRadius, ...dash ? { dash } : {} },
      text: {
        text,
        font: this.font,
        x: width / 2,
        y: h / 2,
        anchor: "middle",
        box: { x: width / 2 - tw / 2, y: h / 2 - th / 2, width: tw, height: th },
        ...label ? { label } : {}
      }
    };
  }
  /**
   * A one-line text's width and height. A terminal in px is measured as the SVG draws it (#774):
   * a blank one as nothing, so its box is the padding alone (v12's empty bbox). The text output
   * keeps its cell of room.
   */
  textSize(node, text) {
    const literal = node.type === "terminal" && this.cells.measurer === void 0;
    if (literal && isBlankText(text)) return [0, 0];
    return [this.width(literal ? drawnText(text) : text), this.lineHeight];
  }
  /**
   * A special, `? text ?` in a dashed box (L473-499). Its text is read by core's label handler
   * (#1368): `<br>`, a written `\n`, the drawn tags and character references, and Markdown only
   * in a quoted markdown string or with `markdownAlwaysOn`; any other tag is drawn as written
   * (#1440). A text that draws formatting is laid
   * out in lines and its box sized from them (in px; the text output draws its plain text). Any
   * other is drawn as one string, the label's text. A plain text with no `<`, which holds no tag,
   * is drawn as before: as written, its entities decoded. The SVG draws a special on one line,
   * so a line break or tab written in it is a space. A special made from tokens (PEG's `&X`,
   * `!X` and `.`, `literal`) is drawn as written, as a token is.
   */
  special(node) {
    if (node.literal) return this.leaf(node, `? ${oneLine(node.text)} ?`, 0, this.m.specialDash);
    const source = readLabel(node.text, void 0, this.cells.labels);
    const written = `? ${source.text} ?`;
    const inline = tagsOnly(this.cells.inline);
    const label = layoutLabel(oneLine(written), this.font, Infinity, this.measurer, {
      ...source,
      ...inline ? { inline } : {}
    });
    const dash = this.m.specialDash;
    const formatted = isFormatted(label);
    const asWritten = !formatted && source.markup === "plain" && !source.text.includes("<");
    const text = asWritten ? decodeEntities(written) : plainText(label);
    const drawn = formatted && !this.cells.measurer ? { text, label } : { text };
    return this.leaf(node, written, 0, dash, drawn);
  }
  /** Elements in a row on one track, `horizontalSeparation` apart (L167-217). */
  sequence(node, items) {
    const hs = this.o.horizontalSeparation;
    let up = 0;
    let down = 0;
    let width = Math.max(0, items.length - 1) * hs;
    for (const r of items) {
      width += r.width;
      up = Math.max(up, r.up);
      down = Math.max(down, r.down);
    }
    const children = [];
    const paths = [];
    let x = 0;
    items.forEach((r, i) => {
      children.push(at(r, x, up - r.up));
      if (i < items.length - 1) {
        paths.push(
          Track.from(x + r.width, up).lineTo(x + r.width + hs, up).done()
        );
      }
      x += r.width + hs;
    });
    const pathsAfter = items.map((_, i) => i < items.length - 1 ? 1 : 0);
    return { kind: node.type, ast: node.astId, width, up, down, children, paths, pathsAfter };
  }
  /**
   * Branches stacked `verticalSeparation` apart and centred across `maxWidth + 4r`, the main
   * line at half the height (L222-313); D514 moves branches closer than `2r` to the main line out
   * to `2r`.
   */
  choice(node, items) {
    const { verticalSeparation: vs, arcRadius: r } = this.o;
    let maxWidth = 0;
    let total = Math.max(0, items.length - 1) * vs;
    for (const it of items) {
      maxWidth = Math.max(maxWidth, it.width);
      total += height(it);
    }
    const width = maxWidth + 4 * r;
    let centre = total / 2;
    const tops = [];
    let y = 0;
    for (const it of items) {
      tops.push(y);
      y += height(it) + vs;
    }
    const track = (i) => tops[i] + items[i].up;
    const side = items.map((_, i) => onSide(track(i) - centre));
    centre = this.cells.guard(items, tops, side, centre, r);
    let bottom = 0;
    items.forEach((it, i) => void (bottom = Math.max(bottom, tops[i] + height(it))));
    const children = [];
    const paths = [];
    items.forEach((it, i) => {
      const top = tops[i];
      const ty = top + it.up;
      const x = 2 * r + (maxWidth - it.width) / 2;
      children.push(at(it, x, top));
      const exit = x + it.width;
      if (side[i] === 0) {
        paths.push(Track.from(0, centre).lineTo(x, ty).done());
        paths.push(Track.from(exit, ty).lineTo(width, centre).done());
        return;
      }
      const below = side[i] > 0;
      const toward = below ? r : -r;
      paths.push(
        Track.from(0, centre).arcTo(r, below, r, centre + toward).lineTo(r, ty - toward).arcTo(r, !below, 2 * r, ty).lineTo(x, ty).done()
      );
      paths.push(
        Track.from(exit, ty).lineTo(width - 2 * r, ty).arcTo(r, !below, width - r, ty - toward).lineTo(width - r, centre + toward).arcTo(r, below, width, centre).done()
      );
    });
    return {
      kind: node.type,
      ast: node.astId,
      width,
      up: centre,
      down: bottom - centre,
      children,
      paths,
      // Each branch's left and right paths.
      pathsAfter: items.map(() => paths.length / items.length)
    };
  }
  /**
   * The gap between an element and a bypass above it or a loop below it: v12's `2r`, or more
   * when `verticalSeparation` is larger (D514: `max(2r, verticalSeparation)`).
   */
  gap() {
    return Math.max(2 * this.o.arcRadius, this.o.verticalSeparation);
  }
  /** The bypass above an element, from (0, `track`) to (`width`, `track`) over y 0 (L345-353). */
  bypass(width, track) {
    const r = this.o.arcRadius;
    return Track.from(0, track).arcTo(r, false, r, track - r).lineTo(r, r).arcTo(r, true, 2 * r, 0).lineTo(width - 2 * r, 0).arcTo(r, true, width - r, r).lineTo(width - r, track - r).arcTo(r, false, width, track).done();
  }
  /** The stubs from the box's edges to an element `2r` in from each side (L336-342). */
  stubs(width, inner, track) {
    const ex = 2 * this.o.arcRadius;
    return [
      Track.from(0, track).lineTo(ex, track).done(),
      Track.from(ex + inner.width, track).lineTo(width, track).done()
    ];
  }
  /** The element on the track with a bypass above (L318-366). */
  optional(node, inner) {
    const r = this.o.arcRadius;
    const width = inner.width + 4 * r;
    const top = this.gap();
    const track = top + inner.up;
    return {
      kind: node.type,
      ast: node.astId,
      width,
      up: track,
      down: inner.down,
      children: [at(inner, 2 * r, top)],
      paths: [...this.stubs(width, inner, track), this.bypass(width, track)],
      pathsAfter: [0]
    };
  }
  /** The element on the track, a loop back below it, and with `min` 0 a bypass above (L371-468). */
  repetition(node, inner, skippable) {
    const r = this.o.arcRadius;
    const width = inner.width + 4 * r;
    const top = skippable ? this.gap() : 0;
    const track = top + inner.up;
    const ex = 2 * r;
    const exit = ex + inner.width;
    const loop = top + height(inner) + this.gap() - r;
    const back = Track.from(exit, track).arcTo(r, true, exit + r, track + r).lineTo(exit + r, loop).arcTo(r, true, exit, loop + r).lineTo(ex, loop + r).arcTo(r, true, r, loop).lineTo(r, track + r).arcTo(r, true, ex, track).done();
    return {
      kind: node.type,
      ast: node.astId,
      width,
      up: track,
      down: loop + r - track,
      children: [at(inner, ex, top)],
      paths: [
        ...this.stubs(width, inner, track),
        back,
        ...skippable ? [this.bypass(width, track)] : []
      ],
      pathsAfter: [0]
    };
  }
};

export {
  railroadConfigDefaults,
  RAILROAD_LAYOUT_DEFAULTS,
  configLength,
  RAILROAD_COLOUR_KEYS,
  railroadSection,
  keepsSpaces,
  BOLD_WEIGHT,
  RAILROAD_CELL_METRICS,
  RAILROAD_CELL_LENGTHS,
  CELL_TEXT_ROOM,
  CELL_TEXT_METRICS,
  CELL_MAIN_CLEARANCE,
  CELL_RULE_ROOM,
  layoutRailroad
};
