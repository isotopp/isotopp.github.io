import {
  A,
  anyComment,
  blanks,
  char,
  code,
  comment,
  commentAfter,
  keyword,
  lexTable,
  lineEnd,
  literal,
  outerRanges,
  rule,
  run,
  tableGrammar,
  until,
  wordThen
} from "./chunk-QUG3GKO6.mjs";
import {
  TableParser
} from "./chunk-STYQ76WO.mjs";
import {
  tokenText,
  tokenValue,
  v12Text
} from "./chunk-F7AC7CRP.mjs";
import {
  decodePlaceholders
} from "./chunk-XFU5HYIT.mjs";
import {
  finishDocument,
  parseWarnings
} from "./chunk-JDRM4BCB.mjs";
import {
  span,
  trimmed
} from "./chunk-IL6RMH45.mjs";
import {
  NON_NEGATIVE,
  configRanges,
  shownValue
} from "./chunk-KES5AG7G.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  idEscaper,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  BACKSLASH,
  BACKTICK,
  BANG,
  COLON,
  COMMA,
  DASH,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  PERCENT,
  PLUS,
  QUESTION,
  RBRACE,
  RBRACKET,
  SEMI,
  SLASH,
  SPACE,
  STAR,
  UNDERSCORE,
  checkColor,
  checkLimit,
  isDigit,
  isSpace,
  isWord,
  resolveLimits,
  rotate,
  transforms,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-quadrant/src/generated/config-defaults.ts
var quadrantChartConfigDefaults = {
  "useMaxWidth": true,
  "chartWidth": 500,
  "chartHeight": 500,
  "titleFontSize": 20,
  "titlePadding": 10,
  "quadrantPadding": 5,
  "xAxisLabelPadding": 5,
  "yAxisLabelPadding": 5,
  "xAxisLabelFontSize": 16,
  "yAxisLabelFontSize": 16,
  "quadrantLabelFontSize": 16,
  "quadrantTextTopPadding": 5,
  "pointTextPadding": 5,
  "pointLabelFontSize": 12,
  "pointRadius": 5,
  "xAxisPosition": "top",
  "yAxisPosition": "left",
  "quadrantInternalBorderStrokeWidth": 1,
  "quadrantExternalBorderStrokeWidth": 2
};

// diagram-quadrant/src/layout/layout.ts
var NO_TEXT = { text: "", markdown: false };
var WRAP_RATIO = 0.9;
function square(c, xAxisSide, showXAxis, showYAxis, showTitle) {
  const xAxisSpace = showXAxis ? c.xAxisLabelPadding * 2 + c.xAxisLabelFontSize : 0;
  const yAxisSpace = showYAxis ? c.yAxisLabelPadding * 2 + c.yAxisLabelFontSize : 0;
  const xTop = xAxisSide === "top" ? xAxisSpace : 0;
  const xBottom = xAxisSide === "bottom" ? xAxisSpace : 0;
  const yLeft = c.yAxisPosition === "left" ? yAxisSpace : 0;
  const yRight = c.yAxisPosition === "right" ? yAxisSpace : 0;
  const titleSpace = showTitle ? c.titleFontSize + c.titlePadding * 2 : 0;
  return {
    left: c.quadrantPadding + yLeft,
    top: c.quadrantPadding + xTop + titleSpace,
    // Clamped: a small chart (schema-valid) left v12 a negative size, an invalid `<rect>`.
    width: Math.max(0, c.chartWidth - c.quadrantPadding * 2 - yLeft - yRight),
    height: Math.max(0, c.chartHeight - c.quadrantPadding * 2 - xTop - xBottom - titleSpace),
    titleSpace
  };
}
function quadrants(model, c, s, hasPoints) {
  const halfW = s.width / 2;
  const halfH = s.height / 2;
  const corners = [
    [s.left + halfW, s.top],
    [s.left, s.top],
    [s.left, s.top + halfH],
    [s.left + halfW, s.top + halfH]
  ];
  return corners.map(([x, y], i) => {
    const label2 = model.quadrants[i];
    return {
      quadrant: i + 1,
      ...label2 ? { ast: label2.ast } : {},
      x,
      y,
      width: halfW,
      height: halfH,
      text: {
        label: label2 ? { text: label2.text, markdown: label2.markdown } : NO_TEXT,
        x: x + halfW / 2,
        // Centred in an empty chart; at the top once points could cover the centre.
        y: hasPoints ? y + c.quadrantTextTopPadding : y + halfH / 2,
        fontSize: c.quadrantLabelFontSize,
        anchor: "middle",
        baseline: hasPoints ? "hanging" : "middle",
        rotation: 0,
        wrapWidth: halfW * WRAP_RATIO
      }
    };
  });
}
function borders(c, s) {
  const half = c.quadrantExternalBorderStrokeWidth / 2;
  const right = s.left + s.width;
  const bottom = s.top + s.height;
  const midX = s.left + s.width / 2;
  const midY = s.top + s.height / 2;
  const external = (x1, y1, x2, y2) => ({
    kind: "external",
    x1,
    y1,
    x2,
    y2,
    strokeWidth: c.quadrantExternalBorderStrokeWidth
  });
  const internal = (x1, y1, x2, y2) => ({
    kind: "internal",
    x1,
    y1,
    x2,
    y2,
    strokeWidth: c.quadrantInternalBorderStrokeWidth
  });
  return [
    external(s.left - half, s.top, right + half, s.top),
    external(right, s.top + half, right, bottom - half),
    external(s.left - half, bottom, right + half, bottom),
    external(s.left, s.top + half, s.left, bottom - half),
    internal(midX, s.top + half, midX, bottom - half),
    internal(s.left + half, midY, right - half, midY)
  ];
}
var Y_LABEL_ROTATION = -90;
var shown = (t) => !!t?.text;
function xAxisLabels(x, c, s, xAxisSide, out) {
  const halfW = s.width / 2;
  const middle = shown(x.end);
  const wrapWidth = (middle ? halfW : s.width) * WRAP_RATIO;
  const y = xAxisSide === "top" ? c.xAxisLabelPadding + s.titleSpace : c.xAxisLabelPadding + s.top + s.height + c.quadrantPadding;
  const at = (label2, end, from) => ({
    axis: "x",
    end,
    side: xAxisSide,
    ast: end === "end" ? `${x.ast}/end` : x.ast,
    text: {
      label: label2,
      x: from + (middle ? halfW / 2 : 0),
      y,
      fontSize: c.xAxisLabelFontSize,
      anchor: middle ? "middle" : "start",
      baseline: "hanging",
      rotation: 0,
      wrapWidth
    }
  });
  if (shown(x.start)) out.push(at(x.start, "start", s.left));
  if (shown(x.end)) out.push(at(x.end, "end", s.left + halfW));
}
function yAxisLabels(y, c, s, out) {
  const halfH = s.height / 2;
  const middle = shown(y.end);
  const wrapWidth = (middle ? halfH : s.height) * WRAP_RATIO;
  const xAt = c.yAxisPosition === "left" ? c.yAxisLabelPadding : c.yAxisLabelPadding + s.left + s.width + c.quadrantPadding;
  const at = (label2, end, from) => ({
    axis: "y",
    end,
    side: c.yAxisPosition,
    ast: end === "end" ? `${y.ast}/end` : y.ast,
    text: {
      label: label2,
      x: xAt,
      y: from - (middle ? halfH / 2 : 0),
      fontSize: c.yAxisLabelFontSize,
      anchor: middle ? "middle" : "start",
      baseline: "hanging",
      rotation: Y_LABEL_ROTATION,
      wrapWidth
    }
  });
  if (shown(y.start)) out.push(at(y.start, "start", s.top + s.height));
  if (shown(y.end)) out.push(at(y.end, "end", s.top + halfH));
}
function axisLabels(model, c, s, xAxisSide) {
  const out = [];
  if (model.xAxis) xAxisLabels(model.xAxis, c, s, xAxisSide, out);
  if (model.yAxis) yAxisLabels(model.yAxis, c, s, out);
  return out;
}
function coordinate(text) {
  const v = text.trim() === "" ? Number.NaN : Number(text);
  return v >= 0 && v <= 1 ? v : Number.NaN;
}
var scale = (a, b, t) => a * (1 - t) + b * t;
var hex = (colour) => colour.startsWith("#") ? colour : `#${colour}`;
function points(model, c, s, warn) {
  const out = [];
  for (const p of model.points) {
    const tx = coordinate(p.x);
    const ty = coordinate(p.y);
    if (Number.isNaN(tx) || Number.isNaN(ty)) {
      warn?.(invalid(p));
      continue;
    }
    const cls = p.className === void 0 ? void 0 : model.classes.get(p.className)?.styles;
    const style = { ...cls, ...p.styles };
    const cx = scale(s.left, s.left + s.width, tx);
    const cy = scale(s.top + s.height, s.top, ty);
    out.push({
      ast: p.ast,
      cx,
      cy,
      radius: style.radius ?? c.pointRadius,
      ...style.color === void 0 ? {} : { fill: hex(style.color) },
      ...style.strokeColor === void 0 ? {} : { stroke: hex(style.strokeColor) },
      strokeWidth: style.strokeWidth ?? 0,
      text: {
        label: p.label,
        x: cx,
        y: cy + c.pointTextPadding,
        fontSize: c.pointLabelFontSize,
        anchor: "middle",
        baseline: "hanging",
        rotation: 0
      }
    });
  }
  return out;
}
var invalid = (p) => ({
  code: "QUADRANT_POINT_INVALID",
  message: `Left out point "${p.label.text}": its coordinates [${p.x}, ${p.y}] are not numbers from 0 to 1`,
  astIds: [p.ast]
});
function layoutQuadrant(model, config, warn) {
  const hasPoints = model.points.length > 0;
  const showXAxis = shown(model.xAxis?.start) || shown(model.xAxis?.end);
  const showYAxis = shown(model.yAxis?.start) || shown(model.yAxis?.end);
  const title = model.title ?? "";
  const showTitle = title !== "";
  const xAxisSide = hasPoints ? "bottom" : config.xAxisPosition;
  const s = square(config, xAxisSide, showXAxis, showYAxis, showTitle);
  return {
    width: config.chartWidth,
    height: config.chartHeight,
    quadrants: quadrants(model, config, s, hasPoints),
    borders: borders(config, s),
    axisLabels: axisLabels(model, config, s, xAxisSide),
    points: points(model, config, s, warn),
    ...showTitle ? {
      title: {
        ...model.titleAst === void 0 ? {} : { ast: model.titleAst },
        label: { text: title, markdown: false },
        x: config.chartWidth / 2,
        y: config.titlePadding,
        fontSize: config.titleFontSize,
        anchor: "middle",
        baseline: "hanging",
        rotation: 0
      }
    } : {}
  };
}

