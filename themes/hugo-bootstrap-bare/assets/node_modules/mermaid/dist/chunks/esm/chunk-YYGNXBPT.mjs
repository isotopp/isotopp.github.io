import {
  decodeEntities,
  fontSizePx,
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  isMonotoneMeasurer
} from "./chunk-MY6BSTRB.mjs";

// diagram-treemap/src/format/d3-format.ts
var RE_SPECIFIER = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
var MINUS = "\u2212";
var PERCENT = "%";
var CURRENCY = "$";
var THOUSANDS = ",";
var GROUP = 3;
var DECIMAL = ".";
var NAN = "NaN";
var PREFIXES = [
  "y",
  "z",
  "a",
  "f",
  "p",
  "n",
  "\xB5",
  "m",
  "",
  "k",
  "M",
  "G",
  "T",
  "P",
  "E",
  "Z",
  "Y"
];
var UNIT_PREFIX = 8;
var LOCALE_FROM = 1e21;
var DEFAULT_PRECISION = 6;
var SHORTEST_PRECISION = 12;
var MAX_SIGNIFICANT = 21;
var MAX_FIXED = 20;
var CHAR_0 = 48;
var CHAR_9 = 57;
var CHAR_DOT = 46;
var RADIX = { b: 2, o: 8, x: 16 };
var plain = (f) => (x, p) => ({ text: f(x, p) });
function decimalParts(x, p) {
  if (!Number.isFinite(x) || x === 0) return void 0;
  const s = p ? x.toExponential(p - 1) : x.toExponential();
  const i = s.indexOf("e");
  const coefficient = s.slice(0, i);
  return [
    coefficient.length > 1 ? coefficient[0] + coefficient.slice(2) : coefficient,
    +s.slice(i + 1)
  ];
}
function formatDecimal(x) {
  const r = Math.round(x);
  return Math.abs(r) >= LOCALE_FROM ? r.toLocaleString("en").replace(/,/g, "") : r.toString(10);
}
function formatRounded(x, p) {
  const d = decimalParts(x, p);
  if (!d) return String(x);
  const [coefficient, exponent] = d;
  if (exponent < 0) return "0." + "0".repeat(-exponent - 1) + coefficient;
  if (coefficient.length > exponent + 1)
    return coefficient.slice(0, exponent + 1) + "." + coefficient.slice(exponent + 1);
  return coefficient + "0".repeat(exponent - coefficient.length + 1);
}
function formatPrefixAuto(x, p) {
  const d = decimalParts(x, p);
  if (!d) return { text: x.toPrecision(p) };
  const [coefficient, exponent] = d;
  const prefixExponent = Math.max(-UNIT_PREFIX, Math.min(UNIT_PREFIX, Math.floor(exponent / 3))) * 3;
  const i = exponent - prefixExponent + 1;
  const n = coefficient.length;
  let text;
  if (i === n) text = coefficient;
  else if (i > n) text = coefficient + "0".repeat(i - n);
  else if (i > 0) text = coefficient.slice(0, i) + "." + coefficient.slice(i);
  else text = "0." + "0".repeat(-i) + decimalParts(x, Math.max(0, p + i - 1))[0];
  return { text, prefixExponent };
}
var radix = (base, upper = false) => (x) => {
  const s = Math.round(x).toString(base);
  return { text: upper ? s.toUpperCase() : s };
};
var TYPES = {
  "%": plain((x, p) => (x * 100).toFixed(p)),
  b: radix(RADIX.b),
  c: plain((x) => String(x)),
  d: plain(formatDecimal),
  e: plain((x, p) => x.toExponential(p)),
  f: plain((x, p) => x.toFixed(p)),
  g: plain((x, p) => x.toPrecision(p)),
  o: radix(RADIX.o),
  p: plain((x, p) => formatRounded(x * 100, p)),
  r: plain(formatRounded),
  s: formatPrefixAuto,
  X: radix(RADIX.x, true),
  x: radix(RADIX.x)
};
function formatTrim(s) {
  let i0 = -1;
  let i1 = 0;
  out: for (let i = 1; i < s.length; ++i) {
    switch (s.charAt(i)) {
      case ".":
        i0 = i1 = i;
        break;
      case "0":
        if (i0 === 0) i0 = i;
        i1 = i;
        break;
      default:
        if (!+s.charAt(i)) break out;
        if (i0 > 0) i0 = 0;
        break;
    }
  }
  return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
}
function group(value, width) {
  let i = value.length;
  const t = [];
  let g = GROUP;
  let length = 0;
  while (i > 0 && g > 0) {
    if (length + g + 1 > width) g = Math.max(1, width - length);
    t.push(value.substring(i -= g, i + g));
    if ((length += g + 1) > width) break;
    g = GROUP;
  }
  return t.reverse().join(THOUSANDS);
}
function parse(specifier) {
  const m = RE_SPECIFIER.exec(specifier);
  if (!m) return void 0;
  let spec = {
    fill: m[1] ?? " ",
    align: m[2] ?? ">",
    sign: m[3] ?? "-",
    symbol: m[4] ?? "",
    zero: m[5] !== void 0,
    width: m[6] === void 0 ? void 0 : +m[6],
    comma: m[7] !== void 0,
    precision: m[8] === void 0 ? void 0 : +m[8].slice(1),
    trim: m[9] !== void 0,
    type: m[10] ?? ""
  };
  if (spec.type === "n") spec = { ...spec, comma: true, type: "g" };
  else if (TYPES[spec.type] === void 0)
    spec = { ...spec, precision: spec.precision ?? SHORTEST_PRECISION, trim: true, type: "g" };
  if (spec.zero || spec.fill === "0" && spec.align === "=")
    spec = { ...spec, zero: true, fill: "0", align: "=" };
  return spec;
}
function affixes(spec) {
  if (spec.symbol === "$") return [CURRENCY, ""];
  const base = spec.symbol === "#" && /[boxX]/.test(spec.type) ? "0" + spec.type.toLowerCase() : "";
  return [base, /[%p]/.test(spec.type) ? PERCENT : ""];
}
function precisionOf(spec) {
  if (spec.precision === void 0) return DEFAULT_PRECISION;
  if (/[gprs]/.test(spec.type)) return Math.max(1, Math.min(MAX_SIGNIFICANT, spec.precision));
  return Math.max(0, Math.min(MAX_FIXED, spec.precision));
}
function signOf(sign, negative) {
  if (negative) return sign === "(" ? sign : MINUS;
  return sign === "-" || sign === "(" ? "" : sign;
}
function numberParts(c, input) {
  const { spec, p, prefix, suffix, formatType, hasDecimal } = c;
  const x = +input;
  let negative = x < 0 || 1 / x < 0;
  let value = NAN;
  let prefixExponent;
  if (!Number.isNaN(x)) ({ text: value, prefixExponent } = formatType(Math.abs(x), p));
  if (spec.trim) value = formatTrim(value);
  if (negative && +value === 0 && spec.sign !== "+") negative = false;
  const si = spec.type === "s" && !Number.isNaN(+value) && prefixExponent !== void 0 ? PREFIXES[UNIT_PREFIX + prefixExponent / 3] : "";
  let valueSuffix = si + suffix + (negative && spec.sign === "(" ? ")" : "");
  if (hasDecimal) {
    for (let i = 0; i < value.length; i++) {
      const ch = value.charCodeAt(i);
      if (ch < CHAR_0 || ch > CHAR_9) {
        valueSuffix = (ch === CHAR_DOT ? DECIMAL + value.slice(i + 1) : value.slice(i)) + valueSuffix;
        value = value.slice(0, i);
        break;
      }
    }
  }
  return [signOf(spec.sign, negative) + prefix, value, valueSuffix];
}
function padded(spec, [prefix, digits, suffix]) {
  const { comma: comma2, zero, width, fill } = spec;
  let value = comma2 && !zero ? group(digits, Infinity) : digits;
  const length = prefix.length + value.length + suffix.length;
  let padding = width !== void 0 && length < width ? fill.repeat(width - length) : "";
  if (comma2 && zero) {
    value = group(padding + value, padding.length ? width - suffix.length : Infinity);
    padding = "";
  }
  switch (spec.align) {
    case "<":
      return prefix + value + suffix + padding;
    case "=":
      return prefix + padding + value + suffix;
    case "^": {
      const half = padding.length >> 1;
      return padding.slice(0, half) + prefix + value + suffix + padding.slice(half);
    }
    default:
      return padding + prefix + value + suffix;
  }
}
function d3Format(specifier) {
  const spec = parse(specifier);
  if (!spec) return void 0;
  const p = precisionOf(spec);
  const [prefix, suffix] = affixes(spec);
  if (spec.type === "c") {
    return (input) => padded(spec, [prefix, "", String(input) + suffix]);
  }
  const compiled = {
    spec,
    p,
    prefix,
    suffix,
    formatType: TYPES[spec.type],
    hasDecimal: /[defgprs%]/.test(spec.type)
  };
  return (input) => padded(spec, numberParts(compiled, input));
}

// diagram-treemap/src/format/index.ts
var commaRaw = d3Format(",");
var comma = (value) => {
  if (Number.isInteger(value) && value >= 0 && value < 1e6) {
    if (value < 1e3) return String(value);
    const hi = Math.floor(value / 1e3);
    const lo = value - hi * 1e3;
    let pad = "";
    if (lo < 10) pad = "00";
    else if (lo < 100) pad = "0";
    return `${hi},${pad}${lo}`;
  }
  return commaRaw(value);
};
var dollar = (f) => (value) => "$" + f(value);
function treemapValueFormat(valueFormat) {
  if (typeof valueFormat !== "string" || valueFormat === "" || valueFormat === ",") return comma;
  if (valueFormat === "$0,0") return dollar(comma);
  if (valueFormat.startsWith("$")) {
    const rest = d3Format(valueFormat.slice(1));
    return rest ? dollar(rest) : comma;
  }
  return d3Format(valueFormat) ?? comma;
}

// diagram-treemap/src/layout/metrics.ts
var TREEMAP_METRICS = {
  canvasScale: 10,
  fallbackWidth: 960,
  fallbackHeight: 500,
  titleBand: 30,
  sectionHeader: 25,
  sectionPadding: 10,
  sectionLabelX: 6,
  sectionLabelSize: 12,
  sectionValueInset: 10,
  sectionValueSize: 10,
  sectionValueEstimate: 30,
  sectionLabelGap: 10,
  sectionLabelRightPad: 6,
  sectionLabelMinWidth: 15,
  leafValueBottomPad: 4,
  valueScale: 0.6,
  complexLeaves: 20,
  simple: {
    labelSize: 38,
    valueSize: 28,
    minLabelSize: 8,
    minValueSize: 6,
    padding: 4,
    minBox: 10,
    gap: 2
  },
  complex: {
    labelSize: 16,
    valueSize: 14,
    minLabelSize: 4,
    minValueSize: 4,
    padding: 2,
    minBox: 8,
    gap: 1
  },
  sectionStroke: 2,
  leafStroke: 3,
  sectionFillOpacity: 0.6,
  sectionStrokeOpacity: 0.4,
  leafFillOpacity: 0.3,
  headerFillOpacity: 0.6,
  headerStroke: 0.6
};
var GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;
var BOLD_WEIGHT = 700;
var NORMAL_WEIGHT = 400;
var MAX_WEIGHT = 1e3;
var MAX_TILE_WEIGHT = 2 ** 500;
var FILL_SLOTS = 13;
var LABEL_SLOTS = 12;
var PEER_SLOTS = FILL_SLOTS - 1;