// diagram-quadrant/src/config.ts
var NUMBERS = [
  "chartWidth",
  "chartHeight",
  "titleFontSize",
  "titlePadding",
  "quadrantPadding",
  "xAxisLabelPadding",
  "yAxisLabelPadding",
  "xAxisLabelFontSize",
  "yAxisLabelFontSize",
  "quadrantLabelFontSize",
  "quadrantTextTopPadding",
  "pointTextPadding",
  "pointLabelFontSize",
  "pointRadius",
  "quadrantInternalBorderStrokeWidth",
  "quadrantExternalBorderStrokeWidth"
];
var SIDES = {
  xAxisPosition: ["top", "bottom"],
  yAxisPosition: ["left", "right"]
};
var DEFAULTS = quadrantChartConfigDefaults;
var invalid2 = (key, value, wants, used) => ({
  code: "QUADRANT_CONFIG_INVALID",
  message: `quadrantChart.${key} is ${shownValue(value)}, not ${wants}; using the default ${shownValue(used)}`
});
function quadrantLayoutConfig(section, warn) {
  const out = { ...DEFAULTS };
  const given = section ?? {};
  const set = (key) => Object.hasOwn(given, key) && given[key] !== void 0;
  const number = configRanges("quadrantChart", "QUADRANT_CONFIG_INVALID", given, warn);
  for (const key of NUMBERS) out[key] = number(key, DEFAULTS[key], NON_NEGATIVE);
  for (const [key, sides] of Object.entries(SIDES)) {
    if (!set(key)) continue;
    const v = given[key];
    if (typeof v === "string" && sides.includes(v)) out[key] = v;
    else warn(invalid2(key, v, sides.map((s) => `"${s}"`).join(" or "), out[key]));
  }
  return out;
}