// diagram-treemap/src/layout/text.ts
function weightOf(value) {
  if (value === void 0) return void 0;
  const v = value.toLowerCase();
  if (v === "bold" || v === "bolder") return BOLD_WEIGHT;
  if (v === "normal" || v === "lighter") return NORMAL_WEIGHT;
  const n = /^\d+$/.test(v) ? Number(v) : Number.NaN;
  return n >= 1 && n <= MAX_WEIGHT ? n : void 0;
}
function styleValue(style, colon) {
  if (colon < 0) return void 0;
  const next = style.indexOf(":", colon + 1);
  return (next < 0 ? style.slice(colon + 1) : style.slice(colon + 1, next)).trim();
}
function parseClassFont(styles) {
  let family;
  let size;
  let weight;
  for (const style of styles) {
    const colon = style.indexOf(":");
    const key = (colon < 0 ? style : style.slice(0, colon)).trim();
    if (key === "font-size") size = styleValue(style, colon);
    else if (key === "font-family") family = styleValue(style, colon) || void 0;
    else if (key === "font-weight") weight = weightOf(styleValue(style, colon));
  }
  return family !== void 0 || size !== void 0 || weight !== void 0 ? { family, size, weight } : void 0;
}
function applyClassFont(override, base) {
  if (!override) return base;
  const size = fontSizePx(override.size, base.size);
  return {
    family: override.family ?? base.family,
    size: size !== void 0 && size > 0 ? size : base.size,
    weight: override.weight ?? base.weight
  };
}
function textWidth(measurer, text, font) {
  return text === "" ? 0 : measurer.width(text, font, font.weight >= BOLD_WEIGHT ? Style.Bold : 0);
}
var ELLIPSIS = "...";
var RE_SURROGATE = /[\ud800-\udfff]/;
var RE_PLAIN_SPECIAL = /[<&\n\r\t\u00ad\u200b]| {2}|[^\S ]/;
function probeCut(measurer, font, space, len, fullW, cut) {
  const hi = len - 1;
  if (hi <= 1 || fullW <= space) return { lo: 0, hi, bestText: "", bestWidth: 0 };
  const est = Math.min(hi, Math.max(1, Math.floor(len * space / fullW)));
  const candidate = cut(est);
  const w = textWidth(measurer, candidate, font);
  if (w <= space) {
    if (est < hi) {
      const next = cut(est + 1);
      const nw = textWidth(measurer, next, font);
      if (nw > space)
        return {
          lo: est,
          hi: est,
          bestText: candidate,
          bestWidth: w,
          exact: { text: candidate, width: w }
        };
      return { lo: est + 1, hi, bestText: next, bestWidth: nw };
    }
    return { lo: est, hi, bestText: candidate, bestWidth: w };
  }
  const prevN = est - 1;
  if (prevN >= 1) {
    const prev = cut(prevN);
    const pw = textWidth(measurer, prev, font);
    if (pw <= space)
      return {
        lo: prevN,
        hi: prevN,
        bestText: prev,
        bestWidth: pw,
        exact: { text: prev, width: pw }
      };
    return { lo: 0, hi: prevN - 1, bestText: "", bestWidth: 0 };
  }
  return { lo: 0, hi: 0, bestText: "", bestWidth: 0 };
}
function truncateWithWidth(measurer, text, font, space, knownWidth) {
  const fullW = knownWidth ?? textWidth(measurer, text, font);
  if (fullW <= space) return { text, width: fullW };
  const hasSurrogate = RE_SURROGATE.test(text);
  const chars = hasSurrogate ? [...text] : void 0;
  const len = chars ? chars.length : text.length;
  const cut = chars ? (n) => chars.slice(0, n).join("") + ELLIPSIS : (n) => text.slice(0, n) + ELLIPSIS;
  const probed = isMonotoneMeasurer(measurer) ? probeCut(measurer, font, space, len, fullW, cut) : { lo: 0, hi: len - 1, bestText: "", bestWidth: 0 };
  if (probed.exact) return probed.exact;
  let { lo, hi, bestText, bestWidth } = probed;
  while (lo < hi) {
    const mid = lo + hi + 1 >> 1;
    const candidate = cut(mid);
    const w = textWidth(measurer, candidate, font);
    if (w <= space) {
      lo = mid;
      bestText = candidate;
      bestWidth = w;
    } else hi = mid - 1;
  }
  if (lo > 0) return { text: bestText, width: bestWidth };
  const ew = textWidth(measurer, ELLIPSIS, font);
  return ew <= space ? { text: ELLIPSIS, width: ew } : void 0;
}
var baseStyle = (font) => font.weight >= BOLD_WEIGHT ? Style.Bold : 0;
function readTreemapLabel(written, markdown, ctx, font, measurer) {
  const source = readLabel(markdown ? written.slice(1, -1) : written, { markdown }, ctx);
  const read = ctx.inline ? { source, inline: ctx.inline } : { source };
  if (source.markup !== "plain") return read;
  if (!ctx.inline && !RE_PLAIN_SPECIAL.test(written) && source.text.trim() === written.trim()) {
    return { ...read, line: written };
  }
  const decoded = decodeEntities(written);
  const block = blockOf(read, font, measurer);
  const { lines } = block;
  const only = lines.length === 1 && lines[0].length === 1 ? lines[0][0] : void 0;
  const one = lines.length === 0 ? decoded.trim() === "" : only !== void 0 && only.style === baseStyle(font) && only.text === decoded.trim();
  return one && !lines.some((line) => line.some((run) => run.kind === "box")) ? { ...read, line: decoded } : { ...read, initial: { font, measurer, block } };
}
function blockOf(label, font, measurer) {
  const { source, inline, initial } = label;
  if (initial && initial.measurer === measurer && initial.font.size === font.size && initial.font.family === font.family && initial.font.weight === font.weight) {
    return initial.block;
  }
  return layoutLabel(source.text, font, Infinity, measurer, {
    ...source,
    style: baseStyle(font),
    ...inline ? { inline } : {}
  });
}
var HTML_PLACEHOLDER_CLASS = "mermaid-html-label";
var HTML_CLIP_CLASS = "mermaid-html-label-clip";
var isBoxRun = (run) => run.kind === "box";
var isHtmlPlaceholder = (run) => run.node.tag === "g" && typeof run.node.attrs?.class === "string" && run.node.attrs.class.split(" ").includes(HTML_PLACEHOLDER_CLASS);
function clampHtmlBox(run, space) {
  const { node } = run;
  const cls = node.attrs?.class;
  if (typeof cls !== "string" || !node.children) return void 0;
  const rectIndex = node.children.findIndex(
    (child) => typeof child !== "string" && child.tag === "rect"
  );
  if (rectIndex < 0) return void 0;
  const clamped = Math.min(run.width, Math.floor(space));
  if (clamped < 1) return void 0;
  const rect = node.children[rectIndex];
  const nextClass = cls.split(" ").includes(HTML_CLIP_CLASS) ? cls : `${cls} ${HTML_CLIP_CLASS}`;
  const children = node.children.map(
    (child, i) => i === rectIndex ? { ...rect, attrs: { ...rect.attrs, width: clamped } } : child
  );
  return {
    ...run,
    width: clamped,
    node: { ...node, attrs: { ...node.attrs, class: nextClass }, children }
  };
}
function sliceUnitsOf(runs) {
  const units = [];
  for (let r = 0; r < runs.length; r++) {
    const run = runs[r];
    if (isBoxRun(run)) units.push({ kind: "box", r });
    else for (const c of run.text) units.push({ kind: "char", c, r });
  }
  return units;
}
function appendUnit(out, runs, units, index) {
  const unit = units[index];
  if (unit.kind === "box") {
    out.push(runs[unit.r]);
    return;
  }
  const last = out[out.length - 1];
  const prev = units[index - 1];
  if (last && !isBoxRun(last) && prev?.kind === "char" && prev.r === unit.r) {
    out[out.length - 1] = { ...last, text: last.text + unit.c };
  } else {
    out.push({ ...runs[unit.r], text: unit.c });
  }
}
function buildCutLine(runs, units, count, font, measurer) {
  const out = [];
  for (let i = 0; i < count; i++) appendUnit(out, runs, units, i);
  const end = out[out.length - 1];
  if (end && !isBoxRun(end)) out[out.length - 1] = { ...end, text: end.text + ELLIPSIS };
  else out.push({ text: ELLIPSIS, style: baseStyle(font), width: 0 });
  return out.map(
    (run) => isBoxRun(run) ? run : { ...run, width: measurer.width(run.text, font, run.style) }
  );
}
var lineRunsWidth = (line) => line.reduce((sum, run) => sum + run.width, 0);
function cutRuns(runs, font, measurer, space, more) {
  if (space <= 0) return void 0;
  const only = runs.length === 1 ? runs[0] : void 0;
  if (only && isBoxRun(only) && isHtmlPlaceholder(only)) {
    const clamped = clampHtmlBox(only, space);
    return clamped ? [clamped] : void 0;
  }
  const units = sliceUnitsOf(runs);
  let lo = 0;
  let hi = more ? units.length : units.length - 1;
  while (lo < hi) {
    const mid = lo + hi + 1 >> 1;
    if (lineRunsWidth(buildCutLine(runs, units, mid, font, measurer)) <= space) lo = mid;
    else hi = mid - 1;
  }
  const line = buildCutLine(runs, units, lo, font, measurer);
  return lo > 0 || lineRunsWidth(line) <= space ? line : void 0;
}
function lineMetrics(line, ascent, descent) {
  let above = ascent;
  let below = descent;
  for (const run of line) {
    if (!isBoxRun(run)) continue;
    above = Math.max(above, run.baseline);
    below = Math.max(below, run.height - run.baseline);
  }
  return { above, below };
}
function truncatedMetrics(lines, ascent, lineHeight) {
  const descent = lineHeight - ascent;
  const baselines = [];
  let y = 0;
  let grown = false;
  for (const line of lines) {
    const { above, below } = lineMetrics(line, ascent, descent);
    if (above > ascent || below > descent) grown = true;
    baselines.push(y + above);
    y += above + below;
  }
  return grown ? { height: y, baselines } : { height: lines.length * lineHeight };
}
function truncateBlock(label, font, measurer, space, oneLine) {
  const kept = oneLine ? label.lines.slice(0, 1) : label.lines;
  const more = kept.length < label.lines.length;
  if (!more && label.width <= space) return label;
  const lines = [];
  const widths = [];
  for (let i = 0; i < kept.length; i++) {
    const runs = kept[i];
    const last = more && i === kept.length - 1;
    const fits = !last && label.widths[i] <= space;
    const line = fits ? runs : cutRuns(runs, font, measurer, space, last);
    if (line === void 0) return void 0;
    lines.push(line);
    widths.push(fits ? label.widths[i] : lineRunsWidth(line));
  }
  return {
    lines,
    widths,
    indents: lines.map(() => 0),
    width: Math.max(0, ...widths),
    lineHeight: label.lineHeight,
    baseline: label.baseline,
    ...truncatedMetrics(lines, label.baseline, label.lineHeight)
  };
}
var ANCHOR_SHIFT = {
  start: 0,
  middle: 1 / 2,
  end: 1
};
function placedWithWidth(text, width, font, at) {
  const shift = ANCHOR_SHIFT[at.anchor] * width;
  const top = at.baseline === "middle" ? at.y - font.size / 2 : at.y;
  return { text, font, ...at, box: { x: at.x - shift, y: top, width, height: font.size } };
}
function placed(text, font, measurer, at) {
  return placedWithWidth(text, textWidth(measurer, text, font), font, at);
}
function placedBlock(label, font, at) {
  const box = {
    x: at.x - ANCHOR_SHIFT[at.anchor] * label.width,
    y: at.y - label.height / 2,
    width: label.width,
    height: label.height
  };
  return {
    text: label.lines.map((line) => line.map((run) => run.text).join("")).join("\n"),
    font,
    ...at,
    box,
    block: at.anchor === "start" ? { ...label, left: true } : label
  };
}