// diagram-quadrant/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `quadrantChart`, with the spaces around it (`" "*"quadrantChart"" "*`). */
  Quadrant: F,
  /** `title` (a keyword: `title\b`). */
  Title: F + 1,
  /** The rest of the line after `title`, as written (leading blanks and `%%` included). */
  TitleValue: F + 2,
  /** `accTitle:` with the blanks around the colon. */
  AccTitle: F + 3,
  AccTitleValue: F + 4,
  /** `accDescr:` with the blanks around the colon. */
  AccDescr: F + 5,
  AccDescrValue: F + 6,
  /** `accDescr {` (jison returns no token for it). */
  AccDescrMultiline: F + 7,
  AccDescrMultilineValue: F + 8,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrMultilineEnd: F + 9,
  /** `x-axis`, with the spaces around it. */
  XAxis: F + 10,
  /** `y-axis`, with the spaces around it. */
  YAxis: F + 11,
  /** `-->` (two or more dashes), with the spaces around it. */
  AxisTextDelimiter: F + 12,
  Quadrant1: F + 13,
  Quadrant2: F + 14,
  Quadrant3: F + 15,
  Quadrant4: F + 16,
  /** `classDef` (a keyword: `classDef\b`). */
  ClassDef: F + 17,
  /** The opening quote and backtick of a markdown string (jison returns no token for it). */
  MdStringStart: F + 18,
  MdStr: F + 19,
  /** The closing backtick and quote of a markdown string (jison returns no token for it). */
  MdStringEnd: F + 20,
  /** The opening `"` of a string (jison returns no token for it). */
  StringStart: F + 21,
  Str: F + 22,
  /** The closing `"` of a string (jison returns no token for it). */
  StringEnd: F + 23,
  /** `:::` (jison returns no token for it). */
  ClassMarker: F + 24,
  /** The class name after `:::` (`\w+`). */
  ClassName: F + 25,
  /** `:` and `[`, with the blanks (line breaks too) around them. */
  PointStart: F + 26,
  /** The x coordinate, `(1)|(0(.\d+)?)` with the `.` unescaped. */
  PointX: F + 27,
  /** The `,` between the coordinates, with its blanks (jison returns no token for it). */
  PointComma: F + 28,
  PointY: F + 29,
  /** The closing `]` and the blanks around it (jison returns no token for it). */
  PointEnd: F + 30,
  Alpha: F + 31,
  /** A run of non-ASCII UTF-16 code units (`[^\x00-\x7F]+`). */
  UnicodeText: F + 32,
  Colon: F + 33,
  Plus: F + 34,
  Comma: F + 35,
  Equals: F + 36,
  Mult: F + 37,
  /** `#` (jison's `BRKT`). */
  Brkt: F + 38,
  Underscore: F + 39,
  Dot: F + 40,
  Amp: F + 41,
  Minus: F + 42,
  Num: F + 43,
  /** One `\s` character that no earlier rule took. */
  Space: F + 44,
  Semi: F + 45,
  Punctuation: F + 46,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 47
};
var JISON_NAMES = {
  [T.Quadrant]: "QUADRANT",
  [T.Title]: "title",
  [T.TitleValue]: "title_value",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrMultilineValue]: "acc_descr_multiline_value",
  [T.XAxis]: "X-AXIS",
  [T.YAxis]: "Y-AXIS",
  [T.AxisTextDelimiter]: "AXIS-TEXT-DELIMITER",
  [T.Quadrant1]: "QUADRANT_1",
  [T.Quadrant2]: "QUADRANT_2",
  [T.Quadrant3]: "QUADRANT_3",
  [T.Quadrant4]: "QUADRANT_4",
  [T.ClassDef]: "CLASSDEF",
  [T.MdStr]: "MD_STR",
  [T.Str]: "STR",
  [T.ClassName]: "class_name",
  [T.PointStart]: "point_start",
  [T.PointX]: "point_x",
  [T.PointY]: "point_y",
  [T.Alpha]: "ALPHA",
  [T.UnicodeText]: "UNICODE_TEXT",
  [T.Colon]: "COLON",
  [T.Plus]: "PLUS",
  [T.Comma]: "COMMA",
  [T.Equals]: "EQUALS",
  [T.Mult]: "MULT",
  [T.Brkt]: "BRKT",
  [T.Underscore]: "UNDERSCORE",
  [T.Dot]: "DOT",
  [T.Amp]: "AMP",
  [T.Minus]: "MINUS",
  [T.Num]: "NUM",
  [T.Space]: "SPACE",
  [T.Semi]: "SEMI",
  [T.Punctuation]: "PUNCTUATION",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-quadrant/src/parser/lexer.ts
var S = {
  INITIAL: 0,
  title: 1,
  acc_title: 2,
  acc_descr: 3,
  acc_descr_multiline: 4,
  md_string: 5,
  string: 6,
  class_name: 7,
  point_start: 8,
  point_x: 9,
  point_y: 10
};
var S_NAMES = Object.keys(S);
var WORD_KINDS = [T.Title, T.ClassDef, T.Alpha, T.Num, T.UnicodeText, T.ClassName];
var DOLLAR = 36;
var APOSTROPHE = 39;
function spaces(x, p) {
  let j = p;
  while (j < x.n && x.text.charCodeAt(j) === SPACE) j++;
  return j;
}
var padded = (word) => (x, p) => {
  const e = literal(x, word, spaces(x, p));
  return e < 0 ? -1 : spaces(x, e);
};
var pair = (a, b) => (x, p) => code(x, p) === a && code(x, p + 1) === b ? p + 2 : -1;
var isDotChar = (c) => c !== LF && c !== 13 && c !== 8232 && c !== 8233;
function coordinate2(x, p) {
  const c = code(x, p);
  if (c === 49) return p + 1;
  if (c !== 48) return -1;
  if (p + 1 < x.n && isDotChar(code(x, p + 1)) && isDigit(code(x, p + 2))) {
    let j = p + 3;
    while (j < x.n && isDigit(code(x, j))) j++;
    return j;
  }
  return p + 1;
}
function delimiter(x, p) {
  const s = spaces(x, p);
  let j = s;
  while (j < x.n && code(x, j) === DASH) j++;
  if (j - s < 2 || code(x, j) !== GT) return -1;
  return spaces(x, j + 1);
}
function spacesThenDashes(x, p) {
  let j = spaces(x, p);
  while (j < x.n && code(x, j) === DASH) j++;
  return j;
}
function pointStart(x, p) {
  const a = blanks(x, p);
  if (code(x, a) !== COLON) return -1;
  const b = blanks(x, a + 1);
  return code(x, b) === LBRACKET ? blanks(x, b + 1) : -1;
}
var around = (c, after) => (x, p) => {
  const a = blanks(x, p);
  return code(x, a) === c ? after(x, a + 1) : -1;
};
var isAsciiLetter = (c) => c >= 65 && c <= 90 || c >= 97 && c <= 122;
var isNewline = (c) => c === LF || c === 13;
function isPunctuation(c) {
  return c === BANG || c === DQUOTE || c === HASH || c === DOLLAR || c === PERCENT || c === AMP || c === APOSTROPHE || c === STAR || c === PLUS || c === COMMA || c === DASH || c === DOT || c === BACKTICK || c === QUESTION || c === BACKSLASH || c === UNDERSCORE || c === SLASH;
}
var RULES = [
  /* 0 */
  rule(comment, Kind.Comment),
  /* 1 */
  rule(commentAfter, Kind.Comment),
  /* 2 */
  rule(run(isNewline), Kind.Newline),
  /* 3 */
  rule(anyComment, Kind.Comment),
  /* 4 */
  rule(keyword("title"), T.Title, A.begin, S.title),
  /* 5 */
  rule(lineEnd, T.TitleValue, A.pop),
  /* 6 */
  rule(wordThen("acctitle", COLON), T.AccTitle, A.begin, S.acc_title),
  /* 7 */
  rule(lineEnd, T.AccTitleValue, A.pop),
  /* 8 */
  rule(wordThen("accdescr", COLON), T.AccDescr, A.begin, S.acc_descr),
  /* 9 */
  rule(lineEnd, T.AccDescrValue, A.pop),
  /* 10 */
  rule(wordThen("accdescr", LBRACE), T.AccDescrMultiline, A.begin, S.acc_descr_multiline),
  /* 11 */
  rule(char(RBRACE), T.AccDescrMultilineEnd, A.pop),
  /* 12 */
  rule((x, p) => until(x, "}", p), T.AccDescrMultilineValue),
  /* 13 */
  rule(padded("x-axis"), T.XAxis, A.none, S.INITIAL, spaces),
  /* 14 */
  rule(padded("y-axis"), T.YAxis, A.none, S.INITIAL, spaces),
  /* 15 */
  rule(delimiter, T.AxisTextDelimiter, A.none, S.INITIAL, spacesThenDashes),
  /* 16 */
  rule(padded("quadrant-1"), T.Quadrant1, A.none, S.INITIAL, spaces),
  /* 17 */
  rule(padded("quadrant-2"), T.Quadrant2, A.none, S.INITIAL, spaces),
  /* 18 */
  rule(padded("quadrant-3"), T.Quadrant3, A.none, S.INITIAL, spaces),
  /* 19 */
  rule(padded("quadrant-4"), T.Quadrant4, A.none, S.INITIAL, spaces),
  /* 20 */
  rule(keyword("classdef"), T.ClassDef),
  /* 21 */
  rule(pair(DQUOTE, BACKTICK), T.MdStringStart, A.begin, S.md_string),
  /* 22 */
  rule(
    run((c) => c !== BACKTICK && c !== DQUOTE),
    T.MdStr
  ),
  /* 23 */
  rule(pair(BACKTICK, DQUOTE), T.MdStringEnd, A.pop),
  /* 24 */
  rule(char(DQUOTE), T.StringStart, A.begin, S.string),
  /* 25 */
  rule(char(DQUOTE), T.StringEnd, A.pop),
  /* 26 */
  rule((x, p) => until(x, '"', p), T.Str),
  /* 27 */
  rule(
    (x, p) => code(x, p) === COLON && code(x, p + 1) === COLON && code(x, p + 2) === COLON ? p + 3 : -1,
    T.ClassMarker,
    A.begin,
    S.class_name
  ),
  /* 28 */
  rule(run(isWord), T.ClassName, A.pop),
  /* 29 */
  rule(pointStart, T.PointStart, A.begin, S.point_start, blanks),
  /* 30 */
  rule(coordinate2, T.PointX, A.begin, S.point_x),
  /* 31 */
  rule(around(RBRACKET, spaces), T.PointEnd, A.pop),
  /* 32 */
  rule(around(COMMA, blanks), T.PointComma, A.popBegin, S.point_y),
  /* 33 */
  rule(coordinate2, T.PointY, A.pop),
  /* 34 */
  rule(padded("quadrantchart"), T.Quadrant, A.none, S.INITIAL, spaces),
  /* 35 */
  rule(run(isAsciiLetter), T.Alpha),
  /* 36 */
  rule(
    run((c) => c > 127),
    T.UnicodeText
  ),
  /* 37 */
  rule(char(COLON), T.Colon),
  /* 38 */
  rule(char(PLUS), T.Plus),
  /* 39 */
  rule(char(COMMA), T.Comma),
  /* 40 */
  rule(char(EQUALS), T.Equals),
  /* 41 */
  rule(char(EQUALS), T.Equals),
  /* 42 */
  rule(char(STAR), T.Mult),
  /* 43 */
  rule(char(HASH), T.Brkt),
  /* 44 */
  rule(char(UNDERSCORE), T.Underscore),
  /* 45 */
  rule(char(DOT), T.Dot),
  /* 46 */
  rule(char(AMP), T.Amp),
  /* 47 */
  rule(char(DASH), T.Minus),
  /* 48 */
  rule(run(isDigit), T.Num),
  /* 49 */
  rule((x, p) => p < x.n && isSpace(code(x, p)) ? p + 1 : -1, T.Space),
  /* 50 */
  rule(char(SEMI), T.Semi),
  /* 51 */
  rule((x, p) => isPunctuation(code(x, p)) ? p + 1 : -1, T.Punctuation),
  /* 52 */
  rule((x, p) => p === x.n ? p : -1, T.Eof)
];
var CONDITIONS = [
  /* INITIAL */
  [
    0,
    1,
    2,
    3,
    4,
    6,
    8,
    10,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    24,
    27,
    29,
    34,
    35,
    36,
    37,
    38,
    39,
    40,
    41,
    42,
    43,
    44,
    45,
    46,
    47,
    48,
    49,
    50,
    51,
    52
  ],
  /* title */
  [5],
  /* acc_title */
  [7],
  /* acc_descr */
  [9],
  /* acc_descr_multiline */
  [11, 12],
  /* md_string */
  [22, 23],
  /* string */
  [25, 26],
  /* class_name */
  [28],
  /* point_start */
  [30, 31],
  /* point_x */
  [32],
  /* point_y */
  [33]
];
var GRAMMAR = /* @__PURE__ */ tableGrammar(RULES, CONDITIONS, S_NAMES, WORD_KINDS);
function lex(src, v12, onRule, probe) {
  return lexTable(src, v12, GRAMMAR, onRule, probe);
}

// diagram-quadrant/src/parser/styles.ts
var NUMBER = /^\d+$/;
var HEX = /^#?([\dA-Fa-f]{6}|[\dA-Fa-f]{3})$/;
var PIXELS = /^\d+px$/;
var KEYS = /* @__PURE__ */ new Map([
  ["radius", { ok: NUMBER, example: "a whole number, e.g. `radius: 10`" }],
  ["color", { ok: HEX, example: "a hex colour, e.g. `color: #ff0000` or `color: #f00`" }],
  ["stroke-color", { ok: HEX, example: "a hex colour, e.g. `stroke-color: #ff0000`" }],
  ["stroke-width", { ok: PIXELS, example: "a size in pixels, e.g. `stroke-width: 2px`" }]
]);
function applyStyle(style, out) {
  const [key = "", v = ""] = style.trim().split(/\s*:\s*/);
  const known = KEYS.get(key);
  if (known === void 0) {
    return {
      code: "QUADRANT_STYLE_UNKNOWN",
      message: key === "" ? "Empty point style: write styles as `radius: 10, color: #ff0000`, separated by `,`." : `\`${key}\` is not a point style: use \`radius\`, \`color\`, \`stroke-color\` or \`stroke-width\`.`
    };
  }
  const { ok, example } = known;
  if (!ok.test(v)) {
    const got = v === "" ? "it has no value" : `\`${v}\` is not valid`;
    return {
      code: "QUADRANT_STYLE_VALUE",
      message: `\`${key}\` takes ${example}; ${got}.`
    };
  }
  if (key === "radius") out.radius = Number.parseInt(v, 10);
  else if (key === "color") out.color = v;
  else if (key === "stroke-color") out.strokeColor = v;
  else out.strokeWidth = Number.parseInt(v, 10);
  return void 0;
}