// diagram-treemap/src/generated/config-defaults.ts
var treemapConfigDefaults = {
  "useMaxWidth": true,
  "padding": 10,
  "diagramPadding": 8,
  "showValues": true,
  "nodeWidth": 100,
  "nodeHeight": 40,
  "borderWidth": 1,
  "valueFontSize": 12,
  "labelFontSize": 14,
  "valueFormat": ","
};

// diagram-treemap/src/options.ts
var TREEMAP_DEFAULTS = treemapConfigDefaults;
function treemapValueOptions(given, invalid) {
  const d = TREEMAP_DEFAULTS;
  const format = given.valueFormat;
  let valueFormat = d.valueFormat;
  if (typeof format === "string") valueFormat = format === "" ? d.valueFormat : format;
  else if (format !== void 0) invalid?.("valueFormat", "a d3-format specifier", d.valueFormat);
  const showValues = given.showValues === void 0 ? d.showValues : given.showValues !== false;
  return { showValues, valueFormat };
}

export {
  treemapValueFormat,
  TREEMAP_METRICS,
  GOLDEN_RATIO,
  BOLD_WEIGHT,
  NORMAL_WEIGHT,
  MAX_TILE_WEIGHT,
  FILL_SLOTS,
  LABEL_SLOTS,
  PEER_SLOTS,
  parseClassFont,
  applyClassFont,
  textWidth,
  truncateWithWidth,
  readTreemapLabel,
  blockOf,
  isBoxRun,
  truncateBlock,
  placedWithWidth,
  placed,
  placedBlock,
  treemapConfigDefaults,
  TREEMAP_DEFAULTS,
  treemapValueOptions
};