// diagram-quadrant/src/parser/parser.ts
var TEXT_START = [
  T.Punctuation,
  T.Amp,
  T.Num,
  T.Alpha,
  T.Comma,
  T.Plus,
  T.Equals,
  T.Mult,
  T.Dot,
  T.Brkt,
  T.Underscore,
  T.UnicodeText
];
var LABEL_START = [...TEXT_START, T.Str, T.MdStr];
var TEXT_MORE = [...TEXT_START, T.Space, T.Minus];
var CLASS_NAME = [
  T.Alpha,
  T.Num,
  T.Minus,
  T.Comma,
  T.Colon,
  T.Amp,
  T.Brkt,
  T.Mult,
  T.UnicodeText
];
var STYLE_PART = [T.Alpha, T.Num, T.Colon, T.Space, T.Brkt, T.Minus];
var EOL = [Kind.Newline, T.Semi, T.Eof];
var STYLE_END = [T.Comma, ...EOL];
var QUADRANTS = [T.Quadrant1, T.Quadrant2, T.Quadrant3, T.Quadrant4];
var STATEMENT_START = [
  T.Title,
  T.AccTitle,
  T.AccDescr,
  T.XAxis,
  T.YAxis,
  ...QUADRANTS,
  T.ClassDef,
  ...LABEL_START
];
var GLUE = [
  T.StringStart,
  T.StringEnd,
  T.MdStringStart,
  T.MdStringEnd,
  T.AccDescrMultiline,
  T.AccDescrMultilineEnd,
  T.ClassMarker,
  T.PointComma,
  T.PointEnd
];
var SKIPPED = kindSet(Kind.Comment, Kind.Directive, ...GLUE);
var OPENS = kindSet(T.StringStart, T.MdStringStart, T.AccDescrMultiline);
var CLOSES = kindSet(T.StringEnd, T.MdStringEnd, T.AccDescrMultilineEnd, T.PointEnd);
var COMMENTS = kindSet(Kind.Comment, Kind.Directive);
var PROBE_FOLLOWS = kindSet(
  T.Space,
  T.Colon,
  T.Comma,
  T.Semi,
  T.AxisTextDelimiter,
  T.ClassMarker,
  T.PointStart,
  T.PointComma,
  T.PointEnd
);
var TEXT_STATEMENTS = {
  [T.Title]: ["Title", "title"],
  [T.AccTitle]: ["AccTitle", "accTitle"],
  [T.AccDescr]: ["AccDescr", "accDescr"]
};
var RESUME = kindSet(Kind.EOF, ...EOL, T.Str, T.MdStr);
var END = kindSet(Kind.EOF);
var TABLE_CONFIG = {
  skipped: SKIPPED,
  comments: COMMENTS,
  probeFollows: PROBE_FOLLOWS,
  resume: RESUME,
  end: END,
  eofKind: T.Eof,
  spaceKind: T.Space,
  strKinds: [T.Str, T.MdStr],
  lex: (src, pre, probe) => lex(
    src,
    v12Text(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    ),
    void 0,
    probe
  ),
  ranges: (lexed) => outerRanges(lexed, OPENS, CLOSES, SKIPPED),
  value: tokenValue
};
var LINE_END = ["a line break or `;`"];
var LABEL = ["a label"];
var POINT_START = ["`: [x, y]`"];
var COORDINATE = ["a coordinate from 0 to 1"];
var STYLE = ["a style such as `radius: 10`"];
var STATEMENT = [
  "a statement such as `title`, `x-axis`, `quadrant-1` or `classDef`",
  "a point such as `Name: [0.5, 0.5]`"
];
var COORDINATE_HINT = "a coordinate is `0`, `1` or `0.` and digits, e.g. `0.25`; write a point as `Name: [0.25, 0.75]`";
var POINT_HINT = "write a point as `Name: [x, y]`, e.g. `Campaign A: [0.3, 0.6]`";
var AXIS_HINT = "write an axis as `x-axis <start> --> <end>`, e.g. `x-axis Low --> High`";
var QUADRANT_HINT = "write a quadrant label as `quadrant-1 <label>`, e.g. `quadrant-1 Expand`";
var CLASS_DEF_HINT = "write it as `classDef <name> <styles>` with one blank after `classDef`, e.g. `classDef hot radius: 10, color: #ff0000`";
var STYLES_HINT = "styles are `radius: 10`, `color: #ff0000`, `stroke-color: #ff0000` and `stroke-width: 2px`, separated by `,`";
function parseQuadrant(src, options = {}) {
  return new QuadrantParser(src, options).parse();
}
var QuadrantParser = class extends TableParser {
  constructor(src, options) {
    super(src, options, TABLE_CONFIG);
    this.options = options;
  }
  /** The points so far, for the integrator's cap. */
  points = 0;
  parse() {
    this.header();
    this.document();
    this.classSymbols();
    const model = buildModel(this.children, this.st, this.pre.frontMatter?.title);
    return finishDocument(
      this.st,
      model,
      { start: this.pre.bodyStart, end: this.src.length, children: this.children },
      this.lexed.tokens,
      this.options,
      this.probe
    );
  }
  /**
   * Class symbols in source order. Every `:::name` that lexes is a `ref`, in a statement that
   * failed too, so a rename and its clash check cover it (the occurrence has no statement link).
   * Of the `classDef`s of a name, only the last, which the model keeps (`c:<name>`), is the
   * `def`; earlier ones are references.
   */
  classSymbols() {
    const { kind, start, end, length } = this.lexed.tokens;
    for (let i = 0; i < length; i++) {
      if (kind[i] !== T.ClassName) continue;
      const range = trimmed(this.src, span(start[i] ?? 0, end[i] ?? 0), true);
      this.st.symbol(tokenValue(this.lexed, i), "class", range, "ref");
    }
    const symbols = this.st.symbols.sort((a, b) => a.range.start - b.range.start);
    const last = /* @__PURE__ */ new Map();
    for (const s of symbols) if (s.role === "def") last.set(s.name, s);
    for (const s of symbols) if (s.role === "def" && last.get(s.name) !== s) s.role = "ref";
  }
  // ---- errors and recovery ------------------------------------------------------------
  explain() {
    const k = this.c.kind;
    if (k === T.Colon) {
      return '`:` can only be in a quoted label, e.g. `"Q: x"`';
    }
    if (k === T.Quadrant) return "`quadrantChart` starts the chart and comes only once";
    return void 0;
  }
  explainCharacter(ch) {
    if ("()<>[]{}@^~|".includes(ch)) return 'quote the label to use it, e.g. `"a (b)"`';
    return void 0;
  }
  // ---- document -----------------------------------------------------------------------
  /**
   * `{ eol | SPACE } QUADRANT`. Text before a later `quadrantChart` is one error, and the chart
   * starts there; without a header at all, the rest is still read as statements.
   */
  header() {
    const { c } = this;
    while (c.kind === T.Space || EOL.includes(c.kind)) {
      c.tested([T.Quadrant]);
      c.next();
    }
    if (!this.in([T.Quadrant])) {
      const at = this.lexed.tokens.kind.indexOf(T.Quadrant, c.pos);
      try {
        this.fail(["`quadrantChart`"]);
      } catch (error) {
        if (error !== STOP) throw error;
      }
      if (at < 0) return this.recover();
      c.recovering();
      while (c.pos < at) c.next();
    }
    const first = c.pos;
    this.take();
    this.add({ id: "", type: "Header", range: this.span(first) }, "header");
  }
  /** `{ { SPACE } [ statement ] eol }`. */
  document() {
    const { c } = this;
    let fresh = true;
    for (; ; ) {
      const k = c.kind;
      if (fresh) c.tested(STATEMENT_START);
      if (k === Kind.EOF) break;
      if (k === T.Space || EOL.includes(k)) {
        if (k !== T.Space) fresh = true;
        c.next();
        continue;
      }
      this.statement(() => this.stmt());
      fresh = false;
    }
  }
  /** The end of a statement; `names` are what else the statement could have gone on with. */
  eol(names = []) {
    if (!this.in(EOL)) this.fail([...names, ...LINE_END]);
  }
  stmt() {
    const k = this.c.kind;
    const text = TEXT_STATEMENTS[k];
    if (text) return this.textStatement(text);
    if (k === T.AccDescrMultilineValue) return this.multilineDescription();
    if (k === T.XAxis || k === T.YAxis) return this.axis(k);
    if (QUADRANTS.includes(k)) return this.quadrant(k);
    if (k === T.ClassDef) return this.classDef();
    if (this.in(LABEL_START)) return this.point();
    this.fail(STATEMENT);
  }
  /** `title …`, `accTitle: …`, `accDescr: …`: the rest of the line, trimmed. */
  textStatement([type, kind]) {
    const first = this.c.pos;
    this.take();
    const text = this.take().trim();
    const node = { id: "", type, range: this.span(first), text };
    this.eol();
    this.add(node, kind);
  }
  /** `accDescr { … }`: the text up to `}`, trimmed. */
  multilineDescription() {
    const first = this.c.pos;
    const text = this.take().trim();
    if (this.kindAfter(first) !== T.AccDescrMultilineEnd) {
      const at = this.outerStart[first] ?? 0;
      this.st.diagnostics.error(
        "UNCLOSED_DESCRIPTION",
        "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
        { start: at, end: Math.min(this.src.length, at + "accDescr".length) }
      );
      throw STOP;
    }
    const node = {
      id: "",
      type: "AccDescr",
      range: this.span(first),
      text
    };
    this.eol();
    this.add(node, "accDescr");
  }
  /** `x-axis <text> [--> [<text>]]`. */
  axis(k) {
    const first = this.c.pos;
    this.hint = AXIS_HINT;
    this.take();
    const label2 = this.text();
    let end;
    let arrow = false;
    if (this.in([T.AxisTextDelimiter])) {
      arrow = true;
      this.take();
      if (this.in(LABEL_START)) {
        const endLabel = this.text();
        end = { id: "", type: "AxisEnd", range: endLabel.range, label: endLabel };
      }
      this.eol(end ? [] : LABEL);
    } else this.eol(["`-->` and an end label"]);
    const node = {
      id: "",
      type: "Axis",
      range: this.span(first),
      axis: k === T.XAxis ? "x" : "y",
      label: label2,
      arrow
    };
    if (end) node.children = [end];
    this.add(node, "axis");
  }
  /** `quadrant-N <text>`. */
  quadrant(k) {
    const first = this.c.pos;
    this.hint = QUADRANT_HINT;
    this.take();
    const label2 = this.text();
    this.eol();
    const quadrant2 = QUADRANTS.indexOf(k) + 1;
    const node = {
      id: "",
      type: "Quadrant",
      range: this.span(first),
      quadrant: quadrant2,
      label: label2
    };
    this.add(node, "quadrant");
  }
  /** `<text>[:::class] : [x, y] [styles]`. */
  point() {
    const first = this.c.pos;
    const label2 = this.text();
    this.hint = POINT_HINT;
    let className;
    let classRange;
    if (this.in([T.ClassName])) {
      classRange = this.here();
      className = this.take();
    }
    this.expect([T.PointStart], POINT_START);
    this.hint = COORDINATE_HINT;
    const x = this.expect([T.PointX], COORDINATE);
    const y = this.expect([T.PointY], COORDINATE);
    this.hint = STYLES_HINT;
    const styles = this.in(STYLE_PART) ? this.styles() : [];
    this.eol(styles.length > 0 ? ["`,` and a style"] : STYLE);
    const node = {
      id: "",
      type: "Point",
      range: this.span(first),
      name: label2.text.trim(),
      label: label2,
      x,
      y,
      styles
    };
    if (className !== void 0 && classRange !== void 0) {
      node.className = className;
      node.classRange = classRange;
    }
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      ++this.points,
      this.options.maxNodes,
      "points",
      node.range
    );
    this.add(node, "point");
  }
  /** `classDef SPACE <name> SPACE <styles>`. */
  classDef() {
    const first = this.c.pos;
    this.hint = CLASS_DEF_HINT;
    this.take();
    this.expect([T.Space], ["a blank and a class name"]);
    const nameFirst = this.c.pos;
    let name = this.expect(CLASS_NAME, ["a class name"]);
    while (this.in(CLASS_NAME)) name += this.take();
    const nameRange = this.span(nameFirst);
    if (this.c.kind === T.Underscore) {
      this.hint = "a class name defined with `classDef` cannot hold `_`";
    }
    this.expect([T.Space], ["a blank and styles"]);
    this.hint = STYLES_HINT;
    const styles = this.styles();
    this.eol(["`,` and a style"]);
    this.st.symbol(name, "class", nameRange, "def");
    const node = {
      id: "",
      type: "ClassDef",
      range: this.span(first),
      name,
      nameRange,
      styles
    };
    this.add(node, "classDef");
  }
  /** `style { COMMA style }`, each style checked as v12's `parseStyles`. */
  styles() {
    const out = [this.style()];
    while (this.in([T.Comma])) {
      this.take();
      out.push(this.style());
    }
    return out;
  }
  style() {
    const first = this.c.pos;
    let raw = this.expect(STYLE_PART, STYLE);
    while (this.in(STYLE_PART)) raw += this.take();
    const range = this.span(first);
    const text = raw.trim();
    const problem = this.in(STYLE_END) ? applyStyle(text, {}) : void 0;
    if (problem) this.st.diagnostics.error(problem.code, problem.message, range);
    return { text, range };
  }
  /** jison's `text`: a word, a string or a markdown string, then words, blanks and `-`. */
  text() {
    const first = this.c.pos;
    const k = this.c.kind;
    if (!this.in(LABEL_START)) this.fail(LABEL);
    if (k === T.Str || k === T.MdStr) this.closed(k);
    let text = this.raw();
    while (this.in(TEXT_MORE)) text += this.raw();
    return {
      text: decodePlaceholders(text),
      markdown: k === T.MdStr,
      range: this.span(first)
    };
  }
  /** Consume the current token; its text as v12's lexer read it, placeholders kept. */
  raw() {
    const text = tokenText(this.lexed, this.c.pos);
    this.last = this.c.next();
    return text;
  }
  /** Whether the string at the cursor is unclosed; reported once if so. */
  unclosed(k) {
    const p = this.c.pos;
    const close = k === T.Str ? T.StringEnd : T.MdStringEnd;
    if (this.kindAfter(p) === close) return false;
    if (p === this.reported) return true;
    this.reported = p;
    const quote = this.outerStart[p] ?? this.c.start;
    const mark = k === T.Str ? '"' : '"`';
    const at = { start: quote, end: quote + mark.length };
    this.st.diagnostics.error(
      "UNCLOSED_STRING",
      `Unclosed string: the \`${mark}\` has no closing \`${k === T.Str ? '"' : '`"'}\`. Add it after the text.`,
      at
    );
    return true;
  }
};
var esc = /* @__PURE__ */ idEscaper();
var label = (t, trailingArrow = false) => ({
  text: (trailingArrow ? t.text + " \u27F6" : t.text).trim(),
  ...trailingArrow && { trailingArrow: true },
  markdown: t.markdown
});
function stylesOf(nodes) {
  const out = {};
  for (const s of nodes) applyStyle(s.text, out);
  return out;
}
function keptOf(nodes) {
  const kept = { quadrants: [], axes: {}, ends: {}, classes: /* @__PURE__ */ new Map() };
  for (const n of nodes) {
    if (n.type === "Quadrant") kept.quadrants[n.quadrant] = n;
    else if (n.type === "Axis") {
      kept.axes[n.axis] = n;
      const end = n.children?.[0];
      if (end) kept.ends[n.axis] = end;
    } else if (n.type === "ClassDef") kept.classes.set(n.name, n);
  }
  return kept;
}
function assignIds(nodes, st) {
  const kept = keptOf(nodes);
  const statement = () => st.ids.statement("st");
  const seen = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    if (n.type === "Quadrant") {
      n.id = kept.quadrants[n.quadrant] === n ? `q:${n.quadrant}` : statement();
    } else if (n.type === "Axis") {
      n.id = kept.axes[n.axis] === n ? `ax:${n.axis}` : statement();
      const end = n.children?.[0];
      if (end) end.id = kept.ends[n.axis] === end ? `ax:${n.axis}/end` : statement();
    } else if (n.type === "Point") {
      const count = (seen.get(n.name) ?? 0) + 1;
      seen.set(n.name, count);
      n.id = count === 1 ? `pt:${esc(n.name)}` : `pt:${esc(n.name)}@${count}`;
    } else if (n.type === "ClassDef") {
      n.id = kept.classes.get(n.name) === n ? `c:${esc(n.name)}` : statement();
    } else n.id = statement();
  }
}
function buildModel(nodes, st, frontMatterTitle) {
  assignIds(nodes, st);
  let title;
  let accTitle = "";
  let accDescr = "";
  const quadrants2 = [void 0, void 0, void 0, void 0];
  const axes = {};
  const points2 = [];
  const classes = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    if (n.type === "Title") title = n;
    else if (n.type === "AccTitle") accTitle = n.text;
    else if (n.type === "AccDescr") accDescr = n.text.replace(/\n\s+/g, "\n");
    else if (n.type === "Quadrant") {
      if (n.id.startsWith("q:")) quadrants2[n.quadrant - 1] = { ast: n.id, ...label(n.label) };
    } else if (n.type === "Axis") {
      const end = n.children?.[0];
      const axis = axes[n.axis] ??= { ast: `ax:${n.axis}` };
      axis.start = label(n.label, n.arrow && !end);
      if (end) axis.end = label(end.label);
    } else if (n.type === "Point") points2.push(pointOf(n));
    else if (n.type === "ClassDef") {
      classes.set(n.name, { ast: `c:${esc(n.name)}`, styles: stylesOf(n.styles) });
    }
  }
  const warnings = parseWarnings(st);
  const model = {
    accTitle,
    accDescr,
    quadrants: quadrants2,
    points: points2,
    classes,
    warnings
  };
  if (title) {
    model.title = title.text;
    model.titleAst = title.id;
  } else if (frontMatterTitle !== void 0) model.title = frontMatterTitle;
  if (axes.x) model.xAxis = axes.x;
  if (axes.y) model.yAxis = axes.y;
  return model;
}
function pointOf(n) {
  const point = {
    ast: n.id,
    label: label(n.label),
    x: n.x,
    y: n.y,
    styles: stylesOf(n.styles)
  };
  if (n.className) point.className = n.className;
  return point;
}

// diagram-quadrant/src/parser/detect.ts
function detectQuadrant(text) {
  return /^\s*quadrantChart/.test(text);
}

// diagram-quadrant/src/labels.ts
function quadrantLabels(model) {
  const out = [];
  if (model.title) out.push(model.title);
  for (const q of model.quadrants) if (q?.text) out.push(q.text);
  for (const axis of [model.xAxis, model.yAxis])
    for (const t of [axis?.start, axis?.end]) if (t?.text) out.push(t.text);
  for (const p of model.points) if (p.label.text) out.push(p.label.text);
  return out;
}

// diagram-quadrant/src/render/paint.ts
var QUADRANT_VARS = [
  { fill: "quadrant1Fill", text: "quadrant1TextFill" },
  { fill: "quadrant2Fill", text: "quadrant2TextFill" },
  { fill: "quadrant3Fill", text: "quadrant3TextFill" },
  { fill: "quadrant4Fill", text: "quadrant4TextFill" }
];
function paints(theme2, layout) {
  const quadrants2 = layout.quadrants.map((q) => {
    const vars = QUADRANT_VARS[q.quadrant - 1];
    return {
      fill: theme2.color(vars.fill),
      ...q.text.label.text ? { text: theme2.color(vars.text) } : {}
    };
  });
  const externalBorder = theme2.color("quadrantExternalBorderStrokeFill");
  const internalBorder = theme2.color("quadrantInternalBorderStrokeFill");
  let point;
  const themed = () => point ??= theme2.color("quadrantPointFill");
  const author = (c) => c === void 0 ? void 0 : checkColor(c);
  const points2 = layout.points.map((p) => {
    const stroke = author(p.stroke);
    return { fill: author(p.fill) ?? themed(), ...stroke ? { stroke } : {} };
  });
  const has = (axis) => layout.axisLabels.some((l) => l.axis === axis);
  return {
    quadrants: quadrants2,
    externalBorder,
    internalBorder,
    points: points2,
    ...layout.points.some((p) => p.text.label.text) ? { pointText: theme2.color("quadrantPointTextFill") } : {},
    ...has("x") ? { xAxisText: theme2.color("quadrantXAxisTextFill") } : {},
    ...has("y") ? { yAxisText: theme2.color("quadrantYAxisTextFill") } : {},
    ...layout.title ? { title: theme2.color("quadrantTitleFill") } : {}
  };
}

// diagram-quadrant/src/render/render.ts
var FONT_WEIGHT = 400;
function renderQuadrant(model, layout, ctx, w) {
  const family = ctx.theme.value("fontFamily");
  const measured = /* @__PURE__ */ new Map();
  const measure = (at) => {
    let p = measured.get(at);
    if (!p) {
      const font = { family, size: at.fontSize, weight: FONT_WEIGHT };
      const source = readLabel(at.label.text, { markdown: at.label.markdown }, ctx);
      const label2 = layoutLabel(source.text, font, at.wrapWidth ?? Infinity, ctx.measurer, {
        ...source,
        ...ctx.inline ? { inline: ctx.inline } : {}
      });
      measured.set(at, p = { at, label: label2 });
    }
    return p;
  };
  const paint = paints(ctx.theme, layout);
  const scene = { w, model, layout, ctx, paint, measure, lift: lifts(layout, measure) };
  openRoot(scene, bounds(scene));
  w.open("g", { class: "main" });
  drawQuadrants(scene);
  drawBorders(scene);
  drawPoints(scene);
  drawAxisLabels(scene);
  drawTitle(scene);
  w.close();
  w.close();
}
function lifts(layout, measure) {
  const out = /* @__PURE__ */ new Map();
  const extra = (at) => {
    const { label: label2 } = measure(at);
    return label2.lines.length > 1 ? label2.height - label2.lineHeight : 0;
  };
  let top = 0;
  for (const l of layout.axisLabels) {
    if (l.side !== "top" && l.side !== "left") continue;
    const e = extra(l.text);
    out.set(l.text, e);
    if (l.side === "top") top = Math.max(top, e);
  }
  if (layout.title) out.set(layout.title, extra(layout.title) + top);
  return out;
}
function anchors(layout) {
  return [
    ...layout.quadrants.map((q) => q.text),
    ...layout.points.map((p) => p.text),
    ...layout.axisLabels.map((l) => l.text),
    ...layout.title ? [layout.title] : []
  ].filter((t) => t.label.text !== "");
}
function bounds(scene) {
  const { layout } = scene;
  const box = { minX: 0, minY: 0, maxX: layout.width, maxY: layout.height };
  const put = (x, y) => {
    box.minX = Math.min(box.minX, x);
    box.minY = Math.min(box.minY, y);
    box.maxX = Math.max(box.maxX, x);
    box.maxY = Math.max(box.maxY, y);
  };
  layout.points.forEach((p, i) => {
    const r = p.radius + (scene.paint.points[i].stroke ? p.strokeWidth / 2 : 0);
    put(p.cx - r, p.cy - r);
    put(p.cx + r, p.cy + r);
  });
  for (const at of anchors(layout)) {
    const { label: label2 } = scene.measure(at);
    if (label2.lines.length === 0) continue;
    const x0 = at.anchor === "start" ? 0 : -label2.width / 2;
    const y0 = (at.baseline === "hanging" ? 0 : -label2.height / 2) - (scene.lift.get(at) ?? 0);
    const rad = at.rotation * Math.PI / 180;
    const cos = Math.round(Math.cos(rad) * 1e9) / 1e9;
    const sin = Math.round(Math.sin(rad) * 1e9) / 1e9;
    for (const [x, y] of [
      [x0, y0],
      [x0 + label2.width, y0],
      [x0, y0 + label2.height],
      [x0 + label2.width, y0 + label2.height]
    ])
      put(at.x + x * cos - y * sin, at.y + x * sin + y * cos);
  }
  return {
    minX: Math.floor(box.minX),
    minY: Math.floor(box.minY),
    maxX: Math.ceil(box.maxX),
    maxY: Math.ceil(box.maxY)
  };
}
function openRoot({ w, ctx, model }, box) {
  const { theme: theme2, config } = ctx;
  const width = Math.max(1, box.maxX - box.minX);
  const height = Math.max(1, box.maxY - box.minY);
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "quadrant",
    roleDescription: "quadrantChart",
    viewBox: [box.minX, box.minY, width, height],
    maxWidth: config.quadrantChart?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function plainText(label2) {
  if (label2.lines.length !== 1) return void 0;
  const line = label2.lines[0];
  if (line.length !== 1) return void 0;
  const run2 = line[0];
  const styled = run2.kind === "box" || run2.bold === true || run2.italic === true || run2.underline === true || run2.strike === true || run2.attrs !== void 0;
  return styled ? void 0 : run2.text;
}
function drawText(scene, at, fill) {
  const { w } = scene;
  const { label: label2 } = scene.measure(at);
  if (label2.lines.length === 0) return;
  const transform = transforms(translate(at.x, at.y), rotate(at.rotation));
  const lift = scene.lift.get(at) ?? 0;
  const text = plainText(label2);
  if (text !== void 0) {
    w.open("text", {
      x: 0,
      y: 0 - lift,
      fill,
      "font-size": at.fontSize,
      "dominant-baseline": at.baseline,
      "text-anchor": at.anchor,
      transform
    });
    w.text(text);
    w.close();
    return;
  }
  const attrs = { fill, "font-size": at.fontSize, transform };
  const start = at.anchor === "start";
  w.label(
    start ? { ...label2, left: true } : label2,
    start ? label2.width / 2 : 0,
    (at.baseline === "hanging" ? label2.height / 2 : 0) - lift,
    attrs
  );
}
function drawQuadrants(scene) {
  const { w, layout, paint } = scene;
  w.open("g", { class: "quadrants" });
  for (const q of layout.quadrants) {
    const p = paint.quadrants[q.quadrant - 1];
    w.open("g", { class: "quadrant", "data-id": `quadrant-${q.quadrant}`, "data-ast": q.ast });
    w.leaf("rect", { x: q.x, y: q.y, width: q.width, height: q.height, fill: p.fill });
    drawText(scene, q.text, p.text);
    w.close();
  }
  w.close();
}
function drawBorders({ w, layout, paint }) {
  w.open("g", { class: "border" });
  for (const b of layout.borders)
    w.leaf("line", {
      x1: b.x1,
      y1: b.y1,
      x2: b.x2,
      y2: b.y2,
      stroke: b.kind === "external" ? paint.externalBorder : paint.internalBorder,
      "stroke-width": b.strokeWidth
    });
  w.close();
}
function drawPoints(scene) {
  const { w, layout, model, paint } = scene;
  const names = new Map(model.points.map((p) => [p.ast, p.label.text]));
  w.open("g", { class: "data-points" });
  for (let i = layout.points.length - 1; i >= 0; i--) {
    const p = layout.points[i];
    const pp = paint.points[i];
    w.open("g", { class: "data-point", "data-id": names.get(p.ast), "data-ast": p.ast });
    w.leaf("circle", {
      cx: p.cx,
      cy: p.cy,
      r: p.radius,
      fill: pp.fill,
      stroke: pp.stroke,
      "stroke-width": p.strokeWidth
    });
    drawText(scene, p.text, paint.pointText);
    w.close();
  }
  w.close();
}
function drawAxisLabels(scene) {
  const { w, layout, paint } = scene;
  w.open("g", { class: "labels" });
  for (const l of layout.axisLabels) {
    w.open("g", { class: "label", "data-id": `${l.axis}-axis-${l.end}`, "data-ast": l.ast });
    drawText(scene, l.text, l.axis === "x" ? paint.xAxisText : paint.yAxisText);
    w.close();
  }
  w.close();
}
function drawTitle(scene) {
  const { w, layout, paint } = scene;
  const t = layout.title;
  w.open("g", { class: "title", "data-id": t ? "title" : void 0, "data-ast": t?.ast });
  if (t) drawText(scene, t, paint.title);
  w.close();
}

// diagram-quadrant/src/theme/generated/variables.ts
function table(text) {
  const rows = text.split(" ");
  const out = {};
  for (let i = 0; i < rows.length; i += 4) {
    const alias = rows[i + 1];
    const kind = rows[i + 2];
    const nested = rows[i + 3];
    out[rows[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("quadrant1Fill q1f color - quadrant2Fill q2f color - quadrant3Fill q3f color - quadrant4Fill q4f color - quadrant1TextFill q1t color - quadrant2TextFill q2t color - quadrant3TextFill q3t color - quadrant4TextFill q4t color - quadrantPointFill qpf color - quadrantPointTextFill qpt color - quadrantXAxisTextFill qxt color - quadrantYAxisTextFill qyt color - quadrantInternalBorderStrokeFill qib color - quadrantExternalBorderStrokeFill qeb color - quadrantTitleFill qtf color -");

// diagram-quadrant/src/theme/table.ts
var fills = (from) => ({
  quadrant1Fill: from,
  quadrant2Fill: `adjust(${from}, 5, 5, 5)`,
  quadrant3Fill: `adjust(${from}, 10, 10, 10)`,
  quadrant4Fill: `adjust(${from}, 15, 15, 15)`
});
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      ...fills("canvasItemBkg"),
      quadrant1TextFill: "canvasTextColor",
      quadrant2TextFill: "adjust(canvasTextColor, -5, -5, -5)",
      quadrant3TextFill: "adjust(canvasTextColor, -10, -10, -10)",
      quadrant4TextFill: "adjust(canvasTextColor, -15, -15, -15)",
      quadrantPointFill: "textColor",
      quadrantPointTextFill: "canvasTextColor",
      quadrantXAxisTextFill: "canvasTextColor",
      quadrantYAxisTextFill: "canvasTextColor",
      quadrantInternalBorderStrokeFill: "primaryBorderColor",
      quadrantExternalBorderStrokeFill: "primaryBorderColor",
      quadrantTitleFill: "canvasTextColor"
    }
  },
  families: {
    redux: {
      rules: fills("#ececfe"),
      dark: { rules: fills("primaryColor") }
    },
    indigo: { fallback: "redux" },
    neo: { fallback: "redux" }
  }
};

// diagram-quadrant/src/plugin.ts
var quadrant = {
  id: "quadrantChart",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: quadrantChartConfigDefaults,
  detector: (text) => detectQuadrant(text),
  parse: (text, ctx) => parseQuadrant(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: quadrantLabels,
  theme,
  layout: (model, ctx) => {
    const warn = (w) => ctx.warn(w);
    const section = ctx.config.quadrantChart;
    return layoutQuadrant(model, quadrantLayoutConfig(section, warn), warn);
  },
  render: (model, layout, ctx, w) => renderQuadrant(model, layout, ctx, w)
};
export {
  quadrant as default,
  quadrant
};
