// core/src/limits/index.ts
var MAX_STEPS = 15e5;
var DEFAULT_LIMITS = Object.freeze({
  maxSourceLength: 5e4,
  // v12 stopped at 500; one `A & … --> B & …` line multiplies, so a cap is still needed.
  maxEdges: 5e3,
  maxNodes: 1e4,
  maxDepth: 100,
  maxOutputLength: 4e6,
  maxLayoutWork: MAX_STEPS
});
var NAMES = Object.keys(DEFAULT_LIMITS);
var LIMIT_CODES = Object.freeze({
  maxSourceLength: "SOURCE_LIMIT",
  maxEdges: "EDGE_LIMIT",
  maxNodes: "NODE_LIMIT",
  maxDepth: "DEPTH_LIMIT",
  maxOutputLength: "OUTPUT_LIMIT",
  maxLayoutWork: "LAYOUT_LIMIT"
});
var CODES = new Set(Object.values(LIMIT_CODES));
var isLimitCode = (code) => CODES.has(code);
var LimitError = class extends RangeError {
  code = "LIMIT";
  limit;
  /** The limit's value; `undefined` for a stack overflow, which no single number caps. */
  max;
  /** The size found, when it is known (a stack overflow has none). */
  found;
  constructor(limit, max, found, message, options) {
    super(message, options);
    this.name = "LimitError";
    this.limit = limit;
    this.max = max;
    this.found = found;
  }
};
var checked = (name, value) => {
  if (typeof value !== "number" || Number.isNaN(value) || value < 0) {
    throw new TypeError(`Limit ${name} must be a non-negative number (Infinity for none).`);
  }
  return value;
};
function resolveLimits(config, overrides) {
  const out = { ...DEFAULT_LIMITS };
  if (config?.maxTextSize !== void 0) {
    out.maxSourceLength = checked("maxTextSize", config.maxTextSize);
  }
  if (config?.maxEdges !== void 0) out.maxEdges = checked("maxEdges", config.maxEdges);
  if (overrides) {
    for (const name of NAMES) {
      if (!Object.hasOwn(overrides, name)) continue;
      const value = overrides[name];
      if (value !== void 0) out[name] = checked(name, value);
    }
  }
  return Object.freeze(out);
}
function checkSource(text, limits) {
  if (text.length > limits.maxSourceLength) {
    throw new LimitError(
      "maxSourceLength",
      limits.maxSourceLength,
      text.length,
      `The diagram text is ${text.length} characters long, over the limit of ${limits.maxSourceLength}. The limit is set by the page or app that renders the diagram (maxTextSize).`
    );
  }
}
function checkOutput(svg, limits) {
  if (svg.length > limits.maxOutputLength) {
    throw new LimitError(
      "maxOutputLength",
      limits.maxOutputLength,
      svg.length,
      `The rendered SVG is ${svg.length} characters long, over the limit of ${limits.maxOutputLength}.`
    );
  }
}
var OVERFLOW = /call stack|too much recursion/i;
function asLimitError(error) {
  if (error instanceof LimitError) return error;
  if (error instanceof Error && (error instanceof RangeError || error.name === "InternalError") && OVERFLOW.test(error.message)) {
    return new LimitError(
      "maxDepth",
      void 0,
      void 0,
      "The diagram is nested too deeply to draw.",
      { cause: error }
    );
  }
  return void 0;
}
var SET_BY = "The limit is set by the page or app that renders the diagram.";
function checkLimit(diagnostics, limit, count, cap, what, range) {
  const max = cap ?? DEFAULT_LIMITS[limit];
  if (count > max && count - 1 <= max) {
    diagnostics.error(
      LIMIT_CODES[limit],
      `The diagram has more than ${max} ${what}, the limit. ${SET_BY}`,
      range
    );
  }
}
function checkDepth(diagnostics, rows2, cap) {
  const max = cap ?? DEFAULT_LIMITS.maxDepth;
  const deep = rows2.find((row) => row.depth > max);
  if (deep) {
    diagnostics.error(
      LIMIT_CODES.maxDepth,
      `The diagram is nested ${deep.depth} deep here, over the limit of ${max}. ${SET_BY}`,
      deep.range
    );
  }
}

// core/src/parser-kit/char-codes.ts
var NUL = 0;
var TAB = 9;
var LF = 10;
var CR = 13;
var SPACE = 32;
var BANG = 33;
var DQUOTE = 34;
var HASH = 35;
var PERCENT = 37;
var AMP = 38;
var APOSTROPHE = 39;
var LPAREN = 40;
var RPAREN = 41;
var STAR = 42;
var PLUS = 43;
var COMMA = 44;
var DASH = 45;
var DOT = 46;
var SLASH = 47;
var DIGIT_0 = 48;
var DIGIT_9 = 57;
var COLON = 58;
var SEMI = 59;
var LT = 60;
var EQUALS = 61;
var GT = 62;
var QUESTION = 63;
var AT = 64;
var LBRACKET = 91;
var BACKSLASH = 92;
var RBRACKET = 93;
var CARET = 94;
var UNDERSCORE = 95;
var BACKTICK = 96;
var LOWER_A = 97;
var LOWER_C = 99;
var LOWER_D = 100;
var LOWER_E = 101;
var LOWER_G = 103;
var LOWER_H = 104;
var LOWER_O = 111;
var LOWER_S = 115;
var LOWER_V = 118;
var LOWER_X = 120;
var LBRACE = 123;
var PIPE = 124;
var RBRACE = 125;
var TILDE = 126;
var ASCII_MAX = 127;
var NEL = 133;
var C1_LAST = 159;
var LATIN1_MAX = 255;
var HIGH_SURROGATE_FIRST = 55296;
var HIGH_SURROGATE_LAST = 56319;
var LOW_SURROGATE_FIRST = 56320;
var LOW_SURROGATE_LAST = 57343;
var BOM = 65279;
var REVERSED_BOM = 65534;
var BMP_LAST = 65535;

// core/src/parser-kit/scanner.ts
function scanWhile(src, at, pred) {
  let i = at;
  while (i < src.length && pred(src.charCodeAt(i))) i++;
  return i;
}
function lineEnd(src, at) {
  let i = at;
  while (i < src.length) {
    const c = src.charCodeAt(i);
    if (c === LF || c === CR) break;
    i++;
  }
  return i;
}
function newlineAt(src, at) {
  const c = src.charCodeAt(at);
  if (c === LF) return 1;
  if (c !== CR) return 0;
  return src.charCodeAt(at + 1) === LF ? 2 : 1;
}

// core/src/parser-kit/word-space.ts
function isSpace(c) {
  if (c < 128) return c === 32 || c >= 9 && c <= 13;
  return c === 160 || c === 5760 || c >= 8192 && c <= 8202 || c === 8232 || c === 8233 || c === 8239 || c === 8287 || c === 12288 || c === 65279;
}
function isDigit(c) {
  return c >= 48 && c <= 57;
}
function isLetter(c) {
  return c >= 65 && c <= 90 || c >= 97 && c <= 122;
}
function isWord(c) {
  return isLetter(c) || isDigit(c) || c === 95;
}
function isBlank(c) {
  return c === 32 || c === 9;
}

// core/src/parser-kit/diagnostics.ts
var Diagnostics = class {
  list = [];
  add(severity, code, message, range, extra) {
    const d = { severity, code, message, range, ...extra };
    this.list.push(d);
    return d;
  }
  error(code, message, range, extra) {
    return this.add("error", code, message, range, extra);
  }
  warning(code, message, range, extra) {
    return this.add("warning", code, message, range, extra);
  }
  /**
   * Error `Expected <names>, got <found>.` with `expected` set to `names`; with a `hint`, the
   * message ends `, got <found>; <hint>.`.
   */
  unexpected(code, range, names, found, extra, hint2) {
    const why2 = hint2 ? `; ${hint2}` : "";
    return this.error(code, `Expected ${formatExpected(names)}, got ${found}${why2}.`, range, {
      ...extra,
      expected: names
    });
  }
  get hasErrors() {
    return this.list.some((d) => d.severity === "error");
  }
};
function formatExpected(names) {
  if (names.length < 2) return names[0] ?? "something else";
  return `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
}
function formatList(names) {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
function clampEofRange(src, range) {
  if (range.start !== src.length || range.end !== src.length) return range;
  let i = src.length - 1;
  while (i >= 0 && isSpace(src.charCodeAt(i))) i--;
  if (i < 0) return range.start === 0 ? range : { start: 0, end: 0 };
  const end = lineEnd(src, i + 1);
  return end === src.length ? range : { start: end, end };
}
function clampRelated(src, related) {
  if (!related) return void 0;
  let next;
  for (let i = 0; i < related.length; i++) {
    const r = related[i];
    const clamped = clampEofRange(src, r.range);
    if (clamped !== r.range) {
      next ??= related.slice(0, i);
      next.push({ ...r, range: clamped });
    } else if (next) {
      next.push(r);
    }
  }
  return next;
}
function clampDiagnosticEof(src, d) {
  const range = clampEofRange(src, d.range);
  const related = clampRelated(src, d.related);
  if (range === d.range && related === void 0) return d;
  return related === void 0 ? { ...d, range } : { ...d, range, related };
}

// core/src/parser-kit/positions.ts
var LineIndex = class {
  constructor(src) {
    this.src = src;
    for (let i = 0; i < src.length; i++) {
      const c = src.charCodeAt(i);
      if (c === CR && src.charCodeAt(i + 1) === LF) i++;
      if (c === LF || c === CR) this.starts.push(i + 1);
    }
  }
  starts = [0];
  get lineCount() {
    return this.starts.length;
  }
  /** Line and column of `offset` (clamped to the source). */
  position(offset) {
    const at = Math.max(0, Math.min(offset, this.src.length));
    let lo = 0;
    let hi = this.starts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if ((this.starts[mid] ?? 0) <= at) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo, column: at - (this.starts[lo] ?? 0) };
  }
  /** Offset of `line`/`column`. A column past the line's end clamps to it (before the break). */
  offset(line, column) {
    if (line >= this.starts.length) return this.src.length;
    const start = this.starts[Math.max(0, line)] ?? 0;
    let end = this.starts[line + 1] ?? this.src.length;
    if (line + 1 < this.starts.length) {
      end -= this.src.charCodeAt(end - 2) === CR && this.src.charCodeAt(end - 1) === LF ? 2 : 1;
    }
    return Math.min(start + Math.max(0, column), end);
  }
};

// core/src/parser-kit/format.ts
function snippet(src, lines, range, gutter) {
  const { line, column } = lines.position(range.start);
  const start = lines.offset(line, 0);
  const text = src.slice(start, lines.offset(line, Number.MAX_SAFE_INTEGER)).replace(/\t/g, " ");
  const width = Math.max(1, Math.min(range.end, start + text.length) - range.start);
  const no = String(line + 1).padStart(gutter);
  return [`${no} | ${text}`, `${" ".repeat(gutter)} | ${" ".repeat(column)}${"^".repeat(width)}`];
}
var SEVERITY_LABEL = {
  error: "Error",
  warning: "Warning",
  info: "Note"
};
function formatDiagnostic(src, d, lines = new LineIndex(src)) {
  const clamped = clampDiagnosticEof(src, d);
  const at = lines.position(clamped.range.start);
  const related = clamped.related ?? [];
  const gutter = String(
    Math.max(at.line, ...related.map((r) => lines.position(r.range.start).line)) + 1
  ).length;
  const kind = SEVERITY_LABEL[clamped.severity];
  const out = [`${kind} at line ${at.line + 1}, column ${at.column + 1}: ${clamped.message}`];
  out.push(...snippet(src, lines, clamped.range, gutter));
  if (clamped.expected?.length) out.push(`Expected: ${clamped.expected.join(", ")}`);
  for (const r of related) {
    const p = lines.position(r.range.start);
    out.push(`Note at line ${p.line + 1}, column ${p.column + 1}: ${r.message}`);
    out.push(...snippet(src, lines, r.range, gutter));
  }
  return out.join("\n");
}

// core/src/pipeline/errors.ts
var LIMIT_BY_CODE = new Map(
  Object.entries(LIMIT_CODES).map(([name, code]) => [code, name])
);
function firstLine(text) {
  const end = text.search(/[\r\n]/);
  return end === -1 ? text : text.slice(0, end);
}
function resolvePosition(source, rawOffset, length) {
  if (source === void 0) return { offset: rawOffset, line: 1, column: 1 };
  const offset = length === 0 && rawOffset === source.length ? clampEofRange(source, { start: rawOffset, end: rawOffset }).start : rawOffset;
  const at = new LineIndex(source).position(offset);
  return { offset, line: at.line + 1, column: at.column + 1 };
}
function resolveDiagnostics(source, diagnostics) {
  if (!diagnostics) return [];
  if (source === void 0) return diagnostics;
  return diagnostics.map((d) => clampDiagnosticEof(source, d));
}
function resolveLimit(init, diagnostics) {
  if (init.limit !== void 0) return init.limit;
  if (init.cause instanceof LimitError) return init.cause.limit;
  return diagnostics.map((d) => LIMIT_BY_CODE.get(d.code)).find((n) => n !== void 0);
}
var MermaidError = class extends Error {
  code;
  /**
   * Single-line summary of the error (`D947`): `diagnostics[0].message` when `diagnostics` is
   * non-empty, otherwise the first line of `message` (before any `\r` or `\n`).
   */
  shortMessage;
  /** 1-based, in the original source (front matter included). */
  line;
  /** 1-based. */
  column;
  offset;
  length;
  expected;
  /** Every diagnostic; the first is the primary one (`diagnostics[0].message`). */
  diagnostics;
  /** For `code: 'LIMIT'`: which limit was breached (`maxEdges`, `maxSourceLength`, …). */
  limit;
  constructor(code, message, init = {}) {
    super(message, init.cause === void 0 ? void 0 : { cause: init.cause });
    this.name = "MermaidError";
    this.code = code;
    this.length = init.length ?? 0;
    const pos = resolvePosition(init.source, init.offset ?? 0, this.length);
    this.offset = pos.offset;
    this.line = pos.line;
    this.column = pos.column;
    if (init.expected) this.expected = init.expected;
    this.diagnostics = resolveDiagnostics(init.source, init.diagnostics);
    this.shortMessage = this.diagnostics[0]?.message ?? firstLine(message);
    if (code === "LIMIT") {
      const limit = resolveLimit(init, this.diagnostics);
      if (limit !== void 0) this.limit = limit;
    }
  }
};
var NotLoadedError = class extends MermaidError {
  missing;
  constructor(missing) {
    super(
      "NOT_LOADED",
      `Not loaded: ${missing.map((r) => `${r.kind} "${r.name}"`).join(", ")}. Call prepare() or preload() first, or use render().`
    );
    this.name = "NotLoadedError";
    this.missing = missing;
  }
};
var UnsupportedFormatError = class extends MermaidError {
  diagramType;
  format;
  constructor(diagramType, format) {
    super("UNSUPPORTED_FORMAT", `Diagram type "${diagramType}" cannot be rendered as ${format}.`);
    this.name = "UnsupportedFormatError";
    this.diagramType = diagramType;
    this.format = format;
  }
};
function errorClass(code) {
  if (isLimitCode(code)) return "LIMIT";
  return SEMANTIC.has(code) ? "SEMANTIC" : "SYNTAX";
}
var SEMANTIC = /* @__PURE__ */ new Set([
  "UNKNOWN_SHAPE",
  "SHAPE_DATA",
  "LINK_STYLE_INDEX",
  "UNKNOWN_DIRECTION",
  "EMBED_DUPLICATE_ID"
]);
function errorFromDiagnostics(source, diagnostics) {
  const all = diagnostics.filter((d) => d.severity === "error");
  const limit = all.find((d) => isLimitCode(d.code));
  const errors = (limit ? [limit, ...all.filter((d) => d !== limit)] : all).map(
    (d) => clampDiagnosticEof(source, d)
  );
  const first = errors[0];
  if (!first) return void 0;
  const lines = new LineIndex(source);
  let message = formatDiagnostic(source, first, lines);
  if (errors.length > 1) {
    message += `
(${errors.length - 1} more error${errors.length > 2 ? "s" : ""})`;
  }
  const code = errorClass(first.code);
  return new MermaidError(code, message, {
    source,
    offset: first.range.start,
    length: first.range.end - first.range.start,
    expected: first.expected,
    diagnostics: errors
  });
}

// core/src/svg/escape.ts
var INVALID_XML = "\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f\\ud800-\\udfff\\ufffe\\uffff";
var RE_INVALID_XML = new RegExp(`[${INVALID_XML}]`, "u");
var RE_NEEDS_ESC = new RegExp(`[&<>"${INVALID_XML}]`, "u");
var RE_NEEDS_ESC_ATTR = new RegExp(`[&<>"\\t\\n\\r${INVALID_XML}]`, "u");
var RE_ESC = new RegExp(`[&<>"]|[${INVALID_XML}]+`, "gu");
var RE_ESC_ATTR = new RegExp(`[&<>"\\t\\n\\r]|[${INVALID_XML}]+`, "gu");
var ESC = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "	": "&#9;",
  "\n": "&#10;",
  "\r": "&#13;"
};
function escapeFast(text, re) {
  let out = "";
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c > GT && c < ASCII_MAX) continue;
    if (c < SPACE || c >= ASCII_MAX) return text.replace(re, (m) => ESC[m] ?? "");
    const e = ESC[text[i]];
    if (e !== void 0) {
      out += text.slice(from, i) + e;
      from = i + 1;
    }
  }
  return out + text.slice(from);
}
var esc = (text) => RE_NEEDS_ESC.test(text) ? escapeFast(text, RE_ESC) : text;
var escAttr = (value) => RE_NEEDS_ESC_ATTR.test(value) ? escapeFast(value, RE_ESC_ATTR) : value;
var FRACTION = [];
for (let i = 0; i < 100; i++) {
  FRACTION.push(i === 0 ? "" : "." + String(i).padStart(2, "0").replace(/0$/, ""));
}
function num(value) {
  if ((value | 0) === value) return String(value);
  if (!Number.isFinite(value)) throw new RangeError(`Cannot write the number ${value} into SVG`);
  const n = Math.round(value * 100);
  if (n === 0) return "0";
  const m = n < 0 ? -n : n;
  if (m < 1e11) {
    const q = Math.floor(m / 100);
    return (n < 0 ? "-" : "") + q + FRACTION[m - q * 100];
  }
  return String(n / 100);
}

// core/src/svg/allowlist.ts
var words = (s) => s.split(" ");
var ALLOWED_TAGS = new Set(
  words(
    "svg g path rect circle ellipse polygon polyline line text tspan a title desc image animate animateMotion defs linearGradient stop"
  )
);
var ALLOWED_ATTRS = new Set(
  words(
    "xmlns viewBox width height preserveAspectRatio class id role aria-roledescription aria-labelledby aria-describedby aria-label aria-hidden data-id data-ast data-mermaid-version data-p data-color-id data-venn-sets data-step style transform pointer-events cursor x y x1 y1 x2 y2 cx cy r rx ry dx dy d points fill fill-opacity fill-rule clip-rule stroke stroke-width stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity opacity filter color font-family font-size font-weight font-style text-anchor dominant-baseline text-decoration letter-spacing xml:space href target rel attributeName from to values keyTimes keyPoints calcMode path dur repeatCount offset stop-color stop-opacity gradientUnits"
  )
);
var GRADIENT_TAGS = /* @__PURE__ */ new Set([
  "defs",
  "linearGradient",
  "stop"
]);
var GRADIENT_ATTRS = /* @__PURE__ */ new Map([
  ["gradientUnits", "linearGradient"],
  ["offset", "stop"],
  ["stop-color", "stop"],
  ["stop-opacity", "stop"]
]);
var GRADIENT_FIXED = {
  gradientUnits: "objectBoundingBox",
  x1: "0",
  y1: "0",
  x2: "1",
  y2: "0"
};
var RE_GRADIENT_ID = /^[A-Za-z_][\w-]{0,63}-gradient$/;
var RE_USER_GRADIENT_ID = /^([A-Za-z_][\w-]{0,63})-g-[0-9a-z]{1,7}$/;
var TEXT_HOLDERS = new Set(words("text tspan title desc"));
var NUMERIC_ATTRS = new Set(
  words("x y x1 y1 x2 y2 cx cy r dx dy stroke-miterlimit from to dur")
);
var HREF_TAGS = /* @__PURE__ */ new Set(["a", "image"]);
var TARGET_KEYWORDS = ["_self", "_blank", "_parent", "_top"];
var LINK_TARGETS = new Set(TARGET_KEYWORDS);
var BLANK_REL = "noopener noreferrer";
var SVG_NS = "http://www.w3.org/2000/svg";
var WRITABLE_TAGS = new Set(
  [...ALLOWED_TAGS].filter((t) => !GRADIENT_TAGS.has(t))
);
var PAINT_KEYWORDS = ["none", "currentColor", "transparent"];
var RULE_KEYWORDS = ["nonzero", "evenodd"];
var KEYWORDS = {
  preserveAspectRatio: ["none", "xMidYMid meet", "xMinYMin meet"],
  role: ["img", "graphics-document", "math", "presentation"],
  "aria-hidden": ["true", "false"],
  "pointer-events": ["none", "all", "visiblePainted"],
  cursor: ["pointer"],
  fill: PAINT_KEYWORDS,
  stroke: PAINT_KEYWORDS,
  color: PAINT_KEYWORDS,
  "fill-rule": RULE_KEYWORDS,
  "clip-rule": RULE_KEYWORDS,
  "stroke-dasharray": ["none"],
  "stroke-linecap": ["butt", "round", "square"],
  "stroke-linejoin": ["miter", "round", "bevel"],
  "font-weight": ["normal", "bold"],
  "font-style": ["normal", "italic"],
  "text-anchor": ["start", "middle", "end"],
  "dominant-baseline": ["auto", "middle", "central", "hanging", "alphabetic", "text-before-edge"],
  "text-decoration": ["underline", "line-through", "underline line-through", "none"],
  "xml:space": ["preserve"],
  target: TARGET_KEYWORDS,
  rel: [BLANK_REL],
  attributeName: ["stroke-dashoffset", "opacity"],
  calcMode: ["linear", "discrete"],
  repeatCount: ["indefinite"]
};
var PLAIN_ATTRS = new Map(
  [...ALLOWED_ATTRS].filter((n) => !GRADIENT_ATTRS.has(n) && n !== "href" && n !== "xmlns").map((n) => {
    const keywords = new Set(KEYWORDS[n]);
    for (const k of keywords) if (escAttr(k) !== k) throw new Error(`${k} needs escaping`);
    return [n, keywords];
  })
);
function isAllowedTag(tag) {
  return ALLOWED_TAGS.has(tag) && !GRADIENT_TAGS.has(tag);
}
function isAllowedAttr(name) {
  return ALLOWED_ATTRS.has(name) && !GRADIENT_ATTRS.has(name);
}

// core/src/svg/encode.ts
function recordOf(names) {
  const r = /* @__PURE__ */ Object.create(null);
  for (const n of names) r[n] = true;
  return r;
}
var WRITABLE = recordOf(WRITABLE_TAGS);
function checkTag(tag) {
  if (typeof tag !== "string" || !WRITABLE[tag])
    throw new TypeError(`<${tag}> is not an allowed SVG element`);
}
function checkName(tag, name) {
  if (GRADIENT_ATTRS.has(name)) throw new TypeError(`${name} is not allowed on <${tag}>`);
  if (!isAllowedAttr(name)) throw new TypeError(`${name} is not an allowed SVG attribute`);
  if (name === "href" && !HREF_TAGS.has(tag))
    throw new TypeError(`href is not allowed on <${tag}>`);
  if (name === "xmlns" && tag !== "svg") throw new TypeError(`xmlns is only allowed on <svg>`);
}
function formatValue(tag, name, value) {
  if (value === void 0) return void 0;
  if (!PLAIN_ATTRS.has(name)) checkName(tag, name);
  return formatChecked(name, value);
}
function formatFixed(value, digits) {
  if (!Number.isFinite(value)) throw new RangeError(`Cannot write the number ${value} into SVG`);
  if (value === 0) return "0";
  const raw = value.toFixed(digits);
  if (raw.includes("e")) return raw;
  let end = raw.length;
  while (end > 0 && raw[end - 1] === "0") end--;
  if (end > 0 && raw[end - 1] === ".") end--;
  const s = raw.slice(0, end);
  return s === "-0" || s === "" ? "0" : s;
}
function formatKeyList(numbers) {
  const short = numbers.map((n) => formatFixed(n, 6));
  for (let i = 0; i < numbers.length; i++) {
    const n = numbers[i];
    const s = short[i];
    const boundaryCollapsed = n !== 0 && s === "0" || n !== 1 && s === "1";
    const pairCollapsed = i > 0 && n !== numbers[i - 1] && s === short[i - 1];
    if (boundaryCollapsed || pairCollapsed) {
      return numbers.map((v) => formatFixed(v, 16)).join(";");
    }
  }
  return short.join(";");
}
function formatDuration(value) {
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError(`Cannot write duration ${value} into SVG`);
  if (value >= 1e21) return String(value);
  const short = formatFixed(value, 6);
  return short === "0" ? formatFixed(value, 16) : short;
}
function formatChecked(name, value) {
  if (typeof value === "number") return name === "dur" ? formatDuration(value) : num(value);
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const list = value;
    for (const v of list) if (typeof v !== "number") throw new TypeError(`${name} takes numbers`);
    const numbers = list;
    if (name === "viewBox") return numbers.map(num).join(" ");
    if (name === "values" || name === "keyTimes" || name === "keyPoints")
      return formatKeyList(numbers);
    if (name === "points") {
      let out = "";
      for (let i = 0; i + 1 < numbers.length; i += 2) {
        out += (i === 0 ? "" : " ") + num(numbers[i]) + "," + num(numbers[i + 1]);
      }
      return out;
    }
  }
  throw new TypeError(`Unsupported value for ${name}`);
}

// core/src/svg/path.ts
var BUILT = ["", "", "", ""];
var nextBuilt = 0;
function built(value) {
  return BUILT[nextBuilt = nextBuilt + 1 & 3] = value;
}
function isBuilt(value) {
  return BUILT[nextBuilt] === value || BUILT.includes(value);
}
var Builder = class {
  // A private field: only this class's methods can append to it, and only from numbers.
  #d = "";
  moveTo(x, y) {
    this.#d += "M" + num(x) + "," + num(y);
    return this;
  }
  lineTo(x, y) {
    this.#d += "L" + num(x) + "," + num(y);
    return this;
  }
  curveTo(x1, y1, x2, y2, x, y) {
    this.#d += "C" + num(x1) + "," + num(y1) + " " + num(x2) + "," + num(y2) + " " + num(x) + "," + num(y);
    return this;
  }
  quadTo(x1, y1, x, y) {
    this.#d += "Q" + num(x1) + "," + num(y1) + " " + num(x) + "," + num(y);
    return this;
  }
  arcTo(rx, ry, rotation, large, sweep, x, y) {
    this.#d += "A" + num(rx) + "," + num(ry) + " " + num(rotation) + " " + (large ? "1" : "0") + "," + (sweep ? "1" : "0") + " " + num(x) + "," + num(y);
    return this;
  }
  close() {
    this.#d += "Z";
    return this;
  }
  done() {
    return built(this.#d);
  }
};
function pathBuilder() {
  return new Builder();
}
function translate(x, y) {
  return built(`translate(${num(x)},${num(y)})`);
}
function rotate(angle, cx, cy) {
  return built(
    cx === void 0 || cy === void 0 ? `rotate(${num(angle)})` : `rotate(${num(angle)},${num(cx)},${num(cy)})`
  );
}
function scale(sx, sy = sx) {
  return built(`scale(${num(sx)},${num(sy)})`);
}
function transforms(...parts) {
  return parts.join(" ");
}

// core/src/theme/named.ts
var NAMED = "alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 snowfffafa springgreen00ff7f tand2b48c teal008080 thistled8bfd8 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32";

// core/src/theme/color.ts
var RE_HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var RE_FUNC = /^(rgba?|hsla?)\(([^()]{1,100})\)$/i;
var RE_NUM = /^([+-]?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10}))(%|deg)?$/i;
var named;
function namedHex(name) {
  if (!named) {
    named = /* @__PURE__ */ new Map();
    for (const entry of NAMED.split(" ")) named.set(entry.slice(0, -6), entry.slice(-6));
  }
  return named.get(name.replace(/grey/g, "gray"));
}
function hex(digits) {
  const d = digits.length < 6 ? digits.replace(/./g, "$&$&") : digits;
  const at = (i) => parseInt(d.slice(2 * i, 2 * i + 2), 16);
  return [at(0), at(1), at(2), d.length === 8 ? at(3) / 255 : 1];
}
function part(raw, full, angle = false) {
  const m = RE_NUM.exec((raw ?? "").trim());
  if (!m) return NaN;
  const n = Number(m[1]);
  if (m[2] === "%") return angle ? NaN : n / 100 * full;
  if (m[2] && !angle) return NaN;
  return n;
}
var clamp = (n, max) => Math.min(Math.max(n, 0), max);
function hslChannels(hue, s, l) {
  const k = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((o) => {
    const t = (o + hue) % 12;
    return (l - k * Math.max(-1, Math.min(t - 3, 9 - t, 1))) * 255;
  });
}
function parseColor(value) {
  const v = value.trim().toLowerCase();
  const h = RE_HEX.exec(v);
  if (h) return hex(h[1]);
  if (v === "transparent") return [0, 0, 0, 0];
  const n = namedHex(v);
  if (n) return hex(n);
  const f = RE_FUNC.exec(v);
  if (!f) return void 0;
  const body = f[2];
  const [main, alpha, extra] = body.includes(",") ? [body] : body.split("/");
  if (extra !== void 0 || main === void 0) return void 0;
  const list = main.trim().split(body.includes(",") ? "," : /\s+/);
  if (alpha !== void 0) list.push(alpha);
  if (list.length < 3 || list.length > 4) return void 0;
  const a = list[3] === void 0 ? 1 : clamp(part(list[3], 1), 1);
  let rgb;
  if (f[1].startsWith("rgb")) {
    rgb = list.slice(0, 3).map((c) => clamp(part(c, 255), 255));
  } else {
    const hue = (part(list[0], 0, true) % 360 + 360) % 360 / 30;
    const s = clamp(part(list[1], 1), 1);
    const l = clamp(part(list[2], 1), 1);
    rgb = hslChannels(hue, s, l);
  }
  const out = [rgb[0], rgb[1], rgb[2], a];
  return out.some((c) => Number.isNaN(c)) ? void 0 : out;
}
function mixColors(a, b, p) {
  const q = 1 - p;
  const alpha = a[3] * p + b[3] * q;
  if (alpha === 0) return [0, 0, 0, 0];
  const ch = (i) => (a[i] * a[3] * p + b[i] * b[3] * q) / alpha;
  return [ch(0), ch(1), ch(2), alpha];
}
var round10 = (n) => Math.round(n * 1e10) / 1e10;
function rgbToHsl(c) {
  const [r, g, b] = [c[0] / 255, c[1] / 255, c[2] / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return [h * 60, s * 100, l * 100];
}
function shiftHsl(c, dh, dl) {
  return [
    round10(dh === 0 ? c[0] : (c[0] + dh) % 360),
    round10(c[1]),
    round10(clamp(c[2] + dl, 100))
  ];
}
function hslToRgb(c, alpha) {
  const hue = (c[0] < 0 ? c[0] % 360 + 360 : c[0]) / 30;
  const [x, y, z] = hslChannels(hue, c[1] / 100, c[2] / 100);
  return [x, y, z, alpha];
}
function khromaRgb(c) {
  return [round10(c[0]), round10(c[1]), round10(c[2]), c[3]];
}
function adjustChannels(c, r, g, b) {
  return [clamp(c[0] + r, 255), clamp(c[1] + g, 255), clamp(c[2] + b, 255), c[3]];
}
function invertColor(c) {
  return [255 - c[0], 255 - c[1], 255 - c[2], c[3]];
}
var byte = (n) => Math.round(clamp(n, 255)).toString(16).padStart(2, "0");
function formatColor(c) {
  return "#" + byte(c[0]) + byte(c[1]) + byte(c[2]) + (c[3] >= 1 ? "" : byte(c[3] * 255));
}
var linear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
function luminance(c) {
  return 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
}
function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function composite(top2, bottom) {
  const a = top2[3];
  return [
    top2[0] * a + bottom[0] * (1 - a),
    top2[1] * a + bottom[1] * (1 - a),
    top2[2] * a + bottom[2] * (1 - a),
    1
  ];
}

// core/src/svg/style.ts
var RE_UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import|image-set|\/\*|[<>{};\\]/i;
var RE_HEX2 = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var RE_NAMED = /^[a-z]{3,30}$/i;
var RE_COLOR_CHARS = /^[a-z0-9_#.,%()\s+\-/]+$/i;
var RE_FUNC_NAME = /[a-z-]*$/i;
var COLOR_FUNCS = /* @__PURE__ */ new Set([
  "rgb",
  "rgba",
  "hsl",
  "hsla",
  "hwb",
  "lab",
  "lch",
  "oklab",
  "oklch",
  "color",
  "color-mix",
  "light-dark",
  "var"
]);
var RE_VAR_ARG = /^\s*--(?:mermaid-|_)[\w-]/;
var RE_LENGTH = /^-?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})(?:px|em|rem|ex|ch|pt|pc|cm|mm|in|vw|vh|%)?$/i;
var RE_NUMBER = /^(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})%?$/;
var RE_FAMILY = /^[\p{L}\p{N}\s,'"_.-]{1,200}$/u;
var RE_CUSTOM_PROP = /^--[A-Za-z0-9_-]{1,64}$/;
function declarationValue(value) {
  return value.replace(/!important/gi, "").trim();
}
function isSafeStyleValue(value) {
  return value !== "" && !RE_UNSAFE_STYLE.test(value) && !RE_INVALID_XML.test(value);
}
function fontFamilyValue(value) {
  return RE_FAMILY.test(value) ? value : void 0;
}
function checkFontFamily(value) {
  const raw = declarationValue(value);
  return isSafeStyleValue(raw) ? fontFamilyValue(raw) : void 0;
}
function checkColor(value) {
  const v = value.trim();
  if (v.length > 200 || !isSafeStyleValue(v)) return void 0;
  if (RE_HEX2.test(v) || RE_NAMED.test(v)) return v;
  if (!RE_COLOR_CHARS.test(v)) return void 0;
  let depth2 = 0;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (c === "(") {
      const name = RE_FUNC_NAME.exec(v.slice(0, i).trimEnd())[0].toLowerCase();
      if (!COLOR_FUNCS.has(name)) return void 0;
      if (name === "var" && !RE_VAR_ARG.test(v.slice(i + 1))) return void 0;
      if (++depth2 > 8) return void 0;
    } else if (c === ")" && --depth2 < 0) return void 0;
  }
  return depth2 === 0 ? v : void 0;
}
var COLOR_KEYWORDS = new Set(
  "none currentcolor inherit initial unset revert revert-layer accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext activeborder activecaption appworkspace background buttonhighlight buttonshadow captiontext inactiveborder inactivecaption inactivecaptiontext infobackground infotext menu menutext scrollbar threeddarkshadow threedface threedhighlight threedlightshadow threedshadow window windowframe windowtext".split(" ")
);
var RE_FUNC2 = /^[a-z-]+\s*\(.*\)$/i;
var RE_CHANNEL_FUNC = /^(?:(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|color\(\s*(?:srgb(?:-linear)?|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?)\s)(.*)\)$/i;
var RE_CHANNEL = /^(?:[+-]?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})(?:%|deg|g?rad|turn)?|none)$/i;
var RE_TWO_COLOURS = /^(?:color-mix\(\s*in\s+[a-z\d-]+(?:\s+[a-z]+\s+hue)?\s*,|light-dark\()(.*)\)$/i;
function mixArg(arg, pct) {
  const words2 = splitTopLevel(arg, "space") ?? [];
  const colours = words2.filter((w) => !(pct && w.endsWith("%") && RE_NUMBER.test(w)));
  return colours.length === 1 && words2.length < 3 && checkCssColor(colours[0]) !== void 0;
}
function argsKnown(v) {
  let m = RE_CHANNEL_FUNC.exec(v);
  if (m) {
    const parts = m[1].trim().split(/\s*[,/]\s*|\s+/);
    return parts.length > 2 && parts.length < 5 && parts.every((p) => RE_CHANNEL.test(p));
  }
  m = RE_TWO_COLOURS.exec(v);
  const args = m && splitTopLevel(m[1], "comma");
  if (args) return args.length === 2 && args.every((a) => mixArg(a, /^c/i.test(v)));
  return /^var\(/i.test(v);
}
function checkCssColor(value) {
  const v = checkColor(value);
  if (v === void 0) return void 0;
  const known = COLOR_KEYWORDS.has(v.toLowerCase()) || parseColor(v) !== void 0 || RE_FUNC2.test(v) && argsKnown(v);
  return known ? v : void 0;
}
var RE_SHADOW_LENGTH = /^(-?)(\d{1,6}(?:\.\d{1,6})?|\.\d{1,6})(px|em|rem)?$/i;
var SHADOW_HEAD = "drop-shadow(";
var MAX_SHADOWS = 4;
var MAX_SHADOW_PX = 100;
var PX_PER_EM = 16;
function shadowLength(word, blur) {
  const m = RE_SHADOW_LENGTH.exec(word);
  if (!m) return false;
  if (blur && m[1] === "-") return false;
  const pixels = Number(m[2]) * (m[3] && m[3].toLowerCase() !== "px" ? PX_PER_EM : 1);
  return pixels <= MAX_SHADOW_PX;
}
function splitTopLevel(text, sep) {
  const out = [];
  let depth2 = 0;
  let part2 = "";
  const flush = () => {
    const t = part2.trim();
    if (t !== "") out.push(t);
    part2 = "";
  };
  for (const c of text) {
    if (c === "(") depth2++;
    else if (c === ")" && --depth2 < 0) return void 0;
    if (depth2 === 0 && (sep === "comma" ? c === "," : /\s/.test(c))) flush();
    else part2 += c;
  }
  if (depth2 !== 0) return void 0;
  flush();
  return out;
}
function checkShadow(fn) {
  if (!fn.toLowerCase().startsWith(SHADOW_HEAD) || !fn.endsWith(")")) return void 0;
  const args = splitTopLevel(fn.slice(SHADOW_HEAD.length, -1), "space");
  if (!args) return void 0;
  let lengths = 0;
  while (lengths < args.length && lengths < 3 && RE_SHADOW_LENGTH.test(args[lengths])) {
    if (!shadowLength(args[lengths], lengths === 2)) return void 0;
    lengths++;
  }
  if (lengths < 2 || args.length > lengths + 1) return void 0;
  const colour = args[lengths];
  if (colour !== void 0 && checkColor(colour) === void 0) return void 0;
  return "drop-shadow(" + args.join(" ") + ")";
}
function checkFilter(value) {
  const v = value.trim();
  if (v.length > 400 || !isSafeStyleValue(v)) return void 0;
  if (v.toLowerCase() === "none") return "none";
  const fns = splitTopLevel(v, "space");
  if (!fns || fns.length === 0 || fns.length > MAX_SHADOWS) return void 0;
  const out = [];
  for (const fn of fns) {
    const s = checkShadow(fn);
    if (s === void 0) return void 0;
    out.push(s);
  }
  return out.join(" ");
}
function checkLength(value) {
  const v = value.trim();
  return RE_LENGTH.test(v) ? v : void 0;
}
function px(value) {
  return num(value) + "px";
}
var BLEND = "mix-blend-mode";
var BLEND_MODES = /* @__PURE__ */ new Set(["normal", "multiply"]);
var PROPERTIES = {
  fill: ["color", "shape"],
  stroke: ["color", "shape"],
  "stroke-width": ["length", "shape"],
  rx: ["length", "shape"],
  ry: ["length", "shape"],
  "stroke-dasharray": ["dash", "shape"],
  "stroke-dashoffset": ["length", "shape"],
  "stroke-opacity": ["opacity", "shape"],
  "stroke-linecap": ["cap", "shape"],
  "stroke-linejoin": ["join", "shape"],
  "fill-opacity": ["opacity", "shape"],
  opacity: ["opacity", "both"],
  color: ["color", "text"],
  "font-size": ["size", "text"],
  "font-family": ["family", "text"],
  "font-weight": ["weight", "text"],
  "font-style": ["fontStyle", "text"],
  "text-decoration": ["decoration", "text"],
  "letter-spacing": ["spacing", "text"],
  [BLEND]: ["blend", "style"]
};
var STYLE_PROPERTIES = new Set(
  Object.keys(PROPERTIES).filter((p) => p !== BLEND)
);
var STYLE_TEXT_PROPERTIES = /* @__PURE__ */ new Set([
  ...STYLE_PROPERTIES,
  "max-width",
  "width",
  "height",
  BLEND
]);
function styleText(declarations, tail) {
  let out = "";
  for (const prop in declarations) {
    const value = declarations[prop];
    if (value === void 0) continue;
    if (!RE_CUSTOM_PROP.test(prop) && !STYLE_TEXT_PROPERTIES.has(prop)) {
      throw new TypeError(`${JSON.stringify(prop)} is not an allowed style property`);
    }
    const text = typeof value === "number" ? num(value) : value;
    if (RE_UNSAFE_STYLE.test(text) || RE_INVALID_XML.test(text) || prop === BLEND && !BLEND_MODES.has(text))
      throw new TypeError(`Unsafe style value for ${prop}`);
    out += (out === "" ? "" : ";") + prop + ":" + text;
  }
  if (tail) {
    const head = out === "" ? "" : out + ";";
    out = head + tail;
    if (tail === noted?.text) {
      attrOut = out;
      attrForm = (head === "" ? "" : escAttr(head)) + (noted.attr ??= escAttr(tail));
    }
  }
  return out;
}
var noted;
var attrOut;
var attrForm = "";
function noteRootText(n) {
  noted = n;
  return n.text;
}
function rootStyleAttr(value) {
  return value === attrOut ? attrForm : void 0;
}
var RE_SCOPE = /^[A-Za-z_][\w-]{0,63}$/;
function styleScope(id) {
  return RE_SCOPE.test(id) ? id : `p-${hash36(id)}`;
}
function hash36(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
var MEDIA_DARK = "@media (prefers-color-scheme:dark){";
var MEDIA_REDUCED = "@media (prefers-reduced-motion:reduce){";
function sheetBlock(scope, decls) {
  let body = "";
  for (const prop in decls) {
    const value = decls[prop];
    if (!RE_CUSTOM_PROP.test(prop) || typeof value !== "string" || !safeSheetValue(value))
      throw new TypeError(`${JSON.stringify(prop)} cannot go in a theme style sheet`);
    body += (body === "" ? "" : ";") + prop + ":" + value;
  }
  return `svg[data-p=${scope}]{${body}}`;
}
function safeSheetValue(value) {
  return value.trim() !== "" && !RE_UNSAFE_STYLE.test(value) && !RE_INVALID_XML.test(value) && !/["'&]/.test(value);
}
function reducedMotionStyle(scope) {
  if (!RE_SCOPE.test(scope)) throw new TypeError(`${JSON.stringify(scope)} is not a style scope`);
  return `${MEDIA_REDUCED}svg[data-p=${scope}] .edge-step-dot[data-p=${scope}],svg[data-p=${scope}] .edge-step-highlight[data-p=${scope}]{display:none}}`;
}
function themeStyleSheet(scope, light, dark, reducedMotion = false) {
  if (!RE_SCOPE.test(scope)) throw new TypeError(`${JSON.stringify(scope)} is not a style scope`);
  return sheetBlock(scope, light) + MEDIA_DARK + sheetBlock(scope, dark) + "}" + (reducedMotion ? reducedMotionStyle(scope) : "");
}
var RE_BLOCK_HEAD = /^svg\[data-p=[A-Za-z_][\w-]{0,63}\]\{/;
var RE_REDUCED_MOTION = /^@media \(prefers-reduced-motion:reduce\)\{svg\[data-p=([A-Za-z_][\w-]{0,63})\] \.edge-step-dot\[data-p=\1\],svg\[data-p=\1\] \.edge-step-highlight\[data-p=\1\]\{display:none\}\}$/;
function isReducedMotionStyle(css, expectedScope) {
  const m = RE_REDUCED_MOTION.exec(css);
  return m !== null && (expectedScope === void 0 || m[1] === expectedScope);
}
function styleSheetProblem(css, allowTheme = true, expectedReducedScope) {
  if (isReducedMotionStyle(css, expectedReducedScope)) return void 0;
  if (!allowTheme) return "a style sheet that is not the reduced-motion rule";
  let rest = css;
  const block = () => {
    const head = RE_BLOCK_HEAD.exec(rest);
    if (!head) return "a style rule that is not svg[data-p=\u2026]";
    const end = rest.indexOf("}");
    if (end === -1) return "an unclosed style rule";
    const body = rest.slice(head[0].length, end);
    rest = rest.slice(end + 1);
    if (body.includes("{")) return "a nested style rule";
    if (body === "") return void 0;
    for (const decl of body.split(";")) {
      const at = decl.indexOf(":");
      if (at < 0 || !RE_CUSTOM_PROP.test(decl.slice(0, at)) || !safeSheetValue(decl.slice(at + 1)))
        return `style declaration ${JSON.stringify(decl.slice(0, 40))}`;
    }
    return void 0;
  };
  const first = block();
  if (first) return first;
  if (!rest.startsWith(MEDIA_DARK)) return "a style sheet without the dark-scheme rule";
  rest = rest.slice(MEDIA_DARK.length);
  const second = block();
  if (second) return second;
  if (!rest.startsWith("}")) return "extra style sheet content";
  const tail = rest.slice(1);
  return tail === "" || isReducedMotionStyle(tail, expectedReducedScope) ? void 0 : "extra style sheet content";
}

// core/src/svg/tree.ts
var NONE = -1;
var TEXT = "#text";
var DOC = "#document";
var RAW = "#raw";
var CompactTree = class {
  root = 0;
  // per node
  #tags = [DOC];
  #texts = [""];
  #attrStart = [0];
  #attrLen = [0];
  #parents = [NONE];
  #firstChild = [NONE];
  #lastChild = [NONE];
  #nextSibling = [NONE];
  // attribute slices
  #attrNames = [];
  #attrValues = [];
  #node(n) {
    if (!Number.isInteger(n) || n < 0 || n >= this.#tags.length)
      throw new RangeError(`No such SVG node: ${n}`);
    return n;
  }
  #link(parent, tag, text) {
    const n = this.#tags.length;
    this.#tags.push(tag);
    this.#texts.push(text);
    this.#attrStart.push(this.#attrNames.length);
    this.#attrLen.push(0);
    this.#parents.push(parent);
    this.#firstChild.push(NONE);
    this.#lastChild.push(NONE);
    this.#nextSibling.push(NONE);
    const last = this.#lastChild[parent];
    if (last === NONE) this.#firstChild[parent] = n;
    else this.#nextSibling[last] = n;
    this.#lastChild[parent] = n;
    return n;
  }
  /** Appends without the view's checks on `parent`; used by the writer. */
  appendElement(parent, tag, attrs) {
    checkTag(tag);
    const n = this.#link(parent, tag, "");
    if (attrs) {
      let blank = false;
      for (const name in attrs) {
        const value = formatValue(tag, name, attrs[name]);
        if (value === void 0) continue;
        if (name === "target" && value === "_blank") blank = true;
        this.#attrNames.push(name);
        this.#attrValues.push(value);
        this.#attrLen[n] = this.#attrLen[n] + 1;
      }
      if (blank && tag === "a") this.#writeAttr(n, "rel", BLANK_REL);
    }
    return n;
  }
  /** The tag of node `n` as stored, for the writer's checks. */
  tagOf(n) {
    return this.#tags[n];
  }
  /** Appends a `<style>` holding a theme style sheet; used by the writer only. */
  appendStyleSheet(parent, css) {
    const n = this.#link(parent, "style", "");
    this.#link(n, TEXT, css);
  }
  /** Appends an embedded diagram's checked root `<svg>`, written as is; used by the writer only. */
  appendRaw(parent, markup) {
    this.#link(parent, RAW, markup);
  }
  /** Appends a text node unless the text escapes to nothing. */
  appendTextNode(parent, text) {
    if (!TEXT_HOLDERS.has(this.#tags[parent])) {
      throw new TypeError(`<${this.#tags[parent]}> cannot hold text`);
    }
    if (esc(text) === "") return;
    this.#link(parent, TEXT, text);
  }
  #findAttr(n, name) {
    const start = this.#attrStart[n];
    const end = start + this.#attrLen[n];
    for (let i = start; i < end; i++) if (this.#attrNames[i] === name) return i;
    return NONE;
  }
  #writeAttr(n, name, value) {
    const at = this.#findAttr(n, name);
    if (value === void 0) {
      if (at === NONE) return;
      const end = this.#attrStart[n] + this.#attrLen[n];
      for (let i = at; i + 1 < end; i++) {
        this.#attrNames[i] = this.#attrNames[i + 1];
        this.#attrValues[i] = this.#attrValues[i + 1];
      }
      this.#attrLen[n] = this.#attrLen[n] - 1;
      return;
    }
    if (at !== NONE) {
      this.#attrValues[at] = value;
      return;
    }
    const start = this.#attrStart[n];
    const len = this.#attrLen[n];
    if (start + len !== this.#attrNames.length) {
      const names = this.#attrNames.slice(start, start + len);
      const values = this.#attrValues.slice(start, start + len);
      this.#attrStart[n] = this.#attrNames.length;
      this.#attrNames.push(...names);
      this.#attrValues.push(...values);
    }
    this.#attrNames.push(name);
    this.#attrValues.push(value);
    this.#attrLen[n] = len + 1;
  }
  #isElement(n) {
    const tag = this.#tags[n];
    return tag !== TEXT && tag !== DOC && tag !== RAW;
  }
  find(match) {
    const out = [];
    const test = typeof match === "function" ? (n) => match(n, this) : (n) => (match.tag === void 0 || this.#tags[n] === match.tag) && (match["data-id"] === void 0 || this.getAttr(n, "data-id") === match["data-id"]) && (match.class === void 0 || (this.getAttr(n, "class") ?? "").split(/\s+/).includes(match.class));
    const stack = [];
    let c = this.#firstChild[0];
    while (c !== NONE || stack.length > 0) {
      if (c === NONE) {
        c = this.#nextSibling[stack.pop()];
        continue;
      }
      if (this.#isElement(c) && test(c)) out.push(c);
      stack.push(c);
      c = this.#firstChild[c];
    }
    return out;
  }
  tag(node) {
    const n = this.#node(node);
    return this.#isElement(n) ? this.#tags[n] : void 0;
  }
  textOf(node) {
    const n = this.#node(node);
    return this.#tags[n] === TEXT ? this.#texts[n] : void 0;
  }
  getAttr(node, name) {
    const n = this.#node(node);
    const at = this.#findAttr(n, name);
    return at === NONE ? void 0 : this.#attrValues[at];
  }
  setAttr(node, name, value) {
    const n = this.#node(node);
    if (!this.#isElement(n)) throw new TypeError("Only elements have attributes");
    const tag = this.#tags[n];
    let text = formatValue(tag, name, value);
    if (name === "rel" && text !== void 0 && this.getAttr(node, "target") === "_blank")
      text = BLANK_REL;
    this.#writeAttr(n, name, text);
    if (tag === "a" && name === "target" && text === "_blank") this.#writeAttr(n, "rel", BLANK_REL);
  }
  append(parent, tag, attrs) {
    const p = this.#node(parent);
    if (this.#tags[p] === TEXT || this.#tags[p] === RAW)
      throw new TypeError("Text nodes have no children");
    return this.appendElement(p, tag, attrs);
  }
  appendText(parent, text) {
    this.appendTextNode(this.#node(parent), text);
  }
  remove(node) {
    const n = this.#node(node);
    if (n === 0) throw new TypeError("The document node cannot be removed");
    const p = this.#parents[n];
    if (p === NONE) return;
    let prev = NONE;
    let c = this.#firstChild[p];
    while (c !== NONE && c !== n) {
      prev = c;
      c = this.#nextSibling[c];
    }
    if (c === NONE) return;
    const next = this.#nextSibling[n];
    if (prev === NONE) this.#firstChild[p] = next;
    else this.#nextSibling[prev] = next;
    if (this.#lastChild[p] === n) this.#lastChild[p] = prev;
    this.#parents[n] = NONE;
    this.#nextSibling[n] = NONE;
  }
  children(node) {
    const out = [];
    for (let c = this.#firstChild[this.#node(node)]; c !== NONE; c = this.#nextSibling[c]) {
      out.push(c);
    }
    return out;
  }
  parent(node) {
    const p = this.#parents[this.#node(node)];
    return p === NONE ? void 0 : p;
  }
  serialize() {
    let out = "";
    const stack = [];
    let c = this.#firstChild[0];
    for (; ; ) {
      if (c === NONE) {
        const done = stack.pop();
        if (done === void 0) break;
        out += "</" + this.#tags[done] + ">";
        c = this.#nextSibling[done];
        continue;
      }
      const tag = this.#tags[c];
      if (tag === TEXT || tag === RAW) {
        out += tag === RAW ? this.#texts[c] : esc(this.#texts[c]);
        c = this.#nextSibling[c];
        continue;
      }
      out += "<" + tag;
      const start = this.#attrStart[c];
      const end = start + this.#attrLen[c];
      for (let i = start; i < end; i++)
        out += " " + this.#attrNames[i] + '="' + escAttr(this.#attrValues[i]) + '"';
      const first = this.#firstChild[c];
      if (first === NONE) {
        out += "/>";
        c = this.#nextSibling[c];
      } else {
        out += ">";
        stack.push(c);
        c = first;
      }
    }
    return out;
  }
};

// core/src/svg/writer.ts
var AST = "data-ast";
var withoutAst = (attrs) => attrs?.[AST] === void 0 ? attrs : { ...attrs, [AST]: void 0 };
var NO_ATTRS = Object.freeze({});
var PLAIN = /* @__PURE__ */ Object.create(null);
var ATTR_KIND = {
  d: 1,
  transform: 1,
  style: 2,
  stroke: 3,
  fill: 3
};
for (const [n, k] of PLAIN_ATTRS)
  PLAIN[n] = {
    k: k.size ? [...k] : void 0,
    p: ` ${n}="`,
    t: ATTR_KIND[n] ?? 0
  };
var HOLDERS = recordOf(TEXT_HOLDERS);
function writeOutline(w, draw, role, tag, attrs) {
  if (!draw?.(role, tag, attrs ?? NO_ATTRS, w)) w.leaf(tag, attrs);
}
var refOf = (g) => g === void 0 ? void 0 : `url(#${g.id})`;
var FIXED = Object.entries(GRADIENT_FIXED).map(([k, v]) => ` ${k}="${v}"`).join("");
var stopsAndEnd = (from, to) => `<stop offset="0" stop-color="${escAttr(from)}"/><stop offset="1" stop-color="${escAttr(to)}"/></linearGradient>`;
var UserGradients = class {
  constructor(scope) {
    this.scope = scope;
  }
  ids = /* @__PURE__ */ new Map();
  taken = /* @__PURE__ */ new Set();
  markup = "";
  ref(g) {
    for (const c of [g.from, g.to])
      if (checkColor(c) !== c) throw new TypeError(`${JSON.stringify(c)} is not a stop colour`);
    const y = num(g.y ?? 0);
    const ends = ` x1="${num(g.x1)}" y1="${y}" x2="${num(g.x2)}" y2="${y}"`;
    const key = ends + g.from + " " + g.to;
    let id = this.ids.get(key);
    if (id === void 0) {
      let k = key;
      while (this.taken.has(id = `${this.scope}-g-${hash36(k)}`)) k += " ";
      this.ids.set(key, id);
      this.taken.add(id);
      this.markup += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse"${ends}>` + stopsAndEnd(g.from, g.to);
    }
    return `url(#${id})`;
  }
};
function withDefs(svg, g, user) {
  if (g === void 0 && !user) return svg;
  const end = svg.indexOf(">");
  if (end < 0 || svg[end - 1] === "/")
    throw new Error("SvgWriter: the gradient is referred to by an empty root");
  const defs = "<defs>" + (g ? `<linearGradient id="${escAttr(g.id)}"${FIXED}>` + stopsAndEnd(g.start, g.stop) : "") + (user?.markup ?? "") + "</defs>";
  return svg.slice(0, end + 1) + defs + svg.slice(end + 1);
}
var usersOf = (idPrefix) => new UserGradients(styleScope(idPrefix ? idPrefix() : "mermaid"));
function checkSheetParent(top2, depth2) {
  if (top2 !== "svg" || depth2 !== 1)
    throw new TypeError("A theme style sheet must be a child of the root <svg>");
}
function textDecoration(span) {
  if (span.underline) return span.strike ? "underline line-through" : "underline";
  return span.strike ? "line-through" : span.attrs?.["text-decoration"];
}
function spanAttrs(span, pos) {
  if (!span.bold && !span.italic && !span.underline && !span.strike && !span.attrs) return pos;
  return {
    ...pos,
    ...span.attrs,
    "font-weight": span.bold ? "bold" : span.attrs?.["font-weight"],
    "font-style": span.italic ? "italic" : span.attrs?.["font-style"],
    "text-decoration": textDecoration(span)
  };
}
var isBox = (span) => span.kind === "box";
function openLink(w, link, underline) {
  w.open("a", {
    href: link.href,
    target: link.target,
    "text-decoration": underline ? "underline" : void 0,
    cursor: "pointer"
  });
  if (link.title) {
    w.open("title");
    w.text(link.title);
    w.close();
  }
}
function switchLink(w, open, link) {
  if (open === link || open && link && open.href === link.href && open.target === link.target && open.title === link.title)
    return open;
  if (open) w.close();
  if (link) openLink(w, link, true);
  return link;
}
function writeChildren(w, children, flattenA, inText) {
  let nested = false;
  for (const child of children) {
    if (typeof child === "string") w.text(child);
    else if (writeFragmentInner(w, child, flattenA, inText)) nested = true;
  }
  return nested;
}
var LINK_ATTRS = /* @__PURE__ */ new Set(["href", "target", "rel", "cursor"]);
function openFlattened(w, attrs, inText) {
  let kept2;
  for (const k in attrs) {
    const v = attrs[k];
    if (v !== void 0 && !LINK_ATTRS.has(k)) (kept2 ??= {})[k] = v;
  }
  if (!kept2) return false;
  w.open(inText ? "tspan" : "g", kept2);
  return true;
}
function writeFragmentInner(w, node, flattenA, inText = false) {
  const drop = flattenA && node.tag === "a";
  const children = node.children;
  if (!children?.length) {
    if (!drop) w.leaf(node.tag, node.attrs);
    return drop;
  }
  const wrapped = drop ? openFlattened(w, node.attrs, inText) : (w.open(node.tag, node.attrs), true);
  const nested = writeChildren(w, children, flattenA, inText || TEXT_HOLDERS.has(node.tag));
  if (wrapped) w.close();
  return drop || nested;
}
function writeFragment(w, node) {
  writeFragmentInner(w, node, false);
}
function lineWidth(line) {
  let width = 0;
  for (const span of line) width += span.width ?? 0;
  return width;
}
var leftEdge = (box, cx) => box.left === true && box.width !== void 0 ? cx - box.width / 2 : void 0;
var indentAt = (box, i) => box.indents?.[i] ?? 0;
var anchorOf = (left) => left === void 0 ? "middle" : "start";
function writeLinkedTspan(w, span, pos, inAnchor, state) {
  if (inAnchor) state.nested ||= span.link !== void 0;
  else state.anchor = switchLink(w, state.anchor, span.link);
  w.open("tspan", spanAttrs(span, pos));
  w.text(span.text);
  w.close();
}
function writeInlineBox(w, x, y, span, { class: cls, fill, style, "data-id": id, cursor, transform } = NO_ATTRS, inAnchor) {
  const at = translate(x, y);
  w.open("g", {
    class: cls,
    fill,
    style,
    "data-id": id,
    cursor,
    transform: transform === void 0 ? at : transforms(transform, at)
  });
  const linked = span.link !== void 0 && !inAnchor;
  if (linked) openLink(w, span.link, false);
  const inner = writeFragmentInner(w, span.node, linked || inAnchor);
  if (linked) w.close();
  w.close();
  return inner || span.link !== void 0 && inAnchor;
}
function writeTextLine(w, line, x, y, inAnchor) {
  if (line.length === 0) {
    w.open("tspan", { x, y });
    w.text(" ");
    w.close();
    return false;
  }
  const state = { anchor: void 0, nested: false };
  for (let j = 0; j < line.length; j++) {
    writeLinkedTspan(w, line[j], j === 0 ? { x, y } : void 0, inAnchor, state);
  }
  if (state.anchor) w.close();
  return state.nested;
}
function writeBoxedLine(w, line, x0, y, state) {
  let x = x0;
  let placed = false;
  state.anchor = void 0;
  for (const span of line) {
    if (isBox(span)) {
      state.anchor = switchLink(w, state.anchor, void 0);
      if (state.open) {
        w.close();
        state.open = false;
      }
      state.nested = writeInlineBox(w, x, y - span.baseline, span, state.attrs, state.inAnchor) || state.nested;
      placed = false;
      x += span.width;
      continue;
    }
    if (!state.open) {
      w.open("text", state.textAttrs);
      state.textAttrs = { ...state.textAttrs, id: void 0, [AST]: void 0 };
      state.open = true;
    }
    writeLinkedTspan(w, span, placed ? void 0 : { x, y }, state.inAnchor, state);
    placed = true;
    x += span.width ?? 0;
  }
  if (state.anchor) w.close();
}
function writeBoxed(w, box, cx, cy, attrs, inAnchor) {
  const top2 = cy - box.height / 2;
  const left = leftEdge(box, cx);
  const baselines = box.baselines;
  const state = {
    anchor: void 0,
    nested: false,
    open: false,
    textAttrs: { ...attrs, "text-anchor": "start", "xml:space": "preserve" },
    attrs,
    inAnchor
  };
  for (let i = 0; i < box.lines.length; i++) {
    const line = box.lines[i];
    const y = top2 + (baselines ? baselines[i] : i * box.lineHeight + box.baseline);
    const x = left === void 0 ? cx - lineWidth(line) / 2 : left + indentAt(box, i);
    writeBoxedLine(w, line, x, y, state);
  }
  if (state.open) w.close();
  if (state.nested) box.onNestedLink?.();
}
var plainSingle = (only, inAnchor) => only !== void 0 && !isBox(only) && !spanAttrs(only, void 0) && (!only.link || inAnchor);
var canFastMulti = (attrs) => !attrs || !("text-anchor" in attrs) && !("xml:space" in attrs);
function isPlainLines(lines) {
  for (const line of lines)
    if (line.length > 0 && (line.length !== 1 || !plainSingle(line[0], false))) return false;
  return true;
}
function writeLabel(w, box, cx, cy, attrs, inAnchor) {
  const lines = box.lines;
  if (lines.length === 0) return;
  const only = lines.length === 1 && lines[0].length === 1 ? lines[0][0] : void 0;
  if (plainSingle(only, inAnchor)) {
    const left2 = leftEdge(box, cx);
    if (only.link) box.onNestedLink?.();
    w.open("text", {
      ...attrs,
      x: left2 === void 0 ? cx : left2 + indentAt(box, 0),
      y: cy - box.height / 2 + box.baseline,
      "text-anchor": anchorOf(left2)
    });
    w.text(only.text);
    w.close();
    return;
  }
  if (lines.some((line) => line.some(isBox))) return writeBoxed(w, box, cx, cy, attrs, inAnchor);
  const left = leftEdge(box, cx);
  const top2 = cy - box.height / 2;
  w.open("text", { ...attrs, "text-anchor": anchorOf(left), "xml:space": "preserve" });
  let nested = false;
  for (let i = 0; i < lines.length; i++) {
    const x = left === void 0 ? cx : left + indentAt(box, i);
    const y = top2 + i * box.lineHeight + box.baseline;
    if (writeTextLine(w, lines[i], x, y, inAnchor)) nested = true;
  }
  w.close();
  if (nested) box.onNestedLink?.();
}
var Stream = class {
  constructor(gradient, draw, idPrefix, dataAst) {
    this.gradient = gradient;
    this.draw = draw;
    this.idPrefix = idPrefix;
    this.dataAst = dataAst;
    this.ref = refOf(gradient);
  }
  out = "";
  stack = [];
  pending = false;
  ref;
  referred = false;
  user;
  linearGradient(g) {
    return (this.user ??= usersOf(this.idPrefix)).ref(g);
  }
  stringAttr(known, raw) {
    const t = known ? known.t : 0;
    if (t === 1) return isBuilt(raw) ? raw : escAttr(raw);
    if (t === 2) return rootStyleAttr(raw) || escAttr(raw);
    if (t === 3 && this.ref !== void 0 && raw === this.ref) this.referred = true;
    return known?.k?.includes(raw) ? raw : escAttr(raw);
  }
  attrChunk(tag, name, raw) {
    const known = PLAIN[name];
    if (known === void 0) checkName(tag, name);
    const prefix = known?.p ?? ` ${name}="`;
    if (typeof raw === "number")
      return prefix + (name === "dur" ? formatDuration(raw) : num(raw)) + '"';
    if (typeof raw === "string") return prefix + this.stringAttr(known, raw) + '"';
    return prefix + formatChecked(name, raw) + '"';
  }
  attrs(tag, attrs) {
    if (!attrs) return "";
    let s = "";
    const blank = tag === "a" && attrs.target === "_blank";
    const dataAst = this.dataAst;
    let rel = false;
    for (const name in attrs) {
      const raw = attrs[name];
      if (raw === void 0 || !dataAst && name === AST) continue;
      if (blank && name === "rel") {
        rel = true;
        s += ` rel="${BLANK_REL}"`;
      } else s += this.attrChunk(tag, name, raw);
    }
    if (blank && !rel) s += ` rel="${BLANK_REL}"`;
    return s;
  }
  flush() {
    if (this.pending) {
      this.out += ">";
      this.pending = false;
    }
  }
  /** Writes `<tag` and its attributes, after the pending start tag's `>`. */
  begin(tag, attrs) {
    checkTag(tag);
    const a = this.attrs(tag, attrs);
    this.flush();
    this.out += "<" + tag + a;
  }
  open(tag, attrs) {
    this.begin(tag, attrs);
    this.pending = true;
    this.stack.push(tag);
  }
  close() {
    const tag = this.stack.pop();
    if (tag === void 0) throw new Error("SvgWriter.close() without a matching open()");
    if (this.pending) {
      this.out += "/>";
      this.pending = false;
    } else {
      this.out += "</" + tag + ">";
    }
  }
  leaf(tag, attrs) {
    this.begin(tag, attrs);
    this.out += "/>";
  }
  outline(role, tag, attrs) {
    writeOutline(this, this.draw, role, tag, attrs);
  }
  plainEdge(attrs) {
    this.leaf("path", attrs);
  }
  text(content) {
    const top2 = this.stack[this.stack.length - 1];
    if (top2 === void 0 || !HOLDERS[top2])
      throw new TypeError(`<${top2 ?? "document"}> cannot hold text`);
    const e = esc(content);
    if (e === "") return;
    this.flush();
    this.out += e;
  }
  writePlainMulti(lines, box, x, y, attrs) {
    const left = leftEdge(box, x);
    const a = this.attrs("text", attrs);
    const top2 = y - box.height / 2;
    let body = "";
    for (let i = 0; i < lines.length; i++) {
      const lx = num(left === void 0 ? x : left + indentAt(box, i));
      const ly = num(top2 + i * box.lineHeight + box.baseline);
      const line = lines[i];
      const text = line.length === 0 ? " " : esc(line[0].text);
      body += `<tspan x="${lx}" y="${ly}"` + (text === "" ? "/>" : `>${text}</tspan>`);
    }
    this.flush();
    this.out += `<text${a} text-anchor="${anchorOf(left)}" xml:space="preserve">${body}</text>`;
  }
  label(box, x, y, attrs) {
    const lines = box.lines;
    if (lines.length === 0) return;
    if (lines.length > 1 && canFastMulti(attrs) && isPlainLines(lines)) {
      this.writePlainMulti(lines, box, x, y, attrs);
      return;
    }
    writeLabel(this, box, x, y, attrs, this.stack.includes("a"));
  }
  path() {
    return pathBuilder();
  }
  styleSheet(css) {
    checkSheetParent(this.stack[this.stack.length - 1], this.stack.length);
    this.flush();
    this.out += "<style>" + esc(css) + "</style>";
  }
  embed(svg) {
    if (this.stack.length === 0) throw new TypeError("An embedded <svg> must be inside the root");
    this.flush();
    this.out += svg;
  }
  finish() {
    if (this.stack.length > 0)
      throw new Error(`SvgWriter.finish() with <${this.stack[this.stack.length - 1]}> still open`);
    return withDefs(this.out, this.referred ? this.gradient : void 0, this.user);
  }
};
var Tree = class {
  constructor(gradient, draw, idPrefix, dataAst) {
    this.gradient = gradient;
    this.draw = draw;
    this.idPrefix = idPrefix;
    this.dataAst = dataAst;
  }
  compact = new CompactTree();
  stack = [0];
  user;
  linearGradient(g) {
    return (this.user ??= usersOf(this.idPrefix)).ref(g);
  }
  get tree() {
    return this.compact;
  }
  get current() {
    return this.stack[this.stack.length - 1];
  }
  open(tag, attrs) {
    const own2 = this.dataAst ? attrs : withoutAst(attrs);
    this.stack.push(this.compact.appendElement(this.current, tag, own2));
  }
  close() {
    if (this.stack.length === 1) throw new Error("SvgWriter.close() without a matching open()");
    this.stack.pop();
  }
  leaf(tag, attrs) {
    this.compact.appendElement(this.current, tag, this.dataAst ? attrs : withoutAst(attrs));
  }
  plainEdge(attrs) {
    this.leaf("path", attrs);
  }
  outline(role, tag, attrs) {
    writeOutline(this, this.draw, role, tag, attrs);
  }
  text(content) {
    this.compact.appendTextNode(this.current, content);
  }
  label(box, x, y, attrs) {
    writeLabel(
      this,
      box,
      x,
      y,
      attrs,
      this.stack.some((id) => this.compact.tagOf(id) === "a")
    );
  }
  path() {
    return pathBuilder();
  }
  styleSheet(css) {
    checkSheetParent(this.compact.tagOf(this.current), this.stack.length - 1);
    this.compact.appendStyleSheet(this.current, css);
  }
  embed(svg) {
    if (this.stack.length === 1) throw new TypeError("An embedded <svg> must be inside the root");
    this.compact.appendRaw(this.current, svg);
  }
  finish() {
    if (this.stack.length > 1) throw new Error("SvgWriter.finish() with an element still open");
    const svg = this.compact.serialize();
    const ref = refOf(this.gradient);
    const t = this.compact;
    const referred = ref !== void 0 && t.find((n) => t.getAttr(n, "stroke") === ref || t.getAttr(n, "fill") === ref).length > 0;
    return withDefs(svg, referred ? this.gradient : void 0, this.user);
  }
};
function streamWriter(options) {
  return new Stream(
    options?.gradient,
    options?.outline,
    options?.idPrefix,
    options?.dataAst !== false
  );
}
function treeWriter(options) {
  return new Tree(
    options?.gradient,
    options?.outline,
    options?.idPrefix,
    options?.dataAst !== false
  );
}

// core/src/config/data-key.ts
function dataKey(value) {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return Object.is(value, -0) ? "-0" : String(value);
  if (typeof value === "boolean" || value === null || value === void 0) return String(value);
  let parts;
  let open = "{";
  if (Array.isArray(value)) {
    parts = value.map(dataKey);
    open = "[";
  } else {
    const proto = typeof value === "object" ? Object.getPrototypeOf(value) : void 0;
    if (proto !== Object.prototype && proto !== null) return void 0;
    const o = value;
    parts = Object.keys(o).map((k) => {
      const v = dataKey(o[k]);
      return v === void 0 ? v : `${JSON.stringify(k)}:${v}`;
    });
  }
  if (parts.includes(void 0)) return void 0;
  return open + parts.join(",") + (open === "[" ? "]" : "}");
}

// core/src/theme/kept.ts
var VALUED = 8;
function keptLeaf(root, path) {
  let level = root;
  const last = path.length - 1;
  for (let i = 0; i < last; i++) {
    let next = level.get(path[i]);
    if (!next) level.set(path[i], next = /* @__PURE__ */ new WeakMap());
    level = next;
  }
  let leaf = level.get(path[last]);
  if (!leaf) level.set(path[last], leaf = /* @__PURE__ */ new Map());
  return leaf;
}
function kept(leaf, key, make) {
  let value = leaf.get(key);
  const hit = value !== void 0;
  if (hit) leaf.delete(key);
  else {
    value = make();
    if (leaf.size > VALUED) leaf.delete([...leaf.keys()].find(Boolean));
  }
  leaf.set(key, value);
  return [value, hit];
}

// core/src/theme/contrast-css.ts
var dec = (n) => String(+n.toFixed(6));
function combine(as, bs) {
  const out = [];
  const push = (lo, hi, p) => {
    if (hi - lo <= 1e-12) return;
    const prev = out.at(-1);
    if (prev?.[1].every((v, k) => v === p[1][k])) prev[0] = hi;
    else out.push([hi, p[1], p[2]]);
  };
  for (let i = 0, j = 0, lo = 0; i < as.length && j < bs.length; ) {
    const x = as[i];
    const y = bs[j];
    const hi = Math.min(x[0], y[0]);
    const la = x[2];
    const lb = y[2];
    if (la === lb) {
      push(lo, hi, x);
    } else {
      const ka = la + 0.05;
      const mid = Math.sqrt(ka * (lb + 0.05)) - 0.05;
      const b1 = Math.max(lo, Math.min(hi, Math.max(ka / 4.5 - 0.05, la > lb ? mid : -1)));
      const b2 = Math.max(lo, Math.min(hi, Math.min(4.5 * ka - 0.05, la < lb ? mid : 2)));
      push(lo, b1, x);
      push(b1, b2, y);
      push(b2, hi, x);
    }
    lo = hi;
    if (x[0] <= hi) i++;
    if (y[0] <= hi) j++;
  }
  return out;
}
function emit(bg, out) {
  const n = Math.min(out.length - 1, 3);
  if (!n) return formatColor(out[0][1]);
  const steps = [0, 1, 2].map(
    (i) => i < n ? `clamp(0,((0.2126*r + 0.7152*g + 0.0722*b) - ${dec(out[i][0])})*1e9,1)` : "0"
  ).join(" ");
  const ch = (k) => {
    const div = k < 3 ? 255 : 1;
    let s = dec(out[0][1][k] / div);
    for (let i = 0; i < n; i++) {
      const d = (out[i + 1][1][k] - out[i][1][k]) / div;
      if (d) s += ` + ${dec(d)}*${"rgb"[i]}`;
    }
    return s.includes(" ") ? `calc(${s})` : s;
  };
  const alpha = out.every((p) => p[1][3] >= 1) ? "" : ` / ${ch(3)}`;
  return `color(from color(from ${bg} srgb-linear ${steps} / 1) srgb ${ch(0)} ${ch(1)} ${ch(2)}${alpha})`;
}
function contrastCss(bg, a, b, pa, pb) {
  const pieces2 = combine(pa?.bg === bg ? pa.pieces : [a], pb?.bg === bg ? pb.pieces : [b]);
  return { css: emit(bg, pieces2), plan: { bg, pieces: pieces2 } };
}

// core/src/theme/dsl.ts
var ARITY = {
  mix: 3,
  lighten: 2,
  darken: 2,
  lightenHsl: 2,
  darkenHsl: 2,
  alpha: 2,
  contrast: 3,
  invert: 1,
  adjust: 4,
  adjustHue: 2,
  ifSet: 2,
  literal: 1,
  inline: 1,
  slot: 3
};
var RE_TOKEN = /\s*(?:([A-Za-z][\w-]{0,63})|(#[0-9A-Fa-f]{3,8})|(\d{1,3}(?:\.\d{1,4})?)%|([(),])|([+-]?\d{1,3}(?:\.\d{1,4})?))/y;
function parseRule(source) {
  let at = 0;
  const fail2 = (why2) => {
    throw new SyntaxError(`Theme rule ${JSON.stringify(source)}: ${why2} at ${at}`);
  };
  const next = () => {
    RE_TOKEN.lastIndex = at;
    const m = RE_TOKEN.exec(source);
    if (!m) return void 0;
    at = RE_TOKEN.lastIndex;
    return m;
  };
  const peekSymbol = () => {
    RE_TOKEN.lastIndex = at;
    return RE_TOKEN.exec(source)?.[4];
  };
  const expr = (depth2) => {
    if (depth2 > 8) fail2("nested too deep");
    const m = next() ?? fail2("expected a value");
    if (m[3] !== void 0) return { k: "pct", value: Number(m[3]) };
    if (m[5] !== void 0) return { k: "num", value: Number(m[5]) };
    if (m[2] !== void 0) return { k: "lit", text: m[2] };
    const word = m[1] ?? fail2("expected a value");
    if (peekSymbol() !== "(") return { k: "ref", name: word };
    if (!Object.hasOwn(ARITY, word)) fail2(`unknown function ${word}`);
    const fn = word;
    next();
    const args = [];
    for (; ; ) {
      args.push(expr(depth2 + 1));
      const p = next()?.[4];
      if (p === ")") break;
      if (p !== ",") fail2("expected , or )");
    }
    const ok = args.length === ARITY[fn] || fn === "inline" && args.length === 2;
    if (!ok) fail2(`${fn} takes ${ARITY[fn]} arguments`);
    return { k: "call", fn, args };
  };
  const e = expr(0);
  if (source.slice(at).trim() !== "") fail2("unexpected text");
  return e;
}

// core/src/theme/specs/palettes.ts
var series = (entries) => entries.split(" ");
var TAILWIND_400 = /* @__PURE__ */ series(
  "#e879f9 #2dd4bf #fb923c #22d3ee #4ade80 #a78bfa #f87171 #facc15 #818cf8 #a3e635 #38bdf8 #fb7185"
);
var TAILWIND_50 = /* @__PURE__ */ series(
  "#fdf4ff #f0fdfa #fff7ed #ecfeff #f0fdf4 #f5f3ff #fef2f2 #fefce8 #eef2ff #f7fee7 #f0f9ff #fff1f2"
);
var TAILWIND_300 = /* @__PURE__ */ series(
  "#f4a8ff #46ecd5 #ffb86a #dab2ff #7bf1a8 #c4b4ff #ffa2a2 #ffdf20 #a3b3ff #bbf451 #74d4ff #ffa1ad"
);
var SERIES_TINTS = "primaryColor secondaryColor adjustHue(primaryColor,64) adjustHue(secondaryColor,64) adjustHue(primaryColor,-64) adjustHue(secondaryColor,-64) adjustHue(primaryColor,128) adjustHue(secondaryColor,128)";
var BASE_SERIES = /* @__PURE__ */ series(
  "primaryColor secondaryColor tertiaryColor darkenHsl(primaryColor,10%) darkenHsl(secondaryColor,10%) darkenHsl(tertiaryColor,10%) darkenHsl(adjustHue(primaryColor,60),10%) darkenHsl(adjustHue(primaryColor,-60),10%) adjustHue(primaryColor,120) darkenHsl(adjustHue(primaryColor,60),20%) darkenHsl(adjustHue(primaryColor,-60),20%) darkenHsl(adjustHue(primaryColor,120),10%) " + SERIES_TINTS
);
var BASE_PLOT = /* @__PURE__ */ series(
  "#FFF4DD #FFD8B1 #FFA07A #ECEFF1 #D6DBDF #C3E0A8 #FFB6A4 #FFD74D #738FA7 #FFFFF0"
);
var paletteSlots = (entry, length = 12) => Array.from({ length }, (_, i) => entry(i));
var BASE_SECONDARY = "ifSet(secondaryColor, adjustHue(primaryColor, -120))";
var INVERTED_SCALE = /* @__PURE__ */ paletteSlots((i) => `invert(cScale${i})`);
var LABEL_SCALE = /* @__PURE__ */ paletteSlots(() => "scaleLabelColor");

// core/src/theme/spec.ts
var LIGHT_RULES = {
  primaryBorderColor: "mix(primaryColor, black, 15%)",
  secondaryBorderColor: "mix(secondaryColor, black, 15%)",
  tertiaryBorderColor: "mix(tertiaryColor, black, 15%)",
  secondaryTextColor: "contrast(secondaryColor, primaryTextColor, background)",
  tertiaryTextColor: "contrast(tertiaryColor, primaryTextColor, background)",
  textColor: "primaryTextColor",
  mainBkg: "primaryColor",
  nodeBorder: "primaryBorderColor",
  nodeTextColor: "contrast(mainBkg, textColor, background)",
  clusterBkg: "tertiaryColor",
  clusterBorder: "tertiaryBorderColor",
  titleColor: "contrast(clusterBkg, textColor, background)",
  // Every edge label's fill is the background it sits on (D628).
  edgeLabelBackground: "background",
  arrowheadColor: "lineColor",
  defaultLinkColor: "lineColor",
  border1: "primaryBorderColor",
  border2: "tertiaryBorderColor",
  noteBkgColor: "#fff5ad",
  noteTextColor: "contrast(noteBkgColor, textColor, background)",
  noteBorderColor: "mix(noteBkgColor, black, 30%)",
  errorBkgColor: "#552222",
  errorTextColor: "contrast(background, #552222, #ffdddd)",
  // The neo gradient's stops, as v12 theme-base derives them (D182).
  gradientStart: "primaryBorderColor",
  gradientStop: "secondaryBorderColor",
  // Shared inputs that name no diagram (D332): the ink of a diagram's own titles and legends,
  // and of labels on the series colours; the theme's text ink unless a theme pins them.
  headingTextColor: "textColor",
  seriesTextColor: "textColor",
  // A shared input that names no diagram (D334): v12's `scaleLabelColor`, the ink `cScaleLabel`
  // and any per-slot label take; the theme's text ink unless a theme pins it.
  scaleLabelColor: "primaryTextColor",
  // Shared inputs (D332), as v12 theme-base derives the values they carry: a muted surface on
  // the secondary colour and its border (khroma darken(secondaryColor, 10): ten points of
  // lightness, about 12.5% black on a grey), links in the text ink, text on a line inverted.
  mutedBkg: "secondaryColor",
  mutedBorder: "mix(secondaryColor, black, 12.5%)",
  linkInkColor: "textColor",
  lineTextColor: "invert(lineColor)",
  // A soft border is the node border unless a theme softens it; a frame's tab takes it too. A
  // diagram that reads `frameBorder` with a fallback (`inline(frameBorder, b)`) gets b instead
  // where no theme wrote one: the rule below does not count as set.
  softBorder: "nodeBorder",
  frameBorder: "softBorder",
  // v12 theme-base's participant fill and border (sequence; usecase's role colour fallbacks).
  actorBkg: "mainBkg",
  actorBorder: "inline(softBorder)",
  // Shared inputs (D332), as v12 theme-base derives gitGraph's labels from them (D267): a badge
  // on v12's secondary colour, in its inverse unless the author sets `secondaryTextColor`, and a
  // callout on the primary colour, its text and border. The built-in themes write their own
  // badge and callout border (`gitLabelRules`).
  badgeBkg: BASE_SECONDARY,
  badgeTextColor: `ifSet(secondaryTextColor, invert(${BASE_SECONDARY}))`,
  calloutBkg: "primaryColor",
  calloutTextColor: "primaryTextColor",
  calloutBorder: "primaryBorderColor",
  // Shared inputs (D332): a table's alternating row fills, exactly v12 theme-base's khroma
  // lighten (HSL lightness) of mainBkg (D117); the fill behind a label on a link where a diagram
  // draws it on a plain surface, the edge label fill unless a theme sets it; and the body of a
  // region nested in another of its kind, v12 theme-base's tertiaryColor.
  rowBkg: "lightenHsl(mainBkg, 75%)",
  rowAltBkg: "lightenHsl(mainBkg, 5%)",
  linkLabelBkg: "edgeLabelBackground",
  nestedBkg: "tertiaryColor",
  // The opaque panel behind an embedded diagram block (ADR-15): the theme's canvas colour.
  embedBkg: "background",
  // Shared inputs (D656): the base colours as a diagram on its own canvas keeps them. A theme
  // whose v12 constructor value no override moves pins it in `values`.
  canvasBkg: "background",
  canvasLineColor: "lineColor",
  canvasTextColor: "primaryTextColor",
  canvasItemBkg: "primaryColor",
  canvasItemBkg3: "tertiaryColor",
  canvasNodeBkg: "mainBkg",
  guideLineColor: "lineColor"
};
var DARK_RULES = {
  ...LIGHT_RULES,
  primaryBorderColor: "mix(primaryColor, white, 20%)",
  secondaryBorderColor: "mix(secondaryColor, white, 20%)",
  tertiaryBorderColor: "mix(tertiaryColor, white, 20%)",
  noteBkgColor: "secondaryColor",
  noteBorderColor: "mix(noteBkgColor, white, 30%)",
  errorBkgColor: "#a44141",
  errorTextColor: "contrast(background, #dddddd, #552222)",
  // v12 theme-dark: khroma lighten(mainBkg, 5) and darken(mainBkg, 10), exactly (D117).
  rowBkg: "lightenHsl(mainBkg, 5%)",
  rowAltBkg: "darkenHsl(mainBkg, 10%)"
};

// core/src/theme/specs/base-scales.ts
var HUE_STEPS = [30, 60, 90, 120, 150, 210, 270, 300, 330];
function hueSources(lightSlot8, primary = "primaryColor", secondary = "secondaryColor", tertiary = "tertiaryColor") {
  return [
    primary,
    secondary,
    tertiary,
    ...HUE_STEPS.map(
      (h) => h === 210 && lightSlot8 ? `lightenHsl(adjustHue(${primary}, ${h}), 100%)` : `adjustHue(${primary}, ${h})`
    )
  ];
}
function darkenedScale(sources, step, inverse = (c) => `invert(${c})`) {
  return {
    cScale: sources.map((c) => `darkenHsl(${c}, ${step}%)`),
    cScaleInv: sources.map((c, i) => inverse(`darkenHsl(ifSet(cScale${i}, ${c}), ${step}%)`))
  };
}
var gitSources = (p, s, t) => [
  p,
  s,
  t,
  ...[-30, -60, -90, 60, 120].map((h) => `adjustHue(${p}, ${h})`)
];
var gitPalettes = (sources, step = "darkenHsl", label = "scaleLabelColor") => ({
  git: sources.map((c) => `${step}(${c}, 25%)`),
  gitInv: sources.map((c, i) => `invert(${step}(ifSet(git${i}, ${c}), 25%))`),
  gitBranchLabel: sources.map(() => label)
});
var baseScales;
function baseScalesFor(darkMode) {
  if (!baseScales) {
    const hues = hueSources(true);
    const git = gitSources("primaryColor", "secondaryColor", "tertiaryColor");
    baseScales = [
      { ...darkenedScale(hues, 25), cScaleLabel: LABEL_SCALE, ...gitPalettes(git) },
      {
        ...darkenedScale(hues, 75),
        cScaleLabel: LABEL_SCALE,
        ...gitPalettes(git, "lightenHsl", "black")
      }
    ];
  }
  return baseScales[darkMode ? 1 : 0];
}

// core/src/theme/vocabulary.ts
var PALETTE_VARIABLES = [
  "borderColorArray",
  "bkgColorArray",
  "cScale",
  "cScaleInv",
  "cScaleLabel",
  // Shared inputs that name no diagram (D332, D381): a theme's series colours and tints,
  // which charts and slotted diagrams read by slot (`seriesColorArray3`; the layout is
  // `series` in specs/palettes.ts; an entry a theme leaves out is `BASE_SERIES`, derived from
  // the base colours), and a ten-colour chart palette (v12's `plotColorPalette` colours; a
  // theme that leaves it out reads `BASE_PLOT`, D381, D545).
  "seriesColorArray",
  "plotColorArray",
  "git",
  "gitInv",
  "gitBranchLabel"
];
var PALETTE_SLOT = new RegExp(`^(${PALETTE_VARIABLES.join("|")})(0|[1-9]\\d?)$`);
var PALETTE_LIMIT = 12;
var GIT_PALETTE_LIMIT = 8;

// core/src/theme/palette-source.ts
var MAX_PALETTE = 64;
var RE_SLOT = /^(cScale(?:Inv|Label)?|git(?:Inv|BranchLabel)?)(0|[1-9]\d?)$/;
var NO_PALETTES = { spec: {}, user: {}, slots: /* @__PURE__ */ new Map() };
function paletteItems(raw) {
  if (Array.isArray(raw)) return raw;
  return typeof raw === "string" ? splitTopLevel(raw, "comma") : void 0;
}
function checkPalette(raw) {
  const items = paletteItems(raw);
  if (!items || items.length > MAX_PALETTE) return void 0;
  const colors = [];
  for (const item of items) {
    const color = typeof item === "string" ? checkCssColor(item) : void 0;
    if (color === void 0) return void 0;
    colors.push(color);
  }
  return colors;
}
function numberedOverrides(vars, drop) {
  const out = [];
  for (const key of Object.keys(vars)) {
    const m = RE_SLOT.exec(key);
    const raw = vars[key];
    if (!m || // The git palettes have eight slots, the others twelve (D267, D258).
    Number(m[2]) >= (m[1].startsWith("g") ? GIT_PALETTE_LIMIT : PALETTE_LIMIT) || raw === void 0 || raw === null || raw === "")
      continue;
    const c = typeof raw === "string" ? checkCssColor(raw) : void 0;
    if (c === void 0) drop(key, raw);
    else out.push([key, c]);
  }
  return out;
}
var SCALE_PALETTES = ["cScale", "cScaleInv", "cScaleLabel", "git", "gitInv", "gitBranchLabel"];
function withBaseScales(lists, darkMode) {
  if (SCALE_PALETTES.every((p) => Object.hasOwn(lists, p))) return lists;
  const inverted = (p) => lists[p] && { [`${p}Inv`]: lists[p].map((_, i) => `invert(${p}${i})`) };
  return { ...baseScalesFor(darkMode), ...inverted("cScale"), ...inverted("git"), ...lists };
}
function wholeLists(vars, tablePalettes, drop) {
  const user = {};
  for (const name of [...PALETTE_VARIABLES, ...tablePalettes]) {
    const raw = Object.hasOwn(vars, name) ? vars[name] : void 0;
    if (raw === void 0 || raw === null) continue;
    const checked2 = checkPalette(raw);
    if (!checked2) {
      drop(name, raw);
      continue;
    }
    if (checked2.length || name !== "plotColorArray" && !tablePalettes.includes(name))
      user[name] = checked2;
  }
  return user;
}
function paletteSource(spec, vars, warn, darkMode, tablePalettes = []) {
  const drop = (name, raw) => warn?.({
    code: "THEME_VARIABLE_DROPPED",
    message: `themeVariables.${name} value ${JSON.stringify(String(raw).slice(0, 60))} is not allowed and was dropped.`
  });
  const lists = withBaseScales(
    {
      plotColorArray: BASE_PLOT,
      ...spec.palettes,
      ...darkMode ? spec.darkModePalettes : void 0
    },
    darkMode
  );
  const slots = /* @__PURE__ */ new Map();
  if (!vars) return { spec: lists, user: {}, slots };
  const user = wholeLists(vars, tablePalettes, drop);
  for (const [key, c] of numberedOverrides(vars, drop)) {
    const m = RE_SLOT.exec(key);
    const p = m[1];
    if (Number(m[2]) < (user[p] ?? lists[p] ?? []).length) slots.set(key, c);
  }
  return { spec: lists, user, slots };
}

// core/src/theme/generated/variables.ts
var ROWS = "primaryColor p color secondaryColor s color tertiaryColor t color background bg color primaryTextColor pt color lineColor l color fontFamily ff font fontSize fs length primaryBorderColor pb color secondaryBorderColor sb color tertiaryBorderColor tb color secondaryTextColor st color tertiaryTextColor tt color textColor tx color mainBkg mb color nodeBorder nb color nodeTextColor nt color clusterBkg cb color clusterBorder cs color titleColor tc color edgeLabelBackground el color arrowheadColor ah color defaultLinkColor dl color border1 b1 color border2 b2 color noteBkgColor nk color noteTextColor nx color noteBorderColor no color errorBkgColor eb color errorTextColor et color strokeWidth sw length clusterStrokeWidth cw length radius r length fontWeight fw weight spacing1 g1 length spacing2 g2 length spacing3 g3 length arrowheadGap ag length arrowheadLength al length arrowheadWidth aw length circleArrowheadSize ocs length circleArrowheadGap ocg length crossArrowheadSize xs length crossArrowheadGap xg length crossArrowheadStrokeWidth xw length nodePaddingX npx padding nodePaddingY npy padding stadiumPaddingX spx padding stadiumPaddingY spy padding hexagonPaddingX hpx padding hexagonPaddingY hpy padding hexagonSlant hs length doubleCircleGap dcg length doubleCirclePadding dcp padding circlePadding cp padding circleMinDiameter cmd length subroutinePaddingX srx padding subroutinePaddingY sry padding cylinderPaddingX cyx padding cylinderPaddingY cyy padding leanPaddingX lnx padding leanPaddingY lny padding oddPaddingX odx padding oddPaddingY ody padding diamondRadius dmr length dropShadow ds filter headingTextColor hdt color seriesTextColor sxt color scaleLabelColor slc color mutedBkg mbk color mutedBorder mbd color linkInkColor lki color lineTextColor ltx color softBorder sfb color frameBorder frb color actorBkg ab color actorBorder ar color badgeBkg bgk color badgeTextColor bgt color calloutBkg clk color calloutTextColor clt color calloutBorder clb color rowBkg rbk color rowAltBkg rab color linkLabelBkg llb color nestedBkg nbk color embedBkg ebk color canvasBkg cvb color canvasLineColor cvl color canvasTextColor cvt color canvasItemBkg cvi color canvasItemBkg3 cv3 color canvasNodeBkg cvn color guideLineColor gdl color useGradient ug flag gradientStart gs color gradientStop ge color".split(" ");
var THEME_VARIABLE_TABLE = {};
for (let i = 0; i < ROWS.length; i += 3)
  THEME_VARIABLE_TABLE[ROWS[i]] = {
    alias: ROWS[i + 1],
    kind: ROWS[i + 2]
  };

// core/src/theme/theme.ts
function rgbChannels(a) {
  return a.hsl && a.rgba ? khromaRgb(a.rgba) : a.rgba;
}
function derived(source, css, rgba, hsl) {
  return {
    css,
    lit: rgba ? formatColor(rgba) : source.lit,
    rgba,
    hsl,
    authored: source.authored,
    deps: source.deps
  };
}
function asLiteral(value) {
  return { ...value, css: value.lit, deps: [], contrast: void 0 };
}
function authoredBy(a, b) {
  return typeof b.authored === "string" ? b.authored : a.authored || b.authored;
}
function contrastSource(on2, a, b, pick) {
  const candidates = authoredBy(a, b);
  return typeof candidates === "string" ? candidates : authoredBy(pick, on2);
}
var RE_SIZE = /^(\d{1,6}(?:\.\d{1,6})?)(?:px)?$/;
var RE_PERCENT = /^(\d{1,3}(?:\.\d{1,6})?)%$/;
var RE_PADDING = /^(?:(\d{1,6}(?:\.\d{1,6})?)\s*\*\s*)?padding$/;
var WEIGHTS = /* @__PURE__ */ new Set([
  "normal",
  "bold",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900"
]);
var BLACK = [0, 0, 0, 1];
var WHITE = [255, 255, 255, 1];
var AA = 4.5;
var own = (o, k) => Object.hasOwn(o, k);
function checkOpacity(v) {
  const pct = RE_PERCENT.exec(v);
  if (pct) return +pct[1] <= 100 ? String(Math.round(+pct[1] * 1e4) / 1e6) : void 0;
  return RE_SIZE.test(v) && +v <= 1 ? v : void 0;
}
function checkValue(kind, raw) {
  if (typeof raw === "boolean") return kind === "flag" ? String(raw) : void 0;
  if (typeof raw === "number")
    return kind === "length" || kind === "padding" || kind === "weight" || kind === "opacity" ? checkValue(kind, String(raw)) : void 0;
  if (typeof raw !== "string") return void 0;
  const v = raw.trim();
  switch (kind) {
    case "color":
      return checkCssColor(v);
    case "length":
      return RE_SIZE.test(v) ? v : void 0;
    case "padding":
      return RE_SIZE.test(v) || RE_PADDING.test(v) ? v : void 0;
    case "weight":
      return WEIGHTS.has(v.toLowerCase()) ? v.toLowerCase() : void 0;
    case "font":
      return checkFontFamily(v);
    case "filter":
      return checkFilter(v);
    case "flag": {
      const f = v.toLowerCase();
      return f === "true" || f === "false" ? f : void 0;
    }
    case "opacity":
      return checkOpacity(v);
  }
}
var parsed = /* @__PURE__ */ new Map();
function rule(source) {
  let e = parsed.get(source);
  if (!e) {
    e = parseRule(source);
    parsed.set(source, e);
  }
  return e;
}
var Resolver = class {
  constructor(spec, rules, writes, overrides, defs, palettes = NO_PALETTES) {
    this.spec = spec;
    this.rules = rules;
    this.writes = writes;
    this.overrides = overrides;
    this.defs = defs;
    this.palettes = palettes;
  }
  memo = /* @__PURE__ */ new Map();
  active = /* @__PURE__ */ new Set();
  slots = /* @__PURE__ */ new Map();
  /**
   * Entry `i` of a palette: the author's numbered override, else the author's list, else the
   * theme's colour or rule, else for the series v12 theme-base's derivation (`BASE_SERIES`).
   * Undefined past the end of every list.
   */
  slot(p, i) {
    const key = `${p}${i}`;
    if (this.slots.has(key)) return this.slots.get(key);
    const user = this.palettes.slots.get(key) ?? this.palettes.user[p]?.[i];
    let r;
    if (user !== void 0) r = this.literal("", user, true);
    else {
      const entry = this.palettes.spec[p]?.[i] ?? (p === "seriesColorArray" ? BASE_SERIES[i] : void 0);
      if (entry !== void 0) r = this.evaluate(rule(entry));
    }
    this.slots.set(key, r);
    return r;
  }
  /**
   * The palette a name reads: a shared one itself; a table's `palette` variable its own list, or,
   * where the author leaves it unset, the shared palette its rule names (D545). Else undefined.
   */
  paletteOf(p) {
    if (PALETTE_VARIABLES.includes(p)) return p;
    if (this.defs[p]?.kind !== "palette") return void 0;
    const reads = !this.palettes.user[p] && this.rules[p];
    return reads && PALETTE_VARIABLES.includes(reads) ? reads : p;
  }
  palette(p, rgba) {
    const source = this.paletteOf(p) ?? p;
    const n = (this.palettes.user[source] ?? this.palettes.spec[source] ?? []).length;
    return Array.from({ length: n }, (_, i) => {
      const r = this.slot(source, i);
      return rgba ? r?.rgba : checkColor(r?.lit ?? "") ?? "currentColor";
    });
  }
  /**
   * Whether the theme wrote `name`: the spec's base, tokens, values or rules, or a family entry.
   * A shared or diagram light/dark rule does not count, nor does the author's override.
   */
  isSet(name) {
    return this.source(name) !== void 0 || this.writes.rules.has(name);
  }
  /** The spec's own value or rule, ignoring overrides. */
  source(name) {
    const s = this.spec;
    if (own(s.base, name)) return s.base[name];
    if (own(s.tokens, name))
      return String(s.tokens[name]);
    if (s.values && own(s.values, name)) return s.values[name];
    const { lits } = this.writes;
    return own(lits, name) ? String(lits[name]) : void 0;
  }
  get(name) {
    return this.once(name, name, () => this.compute(name));
  }
  /**
   * `name` as the theme wrote it, for `inline()`: its value or rule, never the author's override
   * of it. The rule's own references still follow their overrides.
   */
  written(name) {
    return this.once(" " + name, name, () => this.fromSpec(name) ?? this.unset(name));
  }
  once(key, name, f) {
    const hit = this.memo.get(key);
    if (hit) return hit;
    if (this.active.has(key)) throw new Error(`Theme rule cycle through ${name}`);
    this.active.add(key);
    const r = f();
    this.active.delete(key);
    this.memo.set(key, r);
    return r;
  }
  unset(name) {
    const fallback2 = this.defs[name]?.kind === "filter" ? "none" : "currentColor";
    return { css: fallback2, lit: fallback2, rgba: void 0, deps: [] };
  }
  literal(name, text, authored = false) {
    const kind = this.defs[name]?.kind ?? "color";
    const padding = kind === "padding" && RE_PADDING.exec(text);
    let lit = text;
    let css = text;
    if (padding) {
      lit = css = `${num(Number(padding[1] ?? 1))}*padding`;
    } else if (kind === "length" || kind === "padding") {
      lit = num(Number(RE_SIZE.exec(text)?.[1] ?? 0));
      css = lit + "px";
    }
    const rgba = kind === "color" ? parseColor(text) : void 0;
    return {
      css,
      lit,
      rgba,
      authored: authored && (kind === "color" && !rgba ? text : true),
      deps: []
    };
  }
  compute(name) {
    if (this.defs[name]?.kind === "palette") {
      const source = this.paletteOf(name) ?? name;
      const lit = this.palette(name).join(",");
      return { css: lit, lit, rgba: void 0, authored: !!this.palettes.user[source], deps: [] };
    }
    const user = this.overrides.get(name);
    if (user !== void 0) {
      const r = this.literal(name, user, true);
      if (r.rgba !== void 0 || this.defs[name]?.kind !== "color") return r;
      return { ...r, rgba: this.fromSpec(name)?.rgba };
    }
    return this.fromSpec(name) ?? this.unset(name);
  }
  fromSpec(name) {
    const text = this.source(name);
    if (text !== void 0)
      return own(this.spec.base, name) && this.defs[name]?.kind === "color" && !checkColor(text) ? this.evaluate(rule(text)) : this.literal(name, text);
    if (own(this.rules, name)) return this.evaluate(rule(this.rules[name]));
    const slot = !own(this.defs, name) && PALETTE_SLOT.exec(name);
    return slot ? this.entry(slot[1], +slot[2]) : void 0;
  }
  /** A rule's read of palette entry `i`, `bkgColorArray2` or `slot()`'s (D258, D332, D474). */
  entry(p, i) {
    const r = this.slot(p, i);
    if (!r) return this.literal("", "currentColor");
    return p === "seriesColorArray" ? r : asLiteral(r);
  }
  evaluate(e) {
    switch (e.k) {
      case "pct":
        throw new SyntaxError(
          "A percentage is only an argument of mix, lighten, darken, lightenHsl, darkenHsl or alpha"
        );
      case "num":
        throw new SyntaxError("A plain number is only an argument of adjust or adjustHue");
      case "lit":
        return this.literal("", e.text);
      case "ref": {
        if (own(this.defs, e.name))
          return {
            ...this.get(e.name),
            css: `var(--_${this.defs[e.name].alias})`,
            deps: [e.name]
          };
        const s = this.fromSpec(e.name);
        if (s) return s;
        if (parseColor(e.name) === void 0) throw new SyntaxError(`Unknown colour ${e.name}`);
        return this.literal("", e.name);
      }
      case "call": {
        const [x] = e.args;
        if (e.fn === "inline") {
          if (x.k !== "ref" || !own(this.defs, x.name))
            throw new SyntaxError("inline needs a variable");
          const b = e.args[1];
          if (b !== void 0 && !this.isSet(x.name)) return this.evaluate(b);
          return this.written(x.name);
        }
        if (e.fn === "slot") {
          const [, n, b] = e.args;
          const p = x.k === "ref" ? this.paletteOf(x.name) : void 0;
          if (p === void 0) throw new SyntaxError("slot needs a palette");
          if (n.k !== "num" || !Number.isInteger(n.value) || n.value < 0)
            throw new SyntaxError("slot needs a slot number");
          const list = this.palettes.user[p] ?? this.palettes.spec[p];
          return list?.length ? this.entry(p, n.value) : this.evaluate(b);
        }
        if (e.fn !== "literal") return this.call(e);
        return asLiteral(this.evaluate(x));
      }
    }
  }
  call(e) {
    const pct = (x2) => {
      if (x2?.k !== "pct" || x2.value > 100) throw new SyntaxError(`${e.fn} needs a percentage`);
      return x2.value;
    };
    const [x, y, z] = e.args;
    switch (e.fn) {
      case "mix":
        return this.mix(this.evaluate(x), this.evaluate(y), pct(z));
      case "lighten":
        return this.mix(this.evaluate(x), this.literal("", "white"), pct(y));
      case "darken":
        return this.mix(this.evaluate(x), this.literal("", "black"), pct(y));
      case "lightenHsl":
      case "darkenHsl": {
        const a = this.evaluate(x);
        const d = e.fn === "lightenHsl" ? pct(y) : -pct(y);
        const l = `l ${d < 0 ? "-" : "+"} ${num(Math.abs(d))}`;
        return this.hslStep(a, 0, d, `hsl(from ${a.css} h s clamp(0, ${l}, 100) / alpha)`);
      }
      case "adjustHue":
        return this.adjustHue(this.evaluate(x), y);
      case "ifSet":
        return this.ifSet(x, y);
      case "alpha": {
        const a = this.evaluate(x);
        const p = pct(y);
        const rgba = a.rgba && mixColors(a.rgba, [0, 0, 0, 0], p / 100);
        return derived(a, `color-mix(in srgb,${a.css} ${num(p)}%,transparent)`, rgba);
      }
      case "invert":
        return this.invert(this.evaluate(x));
      case "adjust": {
        const a = this.evaluate(x);
        const [r, g, b] = e.args.slice(1).map((arg) => {
          if (arg.k !== "num" || Math.abs(arg.value) > 255)
            throw new SyntaxError("adjust needs a number from -255 to 255");
          return arg.value;
        });
        const from = rgbChannels(a);
        const rgba = from && adjustChannels(from, r, g, b);
        const ch = (c, d) => `clamp(0, ${c} ${d < 0 ? "-" : "+"} ${num(Math.abs(d))}, 255)`;
        const css = `rgb(from ${a.css} ${ch("r", r)} ${ch("g", g)} ${ch("b", b)} / alpha)`;
        return derived(a, css, rgba);
      }
      case "contrast": {
        const on2 = this.evaluate(x);
        const bg = this.opaque(on2.rgba);
        const a = this.evaluate(y);
        const b = this.evaluate(z);
        if (!bg || !a.rgba || !b.rgba) return { ...a, authored: contrastSource(on2, a, b, a) };
        const oa = this.opaque(a.rgba, bg);
        const ob = this.opaque(b.rgba, bg);
        const ra = contrastRatio(oa, bg);
        const rb = contrastRatio(ob, bg);
        const pick = ra >= AA || ra >= rb ? a : b;
        const { css, plan } = contrastCss(
          on2.css,
          [1, a.rgba, luminance(oa)],
          [1, b.rgba, luminance(ob)],
          a.contrast,
          b.contrast
        );
        return {
          css,
          lit: pick.lit,
          rgba: pick.rgba,
          authored: contrastSource(on2, a, b, pick),
          deps: on2.deps,
          contrast: plan
        };
      }
    }
  }
  /**
   * An HSL step (khroma's `adjust`, `lighten`, `darken`; D117, D258). It starts from the HSL
   * channels of an earlier HSL step, as khroma reads v12's hsl() strings.
   */
  hslStep(a, dh, dl, css) {
    if (!a.rgba) return derived(a, css, void 0);
    const hsl = shiftHsl(a.hsl ?? rgbToHsl(a.rgba), dh, dl);
    const rgba = hslToRgb(hsl, a.rgba[3]);
    return derived(a, css, rgba, hsl);
  }
  /** khroma's `adjust(c, { h })`, v12's cScale hue steps (D258). */
  adjustHue(a, deg) {
    const h = deg?.k === "num" ? deg.value : NaN;
    if (!(Math.abs(h) <= 360)) throw new SyntaxError("adjustHue needs degrees, \xB1360");
    if (h === 0) return a;
    const turn = `calc(h ${h < 0 ? "-" : "+"} ${num(Math.abs(h))})`;
    return this.hslStep(a, h, 0, `hsl(from ${a.css} ${turn} s l / alpha)`);
  }
  /** v12's `this.v || derived`: the author's value, else the theme's derivation (D258). */
  ifSet(v, fallback2) {
    const slot = v.k === "ref" && !own(this.defs, v.name) ? PALETTE_SLOT.exec(v.name) : null;
    if (v.k !== "ref" || !slot && !own(this.defs, v.name))
      throw new SyntaxError("ifSet needs a variable");
    const set2 = slot ? this.palettes.slots.has(v.name) || this.palettes.user[slot[1]]?.[+slot[2]] !== void 0 : this.overrides.has(v.name);
    if (set2) return this.evaluate(v);
    const b = this.evaluate(fallback2);
    return slot ? b : { ...b, css: `var(--mermaid-${v.name},${b.css})` };
  }
  invert(a) {
    const from = rgbChannels(a);
    const rgba = from && invertColor(from);
    const css = `color(from ${a.css} srgb calc(1 - r) calc(1 - g) calc(1 - b) / alpha)`;
    return derived(a, css, rgba);
  }
  mix(a, b, p) {
    const rgba = a.rgba && b.rgba && mixColors(a.rgba, b.rgba, 1 - p / 100);
    const css = `color-mix(in srgb,${a.css} ${num(100 - p)}%,${b.css})`;
    return { ...derived(a, css, rgba), authored: authoredBy(a, b), deps: [...a.deps, ...b.deps] };
  }
  /** A colour composited over `under` (default: the background), so contrast is honest. */
  opaque(c, under) {
    if (!c || c[3] >= 1) return c;
    const bg = under ?? this.opaque(this.get("background").rgba, WHITE) ?? WHITE;
    return composite(c, bg);
  }
};
function checkOverrides(vars, defs, warn) {
  const out = /* @__PURE__ */ new Map();
  if (!vars) return out;
  for (const name of Object.keys(vars)) {
    const def = own(defs, name) ? defs[name] : void 0;
    const raw = vars[name];
    if (!def || def.kind === "palette" || raw === void 0 || raw === null || raw === "") continue;
    const v = checkValue(def.kind, raw);
    if (v === void 0) {
      warn?.({
        code: "THEME_VARIABLE_DROPPED",
        message: `themeVariables.${name} value ${JSON.stringify(String(raw).slice(0, 60))} is not allowed and was dropped.`
      });
      continue;
    }
    out.set(name, v);
  }
  return out;
}
function familyEntries(table, spec) {
  const chain = [];
  for (let f = spec.family; f; ) {
    const e = table?.families?.[f];
    if (!e || chain.includes(e)) break;
    chain.unshift(e);
    f = e.fallback;
  }
  const rules = {};
  const lits = {};
  for (const e of chain)
    for (const x of [e, spec.dark ? e.dark : void 0]) {
      Object.assign(rules, x?.rules);
      Object.assign(lits, x?.values, x?.tokens);
    }
  return { rules, lits };
}
var unset = (v) => v === void 0 || v === null || v === "" || Array.isArray(v) && v.length === 0;
function flatten(tv, table) {
  const sec = table?.section !== void 0 ? tv?.[table.section] : void 0;
  if (!tv || typeof sec !== "object" || sec === null) return tv;
  const out = { ...tv };
  for (const [name, { nested: key }] of Object.entries(table.vars))
    if (key !== void 0 && own(sec, key) && unset(out[name]))
      out[name] = sec[key];
  return out;
}
var PARTS = /* @__PURE__ */ new WeakMap();
var NONE2 = {};
function themeParts(spec, options) {
  const tv = flatten(options.themeVariables, options.diagram);
  const key = tv === void 0 || !Object.keys(tv).length ? "" : dataKey(options.themeVariables);
  if (key === void 0) return deriveParts(spec, options, tv);
  const path = [spec, options.dark ?? NONE2, options.diagram ?? NONE2, options.rules ?? NONE2];
  const [parts, hit] = kept(keptLeaf(PARTS, path), key, () => deriveParts(spec, options, tv));
  if (hit) for (const w of parts.warnings) options.warn?.(w);
  return parts;
}
function deriveParts(spec, options, tv) {
  const table = options.diagram;
  const warnings = [];
  const warn = (w) => {
    warnings.push(w);
    options.warn?.(w);
  };
  const defs = { ...THEME_VARIABLE_TABLE };
  const fragment = {};
  for (const [name, r] of Object.entries(options.rules ?? {})) {
    if (table && own(table.vars, name) && !own(THEME_VARIABLE_TABLE, name)) continue;
    fragment[name] = r;
    if (!own(defs, name)) defs[name] = { alias: name, kind: "color" };
  }
  for (const [name, v] of Object.entries(table?.vars ?? {}))
    if (!own(THEME_VARIABLE_TABLE, name)) defs[name] = v;
  const overrides = checkOverrides(tv, defs, warn);
  const tablePalettes = Object.keys(defs).filter((name) => defs[name].kind === "palette");
  const authorDark = tv?.darkMode === true || tv?.darkMode === "true";
  const darkMode = spec.dark || authorDark;
  const resolver = (s, dark, palettes) => {
    const fam = familyEntries(table, s);
    const rules = {
      ...dark ? DARK_RULES : LIGHT_RULES,
      ...table?.rules.light,
      ...dark ? table?.rules.dark : void 0,
      ...s.rules,
      ...fam.rules,
      ...fragment
    };
    const written = /* @__PURE__ */ new Set([...Object.keys(s.rules ?? {}), ...Object.keys(fam.rules)]);
    return new Resolver(s, rules, { lits: fam.lits, rules: written }, overrides, defs, palettes);
  };
  const parts = {
    darkMode,
    main: resolver(spec, darkMode, paletteSource(spec, tv, warn, authorDark, tablePalettes)),
    // The dark spec's own palettes, so a series slot read follows it there (D332).
    night: options.dark ? resolver(
      options.dark,
      true,
      paletteSource(options.dark, tv, void 0, authorDark, tablePalettes)
    ) : void 0,
    palettes: /* @__PURE__ */ new Map(),
    byName: new Map(Object.entries(defs)),
    rootTexts: { next: /* @__PURE__ */ new Map() },
    paddings: /* @__PURE__ */ new Map(),
    warnings
  };
  return parts;
}
function createTheme(spec, options = {}) {
  const { byName, darkMode, main, night, palettes, rootTexts, paddings } = themeParts(
    spec,
    options
  );
  const vars = options.cssVariables !== false;
  const used = /* @__PURE__ */ new Set();
  let grad;
  const gradient = () => {
    if (grad === void 0) {
      if (main.get("useGradient").lit !== "true") grad = null;
      else {
        const stop = (name) => {
          const lit = main.get(name).lit;
          return vars ? `var(--mermaid-${name},${lit})` : lit;
        };
        grad = {
          id: `${styleScope(options.idPrefix?.() ?? "mermaid")}-gradient`,
          start: stop("gradientStart"),
          stop: stop("gradientStop")
        };
      }
    }
    return grad ?? void 0;
  };
  const def = (name) => {
    const d = byName.get(name);
    if (!d) throw new TypeError(`Unknown theme variable ${JSON.stringify(name)}`);
    return d;
  };
  const ref = (name) => {
    used.add(name);
    return `var(--_${def(name).alias})`;
  };
  const decls = (r, names, colours) => {
    const out = {};
    const seen = /* @__PURE__ */ new Set();
    const visit = (name) => {
      if (seen.has(name)) return;
      seen.add(name);
      const res = r.get(name);
      const d = def(name);
      if (colours === void 0 || d.kind === "color" === colours)
        out[`--_${d.alias}`] = `var(--mermaid-${name},${res.css})`;
      for (const dep of res.deps) visit(dep);
    };
    for (const name of names) visit(name);
    return out;
  };
  const theme3 = {
    name: spec.name,
    dark: darkMode,
    cssVariables: vars,
    color(name) {
      if (def(name).kind !== "color") throw new TypeError(`${name} is not a colour`);
      return vars ? ref(name) : main.get(name).lit;
    },
    outline(name) {
      const g = gradient();
      return g ? `url(#${g.id})` : theme3.color(name);
    },
    gradient,
    length(name) {
      if (def(name).kind !== "length") throw new TypeError(`${name} is not a length`);
      return vars ? ref(name) : Number(main.get(name).lit);
    },
    number(name) {
      const kind = def(name).kind;
      if (kind !== "length" && kind !== "padding" && kind !== "opacity")
        throw new TypeError(`${name} is not a length`);
      return Number(main.get(name).lit);
    },
    padding(name, padding) {
      let p = paddings.get(name);
      if (!p) {
        if (def(name).kind !== "padding") throw new TypeError(`${name} is not a padding`);
        const lit = main.get(name).lit;
        const m = RE_PADDING.exec(lit);
        p = m ? { scale: true, n: Number(m[1] ?? 1) } : { scale: false, n: Number(lit) };
        paddings.set(name, p);
      }
      return p.scale ? p.n * padding : p.n;
    },
    font(name = "fontFamily") {
      return vars ? ref(name) : main.get(name).lit;
    },
    filter(name) {
      if (def(name).kind !== "filter") throw new TypeError(`${name} is not a filter`);
      return vars ? ref(name) : main.get(name).lit;
    },
    value: (name) => main.get(name).lit,
    authorColor(name) {
      const resolved = main.get(name);
      if (typeof resolved.authored === "string") return resolved.authored;
      return resolved.authored ? resolved.lit : void 0;
    },
    rgba: (name) => main.get(name).rgba,
    ink(fill) {
      const c = parseColor(fill);
      if (!c || c[3] < 0.5) return void 0;
      const bg = main.opaque(c);
      const text = main.get("nodeTextColor").rgba;
      if (text && contrastRatio(main.opaque(text, bg), bg) >= AA) return void 0;
      return contrastRatio(BLACK, bg) >= contrastRatio(WHITE, bg) ? "#000000" : "#ffffff";
    },
    rootStyle: () => vars ? decls(main, used, night ? false : void 0) : {},
    rootStyleText() {
      if (!vars) return "";
      let at = rootTexts;
      for (const name of used) {
        let next = at.next.get(name);
        if (!next) at.next.set(name, next = { next: /* @__PURE__ */ new Map() });
        at = next;
      }
      at.text ??= { text: styleText(decls(main, used, night ? false : void 0)) };
      return noteRootText(at.text);
    },
    autoDeclarations: () => vars && night ? { light: decls(main, used, true), dark: decls(night, used, true) } : void 0,
    paletteRgba: (name) => main.palette(name, true),
    palette(name) {
      let list = palettes.get(name);
      if (!list) palettes.set(name, list = main.palette(name));
      return list;
    }
  };
  return theme3;
}

// core/src/text/fonts.ts
var DEFAULT_FONT_FAMILY = 'Arimo, Arial, "Liberation Sans", Helvetica, sans-serif';
var REDUX_FONT_FAMILY = `"Recursive Variable", Recursive, ${DEFAULT_FONT_FAMILY}`;
function trimSemicolons(text) {
  let end = text.length;
  while (text[end - 1] === ";") end--;
  return text.slice(0, end);
}
var clean = (stack) => stack === void 0 ? "" : trimSemicolons(stack.trim()).trim();
function resolveFontFamily(fontFamily, cssVariable) {
  return clean(cssVariable) || clean(fontFamily) || DEFAULT_FONT_FAMILY;
}
function familyNames(stack) {
  return stack.split(",").map(
    (name) => trimSemicolons(name.trim()).replace(/^(['"])(.*)\1$/, "$2").trim().toLowerCase()
  ).filter((name) => name !== "");
}

// core/src/theme/specs/geometry.ts
var NEO_ARROWHEADS = {
  arrowheadGap: 4,
  arrowheadLength: 10.5,
  arrowheadWidth: 12.78,
  circleArrowheadSize: 14,
  circleArrowheadGap: 3.15,
  crossArrowheadSize: 10.4,
  crossArrowheadGap: 2.96,
  crossArrowheadStrokeWidth: 2
};
var REDUX_PADDING = {
  nodePaddingX: 16,
  nodePaddingY: 12,
  stadiumPaddingX: 40,
  stadiumPaddingY: 24,
  hexagonPaddingX: 70,
  hexagonPaddingY: 32,
  hexagonSlant: 3.5,
  doubleCircleGap: 12,
  doubleCirclePadding: 16,
  circlePadding: 16,
  circleMinDiameter: 44,
  subroutinePaddingX: 28,
  subroutinePaddingY: 12,
  cylinderPaddingX: 24,
  cylinderPaddingY: 24,
  leanPaddingX: "2 * padding",
  leanPaddingY: "padding",
  // v12 neo: 21 / 12 per side.
  oddPaddingX: 42,
  oddPaddingY: 24,
  // Sharp tips, as v12 draws them; a theme that rounds them sets its own (D909).
  diamondRadius: 0
};

// core/src/theme/specs/redux.ts
var mainBkgScale = (step) => ({
  cScale: paletteSlots(() => `darkenHsl(mainBkg, ${step}%)`),
  cScaleInv: paletteSlots(() => `invert(darkenHsl(mainBkg, ${step}%))`)
});
var NEO_GIT_SOURCES = gitSources("#ececfe", "#e9e9f1", "lightenHsl(adjustHue(#ececfe, 180), 5%)");
var neoGitInv = (step) => NEO_GIT_SOURCES.map((c, i) => `invert(${step}(ifSet(git${i}, ${c}), 25%))`);
var NEO_GIT = {
  git: series("#7373f8 #9b9bbf #f9f986 #73b5f8 #73f8f8 #73f8b5 #f873f8 #f87373"),
  gitInv: neoGitInv("darkenHsl"),
  gitBranchLabel: NEO_GIT_SOURCES.map(() => "scaleLabelColor")
};
var NEO_GIT_DARK_MODE = {
  git: NEO_GIT_SOURCES.map(() => "#ffffff"),
  gitInv: neoGitInv("lightenHsl"),
  gitBranchLabel: NEO_GIT_SOURCES.map(() => "black")
};
var REDUX_GIT_LABELS = {
  badgeTextColor: `ifSet(secondaryTextColor, invert(${BASE_SECONDARY}))`,
  badgeBkg: BASE_SECONDARY,
  calloutBorder: "ifSet(primaryBorderColor, #171717)"
};
var REDUX_SERIES = series(
  "#ececfe #e9e9f1 #ffffff #bcbcfb #cacadd #fcfccf #fbbcfb #bcfbfb #feecec #f98bf9 #8bf9f9 #fbbcbc #ececfe #e9e9f1 #feecfd #f1e9f0 #ecfefd #e9f1f0 #feeeec #f1eae9"
);
var redux = {
  name: "redux",
  dark: false,
  family: "redux",
  base: {
    primaryColor: "#cccccc",
    secondaryColor: "#cccccc",
    tertiaryColor: "#ffffff",
    background: "#ffffff",
    primaryTextColor: "#28253d",
    lineColor: "#000000",
    fontFamily: REDUX_FONT_FAMILY,
    fontSize: "14px"
  },
  tokens: {
    strokeWidth: 2,
    clusterStrokeWidth: 1,
    radius: 12,
    fontWeight: 600,
    spacing1: 4,
    spacing2: 8,
    spacing3: 16,
    ...NEO_ARROWHEADS,
    ...REDUX_PADDING,
    useGradient: false
  },
  rules: REDUX_GIT_LABELS,
  values: {
    // v12's hard drop shadow (insertLookDefs: dx/dy 4, no blur, 6% black) as a CSS filter.
    dropShadow: "drop-shadow(4px 4px 0 rgb(0 0 0 / 0.06))",
    primaryBorderColor: "#28253d",
    mainBkg: "#ffffff",
    clusterBkg: "#f9f9fb",
    clusterBorder: "#bdbccc",
    noteBkgColor: "#fff5ad",
    noteTextColor: "#28253d",
    noteBorderColor: "#facc15",
    errorBkgColor: "#ffffff",
    errorTextColor: "#000000",
    // v12 theme-redux*.js; off until a theme or the author turns it on (D182).
    gradientStart: "#0042eb",
    gradientStop: "#eb0042"
  },
  // v12 theme-redux.js: mainBkg darkened by 25 in every slot (75 under darkMode). It sets
  // every slot to mainBkg before it derives the inverses, so they ignore a cScale override.
  palettes: {
    plotColorArray: BASE_PLOT,
    ...mainBkgScale(25),
    cScaleLabel: LABEL_SCALE,
    seriesColorArray: REDUX_SERIES,
    ...NEO_GIT
  },
  darkModePalettes: { ...mainBkgScale(75), ...NEO_GIT_DARK_MODE }
};
var redux_default = redux;

// core/src/theme/specs/redux-color.ts
var theme = {
  ...redux_default,
  name: "redux-color",
  palettes: {
    plotColorArray: BASE_PLOT,
    borderColorArray: TAILWIND_400,
    bkgColorArray: TAILWIND_50,
    cScale: TAILWIND_300,
    cScaleInv: INVERTED_SCALE,
    cScaleLabel: LABEL_SCALE,
    // v12 `pie<i+1> ||= cScale<i>` and `fillType<i> || bkgColorArray[i]`: reads of the
    // Tailwind-300 `cScale`, so they follow an author's `cScale` override (D334), then the
    // Tailwind-50 tints.
    seriesColorArray: [...paletteSlots((i) => `cScale${i}`), ...TAILWIND_50.slice(0, 8)],
    ...NEO_GIT
  },
  // v12 theme-redux-color.js does not darken its fixed cScale under darkMode.
  darkModePalettes: NEO_GIT_DARK_MODE
};
var redux_color_default = theme;

// core/src/theme/specs/default.ts
var INK = "#1f2240";
var theme2 = {
  ...redux_color_default,
  name: "default",
  family: "indigo",
  // The redux font is not inherited: this theme draws in the default stack (D929).
  base: {
    ...redux_color_default.base,
    fontFamily: DEFAULT_FONT_FAMILY,
    primaryTextColor: INK,
    lineColor: INK
  },
  palettes: {
    ...redux_color_default.palettes,
    // The chart series (D909): a soft indigo for the first, which is the bars of most charts,
    // then the item colours from their orange on, which is most often a line over the bars.
    plotColorArray: ["#c9cbf5", ...paletteSlots((i) => `borderColorArray${(i + 2) % 12}`)]
  },
  // The tips of a diamond are rounded by 4 px (D909).
  tokens: { ...redux_color_default.tokens, diamondRadius: 4 },
  values: {
    ...redux_color_default.values,
    primaryBorderColor: "#6a6fdc",
    mainBkg: "#f0f1fe"
  }
};
var default_default = theme2;

// mermaid-base/src/cdn-base.ts
var fallback;
function directory(value, against) {
  const url = new URL(value, against);
  url.search = "";
  url.hash = "";
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}
function setDefaultBase(entryUrl) {
  fallback = directory(new URL("./", entryUrl));
}
function cdnUrl(path) {
  if (!fallback) throw new Error("mermaid: the CDN base is not set");
  return new URL(path, fallback).href;
}
function withCdnBase(init) {
  return init;
}

// core/src/theme/registry.ts
var THEME_NAMES = [
  "default",
  "dark",
  "redux-color",
  "redux",
  "redux-dark",
  "redux-dark-color",
  "classic",
  "classic-dark",
  "forest",
  "neutral",
  "base",
  "neo",
  "neo-dark"
];
var DEFAULT_THEME = "default";
var AUTO_DARK_THEME = "dark";
var LOADERS = {
  "redux-color": () => Promise.resolve({ default: redux_color_default }),
  redux: () => Promise.resolve({ default: redux_default }),
  "redux-dark": () => import(cdnUrl("chunks/esm/core-theme-specs-redux-dark.mjs")),
  "redux-dark-color": () => import(cdnUrl("chunks/esm/core-theme-specs-redux-dark-color.mjs")),
  default: () => Promise.resolve({ default: default_default }),
  dark: () => import(cdnUrl("chunks/esm/core-theme-specs-dark.mjs")),
  classic: () => import(cdnUrl("chunks/esm/core-theme-specs-classic.mjs")),
  "classic-dark": () => import(cdnUrl("chunks/esm/core-theme-specs-classic-dark.mjs")),
  forest: () => import(cdnUrl("chunks/esm/core-theme-specs-forest.mjs")),
  neutral: () => import(cdnUrl("chunks/esm/core-theme-specs-neutral.mjs")),
  base: () => import(cdnUrl("chunks/esm/core-theme-specs-base.mjs")),
  neo: () => import(cdnUrl("chunks/esm/core-theme-specs-neo.mjs")),
  "neo-dark": () => import(cdnUrl("chunks/esm/core-theme-specs-neo-dark.mjs"))
};
var STAND_INS = {
  null: "base"
};
var loaded = /* @__PURE__ */ new Map([
  ["default", default_default],
  ["redux-color", redux_color_default],
  ["redux", redux_default]
]);
function isThemeName(name) {
  return typeof name === "string" && THEME_NAMES.includes(name);
}
function resolveThemeName(theme3, warn) {
  if (theme3 === void 0 || theme3 === null || theme3 === "") return { name: DEFAULT_THEME };
  if (theme3 === "auto") return { name: DEFAULT_THEME, dark: AUTO_DARK_THEME };
  if (isThemeName(theme3)) return { name: theme3 };
  const key = String(theme3);
  const name = (Object.hasOwn(STAND_INS, key) ? STAND_INS[key] : void 0) ?? DEFAULT_THEME;
  warn?.({
    code: "THEME_UNAVAILABLE",
    message: `Theme ${JSON.stringify(key.slice(0, 40))} is not available; using ${name}.`
  });
  return { name };
}
async function loadTheme(name) {
  const hit = loaded.get(name);
  if (hit) return hit;
  const spec = (await LOADERS[name]()).default;
  loaded.set(name, spec);
  return spec;
}
function loadedTheme(name) {
  return loaded.get(name);
}

// core/src/pipeline/error-svg.ts
var MAX_LINES = 16;
var LINE = 18;
var PAD = 16;
var CHAR = 7.8;
function renderErrorSvg(error, ctx = {}) {
  const theme3 = ctx.theme ?? createTheme(loadedTheme(DEFAULT_THEME));
  const fill = theme3.color("errorBkgColor");
  const ink = theme3.color("errorTextColor");
  const all = [`Syntax error in text (${error.code})`, ...error.message.split("\n")];
  const lines = all.length > MAX_LINES ? [...all.slice(0, MAX_LINES - 1), "\u2026"] : all;
  const width = Math.ceil(
    Math.max(320, Math.min(1200, PAD * 2 + Math.max(...lines.map((l) => l.length)) * CHAR))
  );
  const height = PAD * 2 + lines.length * LINE;
  const w = streamWriter();
  w.open("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    id: ctx.id,
    class: "mermaid mermaid-error",
    viewBox: [0, 0, width, height],
    width: "100%",
    role: "img",
    "aria-roledescription": "error",
    "data-mermaid-version": ctx.version ?? "13",
    style: styleText({ "max-width": px(width) }, theme3.rootStyleText())
  });
  w.leaf("rect", { class: "error-frame", x: 0, y: 0, width, height, fill });
  w.open("text", {
    class: "error-text",
    fill: ink,
    "font-family": "monospace",
    "font-size": 13,
    "xml:space": "preserve"
  });
  lines.forEach((line, i) => {
    w.open("tspan", { x: PAD, y: PAD + (i + 1) * LINE - 5 });
    w.text(line);
    w.close();
  });
  w.close();
  w.close();
  return w.finish();
}

// core/src/parser-kit/embed-depth.ts
var MAX_BLOCK_DEPTH = 4;
function openerRange(text, at) {
  const brace = text.lastIndexOf("{", at - 1);
  let start = text.lastIndexOf("\n", brace) + 1;
  while (text[start] === " " || text[start] === "	") start++;
  return { start, end: brace + 1 };
}
function tooDeep(text, id, at) {
  return {
    severity: "error",
    code: "EMBED_DEPTH",
    message: `The \`mermaid ${id}\` block is nested more than ${MAX_BLOCK_DEPTH} deep.`,
    range: openerRange(text, at)
  };
}

// core/src/svg/url-policy.ts
var DEFAULT_SCHEMES = ["http", "https", "mailto"];
var RETIRED_LEVELS = /* @__PURE__ */ new Set(["antiscript", "sandbox", "default"]);
function resolveSecurityLevel(value, warn) {
  if (value === void 0 || value === "strict") return "strict";
  if (value === "loose" || value === "stricter") return value;
  warn?.({ code: "SECURITY_LEVEL", message: levelWarning(value) });
  return "strict";
}
function levelWarning(value) {
  return RETIRED_LEVELS.has(String(value)) ? `securityLevel "${String(value)}" is no longer supported and is treated as "strict".` : `Unknown securityLevel ${JSON.stringify(value)}; using "strict".`;
}
var RE_SCHEME = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;
var RE_NETWORK_PATH = /^[\\/]{2}/;
function decodePercent(uri) {
  try {
    return decodeURIComponent(uri);
  } catch {
    return uri;
  }
}
var RE_MARKUP = /[<>]/;
var RE_DATA_IMAGE = /^data:image\/(?:png|jpeg|gif|webp)(?:;base64)?,/i;
function isImageDataUrl(url) {
  return RE_DATA_IMAGE.test(url) && !RE_MARKUP.test(url);
}

// core/src/svg/inert.ts
var RE_FRACTION = /^(?:0|1|0?\.\d{1,6})$/;
var RE_PERCENT_STOP = /^(?:\d{1,2}(?:\.\d{1,6})?|100)%$/;
function gradientPlace(tag, stack, base, g) {
  const parent = stack[stack.length - 1];
  const depth2 = stack.length - base;
  if (depth2 === 1) g.rootChildren++;
  switch (tag) {
    case "defs":
      if (depth2 !== 1 || parent !== "svg" || g.rootChildren !== 1 || ++g.defs > 1)
        return "<defs> that is not the first child of <svg>";
      return void 0;
    case "linearGradient":
      if (parent !== "defs") return "<linearGradient> out of place";
      g.attrs = {};
      g.stops = 0;
      return void 0;
    case "stop":
      return parent === "linearGradient" && ++g.stops <= 2 ? void 0 : "<stop> out of place";
  }
  return parent !== void 0 && GRADIENT_TAGS.has(parent) ? `<${tag}> in <${parent}>` : void 0;
}
function gradientAttrProblem(tag, name, value, g) {
  const owner = GRADIENT_ATTRS.get(name);
  if (owner !== void 0 && owner !== tag) return `${name} on <${tag}>`;
  if (tag === "linearGradient") {
    g.attrs[name] = value;
    return void 0;
  }
  if (tag === "stop") {
    if (name === "offset")
      return RE_FRACTION.test(value) || RE_PERCENT_STOP.test(value) ? void 0 : `offset="${value}"`;
    if (name === "stop-color") return checkColor(value) ? void 0 : `stop-color="${value}"`;
    if (name === "stop-opacity")
      return !g.user && RE_FRACTION.test(value) ? void 0 : `stop-opacity="${value}"`;
    return `${name} on <stop>`;
  }
  if (tag === "defs") return `${name} on <defs>`;
  if (name === "id" && (value === g.id || g.ids.has(value))) return `id="${value}" is a gradient's`;
  return void 0;
}
function gradientShape(g, options) {
  const a = g.attrs;
  const id = a.id ?? "";
  const n = Object.keys(a).length;
  g.user = a.gradientUnits === "userSpaceOnUse";
  if (g.user) {
    const scope = RE_USER_GRADIENT_ID.exec(id)?.[1];
    g.scope ??= scope;
    if (scope === void 0 || scope !== g.scope) return `gradient id="${id}" is not this SVG's`;
    if (n !== 6 || a.x1 === void 0 || a.x2 === void 0 || a.y1 === void 0 || a.y2 === void 0 || a.y1 !== a.y2)
      return `<linearGradient id="${id}"> that is not horizontal in user space`;
  } else {
    if (options.gradient === false) return "<defs> holds a gradient this render does not have";
    if (g.id === void 0 && RE_GRADIENT_ID.test(id)) g.id = id;
    if (id !== g.id || ++g.box > 1) return `gradient id="${id}" is not this SVG's`;
    g.scope ??= id.slice(0, -9);
    if (n !== Object.keys(GRADIENT_FIXED).length + 1)
      return "<linearGradient> without its id, units and direction";
    for (const k in GRADIENT_FIXED)
      if (a[k] !== GRADIENT_FIXED[k]) return `${k}="${a[k]}" on <linearGradient>`;
  }
  if (g.ids.has(id)) return `a second gradient id="${id}"`;
  g.ids.add(id);
  return void 0;
}
function gradientRef(name, value, g) {
  return (name === "fill" || name === "stroke") && value.startsWith("url(#") && value.endsWith(")") && g.ids.has(value.slice(5, -1));
}
var RE_NUMBER2 = /^-?\d{1,21}(?:\.\d{1,16})?(?:e[-+]?\d{1,3})?$/;
var RE_PERCENT2 = /^\d{1,15}(?:\.\d{1,15})?%$/;
var RE_NUMBER_LIST = /^[\d\s,.eE+-]*$/;
var RE_PATH = /^[MLHVCSQTAZmlhvcsqtaz\d\s,.eE+-]*$/;
var RE_ALIAS_REF = /^var\(--_[A-Za-z0-9_-]{1,64}\)$/;
var RE_COLOR_ID = /^color-\d{1,3}$/;
var RE_POS_INT = /^[1-9]\d{0,15}$/;
var ANIM_TAGS = /* @__PURE__ */ new Set(["animate", "animateMotion"]);
var RE_TRANSFORM_CHARS = /^[a-zA-Z(),.\d\s+-]*$/;
var TRANSFORMS = new Set(
  "translate rotate scale matrix skewX skewY e".split(" ")
);
var RE_WORD = /[a-zA-Z]+/g;
var RE_ENTITY = /^&(?:amp|lt|gt|quot|apos|#\d{1,8}|#x[0-9a-fA-F]{1,8});/;
var PAINT_LIKE = new Set(
  "fill stroke color font-family font-size font-weight font-style text-decoration letter-spacing opacity fill-opacity stroke-opacity stroke-width stroke-dasharray stroke-dashoffset".split(
    " "
  )
);
var XML_NAMED = {
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  amp: "&"
};
function decodeAttr(value) {
  if (!value.includes("&")) return value;
  return value.replace(
    /&(?:#x([0-9a-fA-F]{1,8})|#(\d{1,8})|(quot|apos|lt|gt|amp));/g,
    (_all, hex3, dec2, named2) => {
      if (named2) return XML_NAMED[named2];
      return String.fromCodePoint(Math.min(hex3 ? parseInt(hex3, 16) : Number(dec2), 1114111));
    }
  );
}
function badAmp(text) {
  for (let i = text.indexOf("&"); i !== -1; i = text.indexOf("&", i + 1)) {
    if (!RE_ENTITY.test(text.slice(i, i + 12))) return true;
  }
  return false;
}
var RE_LEADING_CTRL = /^[\u0000-\u0020]+/;
function browserView(value) {
  return value.replace(/[\t\n\r]/g, "").replace(RE_LEADING_CTRL, "");
}
function hrefProblem(tag, value, options) {
  const stricter = options.securityLevel === "stricter";
  const image = tag === "image";
  const seen = browserView(value);
  if (image && isImageDataUrl(seen) && isImageDataUrl(decodePercent(seen))) return void 0;
  let schemes = options.linkSchemes ?? DEFAULT_SCHEMES;
  if (stricter) schemes = [];
  else if (image) schemes = ["http", "https"];
  for (const form of [seen, browserView(decodePercent(seen))]) {
    if (RE_NETWORK_PATH.test(form)) return `href="${value}" is a network path`;
    const scheme = RE_SCHEME.exec(form);
    if (scheme && !schemes.includes(scheme[1].toLowerCase()))
      return `href="${value}" has a scheme that is not allowed`;
  }
  return void 0;
}
var shown = (name, value) => `${name}="${value}"`;
var matching = (re) => (_tag, name, value) => re.test(value) ? void 0 : shown(name, value);
var among = (set2) => (_tag, name, value) => set2.has(value) ? void 0 : shown(name, value);
var sizeRule = (_tag, name, value) => RE_NUMBER2.test(value) || RE_PERCENT2.test(value) ? void 0 : `${name}="${value}" is not a size`;
var radiusRule = (_tag, name, value) => RE_NUMBER2.test(value) || checkLength(value) !== void 0 ? void 0 : `${name}="${value}" is not a length`;
var xmlnsRule = (tag, _name, value) => tag === "svg" && value === SVG_NS ? void 0 : `xmlns="${value}" on <${tag}>`;
var hrefRule = (tag, _name, value, options) => HREF_TAGS.has(tag) ? hrefProblem(tag, value, options) : `href on <${tag}>`;
var relRule = (_tag, _name, value) => value === BLANK_REL ? void 0 : `rel="${value}"`;
var transformRule = (_tag, name, value) => {
  if (!RE_TRANSFORM_CHARS.test(value)) return shown(name, value);
  for (const word of value.match(RE_WORD) ?? [])
    if (!TRANSFORMS.has(word)) return shown(name, value);
  return void 0;
};
var filterRule = (_tag, name, value) => RE_ALIAS_REF.test(value) || checkFilter(value) !== void 0 ? void 0 : shown(name, value);
var styleRule = (_tag, name, value) => {
  for (const decl of value.split(";")) {
    if (decl.trim() === "") continue;
    const at = decl.indexOf(":");
    const prop = (at < 0 ? decl : decl.slice(0, at)).trim();
    if (at < 0 || !prop.startsWith("--") && !STYLE_TEXT_PROPERTIES.has(prop))
      return `style property ${prop}`;
    const v = decl.slice(at + 1);
    if (RE_UNSAFE_STYLE.test(v) || prop === BLEND && !BLEND_MODES.has(v.trim()))
      return shown(name, value);
  }
  return void 0;
};
var keywordRule = (name) => among(PLAIN_ATTRS.get(name));
function numListRule(unit, monotonic, tags) {
  return (tag, name, value) => {
    if (!tags.has(tag)) return `${name} on <${tag}>`;
    const parts = value.split(";");
    let prev = -Infinity;
    for (let i = 0; i < parts.length; i++) {
      const part2 = parts[i];
      if (!RE_NUMBER2.test(part2)) return shown(name, value);
      const n = Number(part2);
      if (unit && (n < 0 || n > 1)) return shown(name, value);
      if (monotonic && (i === 0 ? n !== 0 : n < prev)) return shown(name, value);
      prev = n;
    }
    return void 0;
  };
}
var MOTION_ONLY = /* @__PURE__ */ new Set(["animateMotion"]);
var ANIMATE_ONLY = /* @__PURE__ */ new Set(["animate"]);
var motionPathRule = (tag, name, value) => tag === "animateMotion" && RE_PATH.test(value) ? void 0 : shown(name, value);
var calcModeRule = (tag, name, value, options) => ANIM_TAGS.has(tag) ? keywordRule("calcMode")(tag, name, value, options) : `${name} on <${tag}>`;
var ATTR_RULES = {
  width: sizeRule,
  height: sizeRule,
  rx: radiusRule,
  ry: radiusRule,
  xmlns: xmlnsRule,
  href: hrefRule,
  target: among(LINK_TARGETS),
  rel: relRule,
  d: matching(RE_PATH),
  path: motionPathRule,
  points: matching(RE_NUMBER_LIST),
  viewBox: matching(RE_NUMBER_LIST),
  transform: transformRule,
  "fill-rule": keywordRule("fill-rule"),
  "clip-rule": keywordRule("clip-rule"),
  "data-color-id": matching(RE_COLOR_ID),
  "data-step": matching(RE_POS_INT),
  cursor: keywordRule("cursor"),
  // Animated edges (D606, D948): dash offset, opacity, or path motion only; never `href` or events.
  attributeName: keywordRule("attributeName"),
  values: numListRule(false, false, ANIMATE_ONLY),
  keyTimes: numListRule(true, true, ANIM_TAGS),
  keyPoints: numListRule(true, false, MOTION_ONLY),
  calcMode: calcModeRule,
  repeatCount: keywordRule("repeatCount"),
  filter: filterRule,
  style: styleRule
};
function attrProblem(tag, name, value, options) {
  if (!ALLOWED_ATTRS.has(name)) return `attribute ${name} on <${tag}>`;
  if (NUMERIC_ATTRS.has(name))
    return RE_NUMBER2.test(value) && Number.isFinite(Number(value)) ? void 0 : `${name}="${value}" is not a number`;
  const rule2 = ATTR_RULES[name];
  if (rule2 !== void 0) return rule2(tag, name, value, options);
  if (PAINT_LIKE.has(name) && RE_UNSAFE_STYLE.test(value)) return shown(name, value);
  return void 0;
}
var STYLE_OPEN = "<style>";
var STYLE_CLOSE = "</style>";
function scopeOf(base, options) {
  const g = {
    id: typeof options.gradient === "string" ? options.gradient : void 0,
    scope: options.scope ?? (typeof options.gradient === "string" ? options.gradient.slice(0, -9) : void 0),
    rootChildren: 0,
    defs: 0,
    box: 0,
    ids: /* @__PURE__ */ new Set(),
    attrs: {},
    user: false,
    stops: 0
  };
  return { base, options, g, sheets: 0 };
}
function skipSpace(s) {
  while (s.i < s.n && /\s/.test(s.svg[s.i])) s.i++;
}
function readName(s) {
  const start = s.i;
  while (s.i < s.n && /[\w:.-]/.test(s.svg[s.i])) s.i++;
  return s.svg.slice(start, s.i);
}
function textProblem(s) {
  s.lt = s.svg.indexOf("<", s.i);
  const text = s.svg.slice(s.i, s.lt === -1 ? s.n : s.lt);
  if (text.includes(">")) return `unescaped ">" in text near ${JSON.stringify(text.slice(0, 40))}`;
  if (badAmp(text)) return `unescaped "&" in text near ${JSON.stringify(text.slice(0, 40))}`;
  return void 0;
}
function styleProblem(s) {
  const { svg, stack, f } = s;
  const allowTheme = Boolean(s.options.themeStyle);
  if (svg.slice(s.lt, s.lt + STYLE_OPEN.length) !== STYLE_OPEN)
    return allowTheme ? "<style> with attributes" : "element <style>";
  if (stack.length !== f.base + 1 || stack[f.base] !== "svg")
    return allowTheme ? "<style> that is not a child of <svg>" : "element <style>";
  if (++f.sheets > 1) return "a second <style>";
  f.g.rootChildren++;
  const end = svg.indexOf(STYLE_CLOSE, s.lt);
  if (end === -1) return "unclosed <style>";
  const css = svg.slice(s.lt + STYLE_OPEN.length, end);
  if (css.includes("<") || css.includes("&")) return "markup in <style>";
  const expectedScope = f.dataP ?? "";
  if (!allowTheme && !isReducedMotionStyle(css, expectedScope)) return "element <style>";
  const problem = styleSheetProblem(css, allowTheme, expectedScope);
  if (problem !== void 0) return `<style> holds ${problem}`;
  s.i = end + STYLE_CLOSE.length;
  return void 0;
}
function closingProblem(s, tag) {
  skipSpace(s);
  if (s.svg[s.i] !== ">") return `malformed </${tag}>`;
  s.i++;
  const { stack, frames } = s;
  const open = stack.pop();
  if (open !== tag) return `</${tag}> closes <${open ?? "nothing"}>`;
  if (tag === "linearGradient" && s.f.g.stops !== 2) return "<linearGradient> without two stops";
  if (tag === "defs" && s.f.g.ids.size === 0) return "<defs> without a gradient";
  if (tag === "svg" && frames.length > 1 && stack.length === s.f.base) {
    frames.pop();
    s.f = frames[frames.length - 1];
  }
  return void 0;
}
function attributeProblem(s, tag) {
  const { svg } = s;
  const name = readName(s);
  if (name === "" || svg[s.i] !== "=" || svg[s.i + 1] !== '"')
    return `malformed attribute on <${tag}>`;
  s.i += 2;
  const end = svg.indexOf('"', s.i);
  if (end === -1) return `unterminated attribute ${name} on <${tag}>`;
  const raw = svg.slice(s.i, end);
  s.i = end + 1;
  if (raw.includes("<")) return `"<" in attribute ${name} on <${tag}>`;
  if (badAmp(raw)) return `unescaped "&" in attribute ${name} on <${tag}>`;
  if (s.attrs.has(name)) return `<${tag}> has ${name} twice`;
  s.attrs.set(name, "");
  const value = decodeAttr(raw);
  const g = s.f.g;
  const problem = gradientAttrProblem(tag, name, value, g) ?? (gradientRef(name, value, g) ? void 0 : attrProblem(tag, name, value, s.options));
  if (problem !== void 0) return problem;
  s.attrs.set(name, value);
  return void 0;
}
function attributesProblem(s, tag) {
  s.attrs = /* @__PURE__ */ new Map();
  s.selfClosing = false;
  for (; ; ) {
    const before2 = s.i;
    skipSpace(s);
    if (s.svg[s.i] === ">") {
      s.i++;
      return void 0;
    }
    if (s.svg[s.i] === "/" && s.svg[s.i + 1] === ">") {
      s.i += 2;
      s.selfClosing = true;
      return void 0;
    }
    if (s.i === before2) return `malformed <${tag}>`;
    const problem = attributeProblem(s, tag);
    if (problem !== void 0) return problem;
  }
}
function openingProblem(s, tag) {
  const problem = gradientPlace(tag, s.stack, s.f.base, s.f.g) ?? attributesProblem(s, tag);
  if (problem !== void 0) return problem;
  if (s.attrs.get("target") === "_blank" && s.attrs.get("rel") !== BLANK_REL)
    return `<${tag} target="_blank"> without rel="${BLANK_REL}"`;
  if (tag === "linearGradient") {
    const shape = gradientShape(s.f.g, s.f.options);
    if (shape !== void 0) return shape;
  }
  if (s.selfClosing && (tag === "defs" || tag === "linearGradient")) return `an empty <${tag}>`;
  if (tag === "stop" && !s.attrs.has("offset")) return "<stop> without an offset";
  if (!s.selfClosing) {
    if (tag === "svg" && s.stack.length > 0) {
      s.f = scopeOf(s.stack.length, { ...s.options, gradient: void 0, scope: void 0 });
      s.frames.push(s.f);
    }
    if (tag === "svg") s.f.dataP = s.attrs.get("data-p");
    s.stack.push(tag);
  }
  return void 0;
}
function markupProblem(s) {
  const { svg } = s;
  s.i = s.lt + 1;
  const closing = svg[s.i] === "/";
  if (closing) s.i++;
  const tag = readName(s);
  if (tag === "" || !/^[A-Za-z]/.test(tag))
    return `markup ${JSON.stringify(svg.slice(s.lt, s.lt + 20))}`;
  if (tag === "style" && !closing) return styleProblem(s);
  if (!ALLOWED_TAGS.has(tag)) return `element <${tag}>`;
  return closing ? closingProblem(s, tag) : openingProblem(s, tag);
}
function inertProblem(svg, options = {}) {
  const bad2 = RE_INVALID_XML.exec(svg);
  if (bad2) return `character U+${bad2[0].charCodeAt(0).toString(16).toUpperCase()} at ${bad2.index}`;
  const root = scopeOf(0, options);
  const s = {
    svg,
    n: svg.length,
    options,
    i: 0,
    lt: -1,
    stack: [],
    frames: [root],
    f: root,
    attrs: /* @__PURE__ */ new Map(),
    selfClosing: false
  };
  while (s.i < s.n) {
    const problem = textProblem(s) ?? (s.lt === -1 ? void 0 : markupProblem(s));
    if (problem !== void 0) return problem;
    if (s.lt === -1) break;
  }
  if (s.stack.length > 0) return `unclosed <${s.stack[s.stack.length - 1]}>`;
  return void 0;
}
function embeddedSvg(svg, options = {}) {
  if (!svg.startsWith("<svg") || !svg.endsWith("</svg>"))
    throw new Error("An embedded diagram must be one root <svg>");
  const problem = inertProblem(svg, { ...options, themeStyle: true });
  if (problem !== void 0) throw new Error(`Embedded SVG is not inert: ${problem}`);
  return svg;
}

// core/src/timing/index.ts
var STAGE_TIMING = false;
var clock;
function stageStart() {
  return STAGE_TIMING && clock ? clock.now() : 0;
}
function stageEnd(stage, start) {
  if (STAGE_TIMING && clock) clock.record(stage, clock.now() - start);
}

// core/src/pipeline/draw.ts
function postParse(hooks) {
  if (hooks?.ast) hooks.run.postParse(hooks.ast);
}
var VIEW_BOX = /^<svg\b[^>]*?\sviewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/;
var plainEdges = (w) => w;
function laidOut(plugin, model, ctx, run2) {
  const layout = plugin.layout ? plugin.layout(model, ctx) : void 0;
  if (!run2) return layout;
  const units = ctx.units.id;
  return run2.postLayout({
    kind: plugin.layoutKind,
    diagram: plugin.id,
    units,
    layout
  }).layout;
}
function drawDiagram(plugin, model, ctx, hooks, edges = plainEdges) {
  let svg;
  try {
    const run2 = hooks?.run;
    postParse(hooks);
    let t = stageStart();
    const layout = laidOut(plugin, model, ctx, run2);
    stageEnd("layout", t);
    t = stageStart();
    const gradient = ctx.theme.gradient();
    const outline = run2?.outline();
    const idPrefix = () => ctx.idPrefix;
    const dataAst = ctx.dataAst !== false;
    const options = outline ? { gradient, idPrefix, dataAst, outline: outline.draw } : { gradient, idPrefix, dataAst };
    if (run2?.editsTree) {
      const w = edges(treeWriter(options));
      plugin.render(model, layout, ctx, w);
      run2.postRender(w.tree);
      svg = w.finish();
    } else {
      const w = edges(streamWriter(options));
      plugin.render(model, layout, ctx, w);
      svg = w.finish();
    }
    if (run2?.editsTree || outline?.wrote) {
      const problem = inertProblem(svg, {
        securityLevel: ctx.securityLevel,
        linkSchemes: ctx.linkSchemes,
        themeStyle: ctx.theme.autoDeclarations() !== void 0,
        gradient: gradient?.id ?? false,
        // Pinned as the gradient's id is, so no other render's gradient passes (D391).
        scope: styleScope(ctx.idPrefix)
      });
      if (problem !== void 0)
        throw new MermaidError(
          "INTERNAL",
          `${outline && !run2?.editsTree ? `Extension "${outline.id}"'s outline` : "An extension's postRender"} output fails the allow-list: ${problem}`
        );
    }
    stageEnd("serialise", t);
  } catch (error) {
    throw asLimitError(error) ?? error;
  }
  checkOutput(svg, ctx.limits);
  const box = VIEW_BOX.exec(svg);
  return { svg, width: box ? Number(box[3]) : 0, height: box ? Number(box[4]) : 0 };
}
function drawText(plugin, ascii, model, ctx, hooks) {
  let text;
  try {
    postParse(hooks);
    const run2 = hooks?.run;
    let t = stageStart();
    const layout = laidOut(plugin, model, ctx, run2);
    stageEnd("layout", t);
    t = stageStart();
    text = ascii(model, layout, ctx);
    stageEnd("serialise", t);
  } catch (error) {
    throw asLimitError(error) ?? error;
  }
  checkOutput(text, ctx.limits);
  return text;
}

// core/src/pipeline/extensions.ts
function failed(plugin, hook, e) {
  if (e instanceof MermaidError) return e;
  const why2 = e instanceof Error ? e.message : String(e);
  return new MermaidError("INTERNAL", `Extension "${plugin.id}" failed in ${hook}: ${why2}`, {
    cause: e
  });
}
function checkBox(box) {
  for (const name of ["width", "height", "baseline"]) {
    const n = box[name];
    if (typeof n !== "number" || !Number.isFinite(n) || name !== "baseline" && n < 0)
      throw new TypeError(`an inline box needs a finite ${name}, got ${String(n)}`);
  }
  checkFragment(box.node);
  return box;
}
var MAX_DEPTH = 64;
function checkFragment(node, depth2 = 0) {
  if (depth2 > MAX_DEPTH) throw new TypeError(`a node is nested over ${MAX_DEPTH} deep`);
  const f = node;
  if (typeof f !== "object" || f === null || typeof f.tag !== "string" || !isAllowedTag(f.tag))
    throw new TypeError(`a node holds ${describe(f)}, not an allowed SVG element`);
  checkAttrs(f.tag, f.attrs);
  checkChildren(f.tag, f.children, depth2);
}
function checkAttrs(tag, attrs) {
  if (attrs === void 0) return;
  if (typeof attrs !== "object" || attrs === null)
    throw new TypeError(`<${tag}> has attrs that are not an object`);
  for (const name of Object.keys(attrs))
    if (!isAllowedAttr(name))
      throw new TypeError(`${name} on <${tag}> is not an allowed attribute`);
}
function checkChildren(tag, children, depth2) {
  if (children === void 0) return;
  if (!Array.isArray(children)) throw new TypeError(`<${tag}> has children that are not an array`);
  for (const child of children)
    if (typeof child !== "string") checkFragment(child, depth2 + 1);
}
function describe(f) {
  if (f === null || typeof f !== "object") return String(f);
  return typeof f.tag === "string" ? `<${f.tag}>` : "an element without a tag";
}
function guarded(plugin, provider) {
  const { open, close, pattern, box } = provider;
  if (typeof box !== "function" || !(pattern instanceof RegExp || open && close && typeof open === "string" && typeof close === "string"))
    throw new TypeError(
      `Extension "${plugin.id}": an inline provider needs open and close strings or a pattern, and box()`
    );
  return {
    ...provider,
    box: (source, request) => {
      try {
        const b = provider.box(source, request);
        return b && checkBox(b);
      } catch (e) {
        throw failed(plugin, "inline", e);
      }
    }
  };
}
function checkOutline(plugin, o) {
  if (o === void 0) return void 0;
  const d = o;
  if (typeof d !== "object" || d === null || typeof d.active !== "function" || typeof d.draw !== "function")
    throw new TypeError(`Extension "${plugin.id}": outline needs active() and draw()`);
  return d;
}
function guardedOutline(plugin, drawer, ctx) {
  const active = {
    id: plugin.id,
    wrote: false,
    // In the literal, not assigned after: V8 allocates a function literal assigned straight to a
    // property in old space, where it keeps this render alive until the next full GC.
    draw: (role, tag, attrs, w) => {
      let depth2 = 0;
      let live = true;
      const alive = () => {
        if (!live) throw new TypeError("an outline sink was used after its draw() returned");
        active.wrote = true;
      };
      const sink = {
        open(t, a) {
          alive();
          if (t !== "g")
            throw new TypeError(`an outline sink opens <g> only, not <${String(t)}>`);
          w.open(t, a);
          depth2++;
        },
        leaf(t, a) {
          alive();
          if (t !== "path")
            throw new TypeError(
              `an outline sink writes <path> leaves only, not <${String(t)}>`
            );
          w.leaf(t, a);
        },
        close() {
          alive();
          if (depth2 === 0) throw new TypeError("an outline sink close() without its open()");
          depth2--;
          w.close();
        },
        path: () => w.path()
      };
      try {
        const drawn = drawer.draw(role, tag, attrs, sink, ctx);
        if (typeof drawn !== "boolean")
          throw new TypeError(`draw() must return a boolean, got ${typeof drawn}`);
        if (depth2 !== 0) throw new TypeError(`draw() returned with ${depth2} <g> still open`);
        return drawn;
      } catch (e) {
        throw failed(plugin, "outline", e);
      } finally {
        live = false;
      }
    }
  };
  return active;
}
var providesResource = (provided, needed) => provided.kind === needed.kind && (provided.name === needed.name || provided.name === "*");
function checkResources(plugin, r) {
  if (r === void 0) return void 0;
  const res = r;
  if (typeof res !== "object" || res === null || !Array.isArray(res.provides) || typeof res.missing !== "function" || typeof res.load !== "function")
    throw new TypeError(`Extension "${plugin.id}": resources needs provides, missing() and load()`);
  return res;
}
function checkProvider(plugin, hook, method) {
  const provider = plugin[hook];
  if (provider && typeof provider[method] !== "function")
    throw new TypeError(`Extension "${plugin.id}": ${hook} needs a ${method}() function`);
}
function setLabelBoxer(list, spans2, context) {
  const labellers = list.filter((p) => p.label);
  if (!labellers[0] || !spans2) return;
  spans2.boxer = labelBoxer(labellers, context);
}
function labelBoxer(labellers, context) {
  return (raw, request) => {
    for (const p of labellers) {
      try {
        const box = p.label.box(raw, request, context(p));
        if (box) return checkBox(box);
      } catch (e) {
        throw failed(p, "label", e);
      }
    }
    return void 0;
  };
}
function need(plugin, resources, resource) {
  return {
    resource,
    load: () => Promise.resolve().then(() => resources.load(resource)).catch((e) => {
      throw failed(plugin, "resources", e);
    })
  };
}
var HookRunner = class {
  list = [];
  providers = /* @__PURE__ */ new Map();
  /** Each extension's `resources`, checked once at registration. */
  loaders = /* @__PURE__ */ new Map();
  /** Each extension's outline drawer, checked once at registration. */
  drawers = /* @__PURE__ */ new Map();
  /** Adds an extension, or replaces the one with the same id in place (keeping its order). */
  register(plugin) {
    if (typeof plugin.id !== "string" || plugin.id === "")
      throw new TypeError("An extension plugin needs a non-empty string id");
    const inline = plugin.inline ?? [];
    if (!Array.isArray(inline))
      throw new TypeError(`Extension "${plugin.id}": inline must be an array of providers`);
    const providers = inline.map((p) => guarded(plugin, p));
    const resources = checkResources(plugin, plugin.resources);
    checkProvider(plugin, "glyphs", "glyph");
    checkProvider(plugin, "label", "box");
    const drawer = checkOutline(plugin, plugin.outline);
    const at = this.list.findIndex((p) => p.id === plugin.id);
    if (at >= 0) {
      this.providers.delete(this.list[at]);
      this.loaders.delete(this.list[at]);
      this.drawers.delete(this.list[at]);
      this.list[at] = plugin;
    } else this.list.push(plugin);
    this.providers.set(plugin, providers);
    if (resources) this.loaders.set(plugin, resources);
    if (drawer) this.drawers.set(plugin, drawer);
  }
  /**
   * What the registered extensions report missing for `parse` (R-API-2, D178), in registration
   * order, each with its loader. A resource an extension does not provide is an error, except an
   * `iconPack`, which `request.iconPacks` loads (D294): loading an unregistered or `ready` pack
   * does nothing, and a `failed` one runs its loader again.
   */
  resources(parse, request) {
    return this.list.flatMap((p) => {
      const resources = this.loaders.get(p);
      if (!resources) return [];
      try {
        return resources.missing(parse, request).map((r) => {
          if (r.kind === "iconPack")
            return { resource: r, load: () => request.iconPacks.load(r.name) };
          if (!resources.provides.some((q) => providesResource(q, r)))
            throw new TypeError(
              `missing() reported ${r.kind} "${r.name}", which it does not provide`
            );
          return need(p, resources, r);
        });
      } catch (e) {
        throw failed(p, "resources", e);
      }
    });
  }
  /** Every resource of `kind` the registered extensions provide, for `preload`. */
  provided(kind) {
    return this.list.flatMap((p) => {
      const resources = this.loaders.get(p);
      if (!resources) return [];
      return resources.provides.filter((r) => r.kind === kind && r.name !== "*").map((r) => need(p, resources, r));
    });
  }
  /** Every extension's inline-box providers, in registration order (D177). */
  inline() {
    return this.list.flatMap((p) => this.providers.get(p) ?? []);
  }
  /**
   * One render's `RenderContext.icon` (D293), or `undefined` when no extension has `glyphs`. It
   * asks each extension in registration order and returns the first glyph, checked (its size is
   * the provider's to honour); else `null` when one reported the name unresolved; else, for a
   * caller that asks (`pending: true`), `'pending'` when one has it as a placeholder. `spans`
   * gives the render's once-per-render warnings and scratch (`InlineSpans`).
   */
  icon(spans2, iconPacks) {
    const list = this.list.filter((p) => p.glyphs);
    if (!list[0]) return void 0;
    const { warn, scratch: scratch2 } = spans2;
    const lookup = (name, size, options) => {
      const { pending: asked, ...rest } = options ?? {};
      const request = { ...rest, size, warn, iconPacks, scratch: scratch2 };
      let unresolved = false;
      let pending;
      for (const p of list) {
        try {
          const glyph = p.glyphs.glyph(name, request);
          if (glyph === "pending") pending = asked;
          else if (glyph) return checkFragment(glyph), glyph;
          else if (glyph === null) unresolved = true;
        } catch (e) {
          throw failed(p, "glyphs", e);
        }
      }
      if (unresolved) return null;
      return pending ? "pending" : void 0;
    };
    return lookup;
  }
  get size() {
    return this.list.length;
  }
  /**
   * Whether an extension reads the AST (DESIGN §4.2): a `postParse` hook needs the full parse,
   * and the drawn elements' `data-ast` to find the AST nodes' elements again.
   */
  get readsAst() {
    return this.list.some((p) => typeof p.postParse === "function");
  }
  /** Every claim of every extension, for `DiagramParseContext.claims`. */
  claims() {
    return [...new Set(this.list.flatMap((p) => p.claims ?? []))];
  }
  /** The hooks of one render with `ctx`; `diagram` is the diagram plugin id. */
  start(ctx, diagram) {
    const list = [...this.list];
    const contexts = /* @__PURE__ */ new Map();
    const states = /* @__PURE__ */ new Map();
    const stateOf = (p) => {
      let s = states.get(p);
      if (!s) states.set(p, s = {});
      return s;
    };
    const context = (p) => {
      let c = contexts.get(p);
      if (!c) contexts.set(p, c = Object.freeze({ ...ctx, diagram, state: stateOf(p) }));
      return c;
    };
    const each = (hook, value, call) => {
      for (const p of list) {
        if (typeof p[hook] !== "function") continue;
        try {
          value = call(p, value);
        } catch (e) {
          throw failed(p, hook, e);
        }
      }
      return value;
    };
    setLabelBoxer(list, ctx.inline, context);
    const owner = list.find((p) => this.drawers.has(p));
    let outline = owner === void 0 ? void 0 : null;
    const activeOutline = () => {
      if (outline !== null) return outline;
      const p = owner;
      const drawer = this.drawers.get(p);
      const c = context(p);
      let on2;
      try {
        on2 = drawer.active(c);
        if (typeof on2 !== "boolean")
          throw new TypeError(`active() must return a boolean, got ${typeof on2}`);
      } catch (e) {
        throw failed(p, "outline", e);
      }
      outline = on2 ? guardedOutline(p, drawer, c) : void 0;
      return outline;
    };
    return {
      editsTree: list.some((p) => typeof p.postRender === "function"),
      mounts: list.some((p) => typeof p.afterMount === "function"),
      postParse: (ast) => each("postParse", ast, (p, a) => {
        const out = p.postParse(a, context(p));
        if (typeof out !== "object" || out === null || typeof out.type !== "string")
          throw new TypeError("postParse must return an AST node");
        return out;
      }),
      postLayout: (laidOut2) => each("postLayout", laidOut2, (p, l) => {
        const out = p.postLayout(l, context(p));
        if (typeof out !== "object" || out === null || out.kind !== l.kind)
          throw new TypeError(
            `postLayout must return the kind it was given ("${l.kind}"), got "${out?.kind}"`
          );
        if (out.diagram !== l.diagram)
          throw new TypeError("postLayout must not change the diagram id");
        if (out.units !== l.units) throw new TypeError("postLayout must not change the units");
        return out;
      }),
      postRender: (tree) => void each("postRender", tree, (p, t) => {
        p.postRender(t, context(p));
        return t;
      }),
      afterMount: (el, result, mount) => void each("afterMount", el, (p, e) => {
        p.afterMount(e, result, stateOf(p), mount);
        return e;
      }),
      outline: activeOutline
    };
  }
};

// core/src/pipeline/manifest.ts
var FORMATS = /* @__PURE__ */ new Set(["svg", "ascii"]);
var RE_ID = /^[a-z][a-z0-9-]*$/i;
var RE_LAYOUT = /^[a-z][a-z0-9.-]*$/i;
var fail = (why2) => {
  throw new TypeError(`Invalid mermaid plugin manifest: ${why2}`);
};
var optionalString = (m, key) => {
  const v = m[key];
  if (v !== void 0 && (typeof v !== "string" || v === "")) fail(`"${key}" must be a string`);
  return v;
};
function readManifest(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return fail("expected an object");
  const m = value;
  if (m.plugin === "layout") return readLayout(m);
  const id = m.id;
  if (typeof id !== "string" || !RE_ID.test(id)) return fail('"id" must be a plugin id');
  const entry = optionalString(m, "entry");
  const exp = optionalString(m, "export");
  const common = {
    id,
    ...entry !== void 0 ? { entry } : {},
    ...exp !== void 0 ? { export: exp } : {}
  };
  if (m.plugin === "extension") {
    if (m.detector !== void 0) fail(`extension "${id}" must not have a detector`);
    if (m.formats !== void 0) fail(`extension "${id}" has no formats`);
    if (m.ascii !== void 0) fail(`extension "${id}" has no ascii entry`);
    return { plugin: "extension", ...common };
  }
  if (m.plugin !== "diagram") return fail('"plugin" must be "diagram", "extension" or "layout"');
  const formats = m.formats ?? ["svg"];
  if (!Array.isArray(formats) || formats.length === 0)
    fail(`"formats" of "${id}" must be a non-empty array`);
  for (const f of formats)
    if (typeof f !== "string" || !FORMATS.has(f)) fail(`unknown format ${JSON.stringify(f)}`);
  const detector = optionalString(m, "detector");
  const ascii = optionalString(m, "ascii");
  if (ascii !== void 0 && !formats.includes("ascii"))
    fail(`"${id}" has an ascii entry but no "ascii" in formats`);
  return {
    plugin: "diagram",
    ...common,
    formats: [...new Set(formats)],
    ...detector !== void 0 ? { detector } : {},
    ...ascii !== void 0 ? { ascii } : {}
  };
}
function readLayout(m) {
  const id = m.id;
  if (id !== void 0 && (typeof id !== "string" || !RE_ID.test(id)))
    fail('"id" must be a plugin id');
  const names = m.names;
  if (!Array.isArray(names) || names.length === 0)
    fail('"names" of a layout must be a non-empty array');
  for (const n of names) {
    if (typeof n !== "string" || !RE_LAYOUT.test(n))
      fail(`layout name ${JSON.stringify(n)} is not a name`);
    if (n === "layered" || n === "dagre") fail(`layout name "${n}" is built in`);
  }
  const entry = optionalString(m, "entry");
  if (entry === void 0) fail('a layout needs an "entry"');
  for (const key of ["detector", "formats", "ascii"])
    if (m[key] !== void 0) fail(`a layout has no "${key}"`);
  const exp = optionalString(m, "export");
  const config = optionalString(m, "config");
  const supports = offered(m.supports);
  return {
    plugin: "layout",
    ...id !== void 0 ? { id } : {},
    names: [...new Set(names)],
    entry,
    ...exp !== void 0 ? { export: exp } : {},
    ...config !== void 0 ? { config } : {},
    ...supports !== void 0 ? { supports } : {}
  };
}
function offered(offers) {
  if (offers === void 0) return void 0;
  if (!Array.isArray(offers) || offers.some((v) => typeof v !== "string"))
    fail('"supports" must be an array of strings');
  return [...new Set(offers)].filter((v) => v === "pin");
}

// core/src/config/freeze.ts
function deepFreeze(value) {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }
  }
  return value;
}

// core/src/config/generated/defaults.ts
var CORE_DEFAULTS = {
  "theme": "default",
  "layout": "layered",
  "lineHops": false,
  "maxTextSize": 5e4,
  "maxEdges": 5e3,
  "darkMode": false,
  "imageLabels": false,
  "fontFamily": 'Arimo, Arial, "Liberation Sans", Helvetica, sans-serif',
  "logLevel": 5,
  "securityLevel": "strict",
  "startOnLoad": false,
  "arrowMarkerAbsolute": false,
  "secure": [
    "secure",
    "securityLevel",
    "startOnLoad",
    "maxTextSize",
    "suppressErrorRendering",
    "maxEdges"
  ],
  "legacyMathML": false,
  "forceLegacyMathML": false,
  "deterministicIds": false,
  "swimlane": {
    "useMaxWidth": true,
    "theme": "default",
    "layout": "swimlane",
    "lineHops": "arc",
    "ignoreCrossLaneEdges": true,
    "optimizeRanksByCrossings": true,
    "automaticLaneOrdering": false
  },
  "markdownAutoWrap": true,
  "markdownAlwaysOn": false,
  "suppressErrorRendering": false
};

// core/src/config/generated/keys.ts
var D_BaseDiagramConfig = { "useWidth": 0, "useMaxWidth": 0, "theme": 0, "look": 0, "layout": 0, "markdownAlwaysOn": 0 };
var D_FlowchartDiagramConfig = { ...D_BaseDiagramConfig, "titleTopMargin": 0, "subGraphTitleMargin": { "top": 0, "bottom": 0 }, "groupTitlePosition": 0, "arrowMarkerAbsolute": 0, "diagramPadding": 0, "htmlLabels": "removed", "nodeSpacing": 0, "rankSpacing": 0, "curve": 0, "padding": 0, "wrappingWidth": 0, "minNodeWidth": 0, "stepDuration": 0, "stepNumbers": 0, "inheritDir": 0 };
var D_SwimlaneDiagramConfig = { ...D_BaseDiagramConfig, "lineHops": "open", "curve": 0, "ignoreCrossLaneEdges": 0, "optimizeRanksByCrossings": 0, "automaticLaneOrdering": 0 };
var D_AgentflowDiagramConfig = { ...D_BaseDiagramConfig, "curve": 0, "groupTitlePosition": 0, "titleTopMargin": 0, "diagramPadding": 0, "nodeSpacing": 0, "rankSpacing": 0, "wrappingWidth": 0, "minNodeWidth": 0 };
var D_SequenceDiagramConfig = { ...D_BaseDiagramConfig, "arrowMarkerAbsolute": 0, "hideUnusedParticipants": 0, "activationWidth": 0, "diagramMarginX": 0, "diagramMarginY": 0, "actorMargin": 0, "width": 0, "height": 0, "boxMargin": 0, "boxTextMargin": 0, "noteMargin": 0, "messageMargin": 0, "messageAlign": 0, "mirrorActors": 0, "forceMenus": 0, "bottomMarginAdj": 0, "rightAngles": 0, "showSequenceNumbers": 0, "actorFontSize": 0, "actorFontFamily": 0, "actorFontWeight": 0, "noteFontSize": 0, "noteFontFamily": 0, "noteFontWeight": 0, "noteAlign": 0, "messageFontSize": 0, "messageFontFamily": 0, "messageFontWeight": 0, "wrap": 0, "wrapPadding": 0, "labelBoxWidth": 0, "labelBoxHeight": 0, "messageFont": "open", "noteFont": "open", "actorFont": "open" };
var D_GanttDiagramConfig = { ...D_BaseDiagramConfig, "titleTopMargin": 0, "barHeight": 0, "barGap": 0, "topPadding": 0, "rightPadding": 0, "leftPadding": 0, "gridLineStartPadding": 0, "fontSize": 0, "sectionFontSize": 0, "numberSectionStyles": 0, "axisFormat": 0, "tickInterval": 0, "topAxis": 0, "displayMode": 0, "weekday": 0 };
var D_JourneyDiagramConfig = { ...D_BaseDiagramConfig, "diagramMarginX": 0, "diagramMarginY": 0, "leftMargin": 0, "maxLabelWidth": 0, "width": 0, "height": 0, "boxMargin": 0, "boxTextMargin": 0, "noteMargin": 0, "messageMargin": 0, "messageAlign": 0, "bottomMarginAdj": 0, "rightAngles": 0, "taskFontSize": 0, "taskFontFamily": 0, "taskMargin": 0, "activationWidth": 0, "textPlacement": 0, "actorColours": 0, "sectionFills": "removed", "sectionColours": 0, "titleColor": 0, "titleFontFamily": 0, "titleFontSize": 0 };
var D_TimelineDiagramConfig = { ...D_BaseDiagramConfig, "diagramMarginX": 0, "diagramMarginY": 0, "leftMargin": 0, "width": 0, "height": 0, "padding": 0, "boxMargin": 0, "boxTextMargin": 0, "noteMargin": 0, "messageMargin": 0, "messageAlign": 0, "bottomMarginAdj": 0, "rightAngles": 0, "taskFontSize": 0, "taskFontFamily": 0, "taskMargin": 0, "activationWidth": 0, "textPlacement": 0, "actorColours": 0, "sectionFills": "removed", "sectionColours": 0, "disableMulticolor": 0 };
var D_ClassDiagramConfig = { ...D_BaseDiagramConfig, "curve": 0, "groupTitlePosition": 0, "titleTopMargin": 0, "arrowMarkerAbsolute": 0, "dividerMargin": 0, "padding": 0, "textHeight": 0, "nodeSpacing": 0, "rankSpacing": 0, "diagramPadding": 0, "htmlLabels": "removed", "hideEmptyMembersBox": 0, "hierarchicalNamespaces": 0 };
var D_StateDiagramConfig = { ...D_BaseDiagramConfig, "wrappingWidth": 0, "minNodeWidth": 0, "curve": 0, "groupTitlePosition": 0, "titleTopMargin": 0, "arrowMarkerAbsolute": 0, "dividerMargin": 0, "sizeUnit": 0, "padding": 0, "textHeight": 0, "titleShift": 0, "noteMargin": 0, "nodeSpacing": 0, "rankSpacing": 0, "forkWidth": 0, "forkHeight": 0, "miniPadding": 0, "fontSizeFactor": 0, "fontSize": 0, "labelHeight": 0, "edgeLengthFactor": 0, "compositTitleSize": 0, "radius": 0 };
var D_ErDiagramConfig = { ...D_BaseDiagramConfig, "titleTopMargin": 0, "diagramPadding": 0, "layoutDirection": 0, "minEntityWidth": 0, "minEntityHeight": 0, "entityPadding": 0, "wrappingWidth": 0, "nodeSpacing": 0, "rankSpacing": 0, "stroke": 0, "fill": 0, "fontSize": 0, "groupTitlePosition": 0 };
var D_PieDiagramConfig = { ...D_BaseDiagramConfig, "textPosition": 0, "donutHole": 0, "legendPosition": 0, "highlightSlice": 0 };
var D_QuadrantChartConfig = { ...D_BaseDiagramConfig, "chartWidth": 0, "chartHeight": 0, "titleFontSize": 0, "titlePadding": 0, "quadrantPadding": 0, "xAxisLabelPadding": 0, "yAxisLabelPadding": 0, "xAxisLabelFontSize": 0, "yAxisLabelFontSize": 0, "quadrantLabelFontSize": 0, "quadrantTextTopPadding": 0, "pointTextPadding": 0, "pointLabelFontSize": 0, "pointRadius": 0, "xAxisPosition": 0, "yAxisPosition": 0, "quadrantInternalBorderStrokeWidth": 0, "quadrantExternalBorderStrokeWidth": 0 };
var D_XYChartAxisConfig = { "$ref": 0, "showLabel": 0, "labelFontSize": 0, "labelPadding": 0, "showTitle": 0, "titleFontSize": 0, "titlePadding": 0, "showTick": 0, "tickLength": 0, "tickWidth": 0, "showAxisLine": 0, "axisLineWidth": 0, "labelRotation": 0 };
var D_XYChartConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "titleFontSize": 0, "titlePadding": 0, "showDataLabel": 0, "showDataLabelOutsideBar": 0, "showTitle": 0, "showLegend": 0, "legendFontSize": 0, "legendPadding": 0, "xAxis": D_XYChartAxisConfig, "yAxis": D_XYChartAxisConfig, "chartOrientation": "open", "plotReservedSpacePercent": 0 };
var D_RequirementDiagramConfig = { ...D_BaseDiagramConfig, "rect_fill": 0, "text_color": 0, "rect_border_size": 0, "rect_border_color": 0, "rect_min_width": 0, "rect_min_height": 0, "curve": 0, "fontSize": 0, "rect_padding": 0, "line_height": 0 };
var D_ArchitectureDiagramConfig = { ...D_BaseDiagramConfig, "padding": 0, "iconSize": 0, "fontSize": 0, "randomize": 0, "nodeSeparation": 0, "idealEdgeLengthMultiplier": 0, "edgeElasticity": 0, "numIter": 0, "seed": 0 };
var D_MindmapDiagramConfig = { ...D_BaseDiagramConfig, "colorBy": 0, "padding": 0, "maxNodeWidth": 0, "layoutAlgorithm": 0 };
var D_IshikawaDiagramConfig = { ...D_BaseDiagramConfig, "diagramPadding": 0 };
var D_TreemapDiagramConfig = { ...D_BaseDiagramConfig, "padding": 0, "diagramPadding": 0, "showValues": 0, "nodeWidth": 0, "nodeHeight": 0, "borderWidth": 0, "valueFontSize": 0, "labelFontSize": 0, "valueFormat": 0 };
var D_KanbanDiagramConfig = { ...D_BaseDiagramConfig, "padding": 0, "sectionWidth": 0, "ticketBaseUrl": 0 };
var D_NodeLabel = { "width": 0, "height": 0, "x": 0, "y": 0 };
var D_GitGraphDiagramConfig = { ...D_BaseDiagramConfig, "titleTopMargin": 0, "diagramPadding": 0, "nodeLabel": { ...D_NodeLabel }, "mainBranchName": 0, "mainBranchOrder": 0, "showCommitLabel": 0, "showBranches": 0, "rotateCommitLabel": 0, "parallelCommits": 0, "arrowMarkerAbsolute": 0 };
var D_C4DiagramConfig = { ...D_BaseDiagramConfig, "diagramMarginX": 0, "diagramMarginY": 0, "c4ShapeMargin": 0, "c4ShapePadding": 0, "width": 0, "height": 0, "boxMargin": 0, "c4ShapeInRow": 0, "nextLinePaddingX": 0, "c4BoundaryInRow": 0, "personFontSize": 0, "personFontFamily": 0, "personFontWeight": 0, "external_personFontSize": 0, "external_personFontFamily": 0, "external_personFontWeight": 0, "systemFontSize": 0, "systemFontFamily": 0, "systemFontWeight": 0, "external_systemFontSize": 0, "external_systemFontFamily": 0, "external_systemFontWeight": 0, "system_dbFontSize": 0, "system_dbFontFamily": 0, "system_dbFontWeight": 0, "external_system_dbFontSize": 0, "external_system_dbFontFamily": 0, "external_system_dbFontWeight": 0, "system_queueFontSize": 0, "system_queueFontFamily": 0, "system_queueFontWeight": 0, "external_system_queueFontSize": 0, "external_system_queueFontFamily": 0, "external_system_queueFontWeight": 0, "boundaryFontSize": 0, "boundaryFontFamily": 0, "boundaryFontWeight": 0, "messageFontSize": 0, "messageFontFamily": 0, "messageFontWeight": 0, "containerFontSize": 0, "containerFontFamily": 0, "containerFontWeight": 0, "external_containerFontSize": 0, "external_containerFontFamily": 0, "external_containerFontWeight": 0, "container_dbFontSize": 0, "container_dbFontFamily": 0, "container_dbFontWeight": 0, "external_container_dbFontSize": 0, "external_container_dbFontFamily": 0, "external_container_dbFontWeight": 0, "container_queueFontSize": 0, "container_queueFontFamily": 0, "container_queueFontWeight": 0, "external_container_queueFontSize": 0, "external_container_queueFontFamily": 0, "external_container_queueFontWeight": 0, "componentFontSize": 0, "componentFontFamily": 0, "componentFontWeight": 0, "external_componentFontSize": 0, "external_componentFontFamily": 0, "external_componentFontWeight": 0, "component_dbFontSize": 0, "component_dbFontFamily": 0, "component_dbFontWeight": 0, "external_component_dbFontSize": 0, "external_component_dbFontFamily": 0, "external_component_dbFontWeight": 0, "component_queueFontSize": 0, "component_queueFontFamily": 0, "component_queueFontWeight": 0, "external_component_queueFontSize": 0, "external_component_queueFontFamily": 0, "external_component_queueFontWeight": 0, "wrap": 0, "wrapPadding": 0, "person_bg_color": 0, "person_border_color": 0, "external_person_bg_color": 0, "external_person_border_color": 0, "system_bg_color": 0, "system_border_color": 0, "system_db_bg_color": 0, "system_db_border_color": 0, "system_queue_bg_color": 0, "system_queue_border_color": 0, "external_system_bg_color": 0, "external_system_border_color": 0, "external_system_db_bg_color": 0, "external_system_db_border_color": 0, "external_system_queue_bg_color": 0, "external_system_queue_border_color": 0, "container_bg_color": 0, "container_border_color": 0, "container_db_bg_color": 0, "container_db_border_color": 0, "container_queue_bg_color": 0, "container_queue_border_color": 0, "external_container_bg_color": 0, "external_container_border_color": 0, "external_container_db_bg_color": 0, "external_container_db_border_color": 0, "external_container_queue_bg_color": 0, "external_container_queue_border_color": 0, "component_bg_color": 0, "component_border_color": 0, "component_db_bg_color": 0, "component_db_border_color": 0, "component_queue_bg_color": 0, "component_queue_border_color": 0, "external_component_bg_color": 0, "external_component_border_color": 0, "external_component_db_bg_color": 0, "external_component_db_border_color": 0, "external_component_queue_bg_color": 0, "external_component_queue_border_color": 0, "personFont": "open", "external_personFont": "open", "systemFont": "open", "external_systemFont": "open", "system_dbFont": "open", "external_system_dbFont": "open", "system_queueFont": "open", "external_system_queueFont": "open", "containerFont": "open", "external_containerFont": "open", "container_dbFont": "open", "external_container_dbFont": "open", "container_queueFont": "open", "external_container_queueFont": "open", "componentFont": "open", "external_componentFont": "open", "component_dbFont": "open", "external_component_dbFont": "open", "component_queueFont": "open", "external_component_queueFont": "open", "boundaryFont": "open", "messageFont": "open" };
var D_C4BetaDiagramConfig = { ...D_BaseDiagramConfig, "diagramPadding": 0, "showStereotypes": 0, "hideStereotypes": 0, "personWrappingWidth": 0 };
var D_SankeyDiagramConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "linkColor": "open", "nodeAlignment": 0, "showValues": 0, "prefix": 0, "suffix": 0, "nodeWidth": 0, "nodePadding": 0, "labelStyle": 0, "nodeColors": "open" };
var D_PacketDiagramConfig = { ...D_BaseDiagramConfig, "rowHeight": 0, "bitWidth": 0, "bitsPerRow": 0, "showBits": 0, "bitOrder": 0, "paddingX": 0, "paddingY": 0 };
var D_BlockDiagramConfig = { ...D_BaseDiagramConfig, "padding": 0 };
var D_EventModelingDiagramConfig = { ...D_BaseDiagramConfig, "padding": 0, "curve": 0, "rowHeight": 0 };
var D_TreeViewDiagramConfig = { ...D_BaseDiagramConfig, "rowIndent": 0, "paddingX": 0, "paddingY": 0, "lineThickness": 0, "showIcons": 0, "defaultIconPack": 0, "filenameIcons": "open", "extensionIcons": "open" };
var D_RadarDiagramConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "marginTop": 0, "marginRight": 0, "marginBottom": 0, "marginLeft": 0, "axisScaleFactor": 0, "axisLabelFactor": 0, "curveTension": 0 };
var D_UsecaseDiagramConfig = { ...D_BaseDiagramConfig, "wrappingWidth": 0, "minNodeWidth": 0, "curve": 0, "actorFontSize": 0, "actorFontFamily": 0, "actorFontWeight": 0, "usecaseFontSize": 0, "usecaseFontFamily": 0, "usecaseFontWeight": 0, "nodeSpacing": 0, "rankSpacing": 0, "diagramPadding": 0, "colorScheme": 0 };
var D_VennDiagramConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "padding": 0, "useDebugLayout": 0 };
var D_WardleyDiagramConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "padding": 0, "nodeRadius": 0, "nodeLabelOffset": 0, "axisFontSize": 0, "labelFontSize": 0, "showGrid": 0 };
var D_CynefinDiagramConfig = { ...D_BaseDiagramConfig, "width": 0, "height": 0, "padding": 0, "showDomainDescriptions": 0, "boundaryAmplitude": 0, "seed": 0 };
var D_RailroadDiagramConfig = { ...D_BaseDiagramConfig, "compactMode": 0, "padding": 0, "verticalSeparation": 0, "horizontalSeparation": 0, "arcRadius": 0, "fontSize": 0, "fontFamily": 0, "terminalFill": 0, "terminalStroke": 0, "terminalTextColor": 0, "nonTerminalFill": 0, "nonTerminalStroke": 0, "nonTerminalTextColor": 0, "lineColor": 0, "strokeWidth": 0, "markerFill": 0, "commentFill": 0, "commentStroke": 0, "commentTextColor": 0, "specialFill": 0, "specialStroke": 0, "ruleNameColor": 0, "showMarkers": 0, "markerRadius": 0 };
var D_JsonDiagramConfig = { "maxValueWidth": 0, "collapseDepth": 0, "useMaxWidth": 0 };
var D_ZenumlDiagramConfig = { "useMaxWidth": 0, "mirrorActors": 0, "actorMargin": 0, "showSequenceNumbers": 0, "markdownAlwaysOn": 0 };
var KEY_TREE = { "theme": 0, "themeVariables": "open", "themeCSS": "removed", "look": 0, "layout": 0, "lineHops": 0, "curve": 0, "groupTitlePosition": 0, "maxTextSize": 0, "maxEdges": 0, "ascii": { "charset": 0, "padding": 0, "maxWidth": 0 }, "darkMode": 0, "htmlLabels": "removed", "imageLabels": 0, "fontFamily": 0, "altFontFamily": 0, "logLevel": 0, "securityLevel": 0, "startOnLoad": 0, "arrowMarkerAbsolute": 0, "secure": 0, "legacyMathML": 0, "forceLegacyMathML": 0, "deterministicIds": 0, "deterministicIDSeed": 0, "flowchart": D_FlowchartDiagramConfig, "swimlane": D_SwimlaneDiagramConfig, "agentflow": D_AgentflowDiagramConfig, "sequence": D_SequenceDiagramConfig, "gantt": D_GanttDiagramConfig, "journey": D_JourneyDiagramConfig, "timeline": D_TimelineDiagramConfig, "class": D_ClassDiagramConfig, "state": D_StateDiagramConfig, "er": D_ErDiagramConfig, "pie": D_PieDiagramConfig, "quadrantChart": D_QuadrantChartConfig, "xyChart": D_XYChartConfig, "requirement": D_RequirementDiagramConfig, "architecture": D_ArchitectureDiagramConfig, "mindmap": D_MindmapDiagramConfig, "ishikawa": D_IshikawaDiagramConfig, "treemap": D_TreemapDiagramConfig, "kanban": D_KanbanDiagramConfig, "gitGraph": D_GitGraphDiagramConfig, "c4": D_C4DiagramConfig, "c4beta": D_C4BetaDiagramConfig, "sankey": D_SankeyDiagramConfig, "packet": D_PacketDiagramConfig, "block": D_BlockDiagramConfig, "eventmodeling": D_EventModelingDiagramConfig, "treeView": D_TreeViewDiagramConfig, "radar": D_RadarDiagramConfig, "usecase": D_UsecaseDiagramConfig, "venn": D_VennDiagramConfig, "wardley-beta": D_WardleyDiagramConfig, "cynefin": D_CynefinDiagramConfig, "railroad": D_RailroadDiagramConfig, "json": D_JsonDiagramConfig, "zenuml": D_ZenumlDiagramConfig, "dompurifyConfig": "removed", "wrap": 0, "fontSize": 0, "markdownAutoWrap": 0, "markdownAlwaysOn": 0, "suppressErrorRendering": 0 };
var KEY_NOTES = {
  "themeCSS": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "v13 output carries no author stylesheet (R-SEC-2).",
    "replacement": "`themeVariables`, or `--mermaid-*` CSS variables set by the host page"
  },
  "htmlLabels": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "Core draws labels as SVG text only (D5).",
    "replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
  },
  "flowchart.htmlLabels": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "Core draws labels as SVG text only (D5).",
    "replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
  },
  "journey.sectionFills": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "v12's theme rules hid it.",
    "replacement": "`fillType<n>`, n 0 to 7"
  },
  "timeline.sectionFills": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "v12 never read it.",
    "replacement": "`cScale<n>`, `mainBkg` or `borderColorArray` by theme"
  },
  "class.htmlLabels": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "Core draws labels as SVG text only (D5).",
    "replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
  },
  "dompurifyConfig": {
    "status": "removed",
    "since": "13.0.0",
    "reason": "v13 has no HTML sanitizer: output is safe by construction (R-SEC-1).",
    "replacement": "none"
  }
};

// core/src/config/secure.ts
var INTEGRATOR_ONLY_KEYS = Object.freeze([
  "secure",
  "securityLevel",
  "startOnLoad",
  "maxTextSize",
  "maxEdges",
  "suppressErrorRendering",
  "limits",
  "measurer",
  "deterministic",
  "idPrefix",
  "output",
  "linkSchemes",
  "imageLabels"
]);

// core/src/config/fragment.ts
var CORE_KEYS = new Set(Object.keys(KEY_TREE));
var SECURE = new Set(INTEGRATOR_ONLY_KEYS);
var RE_KEY = /^[A-Za-z_$][\w$-]*$/;
var POLLUTION = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function checkTree(tree, at, id) {
  if (tree === 0 || tree === "open" || tree === "removed" || tree === "moved") return;
  if (!isObject(tree)) throw new TypeError(`Config fragment "${id}": bad key tree at "${at}"`);
  for (const [k, child] of Object.entries(tree)) {
    if (POLLUTION.has(k)) throw new TypeError(`Config fragment "${id}": key "${k}" is not allowed`);
    checkTree(child, at === "" ? k : `${at}.${k}`, id);
  }
}
function checkPath(path, what, id) {
  const ok = typeof path === "string" && path.split(".").every((part2) => RE_KEY.test(part2) && !POLLUTION.has(part2));
  if (!ok) throw new TypeError(`Config fragment "${id}": alias ${what} must be a dotted key path`);
}
function checkFragment2(value, taken = /* @__PURE__ */ new Set()) {
  if (!isObject(value) || typeof value.id !== "string" || value.id === "")
    throw new TypeError("A config fragment needs a non-empty string id");
  const id = value.id;
  if (!isObject(value.keys)) throw new TypeError(`Config fragment "${id}": keys must be an object`);
  checkTree(value.keys, "", id);
  for (const key of Object.keys(value.keys))
    if (CORE_KEYS.has(key))
      throw new TypeError(`Config fragment "${id}": "${key}" is a core config key`);
  if (value.defaults !== void 0 && !isObject(value.defaults))
    throw new TypeError(`Config fragment "${id}": defaults must be an object`);
  for (const key of Object.keys(value.defaults ?? {}))
    if (!Object.hasOwn(value.keys, key))
      throw new TypeError(`Config fragment "${id}": default "${key}" is not one of its keys`);
  if (value.aliases !== void 0) {
    if (!Array.isArray(value.aliases))
      throw new TypeError(`Config fragment "${id}": aliases must be an array`);
    for (const a of value.aliases) {
      if (!isObject(a)) throw new TypeError(`Config fragment "${id}": an alias must be an object`);
      checkPath(a.from, '"from"', id);
      checkPath(a.to, '"to"', id);
      for (const path of [a.from, a.to]) {
        const head = path.split(".")[0];
        if (SECURE.has(head))
          throw new TypeError(
            `Config fragment "${id}": no alias of "${head}", the integrator's key`
          );
      }
    }
  }
  if (value.themeVariables !== void 0) {
    if (!isObject(value.themeVariables))
      throw new TypeError(`Config fragment "${id}": themeVariables must be an object`);
    for (const [name, rule2] of Object.entries(value.themeVariables)) {
      if (typeof rule2 !== "string")
        throw new TypeError(`Config fragment "${id}": theme variable "${name}" needs a string`);
      if (taken.has(name) || POLLUTION.has(name))
        throw new TypeError(
          `Config fragment "${id}": theme variable "${name}" is core's; name the plugin's own`
        );
    }
  }
  return value;
}
function withFragments(tree, fragments) {
  const merged = (a, b) => {
    if (typeof a !== "object" || typeof b !== "object") return b;
    const out2 = { ...a };
    for (const [k, v] of Object.entries(b)) out2[k] = merged(out2[k], v);
    return out2;
  };
  const out = { ...tree };
  for (const f of fragments)
    for (const [k, v] of Object.entries(f.keys)) out[k] = merged(out[k], v);
  return out;
}
function applyAliases(input, aliases, keep = false) {
  let out;
  for (const a of aliases) {
    const from = a.from.split(".");
    const v = get(out ?? input, from);
    if (v === void 0 || a.when !== void 0 && v !== a.when) continue;
    out ??= copy(input);
    if (!keep) remove(out, from);
    assignAlias(out, a, v);
  }
  return out ?? input;
}
function assignAlias(out, a, v) {
  const to = a.to.split(".");
  if (get(out, to) !== void 0) return;
  const next = a.value === void 0 ? v : a.value;
  set(out, to, isObject(next) ? copy(next) : next);
}
function get(obj, path) {
  let at = obj;
  for (const p of path) {
    if (!isObject(at) || !Object.hasOwn(at, p)) return void 0;
    at = at[p];
  }
  return at;
}
function copy(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj))
    if (!POLLUTION.has(k)) out[k] = isObject(v) ? copy(v) : v;
  return out;
}
function remove(obj, path) {
  let at = obj;
  for (const p of path.slice(0, -1)) {
    const next = at[p];
    if (!isObject(next)) return;
    at = next;
  }
  delete at[path[path.length - 1]];
}
function set(obj, path, value) {
  let at = obj;
  for (const p of path.slice(0, -1)) {
    const next = at[p];
    at = at[p] = isObject(next) ? next : {};
  }
  at[path[path.length - 1]] = value;
}
function aliasSecured(a, covered, secure, initialize) {
  if (covered.has(a.from)) return true;
  if (!initialize) return false;
  const from = a.from.split(".");
  return secure.has(from[0]) && get(initialize, from) !== void 0;
}
function expandSecure(secure, aliases, initialize) {
  if (aliases.length === 0) return;
  const init = initialize ? applyAliases(initialize, aliases, true) : void 0;
  const covered = new Set(secure);
  let added = true;
  while (added) {
    added = false;
    for (const a of aliases) {
      const to = a.to.split(".")[0];
      if (secure.has(to) && covered.has(a.to) || !aliasSecured(a, covered, secure, init))
        continue;
      covered.add(a.to);
      covered.add(to);
      secure.add(to);
      added = true;
    }
  }
}

// core/src/config/resolve.ts
var POLLUTION_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var APPEARANCE = {
  theme: "string",
  layout: "string",
  markdownAlwaysOn: "boolean"
};
var APPEARANCE_KEYS = Object.keys(APPEARANCE);
var ignore = () => void 0;
var THEME_VARIABLE_VALUE = /^[\d "#%(),.;A-Za-z]+$/;
var COLOR_FUNCTION = /(?:^|,)\s*(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color(?:-mix)?|light-dark)\(/i;
var CSS_KEYS = ["themeCSS", "fontFamily", "altFontFamily"];
function resolveSite(defaults, initialize, pluginDefaults, options = {}) {
  const warn = options.warn ?? ignore;
  const looks = lookStripper(warn);
  const fragments = options.fragments ?? [];
  const aliases = fragments.flatMap((f) => f.aliases ?? []);
  const plugin = looks.strip(clone(pluginDefaults ?? {}));
  const tree = withFragments(KEY_TREE, fragments);
  for (const key of Object.keys(plugin)) {
    tree[key] ??= "open";
  }
  const coreDefaults = clone(defaults);
  for (const f of fragments) if (f.defaults) merge(coreDefaults, clone(f.defaults));
  const base = looks.strip(clone(coreDefaults));
  merge(base, plugin);
  const site = check(
    looks.strip(clone(applyAliases(initialize ?? {}, aliases)), "initialize"),
    tree,
    "initialize",
    warn
  );
  merge(base, site);
  const secure = /* @__PURE__ */ new Set([
    ...INTEGRATOR_ONLY_KEYS,
    ...stringList(base.secure),
    ...fragments.flatMap((f) => f.secure ?? [])
  ]);
  expandSecure(secure, aliases, initialize);
  const section = options.section ?? soleKey(plugin);
  const sections = [section ?? []].flat();
  const keys = sections[1] ? Object.keys(Object(tree[sections[0]])).filter(
    (k) => k !== "curve" && sections.every((s) => k in Object(tree[s]))
  ) : APPEARANCE_KEYS;
  const layers = {
    // A copy: `base` grew key by key and may hold its keys in V8's slow dictionary mode, which
    // every `resolveText` would pay for when it copies the base.
    base: deepFreeze({ ...base }),
    site: deepFreeze(site),
    plugin: deepFreeze(plugin),
    defaults: deepFreeze(looks.strip(coreDefaults)),
    keys,
    sections
  };
  return {
    plain: layered(layers, {}),
    ...layers,
    tree,
    secure,
    section,
    lookWarned: looks.warned(),
    aliases
  };
}
function resolveText(site, frontMatter, directives = [], options = {}) {
  const { under } = options;
  if (frontMatter === void 0 && directives.length === 0 && !under) return site.plain;
  const warn = options.warn ?? ignore;
  const looks = lookStripper(warn, site.lookWarned);
  const text = {};
  const sources = [
    [frontMatter, "frontMatter"],
    ...directives.map((d) => [d, "directive"])
  ];
  for (const [input, source] of sources) {
    if (!isObject(input)) {
      continue;
    }
    const rawAllowed = stripSecureKeys(input, site.secure, source, warn);
    const aliased = site.aliases.length > 0 ? applyAliases(rawAllowed, site.aliases) : rawAllowed;
    const allowed = aliased === rawAllowed ? rawAllowed : stripSecureKeys(aliased, site.secure, source, warn);
    const stripped = stripSecureAppearance(looks.strip(allowed, source), site, source, warn);
    merge(text, check(stripped, site.tree, source, warn));
  }
  if (typeof text.fontFamily === "string" && !site.secure.has("themeVariables")) {
    const vars = isObject(text.themeVariables) ? text.themeVariables : {};
    if (vars.fontFamily === void 0) {
      text.themeVariables = { ...vars, fontFamily: text.fontFamily };
    }
  }
  return layered(site, text, under);
}
function warnSecure(path, source, warn) {
  warn({
    code: "CONFIG_SECURE_KEY",
    path,
    source,
    message: `Config key "${path}" can only be set by the integrator, not by diagram text; ignored.`
  });
}
function stripSecureKeys(input, secure, source, warn) {
  const out = {};
  for (const [key, value] of Object.entries(input)) {
    if (POLLUTION_KEYS.has(key)) continue;
    if (secure.has(key)) {
      warnSecure(key, source, warn);
    } else {
      out[key] = value;
    }
  }
  return out;
}
function stripSecureAppearance(config, { sections, secure }, source, warn) {
  if (sections.length === 0) return config;
  const blocked = APPEARANCE_KEYS.filter((k) => secure.has(k));
  if (blocked.length === 0) return config;
  for (const section of sections) {
    const value = config[section];
    if (!isObject(value)) continue;
    let copy3;
    for (const k of blocked) {
      if (!Object.hasOwn(value, k)) continue;
      copy3 ??= { ...value };
      delete copy3[k];
      warnSecure(`${section}.${k}`, source, warn);
    }
    if (copy3 !== void 0) config[section] = copy3;
  }
  return config;
}
function layered(layers, text, under) {
  const config = { ...layers.base };
  if (under) merge(config, under);
  merge(config, text);
  resolveAppearance(config, [text, layers.site, layers.plugin, layers.defaults], layers);
  return deepFreeze(config);
}
function lookStripper(warn, already = false) {
  let warned = already;
  const report = (path, source) => {
    if (warned || source === void 0) {
      return;
    }
    warned = true;
    const note = KEY_NOTES.look;
    warn({
      code: "LOOK_REMOVED",
      path,
      source,
      message: [
        `Config key "${path}" is ignored: \`look\` was removed in ${note?.since ?? "v13"}.`,
        note?.replacement === void 0 ? void 0 : `Replacement: ${note.replacement}.`
      ].filter((s) => s !== void 0).join(" ")
    });
  };
  const strip = (config, source) => {
    if ("look" in config) {
      delete config.look;
      report("look", source);
    }
    for (const [key, value] of Object.entries(config)) {
      if (key !== "themeVariables" && isObject(value) && "look" in value) {
        const copy3 = { ...value };
        delete copy3.look;
        config[key] = copy3;
        report(`${key}.look`, source);
      }
    }
    return config;
  };
  return { strip, warned: () => warned };
}
function resolveAppearance(config, layers, { sections, keys }) {
  for (const key of keys) {
    const top2 = APPEARANCE[key];
    const value = appearanceOf(layers, sections, key, top2);
    if (value === void 0) continue;
    if (top2) config[key] = value;
    for (const s of sections) {
      const scoped = scopedOf(config, s);
      if ((sections[1] || scoped?.[key] !== void 0) && scoped?.[key] !== value)
        config[s] = { ...scoped, [key]: value };
    }
  }
}
function scopedOf(layer, s) {
  const value = layer[s];
  return isObject(value) ? value : void 0;
}
function appearanceOf(layers, sections, key, top2) {
  for (const layer of layers) {
    for (const s of sections) {
      const v = scopedOf(layer, s)?.[key];
      if (top2 ? typeof v === top2 : v !== void 0) return v;
    }
    if (top2 && typeof layer[key] === top2) return layer[key];
  }
  return void 0;
}
function check(input, tree, source, warn) {
  const fromText = source !== "initialize";
  const walkObject = (value, node, path) => {
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      if (POLLUTION_KEYS.has(key) || child === void 0 || child === null && !path.startsWith("grid.placements.")) {
        continue;
      }
      const at = path === "" ? key : `${path}.${key}`;
      const childNode = typeof node === "object" ? node[key] : "open";
      if (childNode === void 0) {
        warn({
          code: "CONFIG_UNKNOWN_KEY",
          path: at,
          source,
          message: fromText ? `Unknown config key "${at}"; ignored.` : `Unknown config key "${at}".`
        });
        if (!fromText) {
          out[key] = clone(child);
        }
        continue;
      }
      if (childNode === "removed" || childNode === "moved") {
        const note = KEY_NOTES[at];
        const moved = childNode === "moved";
        warn({
          code: moved ? "CONFIG_MOVED_KEY" : "CONFIG_REMOVED_KEY",
          path: at,
          source,
          message: [
            moved ? `Config key "${at}" moved to ${note?.movedTo ?? "another package"}.` : `Config key "${at}" was removed in ${note?.since ?? "v13"} and has no effect.`,
            note?.reason,
            note?.replacement === void 0 ? void 0 : `Replacement: ${note.replacement}.`
          ].filter((s) => s !== void 0).join(" ")
        });
        if (moved) {
          out[key] = clone(child);
        }
        continue;
      }
      const kept2 = walkValue(child, childNode, at, key);
      if (kept2 !== void 0) {
        out[key] = kept2 ?? NaN;
      }
    }
    return out;
  };
  const walkValue = (value, node, path, key) => {
    if (isObject(value)) {
      const out = walkObject(value, node, path);
      if (fromText && path === "themeVariables") {
        sanitizeThemeVariables(out, source, warn);
      }
      return out;
    }
    if (Array.isArray(value)) {
      return value.map((item, i) => walkValue(item, node, `${path}.${i}`, key));
    }
    if (fromText && typeof value === "string") {
      if (value.includes("<") || value.includes(">") || value.includes("url(data:")) {
        warn({
          code: "CONFIG_UNSAFE_VALUE",
          path,
          source,
          message: `Config value of "${path}" contains markup or a data URL; ignored.`
        });
        return void 0;
      }
      if (CSS_KEYS.some((css) => key.includes(css))) {
        return balancedCss(value);
      }
    }
    return value;
  };
  return isObject(input) ? walkObject(input, tree, "") : {};
}
function parenStep(d, closed, ch) {
  if (ch === "(") return closed ? -1 : d + 1;
  if (ch === ")") return d - 1;
  return d === 0 && closed && ch !== "," && ch > " " ? -1 : d;
}
function isColorFunction(value) {
  if (/[;:]/.test(value) || !COLOR_FUNCTION.test(value)) return false;
  let d = 0;
  let closed = false;
  for (const ch of value) {
    d = parenStep(d, closed, ch);
    if (d < 0) return false;
    closed = d === 0 && (ch === ")" || closed && ch !== ",");
  }
  return d === 0;
}
function sanitizeThemeVariables(out, source, warn) {
  for (const [name, v] of Object.entries(out)) {
    if (typeof v !== "string" || THEME_VARIABLE_VALUE.test(v)) continue;
    if (isColorFunction(v)) {
      warn({
        code: "THEME_VARIABLE_DROPPED",
        path: `themeVariables.${name}`,
        source,
        message: `themeVariables.${name} value ${JSON.stringify(v.slice(0, 60))} is not allowed and was dropped.`
      });
    }
    out[name] = "";
  }
}
function balancedCss(value) {
  let open = 0;
  let close = 0;
  for (const ch of value) {
    if (open < close) {
      return "{ /* ERROR: Unbalanced CSS */ }";
    }
    if (ch === "{") {
      open++;
    } else if (ch === "}") {
      close++;
    }
  }
  return open === close ? value : "{ /* ERROR: Unbalanced CSS */ }";
}
function merge(dst, src) {
  for (const [key, value] of Object.entries(src)) {
    if (value === void 0 || value === null || POLLUTION_KEYS.has(key)) {
      continue;
    }
    const current = dst[key];
    if (isObject(value)) {
      if (isObject(current)) {
        const into = Object.isFrozen(current) ? { ...current } : current;
        dst[key] = into;
        merge(into, value);
      } else {
        const fresh = {};
        merge(fresh, value);
        dst[key] = fresh;
      }
    } else if (Array.isArray(value) && Array.isArray(current)) {
      const into = Object.isFrozen(current) ? [...current] : current;
      dst[key] = into;
      for (const item of value) {
        if (!into.includes(item)) {
          into.push(clone(item));
        }
      }
    } else {
      dst[key] = clone(value);
    }
  }
}
function clone(value) {
  if (Array.isArray(value)) {
    return value.map(clone);
  }
  if (isObject(value)) {
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      if (!POLLUTION_KEYS.has(key)) {
        out[key] = clone(child);
      }
    }
    return out;
  }
  return value;
}
function stringList(value) {
  return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
}
function soleKey(value) {
  const keys = Object.keys(value);
  return keys.length === 1 ? keys[0] : void 0;
}

// core/src/config/index.ts
var CORE_DEFAULTS2 = deepFreeze(CORE_DEFAULTS);

// core/src/preprocess/directives.ts
var MAX_DIRECTIVE_DEPTH = 64;
var UNSAFE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var DIRECTIVE_KINDS = /* @__PURE__ */ new Map([
  ["init", "init"],
  ["initialize", "init"],
  ["wrap", "wrap"]
]);
function isJsonSpace(c) {
  return c === 32 || c === 9 || c === 10 || c === 13;
}
function scanDirectives(src, from, diagnostics, out) {
  let close = 0;
  let at = src.indexOf("%%{", from);
  while (at !== -1) {
    if (close >= 0 && close < at + 3) close = src.indexOf("}%%", at + 3);
    const directive = read(src, at, close, diagnostics);
    if (directive) out.push(directive);
    at = src.indexOf("%%{", directive ? directive.range.end : at + 3);
  }
}
function spaces(src, i) {
  while (isSpace(src.charCodeAt(i))) i++;
  return i;
}
function wordEnd(src, i) {
  while (isWord(src.charCodeAt(i))) i++;
  return i;
}
function read(src, open, close, diagnostics) {
  const nameStart = spaces(src, open + 3);
  const nameEnd = wordEnd(src, nameStart);
  if (nameEnd === nameStart) return void 0;
  let a = spaces(src, nameEnd);
  if (src.charCodeAt(a) === COLON) a = spaces(src, a + 1);
  let b = close;
  let end = close + 3;
  if (close < 0) {
    diagnostics.warning(
      "UNCLOSED_DIRECTIVE",
      "This directive is never closed, so it takes the text after it. Add `}%%`.",
      { start: open, end: open + 3 }
    );
    b = wordEnd(src, a);
    if (b === a) while (b < src.length && src.charCodeAt(b) >>> 1 !== 4116) b++;
    end = spaces(src, b);
  }
  const name = src.slice(nameStart, nameEnd);
  const kind = DIRECTIVE_KINDS.get(name) ?? "other";
  const directive = { kind, name, range: { start: open, end } };
  while (b > a && isSpace(src.charCodeAt(b - 1))) b--;
  if (b <= a) return directive;
  directive.argsRange = { start: a, end: b };
  if (wordEnd(src, a) === b) {
    directive.args = src.slice(a, b);
    return directive;
  }
  try {
    directive.args = new JsonReader(src, b, name, diagnostics).parse(a);
  } catch (err) {
    if (!(err instanceof JsonError)) throw err;
    if (close >= 0) diagnostics.warning(err.code, err.message, { start: err.at, end: err.at + 1 });
  }
  return directive;
}
var JsonError = class {
  constructor(code, message, at) {
    this.code = code;
    this.message = message;
    this.at = at;
  }
};
var ESCAPES = {
  '"': '"',
  // v12 swaps `'` for `"` before JSON.parse, so `\'` reads as `"`.
  "'": '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	"
};
var JsonReader = class {
  constructor(src, end, name, diagnostics) {
    this.src = src;
    this.end = end;
    this.name = name;
    this.diagnostics = diagnostics;
  }
  unsafe = [];
  parse(a) {
    const [value, next] = this.value(a, 1);
    if (next < this.end) this.fail("unexpected text after the value", this.skip(next));
    for (const [key, at] of this.unsafe) {
      this.diagnostics.warning(
        "DIRECTIVE_UNSAFE_KEY",
        `The key \`${key}\` is not allowed and was ignored.`,
        { start: at, end: at + key.length + 2 }
      );
    }
    return value;
  }
  fail(detail, at, code = "INVALID_DIRECTIVE") {
    throw new JsonError(code, `The \`${this.name}\` directive is not valid JSON: ${detail}.`, at);
  }
  got(at) {
    return at >= this.end ? "the end of the directive" : `\`${this.src[at] ?? ""}\``;
  }
  skip(at) {
    while (at < this.end && isJsonSpace(this.src.charCodeAt(at))) at++;
    return at;
  }
  isQuote(at) {
    const c = this.src.charCodeAt(at);
    return at < this.end && (c === DQUOTE || c === APOSTROPHE);
  }
  value(at, depth2) {
    at = this.skip(at);
    const s = this.src;
    const c = s[at];
    if (at < this.end && (c === "{" || c === "[")) {
      if (depth2 > MAX_DIRECTIVE_DEPTH) {
        this.fail(`nesting is deeper than ${MAX_DIRECTIVE_DEPTH} levels`, at, "DIRECTIVE_TOO_DEEP");
      }
      return c === "{" ? this.object(at, depth2) : this.array(at, depth2);
    }
    if (this.isQuote(at)) return this.string(at);
    for (const [word, value] of [
      ["true", true],
      ["false", false],
      ["null", null]
    ]) {
      if (s.startsWith(word, at) && at + word.length <= this.end) return [value, at + word.length];
    }
    if (c === "-" || c !== void 0 && c >= "0" && c <= "9") return this.number(at);
    return this.fail(`expected a value, got ${this.got(at)}`, at);
  }
  object(open, depth2) {
    const out = {};
    let at = this.skip(open + 1);
    if (this.src[at] === "}" && at < this.end) return [out, at + 1];
    for (; ; ) {
      at = this.skip(at);
      if (!this.isQuote(at)) this.fail(`expected a string key, got ${this.got(at)}`, at);
      const keyAt = at;
      let key;
      [key, at] = this.string(at);
      at = this.skip(at);
      if (this.src[at] !== ":" || at >= this.end)
        this.fail(`expected \`:\`, got ${this.got(at)}`, at);
      let value;
      [value, at] = this.value(at + 1, depth2 + 1);
      if (UNSAFE_KEYS.has(key)) {
        this.unsafe.push([key, keyAt]);
      } else {
        out[key] = value;
      }
      at = this.skip(at);
      const c = at < this.end ? this.src[at] : void 0;
      if (c === "}") return [out, at + 1];
      if (c !== ",") this.fail(`expected \`,\` or \`}\`, got ${this.got(at)}`, at);
      at++;
    }
  }
  array(open, depth2) {
    const out = [];
    let at = this.skip(open + 1);
    if (this.src[at] === "]" && at < this.end) return [out, at + 1];
    for (; ; ) {
      let value;
      [value, at] = this.value(at, depth2 + 1);
      out.push(value);
      at = this.skip(at);
      const c = at < this.end ? this.src[at] : void 0;
      if (c === "]") return [out, at + 1];
      if (c !== ",") this.fail(`expected \`,\` or \`]\`, got ${this.got(at)}`, at);
      at++;
    }
  }
  string(open) {
    const s = this.src;
    let out = "";
    let at = open + 1;
    let run2 = at;
    for (; ; ) {
      if (at >= this.end) this.fail("the string is never closed", open);
      const c = s.charCodeAt(at);
      if (c === DQUOTE || c === APOSTROPHE) return [out + s.slice(run2, at), at + 1];
      if (c === LF || c === CR) this.fail("line breaks in strings must be written as `\\n`", at);
      if (c < SPACE) this.fail("control characters in strings must be escaped", at);
      if (c !== BACKSLASH) {
        at++;
        continue;
      }
      out += s.slice(run2, at);
      const e = s[at + 1] ?? "";
      if (e === "u") {
        const hex3 = s.slice(at + 2, at + 6);
        if (at + 6 > this.end || !/^[0-9a-fA-F]{4}$/.test(hex3)) {
          this.fail("`\\u` needs four hex digits", at);
        }
        out += String.fromCharCode(parseInt(hex3, 16));
        at += 6;
      } else if (e in ESCAPES && at + 1 < this.end) {
        out += ESCAPES[e];
        at += 2;
      } else {
        this.fail("unknown escape sequence", at);
      }
      run2 = at;
    }
  }
  number(start) {
    const s = this.src;
    const digits = (at2) => {
      while (at2 < this.end && s.charCodeAt(at2) >= DIGIT_0 && s.charCodeAt(at2) <= DIGIT_9) at2++;
      return at2;
    };
    let at = start;
    if (s[at] === "-") at++;
    const intStart = at;
    if (s[at] === "0") at++;
    else at = digits(at);
    if (at === intStart || at > this.end) this.fail("expected a digit", at);
    if (s[at] === "." && at < this.end) {
      const frac = digits(at + 1);
      if (frac === at + 1) this.fail("expected a digit", frac);
      at = frac;
    }
    if ((s[at] === "e" || s[at] === "E") && at < this.end) {
      at++;
      if ((s[at] === "+" || s[at] === "-") && at < this.end) at++;
      const exp = digits(at);
      if (exp === at) this.fail("expected a digit", at);
      at = exp;
    }
    return [Number(s.slice(start, at)), at];
  }
};

// core/src/preprocess/frontmatter-config.ts
var RE_ENTRY = /^ {2}([A-Za-z][A-Za-z0-9]*): +([A-Za-z][A-Za-z0-9_-]*) *$/;
var RE_TYPED = /^(?:null|Null|NULL|true|True|TRUE|false|False|FALSE)$/;
var UNSAFE = /^(?:constructor|prototype)$/;
function simpleConfig(src, start, end) {
  let at = lineEnd(src, start);
  if (at >= end || src.slice(start, at) !== "config:") return void 0;
  const config = {};
  do {
    at += newlineAt(src, at);
    const to = lineEnd(src, at);
    const m = to <= end ? RE_ENTRY.exec(src.slice(at, to)) : null;
    if (!m) return void 0;
    const [, key, value] = m;
    if (RE_TYPED.test(value) || UNSAFE.test(key) || Object.hasOwn(config, key)) return void 0;
    config[key] = value;
    at = to;
  } while (at < end);
  return { config };
}

// core/src/preprocess/yaml-nodes.ts
var YamlError = class {
  constructor(code, message, start, end) {
    this.code = code;
    this.message = message;
    this.start = start;
    this.end = end;
  }
};
function isYamlMap(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function flowCollection(map, tree) {
  return {
    map: {},
    list: [],
    pairs: tree && map ? [] : void 0,
    items: tree && !map ? [] : void 0
  };
}

// core/src/preprocess/yaml-text.ts
var RE_KEY_START = /[ \t\n\r#:,[\]{}&*!|>'"%@`]/;
function isSpaceOrBreak(ch) {
  return ch === " " || ch === "	" || ch === "\n" || ch === "\r";
}
function isSeqItem(line) {
  return line === "-" || line.startsWith("- ");
}
function lf(text) {
  return text.includes("\r") ? text.replace(/\r\n?/g, "\n") : text;
}
function splitKey(line) {
  const first = line[0];
  let end;
  let colon;
  if (first === '"' || first === "'") {
    end = quotedEnd(line, 0, line.length);
    if (end < 0) return null;
    colon = end;
    while (isSpaceOrBreak(line[colon])) colon++;
    if (line[colon] !== ":") return null;
  } else {
    if (first === void 0) return null;
    const indicator = first === "-" || first === "?" || first === ":";
    if (!indicator && RE_KEY_START.test(first)) return null;
    if (indicator && (line.length < 2 || isSpaceOrBreak(line[1]) || line[1] === ":" || line[1] === "#")) {
      return null;
    }
    colon = 1;
    while (colon < line.length) {
      const c = line[colon];
      if (c === ":" && (colon + 1 >= line.length || isSpaceOrBreak(line[colon + 1]))) break;
      if (c === "#" && isSpaceOrBreak(line[colon - 1])) return null;
      colon++;
    }
    if (line[colon] !== ":") return null;
    end = colon;
    while (isSpaceOrBreak(line[end - 1])) end--;
  }
  let length = colon + 1;
  if (length < line.length && !isSpaceOrBreak(line[length])) return null;
  while (isSpaceOrBreak(line[length])) length++;
  return { key: line.slice(0, end), length };
}
var HEX_ESCAPE_LENGTH = { x: 2, u: 4, U: 8 };
var ESCAPES2 = {
  "0": "\0",
  a: "\x07",
  b: "\b",
  t: "	",
  n: "\n",
  v: "\v",
  f: "\f",
  r: "\r",
  e: "\x1B",
  " ": " ",
  '"': '"',
  "/": "/",
  "\\": "\\",
  N: "\x85",
  _: "\xA0",
  L: "\u2028",
  P: "\u2029"
};
function fold(raw) {
  const text = lf(raw);
  if (!text.includes("\n")) return text;
  const lines = text.split("\n");
  const last = lines.length - 1;
  for (let i = 0; i <= last; i++) {
    const line = lines[i] ?? "";
    const from = i > 0 ? leading(line) : 0;
    const to = i < last ? trimBack(line, line.length, from) : line.length;
    lines[i] = line.slice(from, to);
  }
  return lines.join("\n").replace(/\n+/g, (m) => m.length === 1 ? " " : "\n".repeat(m.length - 1));
}
function stripComment(s) {
  let quote = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === "\\" && quote === '"') i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "#" && (i === 0 || isSpaceOrBreak(s[i - 1]))) {
      return s.slice(0, i);
    }
  }
  return s;
}
function mappingIndicator(s, value) {
  const first = s[0];
  if (value && (first === '"' || first === "'" || first === "{" || first === "[")) return -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ":" && (i + 1 === s.length || isSpaceOrBreak(s[i + 1]))) return i;
  }
  return -1;
}
function nonPrintable(src, start, end) {
  for (let i = start; i < end; i++) {
    const c = src.charCodeAt(i);
    if (c < SPACE) {
      if (c !== TAB && c !== LF && c !== CR) return i;
    } else if (c >= ASCII_MAX && c <= C1_LAST) {
      if (c !== NEL) return i;
    } else if (c === REVERSED_BOM || c === BMP_LAST) {
      return i;
    } else if (c >= HIGH_SURROGATE_FIRST && c <= HIGH_SURROGATE_LAST) {
      const next = i + 1 < end ? src.charCodeAt(i + 1) : 0;
      if (next < LOW_SURROGATE_FIRST || next > LOW_SURROGATE_LAST) return i;
      i++;
    } else if (c >= LOW_SURROGATE_FIRST && c <= LOW_SURROGATE_LAST) {
      return i;
    }
  }
  return -1;
}
function leading(s) {
  let k = 0;
  while (isSpaceOrBreak(s[k])) k++;
  return k;
}
function trimBlanks(s) {
  const from = leading(s);
  return s.slice(from, trimBack(s, s.length, from));
}
function quotedEnd(s, at, limit) {
  const q = s[at];
  for (let i = at + 1; i < limit; i++) {
    if (q === '"' && s[i] === "\\") i++;
    else if (s[i] === q && q === "'" && s[i + 1] === q) i++;
    else if (s[i] === q) return i + 1;
  }
  return -1;
}
function flowResync(s, pos, limit, start) {
  let depth2 = 0;
  for (; pos < limit; pos++) {
    const c = s[pos];
    if (c === '"' || c === "'") {
      const end = quotedEnd(s, pos, limit);
      if (end !== -1) pos = end - 1;
    } else if (c === "#" && (pos === start || isSpaceOrBreak(s[pos - 1]))) {
      pos = Math.min(lineEnd(s, pos), limit) - 1;
    } else if (c === "{" || c === "[") {
      depth2++;
    } else if (c === "}" || c === "]") {
      if (depth2 === 0) return pos;
      depth2--;
    } else if (c === "," && depth2 === 0) {
      return pos;
    }
  }
  return limit;
}
function trimBack(s, end = s.length, floor = 0) {
  while (end > floor && isSpaceOrBreak(s[end - 1])) end--;
  return end;
}

// core/src/preprocess/yaml-scalar.ts
var RE_INT = /^[-+]?(?:0|[1-9][0-9]*)$/;
var RE_HEX3 = /^[-+]?0x[0-9a-fA-F]+$/;
var RE_OCT = /^[-+]?0o[0-7]+$/;
var RE_BIN = /^[-+]?0b[01]+$/;
var RE_FLOAT = /^[-+]?(?:[0-9][0-9]*(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][-+]?[0-9]+)?$/;
var RE_INF = /^[-+]?\.(?:inf|Inf|INF)$/;
var RE_NAN = /^\.(?:nan|NaN|NAN)$/;
function plainNumber(s) {
  if (RE_INT.test(s) || RE_FLOAT.test(s)) return Number(s);
  if (RE_HEX3.test(s) || RE_OCT.test(s) || RE_BIN.test(s)) {
    const neg = s.startsWith("-");
    const v = Number(neg || s.startsWith("+") ? s.slice(1) : s);
    return neg ? -v : v;
  }
  if (RE_INF.test(s)) return s.startsWith("-") ? -Infinity : Infinity;
  if (RE_NAN.test(s)) return NaN;
  return void 0;
}
function unescapeDouble(body, fail2) {
  if (!body.includes("\\")) return fold(body);
  let out = "";
  const s = fold(lf(body).replace(/\\\n[ \t]*/g, ""));
  for (let i = 0; i < s.length; i++) {
    const ch = s[i] ?? "";
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const e = s[++i] ?? "";
    if (e === "x" || e === "u" || e === "U") {
      const len = HEX_ESCAPE_LENGTH[e];
      const hex3 = s.slice(i + 1, i + 1 + len);
      const code = /^[0-9a-fA-F]+$/.test(hex3) && hex3.length === len ? parseInt(hex3, 16) : NaN;
      if (!(code <= 1114111)) fail2("invalid escape sequence in a double quoted value");
      out += String.fromCodePoint(code);
      i += len;
    } else if (e in ESCAPES2) {
      out += ESCAPES2[e];
    } else {
      fail2("unknown escape sequence in a double quoted value");
    }
  }
  return out;
}

// core/src/preprocess/yaml.ts
var MAX_YAML_DEPTH = 64;
var UNSAFE_KEYS2 = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
var RE_FLOW_KEY_END = /[ \t\n\r,[\]{}]/;
var RE_FLOW_INDICATOR = /[,[\]{}]/;
var RE_LEADING_BLANK = /^[ \t]/;
var RE_BLOCK_HEADER = /^[|>][-+0-9]*[ \t]*(?:#.*)?$/s;
var RE_INDENT_DIGIT = /[1-9]/;
var END_EXPECTED = "end of the stream or a document separator is expected";
var RE_ANCHOR_ONLY = /^&[^ \t\n\r]+$/;
var NO_ANCHORS = "tags, anchors and aliases (`!`, `&`, `*`) are not supported";
var YamlReader = class {
  constructor(src, start, end, indent, diagnostics, tree = false) {
    this.src = src;
    this.start = start;
    this.end = end;
    this.diagnostics = diagnostics;
    this.tree = tree;
    let pos = start;
    for (; ; ) {
      let e = lineEnd(src, pos);
      if (e > end) e = end;
      let text = src.slice(pos, e);
      let off = pos;
      if (indent && text.startsWith(indent)) {
        text = text.slice(indent.length);
        off += indent.length;
      }
      this.lines.push(text);
      this.at.push(off);
      this.raw.push(pos);
      if (e >= end) break;
      pos = e + (newlineAt(src, e) || 1);
    }
  }
  /** Line text, with the fence indent removed. */
  lines = [];
  /** Offset of `lines[i][0]` in the source. */
  at = [];
  /** Offset where the raw line `i` starts (before the indent is removed). */
  raw = [];
  i = 0;
  /** Tree mode: the node of the value read last, taken by the collection that holds it. */
  node;
  /** Tree mode: lines that already have an error (one error per line). */
  errorLines = /* @__PURE__ */ new Set();
  /** Tree mode: reading a root flow document, which an unclosed collection runs to the end of. */
  rootFlow = false;
  /** Tree mode: record a scalar node for the value just read. */
  leaf(value, start, end, style) {
    this.node = {
      kind: "scalar",
      value,
      style,
      range: { start, end }
    };
  }
  /** Tree mode: the node of the value just read (an empty `null` at `at` if there is none). */
  take(at) {
    const node = this.node ?? {
      kind: "scalar",
      value: null,
      style: "plain",
      range: { start: at, end: at }
    };
    this.node = void 0;
    return node;
  }
  fail(message, start, end = start + 1, code = "YAML_SYNTAX") {
    throw new YamlError(code, message, start, Math.max(end, start));
  }
  /** The range of line `i` without its indent. */
  lineRange(i) {
    const text = this.lines[i] ?? "";
    const at = this.at[i] ?? this.end;
    return [at + leading(text), at + text.length];
  }
  skipBlank() {
    while (this.i < this.lines.length) {
      const line = this.lines[this.i] ?? "";
      const t = trimBlanks(line);
      if (t && !t.startsWith("#") && (t !== "---" || !line.startsWith("-"))) break;
      this.i++;
    }
  }
  /**
   * The indent of line `i`. A tab in it is an error, but for the `root` line of a document that
   * is one scalar: js-yaml reads no block collection or block scalar after a tab, and still
   * reads the scalar (#1604). The indent is then all the blanks before it.
   */
  indent(root = false) {
    const line = this.lines[this.i] ?? "";
    let k = 0;
    while (line[k] === " ") k++;
    if (line[k] === "	") {
      const lead3 = leading(line);
      const text = line.slice(lead3);
      if (root && !isSeqItem(text) && splitKey(text) === null && !RE_BLOCK_HEADER.test(text)) {
        return lead3;
      }
      this.fail("tabs are not allowed for indentation", (this.at[this.i] ?? 0) + k);
    }
    return k;
  }
  /** Tree mode: report `err` unless its line already has an error. Returns its line. */
  report(err) {
    let lo = 0;
    let hi = this.raw.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if ((this.raw[mid] ?? 0) <= err.start) lo = mid;
      else hi = mid - 1;
    }
    if (!this.errorLines.has(lo)) {
      this.errorLines.add(lo);
      this.diagnostics.error(err.code, `Invalid YAML: ${err.message}.`, {
        start: err.start,
        end: err.end
      });
    }
    return lo;
  }
  /**
   * Tree mode: after an error in an entry of a collection at `indent`, go on at the first line
   * from `from` that can start the next entry: skip the rest of the entry (lines indented
   * deeper), blank and comment lines, and lines that only close a flow collection.
   */
  resync(from, indent) {
    this.i = from;
    while (this.i < this.lines.length) {
      const line = this.lines[this.i] ?? "";
      const lead3 = leading(line);
      const c = line[lead3];
      if (c && c !== "#" && c !== "}" && c !== "]" && lead3 <= indent) break;
      this.i++;
    }
  }
  /** Index of the line that contains `offset`. */
  lineOf(offset, from) {
    let i = from;
    while (i + 1 < this.raw.length && (this.raw[i + 1] ?? Infinity) <= offset) i++;
    return i;
  }
  /**
   * Store `value` under `key`, refusing duplicate keys and dropping prototype keys. Returns
   * whether it was stored.
   */
  assign(target, key, value, start, end) {
    if (UNSAFE_KEYS2.has(key)) {
      this.diagnostics.warning(
        "YAML_UNSAFE_KEY",
        `The key \`${key}\` is not allowed and was ignored.`,
        { start, end }
      );
      return false;
    }
    if (Object.hasOwn(target, key)) return this.onDup(key, start, end, true);
    target[key] = value;
    return true;
  }
  onDup(key, start, end, fatal) {
    const msg = `duplicated mapping key \`${key}\``;
    if (fatal) this.fail(msg, start, end);
    this.report(new YamlError("YAML_SYNTAX", msg, start, end));
    return false;
  }
  onTag(at) {
    this.fail(NO_ANCHORS, at);
  }
  keyName(key) {
    return String(key);
  }
  flowAt(from) {
    return from;
  }
  bind(_value, node) {
    return node;
  }
  depth(depth2, at) {
    if (depth2 > MAX_YAML_DEPTH) {
      this.fail(`nesting is deeper than ${MAX_YAML_DEPTH} levels`, at, at + 1, "YAML_TOO_DEEP");
    }
  }
  /** A plain scalar starting at `at`. */
  scalar(raw, at) {
    const s = trimBlanks(raw);
    if (s === "" || s === "~" || s === "null" || s === "Null" || s === "NULL") return null;
    if (s === "true" || s === "True" || s === "TRUE") return true;
    if (s === "false" || s === "False" || s === "FALSE") return false;
    const c = s[0] ?? "";
    if (c === "!" || c === "&" || c === "*") this.onTag(at);
    if (c === "@" || c === "`")
      this.fail(`\`${c}\` is reserved and cannot start a plain value`, at);
    if (c !== "-" && c !== "+" && c !== "." && (c < "0" || c > "9")) return s;
    return plainNumber(s) ?? s;
  }
  unquoteDouble(body, at) {
    return unescapeDouble(body, (message) => this.fail(message, at));
  }
  /**
   * Characters that cannot start a plain value in a block (js-yaml readPlainScalar). A lone
   * `-` or `?` after `key:` is an indicator too; after `- ` or at the root a lone `?` is an
   * explicit key in js-yaml, which this subset leaves alone.
   */
  plainStart(text, at, afterKey) {
    const c = text[0];
    if (c === "|" || c === ">") this.fail("a line break is expected", at);
    if (c && "]{},%".includes(c)) this.fail("bad indentation of a mapping entry", at);
    if ((c === "-" || c === "?") && (isSpaceOrBreak(text[1]) || (c === "-" || afterKey) && text.length === 1)) {
      this.fail("bad indentation of a mapping entry", at);
    }
  }
  /** js-yaml: plain and block scalar text must be printable (comments are not checked). */
  printable(start, end) {
    const bad2 = nonPrintable(this.src, start, end);
    if (bad2 >= 0) this.fail("the stream contains non-printable characters", bad2);
  }
  /** js-yaml: quoted text may hold any character but C0 controls other than tab. */
  printableQuoted(start, end) {
    for (let i = start; i < end; i++) {
      const c = this.src.charCodeAt(i);
      if (c < SPACE && c !== TAB && c !== LF && c !== CR) {
        this.fail("expected valid JSON character", i);
      }
    }
  }
  skip(pos, limit) {
    const s = this.src;
    while (pos < limit) {
      const c = s[pos];
      if (isSpaceOrBreak(c)) {
        pos++;
      } else if (c === "#" && (pos === this.start || isSpaceOrBreak(s[pos - 1]))) {
        pos = Math.min(lineEnd(s, pos), limit);
      } else {
        break;
      }
    }
    return pos;
  }
  // Entries of a flow collection are separated by exactly one comma, as js-yaml requires.
  entryStart(pos, separated) {
    if (!separated) this.fail("missed comma between flow collection entries", pos);
    if (this.src[pos] === ",") this.fail("expected the node content, but found ','", pos);
  }
  /**
   * One entry of a flow collection at `pos` (a `key: value` pair of a mapping, or an item),
   * stored in `out`; `separated` when a `,` (or the opening bracket) comes before it. Returns
   * the offset after it. `out.key` holds the key once it is read.
   */
  flowEntry(isMap, out, pos, limit, depth2, separated) {
    const s = this.src;
    out.key = void 0;
    this.entryStart(pos, separated);
    if (!isMap) {
      let value2;
      [value2, pos] = this.flow(pos, limit, ",]", depth2 + 1);
      out.list.push(value2);
      if (out.items) out.items.push(this.take(pos));
      return pos;
    }
    const keyAt = pos;
    let key;
    [key, pos] = this.flow(pos, limit, ":,}", depth2 + 1);
    const keyEnd = pos;
    const keyRange = this.node?.range;
    this.node = void 0;
    const name = this.keyName(key);
    if (keyRange) out.key = { key: name, keyRange };
    pos = this.skip(pos, limit);
    let value = null;
    if (s[pos] === ":") [value, pos] = this.flow(pos + 1, limit, ",}", depth2 + 1);
    if (this.assign(out.map, name, value, keyAt, keyEnd) && out.pairs && keyRange) {
      out.pairs.push({ key: name, keyRange, value: this.take(keyRange.end) });
    }
    return pos;
  }
  /** Tree mode: open a collection node at `start` before its entries are read. */
  openCol(value, pairs, items, start, flow) {
    if (!pairs && !items) return void 0;
    const range = { start, end: start };
    return this.node = this.bind(
      value,
      pairs ? { kind: "map", flow, pairs, range } : { kind: "seq", flow, items: items ?? [], range }
    );
  }
  endNode(node, end) {
    if (!node) return;
    node.range.end = end;
    this.node = node;
  }
  /**
   * Tree mode, in a root flow document (#169): a flow collection at `open` that reads on after
   * an error in one of its entries. The entry's error is reported, a key it read stays without a
   * value (as in a block mapping), and the read goes on at the next `,` or closing bracket
   * outside nested collections and quotes. A collection that is never closed ends at the end of
   * the text, or at a closing bracket of an outer collection, with one error at its opener.
   * Every error position moves forward, so the read stays linear (R-PARSE-7).
   */
  flowRecovering(open, limit, depth2) {
    const s = this.src;
    const ch = s[open];
    const close = ch === "{" ? "}" : "]";
    const out = flowCollection(ch === "{", true);
    const value = ch === "{" ? out.map : out.list;
    const node = this.openCol(value, out.pairs, out.items, open, true);
    const unclosed = () => {
      const message = `this \`${ch}\` is never closed with \`${close}\``;
      this.report(new YamlError("YAML_SYNTAX", message, open, open + 1));
    };
    let pos = open + 1;
    let last = pos;
    let separated = true;
    for (; ; ) {
      pos = this.skip(pos, limit);
      if (pos >= limit) {
        unclosed();
        this.endNode(node, last);
        return [value, limit];
      }
      if (s[pos] === close) {
        this.endNode(node, pos + 1);
        return [value, pos + 1];
      }
      const entryAt = pos;
      try {
        pos = this.flowEntry(ch === "{", out, pos, limit, depth2, separated);
        last = pos;
        pos = this.skip(pos, limit);
      } catch (err) {
        if (!(err instanceof YamlError)) throw err;
        this.report(err);
        this.node = void 0;
        const key = out.key;
        if (out.pairs && key && !UNSAFE_KEYS2.has(key.key)) out.pairs.push(key);
        pos = flowResync(s, Math.max(entryAt, err.start), limit, this.start);
        last = Math.max(last, trimBack(s, pos, entryAt));
        if (pos < limit && s[pos] !== "," && s[pos] !== close) {
          unclosed();
          this.endNode(node, last);
          return [value, pos];
        }
      }
      separated = s[pos] === ",";
      if (separated) pos++;
    }
  }
  // Parses a flow value starting at `pos`, up to `limit`; returns the value and the offset after it.
  flow(pos, limit, stops, depth2) {
    const s = this.src;
    pos = this.skip(pos, limit);
    const ch = s[pos];
    const open = pos;
    if (pos < limit && (ch === "{" || ch === "[")) {
      this.depth(depth2 + 1, pos);
      if (this.rootFlow) return this.flowRecovering(pos, limit, depth2);
      const close = ch === "{" ? "}" : "]";
      const out = flowCollection(ch === "{", this.tree);
      const value2 = ch === "{" ? out.map : out.list;
      const node = this.openCol(value2, out.pairs, out.items, open, true);
      pos++;
      let separated = true;
      for (; ; ) {
        pos = this.skip(pos, limit);
        if (pos >= limit) {
          this.fail(`this \`${ch}\` is never closed with \`${close}\``, open);
        }
        if (s[pos] === close) {
          this.endNode(node, pos + 1);
          return [value2, pos + 1];
        }
        pos = this.flowEntry(ch === "{", out, pos, limit, depth2, separated);
        pos = this.skip(pos, limit);
        separated = s[pos] === ",";
        if (separated) pos++;
      }
    }
    if (ch === '"' || ch === "'") {
      const next = quotedEnd(s, pos, limit);
      const dbl = ch === '"';
      const kind = dbl ? "double" : "single";
      if (next < 0) this.fail(`this ${kind} quoted value is never closed`, open);
      const raw = s.slice(pos + 1, next - 1);
      this.printableQuoted(pos + 1, next - 1);
      const value2 = dbl ? this.unquoteDouble(raw, open) : fold(raw).replace(/''/g, "'");
      if (this.tree) this.leaf(value2, open, next, kind);
      return [value2, next];
    }
    let end = pos;
    const inFlow = stops !== "";
    if (inFlow && (ch === ">" || ch === "|" || ch === "%")) {
      this.fail(`\`${ch}\` cannot start a plain value inside \`{\u2026}\` or \`[\u2026]\``, pos);
    }
    if (inFlow && (ch === "-" || ch === "?")) {
      const next = s[pos + 1];
      if (pos + 1 >= limit || RE_FLOW_INDICATOR.test(next ?? "") || ch === "-" && isSpaceOrBreak(next)) {
        this.fail("missed comma between flow collection entries", pos);
      }
    }
    while (end < limit) {
      const c = s[end] ?? "";
      if ((stops.includes(c) || inFlow && (c === ":" && stops.includes("}") || RE_FLOW_INDICATOR.test(c))) && (c !== ":" || end + 1 >= limit || RE_FLOW_KEY_END.test(s[end + 1] ?? ""))) {
        break;
      }
      if (c === "#" && end > pos && isSpaceOrBreak(s[end - 1])) {
        this.printable(pos, end);
        const value2 = this.scalar(fold(trimBlanks(s.slice(pos, end))), pos);
        if (this.tree) this.plainLeaf(value2, pos, end);
        return [value2, Math.min(lineEnd(s, end), limit)];
      }
      end++;
    }
    this.printable(pos, end);
    const value = this.scalar(fold(trimBlanks(s.slice(pos, end))), pos);
    if (this.tree) this.plainLeaf(value, pos, end);
    return [value, end];
  }
  /** Tree mode: a plain flow scalar in `[start, end)`, without the blanks around it. */
  plainLeaf(value, start, end) {
    this.leaf(value, start, trimBack(this.src, end, start), "plain");
  }
  blockScalar(header, parentIndent) {
    const folded = header.startsWith(">");
    let chomp = "";
    if (header.includes("-")) chomp = "-";
    else if (header.includes("+")) chomp = "+";
    const explicit = RE_INDENT_DIGIT.exec(header);
    let indent = explicit ? parentIndent + Number(explicit[0]) : -1;
    const out = [];
    while (this.i < this.lines.length) {
      const line = this.lines[this.i] ?? "";
      if (trimBlanks(line) === "") {
        out.push("");
        this.i++;
        continue;
      }
      const k = leading(line);
      if (indent === -1) {
        if (k <= parentIndent) break;
        indent = k;
      }
      if (k < indent) break;
      const lineAt = this.at[this.i] ?? 0;
      this.printable(lineAt, lineAt + line.length);
      out.push(line.slice(indent));
      this.i++;
    }
    let trailing = 0;
    while (out.at(-1) === "") {
      out.pop();
      trailing++;
    }
    let text;
    if (folded) {
      text = "";
      for (let i = 0; i < out.length; i++) {
        const cur = out[i] ?? "";
        if (i > 0) {
          const prev = out[i - 1] ?? "";
          if (cur === "") text += "\n";
          else if (prev !== "") {
            text += RE_LEADING_BLANK.test(prev) || RE_LEADING_BLANK.test(cur) ? "\n" : " ";
          }
        }
        text += cur;
      }
    } else {
      text = out.join("\n");
    }
    if (out.length === 0) return chomp === "+" ? "\n".repeat(trailing) : "";
    if (chomp === "-") return text;
    if (chomp === "+") return text + "\n".repeat(trailing + 1);
    return text + "\n";
  }
  /**
   * Whether `text`, the plain value on line `this.i - 1`, is an anchor over a nested block
   * mapping (`k: &a` above `  x: 1`). `scalar` would reject the anchor, but the mapping's first
   * line is read as the value's continuation and fails first, on its indentation (#774).
   */
  anchorsMapping(text, indent) {
    if (!RE_ANCHOR_ONLY.test(text)) return false;
    let j = this.i;
    while (j < this.lines.length && trimBlanks(this.lines[j] ?? "") === "") j++;
    const line = this.lines[j] ?? "";
    return leading(line) > indent && splitKey(trimBlanks(line)) !== null;
  }
  /** The value starting at offset `at` (`afterKey`: it follows `key:`); line `this.i - 1` holds it. */
  inlineValue(rest, at, indent, depth2, afterKey = false) {
    const first = rest[0];
    if ((first === "|" || first === ">") && RE_BLOCK_HEADER.test(rest)) {
      const header = this.i - 1;
      const value2 = this.blockScalar(rest, indent);
      if (this.tree) {
        let last = this.i - 1;
        while (last > header && trimBlanks(this.lines[last] ?? "") === "") last--;
        const lastText = last > header ? this.lines[last] ?? "" : stripComment(rest);
        const end = (last > header ? this.at[last] ?? 0 : at) + trimBack(lastText);
        this.leaf(value2, at, end, first === "|" ? "literal" : "folded");
      }
      return value2;
    }
    if (first === "{" || first === "[" || first === '"' || first === "'") {
      const [value2, end] = this.flow(at, this.end, "", depth2);
      return this.endFlow(value2, end);
    }
    const body = stripComment(rest);
    let text = trimBlanks(body);
    let textEnd = at + text.length;
    this.printable(at, textEnd);
    if (this.anchorsMapping(text, indent)) this.fail(NO_ANCHORS, at);
    this.plainStart(text, at, afterKey);
    const indicator = mappingIndicator(text, true);
    if (indicator >= 0) this.fail("bad indentation of a mapping entry", at + indicator);
    let commented = body.length < rest.length;
    let broken = false;
    const tabs = indent < 0 && !(this.lines[this.i - 1] ?? "").startsWith(" ");
    while (this.i < this.lines.length) {
      const line = this.lines[this.i] ?? "";
      if (trimBlanks(line) === "") {
        let j = this.i;
        while (j < this.lines.length && trimBlanks(this.lines[j] ?? "") === "") j++;
        if (j >= this.lines.length || leading(this.lines[j] ?? "") <= indent) break;
        text += "\n".repeat(j - this.i);
        broken = true;
        this.i = j;
        continue;
      }
      if (leading(line) <= indent) break;
      const from = this.lineRange(this.i)[0];
      if (line[leading(line)] === "#") {
        commented = true;
        this.i++;
        continue;
      }
      if (!tabs && line.startsWith("	"))
        this.fail("tab characters must not be used in indentation", from - 1);
      if (commented) this.fail("bad indentation of a mapping entry", from);
      const lineBody = stripComment(line);
      const more = trimBlanks(lineBody);
      if (lineBody.length < line.length) commented = true;
      const colon = mappingIndicator(more, false);
      if (colon >= 0) {
        const where = splitKey(more) !== null ? from : from + colon;
        this.fail("bad indentation of a mapping entry", where);
      }
      this.printable(from, from + more.length);
      text += (broken ? "" : " ") + more;
      broken = false;
      textEnd = from + more.length;
      this.i++;
    }
    let cut = text.length;
    while (cut > 0 && text.charCodeAt(cut - 1) === LF) cut--;
    text = text.slice(0, cut);
    const value = this.scalar(text, at);
    if (this.tree) this.leaf(value, at, textEnd, "plain");
    return value;
  }
  endFlow(value, end) {
    const line = this.lineOf(end, this.i - 1);
    const tailEnd = Math.min(lineEnd(this.src, end), this.end);
    const tail = stripComment(this.src.slice(end, tailEnd));
    if (trimBlanks(tail) !== "") {
      const from = end + leading(tail);
      this.fail("unexpected content after a value", from, end + trimBack(tail));
    }
    this.i = line + 1;
    return value;
  }
  block(minIndent, depth2) {
    this.node = void 0;
    this.skipBlank();
    if (this.i >= this.lines.length) return null;
    const indent = this.indent(depth2 === 0);
    if (indent < minIndent) return null;
    const lineAt = (this.at[this.i] ?? 0) + indent;
    this.depth(depth2 + 1, lineAt);
    const raw = this.lines[this.i] ?? "";
    const line = raw.slice(indent);
    if (isSeqItem(line)) {
      const out2 = [];
      const items = this.tree ? [] : void 0;
      let seqEnd = lineAt + 1;
      const seqNode = this.openCol(out2, void 0, items, lineAt, false);
      while (this.i < this.lines.length) {
        this.skipBlank();
        if (this.i >= this.lines.length) break;
        const itemLine = this.i;
        try {
          if (this.indent() !== indent) break;
          const cur = (this.lines[this.i] ?? "").slice(indent);
          if (!isSeqItem(cur)) break;
          const rest = cur.slice(1);
          const pad = leading(rest) + 1;
          const restAt = (this.at[this.i] ?? 0) + indent + pad;
          const body = trimBlanks(stripComment(rest));
          if (body === "") {
            this.i++;
            out2.push(this.block(indent + 1, depth2 + 1));
          } else if (splitKey(body) !== null || isSeqItem(body)) {
            this.lines[this.i] = " ".repeat(indent + pad) + rest.slice(pad - 1);
            out2.push(this.block(indent + pad, depth2 + 1));
          } else {
            this.i++;
            out2.push(this.inlineValue(trimBlanks(rest), restAt, indent, depth2 + 1));
          }
          if (items) {
            const node = this.take(restAt - pad + 1);
            items.push(node);
            seqEnd = Math.max(seqEnd, restAt - pad + 1, node.range.end);
          }
        } catch (err) {
          if (!this.tree || !(err instanceof YamlError)) throw err;
          const bad2 = this.report(err);
          this.resync(Math.max(this.i, bad2 + 1, itemLine + 1), indent);
        }
      }
      this.endNode(seqNode, seqEnd);
      return out2;
    }
    if (splitKey(line) === null) {
      this.i++;
      const min = Math.max(minIndent, raw.slice(0, indent).indexOf("	"));
      return this.inlineValue(trimBlanks(line), lineAt, min - 1, depth2);
    }
    const out = {};
    const pairs = this.tree ? [] : void 0;
    let mapEnd = lineAt;
    const mapNode = this.openCol(out, pairs, void 0, lineAt, false);
    while (this.i < this.lines.length) {
      this.skipBlank();
      if (this.i >= this.lines.length) break;
      const entryLine = this.i;
      let keyAt = -1;
      let keyEnd = -1;
      let key;
      try {
        const k = this.indent();
        if (k < indent) break;
        if (k > indent) this.fail("bad indentation of a mapping entry", ...this.lineRange(this.i));
        const cur = (this.lines[this.i] ?? "").slice(indent);
        const km = splitKey(cur);
        if (!km) this.fail("can not read a block mapping entry", ...this.lineRange(this.i));
        keyAt = (this.at[this.i] ?? 0) + indent;
        keyEnd = keyAt + km.key.length;
        key = this.keyName(this.flow(keyAt, keyEnd, "", depth2)[0]);
        const rest = cur.slice(km.length);
        const restAt = keyAt + km.length;
        this.i++;
        this.node = void 0;
        let value = null;
        if (trimBlanks(stripComment(rest)) === "") {
          this.skipBlank();
          if (this.i < this.lines.length) {
            const next = this.indent();
            const seq = isSeqItem((this.lines[this.i] ?? "").slice(next));
            if (next > indent || seq && next === indent) {
              value = this.block(seq ? indent : indent + 1, depth2 + 1);
            }
          }
        } else {
          value = this.inlineValue(trimBlanks(rest), restAt, indent, depth2 + 1, true);
        }
        const node = pairs ? this.take(restAt) : void 0;
        if (this.assign(out, key, value, keyAt, keyEnd) && pairs && node) {
          pairs.push({ key, keyRange: { start: keyAt, end: keyEnd }, value: node });
        }
        if (node) mapEnd = Math.max(mapEnd, keyEnd + 1, node.range.end);
      } catch (err) {
        if (!pairs || !(err instanceof YamlError)) throw err;
        const bad2 = this.report(err);
        if (key !== void 0 && !UNSAFE_KEYS2.has(key)) {
          pairs.push({ key, keyRange: { start: keyAt, end: keyEnd } });
        }
        mapEnd = Math.max(mapEnd, this.lineRange(entryLine)[1]);
        this.resync(Math.max(this.i, bad2 + 1, entryLine + 1), indent);
      }
    }
    this.endNode(mapNode, mapEnd);
    return out;
  }
  read() {
    let from = this.skip(this.start, this.end);
    const l = this.lineOf(from, 0);
    if (from === this.at[l] && trimBlanks(this.lines[l] ?? "") === "---")
      from = this.skip(from + 3, this.end);
    const flowAt = this.flowAt(from);
    const ch = this.src[flowAt];
    if (flowAt < this.end && (ch === "{" || ch === "[")) {
      const errors = this.diagnostics.list.length;
      this.rootFlow = this.tree;
      const [value2, end] = this.flow(from, this.end, "", 0);
      this.rootFlow = false;
      const rest = this.skip(end, this.end);
      if (rest >= this.end) return value2;
      if (this.tree && this.diagnostics.list.length > errors) {
        const [, to] = this.lineRange(this.lineOf(rest, 0));
        this.report(new YamlError("YAML_SYNTAX", END_EXPECTED, rest, to));
        return value2;
      }
    }
    if (this.tree) return this.readTree();
    const value = this.block(0, 0);
    this.skipBlank();
    if (this.i < this.lines.length && trimBlanks(this.lines[this.i] ?? "") !== "...") {
      this.fail(END_EXPECTED, ...this.lineRange(this.i));
    }
    return value;
  }
  /**
   * Tree mode: the root block, and after it ends early (a less indented line, or a mapping
   * after a sequence), each further block from the line where the last one stopped, with one
   * error for that line. The root is the first block that is a mapping (else the first block);
   * later mappings add their entries to it, and other later blocks are read only for their
   * errors.
   */
  readTree() {
    let first;
    let map;
    let root;
    for (; ; ) {
      this.skipBlank();
      if (this.i >= this.lines.length || trimBlanks(this.lines[this.i] ?? "") === "...") break;
      const from = this.i;
      if (first) {
        const [at, to] = this.lineRange(from);
        this.report(new YamlError("YAML_SYNTAX", END_EXPECTED, at, Math.max(to, at)));
      }
      let value;
      try {
        value = this.block(0, 0);
      } catch (err) {
        if (!(err instanceof YamlError)) throw err;
        this.i = Math.max(this.i, this.report(err) + 1, from + 1);
        continue;
      }
      if (this.i === from) this.i++;
      const node = this.node;
      first ??= [value, node];
      if (node?.kind !== "map") continue;
      const entries = value;
      if (root && map) for (const pair of node.pairs) this.merge(map, root, pair, entries);
      else [root, map] = [node, entries];
    }
    this.node = root ?? first?.[1];
    return map ?? first?.[0] ?? null;
  }
  /** Tree mode: add `pair` of a later root mapping (values in `from`) to the root. */
  merge(map, root, pair, from) {
    root.range.end = Math.max(root.range.end, pair.value?.range.end ?? pair.keyRange.end);
    if (Object.hasOwn(map, pair.key)) {
      const { start, end } = pair.keyRange;
      root.pairs.push(
        this.onDup(pair.key, start, end, false) ? pair : { key: pair.key, keyRange: pair.keyRange }
      );
      return;
    }
    if (pair.value && Object.hasOwn(from, pair.key)) map[pair.key] = from[pair.key] ?? null;
    root.pairs.push(pair);
  }
  /** Run the read, converting thrown parse errors into diagnostics. */
  run() {
    try {
      for (let i = this.start; i < this.end; i++) {
        if (this.src.charCodeAt(i) !== NUL) continue;
        const message = "null byte is not allowed in input";
        if (this.tree) this.report(new YamlError("YAML_SYNTAX", message, i, i + 1));
        else this.fail(message, i);
      }
      const value = this.read();
      if (!this.tree) return { value, diagnostics: this.diagnostics.list };
      const list = [...this.diagnostics.list].sort((a, b) => a.range.start - b.range.start);
      return { value, root: this.node ?? null, diagnostics: list };
    } catch (err) {
      if (!(err instanceof YamlError)) throw err;
      this.diagnostics.error(err.code, `Invalid YAML: ${err.message}.`, {
        start: err.start,
        end: err.end
      });
      if (!this.tree) return { value: null, diagnostics: this.diagnostics.list };
      return { value: null, root: null, diagnostics: this.diagnostics.list };
    }
  }
};
function parseYaml(src, options = {}) {
  return new YamlReader(
    src,
    options.start ?? 0,
    options.end ?? src.length,
    options.indent ?? "",
    new Diagnostics(),
    options.tree === true
  ).run();
}

// core/src/preprocess/frontmatter.ts
function hspace(src, at) {
  let i = at;
  while (i < src.length) {
    const c = src.charCodeAt(i);
    if (c === LF || c === CR || !isSpace(c)) break;
    i++;
  }
  return i;
}
function nextLine(src, at) {
  return at + newlineAt(src, at);
}
function isFence(src, start, end, indent = "") {
  const dash = start + indent.length;
  return src.startsWith(indent, start) && src.startsWith("---", dash) && hspace(src, dash + 3) === end;
}
function skippableLine(src, start) {
  const first = hspace(src, start);
  const end = lineEnd(src, first);
  if (end >= src.length) return -1;
  if (end > first) {
    if (!src.startsWith("%%", first)) return -1;
    if (src.charCodeAt(first + 2) === LBRACE) {
      const close = src.indexOf("}%%", first + 3);
      if (close === -1 || close >= end || hspace(src, close + 3) !== end) return -1;
    }
  }
  return nextLine(src, end);
}
function scanFrontMatter(src, diagnostics) {
  let lineStart = src.charCodeAt(0) === BOM ? 1 : 0;
  for (let next; (next = skippableLine(src, lineStart)) !== -1; ) lineStart = next;
  const dash = hspace(src, lineStart);
  const openEnd = lineEnd(src, dash);
  if (!isFence(src, dash, openEnd)) return { bodyStart: 0, fenceStart: 0 };
  const indent = src.slice(lineStart, dash);
  const opener = { start: dash, end: dash + 3 };
  const yamlStart = nextLine(src, openEnd);
  let first = yamlStart;
  let closer = -1;
  let unindented = -1;
  for (let at = yamlStart, end; at < src.length && closer <= first; at = nextLine(src, end)) {
    end = lineEnd(src, at);
    if (isFence(src, at, end, indent)) closer = at;
    else if (at === first && trimBack(src, end, at) === at) first = nextLine(src, end);
    else if (unindented === -1 && indent && isFence(src, at, end)) unindented = at;
  }
  if (closer !== -1) {
    const bodyStart = nextLine(src, lineEnd(src, closer));
    return {
      bodyStart,
      fenceStart: lineStart,
      frontMatter: interpret(
        src,
        { start: lineStart, end: bodyStart },
        yamlStart,
        closer,
        indent,
        diagnostics
      )
    };
  }
  if (unindented !== -1) {
    diagnostics.warning(
      "FRONT_MATTER_IGNORED",
      "The front matter was not read: its closing `---` needs the indent of the opening one.",
      opener
    );
    return { bodyStart: nextLine(src, lineEnd(src, unindented)), fenceStart: lineStart };
  }
  diagnostics.error(
    "UNCLOSED_FRONT_MATTER",
    `The front matter is never closed. Add a line with ${indent ? "the same indent and " : ""}\`---\` after it.`,
    { start: src.length, end: src.length },
    { related: [{ message: "The front matter starts here.", range: opener }] }
  );
  return { bodyStart: src.length, fenceStart: lineStart };
}
function closedFrontMatterEnd(src, at) {
  const openEnd = lineEnd(src, at);
  if (!isFence(src, at, openEnd)) return -1;
  for (let line = nextLine(src, openEnd), end; line > openEnd && line < src.length; line = nextLine(src, end)) {
    end = lineEnd(src, line);
    if (isFence(src, line, end)) {
      const after = nextLine(src, end);
      return after === end ? -1 : after;
    }
  }
  return -1;
}
function interpret(src, range, yamlStart, yamlEnd, indent, diagnostics) {
  let end = yamlEnd;
  if (end > yamlStart && src.charCodeAt(end - 1) === LF) end--;
  if (end > yamlStart && src.charCodeAt(end - 1) === CR) end--;
  const yamlRange = { start: yamlStart, end };
  let value = indent ? void 0 : simpleConfig(src, yamlStart, end);
  if (!value) {
    const yaml = parseYaml(src, { start: yamlStart, end, indent });
    diagnostics.list.push(...yaml.diagnostics);
    value = yaml.value;
  }
  const fm = { range, yamlRange, data: null };
  if (value === null) return fm;
  if (!isYamlMap(value)) {
    diagnostics.warning(
      "FRONT_MATTER_NOT_A_MAPPING",
      "The front matter should be a YAML mapping such as `title: \u2026`; it was ignored.",
      yamlRange
    );
    return fm;
  }
  fm.data = value;
  const { title, config, displayMode } = value;
  if (title) fm.title = String(title);
  if (isYamlMap(config)) fm.config = config;
  else if (config !== void 0 && config !== null) {
    diagnostics.warning(
      "FRONT_MATTER_CONFIG",
      "The front matter `config` should be a mapping of config keys; it was ignored.",
      yamlRange
    );
  }
  if (displayMode) {
    const cfg = fm.config ??= {};
    const gantt = cfg.gantt ??= {};
    if (isYamlMap(gantt)) gantt.displayMode = String(displayMode);
  }
  return fm;
}

// core/src/preprocess/preprocess.ts
function preprocess(src) {
  const diagnostics = new Diagnostics();
  const { bodyStart, fenceStart, frontMatter } = scanFrontMatter(src, diagnostics);
  const directives = [];
  src.slice(0, fenceStart).replace(/^\s*%%\{.*/gm, (line, at) => {
    scanDirectives(src.slice(0, at + line.length), at, diagnostics, directives);
    return line;
  });
  scanDirectives(src, bodyStart, diagnostics, directives);
  const result = { bodyStart, directives, diagnostics: diagnostics.list };
  if (frontMatter) result.frontMatter = frontMatter;
  return result;
}

// core/src/preprocess/diagram-start.ts
function skipTrivia(src, from, directiveAt) {
  let i = from;
  for (; ; ) {
    while (isSpace(src.charCodeAt(i))) i++;
    if (!src.startsWith("%%", i) || src[i + 2] === "{" && directiveAt.has(i)) return i;
    const eol = src.indexOf("\n", i);
    if (eol === -1) return src.length;
    i = eol;
  }
}
function lead(src, from, pre) {
  const starts = new Set(pre.directives.map((d) => d.range.start));
  let i = skipTrivia(src, from, starts);
  for (const { range } of pre.directives) {
    if (range.end <= i) continue;
    if (range.start > i) break;
    i = skipTrivia(src, range.end, starts);
  }
  return i;
}
function diagramStart(src, pre) {
  let i = lead(src, pre.bodyStart, pre);
  const after = closedFrontMatterEnd(src, i);
  if (after !== -1) i = lead(src, after, pre);
  return i;
}

// core/src/preprocess/detect-text.ts
function detectText(src, start, pre, options = {}) {
  let text = "";
  let at = start;
  for (const { range } of pre.directives) {
    if (range.end <= at) continue;
    text += src.slice(at, Math.max(at, range.start));
    at = range.end;
  }
  text += src.slice(at);
  let out = "";
  let from = 0;
  for (let c = text.indexOf("%%"); c >= 0; c = text.indexOf("%%", from)) {
    const eol = text.indexOf("\n", c);
    if (eol < 0 && options.keepLastLineComment) break;
    const line = text.lastIndexOf("\n", c) + 1;
    out += text.slice(from, line) + text.slice(line, c).trimEnd();
    from = eol < 0 ? text.length : eol;
  }
  return from === 0 ? text : out + text.slice(from);
}
function firstPartyDetects(src, start, pre) {
  const body = src.slice(start);
  const comments = body.includes("%%");
  let cut;
  return (test) => test(body) || comments && test(cut ??= detectText(src, start, pre, { keepLastLineComment: true }));
}

// mermaid-base/src/analysis-cache.ts
function dataAstOf(options, plugin, readsAst) {
  return options.output?.dataAst ?? (!plugin.leanParse || readsAst);
}
function parseStep(plugin, text, ctx, lean, astIds) {
  let parse = plugin.parse(text, lean ? { ...ctx, lean, astIds } : ctx);
  if (parse.lean && parse.diagnostics.some((d) => d.severity === "error"))
    parse = plugin.parse(text, ctx);
  if (parse.lean) return { lean: parse };
  const full = parse;
  const { model, diagnostics, embeds, edgeCount } = full;
  return { lean: { lean: true, model, diagnostics, embeds, edgeCount }, full };
}
function fullParse(plugin, text, ctx) {
  const parse = plugin.parse(text, ctx);
  if (parse.lean) throw new MermaidError("INTERNAL", `${plugin.id}: lean parse unasked`);
  return parse;
}
function sectionOf(detected, plugin) {
  const own2 = plugin?.configSection ?? plugin?.id ?? detected.id;
  return detected.section && detected.section !== own2 ? [detected.section, own2] : own2;
}
var CACHE_SIZE = 32;
var AnalysisCache = class {
  entries = /* @__PURE__ */ new Map();
  get(text, snap2) {
    const hit = this.entries.get(text);
    return hit && hit.snap === snap2 ? hit.analysis : void 0;
  }
  set(text, snap2, analysis) {
    this.entries.delete(text);
    this.entries.set(text, { snap: snap2, analysis });
    if (this.entries.size > CACHE_SIZE) this.entries.delete(this.entries.keys().next().value);
  }
  clear() {
    this.entries = /* @__PURE__ */ new Map();
  }
};

// mermaid-base/src/config-snapshot.ts
var INTEGRATOR_KEYS = [
  "measurer",
  "deterministic",
  "fontTables",
  "linkSchemes",
  "output",
  "limits"
];
var isPlain = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var UNSAFE2 = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function copyValue(v) {
  if (Array.isArray(v)) return v.map(copyValue);
  return isPlain(v) ? mergeInto({}, v) : v;
}
function mergeInto(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (UNSAFE2.has(k) || v === void 0) continue;
    const t = target[k];
    target[k] = isPlain(v) ? mergeInto(isPlain(t) ? { ...t } : {}, v) : copyValue(v);
  }
  return target;
}
function freeze(value) {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}
function withLimits(config, options) {
  return { config, options, limits: resolveLimits(config, options.limits) };
}
function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableJson(value[k])}`);
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}
function optionsKey(options, table) {
  const { measurer, fontTables: _fontTables, ...rest } = options;
  const key = measurer ? { ...rest, measurer: measurer.id } : rest;
  return table && table.id !== "table" ? { ...key, fontTables: table.id } : key;
}
function defaultIdPrefix(text, config, options, units) {
  const unit = units.id === "px" ? "" : `\0${units.id}`;
  const input = `${text}\0${stableJson(config)}\0${stableJson(options)}${unit}`;
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `mermaid-${(h >>> 0).toString(36)}`;
}
function snapshot(input) {
  const config = {};
  const options = {};
  if (isPlain(input))
    for (const [k, v] of Object.entries(input)) {
      if (INTEGRATOR_KEYS.includes(k)) options[k] = v;
      else if (!UNSAFE2.has(k)) config[k] = v;
    }
  const merged = mergeInto({}, config);
  if (typeof merged.fontFamily === "string") {
    const vars = merged.themeVariables ?? {};
    if (vars.fontFamily === void 0)
      merged.themeVariables = { ...vars, fontFamily: merged.fontFamily };
  }
  return withLimits(freeze(merged), Object.freeze(options));
}
function overlay(base, extra) {
  const next = snapshot(extra);
  const limits = base.options.limits || next.options.limits ? { ...base.options.limits, ...next.options.limits } : void 0;
  return withLimits(
    freeze(mergeInto(mergeInto({}, base.config), next.config)),
    Object.freeze({ ...base.options, ...next.options, ...limits ? { limits } : {} })
  );
}
var OVERLAY_CACHE_SIZE = 16;
var Overlays = class {
  base;
  snapshots = /* @__PURE__ */ new Map();
  measurerIds = /* @__PURE__ */ new WeakMap();
  measurers = 0;
  /** `site` with `extra` merged over it. */
  get(site, extra) {
    if (this.base !== site) {
      this.snapshots.clear();
      this.base = site;
    }
    const key = this.key(extra);
    let s = this.snapshots.get(key);
    if (s) {
      this.snapshots.delete(key);
    } else {
      s = overlay(site, extra);
      if (this.snapshots.size >= OVERLAY_CACHE_SIZE)
        this.snapshots.delete(this.snapshots.keys().next().value);
    }
    this.snapshots.set(key, s);
    return s;
  }
  // A measurer counts by identity: two measurers are never equal by their contents.
  key(extra) {
    const { measurer, ...rest } = extra;
    if (measurer === void 0 || measurer === null || typeof measurer !== "object")
      return stableJson(extra);
    let n = this.measurerIds.get(measurer);
    if (n === void 0) this.measurerIds.set(measurer, n = ++this.measurers);
    return `${n}\0${stableJson(rest)}`;
  }
};
function applyInitConfig(args, first, last, own2) {
  const value = args.config;
  if (value === void 0) return;
  delete args.config;
  const set2 = (s, v) => {
    args[s] = isPlain(args[s]) && isPlain(v) ? mergeInto({ ...args[s] }, v) : v;
  };
  if (last && isPlain(value)) {
    for (const [k, v] of Object.entries(value)) set2(k in own2 ? first : last, { [k]: v });
  } else {
    set2(first, value);
  }
}
function directiveConfig(pre, section) {
  const out = [];
  if (pre.directives.length === 0) return out;
  const [first, last] = typeof section === "string" ? [section] : section ?? [];
  const own2 = KEY_TREE[first];
  for (const d of pre.directives) {
    if (d.kind === "wrap") out.push({ wrap: true });
    else if (d.kind === "init" && isPlain(d.args)) {
      const args = { ...d.args };
      if (first) applyInitConfig(args, first, last, own2);
      out.push(args);
    }
  }
  return out;
}
function getOrSet(map, key, create) {
  let value = map.get(key);
  if (value === void 0) map.set(key, value = create());
  return value;
}
function buildPluginDefaults(plugin, detected) {
  const defaults = {};
  if (plugin.configDefaults) defaults[plugin.configSection ?? plugin.id] = plugin.configDefaults;
  if (detected.section) defaults[detected.section] = CORE_DEFAULTS2[detected.section];
  if (plugin.layoutEngine) defaults.layout = plugin.layoutEngine.default;
  if (detected.layout) defaults.layout = detected.layout;
  return defaults;
}
function resolveSiteConfig(snap2, plugin, detected, section, fragments) {
  const recorded = [];
  const site = resolveSite(
    CORE_DEFAULTS2,
    snap2.config,
    buildPluginDefaults(plugin, detected),
    {
      warn: (w) => void recorded.push(w),
      section,
      ...fragments.length > 0 ? { fragments } : {}
    }
  );
  return { site, warnings: recorded };
}
var SiteConfigs = class {
  bySnapshot = /* @__PURE__ */ new WeakMap();
  fragments = [];
  get(snap2, plugin, detected, section, fragments) {
    if (fragments !== this.fragments) {
      this.fragments = fragments;
      this.bySnapshot = /* @__PURE__ */ new WeakMap();
    }
    const byPlugin = getOrSet(this.bySnapshot, snap2, () => /* @__PURE__ */ new WeakMap());
    const byType = getOrSet(byPlugin, plugin, () => /* @__PURE__ */ new Map());
    const bySection = getOrSet(byType, detected.type, () => /* @__PURE__ */ new Map());
    return getOrSet(
      bySection,
      String(section),
      () => resolveSiteConfig(snap2, plugin, detected, section, fragments)
    );
  }
};
var TEXT_CONFIGS = 8;
function textConfig(texts, hit, front, directives, warn) {
  const key = front || directives[0] ? dataKey([front, directives]) : void 0;
  if (key === void 0) return resolveText(hit.site, front, directives, { warn });
  let byKey = texts.get(hit);
  if (!byKey) texts.set(hit, byKey = /* @__PURE__ */ new Map());
  let t = byKey.get(key);
  if (t) byKey.delete(key);
  else {
    const warnings = [];
    t = [
      resolveText(hit.site, front, directives, { warn: (w) => void warnings.push(w) }),
      warnings
    ];
    if (byKey.size >= TEXT_CONFIGS) byKey.delete(byKey.keys().next().value);
  }
  byKey.set(key, t);
  for (const w of t[1]) warn(w);
  return t[0];
}

// mermaid-base/src/errors.ts
var why = (e) => e instanceof Error ? e.message : String(e);
function toMermaidError(e) {
  if (e instanceof MermaidError) return e;
  const limit = asLimitError(e);
  if (limit) return new MermaidError("LIMIT", limit.message, { cause: limit });
  return new MermaidError("INTERNAL", why(e), { cause: e });
}
function unsupportedDiagram(type) {
  return new MermaidError(
    "UNSUPPORTED_DIAGRAM",
    `Diagram type "${type}" is not supported by this version of mermaid.`
  );
}
function unregisteredPluginHint() {
  const node = false;
  return `
To use a plugin's diagram, register it with registerPlugins${node ? " or @mermaid-js/plugin-autoload" : ""}.`;
}
var WARNING_KEYS = ["path", "source", "feature", "shapes", "astIds"];
function hint(w, fragments, registered) {
  if (w.code.endsWith("_NOT_RENDERED"))
    return registered ? "" : " Use @mermaid-js/mermaid-max or see the v13 migration guide.";
  const html = w.code === "CONFIG_REMOVED_KEY" && w.path?.endsWith("htmlLabels");
  const key = html ? "html" : w.code === "LOOK_REMOVED" && "handDrawn";
  return !key || fragments.some((f) => key in f.keys) ? "" : ` For ${html ? "HTML labels" : key}, register @mermaid-js/plugin-${html ? "html-labels" : "hand-drawn"}.`;
}
function cloneWarning(w) {
  const out = { code: w.code, message: w.message };
  if (w.range !== void 0) out.range = { start: w.range.start, end: w.range.end };
  if (w.related !== void 0)
    out.related = w.related.map((r) => ({
      message: r.message,
      range: { start: r.range.start, end: r.range.end }
    }));
  for (const k of WARNING_KEYS) {
    const v = w[k];
    if (v !== void 0) out[k] = Array.isArray(v) ? [...v] : v;
  }
  return out;
}
var toWarning = (w, fragments, registered) => {
  const suffix = hint(w, fragments, registered);
  return cloneWarning(suffix ? { ...w, message: w.message + suffix } : w);
};

// core/src/text/inline.ts
var FEATURES = [
  {
    open: "$$",
    close: "$$",
    warning: {
      code: "MATH_NOT_RENDERED",
      message: "Math ($$\u2026$$) is not rendered without a math extension: the TeX is shown as written."
    },
    ascii: {
      code: "ASCII_DROPPED",
      feature: "math",
      message: "Text output has no math ($$\u2026$$): the TeX is shown as written."
    }
  },
  {
    // D296: v12's prefixes plus `fad`, with no left boundary (`sofa:fa-x` matches). The icons
    // extension's provider has the same regex (`plugin-icons/src/index.ts` `LABEL`): keep them
    // equal. Not shared, since an exported constant costs core bytes (R-PERF-8). `extract`
    // looks for `:fa-` (and `$$`) before it looks for spans: keep that with these.
    // cspell:disable-next-line
    pattern: /(fa[bdklrs]?):fa-([\w-]+)/,
    warning: {
      code: "ICON_NOT_RENDERED",
      message: "Icons (fa:fa-\u2026) are not rendered without an icons extension: the text is shown as written."
    },
    ascii: {
      code: "ASCII_DROPPED",
      feature: "icon",
      message: "Text output has no icons (fa:fa-\u2026): the text is shown as written."
    }
  }
];
var PLACEHOLDER = 64976;
var MAX_BOXES = 32;
var INLINE_LIMIT = {
  code: "INLINE_LIMIT",
  message: `A label has more than ${MAX_BOXES} inline spans, or a character in U+FDD0\u2013U+FDEF: those spans are shown as written.`
};
var hex2 = (n) => n.toString(16).padStart(4, "0");
var RE_PLACEHOLDER = new RegExp(
  `[\\u${hex2(PLACEHOLDER)}-\\u${hex2(PLACEHOLDER + MAX_BOXES - 1)}]`
);
var roomIn = (raw) => RE_PLACEHOLDER.test(raw) ? 0 : MAX_BOXES;
function finder(by) {
  const { open, close, pattern } = by;
  const re = pattern ? new RegExp(pattern.source, `${pattern.flags.replace(/[gmy]/g, "")}g`) : new RegExp(`${escape(open)}([^]*?)${escape(close)}`, "g");
  return (raw, at) => {
    re.lastIndex = at;
    for (let m = re.exec(raw); m; m = re.exec(raw)) {
      const start = m.index;
      if (m[0]) return { by, start, next: re.lastIndex, source: pattern ? m[0] : m[1] };
      re.lastIndex = start + (raw.codePointAt(start) > 65535 ? 2 : 1);
    }
    return void 0;
  };
}
var escape = (text) => text.replace(/[^\w\s]/g, "\\$&");
var FINDERS = FEATURES.map(finder);
function earliest(finders, raw, at) {
  let found;
  for (const find of finders) {
    const f = find(raw, at);
    if (f && (!found || f.start < found.start)) found = f;
  }
  return found;
}
function warnUncovered(raw, covered, spans2, ascii) {
  for (const find of FINDERS)
    for (let s = find(raw, 0); s && !spans2.notRendered(s.by.ascii.feature); s = find(raw, s.next))
      if (!covered.some((c) => c.start <= s.start && s.next <= c.next))
        spans2.warn(ascii ? s.by.ascii : s.by.warning);
}
var boxSpan = (text, { width, height, baseline, node, monotone }) => monotone === true ? { kind: "box", text, width, height, baseline, node, monotone: true } : { kind: "box", text, width, height, baseline, node };
function inlineSpans(providers, warn, format = "svg", iconPacks, standIns = [], imageOrOptions) {
  const options = typeof imageOrOptions === "string" ? { image: imageOrOptions } : imageOrOptions;
  const ascii = format === "ascii";
  const finders = ascii ? [] : providers.map(finder);
  const given = /* @__PURE__ */ new Set();
  const notDrawn = /* @__PURE__ */ new Set();
  const scratch2 = {};
  const once = (w) => {
    let key = `${w.code}
${w.message}`;
    for (const { warning, ascii: dropped } of FEATURES)
      if (w.code === warning.code) notDrawn.add(key = dropped.feature);
    if (w.code === "ASCII_DROPPED" && w.feature) notDrawn.add(key = w.feature);
    if (given.has(key)) return;
    given.add(key);
    warn(w);
  };
  const requestFor = (font, measurer) => ({
    font,
    measurer,
    metrics: measurer.metrics(font),
    ex: font.size / 2,
    warn: once,
    iconPacks,
    scratch: scratch2,
    standIns
  });
  const self = {
    warn: once,
    scratch: scratch2,
    image: options?.image === void 0 ? void 0 : { securityLevel: options.image, ascii },
    link: {
      securityLevel: options?.securityLevel ?? options?.image ?? "strict",
      linkSchemes: options?.linkSchemes,
      ascii
    },
    notRendered: (feature) => notDrawn.has(feature),
    label(raw, font, measurer, { maxWidth, markup, role, minWidth, style }) {
      if (ascii || !self.boxer || RE_PLACEHOLDER.test(raw)) return void 0;
      const box = self.boxer(raw, {
        ...requestFor(font, measurer),
        maxWidth,
        markup,
        role,
        ...minWidth !== void 0 && { minWidth },
        ...style ? { style } : {}
      });
      if (!box) return void 0;
      return { source: String.fromCharCode(PLACEHOLDER), boxes: [boxSpan(raw, box)] };
    },
    extract(raw, font, measurer) {
      if (finders.length === 0 && !raw.includes("$$") && !raw.includes(":fa-")) return void 0;
      const room = roomIn(raw);
      const spans2 = [];
      const boxes = [];
      let request;
      let source = "";
      let at = 0;
      for (let found = earliest(finders, raw, at); found; found = earliest(finders, raw, at)) {
        const { by, start, next } = found;
        spans2.push(found);
        let box;
        if (boxes.length === room) once(INLINE_LIMIT);
        else box = by.box(found.source, request ??= requestFor(font, measurer));
        if (box) {
          source += raw.slice(at, start) + String.fromCharCode(PLACEHOLDER + boxes.length);
          boxes.push(boxSpan(raw.slice(start, next), box));
        } else source += raw.slice(at, next);
        at = next;
      }
      warnUncovered(raw, spans2, self, ascii);
      return boxes.length > 0 ? { source: source + raw.slice(at), boxes } : void 0;
    }
  };
  return self;
}

// core/src/text/measurer.ts
var Style = {
  Bold: 1,
  Italic: 2,
  Mono: 4,
  Sub: 8,
  Sup: 16,
  Underline: 32,
  Strike: 64
};
var SMALLER = 1.2;
var MONOTONE = /* @__PURE__ */ new WeakSet();
var markMonotone = (measurer) => (MONOTONE.add(measurer), measurer);
var isMonotoneMeasurer = (measurer) => MONOTONE.has(measurer);

// core/src/text/metrics.ts
var FACES = {
  __proto__: null,
  arimo: [
    905,
    212,
    33,
    "7q7q9vfgfgopij5b9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg7q7qg8g8g8fgs7ijijk2k2ijgzlmk27qdwijfgn5k2lmijlmk2ijgzk2ijq8ijijgz7q7q7qd1fg99fgfgdwfgfg7qfgfg6666dw66n5fgfgfgfg99dw7qfgdwk2dwdwdw9a789ag87q99fgfgfgfg78fg99khaafgg800khfcb4f9999999g0ex999999a5fgn6n6n6gzijijijijijijrsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopdwfgfgfgfg7q7q7q7qfgfgfgfgfgfgfgf9gzfgfgfgfgdwfgdw",
    "7q99d6fgfgopk26m9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg9999g8g8g8gzr3k2k2k2k2ijgzlmk27qfgk2gzn5k2lmijlmk2ijgzk2ijq8ijijgz997q99g8fg99fggzfggzfg99gzgz7q7qfg7qopgzgzgzgzatfg99gzfglmfgfgdwat7satg87q99fgfgfgfg7sfg99khaafgg800khfcb4f9999999gofg999999a5fgn6n6n6gzk2k2k2k2k2k2rsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopfgfgfgfgfg7q7q7q7qgzgzgzgzgzgzgzf9gzgzgzgzgzfggzfg"
  ],
  "courier new": [
    833,
    300,
    0,
    "gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo00gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo",
    "gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo00gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo"
  ]
};

// core/src/text/table.ts
var SANS_FACE = "arimo";
var MONO_FACE = "courier new";
var ALIASES = new Map([
  ...[
    "courier",
    "monospace",
    "ui-monospace",
    "andale mono",
    "dejavu sans mono",
    "liberation mono",
    "menlo",
    "monaco",
    "pt mono"
  ].map((name) => [name, MONO_FACE]),
  ...["arial", "liberation sans", "helvetica"].map((name) => [name, SANS_FACE])
]);
var LATIN1_AT = 127 - 32;
function unpack(packed) {
  const out = new Uint16Array(packed.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(packed.slice(i * 2, i * 2 + 2), 36);
  return out;
}
function meanLower(table) {
  let sum = 0;
  for (let c = 97; c <= 122; c++) sum += table[c - 32] ?? 0;
  return Math.round(sum / 26);
}
function toFace([ascent, descent, lineGap, regular, bold, ranges]) {
  const weight = (packed, w) => {
    const table = unpack(packed);
    return { table, other: meanLower(table), ranges: ranges?.[w] };
  };
  return {
    weights: [weight(regular, 0), weight(bold, 1)],
    vertical: [ascent, descent, ascent + descent + lineGap]
  };
}
var builtInRow = (name) => FACES[ALIASES.get(name) ?? name];
var ZWJ = 8205;
var VS16 = 65039;
var KEYCAP = 8419;
var RE_KEY2 = /[\d#*]/;
var wideUnits = (mono) => mono ? 1200 : 1e3;
var isRegional = (cp = 0) => cp >= 127462 && cp <= 127487;
var isTone = (cp = 0) => cp >= 127995 && cp <= 127999;
var isSymbol = (cp = 0) => cp >= 8448 && cp <= 11263;
var isEmoji = (cp = 0) => cp >= 126976 && cp <= 131071 && !isRegional(cp) && !isTone(cp) || isSymbol(cp);
function joins(text, i, end, cp, prev, beforeZwj) {
  if (isTone(cp)) return isEmoji(prev);
  if (cp === KEYCAP) return end - i === (prev === VS16 ? 2 : 1) && RE_KEY2.test(text.charAt(i));
  if (isEmoji(cp)) return prev === ZWJ && beforeZwj;
  return cp > 65535 ? cp >> 12 === 224 : isZeroWidth(cp);
}
function glyphEnd(text, i, to = text.length) {
  let cp = text.codePointAt(i);
  let end = i + (cp > 65535 ? 2 : 1);
  if (isRegional(cp) && end < to && isRegional(text.codePointAt(end))) end += 2;
  let prev = cp;
  let emoji = isEmoji(cp);
  let beforeZwj = false;
  for (; end < to; end += cp > 65535 ? 2 : 1, prev = cp) {
    cp = text.codePointAt(end);
    if (!joins(text, i, end, cp, prev, beforeZwj)) break;
    if (cp === ZWJ) beforeZwj = emoji;
    emoji = isEmoji(cp) || (isTone(cp) || cp === VS16 && prev !== VS16) && emoji;
  }
  return end;
}
function isWide(c) {
  return c >= 4352 && c <= 4447 || c >= 11904 && c <= 42191 || c >= 44032 && c <= 55203 || c >= 63744 && c <= 64255 || c >= 65072 && c <= 65103 || c >= 65280 && c <= 65376 || c >= 65504 && c <= 65510;
}
function isZeroWidth(c) {
  return c < 32 || c >= 127 && c < 160 || c === 173 || c >= 768 && c <= 879 || c >= 8203 && c <= 8207 || c >= 56320 && c <= 57343 || c >= 65024 && c <= 65039 || c === 65279;
}
function tableWidth(f, text, from, to, font, style) {
  return unitsWidth(tableUnits(f, text, from, to, font, style), tableSize(font, style));
}
function tableSize(font, style) {
  return style & (Style.Sub | Style.Sup) ? font.size / SMALLER : font.size;
}
function unitsWidth(units, size) {
  return units * size / 1e3;
}
function tableUnits(f, text, from, to, font, style) {
  const a = f.weights[(style & Style.Bold) !== 0 || font.weight >= 600 ? 1 : 0];
  const mono = (style & Style.Mono) !== 0;
  const table = a.table;
  let units = 0;
  let last = 0;
  for (let i = from; i < to; i++) {
    const c = text.charCodeAt(i);
    if (c < SPACE || c >= ASCII_MAX)
      return units - last + glyphsUnits(a, mono, text, i > from ? i - 1 : i, to);
    units += last = mono ? 600 : table[c - SPACE] ?? a.other;
  }
  return units;
}
function glyphsUnits(a, mono, text, from, to) {
  let units = 0;
  for (let i = from, end; i < to; i = end) {
    end = glyphEnd(text, i, to);
    const cp = text.codePointAt(i);
    const next = end > i + 1 ? text.codePointAt(i + 1) : 0;
    const mark = next === VS16 ? i + 2 : i + 1;
    if (cp > 65535 ? cp >> 12 === 224 : isZeroWidth(cp)) continue;
    units += cp > 65535 || isSymbol(cp) && (next === VS16 || isTone(next)) || mark < end && text.charCodeAt(mark) === KEYCAP ? wideUnits(mono) : charAdvance(cp, mono, a);
  }
  return units;
}
function charAdvance(c, mono, { table, other, ranges }) {
  if (isWide(c)) return wideUnits(mono);
  if (mono) return 600;
  if (c < ASCII_MAX) return table[c - 32] ?? other;
  if (c <= LATIN1_MAX) return table[c - 160 + LATIN1_AT] ?? other;
  return ranges?.get(c) ?? other;
}
var SLICE = Symbol("slice");
var UNITS = Symbol("units");
function tableMeasurerWith(row, id) {
  const faces = /* @__PURE__ */ new Map();
  const stacks = /* @__PURE__ */ new Map();
  const face = (name) => {
    let f = faces.get(name);
    if (f) return f;
    const r = row(name);
    if (r) faces.set(name, f = toFace(r));
    return f;
  };
  let lastStack;
  let lastFace;
  const faceFor = (stack) => {
    if (stack === lastStack) return lastFace;
    let f = stacks.get(stack);
    if (!f) {
      for (const name of familyNames(stack)) if (f = face(name)) break;
      f ??= face(SANS_FACE);
      if (stacks.size >= 256) stacks.clear();
      stacks.set(stack, f);
    }
    lastStack = stack;
    return lastFace = f;
  };
  const slice = (text, from, to, font, style) => tableWidth(faceFor(font.family), text, from, to, font, style);
  let lastFont;
  let lastMetrics = { ascent: 0, descent: 0, lineHeight: 0 };
  const measurer = {
    id,
    width: (text, font, style) => slice(text, 0, text.length, font, style),
    metrics(font) {
      if (font === lastFont) return lastMetrics;
      const [ascent, descent, lineHeight] = faceFor(font.family).vertical;
      lastFont = font;
      return lastMetrics = {
        ascent: ascent * font.size / 1e3,
        descent: descent * font.size / 1e3,
        lineHeight: lineHeight * font.size / 1e3
      };
    }
  };
  const units = {
    units: (text, from, to, font, style) => tableUnits(faceFor(font.family), text, from, to, font, style),
    size: tableSize
  };
  return markMonotone(
    Object.defineProperties(measurer, {
      [SLICE]: { value: slice },
      [UNITS]: { value: units }
    })
  );
}
var tableMeasurer = tableMeasurerWith(builtInRow, "table");

// core/src/layout/layered/compound-state.ts
var Side = { Top: 0, Right: 1, Bottom: 2, Left: 3 };
function snapshot2(nodes, edges, levels, total) {
  return {
    nodes: nodes.map(({ x, y, w, h }) => ({ x, y, w, h })),
    edges: edges.map(({ route, labelX, labelY }) => ({ route, labelX, labelY })),
    levels: levels.map(({ x, y, ports }) => ({
      x,
      y,
      ports: ports.map(({ px: px2, py }) => ({ px: px2, py }))
    })),
    total
  };
}
function restore(s, nodes, edges, levels) {
  nodes.forEach((c, i) => Object.assign(c, s.nodes[i]));
  edges.forEach((e, i) => Object.assign(e, s.edges[i]));
  levels.forEach((level, i) => {
    const saved = s.levels[i];
    level.x = saved.x;
    level.y = saved.y;
    level.ports.forEach((port, j) => Object.assign(port, saved.ports[j]));
  });
  return s.total;
}
function appendPoint(route, x, y, a) {
  const len = route.length;
  if (len >= 3 && Math.abs(route[len - 3] - x) < 0.01 && Math.abs(route[len - 2] - y) < 0.01)
    return;
  route.push(x, y, a);
}
function appendRoute(route, part2, ox, oy) {
  for (let i = 0; i < part2.length; i += 3)
    appendPoint(route, part2[i] + ox, part2[i + 1] + oy, part2[i + 2]);
}
function addPort(level, e, inner, out, a, b) {
  let side = Side.Top;
  if (a === b) side = out ? opposite(startSide(level.dir)) : startSide(level.dir);
  const below = +(a === b && level.id === a && side === Side.Top);
  const port = { e, inner, out, side, below, hint: NaN, px: 0, py: 0, route: [] };
  level.ports.push(port);
  level.portOf.set(e * 2 + (out ? 0 : 1), port);
}
var START_SIDE = {
  TB: Side.Top,
  BT: Side.Bottom,
  LR: Side.Left,
  RL: Side.Right
};
function startSide(dir) {
  return START_SIDE[dir];
}
function opposite(side) {
  return side + 2 & 3;
}

// core/src/layout/layered/compound-levels.ts
var MAX_PORTS = 4e4;
function makeLevel(levelOf, id, dir) {
  const level = {
    id,
    dir,
    items: [],
    edges: [],
    own: [],
    ports: [],
    portOf: /* @__PURE__ */ new Map(),
    x: 0,
    y: 0
  };
  levelOf.set(id, level);
  return level;
}
function descend(t, from) {
  const { nodes, children, placed, depth: depth2, levelOf, order } = t;
  for (let q = from; q < order.length; q++) {
    const level = order[q];
    for (const item of level.items) {
      placed[item] = 1;
      depth2[item] = level.id < 0 ? 0 : depth2[level.id] + 1;
      if (nodes[item].isGroup) {
        const child = makeLevel(levelOf, item, nodes[item].dir ?? level.dir);
        child.items = children[item];
        order.push(child);
      }
    }
  }
}
function liftOut(t, root) {
  const { nodes, children, placed, depth: depth2, levelOf, order } = t;
  for (let i = 0; i < nodes.length; i++) {
    if (placed[i]) continue;
    const former = nodes[i].parent;
    children[former] = children[former].filter((c) => c !== i);
    nodes[i].parent = -1;
    root.items.push(i);
    placed[i] = 1;
    depth2[i] = 0;
    if (nodes[i].isGroup) {
      const from = order.length;
      const child = makeLevel(levelOf, i, nodes[i].dir ?? t.rootDir);
      child.items = children[i];
      order.push(child);
      descend(t, from);
    }
  }
}
function levelsOf(nodes, rootDir) {
  const n = nodes.length;
  const levelOf = /* @__PURE__ */ new Map();
  const order = [];
  const root = makeLevel(levelOf, -1, rootDir);
  const children = [];
  for (let i = 0; i < n; i++) children.push([]);
  const rootItems = [];
  for (let i = 0; i < n; i++) {
    const p = nodes[i].parent;
    if (p >= 0 && p < n && p !== i && nodes[p].isGroup) children[p].push(i);
    else {
      nodes[i].parent = -1;
      rootItems.push(i);
    }
  }
  root.items = rootItems;
  order.push(root);
  const depth2 = new Int32Array(n);
  const t = { nodes, rootDir, children, placed: new Uint8Array(n), depth: depth2, levelOf, order };
  descend(t, 0);
  liftOut(t, root);
  for (let q = order.length - 1; q > 0; q--) {
    const level = order[q];
    let seq = Infinity;
    for (const item of level.items) if (nodes[item].seq < seq) seq = nodes[item].seq;
    if (seq !== Infinity) nodes[level.id].seq = seq;
  }
  for (const level of order) level.items.sort((a, b) => nodes[a].seq - nodes[b].seq || a - b);
  return { levelOf, order, depth: depth2 };
}
function budgetPorts({ nodes, edges, depth: depth2 }) {
  let ports = 0;
  for (const e of edges) {
    let a = e.src;
    let b = e.dst;
    let crossed2 = 0;
    for (; depth2[a] > depth2[b]; crossed2++) a = nodes[a].parent;
    for (; depth2[b] > depth2[a]; crossed2++) b = nodes[b].parent;
    for (; a !== b && nodes[a].parent !== nodes[b].parent; crossed2 += 2) {
      a = nodes[a].parent;
      b = nodes[b].parent;
    }
    if (a === b) continue;
    if (ports + crossed2 > MAX_PORTS) {
      e.src = a;
      e.dst = b;
    } else {
      ports += crossed2;
    }
  }
  return ports;
}
function assignEdge(c, ei) {
  const { nodes, edges, depth: depth2, levelOf, hooks } = c;
  const e = edges[ei];
  e.route = [];
  if (e.src === e.dst) {
    c.loops.push(ei);
    return;
  }
  let a = e.src;
  let b = e.dst;
  const aPath = [];
  const bPath = [];
  while (depth2[a] > depth2[b]) {
    aPath.push(a);
    a = nodes[a].parent;
  }
  while (depth2[b] > depth2[a]) {
    bPath.push(b);
    b = nodes[b].parent;
  }
  if (a === b) {
    if (hooks || e.labelW > 0) {
      c.stray.push(ei);
      return;
    }
    levelOf.get(a).own.push({ e: ei, a, b });
  } else {
    while (nodes[a].parent !== nodes[b].parent) {
      aPath.push(a);
      bPath.push(b);
      a = nodes[a].parent;
      b = nodes[b].parent;
    }
    levelOf.get(nodes[a].parent).edges.push({ e: ei, a, b });
  }
  for (const [path, out] of [
    [aPath, true],
    [bPath, false]
  ]) {
    for (const inner of path) addPort(levelOf.get(nodes[inner].parent), ei, inner, out, a, b);
  }
}
function assignEdges(c) {
  for (let ei = 0; ei < c.edges.length; ei++) assignEdge(c, ei);
}

// core/src/layout/layered/compound-own.ts
function clearOf(start, w, xs, gap) {
  let at = start;
  for (const x of [...xs].sort((p, q) => p - q)) if (x > at - gap && x < at + w + gap) at = x + gap;
  return at;
}
function verticalsAcross(edges, y0, y1) {
  const xs = [];
  for (const { route: r } of edges) {
    for (let k = 3; k < r.length; k += 3) {
      if (Math.abs(r[k] - r[k - 3]) > 1e-6) continue;
      const lo = Math.min(r[k + 1], r[k - 2]);
      const hi = Math.max(r[k + 1], r[k - 2]);
      if (lo < y1 - 1e-6 && hi > y0 + 1e-6) xs.push(r[k]);
    }
  }
  return xs;
}
function endpointBelow(item, e, out) {
  return (out ? e.src : e.dst) !== item;
}
function ownEdgesOf(stray, edges, depth2, hooks, pitch) {
  const out = [];
  const byMember = /* @__PURE__ */ new Map();
  for (const ei of stray) {
    const e = edges[ei];
    const fromGroup = depth2[e.src] < depth2[e.dst];
    const [group, member] = fromGroup ? [e.src, e.dst] : [e.dst, e.src];
    const own2 = { ei, group, member, fromGroup, offset: 0 };
    out.push(own2);
    if (!hooks) {
      let lines = byMember.get(member);
      if (!lines) byMember.set(member, lines = []);
      lines.push(own2);
    }
  }
  for (const lines of byMember.values())
    lines.forEach((own2, k) => own2.offset = (k - (lines.length - 1) / 2) * pitch);
  return out;
}
function ownBandHeight(labelled, top2, gapY, padTop) {
  let height = 0;
  for (const e of labelled) height += e.labelH + gapY;
  return Math.max(0, top2 + height - padTop);
}
function rightmostOwnLine({ nodes, level, lnodes, boxX, hooks }, own2) {
  let rightmost = -Infinity;
  for (const { member: m, offset } of own2) {
    let d = m;
    let x = 0;
    while (nodes[d].parent !== level.id) {
      x += nodes[d].x - (d === m ? 0 : nodes[d].w / 2);
      d = nodes[d].parent;
    }
    const dx = boxX(lnodes[level.items.indexOf(d)]);
    const mid = d === m ? dx : dx - nodes[d].w / 2 + x;
    const half = nodes[m].w / 2;
    const lineX = hooks ? mid + half - hooks.ownLineInset(nodes[m].w) : mid + offset;
    rightmost = Math.max(rightmost, lineX);
  }
  return rightmost;
}
function topBorderCrossings({ nodes, edges, level, lnodes, boxX }, dummies, levelOf) {
  const crossing2 = [];
  level.ports.forEach((port, i) => {
    if (port.side !== Side.Top) return;
    const d = dummies[i];
    if (d >= 0) {
      crossing2.push(boxX(lnodes[d]));
      return;
    }
    let x = boxX(lnodes[level.items.indexOf(port.inner)]);
    const item = nodes[port.inner];
    if (item.isGroup && endpointBelow(port.inner, edges[port.e], port.out))
      x += levelOf.get(port.inner).portOf.get(port.e * 2 + (port.out ? 0 : 1)).px - item.w / 2;
    crossing2.push(x);
  });
  return crossing2;
}
function setUpOwnEdges(c) {
  const { M, hooks } = c;
  c.ownEdges = ownEdgesOf(c.stray, c.edges, c.depth, hooks, M.portPitch);
  for (const own2 of c.ownEdges) {
    let list = c.ownByGroup.get(own2.group);
    if (!list) c.ownByGroup.set(own2.group, list = []);
    list.push(own2);
  }
  c.ownGapX = hooks ? hooks.cell / 2 : Math.max(M.endLabelAcross, M.portPitch / 2);
  c.ownGapY = hooks ? 0 : M.loopGap;
}
function bandTop(c, g) {
  return c.hooks ? c.hooks.cell : g.padTop;
}
function freeAcross(want, taken, pitch, member) {
  for (const step of [pitch, -pitch]) {
    let x = want;
    while (taken.some((t) => Math.abs(t - x) < pitch - 1e-6)) x += step;
    if (2 * Math.abs(x - member.x) <= member.w - pitch) return x;
  }
  return want;
}
function underTopTitle(group, width, offset, clearance) {
  const title = Math.max(0, group.minW - 2 * group.padX) / 2;
  const mid = group.titleSide * (width / 2 - group.padX - title);
  return !group.titleLow && title > 0 && Math.abs(offset - mid) < title + clearance;
}
function placeOwnEdges(c) {
  const { nodes, edges, hooks, M } = c;
  for (const { ei, group: g, member: m, fromGroup, offset } of c.ownEdges) {
    const e = edges[ei];
    const group = nodes[g];
    const member = nodes[m];
    const top2 = member.y - member.h / 2;
    let x;
    let frame;
    if (hooks) {
      x = hooks.ownTop(member, edges, M.portPitch);
      frame = group.y - group.h / 2 + hooks.cell;
    } else {
      const taken = edges.flatMap((o, oi) => {
        let k = o.src === m ? 0 : NaN;
        if (o.dst === m) k = o.route.length - 3;
        return oi !== ei && Math.abs(o.route[k + 1] - top2) < 1e-6 ? [o.route[k]] : [];
      });
      x = freeAcross(member.x + offset, taken, M.portPitch, member);
      frame = group.y - group.h / 2;
      if (underTopTitle(group, group.w, x - group.x, M.endLabelAcross)) frame += group.padTop;
    }
    e.route = fromGroup ? [x, frame, 0, x, top2, 0] : [x, top2, 0, x, frame, 0];
  }
}
function placeOwnLabels(c) {
  const { nodes, edges, ownGapX, ownGapY } = c;
  for (const [g, own2] of c.ownByGroup) {
    const group = nodes[g];
    let rightmostLine = -Infinity;
    for (const o of own2) rightmostLine = Math.max(rightmostLine, edges[o.ei].route[0]);
    let y = group.y - group.h / 2 + bandTop(c, group);
    for (const { ei } of own2) {
      const e = edges[ei];
      if (e.labelW <= 0) continue;
      const crossing2 = verticalsAcross(edges, y, y + e.labelH);
      e.labelX = clearOf(rightmostLine + ownGapX, e.labelW, crossing2, ownGapX) + e.labelW / 2;
      e.labelY = y + e.labelH / 2;
      y += e.labelH + ownGapY;
    }
  }
}

// core/src/layout/units.ts
var freeze2 = (o) => {
  for (const v of Object.values(o)) if (v && typeof v === "object") Object.freeze(v);
  return Object.freeze(o);
};
var PX_ENGINE = freeze2({
  portPitch: 16,
  minPitch: 8,
  portSep: 20,
  trackMargin: 18,
  trackPitch: 10,
  trackSpread: 14,
  levelMargin: 28,
  levelPitch: 12,
  levelLead: 12,
  levelClear: 8,
  levelTouch: 4,
  snap: 12,
  bendSnap: 24,
  leanClear: 40,
  fan: 24,
  loop: 26,
  loopGap: 6,
  loopLabel: 28,
  corner: 12,
  turnBreakpoint: 640,
  endLabelAlong: 4,
  endLabelAcross: 6
});
var pxProfile = freeze2({
  id: "px",
  pxPerUnit: { x: 1, y: 1 },
  builder: freeze2({
    nodePad: { x: 16, y: 12 },
    groupPad: 20,
    titlePad: 16,
    labelPatch: { x: 16, y: 8 },
    headRoom: 7,
    wrapWidth: 200,
    edgeWrap: 200,
    spacing: { node: 50, rank: 50, edge: 20 },
    minSpacing: { node: 0, rank: 0, edge: 0 },
    diagramPadding: 8
  }),
  engine: PX_ENGINE
});
var CELL_ENGINE = freeze2({
  portPitch: 2,
  minPitch: 1,
  portSep: 2,
  trackMargin: 2,
  trackPitch: 1,
  trackSpread: 2,
  levelMargin: 3,
  levelPitch: 1,
  levelLead: 1,
  levelClear: 1,
  levelTouch: 0.5,
  snap: 2,
  bendSnap: 3,
  leanClear: 5,
  fan: 3,
  loop: 3,
  loopGap: 1,
  loopLabel: 3,
  corner: 1,
  turnBreakpoint: 80,
  // On the grid an end label starts in the row (or column) just off the side, with one blank
  // cell between it and the line.
  endLabelAlong: 0,
  endLabelAcross: 1
});
var CELL_COMPACT = freeze2({
  // A text-form box is label + 2·x + 2 wide and lines + 2·y + 2 high: label + 4 × lines + 2.
  nodePad: { x: 1, y: 0 },
  groupPad: 1,
  // The title sits on the group's top border.
  titlePad: 0,
  labelPatch: { x: 2, y: 0 },
  headRoom: 1,
  wrapWidth: 25,
  edgeWrap: 25,
  spacing: { node: 2, rank: 4, edge: 1 },
  minSpacing: { node: 2, rank: 3, edge: 1 },
  diagramPadding: 0
});
var CELL_ROOMY = freeze2({
  ...CELL_COMPACT,
  nodePad: { x: 1, y: 1 },
  spacing: { node: 5, rank: 5, edge: 1 }
});
var CELL_PROFILES = {
  compact: freeze2({
    id: "cell",
    pxPerUnit: { x: 8, y: 16 },
    builder: CELL_COMPACT,
    engine: CELL_ENGINE,
    grid: 1
  }),
  roomy: freeze2({
    id: "cell",
    pxPerUnit: { x: 8, y: 16 },
    builder: CELL_ROOMY,
    engine: CELL_ENGINE,
    grid: 1
  })
};
function cellProfile(padding = "compact") {
  return CELL_PROFILES[padding];
}
function fromPx(profile, px2, axis, min = 0) {
  const scale2 = profile.pxPerUnit[axis];
  const v = scale2 === 1 ? px2 : Math.round(px2 / scale2);
  return Math.max(min, v);
}

// core/src/layout/layered/scratch.ts
var CAP = 1 << 20;
var buf = new ArrayBuffer(0);
var top = 0;
var depth = 0;
var most = 0;
function take(bytes) {
  if (!depth) return -1;
  const at = top;
  top += bytes + 7 & -8;
  if (top > most) most = top;
  return top > buf.byteLength ? -1 : at;
}
function i32(n) {
  const at = take(4 * n);
  return at < 0 ? new Int32Array(n) : new Int32Array(buf, at, n);
}
function f64(n) {
  const at = take(8 * n);
  return at < 0 ? new Float64Array(n) : new Float64Array(buf, at, n);
}
function u8(n) {
  const at = take(n);
  return at < 0 ? new Uint8Array(n) : new Uint8Array(buf, at, n);
}
function copy2(from, n) {
  const to = i32(n);
  for (let i = 0; i < n; i++) to[i] = from[i];
  return to;
}
function scratch(run2) {
  const mark = top;
  depth++;
  try {
    return run2();
  } finally {
    depth--;
    const end = Math.min(top, buf.byteLength);
    if (end > mark) new Uint8Array(buf, mark, end - mark).fill(0);
    top = mark;
    if (!depth && most > buf.byteLength && buf.byteLength < CAP)
      buf = new ArrayBuffer(Math.min(CAP, most));
  }
}

// core/src/layout/layered/layered.ts
var Kind = { Node: 0, Dummy: 1, Label: 2, StartPort: 3, EndPort: 4 };
function layoutInputs(nodes, edges) {
  const inputs = [];
  for (const n of nodes) inputs.push(n.w, n.h, n.kind, n.pin, n.hint, n.key, n.span, n.bias);
  for (const e of edges)
    inputs.push(
      e.tail,
      e.head,
      e.minlen,
      e.labelW,
      e.labelH,
      e.tailDx,
      e.headDx,
      +e.tailFixed,
      +e.headFixed,
      e.tailEnd,
      e.headEnd,
      e.heads,
      +e.port
    );
  return inputs;
}
function lnode(w, h, kind = Kind.Node) {
  return { w, h, kind, pin: 0, hint: NaN, key: NaN, span: 0, bias: 0, x: 0, y: 0, rank: 0 };
}
function ledge(tail, head, minlen = 1, labelW = 0, labelH = 0) {
  return {
    tail,
    head,
    minlen,
    labelW,
    labelH,
    tailDx: 0,
    headDx: 0,
    tailFixed: false,
    headFixed: false,
    tailEnd: 0,
    headEnd: 0,
    heads: 1,
    port: false,
    reversed: false,
    points: [],
    labelX: 0,
    labelY: 0
  };
}
var MAX_SWEEPS = 24;
var FEW_ENDS = 16;
var MAX_DUMMIES = 2e4;
var MIN_SLOPE = 0.125;
var MAX_GAP = 3;
var LEVEL_WIDE = 2;
var CROSSED_SLOPE = 0.5;
var IN_LINE = 0.5;
var TWIN = 1;
var MAX_WEIGHED = 400;
var SAMPLES = 16;
var LINE_A = new Float64Array(2 * SAMPLES + 2);
var LINE_B = new Float64Array(2 * SAMPLES + 2);
var End = { Held: 0, Leaves: 1, Arrives: 2 };
function isDummy(kind) {
  return kind === Kind.Dummy || kind === Kind.Label;
}
function gapBetween(other, self, nodeSep, sep) {
  if (other === Kind.Node) return nodeSep / 2 + sep / 2;
  return other === self ? sep : sep / 2;
}
function sortRange(list, from, to, key) {
  for (let i = from + 1; i < to; i++) {
    const item = list[i];
    const k = key[item];
    let j = i - 1;
    while (j >= from && (key[list[j]] > k || key[list[j]] === k && list[j] > item)) {
      list[j + 1] = list[j];
      j--;
    }
    list[j + 1] = item;
  }
}
function sortByBary(list, count, bary, pos, right, spare) {
  const before2 = (a, b) => bary[a] < bary[b] || bary[a] === bary[b] && (right ? pos[a] > pos[b] : pos[a] < pos[b]);
  const RUN = 8;
  for (let s = 0; s < count; s += RUN) {
    for (let i = s + 1, end = Math.min(count, s + RUN); i < end; i++) {
      const item = list[i];
      let j = i - 1;
      while (j >= s && before2(item, list[j])) {
        list[j + 1] = list[j];
        j--;
      }
      list[j + 1] = item;
    }
  }
  let from = list;
  let to = spare;
  for (let width = RUN; width < count; width *= 2) {
    for (let s = 0; s < count; s += 2 * width) {
      const mid = Math.min(count, s + width);
      const end = Math.min(count, s + 2 * width);
      let i = s;
      let j = mid;
      let k = s;
      while (i < mid && j < end) to[k++] = before2(from[j], from[i]) ? from[j++] : from[i++];
      while (i < mid) to[k++] = from[i++];
      while (j < end) to[k++] = from[j++];
    }
    const t = from;
    from = to;
    to = t;
  }
  if (from !== list) for (let i = 0; i < count; i++) list[i] = from[i];
}
function sortLayer(order, s, e, key) {
  if (e - s < 2) return false;
  let sorted = true;
  for (let i = s, last = -Infinity; i < e; i++) {
    const k = key(order[i]);
    if (Number.isNaN(k)) return false;
    if (k < last) sorted = false;
    last = k;
  }
  if (!sorted)
    order.set(
      Array.from(order.subarray(s, e)).sort((a, b) => key(a) - key(b)),
      s
    );
  return true;
}
function layered2(nodes, edges, opt) {
  return scratch(() => layOut(nodes, edges, opt));
}
function layOut(nodes, edges, opt) {
  const M = opt.metrics ?? pxProfile.engine;
  const real = nodes.length;
  if (real === 0) return { width: 0, height: 0 };
  const m = edges.length;
  if (real === 1 && m === 0 && nodes[0].kind === Kind.Node) {
    const node = nodes[0];
    node.rank = 0;
    node.x = node.w / 2 - node.bias;
    node.y = node.h / 2;
    return { width: node.w, height: node.h };
  }
  let step = 1;
  if (m > 0) {
    const seen = /* @__PURE__ */ new Set();
    for (const e of edges) {
      const a = Math.min(e.tail, e.head);
      const b = Math.max(e.tail, e.head);
      const key = a * real + b;
      if (e.labelW > 0 || seen.has(key)) {
        step = 2;
        break;
      }
      seen.add(key);
    }
  }
  orient(nodes, edges);
  rank(nodes, edges, step);
  const span = i32(m);
  let dummies = 0;
  for (let ei = 0; ei < m; ei++) {
    const e = edges[ei];
    span[ei] = Math.abs(nodes[e.head].rank - nodes[e.tail].rank);
    if (span[ei] > 1) dummies += span[ei] - 1;
  }
  const direct = u8(m);
  if (dummies > MAX_DUMMIES) {
    const longest = [];
    for (let ei = 0; ei < m; ei++) if (span[ei] > 1) longest.push(ei);
    longest.sort((a, b) => span[b] - span[a] || a - b);
    for (const ei of longest) {
      if (dummies <= MAX_DUMMIES) break;
      direct[ei] = 1;
      dummies -= span[ei] - 1;
    }
  }
  const n = real + dummies;
  const W = f64(n);
  const H = f64(n);
  const KIND = u8(n);
  const RANK = i32(n);
  let maxRank = 0;
  for (let i = 0; i < real; i++) {
    const node = nodes[i];
    W[i] = node.w;
    H[i] = node.h;
    KIND[i] = node.kind;
    RANK[i] = node.rank;
    if (node.rank > maxRank) maxRank = node.rank;
  }
  let segments = 0;
  for (let ei = 0; ei < m; ei++) if (!direct[ei]) segments += span[ei];
  const EF = i32(segments);
  const ET = i32(segments);
  const EFD = f64(segments);
  const ETD = f64(segments);
  const firstDummy = i32(m).fill(-1);
  const heads = u8(maxRank + 1);
  const labelNode = i32(m).fill(-1);
  let spans2 = false;
  for (let i = 0; i < real; i++)
    if (nodes[i].span > 0 && nodes[i].kind === Kind.Node) spans2 = true;
  const EFK = spans2 ? u8(segments) : void 0;
  const ETK = spans2 ? u8(segments) : void 0;
  const firstSeg = i32(m).fill(-1);
  const lastSeg = i32(m).fill(-1);
  const EFH = u8(segments);
  const ETH = u8(segments);
  const KEY = f64(n).fill(NaN);
  for (let i = 0; i < real; i++) KEY[i] = nodes[i].key;
  let offsets = false;
  {
    let next = real;
    let ce = 0;
    for (let ei = 0; ei < m; ei++) {
      if (direct[ei]) continue;
      const e = edges[ei];
      const a = e.reversed ? e.head : e.tail;
      const b = e.reversed ? e.tail : e.head;
      const aDx = e.reversed ? e.headDx : e.tailDx;
      const bDx = e.reversed ? e.tailDx : e.headDx;
      if (aDx !== 0 || bDx !== 0) offsets = true;
      const ra = RANK[a];
      const rb = RANK[b];
      let labelRank = -1;
      if (e.labelW > 0) {
        labelRank = ra + (rb - ra >> 1);
        if (step === 2 && rb - ra >= 4) {
          if ((labelRank & 1) === 1) labelRank += e.reversed ? 1 : -1;
        } else if (step === 2 && (labelRank & 1) === 0) labelRank += e.reversed ? 1 : -1;
      }
      let prev = a;
      if (rb - ra > 1) firstDummy[ei] = next;
      firstSeg[ei] = ce;
      EFH[ce] = (e.reversed ? e.headFixed : e.tailFixed) ? 1 : 0;
      if (EFK && !(e.reversed ? e.headFixed : e.tailFixed))
        EFK[ce] = e.reversed ? End.Arrives : End.Leaves;
      for (let r = ra + 1; r < rb; r++) {
        const d = next++;
        RANK[d] = r;
        KEY[d] = KEY[a] + (KEY[b] - KEY[a]) * (r - ra) / (rb - ra);
        if (r === labelRank) {
          W[d] = e.labelW;
          H[d] = e.labelH;
          KIND[d] = Kind.Label;
          labelNode[ei] = d;
          if (e.heads === 1 || e.heads === 2) heads[r] |= e.heads === 2 !== e.reversed ? 2 : 1;
          else heads[r] |= 3;
        } else {
          KIND[d] = Kind.Dummy;
        }
        EF[ce] = prev;
        ET[ce] = d;
        EFD[ce] = prev === a ? aDx : 0;
        ce++;
        prev = d;
      }
      EF[ce] = prev;
      ET[ce] = b;
      EFD[ce] = prev === a ? aDx : 0;
      ETD[ce] = bDx;
      ETH[ce] = (e.reversed ? e.tailFixed : e.headFixed) ? 1 : 0;
      if (ETK && !(e.reversed ? e.tailFixed : e.headFixed))
        ETK[ce] = e.reversed ? End.Leaves : End.Arrives;
      lastSeg[ei] = ce;
      ce++;
    }
  }
  let GRP;
  if (opt.groups) {
    const { of, parent } = opt.groups;
    GRP = i32(n);
    for (let i = 0; i < real; i++) GRP[i] = of[i];
    const depth2 = (gr) => {
      let d = 0;
      for (; gr >= 0; gr = parent[gr]) d++;
      return d;
    };
    const lca = (x, y2) => {
      let dx = depth2(x);
      let dy = depth2(y2);
      for (; dx > dy; dx--) x = parent[x];
      for (; dy > dx; dy--) y2 = parent[y2];
      while (x !== y2) {
        x = parent[x];
        y2 = parent[y2];
      }
      return x;
    };
    for (let ei = 0; ei < m; ei++) {
      if (firstDummy[ei] < 0) continue;
      const e = edges[ei];
      const gr = lca(of[e.tail], of[e.head]);
      for (let d = firstDummy[ei], end = d + span[ei] - 1; d < end; d++) GRP[d] = gr;
    }
  }
  const succStart = i32(n + 1);
  const predStart = i32(n + 1);
  for (let e = 0; e < segments; e++) {
    succStart[EF[e] + 1]++;
    predStart[ET[e] + 1]++;
  }
  for (let i = 0; i < n; i++) {
    succStart[i + 1] += succStart[i];
    predStart[i + 1] += predStart[i];
  }
  const succE = i32(segments);
  const predE = i32(segments);
  {
    const sf = copy2(succStart, n);
    const pf = copy2(predStart, n);
    for (let e = 0; e < segments; e++) {
      succE[sf[EF[e]]++] = e;
      predE[pf[ET[e]]++] = e;
    }
  }
  const layerStart = i32(maxRank + 2);
  for (let i = 0; i < n; i++) layerStart[RANK[i] + 1]++;
  for (let r = 0; r <= maxRank; r++) layerStart[r + 1] += layerStart[r];
  const order = i32(n);
  const pos = i32(n);
  {
    const byRank = i32(n);
    const fill = copy2(layerStart, maxRank + 1);
    for (let i = 0; i < n; i++) byRank[fill[RANK[i]]++] = i;
    for (let r = 0; r <= maxRank; r++) fill[r] = layerStart[r];
    const visited = u8(n);
    const stack = [];
    for (let k = 0; k < n; k++) {
      if (visited[byRank[k]]) continue;
      stack.push(byRank[k]);
      while (stack.length > 0) {
        const v = stack.pop();
        if (visited[v]) continue;
        visited[v] = 1;
        order[fill[RANK[v]]++] = v;
        for (let j = succStart[v + 1] - 1; j >= succStart[v]; j--) {
          const w = ET[succE[j]];
          if (!visited[w]) stack.push(w);
        }
      }
    }
  }
  const sortRank = (r, key) => sortLayer(order, layerStart[r], layerStart[r + 1], key);
  for (let r = 0; r <= maxRank; r++) sortRank(r, (v) => KEY[v]);
  let pinned = false;
  for (let i = 0; i < real; i++) if (nodes[i].pin !== 0) pinned = true;
  if (pinned) {
    for (let r = 0; r <= maxRank; r++) {
      const layer = Array.from(order.subarray(layerStart[r], layerStart[r + 1]));
      const index = /* @__PURE__ */ new Map();
      layer.forEach((v, i) => index.set(v, i));
      const pinOf = (v) => v < real ? nodes[v].pin : 0;
      layer.sort((a, b) => pinOf(a) - pinOf(b) || index.get(a) - index.get(b));
      order.set(layer, layerStart[r]);
    }
  }
  const fixed = u8(maxRank + 1);
  const hint2 = (v) => v < real && (nodes[v].kind === Kind.StartPort || nodes[v].kind === Kind.EndPort) ? nodes[v].hint : NaN;
  for (const r of [0, maxRank]) if (sortRank(r, hint2)) fixed[r] = 1;
  const setPositions = () => {
    for (let r = 0; r <= maxRank; r++) {
      const s = layerStart[r];
      for (let i = s, e = layerStart[r + 1]; i < e; i++) pos[order[i]] = i - s;
    }
  };
  setPositions();
  const [LEFT, RIGHT] = reachOf(nodes, W, real, n);
  const g = {
    n,
    real,
    maxRank,
    W,
    LEFT,
    RIGHT,
    KIND,
    RANK,
    EF,
    ET,
    EFD,
    ETD,
    succStart,
    succE,
    predStart,
    predE,
    layerStart,
    order,
    pos,
    offsets,
    fixed,
    GRP,
    groupParent: opt.groups?.parent,
    M
  };
  let crossings2 = 0;
  let declared = 0;
  if (segments > 0 && maxRank > 0) {
    [crossings2, declared] = reduceCrossings(g, nodes);
    setPositions();
  }
  sortNeighbours(g);
  if (opt.orderOnly) {
    const at = position(g, opt);
    for (let i = 0; i < real; i++) nodes[i].x = at[i];
    for (let ei = 0; ei < m; ei++) {
      const e = edges[ei];
      const a = e.reversed ? e.head : e.tail;
      const b = e.reversed ? e.tail : e.head;
      const pts = [RANK[a], at[a]];
      if (!direct[ei] && firstDummy[ei] >= 0)
        for (let d = firstDummy[ei], end = d + span[ei] - 1; d < end; d++)
          pts.push(RANK[d], at[d]);
      pts.push(RANK[b], at[b]);
      e.points = pts;
    }
    return { width: 0, height: 0, crossings: crossings2, declared };
  }
  const sides = EFK && ETK ? spread(g, nodes, EFK, ETK) : void 0;
  const xs = position(g, opt);
  if (!opt.grid) pullToHeld(g, opt, xs, EFH, ETH);
  const empty = emptyRanks(g);
  if (EFK && ETK) {
    const free = freeEnds(g, EFK, ETK);
    alignLabels(g, nodes, xs, free, opt, empty);
    settle(g, nodes, xs, EFK, ETK, free, empty, sides);
    snap(g, xs, empty, opt);
    writeBackEnds(edges, direct, firstSeg, lastSeg, g);
  }
  alignPorts(g, xs, empty);
  const hooks = opt.grid;
  const labelAt = hooks?.cross(g, nodes, xs, EFH, ETH);
  if (labelAt) writeBackEnds(edges, direct, firstSeg, lastSeg, g);
  const onLine = u8(n);
  if (empty && !opt.tracks)
    straighten(g, xs, empty, firstDummy, span, opt.apart ? 0 : opt.edgeSep, onLine);
  if (!opt.tracks) pastLabels(g, xs, firstDummy, span, opt.edgeSep, onLine);
  const pieceStart = i32(m + 1);
  const pieces2 = opt.tracks || EFK && !opt.straight ? { from: [], to: [], rank: [], lower: [], track: [], levels: [], wide: [], port: [] } : void 0;
  const trackCount = i32(maxRank + 1);
  if (pieces2) {
    for (let ei = 0; ei < m; ei++) {
      pieceStart[ei] = pieces2.from.length;
      if (direct[ei]) continue;
      const d0 = firstDummy[ei];
      let twin = false;
      for (let d = d0, end = d0 < 0 ? d0 : d0 + span[ei] - 1; d < end; d++) {
        const bare = empty !== void 0 && empty[RANK[d]] === 1;
        if (!opt.tracks && bare !== (onLine[d] === 1)) twin = true;
      }
      if (twin) continue;
      const port = +edges[ei].port;
      let x = xs[EF[firstSeg[ei]]] + EFD[firstSeg[ei]];
      let rank2 = RANK[EF[firstSeg[ei]]];
      for (let d = d0, end = d0 < 0 ? d0 : d0 + span[ei] - 1; d < end; d++) {
        if (empty?.[RANK[d]]) continue;
        pieces2.from.push(x);
        pieces2.to.push(xs[d]);
        pieces2.rank.push(rank2);
        pieces2.lower.push(d);
        pieces2.port.push(port);
        x = xs[d];
        rank2 = RANK[d];
      }
      pieces2.from.push(x);
      pieces2.to.push(xs[ET[lastSeg[ei]]] + ETD[lastSeg[ei]]);
      pieces2.rank.push(rank2);
      pieces2.lower.push(-1);
      pieces2.port.push(port);
    }
    pieceStart[m] = pieces2.from.length;
  }
  const portOnly = (r, kind) => {
    let found = false;
    for (let i = layerStart[r]; i < layerStart[r + 1]; i++) {
      const k = KIND[order[i]];
      if (k === kind) found = true;
      else if (k !== Kind.Dummy) return false;
    }
    return found;
  };
  const startRanks = portOnly(0, Kind.StartPort) ? step : 0;
  const endRanks = portOnly(maxRank, Kind.EndPort) ? step : 0;
  const run2 = f64(maxRank + 1);
  for (let e = 0; e < segments; e++) {
    const across2 = Math.abs(xs[EF[e]] + EFD[e] - xs[ET[e]] - ETD[e]);
    if (across2 > run2[RANK[EF[e]]]) run2[RANK[EF[e]]] = across2;
  }
  const bandTop2 = f64(maxRank + 1);
  const bandBottom = f64(maxRank + 1);
  const usual = (r) => (r < startRanks || r >= maxRank - endRanks ? opt.portSep : opt.rankSep) / step;
  const gapUnder = f64(maxRank + 1);
  for (let r = 0; r < maxRank; r++) {
    gapUnder[r] = pieces2 ? usual(r) : Math.max(usual(r), Math.min(MAX_GAP * opt.rankSep / step, run2[r] * MIN_SLOPE));
  }
  const between = u8(maxRank + 1).fill(1);
  for (let i = 0; i < real; i++) between[RANK[i]] = 0;
  for (let r = 1; r < maxRank; r++) {
    if (hooks || !between[r] || heads[r] !== 1 && heads[r] !== 2) continue;
    const shift = Math.min((opt.headRoom ?? 0) / 2, gapUnder[heads[r] === 1 ? r - 1 : r] / 2);
    gapUnder[r - 1] += heads[r] === 1 ? -shift : shift;
    gapUnder[r] += heads[r] === 1 ? shift : -shift;
  }
  const inset = (d) => KIND[d] === Kind.Dummy && between[RANK[d]] && !opt.tracks ? (bandBottom[RANK[d]] - bandTop2[RANK[d]]) / 4 : 0;
  const margin = opt.tracks ? M.trackMargin : M.levelMargin;
  const leastPitch = opt.tracks ? M.trackPitch : M.levelPitch;
  const mostPitch = opt.tracks ? M.trackSpread : M.levelPitch;
  const below = i32(maxRank + 1);
  const marked = opt.tracks && !hooks && opt.headRoom ? u8(maxRank + 1) : void 0;
  const headRoom = opt.headRoom ?? 0;
  if (pieces2) {
    const room = f64(maxRank + 1);
    for (let r = 0; r < maxRank; r++) {
      if (empty?.[r]) continue;
      let next = r + 1;
      room[r] = gapUnder[r];
      while (next < maxRank && empty?.[next]) room[r] += gapUnder[next++];
      below[r] = next;
    }
    for (let k = 0; k < pieces2.from.length; k++)
      pieces2.wide.push(
        Math.abs(pieces2.from[k] - pieces2.to[k]) > LEVEL_WIDE * room[pieces2.rank[k]] ? 1 : 0
      );
    const tall = f64(maxRank + 1);
    assignTracks(pieces2, trackCount, !opt.tracks, room, tall, M);
    if (marked) markOuterHeads(marked, pieces2, pieceStart, edges, trackCount);
    for (let r = 0; r < maxRank; r++) {
      if (trackCount[r] > 0) {
        const ends = marked?.[r] ?? 0;
        const extra = ((ends & 1) + (ends >> 1)) * headRoom;
        gapUnder[r] += Math.max(
          0,
          2 * margin + extra + (trackCount[r] - 1) * leastPitch - room[r]
        );
      } else if (tall[r] > 0)
        gapUnder[r] += Math.max(0, Math.min(MAX_GAP * opt.rankSep, tall[r]) - room[r]);
    }
  }
  roomForEnds(edges, RANK, direct, empty, gapUnder);
  if (hooks) for (let r = 0; r < maxRank; r++) gapUnder[r] = hooks.ceil(gapUnder[r]);
  let y = 0;
  for (let r = 0; r <= maxRank; r++) {
    let h = 0;
    for (let i = layerStart[r]; i < layerStart[r + 1]; i++)
      if (H[order[i]] > h) h = H[order[i]];
    bandTop2[r] = y;
    bandBottom[r] = y + h;
    y += h + gapUnder[r];
  }
  const height = y;
  const trackAt = (r, count, onTrack) => {
    const top2 = bandBottom[r];
    const bottom = bandTop2[below[r]];
    const ends = marked?.[r] ?? 0;
    const min = top2 + margin + (ends & 1) * headRoom;
    const max = bottom - margin - (ends >> 1) * headRoom;
    const pitch = count > 1 ? Math.min(mostPitch, Math.max(0, max - min) / (count - 1)) : 0;
    const trackWidth = (count - 1) * pitch;
    const first = Math.max(min, Math.min(max - trackWidth, (top2 + bottom - trackWidth) / 2));
    return ends ? first + onTrack * pitch : (top2 + bottom) / 2 + (onTrack - (count - 1) / 2) * pitch;
  };
  const gridRow = hooks?.tracks(bandTop2, bandBottom, below, trackAt);
  const trackY = (piece, onTrack = pieces2.track[piece]) => {
    const r = pieces2.rank[piece];
    const count = opt.tracks ? trackCount[r] : pieces2.levels[piece];
    return gridRow ? gridRow(r, count, onTrack) : trackAt(r, count, onTrack);
  };
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < n; i++) {
    if (xs[i] - LEFT[i] < minX) minX = xs[i] - LEFT[i];
    if (xs[i] + RIGHT[i] > maxX) maxX = xs[i] + RIGHT[i];
  }
  if (hooks) {
    minX = hooks.floor(minX);
    maxX = hooks.ceil(maxX);
  }
  const arrives = u8(maxRank + 1);
  const leaves = u8(maxRank + 1);
  for (let i = 0; i < real; i++) {
    if (KIND[i] !== Kind.Node || !EFK) continue;
    if (predStart[i + 1] > predStart[i]) arrives[RANK[i]] = 1;
    if (succStart[i + 1] > succStart[i]) leaves[RANK[i]] = 1;
  }
  for (let i = 0; i < real; i++) {
    const node = nodes[i];
    const r = node.rank;
    node.x = xs[i] - minX;
    if (KIND[i] === Kind.Node && leaves[r] && !arrives[r]) node.y = bandBottom[r] - node.h / 2;
    else if (KIND[i] === Kind.Node && arrives[r] && !leaves[r])
      node.y = bandTop2[r] + node.h / 2;
    else if (hooks)
      node.y = bandTop2[r] + hooks.floor((bandBottom[r] - bandTop2[r] - node.h) / 2) + node.h / 2;
    else node.y = (bandTop2[r] + bandBottom[r]) / 2;
  }
  for (let ei = 0; ei < m; ei++) {
    const e = edges[ei];
    const first = nodes[e.reversed ? e.head : e.tail];
    const last = nodes[e.reversed ? e.tail : e.head];
    const pts = [first.x + (e.reversed ? e.headDx : e.tailDx), first.y + first.h / 2];
    const d0 = firstDummy[ei];
    if (pieces2 && pieceStart[ei + 1] > pieceStart[ei]) {
      for (let k = pieceStart[ei]; k < pieceStart[ei + 1]; k++) {
        if (pieces2.track[k] >= 0 && (opt.tracks || pieces2.wide[k] === 1)) {
          const across2 = trackY(k);
          pts.push(pieces2.from[k] - minX, across2, pieces2.to[k] - minX, across2);
        } else if (pieces2.track[k] > 0) {
          pts.push(pieces2.from[k] - minX, trackY(k, pieces2.track[k] - 1));
        }
        const d = pieces2.lower[k];
        if (d < 0) continue;
        pts.push(xs[d] - minX, bandTop2[RANK[d]] + inset(d));
        if (bandBottom[RANK[d]] > bandTop2[RANK[d]])
          pts.push(xs[d] - minX, bandBottom[RANK[d]] - inset(d));
      }
    } else if (d0 >= 0) {
      for (let d = d0, end = d0 + span[ei] - 1; d < end; d++) {
        if (onLine[d]) continue;
        const x = xs[d] - minX;
        const top2 = bandTop2[RANK[d]];
        const bottom = bandBottom[RANK[d]];
        pts.push(x, top2 + inset(d));
        if (bottom > top2) pts.push(x, bottom - inset(d));
      }
    }
    pts.push(last.x + (e.reversed ? e.tailDx : e.headDx), last.y - last.h / 2);
    if (e.reversed) {
      for (let i = 0, j = pts.length - 2; i < j; i += 2, j -= 2) {
        const tx2 = pts[i];
        const ty2 = pts[i + 1];
        pts[i] = pts[j];
        pts[i + 1] = pts[j + 1];
        pts[j] = tx2;
        pts[j + 1] = ty2;
      }
    }
    e.points = pts;
    const ln = labelNode[ei];
    if (ln >= 0) {
      e.labelX = (labelAt ? labelAt[ln] : xs[ln]) - minX;
      e.labelY = (bandTop2[RANK[ln]] + bandBottom[RANK[ln]]) / 2;
      if (hooks) {
        const top2 = bandTop2[RANK[ln]];
        e.labelY = top2 + hooks.floor((bandBottom[RANK[ln]] - top2 - e.labelH) / 2) + e.labelH / 2;
      }
    } else if (e.labelW > 0) {
      e.labelX = (pts[0] + pts[pts.length - 2]) / 2;
      e.labelY = (pts[1] + pts[pts.length - 1]) / 2;
    }
  }
  return { width: maxX - minX, height };
}
function writeBackEnds(edges, direct, firstSeg, lastSeg, { EFD, ETD }) {
  for (let ei = 0; ei < edges.length; ei++) {
    if (direct[ei]) continue;
    const e = edges[ei];
    const aDx = EFD[firstSeg[ei]];
    const bDx = ETD[lastSeg[ei]];
    e.tailDx = e.reversed ? bDx : aDx;
    e.headDx = e.reversed ? aDx : bDx;
  }
}
function roomForEnds(edges, RANK, direct, empty, gapUnder) {
  const room = (lo, hi) => {
    let sum = 0;
    for (let r = lo; r < hi; r++) sum += gapUnder[r];
    return sum;
  };
  const grow2 = (lo, hi, need2, at) => {
    const short = need2 - room(lo, hi);
    if (short > 0) gapUnder[at] += short;
  };
  const below = /* @__PURE__ */ new Map();
  const above = /* @__PURE__ */ new Map();
  const add2 = (m, node, v) => {
    if (v > 0) m.set(node, (m.get(node) ?? 0) + v);
  };
  edges.forEach((e, ei) => {
    if (direct[ei]) return;
    add2(below, e.reversed ? e.head : e.tail, e.reversed ? e.headEnd : e.tailEnd);
    add2(above, e.reversed ? e.tail : e.head, e.reversed ? e.tailEnd : e.headEnd);
  });
  edges.forEach((e, ei) => {
    if (direct[ei] || e.tailEnd <= 0 && e.headEnd <= 0) return;
    const a = e.reversed ? e.head : e.tail;
    const b = e.reversed ? e.tail : e.head;
    const ra = RANK[a];
    const rb = RANK[b];
    if (rb <= ra) return;
    const upper = below.get(a) ?? 0;
    const lower = above.get(b) ?? 0;
    let next = ra + 1;
    while (next < rb && empty?.[next]) next++;
    let prev = rb - 1;
    while (prev > ra && empty?.[prev]) prev--;
    if (next === rb) grow2(ra, rb, upper + lower, ra);
    else {
      grow2(ra, next, upper, ra);
      grow2(prev, rb, lower, rb - 1);
    }
  });
}
function markOuterHeads(marked, pieces2, starts, edges, counts) {
  for (let i = 0; i < edges.length; i++) {
    const first = starts[i];
    const last = starts[i + 1] - 1;
    if (first > last) continue;
    const edge = edges[i];
    const top2 = pieces2.rank[first];
    const bottom = pieces2.rank[last];
    if (counts[top2] > 1 && pieces2.track[first] === 0 && edge.heads & (edge.reversed ? 1 : 2))
      marked[top2] |= 1;
    if (counts[bottom] > 1 && pieces2.track[last] === counts[bottom] - 1 && edge.heads & (edge.reversed ? 2 : 1))
      marked[bottom] |= 2;
  }
}
function orient(nodes, edges) {
  const n = nodes.length;
  const m = edges.length;
  const start = i32(n + 1);
  const fed = u8(n);
  for (let i = 0; i < m; i++) {
    const e = edges[i];
    e.reversed = nodes[e.head].kind === Kind.StartPort || nodes[e.tail].kind === Kind.EndPort;
    if (!e.reversed) {
      start[e.tail + 1]++;
      fed[e.head] = 1;
    }
  }
  for (let i = 0; i < n; i++) start[i + 1] += start[i];
  const out = i32(start[n]);
  {
    const fill = copy2(start, n);
    for (let i = 0; i < m; i++) if (!edges[i].reversed) out[fill[edges[i].tail]++] = i;
  }
  const state = u8(n);
  const cursor = copy2(start, n);
  const stack = [];
  for (let k = 0; k < m + n; k++) {
    const root = k < m ? edges[k].tail : k - m;
    if (state[root] !== 0 || k < m && fed[root] === 1) continue;
    stack.push(root);
    state[root] = 1;
    while (stack.length > 0) {
      const v = stack[stack.length - 1];
      if (cursor[v] < start[v + 1]) {
        const e = edges[out[cursor[v]++]];
        const w = e.head;
        if (state[w] === 1) e.reversed = true;
        else if (state[w] === 0) {
          state[w] = 1;
          stack.push(w);
        }
      } else {
        state[v] = 2;
        stack.pop();
      }
    }
  }
}
function rank(nodes, edges, step) {
  const n = nodes.length;
  const m = edges.length;
  const from = i32(m);
  const to = i32(m);
  const len = i32(m);
  const outStart = i32(n + 1);
  const inStart = i32(n + 1);
  for (let i = 0; i < m; i++) {
    const e = edges[i];
    const a = e.reversed ? e.head : e.tail;
    const b = e.reversed ? e.tail : e.head;
    from[i] = a;
    to[i] = b;
    len[i] = Math.max(1, e.minlen) * step;
    outStart[a + 1]++;
    inStart[b + 1]++;
  }
  for (let i = 0; i < n; i++) {
    outStart[i + 1] += outStart[i];
    inStart[i + 1] += inStart[i];
  }
  const outE = i32(m);
  const inE = i32(m);
  {
    const of = copy2(outStart, n);
    const inf = copy2(inStart, n);
    for (let i = 0; i < m; i++) {
      outE[of[from[i]]++] = i;
      inE[inf[to[i]]++] = i;
    }
  }
  const r = i32(n);
  for (let i = 0; i < n; i++) if (nodes[i].kind === Kind.StartPort) r[i] = -step;
  const indeg = i32(n);
  for (let i = 0; i < n; i++) indeg[i] = inStart[i + 1] - inStart[i];
  const topo = i32(n);
  let count = 0;
  for (let i = 0; i < n; i++) if (indeg[i] === 0) topo[count++] = i;
  for (let q = 0; q < count; q++) {
    const v = topo[q];
    for (let k = outStart[v]; k < outStart[v + 1]; k++) {
      const ei = outE[k];
      const w = to[ei];
      if (r[v] + len[ei] > r[w]) r[w] = r[v] + len[ei];
      if (--indeg[w] === 0) topo[count++] = w;
    }
  }
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (let q = count - 1; q >= 0; q--) {
      const v = topo[q];
      const ins = inStart[v + 1] - inStart[v];
      const outs = outStart[v + 1] - outStart[v];
      if (ins === outs) continue;
      let next = outs > ins ? Infinity : -Infinity;
      if (outs > ins)
        for (let k = outStart[v]; k < outStart[v + 1]; k++) {
          const ei = outE[k];
          next = Math.min(next, r[to[ei]] - len[ei]);
        }
      else
        for (let k = inStart[v]; k < inStart[v + 1]; k++) {
          const ei = inE[k];
          next = Math.max(next, r[from[ei]] + len[ei]);
        }
      if (next !== r[v]) {
        r[v] = next;
        changed = true;
      }
    }
    if (!changed) break;
  }
  let min = Infinity;
  let max = -Infinity;
  let startPorts = false;
  for (let i = 0; i < n; i++) {
    const kind = nodes[i].kind;
    if (kind === Kind.StartPort) startPorts = true;
    if (kind === Kind.StartPort || kind === Kind.EndPort) continue;
    if (r[i] < min) min = r[i];
    if (r[i] > max) max = r[i];
  }
  if (min === Infinity) {
    min = 0;
    max = 0;
  }
  for (let i = 0; i < n; i++) {
    if (nodes[i].kind === Kind.StartPort) r[i] = min - step;
    else if (nodes[i].kind === Kind.EndPort) r[i] = max + step;
  }
  if (startPorts) min -= step;
  for (let i = 0; i < n; i++) nodes[i].rank = r[i] - min;
}
function sideEnds(g, v, side, span, kinds, ids, room) {
  const { M } = g;
  const start = side === 0 ? g.predStart : g.succStart;
  const list = side === 0 ? g.predE : g.succE;
  for (let k = start[v]; k < start[v + 1]; k++)
    if (kinds[list[k]] !== End.Held) ids.push(list[k]);
  if (ids.length < 2) return 0;
  const fill = (share) => {
    let total2 = 0;
    room[0] = 0;
    for (let k = 1; k < ids.length; k++) {
      const same = kinds[ids[k]] === kinds[ids[k - 1]];
      room[k] = share(same && kinds[ids[k]] === End.Leaves, same);
      total2 += room[k];
    }
    return total2;
  };
  let total = fill(() => 1);
  if (span / total < M.minPitch) total = fill((leaves) => leaves ? 0.5 : 1);
  if (span / total < M.minPitch) total = fill((_leaves, same) => same ? 0 : 1);
  if (total === 0) return 0;
  const pitch = Math.min(M.portPitch, span / total);
  for (let k = 1; k < ids.length; k++) room[k] *= pitch;
  return total * pitch;
}
function spread(g, nodes, EFK, ETK) {
  const { real, W, EFD, ETD, succStart, succE, predStart, predE } = g;
  const sides = [];
  for (let v = 0; v < real; v++) {
    const span = Math.min(nodes[v].span, W[v]);
    if (span <= 0 || nodes[v].kind !== Kind.Node) continue;
    for (let side = 0; side < 2; side++) {
      const ids = [];
      const room = [];
      const total = sideEnds(g, v, side, span, side === 0 ? ETK : EFK, ids, room);
      if (ids.length === 0) continue;
      if (total !== 0) {
        const dx = side === 0 ? ETD : EFD;
        let at = -total / 2;
        for (let k = 0; k < ids.length; k++) {
          at += room[k];
          dx[ids[k]] = at;
        }
      }
      if (ids.length === 1) room[0] = 0;
      const start = side === 0 ? predStart : succStart;
      const list = side === 0 ? predE : succE;
      const all = [];
      for (let k = start[v]; k < start[v + 1]; k++) all.push(list[k]);
      sides.push({ v, side, span, ids, room, all });
    }
  }
  return sides;
}
function follow(g, empty, e, side) {
  if (!empty) return e;
  const { KIND, RANK, EF, ET, succStart, succE, predStart, predE } = g;
  for (let hops = 0; hops < 1e5; hops++) {
    const u = side === 0 ? EF[e] : ET[e];
    if (KIND[u] !== Kind.Dummy || !empty[RANK[u]]) break;
    e = side === 0 ? predE[predStart[u]] : succE[succStart[u]];
  }
  return e;
}
function alignPorts(g, xs, empty) {
  const { maxRank, KIND, EF, ET, EFD, ETD, succStart, succE, predStart, predE, layerStart, order } = g;
  for (const [r, kind] of [
    [0, Kind.StartPort],
    [maxRank, Kind.EndPort]
  ]) {
    const s = layerStart[r];
    const end = layerStart[r + 1];
    const to = [];
    for (let i = s; i < end; i++) {
      const v = order[i];
      const start = kind === Kind.StartPort;
      if (KIND[v] !== kind || (start ? succStart[v + 1] - succStart[v] : predStart[v + 1] - predStart[v]) !== 1)
        break;
      const e = follow(
        g,
        empty,
        start ? succE[succStart[v]] : predE[predStart[v]],
        start ? 1 : 0
      );
      const at = start ? xs[ET[e]] + ETD[e] : xs[EF[e]] + EFD[e];
      if (to.length > 0 && at < to[to.length - 1] + TWIN) break;
      to.push(at);
    }
    if (to.length === 0 || to.length !== end - s) continue;
    for (let i = s; i < end; i++) xs[order[i]] = to[i - s];
  }
}
function freeEnds(g, EFK, ETK) {
  const free = [i32(g.n), i32(g.n)];
  for (let e = 0; e < g.EF.length; e++) {
    if (ETK[e] !== End.Held) free[0][g.ET[e]]++;
    if (EFK[e] !== End.Held) free[1][g.EF[e]]++;
  }
  return free;
}
function ease(across2, along) {
  return Math.max(0.25, Math.min(0.5, 4 * Math.abs(along) / (Math.abs(across2) || 1)));
}
function alignLabels(g, nodes, xs, free, opt, empty) {
  const { n, maxRank, layerStart, order } = g;
  const a = { g, nodes, xs, free, opt, empty, done: u8(n), chain: [] };
  for (let r = 1; r < maxRank; r++) {
    for (let i = layerStart[r]; i < layerStart[r + 1]; i++) {
      if (!inPlace(a, order[i]) || a.done[order[i]]) continue;
      alignEdge(a, order[i]);
    }
  }
}
function inPlace({ g, empty }, v) {
  const { KIND, RANK } = g;
  return KIND[v] === Kind.Label || KIND[v] === Kind.Dummy && !(empty !== void 0 && empty[RANK[v]] === 1);
}
function endOf({ g, nodes, xs, free }, e, side) {
  const { real, EF, ET, EFD, ETD } = g;
  const u = side === 0 ? EF[e] : ET[e];
  const x = side === 0 ? xs[u] + EFD[e] : xs[u] + ETD[e];
  return [x, u < real && nodes[u].kind === Kind.Node ? free[1 - side][u] : 0];
}
function roomOf({ g, xs, opt }, v) {
  const { KIND, RANK, W, LEFT, RIGHT, layerStart, order, pos } = g;
  const s = layerStart[RANK[v]];
  const i = s + pos[v];
  const clear = (other, reach) => reach + W[v] / 2 + gapBetween(KIND[other], KIND[v], opt.nodeSep, opt.edgeSep);
  const left = order[i - 1];
  const right = order[i + 1];
  return [
    i > s ? xs[left] + clear(left, RIGHT[left]) : -Infinity,
    i + 1 < layerStart[RANK[v] + 1] ? xs[right] - clear(right, LEFT[right]) : Infinity
  ];
}
function choose(x, up, down, lo, hi) {
  const upFirst = up[1] !== down[1] ? up[1] < down[1] : Math.abs(up[0] - x) <= Math.abs(down[0] - x);
  const choices = upFirst ? [up[0], down[0]] : [down[0], up[0]];
  return choices.find((choice) => choice >= lo && choice <= hi) ?? Math.max(lo, Math.min(hi, choices[0]));
}
function alignEdge(a, v) {
  const { g, xs, chain } = a;
  const { succE, succStart, predE, predStart } = g;
  const top2 = topOf(g, v);
  const { bottom, lo, hi } = chainFrom(a, top2);
  if (!(lo <= hi)) {
    alignEach(a);
    return;
  }
  const up = endOf(a, predE[predStart[top2]], 0);
  const x = choose(xs[chain[0]], up, endOf(a, succE[succStart[bottom]], 1), lo, hi);
  for (const d of chain) xs[d] = x;
}
function topOf(g, v) {
  const { KIND, EF, predE, predStart } = g;
  let top2 = v;
  while (isDummy(KIND[EF[predE[predStart[top2]]]])) top2 = EF[predE[predStart[top2]]];
  return top2;
}
function chainFrom(a, top2) {
  const { KIND, ET, succE, succStart } = a.g;
  let bottom = top2;
  let lo = -Infinity;
  let hi = Infinity;
  a.chain.length = 0;
  for (let d = top2; isDummy(KIND[d]); d = ET[succE[succStart[d]]]) {
    bottom = d;
    if (!inPlace(a, d)) continue;
    a.done[d] = 1;
    a.chain.push(d);
    const [least, most2] = roomOf(a, d);
    if (least > lo) lo = least;
    if (most2 < hi) hi = most2;
  }
  return { bottom, lo, hi };
}
function alignEach(a) {
  const { g, xs, empty } = a;
  const { succE, succStart, predE, predStart } = g;
  for (const d of a.chain) {
    const [least, most2] = roomOf(a, d);
    if (least > most2) continue;
    xs[d] = choose(
      xs[d],
      endOf(a, follow(g, empty, predE[predStart[d]], 0), 0),
      endOf(a, follow(g, empty, succE[succStart[d]], 1), 1),
      least,
      most2
    );
  }
}
function settle(g, nodes, xs, EFK, ETK, free, empty, sides) {
  const { real, W, EF, ET, EFD, ETD, M } = g;
  const wanted = (e, side, v, span, again) => {
    if (free[side][v] < 2) return 0;
    e = follow(g, empty, e, side);
    const u = side === 0 ? EF[e] : ET[e];
    const point = side === 0 ? xs[u] + EFD[e] : xs[u] + ETD[e];
    if (again && Math.abs(point - xs[v]) <= span / 2 + IN_LINE)
      return Math.max(-span / 2, Math.min(span / 2, point - xs[v]));
    let middle = point;
    let width = 0;
    if (u < real && nodes[u].kind === Kind.Node && (side === 0 ? EFK : ETK)[e] !== End.Held && free[1 - side][u] >= 2) {
      width = Math.max(0, Math.min(nodes[u].span, W[u]));
      if (width > 0) middle = xs[u];
    }
    const lo = Math.max(xs[v] - span / 2, middle - width / 2);
    const hi = Math.min(xs[v] + span / 2, middle + width / 2);
    if (lo > hi + IN_LINE) {
      const lean = Math.max(0, span / 2 - M.leanClear);
      return Math.max(-lean, Math.min(lean, point - xs[v]));
    }
    const place2 = (xs[v] * width + middle * span) / (width + span);
    return Math.max(lo, Math.min(hi, place2)) - xs[v];
  };
  for (let pass = 0, moved = true; moved && pass < 6; pass++) {
    moved = false;
    for (const { v, side, span, ids, room, all } of sides) {
      const kinds = side === 0 ? ETK : EFK;
      const dx = side === 0 ? ETD : EFD;
      let k = 0;
      let lo = -span / 2;
      for (let i = 0; i <= all.length; i++) {
        const held = i < all.length && kinds[all[i]] === End.Held;
        if (i < all.length && !held) continue;
        let size = 0;
        for (let j = i - 1; j >= 0 && kinds[all[j]] !== End.Held; j--) size++;
        const hi = held ? dx[all[i]] - M.portPitch : span / 2;
        if (size > 0) {
          const sum = [];
          const count = [];
          let before2 = 0;
          for (let j2 = 0; j2 < size; j2++) {
            if (j2 > 0) before2 += room[k + j2];
            sum.push(wanted(ids[k + j2], side, v, span, pass > 0) - before2);
            count.push(1);
            let together = j2 > 0 && room[k + j2] === 0;
            while (sum.length > 1 && (together || sum[sum.length - 2] / count[count.length - 2] > sum[sum.length - 1] / count[count.length - 1])) {
              together = false;
              const top2 = sum.pop();
              const pooled = count.pop();
              sum[sum.length - 1] += top2;
              count[count.length - 1] += pooled;
            }
          }
          const total = before2;
          let j = 0;
          before2 = 0;
          for (let b = 0; b < sum.length; b++) {
            const level = hi - total < lo ? (lo + hi - total) / 2 : Math.max(lo, Math.min(hi - total, sum[b] / count[b]));
            for (let c = 0; c < count[b]; c++, j++) {
              if (j > 0) before2 += room[k + j];
              if (Math.abs(dx[ids[k + j]] - level - before2) > 0.01) moved = true;
              dx[ids[k + j]] = level + before2;
            }
          }
          k += size;
        }
        if (held) lo = dx[all[i]] + M.portPitch;
      }
    }
  }
}
function snap(g, xs, empty, opt) {
  const s = { g, xs, opt, ...snapEnds(g, empty), ...blocksOf(g.n) };
  const near = nearEnds(s);
  for (const k of near) snapOne(s, k);
}
function snapEnds(g, empty) {
  const { KIND, RANK, EF, ET, EFD, ETD } = g;
  const passed = (u) => empty !== void 0 && KIND[u] === Kind.Dummy && empty[RANK[u]] === 1;
  const ends = { a: [], b: [], da: [], db: [] };
  for (let e = 0; e < EF.length; e++) {
    if (passed(EF[e])) continue;
    const f = follow(g, empty, e, 1);
    ends.a.push(EF[e]);
    ends.b.push(ET[f]);
    ends.da.push(EFD[e]);
    ends.db.push(ETD[f]);
  }
  return ends;
}
function blocksOf(n) {
  const block = i32(n);
  const members = [];
  for (let i = 0; i < n; i++) {
    block[i] = i;
    members.push([i]);
  }
  return { block, members };
}
function offAt(s, k) {
  return s.xs[s.b[k]] + s.db[k] - s.xs[s.a[k]] - s.da[k];
}
function join(s, x, y) {
  const { block, members } = s;
  let keep = block[x];
  let drop = block[y];
  if (keep === drop) return;
  if (members[keep].length < members[drop].length) [keep, drop] = [drop, keep];
  for (const v of members[drop]) {
    block[v] = keep;
    members[keep].push(v);
  }
  members[drop] = [];
}
function nearEnds(s) {
  const { M } = s.g;
  const near = [];
  for (let k = 0; k < s.a.length; k++) {
    const d = Math.abs(offAt(s, k));
    if (d < 0.01) join(s, s.a[k], s.b[k]);
    else if (d <= M.bendSnap) near.push(k);
  }
  return near.sort((x, y) => Math.abs(offAt(s, x)) - Math.abs(offAt(s, y)) || x - y);
}
function snapOne(s, k) {
  const { block, members } = s;
  const d = offAt(s, k);
  if (Math.abs(d) < 0.01) {
    join(s, s.a[k], s.b[k]);
    return;
  }
  if (Math.abs(d) > s.g.M.bendSnap || block[s.a[k]] === block[s.b[k]]) return;
  const upper = block[s.a[k]];
  for (const id of moveOrder(members, upper, block[s.b[k]])) {
    if (shiftBlock(s, id, id === upper ? d : -d, d)) {
      join(s, s.a[k], s.b[k]);
      return;
    }
  }
}
function moveOrder(members, upper, lower) {
  return members[upper].length <= members[lower].length ? [upper, lower] : [lower, upper];
}
function shiftBlock(s, id, shift, d) {
  const { KIND, M } = s.g;
  const members = s.members[id];
  if (Math.abs(d) > M.snap && !members.every((v) => KIND[v] === Kind.Dummy)) return false;
  if (!members.every((v) => roomBeside(s, id, v, shift))) return false;
  for (const v of members) s.xs[v] += shift;
  return true;
}
function roomBeside(s, id, v, shift) {
  const { RANK, layerStart, order, pos } = s.g;
  const start = layerStart[RANK[v]];
  const end = layerStart[RANK[v] + 1];
  const i = start + pos[v];
  return (i === start || roomTo(s, id, v, order[i - 1], -1, shift)) && (i + 1 === end || roomTo(s, id, v, order[i + 1], 1, shift));
}
function roomTo(s, id, v, w, side, shift) {
  if (s.block[w] === id) return true;
  const gap = halfRoom(s.g, s.opt, v, side) + halfRoom(s.g, s.opt, w, -side);
  return !(side * (s.xs[w] - s.xs[v] - shift) < gap - 0.01);
}
function emptyRanks(g) {
  const { maxRank, KIND, layerStart, order } = g;
  const empty = u8(maxRank + 1);
  let any = false;
  for (let r = 1; r < maxRank; r++) {
    let only = layerStart[r + 1] > layerStart[r];
    for (let i = layerStart[r]; only && i < layerStart[r + 1]; i++)
      if (KIND[order[i]] !== Kind.Dummy) only = false;
    if (only) {
      empty[r] = 1;
      any = true;
    }
  }
  return any ? empty : void 0;
}
function assignTracks(pieces2, trackCount, curved, room, tall, M) {
  const { from, to, rank: rank2, track, levels, wide, port } = pieces2;
  const half = M.trackPitch / 2;
  const total = from.length;
  const byRank = /* @__PURE__ */ new Map();
  for (let k = 0; k < total; k++) {
    track.push(-1);
    levels.push(0);
    if (Math.abs(from[k] - to[k]) < (port[k] ? 1e-9 : IN_LINE)) continue;
    const list = byRank.get(rank2[k]);
    if (list) list.push(k);
    else byRank.set(rank2[k], [k]);
  }
  if (byRank.size === 0) return;
  const LO = f64(total);
  const HI = f64(total);
  for (let k = 0; k < total; k++) {
    LO[k] = Math.min(from[k], to[k]);
    HI[k] = Math.max(from[k], to[k]);
  }
  const within = (x, k, o) => {
    const d = port[k] || port[o] ? half : IN_LINE;
    return x >= LO[k] - d && x <= HI[k] + d ? 1 : 0;
  };
  const mates = (a, b) => Math.abs(from[a] - from[b]) < IN_LINE || Math.abs(to[a] - to[b]) < IN_LINE;
  const overlap = (a, b) => {
    const d = port[a] || port[b] ? half : -IN_LINE;
    return LO[a] < HI[b] + d && LO[b] < HI[a] + d;
  };
  const clash = (a, b) => overlap(a, b) && !mates(a, b);
  const meet = (a, b) => overlap(a, b) || within(to[a], b, a) + within(from[b], a, b) + within(to[b], a, b) + within(from[a], b, a) > 0;
  const crossings2 = (a, b) => within(to[a], b, a) + within(from[b], a, b);
  const nearPairs = (list) => {
    const byLo = list.map((_, i) => i).sort((a, b) => LO[list[a]] - LO[list[b]]);
    const pairs = [];
    for (let x = 0; x < byLo.length; x++) {
      const i = byLo[x];
      const reach = HI[list[i]] + Math.max(4 * IN_LINE, half);
      for (let y = x + 1; y < byLo.length && LO[list[byLo[y]]] <= reach; y++) {
        const j = byLo[y];
        pairs.push(Math.min(i, j), Math.max(i, j));
      }
    }
    return pairs;
  };
  const lay = (list) => {
    list.sort((a, b) => HI[b] - LO[b] - (HI[a] - LO[a]) || LO[a] - LO[b] || a - b);
    const count = list.length;
    const above = [];
    const group = list.map((_, i) => i);
    const find = (i) => {
      while (group[i] !== i) i = group[i] = group[group[i]];
      return i;
    };
    const weighed = count <= MAX_WEIGHED;
    const pairs = weighed ? nearPairs(list) : [];
    const clashes = weighed ? list.map(() => []) : [];
    for (let p = 0; p < pairs.length; p += 2) {
      const i = pairs[p];
      const j = pairs[p + 1];
      if (!clash(list[i], list[j])) continue;
      clashes[i].push(j);
      clashes[j].push(i);
    }
    let sequence = list.map((_, i) => i);
    if (weighed) {
      const waiting = i32(count);
      const after = [];
      for (let i = 0; i < count; i++) {
        above.push([]);
        after.push([]);
      }
      for (let p = 0; p < pairs.length; p += 2) {
        const i = pairs[p];
        const j = pairs[p + 1];
        const a = list[i];
        const b = list[j];
        if (!meet(a, b)) continue;
        group[find(i)] = find(j);
        const ab = crossings2(a, b);
        const ba = crossings2(b, a);
        if (ab === ba) continue;
        const first2 = ab < ba ? i : j;
        const second = ab < ba ? j : i;
        above[second].push(first2);
        after[first2].push(second);
        waiting[second]++;
      }
      const placed = u8(count);
      sequence = [];
      for (let done = 0; done < count; done++) {
        let pick = -1;
        for (let i = 0; i < count; i++) {
          if (placed[i]) continue;
          if (pick < 0 || waiting[i] < waiting[pick]) pick = i;
          if (waiting[i] === 0) break;
        }
        placed[pick] = 1;
        sequence.push(pick);
        for (const j of after[pick]) waiting[j]--;
      }
    }
    const taken = /* @__PURE__ */ new Set();
    const onTrack = [];
    let rows2 = 0;
    for (const at of sequence) {
      const k = list[at];
      let t = 0;
      for (const i of above[at] ?? []) if (track[list[i]] >= t) t = track[list[i]] + 1;
      if (weighed) {
        taken.clear();
        for (const i of clashes[at]) taken.add(track[list[i]]);
        while (taken.has(t)) t++;
      } else {
        while (onTrack[t]?.some((other) => clash(k, other))) t++;
        (onTrack[t] ??= []).push(k);
      }
      track[k] = t;
      if (t >= rows2) rows2 = t + 1;
    }
    const first = i32(count).fill(rows2);
    const last = i32(count).fill(-1);
    for (let i = 0; i < count; i++) {
      const root = find(i);
      first[root] = Math.min(first[root], track[list[i]]);
      last[root] = Math.max(last[root], track[list[i]]);
    }
    for (let i = 0; i < count; i++) {
      const root = find(i);
      levels[list[i]] = last[root] - first[root] + 1;
      if (curved) track[list[i]] -= first[root];
    }
    return rows2;
  };
  const sample = (k, h, out) => {
    const c = ease(to[k] - from[k], h);
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const u = 1 - t;
      out[2 * i] = from[k] + (to[k] - from[k]) * t * t * (3 - 2 * t);
      out[2 * i + 1] = h * (3 * c * t * u * u + 3 * (1 - c) * t * t * u + t * t * t);
    }
  };
  const reaches = (points, line, limit) => {
    const bound = limit * limit * (1 + 1e-9);
    for (let i = 0; i <= SAMPLES; i++) {
      const px2 = points[2 * i];
      const py = points[2 * i + 1];
      for (let j = 0; j < SAMPLES; j++) {
        const dx = line[2 * j + 2] - line[2 * j];
        const dy = line[2 * j + 3] - line[2 * j + 1];
        const t = Math.max(
          0,
          Math.min(
            1,
            ((px2 - line[2 * j]) * dx + (py - line[2 * j + 1]) * dy) / (dx * dx + dy * dy || 1)
          )
        );
        const ex = px2 - line[2 * j] - t * dx;
        const ey = py - line[2 * j + 1] - t * dy;
        if (ex * ex + ey * ey < bound && Math.hypot(ex, ey) < limit) return true;
      }
    }
    return false;
  };
  const near = (a, b, height, limit) => {
    const h = Math.max(height / 2, height - 2 * M.levelLead);
    sample(a, h, LINE_A);
    sample(b, h, LINE_B);
    return reaches(LINE_A, LINE_B, limit) || reaches(LINE_B, LINE_A, limit);
  };
  for (const [r, all] of byRank) {
    if (!curved) {
      trackCount[r] = lay(all);
      continue;
    }
    if (all.length > MAX_WEIGHED) continue;
    const far = all.filter((k) => wide[k] === 1);
    lay(far);
    const level = new Set(far.filter((k) => levels[k] > 1));
    const pairs = nearPairs(all);
    for (let p = 0; p < pairs.length; p += 2) {
      const a = all[pairs[p]];
      const b = all[pairs[p + 1]];
      if (level.has(a) && level.has(b) || !clash(a, b) || from[a] < to[a] !== from[b] < to[b])
        continue;
      if (near(a, b, room[r], wide[a] === 1 || wide[b] === 1 ? M.levelClear : M.levelTouch))
        level.add(a).add(b);
    }
    for (const k of far) {
      track[k] = -1;
      levels[k] = 0;
    }
    if (level.size === 0) continue;
    let crossing2 = 0;
    let alongside = 0;
    const beside = /* @__PURE__ */ new Set();
    for (let p = 0; p < pairs.length; p += 2) {
      const a = all[pairs[p]];
      const b = all[pairs[p + 1]];
      if (level.has(a) && level.has(b)) {
        if (!overlap(a, b)) continue;
        if (from[a] < to[a] !== from[b] < to[b]) crossing2++;
        else if (!mates(a, b)) alongside++;
      } else if ((level.has(a) || level.has(b)) && meet(a, b)) beside.add(a).add(b);
    }
    if (crossing2 > alongside) {
      for (const k of all)
        if ((HI[k] - LO[k]) * CROSSED_SLOPE > tall[r])
          tall[r] = (HI[k] - LO[k]) * CROSSED_SLOPE;
      continue;
    }
    const members = all.filter((k) => level.has(k) || wide[k] !== 1 && beside.has(k));
    lay(members);
    let most2 = 0;
    for (const k of members) if (levels[k] > most2) most2 = levels[k];
    trackCount[r] = most2;
  }
}
function straighten(g, xs, empty, firstDummy, span, sep, onLine) {
  const { maxRank, EF, ET, EFD, ETD, succStart, succE, predStart, predE, layerStart, order } = g;
  const want = f64(xs.length);
  const from = f64(xs.length);
  const to = f64(xs.length);
  for (let ei = 0; ei < firstDummy.length; ei++) {
    const d0 = firstDummy[ei];
    if (d0 < 0) continue;
    const end = d0 + span[ei] - 1;
    const base = g.RANK[d0];
    for (let d = d0; d < end; d++) {
      if (!empty[base + d - d0]) continue;
      let last = d;
      while (last + 1 < end && empty[base + last + 1 - d0]) last++;
      const above = predE[predStart[d]];
      const below = succE[succStart[last]];
      const x0 = xs[EF[above]] + EFD[above];
      const x1 = xs[ET[below]] + ETD[below];
      const steps = last - d + 2;
      for (let k = d; k <= last; k++) {
        want[k] = x0 + (x1 - x0) * (k - d + 1) / steps;
        from[k] = x0;
        to[k] = x1;
      }
      d = last;
    }
  }
  const twins = [];
  for (let r = 1; r < maxRank; r++) {
    if (!empty[r]) continue;
    const s = layerStart[r];
    const end = layerStart[r + 1];
    const row = Array.from(order.subarray(s, end)).sort(
      (a, b) => from[a] - from[b] || to[a] - to[b] || a - b
    );
    for (let i = 0; i < row.length; ) {
      twins.length = 0;
      let j = i;
      for (; j < row.length && Math.abs(from[row[j]] - from[row[i]]) < TWIN && Math.abs(to[row[j]] - to[row[i]]) < TWIN; j++)
        twins.push(row[j]);
      twins.sort((a, b) => g.pos[a] - g.pos[b]);
      for (let k = 0; k < twins.length; k++) {
        const d = twins[k];
        xs[d] = want[d] + (k - (twins.length - 1) / 2) * sep;
        if (twins.length === 1 || sep === 0) onLine[d] = 1;
      }
      i = j;
    }
  }
}
function pastLabels(g, xs, firstDummy, span, clear, onLine) {
  const {
    maxRank,
    W,
    KIND,
    RANK,
    EF,
    ET,
    EFD,
    ETD,
    succStart,
    succE,
    predStart,
    predE,
    layerStart,
    order
  } = g;
  const labelled = u8(maxRank + 1);
  let any = false;
  for (let r = 1; r < maxRank; r++) {
    let labels = false;
    let others = false;
    for (let i = layerStart[r]; i < layerStart[r + 1]; i++) {
      const kind = KIND[order[i]];
      if (kind === Kind.Label) labels = true;
      else if (kind !== Kind.Dummy) others = true;
    }
    if (labels && !others) {
      labelled[r] = 1;
      any = true;
    }
  }
  if (!any) return;
  for (let ei = 0; ei < firstDummy.length; ei++) {
    const d0 = firstDummy[ei];
    if (d0 < 0) continue;
    for (let d = d0, end = d0 + span[ei] - 1; d < end; d++) {
      if (KIND[d] !== Kind.Dummy || !labelled[RANK[d]]) continue;
      let first = d;
      let last = d;
      while (first > d0 && onLine[first - 1]) first--;
      while (last + 1 < end && onLine[last + 1]) last++;
      const above = predE[predStart[first]];
      const below = succE[succStart[last]];
      const from = xs[EF[above]] + EFD[above];
      const to = xs[ET[below]] + ETD[below];
      const lo = Math.min(from, to) - clear;
      const hi = Math.max(from, to) + clear;
      let free = true;
      const r = RANK[d];
      for (let i = layerStart[r]; free && i < layerStart[r + 1]; i++) {
        const label = order[i];
        if (KIND[label] === Kind.Label && xs[label] + W[label] / 2 > lo && xs[label] - W[label] / 2 < hi)
          free = false;
      }
      if (!free) continue;
      onLine[d] = 1;
      const steps = last - first + 2;
      for (let k = first; k <= last; k++) xs[k] = from + (to - from) * (k - first + 1) / steps;
    }
  }
}
function groupArranger(n, layerStart, order, pos, GRP, groupParent) {
  if (!GRP) return () => void 0;
  const groups = groupParent ? groupParent.length : 0;
  const depth2 = i32(groups);
  for (let gr = 0; gr < groups; gr++) for (let p = gr; p >= 0; p = groupParent[p]) depth2[gr]++;
  const groupSum = f64(groups);
  const groupCount = i32(groups);
  const groupFirst = i32(groups);
  let curKey;
  let curS = 0;
  const compare = (a, b) => {
    let ia = a;
    let ib = b;
    let ca = GRP[a];
    let cb = GRP[b];
    let da = ca < 0 ? 0 : depth2[ca];
    let db = cb < 0 ? 0 : depth2[cb];
    for (; da > db; da--) {
      ia = n + ca;
      ca = groupParent[ca];
    }
    for (; db > da; db--) {
      ib = n + cb;
      cb = groupParent[cb];
    }
    while (ca !== cb) {
      ia = n + ca;
      ca = groupParent[ca];
      ib = n + cb;
      cb = groupParent[cb];
    }
    return (ia >= n ? groupSum[ia - n] / groupCount[ia - n] : curKey[ia]) - (ib >= n ? groupSum[ib - n] / groupCount[ib - n] : curKey[ib]) || (ia >= n ? groupFirst[ia - n] : curS + pos[ia]) - (ib >= n ? groupFirst[ib - n] : curS + pos[ib]);
  };
  return (r, key) => {
    const s = layerStart[r];
    const e = layerStart[r + 1];
    let odd = false;
    for (let i = s; i < e; i++) {
      for (let gr = GRP[order[i]]; gr >= 0; gr = groupParent[gr]) {
        groupSum[gr] = 0;
        groupCount[gr] = 0;
      }
    }
    for (let i = s; i < e; i++) {
      const v = order[i];
      if (key[v] - key[v] !== 0) odd = true;
      for (let gr = GRP[v]; gr >= 0; gr = groupParent[gr]) {
        if (groupCount[gr] === 0) groupFirst[gr] = i;
        groupSum[gr] += key[v];
        groupCount[gr]++;
      }
    }
    curKey = key;
    curS = s;
    let k = s + 1;
    while (k < e && compare(order[k - 1], order[k]) < 0) k++;
    if (k < e || odd) order.set(Array.from(order.subarray(s, e)).sort(compare), s);
    for (let i = s; i < e; i++) pos[order[i]] = i - s;
  };
}
function crossed(targets, t, places, tree) {
  let total = 0;
  if (t <= FEW_ENDS) {
    for (let a = 1; a < t; a++) {
      const x = targets[a];
      for (let b = 0; b < a; b++) if (targets[b] > x) total++;
    }
    return total;
  }
  let leaves = 1;
  while (leaves < places) leaves <<= 1;
  tree.fill(0, 0, 2 * leaves);
  for (let k = 0; k < t; k++) {
    let i = targets[k] + leaves;
    tree[i]++;
    while (i > 1) {
      if ((i & 1) === 0) total += tree[i + 1];
      i >>= 1;
      tree[i]++;
    }
  }
  return total;
}
function reduceCrossings(g, nodes) {
  const {
    n,
    real,
    maxRank,
    W,
    EF,
    ET,
    EFD,
    ETD,
    succStart,
    succE,
    predStart,
    predE,
    layerStart,
    order,
    pos,
    offsets,
    fixed,
    GRP,
    groupParent
  } = g;
  let widest = 0;
  for (let r = 0; r <= maxRank; r++) widest = Math.max(widest, layerStart[r + 1] - layerStart[r]);
  if (widest < 2) return [0, 0];
  const place2 = offsets ? i32(EF.length) : void 0;
  const placeIn = i32(place2 ? EF.length : 0);
  const places = i32(place2 ? n : 0);
  const leaving = place2 ? succE.slice() : succE;
  const mixed = u8(place2 ? n : 0);
  if (place2) {
    const arriving = predE.slice();
    const byOffset = (list, from, to, dx) => {
      for (let k = from + 1; k < to; k++) {
        if (dx[list[k]] === dx[list[from]]) continue;
        list.subarray(from, to).sort((a, b) => dx[a] - dx[b]);
        return true;
      }
      return false;
    };
    for (let v = 0; v < n; v++) {
      places[v] = 1;
      if (byOffset(arriving, predStart[v], predStart[v + 1], ETD)) {
        for (let k = predStart[v] + 1; k < predStart[v + 1]; k++) {
          if (ETD[arriving[k]] !== ETD[arriving[k - 1]]) places[v]++;
          placeIn[arriving[k]] = places[v] - 1;
        }
      }
      if (byOffset(leaving, succStart[v], succStart[v + 1], EFD)) mixed[v] = 1;
    }
  }
  let size = 1;
  while (size < (place2 ? widest + EF.length : widest)) size <<= 1;
  const tree = i32(2 * size);
  const targets = i32(EF.length);
  const count = () => {
    let total = 0;
    for (let r = 0; r < maxRank; r++) {
      let southLen = layerStart[r + 2] - layerStart[r + 1];
      if (place2) {
        let next = 0;
        for (let i = layerStart[r + 1]; i < layerStart[r + 2]; i++) {
          const v = order[i];
          for (let k = predStart[v]; k < predStart[v + 1]; k++)
            place2[predE[k]] = next + placeIn[predE[k]];
          next += places[v];
        }
        southLen = next;
      }
      if (southLen < 2) continue;
      let t = 0;
      for (let i = layerStart[r]; i < layerStart[r + 1]; i++) {
        const v = order[i];
        const from = succStart[v];
        const to = succStart[v + 1];
        const t0 = t;
        for (let k = from; k < to; k++)
          targets[t++] = place2 ? place2[leaving[k]] : pos[ET[succE[k]]];
        const d = t - t0;
        if (d < 2) continue;
        if (place2 && mixed[v]) {
          for (let a = t0 + 1; a < t; a++) {
            const item = targets[a];
            const dx = EFD[leaving[from + a - t0]];
            let b = a - 1;
            while (b >= t0 && EFD[leaving[from + b - t0]] === dx && targets[b] > item) {
              targets[b + 1] = targets[b];
              b--;
            }
            targets[b + 1] = item;
          }
        } else if (d <= 12) {
          for (let a = t0 + 1; a < t; a++) {
            const item = targets[a];
            let b = a - 1;
            while (b >= t0 && targets[b] > item) {
              targets[b + 1] = targets[b];
              b--;
            }
            targets[b + 1] = item;
          }
        } else {
          targets.subarray(t0, t).sort();
        }
      }
      total += crossed(targets, t, southLen, tree);
    }
    return total;
  };
  const declared = count();
  const bary = f64(n);
  const moving = i32(widest);
  const spare = i32(widest);
  const arrange = groupArranger(n, layerStart, order, pos, GRP, groupParent);
  if (GRP) {
    const at2 = f64(n);
    for (let r = 0; r <= maxRank; r++) {
      for (let i = layerStart[r]; i < layerStart[r + 1]; i++) at2[order[i]] = i - layerStart[r];
      arrange(r, at2);
    }
  }
  let best = GRP ? count() : declared;
  if (best === 0) return [0, declared];
  const bestOrder = order.slice();
  const start = Math.min(best, declared);
  const sweep = (down, biasRight) => {
    const start2 = down ? predStart : succStart;
    const list = down ? predE : succE;
    const other = down ? EF : ET;
    const otherDx = down ? EFD : ETD;
    for (let step = 1; step <= maxRank; step++) {
      const r = down ? step : maxRank - step;
      if (fixed[r]) continue;
      const s = layerStart[r];
      const e = layerStart[r + 1];
      let movable = 0;
      for (let i = s; i < e; i++) {
        const v = order[i];
        const pin = v < real ? nodes[v].pin : 0;
        if (pin !== 0) {
          bary[v] = pin * 1e9;
          moving[movable++] = v;
          continue;
        }
        const from = start2[v];
        const to = start2[v + 1];
        if (from === to) {
          if (GRP) {
            const across2 = down ? layerStart[r] - layerStart[r - 1] : layerStart[r + 2] - layerStart[r + 1];
            bary[v] = (i - s) * across2 / (e - s);
            continue;
          }
          bary[v] = -1;
          continue;
        }
        let sum = 0;
        for (let k2 = from; k2 < to; k2++) {
          const u = other[list[k2]];
          sum += pos[u];
          if (offsets && W[u] > 0) sum += otherDx[list[k2]] / W[u];
        }
        bary[v] = sum / (to - from);
        moving[movable++] = v;
      }
      if (GRP) {
        arrange(r, bary);
        continue;
      }
      if (movable < 2) continue;
      sortByBary(moving, movable, bary, pos, biasRight, spare);
      let k = 0;
      for (let i = s; i < e; i++) if (bary[order[i]] !== -1) order[i] = moving[k++];
      for (let i = s; i < e; i++) pos[order[i]] = i - s;
    }
  };
  const outOfOrder = () => {
    let total = 0;
    for (let r = 0; r <= maxRank; r++) {
      for (let i = layerStart[r]; i < layerStart[r + 1]; i++) {
        if (order[i] >= real) continue;
        for (let j = i + 1; j < layerStart[r + 1]; j++) if (order[j] < order[i]) total++;
      }
    }
    return total;
  };
  const settlePositions = () => {
    for (let r = 0; r <= maxRank; r++)
      for (let i = layerStart[r]; i < layerStart[r + 1]; i++) pos[order[i]] = i - layerStart[r];
  };
  const pinOf = (v) => v < real ? nodes[v].pin : 0;
  const at = (e, up) => {
    const u = up ? EF[e] : ET[e];
    return offsets && W[u] > 0 ? pos[u] + (up ? EFD[e] : ETD[e]) / W[u] : pos[u];
  };
  const saved = (a, b) => {
    let c = 0;
    for (let k = predStart[a]; k < predStart[a + 1]; k++) {
      const x = at(predE[k], true);
      for (let j = predStart[b]; j < predStart[b + 1]; j++) {
        const y = at(predE[j], true);
        if (x > y) c++;
        else if (y > x) c--;
      }
    }
    for (let k = succStart[a]; k < succStart[a + 1]; k++) {
      const x = at(succE[k], false);
      for (let j = succStart[b]; j < succStart[b + 1]; j++) {
        const y = at(succE[j], false);
        if (x > y) c++;
        else if (y > x) c--;
      }
    }
    return c;
  };
  const transpose = () => {
    for (let pass = 0; pass < 8; pass++) {
      let improved = false;
      for (let r = 0; r <= maxRank; r++) {
        if (fixed[r]) continue;
        const s = layerStart[r];
        for (let i = s; i + 1 < layerStart[r + 1]; i++) {
          const a = order[i];
          const b = order[i + 1];
          if (pinOf(a) !== pinOf(b) || GRP && GRP[a] !== GRP[b]) continue;
          if (saved(a, b) <= 0) continue;
          order[i] = b;
          order[i + 1] = a;
          pos[b] = i - s;
          pos[a] = i + 1 - s;
          improved = true;
        }
      }
      if (!improved) break;
    }
  };
  const initial = order.slice();
  const small = n <= 600;
  let chosen = bestOrder;
  let chosenOut = Infinity;
  for (let attempt = 0; attempt < (small ? 2 : 1); attempt++) {
    if (attempt > 0) {
      order.set(initial);
      settlePositions();
    }
    let found = start;
    const foundOrder = initial.slice();
    for (let i = 0, stale = 0; stale < 4 && i < MAX_SWEEPS; i++, stale++) {
      sweep((i + attempt) % 2 === 0, i % 4 >= 2);
      const c = count();
      if (c < found) {
        found = c;
        foundOrder.set(order);
        stale = 0;
        if (c === 0) break;
      }
    }
    order.set(foundOrder);
    if (small && found > 0) {
      settlePositions();
      transpose();
      const c = count();
      if (c < found) {
        found = c;
        foundOrder.set(order);
      }
    }
    const out = small ? outOfOrder() : 0;
    if (attempt === 0 || found < best || found === best && out < chosenOut) {
      best = found;
      chosen = foundOrder;
      chosenOut = out;
    }
  }
  order.set(chosen);
  settlePositions();
  bestOrder.set(chosen);
  if (GRP) best = count();
  if (!small) return [best, declared];
  for (let i = 0; i < real; i++) if (nodes[i].pin !== 0) return [best, declared];
  if (chosenOut === 0 || fixed[0] || fixed[maxRank]) return [best, declared];
  for (let r = 0; r <= maxRank; r++) order.subarray(layerStart[r], layerStart[r + 1]).reverse();
  settlePositions();
  if (count() > best || outOfOrder() >= chosenOut) order.set(bestOrder);
  return [best, declared];
}
function reachOf(nodes, W, real, n) {
  const left = f64(n);
  const right = f64(n);
  for (let i = 0; i < n; i++) {
    const half = W[i] / 2;
    const bias = i < real ? nodes[i].bias : 0;
    left[i] = half - bias;
    right[i] = half + bias;
  }
  return [left, right];
}
function halfRoom(g, opt, v, side) {
  const sep = g.KIND[v] === Kind.Node ? opt.nodeSep : opt.edgeSep;
  return (side < 0 ? g.LEFT[v] : g.RIGHT[v]) + sep / 2;
}
function pullToHeld(g, opt, xs, EFH, ETH) {
  if (!EFH.includes(1) && !ETH.includes(1)) return;
  const { maxRank, KIND, EF, ET, EFD, ETD, succStart, succE, predStart, predE } = g;
  const { layerStart, order } = g;
  const pulled = u8(g.n);
  const gap = (i) => halfRoom(g, opt, order[i - 1], 1) + halfRoom(g, opt, order[i], -1);
  const sweep = (bit) => {
    const down = bit > 1;
    const [from, list, other, held, away] = down ? [predStart, predE, EF, EFH, succStart] : [succStart, succE, ET, ETH, predStart];
    for (let step = 1; step <= maxRank; step++) {
      const s = layerStart[down ? step : maxRank - step];
      const end = layerStart[(down ? step : maxRank - step) + 1];
      const lo = [];
      let any = false;
      for (let i = s; i < end; i++) {
        const v = order[i];
        lo.push(xs[v]);
        if (pulled[v] || KIND[v] > Kind.Label || !KIND[v] && away[v + 1] > away[v]) continue;
        const ends = [];
        let pull = false;
        for (let k = from[v]; k < from[v + 1]; k++) {
          const e = list[k];
          const w = other[e];
          if (held[e] || pulled[w] === bit) pull = true;
          ends.push(xs[w] + (down ? EFD[e] - ETD[e] : ETD[e] - EFD[e]));
        }
        if (!pull) continue;
        ends.sort((a, b) => a - b);
        lo[i - s] = (ends[ends.length - 1 >> 1] + ends[ends.length >> 1]) / 2;
        pulled[v] = bit;
        if (Math.abs(lo[i - s] - xs[v]) > IN_LINE) any = true;
      }
      if (!any) continue;
      const hi = [...lo];
      for (let i = s + 1; i < end; i++) lo[i - s] = Math.max(lo[i - s], lo[i - s - 1] + gap(i));
      for (let i = end - 1; i > s; i--)
        hi[i - s - 1] = Math.min(hi[i - s - 1], hi[i - s] - gap(i));
      for (let i = s; i < end; i++) xs[order[i]] = (lo[i - s] + hi[i - s]) / 2;
    }
  };
  sweep(1);
  sweep(2);
}
function sortNeighbours({ n, EF, ET, succStart, succE, predStart, predE, pos }) {
  const segments = EF.length;
  const key = i32(segments);
  for (let e = 0; e < segments; e++) key[e] = pos[ET[e]];
  for (let v = 0; v < n; v++)
    if (succStart[v + 1] - succStart[v] > 1)
      sortRange(succE, succStart[v], succStart[v + 1], key);
  for (let e = 0; e < segments; e++) key[e] = pos[EF[e]];
  for (let v = 0; v < n; v++)
    if (predStart[v + 1] - predStart[v] > 1)
      sortRange(predE, predStart[v], predStart[v + 1], key);
}
function position(g, opt) {
  const {
    n,
    maxRank,
    LEFT,
    RIGHT,
    KIND,
    EF,
    ET,
    EFD,
    ETD,
    succStart,
    succE,
    predStart,
    predE,
    layerStart,
    order,
    pos
  } = g;
  const segments = EF.length;
  const gapL = f64(n);
  const gapR = f64(n);
  for (let i = 0; i < n; i++) {
    gapL[i] = halfRoom(g, opt, i, -1);
    gapR[i] = halfRoom(g, opt, i, 1);
  }
  const conflict = u8(segments);
  for (let r = 1; r <= maxRank; r++) {
    const prevLen = layerStart[r] - layerStart[r - 1];
    const s = layerStart[r];
    const end = layerStart[r + 1];
    let k0 = 0;
    let scan = s;
    for (let i = s; i < end; i++) {
      const v = order[i];
      let inner = -1;
      if (isDummy(KIND[v])) {
        const u = EF[predE[predStart[v]]];
        if (isDummy(KIND[u])) inner = u;
      }
      const k1 = inner >= 0 ? pos[inner] : prevLen;
      if (inner >= 0 || i === end - 1) {
        for (let j = scan; j <= i; j++) {
          const w = order[j];
          const wDummy = isDummy(KIND[w]);
          for (let k = predStart[w]; k < predStart[w + 1]; k++) {
            const e = predE[k];
            const up = pos[EF[e]];
            if ((up < k0 || k1 < up) && !(wDummy && isDummy(KIND[EF[e]]))) conflict[e] = 1;
          }
        }
        scan = i + 1;
        k0 = k1;
      }
    }
  }
  const results = [];
  const root = i32(n);
  const align = i32(n);
  const shift = f64(n);
  const eFrom = i32(n);
  const eTo = i32(n);
  const eW = f64(n);
  const indeg = i32(n);
  const outStart = i32(n + 1);
  const outE = i32(n);
  const fill = i32(n);
  const topo = i32(n);
  const x = f64(n);
  for (let variant = 0; variant < 4; variant++) {
    const up = variant < 2;
    const right = (variant & 1) === 1;
    const start = up ? predStart : succStart;
    const list = up ? predE : succE;
    const other = up ? EF : ET;
    const ownDx = up ? ETD : EFD;
    const otherDx = up ? EFD : ETD;
    for (let i = 0; i < n; i++) {
      root[i] = i;
      align[i] = i;
      shift[i] = 0;
      indeg[i] = 0;
      outStart[i + 1] = 0;
      x[i] = 0;
    }
    for (let step = 0; step <= maxRank; step++) {
      const r = up ? step : maxRank - step;
      const s = layerStart[r];
      const end = layerStart[r + 1];
      const adjacent = up ? r - 1 : r + 1;
      const adjacentLast = adjacent >= 0 && adjacent <= maxRank ? layerStart[adjacent + 1] - layerStart[adjacent] - 1 : 0;
      let prevIdx = -1;
      for (let i = right ? end - 1 : s; right ? i >= s : i < end; right ? i-- : i++) {
        const v = order[i];
        const from = start[v];
        const d = start[v + 1] - from;
        if (d === 0) continue;
        const lo = from + (d - 1 >> 1);
        const hi = from + (d >> 1);
        for (let pass = 0; pass < 2; pass++) {
          if (pass === 1 && lo === hi) break;
          const e = list[pass === 0 !== right ? lo : hi];
          const w = other[e];
          const idx = right ? adjacentLast - pos[w] : pos[w];
          if (align[v] === v && prevIdx < idx && conflict[e] === 0) {
            align[w] = v;
            align[v] = root[v] = root[w];
            shift[v] = shift[w] + otherDx[e] - ownDx[e];
            prevIdx = idx;
          }
        }
      }
    }
    let blockEdges = 0;
    for (let r = 0; r <= maxRank; r++) {
      const s = layerStart[r];
      const end = layerStart[r + 1];
      for (let i = s + 1; i < end; i++) {
        const a = right ? order[i] : order[i - 1];
        const b = right ? order[i - 1] : order[i];
        const sep = gapR[order[i - 1]] + gapL[order[i]];
        eFrom[blockEdges] = root[a];
        eTo[blockEdges] = root[b];
        eW[blockEdges] = right ? sep - shift[a] + shift[b] : sep + shift[a] - shift[b];
        indeg[root[b]]++;
        outStart[root[a] + 1]++;
        blockEdges++;
      }
    }
    for (let i = 0; i < n; i++) outStart[i + 1] += outStart[i];
    for (let i = 0; i < n; i++) fill[i] = outStart[i];
    for (let e = 0; e < blockEdges; e++) outE[fill[eFrom[e]]++] = e;
    let count = 0;
    for (let i = 0; i < n; i++) if (root[i] === i && indeg[i] === 0) topo[count++] = i;
    for (let q = 0; q < count; q++) {
      const v = topo[q];
      for (let k = outStart[v]; k < outStart[v + 1]; k++) {
        const e = outE[k];
        const w = eTo[e];
        if (x[v] + eW[e] > x[w]) x[w] = x[v] + eW[e];
        if (--indeg[w] === 0) topo[count++] = w;
      }
    }
    for (let q = count - 1; q >= 0; q--) {
      const v = topo[q];
      let min = Infinity;
      for (let k = outStart[v]; k < outStart[v + 1]; k++) {
        const e = outE[k];
        const cand = x[eTo[e]] - eW[e];
        if (cand < min) min = cand;
      }
      if (min !== Infinity && min > x[v]) x[v] = min;
    }
    const xs = f64(n);
    for (let i = 0; i < n; i++) xs[i] = (right ? -x[root[i]] : x[root[i]]) + shift[i];
    results.push(xs);
  }
  let narrowest = 0;
  let bestWidth = Infinity;
  const mins = [];
  const maxs = [];
  for (let k = 0; k < 4; k++) {
    const placed = results[k];
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < n; i++) {
      if (placed[i] - LEFT[i] < lo) lo = placed[i] - LEFT[i];
      if (placed[i] + RIGHT[i] > hi) hi = placed[i] + RIGHT[i];
    }
    mins.push(lo);
    maxs.push(hi);
    if (hi - lo < bestWidth) {
      bestWidth = hi - lo;
      narrowest = k;
    }
  }
  for (let k = 0; k < 4; k++) {
    const delta = (k & 1) === 0 ? mins[narrowest] - mins[k] : maxs[narrowest] - maxs[k];
    if (delta !== 0) {
      const xs = results[k];
      for (let i = 0; i < n; i++) xs[i] += delta;
    }
  }
  const out = f64(n);
  for (let i = 0; i < n; i++) {
    let a = results[0][i];
    let b = results[1][i];
    let c = results[2][i];
    let d = results[3][i];
    let t;
    if (a > b) {
      t = a;
      a = b;
      b = t;
    }
    if (c > d) {
      t = c;
      c = d;
      d = t;
    }
    if (a > c) {
      t = a;
      a = c;
      c = t;
    }
    if (b > d) b = d;
    if (b > c) {
      t = b;
      b = c;
      c = t;
    }
    out[i] = (b + c) / 2;
  }
  return out;
}

// core/src/layout/layered/compound-layer.ts
var isVertical = (level) => level.dir === "TB" || level.dir === "BT";
function endRoom(size, vertical2) {
  return size ? (vertical2 ? size.height : size.width) + size.along : 0;
}
function heldEnd(c, item, ei, out) {
  return c.nodes[item].isGroup && endpointBelow(item, c.edges[ei], out);
}
function endOffset(c, level, sized, item, ei, out) {
  const { nodes, edges, levelOf } = c;
  if (!sized || !nodes[item].isGroup || !endpointBelow(item, edges[ei], out)) return 0;
  const port = levelOf.get(item).portOf.get(ei * 2 + (out ? 0 : 1));
  return isVertical(level) ? port.px - nodes[item].w / 2 : port.py - nodes[item].h / 2;
}
function biasAcross(node, vertical2) {
  return vertical2 ? node.biasX : node.biasY;
}
function roomNode(node, vertical2) {
  const sw = node.w + node.loopW;
  const sh = node.h + node.loopH;
  const ln = lnode(vertical2 ? sw : sh, vertical2 ? sh : sw);
  ln.bias = biasAcross(node, vertical2);
  return ln;
}
function layerNodes(c, level, sized) {
  const { nodes, local, key, M, hooks } = c;
  const vertical2 = isVertical(level);
  const lnodes = [];
  level.items.forEach((item, i) => {
    local[item] = i;
    const node = nodes[item];
    const ln = sized ? roomNode(node, vertical2) : lnode(0, 0);
    const inset = hooks ? M.corner : node.padX;
    ln.span = node.isGroup ? Math.min(node.span, (vertical2 ? node.w : node.h) - 2 * inset) : node.span;
    ln.key = c.keyed ? key[item] : NaN;
    lnodes.push(ln);
  });
  return lnodes;
}
function layerEdges(c, level, sized) {
  const { edges, local } = c;
  const vertical2 = isVertical(level);
  const ledges = [];
  for (const le of level.edges) {
    const e = edges[le.e];
    const edge = ledge(local[le.a], local[le.b], e.minlen);
    if (sized) {
      edge.labelW = vertical2 ? e.labelW : e.labelH;
      edge.labelH = vertical2 ? e.labelH : e.labelW;
      edge.heads = e.heads ?? 1;
      const tail = le.a === e.src ? e.srcDx : void 0;
      const head = le.b === e.dst ? e.dstDx : void 0;
      edge.tailDx = tail ?? endOffset(c, level, sized, le.a, le.e, true);
      edge.headDx = head ?? endOffset(c, level, sized, le.b, le.e, false);
      edge.tailFixed = tail !== void 0 || heldEnd(c, le.a, le.e, true);
      edge.port = tail !== void 0 || head !== void 0;
      edge.headFixed = head !== void 0 || heldEnd(c, le.b, le.e, false);
      if (le.a === e.src) edge.tailEnd = endRoom(e.start, vertical2);
      if (le.b === e.dst) edge.headEnd = endRoom(e.end, vertical2);
    }
    ledges.push(edge);
  }
  return ledges;
}
function portEdge(c, level, sized, port, d) {
  const { edges, local } = c;
  const vertical2 = isVertical(level);
  const edge = port.out ? ledge(local[port.inner], d) : ledge(d, local[port.inner]);
  const e = edges[port.e];
  const [item, dx] = port.out ? [e.src, e.srcDx] : [e.dst, e.dstDx];
  const held = sized && port.inner === item ? dx : void 0;
  if (port.out) {
    edge.tailDx = held ?? endOffset(c, level, sized, port.inner, port.e, true);
    edge.tailFixed = held !== void 0 || heldEnd(c, port.inner, port.e, true);
    if (sized && port.inner === e.src) edge.tailEnd = endRoom(e.start, vertical2);
  } else {
    edge.headDx = held ?? endOffset(c, level, sized, port.inner, port.e, false);
    edge.headFixed = held !== void 0 || heldEnd(c, port.inner, port.e, false);
    if (sized && port.inner === e.dst) edge.headEnd = endRoom(e.end, vertical2);
  }
  return edge;
}
function layerPorts(c, level, sized, lnodes, ledges) {
  const { edges, local, key, farHint } = c;
  const start = startSide(level.dir);
  const dummies = new Int32Array(level.ports.length).fill(-1);
  level.ports.forEach((port, i) => {
    if (port.side === start || port.side === opposite(start)) {
      const d = lnodes.length;
      const ln = lnode(0, 0, port.side === start ? Kind.StartPort : Kind.EndPort);
      ln.key = c.keyed ? key[port.out ? edges[port.e].dst : edges[port.e].src] : NaN;
      ln.hint = Number.isNaN(port.hint) && c.keyed && farHint ? farHint(level, port) : port.hint;
      lnodes.push(ln);
      dummies[i] = d;
      ledges.push(portEdge(c, level, sized, port, d));
    } else {
      lnodes[local[port.inner]].pin = port.side === Side.Top || port.side === Side.Left ? -1 : 1;
    }
  });
  return dummies;
}
function buildLayer(c, level, sized) {
  const lnodes = layerNodes(c, level, sized);
  const ledges = layerEdges(c, level, sized);
  const dummies = layerPorts(c, level, sized, lnodes, ledges);
  return { lnodes, ledges, dummies };
}
function flatLayout(c) {
  const vertical2 = c.rootDir === "TB" || c.rootDir === "BT";
  const flat = flatNodes(c.nodes, vertical2);
  const { ledges, ledgeOf } = flatEdges(c.edges, flat.leaf, vertical2);
  const laid = layered2(flat.lnodes, ledges, {
    ...c.opt,
    groups: { of: Int32Array.from(flat.of), parent: Int32Array.from(flat.parent) },
    orderOnly: true
  });
  c.flatCrossings = Math.min(laid.crossings ?? 0, laid.declared ?? 0);
  const last = flatKeys(c, flat.leaf, flat.lnodes);
  c.farHint = farHintOf(c, ledges, ledgeOf, last);
}
function flatNodes(nodes, vertical2) {
  const n = nodes.length;
  const leaf = new Int32Array(n).fill(-1);
  const { group, parent } = groupSlots(nodes);
  const lnodes = [];
  const of = [];
  for (let i = 0; i < n; i++) {
    const p = nodes[i].parent;
    if (nodes[i].isGroup) parent[group[i]] = p >= 0 ? group[p] : -1;
    else {
      leaf[i] = lnodes.length;
      lnodes.push(flatLeaf(nodes[i], vertical2));
      of.push(p >= 0 ? group[p] : -1);
    }
  }
  return { leaf, lnodes, of, parent };
}
function groupSlots(nodes) {
  const group = new Int32Array(nodes.length).fill(-1);
  const parent = [];
  for (let i = 0; i < nodes.length; i++) {
    if (!nodes[i].isGroup) continue;
    group[i] = parent.length;
    parent.push(-1);
  }
  return { group, parent };
}
function flatLeaf(node, vertical2) {
  const ln = lnode(vertical2 ? node.w : node.h, vertical2 ? node.h : node.w);
  ln.bias = biasAcross(node, vertical2);
  return ln;
}
function flatEdges(edges, leaf, vertical2) {
  const ledges = [];
  const ledgeOf = new Int32Array(edges.length).fill(-1);
  edges.forEach((e, ei) => {
    if (e.src === e.dst || leaf[e.src] < 0 || leaf[e.dst] < 0) return;
    ledgeOf[ei] = ledges.length;
    ledges.push(
      ledge(
        leaf[e.src],
        leaf[e.dst],
        e.minlen,
        vertical2 ? e.labelW : e.labelH,
        vertical2 ? e.labelH : e.labelW
      )
    );
  });
  return { ledges, ledgeOf };
}
function flatKeys(c, leaf, lnodes) {
  const { nodes, key } = c;
  const n = nodes.length;
  const sum = new Float64Array(n);
  const count = new Int32Array(n);
  const last = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    if (leaf[i] < 0) continue;
    key[i] = lnodes[leaf[i]].x;
    for (let p = nodes[i].parent; p >= 0; p = nodes[p].parent) {
      sum[p] += key[i];
      count[p]++;
      last[p] = Math.max(last[p], lnodes[leaf[i]].rank);
    }
  }
  for (let i = 0; i < n; i++) if (count[i] > 0) key[i] = sum[i] / count[i];
  return last;
}
var NEXT_RANK_WEIGHT = 1e-6;
function farHintOf(c, ledges, ledgeOf, last) {
  const { edges, key } = c;
  return (level, port) => {
    const le = ledgeOf[port.e];
    if (le < 0 || level.id < 0 || !port.out || port.side !== opposite(startSide(level.dir)))
      return NaN;
    const points = ledges[le].points;
    let inside = key[edges[port.e].src];
    let outside = 0;
    for (let k = 0; k < points.length; k += 2) {
      if (points[k] === last[level.id]) inside = points[k + 1];
      if (points[k] === last[level.id] + 1) outside = points[k + 1];
    }
    return inside + outside * NEXT_RANK_WEIGHT;
  };
}
function orderByFlatLayout(c) {
  if (c.flat) flatLayout(c);
}
function layOutLevel(c, level, lnodes, ledges) {
  const { opt, laid } = c;
  if (!c.ordered) return { lnodes, ledges, size: layered2(lnodes, ledges, opt) };
  const given = layoutInputs(lnodes, ledges);
  let past = laid.get(level.id);
  if (!past) laid.set(level.id, past = []);
  for (const p of past) {
    let same = p.given.length === given.length;
    for (let i = 0; same && i < given.length; i++) same = Object.is(p.given[i], given[i]);
    if (same) return p;
  }
  const done = { given, lnodes, ledges, size: layered2(lnodes, ledges, opt) };
  past.push(done);
  return done;
}

// core/src/layout/layered/crossings.ts
var IN_LINE2 = 0.5;
var CURVE_PIECES = 3;
var CORNER_PIECES = 2;
var STEP_PIECES = Math.max(3, CURVE_PIECES, CORNER_PIECES + 1);
var HANDLE = 0.62;
var MAX_INSERT = 128;
var Style2 = { Curved: 0, Stepped: 1, Linear: 2 };
function styleOf(opt) {
  if (opt.tracks) return Style2.Stepped;
  return opt.straight ? Style2.Linear : Style2.Curved;
}
function routeCrossings(nodes, edges, style = Style2.Curved, fan = pxProfile.engine.fan) {
  return scratch(() => crossingsOf(nodes, edges, style, fan));
}
function segsFor(edges) {
  let size = 0;
  for (const e of edges)
    if (e.src !== e.dst && e.route.length > 3) size += (e.route.length / 3 - 1) * STEP_PIECES;
  return {
    ax: f64(size),
    ay: f64(size),
    bx: f64(size),
    by: f64(size),
    low: f64(size),
    high: f64(size),
    owner: i32(size),
    ends: u8(size),
    count: 0,
    top: Infinity,
    bottom: -Infinity,
    fromX: NaN,
    fromY: NaN,
    toX: NaN,
    toY: NaN,
    edge: 0,
    atX: 0,
    atY: 0
  };
}
function addSeg(s, part2, x0, y0, x1, y1) {
  const p = s.count - 1;
  const on2 = x0 === s.toX && y0 === s.toY && (y1 === y0 && s.fromY === y0 || x1 === x0 && s.fromX === x0);
  let startX = x0;
  let startY = y0;
  if (on2 && s.owner[p] === s.edge && s.ends[p] === part2 && (x0 - s.fromX) * (x1 - x0) + (y0 - s.fromY) * (y1 - y0) > 0) {
    s.count--;
    startX = s.fromX;
    startY = s.fromY;
  }
  const c = s.count;
  s.fromX = startX;
  s.fromY = startY;
  s.toX = x1;
  s.toY = y1;
  s.ends[c] = part2;
  s.ax[c] = Math.min(startX, x1);
  s.bx[c] = Math.max(startX, x1);
  s.ay[c] = startX <= x1 ? startY : y1;
  s.by[c] = startX <= x1 ? y1 : startY;
  s.low[c] = Math.min(startY, y1);
  s.high[c] = Math.max(startY, y1);
  if (s.low[c] < s.top) s.top = s.low[c];
  if (s.high[c] > s.bottom) s.bottom = s.high[c];
  s.owner[c] = s.edge;
  s.count = c + 1;
}
function aligned(r, k) {
  return Math.abs(r[k] - r[k - 3]) < 0.01 || Math.abs(r[k + 1] - r[k - 2]) < 0.01;
}
function legLength(r, k) {
  return Math.abs(r[k] - r[k - 3]) + Math.abs(r[k + 1] - r[k - 2]);
}
function turns(r, k, style) {
  return style === Style2.Curved && k > 0 && k < r.length - 3 && aligned(r, k) && aligned(r, k + 3) && legLength(r, k) >= 0.01 && legLength(r, k + 3) >= 0.01 && Math.abs(r[k] - r[k - 3]) < 0.01 !== Math.abs(r[k + 3] - r[k]) < 0.01;
}
function cornerPieces(s, r, k, part2, style) {
  const x0 = s.atX;
  const y0 = s.atY;
  const x1 = r[k];
  const y1 = r[k + 1];
  const before2 = turns(r, k - 3, style) ? legLength(r, k) / 2 : legLength(r, k);
  const after = turns(r, k + 3, style) ? legLength(r, k + 3) / 2 : legLength(r, k + 3);
  const ux = (x1 - r[k - 3]) / legLength(r, k);
  const uy = (y1 - r[k - 2]) / legLength(r, k);
  const vx = (r[k + 3] - x1) / legLength(r, k + 3);
  const vy = (r[k + 4] - y1) / legLength(r, k + 3);
  const sx = x1 - ux * before2;
  const sy = y1 - uy * before2;
  addSeg(s, part2, x0, y0, sx, sy);
  const c1x = x1 - ux * before2 * (1 - HANDLE);
  const c1y = y1 - uy * before2 * (1 - HANDLE);
  const c2x = x1 + vx * after * (1 - HANDLE);
  const c2y = y1 + vy * after * (1 - HANDLE);
  const endX = x1 + vx * after;
  const endY = y1 + vy * after;
  const turn = part2 | (k + 3 === r.length - 3 ? 2 : 0);
  let px2 = sx;
  let py = sy;
  for (let i = 1; i <= CORNER_PIECES; i++) {
    const t = i / CORNER_PIECES;
    const u = 1 - t;
    const x = u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * endX;
    const y = u * u * u * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * endY;
    addSeg(s, turn, px2, py, x, y);
    px2 = x;
    py = y;
  }
  s.atX = endX;
  s.atY = endY;
}
function curvePieces(s, part2, r, k, x0, y0) {
  const x1 = r[k];
  const y1 = r[k + 1];
  const down = r[k + 2] === 0;
  const c = down ? ease(x1 - x0, y1 - y0) : ease(y1 - y0, x1 - x0);
  let px2 = x0;
  let py = y0;
  for (let i = 1; i <= CURVE_PIECES; i++) {
    const t = i / CURVE_PIECES;
    const u = 1 - t;
    const across2 = t * t * (3 - 2 * t);
    const along = 3 * c * t * u * u + 3 * (1 - c) * t * t * u + t * t * t;
    const x = x0 + (x1 - x0) * (down ? across2 : along);
    const y = y0 + (y1 - y0) * (down ? along : across2);
    addSeg(s, part2, px2, py, x, y);
    px2 = x;
    py = y;
  }
}
function cutLeg(s, r, k, style) {
  const part2 = (k === 3 ? 1 : 0) | (k === r.length - 3 ? 2 : 0);
  const x0 = s.atX;
  const y0 = s.atY;
  const x1 = r[k];
  const y1 = r[k + 1];
  if ((aligned(r, k) || style === Style2.Linear) && turns(r, k, style)) {
    cornerPieces(s, r, k, part2, style);
    return;
  }
  s.atX = x1;
  s.atY = y1;
  if (aligned(r, k) || style === Style2.Linear) {
    addSeg(s, part2, x0, y0, x1, y1);
    return;
  }
  const down = r[k + 2] === 0;
  if (style === Style2.Stepped) {
    const mx = down ? x0 : (x0 + x1) / 2;
    const my = down ? (y0 + y1) / 2 : y0;
    addSeg(s, part2, x0, y0, mx, my);
    addSeg(s, part2, mx, my, down ? x1 : mx, down ? my : y1);
    addSeg(s, part2, down ? x1 : mx, down ? my : y1, x1, y1);
    return;
  }
  curvePieces(s, part2, r, k, x0, y0);
}
function bandsOf(s) {
  const { count, top: top2, bottom, low, high } = s;
  const bands = bottom > top2 ? Math.round(Math.sqrt(count)) : 1;
  const scale2 = bottom > top2 ? bands / (bottom - top2) : 0;
  const bandOf = (y) => Math.min(bands - 1, Math.floor((y - top2) * scale2));
  const first = i32(count);
  const bandStart = i32(bands + 1);
  for (let p = 0; p < count; p++) {
    first[p] = bandOf(low[p]);
    for (let b = first[p], last = bandOf(high[p]); b <= last; b++) bandStart[b + 1]++;
  }
  for (let b = 0; b < bands; b++) bandStart[b + 1] += bandStart[b];
  const fill = copy2(bandStart, bands);
  const inBand = i32(bandStart[bands]);
  for (let p = 0; p < count; p++)
    for (let b = first[p], last = bandOf(high[p]); b <= last; b++) inBand[fill[b]++] = p;
  return { count: bands, first, bandStart, inBand };
}
function inLine(r, a, b, c) {
  return Math.abs(r[a] - r[b]) < IN_LINE2 && Math.abs(r[a] - r[c]) < IN_LINE2 || Math.abs(r[a + 1] - r[b + 1]) < IN_LINE2 && Math.abs(r[a + 1] - r[c + 1]) < IN_LINE2;
}
function endRuns(edges) {
  const runs = f64(edges.length * 8);
  for (let ei = 0; ei < edges.length; ei++) {
    const r = edges[ei].route;
    if (r.length < 6) continue;
    let k = 3;
    while (k + 3 < r.length && inLine(r, 0, k, k + 3)) k += 3;
    const last = r.length - 3;
    let j = last - 3;
    while (j >= 3 && inLine(r, last, j, j - 3)) j -= 3;
    runs.set([r[0], r[1], r[k], r[k + 1], r[j], r[j + 1], r[last], r[last + 1]], ei * 8);
  }
  return runs;
}
function onRun(runs, ei, end, x, y) {
  const o = ei * 8 + (end === 1 ? 0 : 4);
  const x0 = runs[o];
  const y0 = runs[o + 1];
  const dx = runs[o + 2] - x0;
  const dy = runs[o + 3] - y0;
  const length = dx * dx + dy * dy;
  const t = length > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / length)) : 0;
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) < IN_LINE2;
}
function sortBand(s, inBand, from, to) {
  const ax = s.ax;
  if (to - from > MAX_INSERT) {
    inBand.subarray(from, to).sort((p, q) => ax[p] - ax[q] || p - q);
    return;
  }
  for (let i = from + 1; i < to; i++) {
    const p = inBand[i];
    let j = i;
    for (; j > from && ax[inBand[j - 1]] > ax[p]; j--) inBand[j] = inBand[j - 1];
    inBand[j] = p;
  }
}
function crossAt(s, p, q) {
  const { ax, ay, bx, by } = s;
  const dx = bx[p] - ax[p];
  const dy = by[p] - ay[p];
  const d1 = dx * (ay[q] - ay[p]) - dy * (ax[q] - ax[p]);
  const d2 = dx * (by[q] - ay[p]) - dy * (bx[q] - ax[p]);
  if (d1 > 0 === d2 > 0) return NaN;
  const ex = bx[q] - ax[q];
  const ey = by[q] - ay[q];
  const d3 = ex * (ay[p] - ay[q]) - ey * (ax[p] - ax[q]);
  const d4 = ex * (by[p] - ay[q]) - ey * (bx[p] - ax[q]);
  if (d3 > 0 === d4 > 0) return NaN;
  return d3 / (d3 - d4);
}
function fannedAt(c, p, q, x, y) {
  const { s, runs, nodes, edges, fan } = c;
  const ep = edges[s.owner[p]];
  const eq = edges[s.owner[q]];
  const fanned = (v, pe, qe) => (s.ends[p] & pe) !== 0 && (s.ends[q] & qe) !== 0 || Math.abs(x - nodes[v].x) < nodes[v].w / 2 + fan && Math.abs(y - nodes[v].y) < nodes[v].h / 2 + fan || onRun(runs, s.owner[p], pe, x, y) && onRun(runs, s.owner[q], qe, x, y);
  if (ep.src === eq.src && fanned(ep.src, 1, 1)) return true;
  if (ep.src === eq.dst && fanned(ep.src, 1, 2)) return true;
  if (ep.dst === eq.src && fanned(ep.dst, 2, 1)) return true;
  return ep.dst === eq.dst && fanned(ep.dst, 2, 2);
}
function countBand(c, band) {
  const { s, bands } = c;
  const { first, bandStart, inBand } = bands;
  const bandEnd = bandStart[band + 1];
  sortBand(s, inBand, bandStart[band], bandEnd);
  let total = 0;
  for (let i = bandStart[band]; i < bandEnd; i++) {
    const p = inBand[i];
    const here = first[p] === band;
    for (let t = i + 1; t < bandEnd; t++) {
      const q = inBand[t];
      if (s.ax[q] > s.bx[p]) break;
      if (s.high[q] < s.low[p] || s.low[q] > s.high[p] || s.owner[p] === s.owner[q] || !here && first[q] !== band)
        continue;
      const at = crossAt(s, p, q);
      if (Number.isNaN(at)) continue;
      const x = s.ax[p] + at * (s.bx[p] - s.ax[p]);
      const y = s.ay[p] + at * (s.by[p] - s.ay[p]);
      if (!fannedAt(c, p, q, x, y)) total++;
    }
  }
  return total;
}
function crossingsOf(nodes, edges, style, fan) {
  const s = segsFor(edges);
  for (let ei = 0; ei < edges.length; ei++) {
    const e = edges[ei];
    if (e.src === e.dst) continue;
    const r = e.route;
    s.edge = ei;
    s.atX = r[0];
    s.atY = r[1];
    for (let k = 3; k < r.length; k += 3) cutLeg(s, r, k, style);
  }
  const bands = bandsOf(s);
  const c = { s, bands, runs: endRuns(edges), nodes, edges, fan };
  let total = 0;
  for (let band = 0; band < bands.count; band++) total += countBand(c, band);
  return total;
}

// core/src/layout/layered/compound-place.ts
var isVertical2 = (level) => level.dir === "TB" || level.dir === "BT";
function innerPort(c, port) {
  return c.levelOf.get(port.inner).portOf.get(port.e * 2 + (port.out ? 0 : 1));
}
function rankParents(c) {
  const { nodes, edges, levelOf, order } = c;
  for (const level of order) {
    for (const port of level.ports) {
      if (nodes[port.inner].isGroup && endpointBelow(port.inner, edges[port.e], port.out)) {
        innerPort(c, port).side = port.side;
      }
    }
    if (level.edges.length === 0) continue;
    let needed = false;
    for (const le of level.edges) {
      const e = edges[le.e];
      if (nodes[le.a].isGroup && e.src !== le.a || nodes[le.b].isGroup && e.dst !== le.b)
        needed = true;
    }
    if (!needed) continue;
    const { lnodes, ledges } = buildLayer(c, level, false);
    orient(lnodes, ledges);
    const start = startSide(level.dir);
    level.edges.forEach((le, i) => {
      const e = edges[le.e];
      const aAbove = !ledges[i].reversed;
      if (nodes[le.a].isGroup && e.src !== le.a) {
        levelOf.get(le.a).portOf.get(le.e * 2).side = aAbove ? opposite(start) : start;
      }
      if (nodes[le.b].isGroup && e.dst !== le.b) {
        levelOf.get(le.b).portOf.get(le.e * 2 + 1).side = aAbove ? start : opposite(start);
      }
    });
  }
}
var across = (f, ly) => f.flip ? f.size.height - ly : ly;
var tx = (f, lx, ly) => f.offX + (f.vertical ? lx : across(f, ly));
var ty = (f, lx, ly) => f.offY + (f.vertical ? across(f, ly) : lx);
function convert(f, points) {
  const axis = f.vertical ? 0 : 1;
  const out = [];
  for (let i = 0; i < points.length; i += 2)
    out.push(tx(f, points[i], points[i + 1]), ty(f, points[i], points[i + 1]), axis);
  return out;
}
function ownBand(c, f) {
  const { nodes, edges, hooks, levelOf } = c;
  const { level, group, lnodes, vertical: vertical2 } = f;
  const own2 = group ? c.ownByGroup.get(level.id) : void 0;
  if (!group || !own2) return 0;
  const labelled = own2.filter((o) => edges[o.ei].labelW > 0).map((o) => edges[o.ei]);
  if (labelled.length === 0) return 0;
  const boxX = (ln) => vertical2 ? ln.x : across(f, ln.y);
  const band = { nodes, edges, level, lnodes, boxX, hooks };
  const bandH = ownBandHeight(labelled, bandTop(c, group), c.ownGapY, f.padTop);
  let widest = 0;
  for (const e of labelled) widest = Math.max(widest, e.labelW);
  const crossing2 = topBorderCrossings(band, f.dummies, levelOf);
  const lines = rightmostOwnLine(band, own2);
  const right = clearOf(lines + c.ownGapX, widest, crossing2, c.ownGapX) + widest;
  f.boxW = hooks ? hooks.widen(f.boxW, f.contentW, right) : Math.max(f.boxW, 2 * (right + group.padX) - f.contentW);
  return bandH;
}
function fitLevel(c, level) {
  const { nodes, opt, hooks } = c;
  const group = level.id >= 0 ? nodes[level.id] : void 0;
  const vertical2 = isVertical2(level);
  const built2 = buildLayer(c, level, true);
  const { lnodes, ledges, size } = layOutLevel(c, level, built2.lnodes, built2.ledges);
  const contentW = vertical2 ? size.width : size.height;
  const contentH = vertical2 ? size.height : size.width;
  const padTop = group ? group.padTop : 0;
  let boxW = Math.max(contentW + 2 * (group ? group.padX : 0), group ? group.minW : 0);
  if (hooks && level.items.length > 0) boxW = hooks.centred(boxW, contentW);
  const f = {
    level,
    group,
    vertical: vertical2,
    flip: level.dir === "BT" || level.dir === "RL",
    lnodes,
    ledges,
    dummies: built2.dummies,
    size,
    contentW,
    contentH,
    padTop,
    boxW,
    boxH: 0,
    offX: 0,
    offY: 0
  };
  const bandH = ownBand(c, f) + opt.portSep * +level.ports.some((p) => p.below);
  f.boxH = contentH + padTop + bandH + (group ? group.padBottom : 0);
  f.offX = hooks ? hooks.floor((f.boxW - contentW) / 2) : (f.boxW - contentW) / 2;
  f.offY = padTop + bandH;
  return f;
}
function dummyPortRoute(c, f, port, points) {
  const route = convert(f, points);
  const at = port.out ? route.length - 3 : 0;
  let bx = route[at];
  let by = route[at + 1];
  if (port.side === Side.Top) {
    const blocked = port.below && f.group && underTopTitle(f.group, f.boxW, bx - f.boxW / 2, c.M.endLabelAcross);
    by = blocked ? f.padTop : 0;
  } else if (port.side === Side.Bottom) by = f.boxH;
  else if (port.side === Side.Left) bx = 0;
  else bx = f.boxW;
  if (port.out) route.push(bx, by, f.vertical ? 0 : 1);
  else route.unshift(bx, by, f.vertical ? 0 : 1);
  port.px = bx;
  port.py = by;
  port.route = route;
}
function sideEnd(item, side) {
  if (side === Side.Top) return [item.x, item.y - item.h / 2];
  if (side === Side.Bottom) return [item.x, item.y + item.h / 2];
  if (side === Side.Left) return [item.x - item.w / 2, item.y];
  return [item.x + item.w / 2, item.y];
}
function belowEnd(c, port, item) {
  const inner = innerPort(c, port);
  return [item.x + (inner.px - item.w / 2), item.y + (inner.py - item.h / 2)];
}
function cellMiddle(hooks, side, [ix, iy]) {
  if (side === Side.Top || side === Side.Bottom) return [hooks.mid(ix), iy];
  return [ix, hooks.mid(iy)];
}
function borderPoint(f, side, [ix, iy]) {
  if (side === Side.Top) return [ix, 0];
  if (side === Side.Bottom) return [ix, f.boxH];
  if (side === Side.Left) return [0, iy];
  return [f.boxW, iy];
}
function setStraightRoute(f, port, item) {
  const [ix, iy] = item;
  const [bx, by] = borderPoint(f, port.side, item);
  const a = port.side === Side.Top || port.side === Side.Bottom ? 0 : 1;
  port.px = bx;
  port.py = by;
  port.route = port.out ? [ix, iy, a, bx, by, a] : [bx, by, a, ix, iy, a];
}
function straightStart(c, port, item) {
  if (item.isGroup && endpointBelow(port.inner, c.edges[port.e], port.out))
    return belowEnd(c, port, item);
  const end = sideEnd(item, port.side);
  return c.hooks ? cellMiddle(c.hooks, port.side, end) : end;
}
function straightPortRoute(c, f, port) {
  setStraightRoute(f, port, straightStart(c, port, c.nodes[port.inner]));
}
function placeInBox(c, f) {
  const { nodes, edges } = c;
  const { level, lnodes, ledges } = f;
  level.items.forEach((item, i) => {
    nodes[item].x = tx(f, lnodes[i].x, lnodes[i].y);
    nodes[item].y = ty(f, lnodes[i].x, lnodes[i].y);
  });
  level.fit = f;
  level.edges.forEach((le, i) => {
    const edge = ledges[i];
    const e = edges[le.e];
    if (e.labelW > 0) {
      e.labelX = tx(f, edge.labelX, edge.labelY);
      e.labelY = ty(f, edge.labelX, edge.labelY);
    }
  });
  let k = level.edges.length;
  level.ports.forEach((port, i) => {
    if (f.dummies[i] >= 0) dummyPortRoute(c, f, port, ledges[k++].points);
    else straightPortRoute(c, f, port);
  });
}
function fitLevels(c) {
  for (let q = c.order.length - 1; q >= 0; q--) {
    const f = fitLevel(c, c.order[q]);
    placeInBox(c, f);
    if (f.group) {
      f.group.w = f.boxW;
      f.group.h = f.boxH;
    } else {
      c.total = { width: f.boxW, height: f.boxH };
    }
  }
}
function offsetLevels(c) {
  const { nodes, levelOf } = c;
  for (const level of c.order) {
    const ox = level.x;
    const oy = level.y;
    for (const item of level.items) {
      const node = nodes[item];
      node.x += ox;
      node.y += oy;
      if (node.isGroup) {
        const child = levelOf.get(item);
        child.x = node.x - node.w / 2;
        child.y = node.y - node.h / 2;
      }
    }
  }
}
function levelsAbove(c, level, item) {
  const { nodes, levelOf } = c;
  const up = [];
  for (let at = item; at !== level.id && nodes[at].parent !== level.id; at = nodes[at].parent) {
    up.push(levelOf.get(nodes[at].parent));
  }
  return up;
}
function routeInPlane(c, level, ei, points) {
  const e = c.edges[ei];
  const route = [];
  for (const lv of levelsAbove(c, level, e.src))
    appendRoute(route, lv.portOf.get(ei * 2).route, lv.x, lv.y);
  if (points) {
    const f = level.fit;
    const axis = f.vertical ? 0 : 1;
    for (let i = 0; i < points.length; i += 2) {
      const lx = points[i];
      const ly = points[i + 1];
      appendPoint(route, tx(f, lx, ly) + level.x, ty(f, lx, ly) + level.y, axis);
    }
  } else
    appendRoute(route, level.portOf.get(ei * 2 + +(e.src === level.id)).route, level.x, level.y);
  const inward = levelsAbove(c, level, e.dst);
  for (let i = inward.length - 1; i >= 0; i--)
    appendRoute(route, inward[i].portOf.get(ei * 2 + 1).route, inward[i].x, inward[i].y);
  e.route = route;
  if (e.labelW > 0) {
    e.labelX += level.x;
    e.labelY += level.y;
  }
}
function place(c) {
  rankParents(c);
  fitLevels(c);
  offsetLevels(c);
  for (const level of c.order) {
    const { ledges } = level.fit;
    level.edges.forEach((le, i) => routeInPlane(c, level, le.e, ledges[i].points));
    for (const le of level.own) routeInPlane(c, level, le.e);
  }
}
function hintOf(c, level, port) {
  const box = c.nodes[level.id];
  const vertical2 = isVertical2(level);
  const route = c.edges[port.e].route;
  const bx = level.x + port.px;
  const by = level.y + port.py;
  let at = -1;
  for (let k = 0; k < route.length && (at < 0 || port.out); k += 3)
    if (Math.abs(route[k] - bx) < 0.01 && Math.abs(route[k + 1] - by) < 0.01) at = k;
  if (at < 0) return NaN;
  const a = vertical2 ? 0 : 1;
  const step = port.out ? 3 : -3;
  let next = at + step;
  while (next >= 0 && next < route.length && Math.abs(route[next + a] - route[at + a]) < IN_LINE2)
    next += step;
  if (next < 0 || next >= route.length) return NaN;
  return route[next + a] - (vertical2 ? box.x - box.w / 2 : box.y - box.h / 2);
}
function hintLevel(c, level) {
  const vertical2 = isVertical2(level);
  const end = opposite(startSide(level.dir));
  const seen = [];
  for (const port of level.ports) {
    if (port.side !== end) continue;
    const hint2 = hintOf(c, level, port);
    if (Number.isNaN(hint2)) continue;
    port.hint = hint2;
    seen.push([vertical2 ? port.px : port.py, hint2]);
  }
  seen.sort((p, q) => p[0] - q[0]);
  let unordered = false;
  for (let i = 1; i < seen.length; i++) if (seen[i - 1][1] > seen[i][1]) unordered = true;
  return unordered;
}
function hintPorts(c) {
  let again = false;
  for (const level of c.order) {
    if (level.id < 0) continue;
    if (hintLevel(c, level)) again = true;
  }
  return again;
}

// core/src/layout/layered/compound.ts
var MAX_ORDERED_PORTS = 400;
var MAX_ORDERED_EDGES = 500;
var FLAT_SLACK = 1.5;
var FLAT_SPARE = 4;
function inheritCrossedDirections(nodes, ends) {
  const ancestors = (i) => {
    const set2 = /* @__PURE__ */ new Set();
    for (let p = nodes[i].parent; p >= 0 && !set2.has(p); p = nodes[p].parent) set2.add(p);
    return set2;
  };
  for (const [src, dst] of ends) {
    if (src < 0 || dst < 0 || src === dst) continue;
    if (nodes[src].parent === nodes[dst].parent) continue;
    const a = ancestors(src);
    const b = ancestors(dst);
    for (const g of a) if (!b.has(g)) nodes[g].dir = void 0;
    for (const g of b) if (!a.has(g)) nodes[g].dir = void 0;
  }
}
function cnode(w, h, parent = -1) {
  return {
    w,
    h,
    parent,
    isGroup: false,
    dir: void 0,
    padX: 0,
    padTop: 0,
    padBottom: 0,
    minW: 0,
    titleLow: false,
    titleSide: 0,
    seq: 0,
    span: 0,
    loopW: 0,
    loopH: 0,
    biasX: 0,
    biasY: 0,
    x: 0,
    y: 0
  };
}
function isOrdered(c) {
  return c.ports > 1 && c.ports <= MAX_ORDERED_PORTS && c.edges.length <= MAX_ORDERED_EDGES;
}
function chooseOrder(c, style) {
  const { nodes, edges, M } = c;
  c.keyed = c.flat;
  place(c);
  if (!c.flat) return -1;
  let crossings2 = routeCrossings(nodes, edges, style, M.fan);
  if (crossings2 > c.flatCrossings * FLAT_SLACK + FLAT_SPARE) {
    const first = snapshot2(nodes, edges, c.order, c.total);
    c.keyed = false;
    place(c);
    const own2 = routeCrossings(nodes, edges, style, M.fan);
    if (own2 >= crossings2) {
      c.keyed = true;
      c.total = restore(first, nodes, edges, c.order);
    } else crossings2 = own2;
  }
  return crossings2;
}
function refinePortOrder(c, style, crossings2) {
  const { nodes, edges, M } = c;
  if (!hintPorts(c)) return;
  const before2 = crossings2 >= 0 ? crossings2 : routeCrossings(nodes, edges, style, M.fan);
  const first = before2 > 0 ? snapshot2(nodes, edges, c.order, c.total) : void 0;
  if (!first) return;
  place(c);
  if (routeCrossings(nodes, edges, style, M.fan) >= before2)
    c.total = restore(first, nodes, edges, c.order);
}
function placeLoopLabels(c) {
  for (const ei of c.loops) {
    const e = c.edges[ei];
    const node = c.nodes[e.src];
    e.labelX = node.x + node.w / 2 + c.M.loopLabel + e.labelW / 2;
    e.labelY = node.y;
  }
}
function compoundLayout(nodes, edges, rootDir, opt) {
  const { levelOf, order, depth: depth2 } = levelsOf(nodes, rootDir);
  const c = {
    nodes,
    edges,
    rootDir,
    opt,
    M: opt.metrics ?? pxProfile.engine,
    hooks: opt.grid,
    levelOf,
    order,
    depth: depth2,
    ports: 0,
    loops: [],
    stray: [],
    ownEdges: [],
    ownByGroup: /* @__PURE__ */ new Map(),
    ownGapX: 0,
    ownGapY: 0,
    local: new Int32Array(nodes.length),
    ordered: false,
    key: new Float64Array(nodes.length).fill(NaN),
    keyed: false,
    flat: false,
    flatCrossings: 0,
    farHint: void 0,
    laid: /* @__PURE__ */ new Map(),
    total: { width: 0, height: 0 }
  };
  c.ports = budgetPorts(c);
  assignEdges(c);
  setUpOwnEdges(c);
  c.ordered = isOrdered(c);
  c.flat = order.length > 1 && c.ordered && order.every((level) => level.dir === rootDir);
  orderByFlatLayout(c);
  const style = styleOf(opt);
  const crossings2 = chooseOrder(c, style);
  if (c.keyed === c.flat && c.ordered) refinePortOrder(c, style, crossings2);
  placeOwnEdges(c);
  placeOwnLabels(c);
  placeLoopLabels(c);
  return c.total;
}

// core/src/layout/layered/end-markers.ts
var OUTWARD = {
  top: { axis: "y", sign: -1 },
  bottom: { axis: "y", sign: 1 },
  left: { axis: "x", sign: -1 },
  right: { axis: "x", sign: 1 }
};
function markerRect(points, out, marker, straight) {
  const a = points[0];
  const b = points[1] ?? a;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const side = { x: out.axis === "x" ? out.sign : 0, y: out.axis === "y" ? out.sign : 0 };
  const along = straight && len > 0;
  const dx = along ? (b.x - a.x) / len : side.x;
  const dy = along ? (b.y - a.y) / len : side.y;
  const h = marker.width / 2;
  const r = marker.length;
  const xs = [a.x - dy * h, a.x + dy * h, a.x + dx * r - dy * h, a.x + dx * r + dy * h];
  const ys = [a.y + dx * h, a.y - dx * h, a.y + dy * r + dx * h, a.y + dy * r - dx * h];
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
function rectOf(c, s) {
  return {
    x0: c.x - s.width / 2,
    y0: c.y - s.height / 2,
    x1: c.x + s.width / 2,
    y1: c.y + s.height / 2
  };
}
function hits(a, b) {
  const e = 1e-6;
  return a.x0 < b.x1 - e && b.x0 < a.x1 - e && a.y0 < b.y1 - e && b.y0 < a.y1 - e;
}

// core/src/layout/layered/grid-layout.ts
var dropNoise = (v) => Math.round(v * 1e6) / 1e6;
var floorTo = (v, grid) => grid * Math.floor(dropNoise(v / grid));
var ceilTo = (v, grid) => grid * Math.ceil(dropNoise(v / grid));
var edgeOn = (v, grid) => grid * Math.round(dropNoise(v / grid));
var midCell = (v, grid) => grid * (Math.round(dropNoise(v / grid - 0.5)) + 0.5);
function onGrid(grid, g, nodes, xs, EFH, ETH) {
  const { n, real, W, KIND, EFD, ETD, succStart, succE, predStart, predE, M } = g;
  const was = f64(n);
  was.set(xs);
  const labelAt = f64(n);
  for (let i = 0; i < n; i++) {
    if (KIND[i] === Kind.Label) {
      xs[i] = midCell(was[i], grid);
      labelAt[i] = edgeOn(xs[i] - W[i] / 2, grid) + W[i] / 2;
    } else if (W[i] > 0) xs[i] = edgeOn(was[i] - W[i] / 2, grid) + W[i] / 2;
    else xs[i] = midCell(was[i], grid);
  }
  const pitch = Math.max(grid, edgeOn(M.portPitch, grid));
  for (let v = 0; v < real; v++) {
    if (W[v] <= 0 || nodes[v].kind !== Kind.Node) continue;
    const half = Math.min(W[v] / 2, nodes[v].span / 2 + M.corner);
    const lo = xs[v] - half + 1.5 * grid;
    const hi = Math.max(lo, xs[v] + half - 1.5 * grid);
    for (let side = 0; side < 2; side++) {
      const start = side === 0 ? predStart : succStart;
      const list = side === 0 ? predE : succE;
      const dx = side === 0 ? ETD : EFD;
      const held = side === 0 ? ETH : EFH;
      const ends = [];
      for (let k = start[v]; k < start[v + 1]; k++) ends.push(list[k]);
      if (ends.length === 0) continue;
      const want = (e) => midCell(was[v] + dx[e], grid);
      ends.sort((a, b) => want(a) - want(b) || dx[a] - dx[b] || a - b);
      const fixed = ends.map((e) => held[e] === 1);
      const at = ends.map(
        (e, i) => fixed[i] ? xs[v] + dx[e] : Math.min(Math.max(want(e), lo), hi)
      );
      spreadOnGrid(at, fixed, lo, hi, pitch, grid);
      ends.forEach((e, i) => dx[e] = at[i] - xs[v]);
    }
  }
  return labelAt;
}
function spreadOnGrid(at, fixed, lo, hi, pitch, grid) {
  const fits = (step) => {
    const fit2 = [...at];
    for (let i = 1; i < fit2.length; i++)
      if (!fixed[i] && fit2[i] < fit2[i - 1] + step) fit2[i] = fit2[i - 1] + step;
    let ok = true;
    for (let i = fit2.length - 1; i >= 0; i--) {
      if (fixed[i]) continue;
      const cap = i + 1 < fit2.length ? Math.min(hi, fit2[i + 1] - step) : hi;
      fit2[i] = Math.min(fit2[i], cap);
      if (fit2[i] < lo || i > 0 && fit2[i] < fit2[i - 1] + step) ok = false;
    }
    return { fit: fit2, ok };
  };
  const wide = pitch > grid ? fits(pitch) : void 0;
  const { fit } = wide?.ok ? wide : fits(grid);
  for (let i = 0; i < at.length; i++) if (!fixed[i]) at[i] = Math.max(lo, Math.min(hi, fit[i]));
}
function freeTop(b, edges, grid, pitch) {
  const top2 = b.y - b.h / 2;
  const lo = b.x - b.w / 2 + 1.5 * grid;
  const hi = b.x + b.w / 2 - 1.5 * grid;
  const used = [];
  for (const e of edges) {
    const r = e.route;
    for (const k of r.length >= 6 ? [0, r.length - 3] : [])
      if (Math.abs(r[k + 1] - top2) < 1e-6 && r[k] >= lo && r[k] <= hi) used.push(r[k]);
  }
  const mid = midCell(b.x, grid);
  const cells = [];
  for (let x = lo; x <= hi + 1e-6; x += grid) cells.push(x);
  cells.sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid) || p - q);
  for (const gap of [Math.max(pitch, grid), grid])
    for (const x of cells) if (used.every((u) => Math.abs(u - x) >= gap - 1e-6)) return x;
  return mid;
}
function trackRows(grid, bandTop2, bandBottom, below, ideal) {
  const rows2 = /* @__PURE__ */ new Map();
  return (r, count, onTrack) => {
    const key = r * 65536 + count;
    let list = rows2.get(key);
    if (!list) {
      list = [];
      const lo = bandBottom[r] + 1.5 * grid;
      const hi = bandTop2[below[r]] - 1.5 * grid;
      for (let t = 0; t < count; t++) {
        const at = Math.min(Math.max(midCell(ideal(r, count, t), grid), lo), hi);
        list.push(t > 0 && at < list[t - 1] + grid ? list[t - 1] + grid : at);
      }
      for (let t = count - 1; t >= 0; t--) if (list[t] > hi) list[t] = hi - (count - 1 - t) * grid;
      rows2.set(key, list);
    }
    return list[onTrack];
  };
}
function widenOnGrid(grid, boxW, contentW, right) {
  let w = boxW;
  while (floorTo((w - contentW) / 2, grid) + right > w - grid + 1e-9) w += 2 * grid;
  return w;
}

// core/src/layout/layered/grid-model.ts
function sideRoom(k, pitch, grid) {
  return (k - 1) * pitch + 3 * grid;
}
function growOnGrid(grid, graph, first, rerun) {
  let model = first;
  const M = graph.metrics ?? pxProfile.engine;
  const pitch = Math.max(grid, edgeOn(M.portPitch, grid));
  let current = graph;
  for (let pass = 0; pass < 3; pass++) {
    const crowded = placeTitles(current, model, grid);
    const count = /* @__PURE__ */ new Map();
    const add2 = (id, side) => {
      let c = count.get(id);
      if (!c) count.set(id, c = { top: 0, right: 0, bottom: 0, left: 0 });
      c[side]++;
    };
    for (const e of current.edges) {
      const placed = model.edges.get(e.id);
      add2(e.source, placed.ports.source);
      add2(e.target, placed.ports.target);
    }
    for (const [id, g] of model.groups) {
      for (const [side, n] of Object.entries(crossings(g, model, grid)))
        for (let i = 0; i < n; i++) add2(id, side);
    }
    const need2 = (id, width, height) => {
      const c = count.get(id);
      if (!c) return [width, height];
      const across2 = Math.max(c.top, c.bottom);
      const along = Math.max(c.left, c.right);
      return [
        across2 > 0 ? Math.max(width, sideRoom(across2, pitch, grid)) : width,
        along > 0 ? Math.max(height, sideRoom(along, pitch, grid)) : height
      ];
    };
    const nodes = current.nodes.map((n) => {
      const [width, height] = need2(n.id, n.width, n.height);
      if (width === n.width && height === n.height) return n;
      return { ...n, width, height };
    });
    const groups = current.groups.map((g) => {
      const placed = model.groups.get(g.id);
      const [width, height] = need2(g.id, placed.width, placed.height);
      const dx = Math.max(Math.ceil((width - placed.width) / 2), crowded.get(g.id) ?? 0);
      const dy = height - placed.height;
      if (dx === 0 && dy === 0) return g;
      const { top: top2, right, bottom, left } = g.padding;
      return { ...g, padding: { top: top2, right: right + dx, bottom: bottom + dy, left: left + dx } };
    });
    const grew = nodes.some((n, i) => n !== current.nodes[i]) || groups.some((g, i) => g !== current.groups[i]);
    if (!grew) break;
    current = { ...current, nodes, groups };
    model = rerun(current);
  }
  placeTitles(current, model, grid);
  return { graph: current, model };
}
function placeTitles(graph, model, grid) {
  const crowded = /* @__PURE__ */ new Map();
  for (const g of graph.groups) {
    const width = g.title?.width ?? 0;
    const placed = model.groups.get(g.id);
    if (width <= 0) continue;
    const left = placed.x - placed.width / 2 + grid / 2;
    const right = left + placed.width - grid;
    const row = placed.y - placed.height / 2 + grid / 2;
    const crossed2 = /* @__PURE__ */ new Set();
    for (const e of model.edges.values()) {
      const p = e.points;
      for (let i = 0; i < p.length; i++) {
        const a = p[Math.max(0, i - 1)];
        const b = p[i];
        if (Math.min(a.y, b.y) > row || Math.max(a.y, b.y) < row) continue;
        for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x += grid) crossed2.add(x);
      }
    }
    const ends = topEnds(graph, model, g.id, row - grid);
    const used = /* @__PURE__ */ new Set([...crossed2, ...ends.map((end) => end.x)]);
    const middle = Math.round(placed.title.x - width / 2 + grid / 2);
    const band = (lo, x) => x >= lo - grid && x <= lo + width;
    const clear = (lo, cells) => {
      for (let x = lo - grid; x <= lo + width; x += grid) if (cells.has(x)) return false;
      return true;
    };
    const runs = [];
    for (let lo = left + grid; lo + width - grid <= right - grid; lo += grid) runs.push(lo);
    runs.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle) || a - b);
    let best = runs.find((lo) => clear(lo, used));
    if (best === void 0) {
      for (const lo of runs) {
        if (!clear(lo, crossed2)) continue;
        const moves = stepAside(ends, crossed2, {
          inBand: (x) => band(lo, x),
          min: left + grid,
          max: right - grid,
          grid
        });
        if (!moves) continue;
        for (const [end, x] of moves) moveEnd(model, end, x);
        best = lo;
        break;
      }
    }
    if (best === void 0) {
      if (!clear(middle, used)) {
        const inner = [...crossed2].filter((x) => x > left && x < right);
        if (inner.length === 0) {
          const room = right - left - grid;
          const need2 = width + 2 * grid + ends.length * grid;
          crowded.set(g.id, Math.max(grid, Math.ceil((need2 - room) / 2)));
        } else {
          const first = Math.min(...inner);
          const last = Math.max(...inner);
          const room = Math.max(first - (left + grid), right - grid - last, 0) - grid;
          crowded.set(g.id, Math.max(grid, Math.ceil(width - room)));
        }
      }
      continue;
    }
    placed.title = { ...placed.title, x: best + width / 2 - grid / 2 };
  }
  return crowded;
}
function topEnds(graph, model, id, row) {
  const out = [];
  for (const e of graph.edges) {
    const placed = model.edges.get(e.id);
    const p = placed.points;
    const jog = (a, b) => b !== void 0 && a.x === b.x && Math.abs(b.y - a.y) >= 2;
    const first = p[0];
    const last = p.at(-1);
    if (e.source === id && placed.ports.source === "top" && first.y === row)
      out.push({ edge: e.id, end: "source", x: first.x, jog: jog(first, p[1]) });
    if (e.target === id && placed.ports.target === "top" && last.y === row)
      out.push({ edge: e.id, end: "target", x: last.x, jog: jog(last, p.at(-2)) });
  }
  return out;
}
function stepAside(ends, crossed2, row) {
  const { inBand, min, max, grid } = row;
  const taken = /* @__PURE__ */ new Set([...crossed2, ...ends.filter((e) => !inBand(e.x)).map((e) => e.x)]);
  const moves = [];
  for (const end of ends) {
    if (!inBand(end.x)) continue;
    if (!end.jog) return void 0;
    let to;
    for (let d = grid; to === void 0 && (end.x - d >= min || end.x + d <= max); d += grid) {
      for (const x of [end.x - d, end.x + d])
        if (to === void 0 && x >= min && x <= max && !inBand(x) && !taken.has(x)) to = x;
    }
    if (to === void 0) return void 0;
    taken.add(to);
    moves.push([end, to]);
  }
  return moves;
}
function moveEnd(model, end, x) {
  const placed = model.edges.get(end.edge);
  const p = end.end === "target" ? [...placed.points].reverse() : [...placed.points];
  const a = p[0];
  const b = p[1];
  const y = a.y + Math.sign(b.y - a.y);
  const jog = [
    { ...a, x },
    { x, y, axis: "v" },
    { x: a.x, y, axis: "h" }
  ];
  const points = [...jog, ...p.slice(1)];
  placed.points = end.end === "target" ? points.reverse() : points;
}
function crossings(g, model, grid) {
  const left = g.x - g.width / 2 + grid / 2;
  const top2 = g.y - g.height / 2 + grid / 2;
  const right = left + g.width - grid;
  const bottom = top2 + g.height - grid;
  const out = { top: 0, right: 0, bottom: 0, left: 0 };
  for (const e of model.edges.values()) {
    const p = e.points;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1];
      const b = p[i];
      const across2 = (v, lo, hi) => lo < v && v < hi || hi < v && v < lo;
      if (a.x === b.x && a.x > left && a.x < right) {
        if (across2(top2, a.y, b.y)) out.top++;
        if (across2(bottom, a.y, b.y)) out.bottom++;
      } else if (a.y === b.y && a.y > top2 && a.y < bottom) {
        if (across2(left, a.x, b.x)) out.left++;
        if (across2(right, a.x, b.x)) out.right++;
      }
    }
  }
  return out;
}
function nestedIn(cnodes, inner, outer) {
  const seen = /* @__PURE__ */ new Set();
  for (let p = cnodes[inner].parent; p >= 0 && !seen.has(p); p = cnodes[p].parent) {
    if (p === outer) return true;
    seen.add(p);
  }
  return false;
}
function roomForMembers(grid, cnodes, ends) {
  const done = /* @__PURE__ */ new Set();
  const within = (inner, outer) => nestedIn(cnodes, inner, outer);
  for (const [a, b] of ends) {
    for (const [g, m] of [
      [a, b],
      [b, a]
    ]) {
      if (!cnodes[g].isGroup || done.has(g) || !within(m, g)) continue;
      cnodes[g].padTop += grid;
      done.add(g);
    }
  }
}
function isOwnEdge(cnodes, a, b) {
  return nestedIn(cnodes, a, b) || nestedIn(cnodes, b, a);
}
function ontoCells(grid, points, from, to) {
  if (points.length === 0) return points;
  const out = (p, side) => {
    const h = grid / 2;
    if (side === "top") return { ...p, y: p.y - h };
    if (side === "bottom") return { ...p, y: p.y + h };
    if (side === "left") return { ...p, x: p.x - h };
    return { ...p, x: p.x + h };
  };
  const pts = points.map((p) => ({ ...p }));
  pts[0] = out(pts[0], from);
  pts[pts.length - 1] = out(pts[pts.length - 1], to);
  const kept2 = [];
  for (const p of pts) {
    const last = kept2[kept2.length - 1];
    if (last && last.x === p.x && last.y === p.y) continue;
    const before2 = kept2[kept2.length - 2];
    if (last && before2 && (before2.x === last.x && last.x === p.x || before2.y === last.y && last.y === p.y))
      kept2.pop();
    kept2.push(p);
  }
  if (kept2.length === 1) kept2.push({ ...kept2[0] });
  return kept2;
}
function gridLoop(grid, b, below, label, M, { nth, count }) {
  const pitch = Math.max(grid, edgeOn(M.portPitch, grid));
  const left = b.x - b.width / 2 + grid / 2;
  const top2 = b.y - b.height / 2 + grid / 2;
  const right = left + b.width - grid;
  const bottom = top2 + b.height - grid;
  const pair = (lo, hi) => {
    const first = Math.max(lo + grid, floorTo((lo + hi - (2 * count - 1) * pitch) / 2, grid));
    const a = Math.min(hi - grid, first + 2 * nth * pitch);
    return [a, Math.min(hi - grid, a + pitch)];
  };
  const reach = Math.max(grid, edgeOn(M.loop, grid)) - grid;
  const gap = edgeOn(M.loopGap, grid);
  if (below) {
    const [x0, x1] = pair(left, right);
    const y = bottom + grid;
    const out2 = y + reach;
    const placed2 = {
      points: [
        { x: x0, y, axis: "v" },
        { x: x0, y: out2, axis: "v" },
        { x: x1, y: out2, axis: "h" },
        { x: x1, y, axis: "v" }
      ],
      ports: { source: "bottom", target: "bottom" }
    };
    if (label) {
      const l = left + floorTo((b.width - label.width) / 2, grid);
      placed2.label = {
        x: l + label.width / 2 - grid / 2,
        y: out2 + grid + gap + label.height / 2 - grid / 2
      };
    }
    return placed2;
  }
  const [y0, y1] = pair(top2, bottom);
  const x = right + grid;
  const out = x + reach;
  const placed = {
    points: [
      { x, y: y0, axis: "h" },
      { x: out, y: y0, axis: "h" },
      { x: out, y: y1, axis: "v" },
      { x, y: y1, axis: "h" }
    ],
    ports: { source: "right", target: "right" }
  };
  if (label) {
    const t = floorTo((y0 + y1 + grid - label.height) / 2, grid);
    placed.label = {
      x: out + grid + gap + label.width / 2 - grid / 2,
      y: t + label.height / 2 - grid / 2
    };
  }
  return placed;
}

// core/src/layout/layered/grid.ts
function gridHooks(grid) {
  if (grid === void 0 || !(grid > 0)) return void 0;
  return {
    cell: grid,
    floor: (v) => floorTo(v, grid),
    ceil: (v) => ceilTo(v, grid),
    mid: (v) => midCell(v, grid),
    cross: onGrid.bind(void 0, grid),
    tracks: trackRows.bind(void 0, grid),
    ownTop: (member, edges, portPitch) => freeTop(member, edges, grid, edgeOn(portPitch, grid)),
    ownLineInset: (w) => w >= 3 * grid ? 1.5 * grid : grid / 2,
    centred: (boxW, contentW) => Math.round((boxW - contentW) / grid) % 2 !== 0 ? boxW + grid : boxW,
    widen: widenOnGrid.bind(void 0, grid),
    scale: (v, by) => Math.max(grid, edgeOn(v * by, grid)),
    roomForMembers: roomForMembers.bind(void 0, grid),
    grow: growOnGrid.bind(void 0, grid),
    ontoCells: ontoCells.bind(void 0, grid),
    loop: gridLoop.bind(void 0, grid),
    isOwnEdge
  };
}

// core/src/layout/layered/grid-obstacles.ts
function gridObstacles(model, grid) {
  const out = { ends: [], rows: [], columns: [] };
  if (!grid) return out;
  const h = grid / 2;
  for (const { points } of model.edges.values()) {
    for (const p of [points[0], points.at(-1)])
      if (p) out.ends.push({ x0: p.x - h, y0: p.y - h, x1: p.x + h, y1: p.y + h });
  }
  for (const g of model.groups.values()) {
    const x0 = g.x - g.width / 2;
    const y0 = g.y - g.height / 2;
    const x1 = x0 + g.width;
    const y1 = y0 + g.height;
    out.rows.push({ x0, y0, x1, y1: y0 + grid }, { x0, y0: y1 - grid, x1, y1 });
    out.columns.push({ x0, y0, x1: x0 + grid, y1 }, { x0: x1 - grid, y0, x1, y1 });
  }
  return out;
}

// core/src/layout/layered/ports.ts
var FLOW_OUT = { TB: "bottom", BT: "top", LR: "right", RL: "left" };
var OPPOSITE = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left"
};
var vertical = (dir) => dir === "TB" || dir === "BT";
function add(lists, key, u) {
  lists.set(key, [...lists.get(key) ?? [], u]);
}
var rows = (list) => [...new Set(list.map((u) => u.far))].sort((a, b) => a - b);
var one = (list) => list.every((u) => u.o === list[0].o);
function widener(boxes, graph, sideways) {
  return (i, room) => {
    const [c, n] = [boxes[i], graph.nodes[i]];
    if (sideways(i)) c.h = Math.max(c.h, n.height + 2 * room);
    else c.w = Math.max(c.w, n.width + 2 * room);
  };
}
function planPorts(graph, ends, dirOf, M, widen, sides) {
  if (!graph.edges.some((e) => e.ports)) return void 0;
  const plans = [];
  const half = (i) => {
    const b = graph.nodes[i];
    return (vertical(dirOf(i)) ? b.width : b.height) / 2;
  };
  const beside = /* @__PURE__ */ new Map();
  const facing = /* @__PURE__ */ new Map();
  const file = (u, end) => {
    const { plan, i } = u;
    const out = FLOW_OUT[dirOf(i)];
    const flow = end ? OPPOSITE[out] : out;
    if (plan.side === flow) return;
    const back = plan.side === OPPOSITE[flow];
    plan.way = back ? 2 : 1;
    const sign = back ? 1 : OUTWARD[plan.side].sign;
    add(beside, `${i} ${end} ${sign}`, back ? { ...u, far: -Infinity } : u);
  };
  graph.edges.forEach((e, k) => {
    const [s, t] = ends[k];
    const n = graph.nodes.length;
    if (s === t || s >= n || t >= n) return;
    [e.ports?.source, e.ports?.target].forEach((port, end) => {
      if (!port) return;
      const [i, o] = end ? [t, s] : [s, t];
      const dir = dirOf(i);
      const far = end === 1 === (dir === "BT" || dir === "RL") ? port.offset : -port.offset;
      const plan = { side: "top", dx: 0, way: 0, offset: port.offset };
      (plans[k] ??= [])[end] = plan;
      const u = { plan, i, o, far };
      const side = sides?.get(2 * k + end) ?? (port.side === "facing" ? void 0 : port.side);
      if (side === void 0 && vertical(dir)) return add(facing, 2 * i + end, u);
      plan.side = side ?? (end ? OPPOSITE[FLOW_OUT[dir]] : FLOW_OUT[dir]);
      file(u, end);
    });
  });
  for (const [key, list] of facing) {
    const order = rows(list);
    const left = one(list) ? 0 : order.length >> 1;
    for (const u of list) {
      u.plan.side = order.indexOf(u.far) < left ? "left" : "right";
      file(u, key & 1);
    }
  }
  for (const [key, list] of beside) {
    const order = rows(list);
    const sign = key.endsWith("-1") ? -1 : 1;
    for (const u of list) {
      const step = order.length - 1 - order.indexOf(u.far);
      u.plan.dx = sign * (half(u.i) + M.corner + step * M.portPitch);
    }
    widen(list[0].i, 2 * M.corner + (order.length - 1) * M.portPitch);
  }
  plans.forEach(
    (pair, k) => pair.forEach((plan, end) => {
      if (plan && !plan.way) plan.dx = plan.offset - half(ends[k][end]);
    })
  );
  return plans;
}
function on(b, side, offset) {
  const { axis, sign } = OUTWARD[side];
  const p = { x: b.x - b.width / 2 + offset, y: b.y - b.height / 2 + offset };
  p[axis] = b[axis] + sign * (axis === "x" ? b.width : b.height) / 2;
  return p;
}
function lead2(plan, b, q, M) {
  const p = on(b, plan.side, plan.offset);
  const { axis, sign } = OUTWARD[plan.side];
  const cross2 = axis === "x" ? "y" : "x";
  if (plan.way === 1) return [p, { ...p, [axis]: q[axis] }, q];
  const stub = { ...p, [axis]: p[axis] + sign * M.corner };
  return [p, stub, { ...stub, [cross2]: q[cross2] }, q];
}
function portEnds(edge, [s, t], boxes, M) {
  let pts = edge.points;
  if (s?.way) pts = [...lead2(s, boxes[0], pts[0], M).slice(0, -1), ...pts];
  if (t?.way) pts = [...pts, ...lead2(t, boxes[1], pts.at(-1), M).reverse().slice(1)];
  if (pts !== edge.points)
    edge.points = pts.map((p, i) => {
      const q = pts[i ? i - 1 : 1];
      return { x: p.x, y: p.y, axis: Math.abs(q.y - p.y) < 1e-9 ? "h" : "v" };
    });
  if (s) edge.ports.source = s.side;
  if (t) edge.ports.target = t.side;
}
function misfits(graph, plans, ends, dirOf, box) {
  const facing = /* @__PURE__ */ new Map();
  const keyed = [];
  plans.forEach(
    (pair, k) => pair.forEach((plan, end) => {
      const [s, t] = ends[k];
      const i = end ? t : s;
      if (!plan || graph.edges[k].ports?.[end ? "target" : "source"]?.side !== "facing") return;
      const u = { plan, i, o: end ? s : t, far: 0 };
      add(facing, 2 * i + end, u);
      keyed.push([2 * k + end, u]);
    })
  );
  const want = /* @__PURE__ */ new Map();
  let wrong = 0;
  for (const [key, u] of keyed) {
    const list = facing.get(2 * u.i + (key & 1));
    const row = list.filter((v) => v.plan.offset === u.plan.offset);
    const mid = row.reduce((x, v) => x + box(v.o).x, 0) / row.length;
    const side = vertical(dirOf(u.i)) && one(list) || mid >= box(u.i).x ? "right" : "left";
    want.set(key, side);
    wrong += +(side !== u.plan.side);
  }
  return wrong ? want : void 0;
}
var routePoints = (model) => [...model.edges.values()].flatMap((r) => r.points);
function grow(model, drawn, margin) {
  const [dx, dy] = ["x", "y"].map(
    (k) => Math.max(0, margin - Math.min(...drawn.map((p) => p[k])))
  );
  model.width = Math.max(model.width, Math.max(...drawn.map((p) => p.x)) + margin) + dx;
  model.height = Math.max(model.height, Math.max(...drawn.map((p) => p.y)) + margin) + dy;
  if (!dx && !dy) return model;
  const mv = (p) => {
    p.x += dx;
    p.y += dy;
  };
  for (const n of model.nodes.values()) mv(n);
  for (const g of model.groups.values()) [g, g.title].forEach(mv);
  for (const p of model.edges.values()) [...p.points, ...p.label ? [p.label] : []].forEach(mv);
  return model;
}

// core/src/layout/layered/titles.ts
var SLACK = 0.5;
function clearTitles(graph, model) {
  const gap = (graph.metrics ?? pxProfile.engine).endLabelAcross;
  let cut;
  for (const g of graph.groups) {
    const box = model.groups.get(g.id);
    const size = g.title;
    if (!size || size.width <= 2 * SLACK || size.height <= 2 * SLACK) continue;
    const { x, y } = box.title;
    const half = size.width / 2;
    const taken = spans(cut ??= pieces(model), y, size.height / 2, gap + half);
    const hit = (c, d) => taken.some(([lo, hi]) => c > lo + d && c < hi - d);
    if (!hit(x, gap + SLACK)) continue;
    const room = box.width / 2 - Math.max(g.padding.left, g.padding.right) - half;
    if (room < 0) continue;
    const fits = taken.flat().filter((c) => Math.abs(c - box.x) <= room && !hit(c, 0));
    if (fits.length > 0) {
      box.title.x = fits.sort((a, b) => Math.abs(a - x) - Math.abs(b - x) || a - b)[0];
      continue;
    }
    box.title.x = bestClearanceX(taken, gap, box.x - room, box.x + room, x);
  }
  return model;
}
function bestClearanceX(taken, gap, lo, hi, x) {
  taken.sort((a, b) => a[0] - b[0]);
  let bestX = x;
  let bestClr = -Infinity;
  const pick = (c, clr) => {
    if (clr >= -SLACK && (bestClr - clr || Math.abs(c - x) - Math.abs(bestX - x) || c - bestX) < 0) {
      bestClr = clr;
      bestX = c;
    }
  };
  const boundClr = (c) => {
    let min = Infinity;
    for (const [a, b] of taken) min = Math.min(min, Math.max(a + gap - c, c - b + gap));
    return min;
  };
  pick(lo, boundClr(lo));
  pick(hi, boundClr(hi));
  let reach = taken[0][1] - gap;
  for (let i = 1; i < taken.length; i++) {
    const [a, b] = taken[i];
    const start = a + gap;
    const mid = (reach + start) / 2;
    if (mid > lo && mid < hi) pick(mid, (start - reach) / 2);
    reach = Math.max(reach, b - gap);
  }
  return bestX;
}
function pieces(model) {
  const cut = [];
  for (const { points } of model.edges.values())
    for (let s = 1; s < points.length; s += 32) {
      const p = points.slice(s - 1, s + 32);
      let t = Infinity, b = -t;
      for (const { y } of p) {
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
      cut.push([p, t, b]);
    }
  return cut;
}
function spans(cut, y, half, reach) {
  const out = [];
  const band = (lo, hi) => lo < y + half - SLACK && hi > y - half + SLACK;
  for (const [p, top2, bottom] of cut) {
    if (!band(top2, bottom)) continue;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1];
      const b = p[i];
      if (band(Math.min(a.y, b.y), Math.max(a.y, b.y)))
        out.push([Math.min(a.x, b.x) - reach, Math.max(a.x, b.x) + reach]);
    }
  }
  return out;
}

// core/src/layout/layered/index.ts
var TURN_BREAKPOINT = pxProfile.engine.turnBreakpoint;
var TIGHT_NODE = 0.5;
var TIGHT_RANK = 0.75;
var TIGHT_PAD = 0.6;
var V12_SPACING = {
  nodeSpacing: 50,
  rankSpacing: 50,
  edgeSpacing: 20,
  diagramPadding: 8
};
var layered3 = (graph, ctx) => {
  void ctx;
  check2(graph);
  const M = graph.metrics ?? pxProfile.engine;
  const available = graph.availableWidth;
  const across2 = tighten(graph, graph.direction);
  if (available === void 0 || !(available > 0) || across2.width <= available) return across2;
  if (!runsAcross(graph.direction) || available >= M.turnBreakpoint) return across2;
  const turned = graph.turnedSpacing ? { ...graph, spacing: graph.turnedSpacing } : graph;
  const down = tighten(turned, "TB");
  return down.width < across2.width ? down : across2;
};
function runsAcross(dir) {
  return dir === "LR" || dir === "RL";
}
function tighten(graph, dir) {
  const loose = grown(graph, dir, false);
  const available = graph.availableWidth;
  if (available === void 0 || !(available > 0) || loose.width <= available) return loose;
  const tight = grown(graph, dir, true);
  return tight.width < loose.width ? tight : loose;
}
function finite(value, what) {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`layout: ${what} must be a finite number >= 0, got ${value}`);
  }
}
function check2(graph) {
  const ids = /* @__PURE__ */ new Set();
  const add2 = (id, what) => {
    if (ids.has(id)) throw new Error(`layout: duplicate ${what} id '${id}'`);
    ids.add(id);
  };
  for (const n of graph.nodes) {
    add2(n.id, "node");
    finite(n.width, `width of node '${n.id}'`);
    finite(n.height, `height of node '${n.id}'`);
    if (n.span !== void 0) finite(n.span, `span of node '${n.id}'`);
    if (n.anchorY !== void 0) finite(n.anchorY, `anchorY of node '${n.id}'`);
    if (n.anchorY > n.height)
      throw new RangeError(`layout: anchorY of node '${n.id}' lies below its box`);
  }
  for (const g of graph.groups) {
    add2(g.id, "group");
    const { top: top2, right, bottom, left } = g.padding;
    for (const v of [top2, right, bottom, left]) finite(v, `padding of group '${g.id}'`);
    if (g.title) {
      finite(g.title.width, `title width of group '${g.id}'`);
      finite(g.title.height, `title height of group '${g.id}'`);
    }
  }
  const edges = /* @__PURE__ */ new Set();
  for (const e of graph.edges) {
    if (edges.has(e.id)) throw new Error(`layout: duplicate edge id '${e.id}'`);
    edges.add(e.id);
    if (!ids.has(e.source))
      throw new Error(`layout: edge '${e.id}' has unknown source '${e.source}'`);
    if (!ids.has(e.target))
      throw new Error(`layout: edge '${e.id}' has unknown target '${e.target}'`);
    finite(e.minLen, `minLen of edge '${e.id}'`);
    if (e.label) {
      finite(e.label.width, `label width of edge '${e.id}'`);
      finite(e.label.height, `label height of edge '${e.id}'`);
    }
  }
  const { node, rank: rank2, edge } = graph.spacing;
  finite(node, "spacing.node");
  finite(rank2, "spacing.rank");
  finite(edge, "spacing.edge");
  if (graph.diagramPadding !== void 0) finite(graph.diagramPadding, "diagramPadding");
  if (graph.headRoom !== void 0) finite(graph.headRoom, "headRoom");
  if (graph.grid !== void 0 && graph.grid !== 1)
    throw new RangeError(`layout: grid must be 1 (character cells), got ${graph.grid}`);
}
function grown(graph, dir, tight) {
  const hooks = gridHooks(graph.grid);
  const first = run(graph, dir, tight, hooks);
  if (!hooks) return endLabels(graph, clearTitles(graph, first), 0);
  const done = hooks.grow(graph, first, (g) => run(g, dir, tight, hooks));
  return endLabels(done.graph, done.model, hooks.cell);
}
function toCEdge(graph, e, [src, dst], gap, plan) {
  const ce = {
    src,
    dst,
    minlen: Math.max(1, Math.round(e.minLen)),
    labelW: e.label?.width ?? 0,
    labelH: e.label?.height ?? 0,
    route: [],
    labelX: 0,
    labelY: 0
  };
  if (e.heads) ce.heads = +e.heads.target | 2 * +e.heads.source;
  if (plan) [ce.srcDx, ce.dstDx] = [plan[0]?.dx, plan[1]?.dx];
  if (e.startLabel) ce.start = { ...e.startLabel, along: before(graph, e, false) + gap };
  if (e.endLabel) ce.end = { ...e.endLabel, along: before(graph, e, true) + gap };
  return ce;
}
function before(graph, e, head) {
  const marker = (head ? e.endMarker : e.startMarker)?.length ?? 0;
  return (graph.metrics ?? pxProfile.engine).endLabelAlong + Math.max(marker, head ? graph.headRoom ?? 0 : 0);
}
function titleBand(g, c, padTop, padBottom, cell2) {
  const at = g.titlePosition ?? "";
  const titleH = g.title?.height ?? 0;
  c.titleLow = at.startsWith("b");
  c.titleSide = at.endsWith("left") ? -1 : Number(at.endsWith("right"));
  c.padTop = padTop + (c.titleLow ? 0 : titleH) + cell2;
  c.padBottom = padBottom + (c.titleLow ? titleH : 0) + cell2;
  return c.titleLow ? padBottom : padTop;
}
function groupModels(graph, cgroups, bands, pad, boxes) {
  const groups = /* @__PURE__ */ new Map();
  graph.groups.forEach((g, j) => {
    const c = cgroups[j];
    const x = c.x + pad;
    const y = c.y + pad;
    const { width = 0, height = 0 } = g.title ?? {};
    const title = {
      x: x + c.titleSide * (c.w / 2 - c.padX - width / 2),
      y: y + (c.titleLow ? 1 : -1) * (c.h / 2 - bands[j] / 2 - height / 2)
    };
    const b = { x, y, width: c.w, height: c.h, title };
    groups.set(g.id, b);
    boxes.push(b);
  });
  return groups;
}
function reserveLoop(c, below, label, round, far, M) {
  const room = M.loop + (label > 0 ? label + M.loopGap : 0);
  const shift = (far ? -room : room) / 2;
  if (below && round) c.loopH += 2 * room;
  else if (round) c.loopW += 2 * room;
  else if (below) {
    c.h += room;
    c.biasY += shift;
  } else {
    c.w += room;
    c.biasX += shift;
  }
}
function directionOf(cnodes, i) {
  let dir;
  for (let p = cnodes[i].parent, steps = 0; p >= 0 && dir === void 0 && steps < cnodes.length; p = cnodes[p].parent, steps++)
    dir = cnodes[p].dir;
  return dir;
}
function compoundNodes(graph, tight, scaled, cell2) {
  const padScale = tight ? TIGHT_PAD : 1;
  const nodeCount = graph.nodes.length;
  const index = /* @__PURE__ */ new Map();
  const cnodes = [];
  graph.nodes.forEach((n, i) => {
    index.set(n.id, i);
    const c = cnode(n.width, n.height);
    c.seq = i;
    cnodes.push(c);
  });
  const bands = [];
  graph.groups.forEach((g, j) => {
    index.set(g.id, nodeCount + j);
    const c = cnode(0, 0);
    c.isGroup = true;
    c.dir = g.direction;
    c.padX = scaled(Math.max(g.padding.left, g.padding.right), padScale) + cell2;
    const padBottom = scaled(g.padding.bottom, padScale);
    bands.push(titleBand(g, c, scaled(g.padding.top, padScale), padBottom, cell2));
    c.minW = (g.title?.width ?? 0) + 2 * c.padX;
    c.seq = nodeCount + j;
    c.span = Infinity;
    cnodes.push(c);
  });
  const parentOf = (id) => {
    if (id === void 0) return -1;
    const p = index.get(id);
    return p !== void 0 && p >= nodeCount ? p : -1;
  };
  graph.nodes.forEach((n, i) => cnodes[i].parent = parentOf(n.parent));
  graph.groups.forEach((g, j) => cnodes[nodeCount + j].parent = parentOf(g.parent));
  return { cnodes, index, bands };
}
function loopsFor(n) {
  return {
    side: new Uint8Array(n),
    count: new Int32Array(n),
    seen: new Int32Array(n),
    used: new Float64Array(2 * n)
  };
}
function loopRoom(c, e, below, round, far, M) {
  reserveLoop(c, below, (below ? e.label?.height : e.label?.width) ?? 0, round, far, M);
  return below ? 2 : 1;
}
function layeredOptions(graph, tight, scaled, M, hooks) {
  const routing = graph.routing ?? "curved";
  return {
    nodeSep: scaled(graph.spacing.node, tight ? TIGHT_NODE : 1),
    edgeSep: graph.spacing.edge,
    rankSep: scaled(graph.spacing.rank, tight ? TIGHT_RANK : 1),
    portSep: M.portSep,
    tracks: routing === "stepped" || hooks !== void 0,
    straight: routing === "straight" && !hooks,
    headRoom: graph.headRoom ?? 0,
    metrics: M,
    ...hooks ? { grid: hooks } : {}
  };
}
function loopModel(loops, src, b, label, M, hooks) {
  const nth = loops.seen[src]++;
  const below = loops.side[src] === 2;
  return hooks ? hooks.loop(b, below, label, M, { nth, count: loops.count[src] }) : selfLoop(b, below, label, M, nth, loops.used.subarray(2 * src));
}
function compoundRoute(route, pad) {
  const points = [];
  for (let p = 0; p + 2 < route.length; p += 3) {
    points.push({
      x: route[p] + pad,
      y: route[p + 1] + pad,
      axis: route[p + 2] === 1 ? "h" : "v"
    });
  }
  return points;
}
function run(graph, rootDir, tight, hooks, again) {
  const M = graph.metrics ?? pxProfile.engine;
  const scaled = (v, scale2) => hooks && scale2 !== 1 ? hooks.scale(v, scale2) : v * scale2;
  const cell2 = hooks?.cell ?? 0;
  const nodeCount = graph.nodes.length;
  const { cnodes, index, bands } = compoundNodes(graph, tight, scaled, cell2);
  const ends = graph.edges.map((e) => [index.get(e.source), index.get(e.target)]);
  hooks?.roomForMembers(cnodes, ends);
  inheritCrossedDirections(cnodes, ends);
  const dirOf = (i) => directionOf(cnodes, i) ?? rootDir;
  const sideways = (i) => runsAcross(dirOf(i));
  const widen = widener(cnodes, graph, sideways);
  const plans = hooks ? void 0 : planPorts(graph, ends, dirOf, M, widen, again?.sides);
  graph.nodes.forEach((n, i) => {
    cnodes[i].span = n.span ?? Math.max(0, (sideways(i) ? n.height : n.width) - 2 * M.corner);
  });
  let loops;
  const cedges = graph.edges.map((e, k) => {
    const [src, dst] = ends[k];
    if (src === dst) {
      loops ??= loopsFor(cnodes.length);
      loops.count[src]++;
      const round = src >= nodeCount || hooks !== void 0;
      const far = (loops.count[src] & 1) === 0;
      loops.side[src] = loopRoom(cnodes[src], e, sideways(src), round, far, M);
    }
    return toCEdge(graph, e, [src, dst], e.label ? M.endLabelAlong : 0, plans?.[k]);
  });
  const opt = layeredOptions(graph, tight, scaled, M, hooks);
  const total = compoundLayout(cnodes, cedges, rootDir, opt);
  const margin = hooks ? Math.ceil(graph.diagramPadding ?? 0) : graph.diagramPadding ?? 0;
  const pad = margin - cell2 / 2;
  const nodes = /* @__PURE__ */ new Map();
  const boxes = [];
  graph.nodes.forEach((n, i) => {
    const c = cnodes[i];
    nodes.set(n.id, boxes[i] = { x: c.x + pad, y: c.y + pad, width: n.width, height: n.height });
  });
  const groups = groupModels(graph, cnodes.slice(nodeCount), bands, pad, boxes);
  const edges = /* @__PURE__ */ new Map();
  graph.edges.forEach((e, k) => {
    const ce = cedges[k];
    const [src, dst] = ends[k];
    if (src === dst) {
      edges.set(e.id, loopModel(loops, src, boxes[src], e.label, M, hooks));
      return;
    }
    const points = compoundRoute(ce.route, pad);
    const own2 = hooks?.isOwnEdge(cnodes, src, dst) === true;
    const source = own2 ? "top" : sideOf(boxes[src], points[0], flowEnd(rootDir));
    const target = own2 ? "top" : sideOf(boxes[dst], points[points.length - 1], flowStart(rootDir));
    const model = {
      points: hooks ? hooks.ontoCells(points, source, target) : points,
      ports: { source, target }
    };
    if (ce.labelW > 0 || ce.labelH > 0) model.label = { x: ce.labelX + pad, y: ce.labelY + pad };
    if (plans?.[k]) portEnds(model, plans[k], [boxes[src], boxes[dst]], M);
    edges.set(e.id, model);
  });
  const laid = {
    width: total.width + 2 * margin,
    height: total.height + 2 * margin,
    nodes,
    edges,
    groups,
    direction: rootDir
  };
  const tries = again?.tries ?? 4;
  const sides = plans && tries > 0 && misfits(graph, plans, ends, dirOf, (i) => boxes[i]);
  if (sides) return run(graph, rootDir, tight, hooks, { sides, tries: tries - 1 });
  if (plans) grow(laid, routePoints(laid), margin);
  return laid;
}
function endLabels(graph, model, grid) {
  if (!graph.edges.some((e) => e.startLabel ?? e.endLabel)) return model;
  const M = graph.metrics ?? pxProfile.engine;
  const walls = [...model.nodes.values()].map((b) => rectOf(b, b));
  for (const g of graph.groups) {
    const placed = model.groups.get(g.id);
    if (g.title && placed) walls.push(rectOf(placed.title, g.title));
  }
  const taken = [];
  for (const e of graph.edges) {
    const placed = model.edges.get(e.id);
    if (e.label && placed?.label) taken.push(rectOf(placed.label, e.label));
    if (!placed || placed.points.length < 2) continue;
    const { points, ports } = placed;
    const straight = graph.routing === "straight";
    if (e.startMarker)
      taken.push(markerRect(points, OUTWARD[ports.source], e.startMarker, straight));
    if (e.endMarker)
      taken.push(markerRect([...points].reverse(), OUTWARD[ports.target], e.endMarker, straight));
  }
  const { ends, ...borders } = gridObstacles(model, grid);
  taken.push(...ends);
  const around = { walls, taken, borders };
  const across2 = M.endLabelAcross;
  for (const e of graph.edges) {
    if (!e.startLabel && !e.endLabel) continue;
    const placed = model.edges.get(e.id);
    if (!placed || placed.points.length === 0) continue;
    const { points, ports } = placed;
    if (e.startLabel) {
      const room = { along: before(graph, e, false), across: across2, grid };
      const at = endLabelAt(points, ports.source, e.startLabel, room, around);
      placed.startLabel = at;
      taken.push(rectOf(at, e.startLabel));
    }
    if (e.endLabel) {
      const back = [...points].reverse();
      const head = { along: before(graph, e, true), across: across2, grid };
      const at = endLabelAt(back, ports.target, e.endLabel, head, around);
      placed.endLabel = at;
      taken.push(rectOf(at, e.endLabel));
    }
  }
  return model;
}
function endLabelAt(points, side, size, { along, across: across2, grid }, obstacles) {
  const { walls, borders } = obstacles;
  const p = points[0];
  const { axis, sign } = OUTWARD[side];
  const taken = [...obstacles.taken, ...axis === "y" ? borders.rows : borders.columns];
  const cross2 = axis === "x" ? "y" : "x";
  let lean = 0;
  for (const q of points) {
    const d = q[cross2] - p[cross2];
    if (Math.abs(d) > 1e-6) {
      lean = Math.sign(d);
      break;
    }
  }
  const deep = axis === "x" ? size.width : size.height;
  const wide = axis === "x" ? size.height : size.width;
  const at = (away, push) => {
    const out = p[axis] + sign * (along + push + deep / 2 - grid / 2);
    const off = p[cross2] + away * (grid / 2 + across2 + wide / 2);
    return axis === "x" ? { x: out, y: off } : { x: off, y: out };
  };
  const pushFor = (away) => {
    let push = 0;
    for (let tries = 0; tries <= taken.length; tries++) {
      const r = rectOf(at(away, push), size);
      if (walls.some((w) => hits(r, w))) return void 0;
      const hit = taken.find((t) => hits(r, t));
      if (!hit) return push;
      const lo = axis === "x" ? "x0" : "y0";
      const hi = axis === "x" ? "x1" : "y1";
      const by = sign > 0 ? hit[hi] - r[lo] : r[hi] - hit[lo];
      push += grid ? Math.ceil(by / grid - 1e-9) * grid : by;
    }
    return void 0;
  };
  const first = lean > 0 ? -1 : 1;
  const a = pushFor(first);
  const b = pushFor(-first);
  if (a !== void 0 && (b === void 0 || a <= b)) return at(first, a);
  if (b !== void 0) return at(-first, b);
  return at(first, 0);
}
var FLOW_START = {
  TB: "top",
  BT: "bottom",
  LR: "left",
  RL: "right"
};
var FLOW_END = { TB: "bottom", BT: "top", LR: "right", RL: "left" };
function flowStart(dir) {
  return FLOW_START[dir];
}
function flowEnd(dir) {
  return FLOW_END[dir];
}
function sideOf(b, p, fallback2) {
  if (!p) return fallback2;
  const dx = p.x - b.x;
  const dy = p.y - b.y;
  const rx = b.width > 0 ? Math.abs(dx) / (b.width / 2) : Math.abs(dx);
  const ry = b.height > 0 ? Math.abs(dy) / (b.height / 2) : Math.abs(dy);
  if (rx < 1e-6 && ry < 1e-6) return fallback2;
  if (ry >= rx) return dy < 0 ? "top" : "bottom";
  return dx < 0 ? "left" : "right";
}
function selfLoop(b, below, label, M, nth, used) {
  const i = nth & 1;
  const s = 1 - 2 * i;
  const off = used[i];
  const size = below ? label?.height : label?.width;
  used[i] = off + M.loop + (size ? size + M.loopGap : 0);
  const f = 0.5 - 0.25 / ((nth >> 1) + 1);
  if (below) {
    const y = b.y + s * b.height / 2;
    const out2 = y + s * (off + M.loop);
    const x0 = b.x - b.width * f;
    const x1 = b.x + b.width * f;
    return {
      points: [
        { x: x0, y, axis: "v" },
        { x: x0, y: out2, axis: "v" },
        { x: x1, y: out2, axis: "h" },
        { x: x1, y, axis: "v" }
      ],
      ...label ? { label: { x: b.x, y: out2 + s * M.loopGap + s * label.height / 2 } } : {},
      ports: s > 0 ? { source: "bottom", target: "bottom" } : { source: "top", target: "top" }
    };
  }
  const x = b.x + s * b.width / 2;
  const out = x + s * (off + M.loop);
  const y0 = b.y - b.height * f;
  const y1 = b.y + b.height * f;
  return {
    points: [
      { x, y: y0, axis: "h" },
      { x: out, y: y0, axis: "h" },
      { x: out, y: y1, axis: "v" },
      { x, y: y1, axis: "h" }
    ],
    ...label ? { label: { x: out + s * M.loopGap + s * label.width / 2, y: b.y } } : {},
    ports: s > 0 ? { source: "right", target: "right" } : { source: "left", target: "left" }
  };
}

// core/src/layout/validate.ts
var SLACK2 = 0.5;
function rect(b) {
  return {
    x0: b.x - b.width / 2,
    y0: b.y - b.height / 2,
    x1: b.x + b.width / 2,
    y1: b.y + b.height / 2
  };
}
var bad = (v) => !Number.isFinite(v);
var badPoint = (p) => !!p && (bad(p.x) || bad(p.y));
function cross(a, b, c, d) {
  const d1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const d2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const d3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x);
  const d4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function enters(r, a, b) {
  const inside = (p) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;
  const c = [
    { x: r.x0, y: r.y0 },
    { x: r.x1, y: r.y0 },
    { x: r.x1, y: r.y1 },
    { x: r.x0, y: r.y1 }
  ];
  return inside(a) || inside(b) || c.some((p, i) => cross(a, b, p, c[(i + 1) % 4]));
}
var TITLE_CELL = 128;
var MAX_TITLE_CELLS = 64;
var cell = (v) => Math.floor(v / TITLE_CELL);
var cellKey = (x, y) => y * 1e7 + x;
var finiteRect = (r) => ![r.x0, r.y0, r.x1, r.y1].some(bad) && r.x0 < r.x1 && r.y0 < r.y1;
var safeBounds = (bounds, maxCells) => bounds.every(Number.isSafeInteger) && (bounds[1] - bounds[0] + 1) * (bounds[3] - bounds[2] + 1) <= maxCells;
function eachCell([x0, x1, y0, y1], visit) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) visit(cellKey(x, y));
  }
}
function hitSegment(idx, a, b, edgeNum, onHit) {
  if (badPoint(a) || badPoint(b)) return;
  const test = (bi) => {
    if (idx.mark[bi] === edgeNum) return;
    const [gi, r] = idx.boxes[bi];
    if (enters(r, a, b)) {
      idx.mark[bi] = edgeNum;
      onHit(gi);
    }
  };
  const bounds = [
    cell(Math.min(a.x, b.x)),
    cell(Math.max(a.x, b.x)),
    cell(Math.min(a.y, b.y)),
    cell(Math.max(a.y, b.y))
  ];
  if (!safeBounds(bounds, idx.boxes.length - 1)) {
    for (let bi = 0; bi < idx.boxes.length; bi++) test(bi);
    return;
  }
  for (const bi of idx.large) test(bi);
  eachCell(bounds, (k) => {
    const list = idx.grid.get(k);
    if (list) for (const bi of list) test(bi);
  });
}
function indexTitles(graph, model) {
  const boxes = [];
  const grid = /* @__PURE__ */ new Map();
  const large = [];
  graph.groups.forEach((g, i) => {
    const placed = model.groups.get(g.id);
    if (!g.title || !placed) return;
    const t = rect({ ...placed.title, ...g.title });
    const r = { x0: t.x0 + SLACK2, y0: t.y0 + SLACK2, x1: t.x1 - SLACK2, y1: t.y1 - SLACK2 };
    if (!finiteRect(r)) return;
    const bi = boxes.push([i, r]) - 1;
    const bounds = [cell(r.x0), cell(r.x1), cell(r.y0), cell(r.y1)];
    if (!safeBounds(bounds, MAX_TITLE_CELLS)) {
      large.push(bi);
      return;
    }
    eachCell(bounds, (k) => {
      const list = grid.get(k);
      if (list) list.push(bi);
      else grid.set(k, [bi]);
    });
  });
  return { boxes, grid, large, mark: new Int32Array(boxes.length) };
}
function walkTitleCrossings(graph, model, onHit) {
  if (model.edges.size === 0) return;
  const idx = indexTitles(graph, model);
  if (idx.boxes.length === 0) return;
  let edgeNum = 0;
  for (const [id, e] of model.edges) {
    edgeNum++;
    for (let i = 1; i < e.points.length; i++)
      hitSegment(idx, e.points[i - 1], e.points[i], edgeNum, (gi) => onHit(gi, id));
  }
}
function countTitleCrossings(graph, model) {
  const counts = new Array(graph.groups.length).fill(0);
  walkTitleCrossings(graph, model, (gi) => {
    counts[gi]++;
  });
  return counts;
}

// core/src/layout/rect.ts
function growRect(r, by) {
  return { x: r.x - by, y: r.y - by, width: r.width + 2 * by, height: r.height + 2 * by };
}

// core/src/layout/title-room.ts
function withTitleRoom(graph) {
  const groups = graph.groups.map((group) => {
    const { titleRoom, ...g } = group;
    const { padding: p, title: t } = g;
    if (g.titlePosition?.startsWith("b")) g.padding = { ...p, top: p.bottom, bottom: p.top };
    else if (titleRoom === void 0) return group;
    else if (t) g.title = { ...t, height: t.height + titleRoom };
    return g;
  });
  return { ...graph, groups };
}

// core/src/layout/title-ladder.ts
var LADDER = ["top-left", "top-center", "top-right", "bottom-center"];
function layoutTitles(engine, graph, ctx) {
  if (!graph.groups.some((g) => g.titleLadder)) return engine(withTitleRoom(graph), ctx);
  const steps = /* @__PURE__ */ new Map();
  const step = (g) => steps.get(g.id) ?? 0;
  let best;
  let before2 = "";
  for (const _ of LADDER) {
    const tried = withTitleRoom({
      ...graph,
      groups: graph.groups.map((group) => {
        const { titleLadder, ...g } = group;
        return titleLadder ? { ...g, titlePosition: LADDER[step(g)] } : group;
      })
    });
    const warnings = [];
    const model = engine(tried, { ...ctx, warn: (w) => warnings.push(w) });
    const crossed2 = countTitleCrossings(tried, model);
    const crossings2 = crossed2.reduce((a, b) => a + b, 0);
    const crossedOnLadder = graph.groups.filter((g, i) => g.titleLadder && crossed2[i] > 0);
    if (!best || crossings2 < best.crossings || crossedOnLadder.length === 0)
      best = { model, warnings, crossings: crossings2 };
    const places = [...model.groups.values()].map(({ title: t }) => [t.x.toFixed(3), t.y.toFixed(3)]).join();
    if (crossedOnLadder.length === 0 || places === before2 || crossedOnLadder.some((g) => LADDER[step(g)] === g.titleLadder))
      break;
    before2 = places;
    for (const g of crossedOnLadder) {
      const filled = g.title.width + g.padding.left + g.padding.right + 1 >= model.groups.get(g.id).width;
      steps.set(g.id, filled ? LADDER.indexOf(g.titleLadder) : step(g) + 1);
    }
  }
  for (const w of best.warnings) ctx?.warn?.(w);
  return best.model;
}

// core/src/pipeline/cell-layout.ts
var cellLayout = "@mermaid-js/core/cell-layout";
function layoutForUnits(model, ctx, ordinary) {
  const part2 = ctx.units[cellLayout];
  return (part2 ?? ordinary)(model, ctx);
}

// core/src/layout/hops/hops.ts
var JUMP_RADIUS = 6;
var CORNER_JUMP_CLEARANCE = 2;
var MIN_USEFUL_RADIUS_RATIO = 0.6;
var ENDPOINT_EPSILON = 1e-6;
var ARITY2 = { M: 2, L: 2, C: 6, Q: 4, A: 7, Z: 0 };
function parsePath(d) {
  const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    const op = tokens[i++];
    if (!(op in ARITY2)) return void 0;
    const n = ARITY2[op];
    const args = tokens.slice(i, i + n).map(Number);
    if (args.length !== n || args.some((a) => !Number.isFinite(a))) return void 0;
    i += n;
    out.push({ op, args });
  }
  return out.length > 0 && out[0].op === "M" ? out : void 0;
}
function runsOf(edge, commands) {
  const runs = [];
  let at = { x: 0, y: 0 };
  let start = at;
  commands.forEach((c, index) => {
    if (c.op === "Z") {
      at = start;
      return;
    }
    const end = { x: c.args[c.args.length - 2], y: c.args[c.args.length - 1] };
    if (c.op === "L") runs.push({ edge, index, a: at, b: end });
    if (c.op === "M") start = end;
    at = end;
  });
  return runs;
}
function crossing(a, b) {
  const dxA = a.b.x - a.a.x;
  const dyA = a.b.y - a.a.y;
  const dxB = b.b.x - b.a.x;
  const dyB = b.b.y - b.a.y;
  const denom = dxA * dyB - dyA * dxB;
  if (denom === 0) return null;
  const dx = b.a.x - a.a.x;
  const dy = b.a.y - a.a.y;
  const tA = (dx * dyB - dy * dxB) / denom;
  const tB = (dx * dyA - dy * dxA) / denom;
  if (tA <= ENDPOINT_EPSILON || tA >= 1 - ENDPOINT_EPSILON || tB <= ENDPOINT_EPSILON || tB >= 1 - ENDPOINT_EPSILON)
    return null;
  return { point: { x: a.a.x + tA * dxA, y: a.a.y + tA * dyA }, tA, tB };
}
var horizontal = (r) => Math.abs(r.b.x - r.a.x) >= Math.abs(r.b.y - r.a.y);
function hopsOf(lines) {
  const runs = lines.map((commands, edge) => commands ? runsOf(edge, commands) : []);
  const out = /* @__PURE__ */ new Map();
  const add2 = (run2, t, point) => {
    const byCommand = out.get(run2.edge) ?? /* @__PURE__ */ new Map();
    out.set(run2.edge, byCommand);
    const list = byCommand.get(run2.index) ?? [];
    byCommand.set(run2.index, list);
    list.push({ d: t * Math.hypot(run2.b.x - run2.a.x, run2.b.y - run2.a.y), point, r: JUMP_RADIUS });
  };
  const between = (first, later) => {
    for (const a of first)
      for (const b of later) {
        const hit = crossing(a, b);
        if (!hit) continue;
        if (horizontal(a) !== horizontal(b) && horizontal(a)) add2(a, hit.tA, hit.point);
        else add2(b, hit.tB, hit.point);
      }
  };
  for (let i = 0; i < runs.length; i++)
    for (let j = i + 1; j < runs.length; j++) between(runs[i], runs[j]);
  return out;
}
function fitted(hops, length) {
  const min = JUMP_RADIUS * MIN_USEFUL_RADIUS_RATIO;
  const list = [...hops].sort((a, b) => a.d - b.d).filter((h) => {
    h.r = Math.min(h.r, Math.min(h.d, length - h.d) - CORNER_JUMP_CLEARANCE);
    return h.r >= min;
  });
  const room = list.map((h) => h.r);
  for (let k = 0; k < list.length - 1; k++) {
    const gap = list[k + 1].d - list[k].d;
    if (list[k].r + list[k + 1].r > gap) {
      list[k].r = Math.min(list[k].r, gap / 2);
      list[k + 1].r = Math.min(list[k + 1].r, gap / 2);
    }
  }
  const out = [];
  for (let k = 0; k < list.length; k++) {
    const first = list[k];
    if (first.r >= min) {
      out.push(first);
      continue;
    }
    let j = k;
    while (list[j + 1] && list[j + 1].r < min) j++;
    const last = list[j];
    const before2 = list[k - 1];
    const after = list[j + 1];
    const r = Math.min(
      room[k],
      room[j],
      before2 ? first.d - before2.d - before2.r : JUMP_RADIUS,
      after ? after.d - last.d - after.r : JUMP_RADIUS
    );
    if (r >= min)
      out.push({
        d: (first.d + last.d) / 2,
        point: { x: (first.point.x + last.point.x) / 2, y: (first.point.y + last.point.y) / 2 },
        r,
        w: (last.d - first.d) / 2 + r
      });
    k = j;
  }
  return out;
}
function withHops(commands, hops, style) {
  const b = pathBuilder();
  let drawn = 0;
  let at = { x: 0, y: 0 };
  let start = at;
  commands.forEach((c, index) => {
    const [a0, a1, a2, a3, a4, a5, a6] = c.args;
    const end = c.op === "Z" ? start : { x: c.args[c.args.length - 2], y: c.args[c.args.length - 1] };
    if (c.op === "L") {
      const length = Math.hypot(end.x - at.x, end.y - at.y);
      const ux = (end.x - at.x) / length;
      const uy = (end.y - at.y) / length;
      const sweep = Math.abs(ux) >= Math.abs(uy) ? ux >= 0 : uy >= 0;
      for (const h of fitted(hops.get(index) ?? [], length)) {
        drawn++;
        const w = h.w ?? h.r;
        b.lineTo(h.point.x - ux * w, h.point.y - uy * w);
        const x = h.point.x + ux * w;
        const y = h.point.y + uy * w;
        const turn = w - h.r > ENDPOINT_EPSILON ? Math.atan(uy / ux) * 180 / Math.PI : 0;
        if (style === "arc") b.arcTo(w, h.r, turn, false, sweep, x, y);
        else b.moveTo(x, y);
      }
      b.lineTo(end.x, end.y);
    } else if (c.op === "M") {
      b.moveTo(a0, a1);
      start = end;
    } else if (c.op === "C") b.curveTo(a0, a1, a2, a3, a4, a5);
    else if (c.op === "Q") b.quadTo(a0, a1, a2, a3);
    else if (c.op === "A") b.arcTo(a0, a1, a2, a3 !== 0, a4 !== 0, a5, a6);
    else b.close();
    at = end;
  });
  return drawn > 0 ? b.done() : void 0;
}
function hopPaths(paths, style) {
  const lines = paths.map(parsePath);
  const out = paths.map(() => void 0);
  for (const [edge, byCommand] of hopsOf(lines))
    out[edge] = withHops(lines[edge], byCommand, style);
  return out;
}

// core/src/layout/hops/writer.ts
function toOriginPath(d) {
  const commands = parsePath(d);
  if (!commands) return d;
  const x0 = commands[0].args[0];
  const y0 = commands[0].args[1];
  const p = pathBuilder();
  for (const { op, args: n } of commands) {
    if (op === "M") p.moveTo(n[0] - x0, n[1] - y0);
    else if (op === "L") p.lineTo(n[0] - x0, n[1] - y0);
    else if (op === "C")
      p.curveTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0, n[4] - x0, n[5] - y0);
    else if (op === "Q") p.quadTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0);
    else if (op === "A")
      p.arcTo(n[0], n[1], n[2], n[3] !== 0, n[4] !== 0, n[5] - x0, n[6] - y0);
    else p.close();
  }
  return p.done();
}
function syncStepMarks(chunk, oldD, newD) {
  const updated = chunk.replace(` d="${oldD}"`, ` d="${newD}"`);
  return updated.replace(
    /<animateMotion path="[^"]*"/,
    `<animateMotion path="${toOriginPath(newD)}"`
  );
}
function computeHops(lines, style) {
  const hopped = /* @__PURE__ */ new Map();
  const byFrame = /* @__PURE__ */ new Map();
  for (const line of lines) {
    const list = byFrame.get(line.frame) ?? [];
    byFrame.set(line.frame, list);
    list.push(line);
  }
  for (const list of byFrame.values())
    hopPaths(
      list.map((l) => l.d),
      style
    ).forEach((d, i) => {
      if (d !== void 0) hopped.set(list[i], d);
    });
  return hopped;
}
function rewriteStepEdge(svg, after, oldD, newD) {
  const groupEnd = svg.indexOf("</g>", after);
  if (groupEnd < 0) return { tail: "", next: after };
  const chunk = svg.slice(after, groupEnd);
  return { tail: newD === void 0 ? chunk : syncStepMarks(chunk, oldD, newD), next: groupEnd };
}
function applyHops(svg, lines, hopped) {
  let out = "";
  let at = 0;
  for (const line of lines) {
    const written = ` d="${line.d}"`;
    const i = svg.indexOf(written, at);
    if (i < 0) continue;
    const after = i + written.length;
    const d = hopped.get(line);
    out += svg.slice(at, i) + (d === void 0 ? written : ` d="${d}"`);
    if (line.hasStep) {
      const step = rewriteStepEdge(svg, after, line.d, d);
      out += step.tail;
      at = step.next;
    } else {
      at = after;
    }
  }
  return out + svg.slice(at);
}
function hopWriter(w, style) {
  const lines = [];
  const frames = [0];
  let next = 0;
  let currentEdge;
  let edgeDepth = 0;
  const top2 = () => frames[frames.length - 1];
  const note = (attrs) => {
    if (typeof attrs?.d === "string") {
      const line = { d: attrs.d, frame: attrs.transform === void 0 ? top2() : ++next };
      lines.push(line);
      currentEdge = line;
      edgeDepth = frames.length;
    }
  };
  const markStep = (tag, attrs) => {
    if (currentEdge && tag === "path" && attrs?.class === "edge-step-highlight")
      currentEdge.hasStep = true;
  };
  const done = (svg) => {
    if (lines.length < 2) return svg;
    const hopped = computeHops(lines, style);
    return hopped.size === 0 ? svg : applyHops(svg, lines, hopped);
  };
  const writer = {
    open(tag, attrs) {
      markStep(tag, attrs);
      frames.push(attrs?.transform === void 0 ? top2() : ++next);
      w.open(tag, attrs);
    },
    close() {
      frames.pop();
      if (frames.length < edgeDepth) currentEdge = void 0;
      w.close();
    },
    leaf(tag, attrs) {
      markStep(tag, attrs);
      w.leaf(tag, attrs);
    },
    outline(role, tag, attrs) {
      if (role === "edge" && tag === "path") note(attrs);
      w.outline(role, tag, attrs);
    },
    plainEdge(attrs) {
      note(attrs);
      w.plainEdge(attrs);
    },
    text: (content) => w.text(content),
    label: (box, x, y, attrs) => w.label(box, x, y, attrs),
    path: () => w.path(),
    styleSheet: (css) => w.styleSheet(css),
    linearGradient: (g) => w.linearGradient(g),
    embed: (svg) => w.embed(svg),
    finish: () => done(w.finish()),
    get tree() {
      return w.tree;
    }
  };
  return writer;
}

// core/src/layout/hops/style.ts
var VALUES = /* @__PURE__ */ new Set([false, true, "arc", "gap"]);
var lineHopsOf = (o) => o?.lineHops;
var setIn = (layers, pick) => layers.some((l) => VALUES.has(lineHopsOf(pick(l))));
function hopStyle(config, layers, section) {
  const own2 = section === void 0 ? void 0 : lineHopsOf(config[section]);
  if (!own2 && !config.lineHops) return false;
  const shared = setIn(layers, (l) => l);
  if (shared && config.lineHops === false) return false;
  let v = own2 ?? config.lineHops;
  if (section !== void 0 && setIn(layers, (l) => l?.[section])) v = own2;
  else if (shared) v = config.lineHops;
  if (!v) return false;
  return v === "gap" ? "gap" : "arc";
}
function lineHops({
  prepared: { config },
  sources,
  plugin
}) {
  const name = String(config.layout);
  const section = plugin.layoutKind === "graph" ? (plugin.layoutEngine?.aliases?.[name] ?? name).split(".")[0] : void 0;
  const style = hopStyle(config, sources, section);
  return style ? (w) => hopWriter(w, style) : void 0;
}

// mermaid-base/src/plugin-kind.ts
var DIAGRAM_MEMBERS = ["detector", "parse", "render", "layoutKind"];
function kindOf(def) {
  if ("manifest" in def) return "manifest";
  const tag = def.kind;
  if (tag !== void 0) return taggedKind(def, tag);
  if ("loader" in def) return "name" in def && !("id" in def) ? "layout" : "lazy";
  return DIAGRAM_MEMBERS.some((m) => m in def) ? "plugin" : "extension";
}
function taggedKind(def, tag) {
  if (tag === "extension" || tag === "layout") return tag;
  if (tag === "diagram") return "loader" in def ? "lazy" : "plugin";
  throw new TypeError(`Unknown plugin kind ${JSON.stringify(tag)}`);
}
function refuseNonDiagrams(defs) {
  for (const def of defs) {
    const kind = kindOf(def);
    const m = kind === "manifest" ? readManifest(def.manifest) : void 0;
    if (m ? m.plugin === "diagram" : kind !== "extension" && kind !== "layout") continue;
    const d = m ?? def;
    throw new TypeError(
      `"${d.id ?? d.name ?? d.names?.[0] ?? m?.plugin ?? kind}" is not a diagram: register it with registerPlugins`
    );
  }
}
function needs(what, p, members) {
  for (const m of members)
    if (typeof p[m] !== "function")
      throw new TypeError(`${what}: ${m} must be a function`);
}
function checkLayout(l) {
  if (typeof l.name !== "string" || l.name === "")
    throw new TypeError("A layout loader needs a non-empty string name");
  needs(`Layout "${l.name}"`, l, ["loader"]);
}

// mermaid-base/src/registry.ts
function extensionIdOf(def) {
  try {
    const kind = kindOf(def);
    if (kind === "extension") return def.id;
    if (kind !== "manifest") return void 0;
    const manifest = readManifest(def.manifest);
    return manifest.plugin === "extension" ? manifest.id : void 0;
  } catch {
    return void 0;
  }
}
var FIRST_PARTY_LAYOUTS = /* @__PURE__ */ new Set(["layered", "dagre"]);
var builtIn = (name) => FIRST_PARTY_LAYOUTS.has(name);
var NOT_ENGINES = /* @__PURE__ */ new Set(["flowchartLanes"]);
var LAZY_LAYOUTS = /* @__PURE__ */ new Map([
  ["tree", () => import(cdnUrl("chunks/esm/core-layout-tree-index.mjs")).then((m) => m.tree)],
  ["compass", () => import(cdnUrl("chunks/esm/core-layout-compass-index.mjs")).then((m) => m.compass)],
  ["swimlane", () => import(cdnUrl("chunks/esm/core-layout-swimlane-index.mjs"))]
]);
var PEER_LAYOUTS = /* @__PURE__ */ new Set([
  "compass",
  // D327, D502
  "swimlane"
  // D535
]);
function layoutName(config, plugin) {
  const name = String(config.layout ?? "layered");
  const aliases = plugin.layoutEngine?.aliases;
  return aliases && Object.hasOwn(aliases, name) ? aliases[name] : name;
}
var isElkName = (name) => name === "elk" || name.startsWith("elk.");
function checkDiagram(def, eager) {
  const p = def;
  if (typeof p.id !== "string" || p.id === "")
    throw new TypeError("A diagram plugin needs a non-empty string id");
  needs(`Diagram "${p.id}"`, p, eager ? ["detector", "parse", "render"] : ["detector", "loader"]);
}
var isDiagramPlugin = (m) => typeof m.parse === "function" && typeof m.render === "function";
var unwrap = (m) => typeof m === "object" && m !== null && !isDiagramPlugin(m) && ("diagram" in m || "layout" in m || "default" in m) ? m.diagram ?? m.layout ?? m.default : m;
var THEME_NAMES2 = new Set(Object.keys(THEME_VARIABLE_TABLE));
var HOOKS = ["postParse", "postLayout", "postRender", "afterMount"];
function checkExtension(value) {
  const p = value;
  if (typeof value !== "object" || value === null || typeof p.id !== "string" || p.id === "")
    throw new TypeError("An extension plugin needs a non-empty string id");
  for (const h of HOOKS)
    if (p[h] !== void 0 && typeof p[h] !== "function")
      throw new TypeError(`Extension "${p.id}": ${h} must be a function`);
  if ("detector" in p) throw new TypeError(`Extension "${p.id}" must not have a detector`);
  if ("load" in p || "needs" in p) {
    if (typeof p.load !== "function")
      throw new TypeError(`Extension "${p.id}": load must be a function`);
    if (typeof p.needs !== "function")
      throw new TypeError(`Extension "${p.id}": needs must be a function`);
  }
  return value;
}
function checkLayoutExtension(value) {
  const p = checkExtension(value);
  if ("load" in p)
    throw new TypeError(
      `A layout extension "${p.id}" must not be lazy: register it with registerPlugins`
    );
  for (const key of ["claims", "inline", "glyphs", "resources"])
    if (p[key] !== void 0)
      throw new TypeError(
        `A layout extension "${p.id}" must not have "${key}": register it with registerPlugins`
      );
  return p;
}
var bySeq = (a, b) => a.seq - b.seq;
function validateLayoutLoaders(loaders) {
  const own2 = loaders.flatMap((l) => [l.config, l.extension?.config]);
  for (const f of new Set(own2)) if (f !== void 0) checkFragment2(f, THEME_NAMES2);
  for (const l of loaders) if (l.extension !== void 0) checkLayoutExtension(l.extension);
}
function layoutConflict(name, duplicate, owner, seq) {
  if (typeof name !== "string" || name === "") return "a layout name is empty";
  if (duplicate) return `layout "${name}" was already discovered`;
  if (FIRST_PARTY_LAYOUTS.has(name) || LAZY_LAYOUTS.has(name))
    return `"${name}" is a first-party layout`;
  if (owner && owner.seq < seq) return `layout "${name}" belongs to "${owner.package}"`;
  return void 0;
}
var Registry = class {
  /** @internal First-party rows, in v12 order (ADR-6); `slim.ts` fills unloaded slots (D925). */
  entries = [];
  /** Every first-party id and v12 type, for the collision rules (D166). */
  #firstPartyNames = /* @__PURE__ */ new Set();
  /** @internal Explicit `{ replace: true }` registrations, by the first-party id they take over; `slim.ts` checks it (D925). */
  replaced = /* @__PURE__ */ new Map();
  /** Discovered diagrams, in the order handed over; the first one with an id wins it. */
  #discovered = [];
  /** Explicit diagrams, in call order. */
  #external = [];
  /** @internal Detection order, rebuilt after each registration; `slim.ts` clears it after linking replaced slots (D925). */
  order;
  /** Discovered extensions, in the order handed over. */
  #discoveredExtensions = [];
  /** Every discovered (package, kind, id or name) seen so far, registered or not. */
  #claimed = /* @__PURE__ */ new Set();
  /** How many discovered entries were handed over so far: the next one's `seq`. */
  #handed = 0;
  /** Explicit extensions, in call order (a repeated id keeps its place). */
  #explicitExtensions = [];
  #plugins = /* @__PURE__ */ new Map();
  #loading = /* @__PURE__ */ new Map();
  #asciiHooks = /* @__PURE__ */ new Map();
  /** Private cell placement of each loaded plugin object, scoped to this registry. */
  cellLayouts = /* @__PURE__ */ new WeakMap();
  /** Explicitly registered layouts by name, with their extension (D174) and supports (D784). */
  #layoutLoaders = /* @__PURE__ */ new Map();
  /** Whether any ELK name (`elk`, `elk.*`) has a registered or discovered loader. */
  #elkRegistered = false;
  #discoveredLayouts = [];
  #layouts = /* @__PURE__ */ new Map([["layered", layered3]]);
  #layoutLoading = /* @__PURE__ */ new Map();
  /** First-party drawing parts injected by `mermaid` (e.g. `flowchartLanes`, #651). */
  #lazyParts;
  #fragmentsById = /* @__PURE__ */ new Map();
  #fragmentList = [];
  #rules;
  /**
   * `firstParty`: the generated table, with loaders (`mermaid`) or without (`mermaid-base`).
   * `names`: every first-party row, for the collision rules (D166), whatever was loadable;
   * `mermaid-base` passes the full detector table.
   * `layoutParts`: first-party drawing-part loaders (e.g. `flowchartLanes` from `mermaid`).
   */
  constructor(firstParty, names = firstParty, layoutParts) {
    this.#lazyParts = layoutParts;
    for (const e of names) {
      this.#firstPartyNames.add(e.type);
      if (e.id !== void 0) this.#firstPartyNames.add(e.id);
    }
    for (const e of firstParty) {
      this.entries.push({
        ...e,
        id: e.id,
        formats: e.formats ?? [],
        rowFormats: e.formats,
        detect: (detects) => detects((text) => e.pattern.test(text))
      });
    }
  }
  /**
   * The config fragments of the registered plugins (D153), in registration order. The array
   * is replaced, never changed, when a fragment is added: compare it by identity.
   */
  fragments() {
    return this.#fragmentList;
  }
  /** Checks and adds a plugin's fragment; one per id, a later one replaces it. */
  #addFragment(fragment) {
    const f = checkFragment2(fragment, THEME_NAMES2);
    if (this.#fragmentsById.get(f.id) === f) return;
    this.#fragmentsById.delete(f.id);
    this.#fragmentsById.set(f.id, f);
    this.#fragmentList = Object.freeze([...this.#fragmentsById.values()]);
    const rules = {};
    for (const x of this.#fragmentList) Object.assign(rules, x.themeVariables);
    this.#rules = Object.keys(rules).length > 0 ? Object.freeze(rules) : void 0;
  }
  /** The fragments' theme variables with their defaults, for `createTheme`; undefined if none. */
  themeRules() {
    return this.#rules;
  }
  /** The `{ replace: true }` plugin that took over a first-party row (by its id or its type). */
  #replacementOf(row) {
    return (row.id === void 0 ? void 0 : this.replaced.get(row.id)) ?? this.replaced.get(row.type);
  }
  /** The discovered entry `match` finds, unless an explicit one has its id. */
  #discoveredFor(match) {
    const hit = this.#discovered.find((d) => match(d.value))?.value;
    return hit && !this.#external.some((e) => e.id === hit.id) ? hit : void 0;
  }
  /** First-party (replacements in their slot), then discovered as handed over, then explicit. */
  #detectionOrder() {
    if (this.order) return this.order;
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const e of this.entries) {
      const r = this.#replacementOf(e);
      if (!r) out.push(e);
      else if (!seen.has(r)) out.push(r);
      if (r) seen.add(r);
    }
    const explicit = new Set(this.#external.map((e) => e.id));
    for (const { value } of this.#discovered) if (!explicit.has(value.id)) out.push(value);
    out.push(...this.#external);
    return this.order = out;
  }
  /** The v12 type of every registered entry, in detection order. */
  types() {
    return this.#detectionOrder().map((e) => e.type);
  }
  /** The diagram type of `src`, or throws `MermaidError` (v12 order; first match wins). */
  detect(src, pre, config) {
    const start = diagramStart(src, pre);
    const body = src.slice(start);
    if (body.trimStart().startsWith("---")) {
      throw new MermaidError(
        "SYNTAX",
        "Diagrams beginning with --- are not valid. If you were trying to use a YAML front-matter, please ensure that you've correctly opened and closed the YAML front-matter with un-indented `---` blocks",
        { source: src, offset: start, length: 3 }
      );
    }
    if (/^\s*error\s*$/i.test(body)) return { type: "error", id: void 0 };
    let clean2;
    const cleaned = () => clean2 ??= detectText(src, start, pre);
    const detects = firstPartyDetects(src, start, pre);
    for (const e of this.#detectionOrder()) {
      if (e.detect(detects, cleaned, config)) return e;
    }
    throw new MermaidError(
      "UNSUPPORTED_DIAGRAM",
      `No diagram type detected matching given configuration for text: ${body.slice(0, 200)}${unregisteredPluginHint()}`,
      { source: src, offset: start }
    );
  }
  /**
   * A first-party type's default layout (D534), for `preload`: `elk` for `flowchart-elk`,
   * `swimlane` for `swimlane`. The type only, never a plugin id (`flowchart` must not load ELK).
   */
  layoutOf(type) {
    return this.entries.find((x) => x.type === type)?.layout;
  }
  /** The loaded plugin for a detected type, if any. */
  plugin(id) {
    return this.#plugins.get(id);
  }
  #entryFor(typeOrId) {
    const match = (e) => e.type === typeOrId || e.id === typeOrId;
    const explicit = this.#external.find(match);
    if (explicit) return explicit;
    const first = this.entries.find((e) => e.type === typeOrId) ?? this.entries.find(match);
    if (first) return this.#replacementOf(first) ?? first;
    return this.replaced.get(typeOrId) ?? this.#discoveredFor(match);
  }
  /** Loads the plugin `id` (a plugin id or v12 type); undefined if it has no package. */
  async load(typeOrId) {
    const entry = this.#entryFor(typeOrId);
    const id = entry?.id;
    if (!entry || id === void 0 || !entry.load) return void 0;
    const have = this.#plugins.get(id);
    if (have) return have;
    let pending = this.#loading.get(id);
    if (!pending) {
      const owner = this.#entryFor(id);
      pending = entry.load().then((p) => {
        if (this.#entryFor(id) === owner) this.#plugins.set(id, p);
        return p;
      });
      this.#loading.set(id, pending);
      pending.catch(() => this.#loading.delete(id));
    }
    return pending;
  }
  /** Loads the plugin's own text hook or its lazy manifest entry (D76). */
  async loadAscii(typeOrId) {
    const entry = this.#entryFor(typeOrId);
    if (!entry?.id || entry.rowFormats?.includes("ascii") === false) return void 0;
    const slot = this.#asciiHooks.get(entry.id) ?? {};
    this.#asciiHooks.set(entry.id, slot);
    const [plugin, { loadAscii }] = await Promise.all([
      this.load(entry.id),
      import(cdnUrl("chunks/esm/mermaid-base-ascii-load-hook.mjs"))
    ]);
    return plugin && loadAscii(plugin, entry, slot, this.cellLayouts);
  }
  /** The loaded text-output hook of plugin `id`, if any. */
  ascii(id) {
    const plugin = this.#plugins.get(id);
    if (typeof plugin?.ascii === "function") return plugin.ascii.bind(plugin);
    return this.#asciiHooks.get(id)?.hook;
  }
  formats(typeOrId) {
    const entry = this.#entryFor(typeOrId);
    if (!entry?.id) return [];
    const plugin = this.#plugins.get(entry.id);
    const all = plugin?.formats ?? entry.formats;
    const row = entry.rowFormats;
    const declared = row ? all.filter((f) => row.includes(f)) : all;
    return plugin && typeof plugin.ascii !== "function" && !entry.loadAscii ? declared.filter((f) => f !== "ascii") : declared;
  }
  /** @internal Forgets what was loaded for `id`; an eager entry is ready again at once. */
  reset(id) {
    this.order = void 0;
    this.#plugins.delete(id);
    this.#loading.delete(id);
    this.#asciiHooks.delete(id);
    const now = this.#entryFor(id);
    if (!now?.eager) return void 0;
    this.#plugins.set(id, now.eager);
    return now.eager.ascii && now.eager[cellLayout] ? this.loadAscii(id) : void 0;
  }
  /** Checks one `registerPlugins` input; loads an extension's entry (its activation). */
  async #resolve(def) {
    const kind = kindOf(def);
    if (kind === "extension") return { extension: checkExtension(def) };
    if (kind === "layout") {
      checkLayout(def);
      return { layouts: [def] };
    }
    if (kind !== "manifest") {
      const isPlugin = kind === "plugin";
      return { diagram: diagramEntry(def, isPlugin) };
    }
    const manifestDef = def;
    const manifest = readManifest(manifestDef.manifest);
    const activation = manifest.plugin === "extension" && manifestDef.detector === void 0 ? manifestDef.load() : void 0;
    const [module, { resolveManifest }] = await Promise.all([
      activation,
      import(cdnUrl("chunks/esm/mermaid-base-manifest-loaders.mjs"))
    ]);
    return resolveManifest(manifest, manifestDef, module, { diagramEntry, checkExtension });
  }
  /** Synchronously registers one eager or lazy extension (and its config fragment) in explicit order. */
  registerExtension(ext) {
    const checked2 = checkExtension(ext);
    if (checked2.config !== void 0) this.#addFragment(checked2.config);
    const at = this.#explicitExtensions.findIndex((e) => e.id === checked2.id);
    if (at >= 0) this.#explicitExtensions[at] = checked2;
    else this.#explicitExtensions.push(checked2);
  }
  /**
   * Explicit third-party diagrams, detected after every first-party and discovered type
   * (ADR-6, D166), in call order. A first-party id or v12 type throws `TypeError` unless
   * `replace`, which puts the plugin in the slot of the first-party rows with that id or type.
   * Extensions join the hook order after the discovered ones ({@link extensions}).
   */
  async registerExternal(defs, lazyLoad, replace = false, diagramsOnly = false) {
    const flat = defs.flat();
    if (diagramsOnly) refuseNonDiagrams(flat);
    for (const def of flat) {
      const r = await this.#resolve(def);
      if ("layouts" in r) {
        this.registerLayouts(r.layouts);
        continue;
      }
      if ("extension" in r) {
        this.registerExtension(r.extension);
        continue;
      }
      const entry = r.diagram;
      const id = entry.id;
      if (this.#firstPartyNames.has(id)) {
        if (!replace)
          throw new TypeError(
            `"${id}" is a first-party diagram id or type; pass { replace: true } to replace it`
          );
        this.replaced.set(id, entry);
      } else {
        const at = this.#external.findIndex((e) => e.id === id);
        if (at >= 0) this.#external[at] = entry;
        else this.#external.push(entry);
      }
      const text = this.reset(id);
      if (text) await text;
      if (!entry.eager && !lazyLoad) await this.load(id);
    }
  }
  /** Extension hook order: discovered as handed over, then explicit in call order. */
  extensions() {
    const explicit = new Set(this.#explicitExtensions.map((e) => e.id));
    return [
      ...this.#discoveredExtensions.filter((d) => !explicit.has(d.value.id)).map((d) => d.value),
      ...this.#explicitExtensions
    ];
  }
  /**
   * The discovered list: diagrams detected after first-party, in the order they were handed
   * over (the order of `list`, call after call), whichever entry finishes loading first;
   * extensions loaded now; layouts registered lazily. Never throws. Whatever cannot be used
   * gives one `PLUGIN_SKIPPED` warning naming the package: a first-party id or type, an id or
   * layout name an entry handed over earlier holds (also when that entry registers later and
   * displaces it), a repeated entry, a bad manifest, a failing extension entry. A layout
   * package loses only its offending names.
   */
  async registerDiscovered(list) {
    const warnings = [];
    const skip = (pkg, reason) => void warnings.push({
      code: "PLUGIN_SKIPPED",
      message: `Plugin package "${pkg}" was skipped: ${reason}`,
      package: pkg
    });
    const known = this.#claimed;
    const claim = (key) => {
      if (known.has(key)) throw new TypeError("it was already discovered");
      known.add(key);
    };
    const first = this.#handed;
    this.#handed += list.length;
    const resolved = list.map((item) => {
      const { package: name, kind } = item;
      if (kind !== "plugin" || typeof name !== "string" || name === "") return void 0;
      const p = this.#resolveDiscovered(item.plugin);
      p.catch(() => void 0);
      return p;
    });
    for (const [i, item] of list.entries()) {
      const { package: name, kind } = item;
      const pkg = typeof name === "string" ? name : "";
      const from = { package: pkg, seq: first + i };
      try {
        if (pkg === "") throw new TypeError("it has no package name");
        if (kind !== "layout" && kind !== "plugin")
          throw new TypeError(`unknown kind ${JSON.stringify(kind)}`);
        if (item.kind === "layout") {
          if (typeof item.loader !== "function")
            throw new TypeError("its layout loader is missing");
          if (!Array.isArray(item.names) || item.names.length === 0)
            throw new TypeError("it names no layouts");
          const loaders = item.names.map((n) => ({ ...item, name: n }));
          this.#discoverLayouts(from, loaders, known, skip);
        } else {
          const text = this.#discoverPlugin(from, await resolved[i], claim, skip, known);
          if (text) await text;
        }
      } catch (e) {
        skip(pkg || "(unnamed)", why(e));
      }
    }
    return warnings;
  }
  /**
   * A discovered plugin, resolved; an extension whose id is registered explicitly is not
   * loaded at all (explicit beats discovered, silently, as for diagrams and layouts).
   */
  async #resolveDiscovered(def) {
    const id = extensionIdOf(def);
    if (id !== void 0 && this.#explicitExtensions.some((e) => e.id === id))
      return { explicit: id };
    return this.#resolve(def);
  }
  #placeDiscovered(list, from, kind, value, skip, beforePlace) {
    const id = value.id;
    const owner = list.find((d) => d.value.id === id);
    if (owner && owner.seq < from.seq)
      throw new TypeError(`${kind} "${id}" belongs to "${owner.package}"`);
    beforePlace?.();
    if (owner) skip(owner.package, `${kind} "${id}" belongs to "${from.package}"`);
    return [...list.filter((d) => d !== owner), { ...from, value }].sort(bySeq);
  }
  #discoverPlugin(from, r, claim, skip, known) {
    const pkg = from.package;
    if ("explicit" in r) return void claim(`${pkg}\0extension\0${r.explicit}`);
    if ("layouts" in r) {
      this.#discoverLayouts(from, r.layouts, known, skip);
      return;
    }
    if ("extension" in r) {
      const id2 = r.extension.id;
      claim(`${pkg}\0extension\0${id2}`);
      if (this.#explicitExtensions.some((e) => e.id === id2)) return;
      this.#discoveredExtensions = this.#placeDiscovered(
        this.#discoveredExtensions,
        from,
        "extension",
        r.extension,
        skip,
        () => r.extension.config !== void 0 && this.#addFragment(r.extension.config)
      );
      return;
    }
    const entry = r.diagram;
    const id = entry.id;
    claim(`${pkg}\0diagram\0${id}`);
    if (this.#firstPartyNames.has(id))
      throw new TypeError(`"${id}" is a first-party diagram id or type`);
    this.#discovered = this.#placeDiscovered(this.#discovered, from, "diagram", entry, skip);
    return this.reset(id);
  }
  /**
   * One package's layouts (a seam `layout` entry or a layout manifest): each name the package
   * may take is registered lazily; its config fragment joins when at least one name does.
   * Its extension runs on renders laid out by a name it holds, unless an explicit loader of
   * that name replaces it (with its own extension or none).
   */
  #discoverLayouts(from, loaders, known, skip) {
    const pkg = from.package;
    validateLayoutLoaders(loaders);
    for (const { name, loader, config, extension, supports } of loaders) {
      const key = `${pkg}\0layout\0${String(name)}`;
      const owner = this.#discoveredLayouts.find((d) => d.name === name);
      const reason = layoutConflict(name, known.has(key), owner, from.seq);
      if (reason !== void 0) {
        skip(pkg, reason);
        continue;
      }
      known.add(key);
      if (config !== void 0) this.#addFragment(config);
      if (extension?.config !== void 0) this.#addFragment(extension.config);
      if (owner) skip(owner.package, `layout "${name}" belongs to "${pkg}"`);
      this.#discoveredLayouts = [
        ...this.#discoveredLayouts.filter((d) => d !== owner),
        { ...from, name, value: loader, extension, supports }
      ];
      if (isElkName(name)) this.#elkRegistered = true;
      if (!this.#layoutLoaders.has(name)) this.#forgetLayout(name);
    }
  }
  #forgetLayout(name) {
    this.#layouts.delete(name);
    this.#layoutLoading.delete(name);
  }
  /**
   * Explicit layout loaders (R-LAYOUT-2); they win over discovered ones of the same name.
   * Returns whether any brought an extension.
   */
  registerLayouts(loaders) {
    let hooked = false;
    for (const l of loaders) {
      if (l.extension !== void 0) {
        checkLayoutExtension(l.extension);
        hooked = true;
      }
    }
    for (const l of loaders) {
      if (l.config !== void 0) this.#addFragment(l.config);
      if (l.extension?.config !== void 0) this.#addFragment(l.extension.config);
    }
    for (const l of loaders) {
      if (NOT_ENGINES.has(l.name)) continue;
      this.#layoutLoaders.set(l.name, l);
      if (isElkName(l.name)) this.#elkRegistered = true;
      this.#forgetLayout(l.name);
    }
    return hooked;
  }
  /**
   * The registered or discovered layout `name`, an explicit loader first: its extension (D174)
   * and what it supports (D784). First-party engines have none.
   */
  layoutEntry(name) {
    return this.#layoutLoaders.get(name) ?? this.#discoveredLayouts.find((d) => d.name === name);
  }
  #layoutLoader(name) {
    return this.#layoutLoaders.get(name)?.loader ?? this.#discoveredLayouts.find((d) => d.name === name)?.value ?? LAZY_LAYOUTS.get(name) ?? this.#lazyParts?.[name];
  }
  /**
   * The engine for a `layout` name: `ready` when loaded, `missing` when registered but not
   * loaded, `unknown` when nobody registered it, `elk` for an ELK name while no ELK engine
   * is registered at all, and `tidy-tree` for `tidy-tree` when no loader is registered (D888).
   * For the last three the diagram's own default stands in (D282, D888), else the built-in
   * engine. `need` is the engine to load first. A lazy first-party engine is `unknown` to a
   * diagram whose default it is not (D285), except those in `PEER_LAYOUTS` (D502).
   */
  layout(name, own2) {
    const found = this.#find(name, name === own2?.default);
    if (found.state === "ready" || found.state === "missing" || !own2 || own2.default === name)
      return found;
    const standIn = this.#find(own2.default, true);
    return { ...standIn, state: found.state, standIn: own2.default };
  }
  #find(name, declares) {
    const loader = this.#layoutLoader(name);
    if (NOT_ENGINES.has(name) || !declares && !PEER_LAYOUTS.has(name) && loader !== void 0 && loader === LAZY_LAYOUTS.get(name))
      return { engine: layered3, state: "unknown" };
    const engine = this.#layouts.get(name);
    if (engine) return { engine, state: "ready" };
    if (loader) return { engine: layered3, state: "missing", need: name };
    if (builtIn(name)) return { engine: layered3, state: "ready" };
    if (isElkName(name) && !this.#elkRegistered) return { engine: layered3, state: "elk" };
    if (name === "tidy-tree") return { engine: layered3, state: "tidy-tree" };
    if (name === "grid") return { engine: layered3, state: "grid" };
    return { engine: layered3, state: "unknown" };
  }
  /**
   * The part of `plugin`'s drawing that layout `name` brings (`layoutParts`, flowchart's
   * swimlane lanes, #601): its name, and the part once loaded. A render hands the part on only
   * when `name` itself laid it out (ready, no stand-in). First-party only (#651): the part is
   * mermaid's own `flowchartLanes` (never an engine, nor any other name), and only with
   * mermaid's own engine `name`, not a loader registered under it.
   */
  layoutPart(plugin, name) {
    const part2 = this.#layoutLoaders.has(name) || plugin.layoutParts?.get(name);
    return part2 === "flowchartLanes" && this.#lazyParts?.[part2] ? [part2, this.#layouts.get(part2)] : [];
  }
  /** Core's line-hop step (D537), part of core since D672. */
  hops = lineHops;
  /** Loads `name` once; an engine whose loader was replaced while it loaded is dropped. */
  loadLayout(name) {
    const loader = this.#layoutLoader(name);
    if (!loader || this.#layouts.has(name)) return Promise.resolve();
    const inflight = this.#layoutLoading.get(name);
    if (inflight?.loader === loader) return inflight.pending;
    const pending = loader().then((m) => {
      const engine = unwrap(m);
      if (typeof engine !== "function") throw new TypeError(`Layout "${name}" loaded no engine`);
      if (this.#layoutLoader(name) === loader) this.#layouts.set(name, engine);
    }).finally(() => {
      if (this.#layoutLoading.get(name)?.pending === pending) this.#layoutLoading.delete(name);
    });
    this.#layoutLoading.set(name, { loader, pending });
    return pending;
  }
};
function diagramEntry(def, isPlugin, loadAscii) {
  checkDiagram(def, isPlugin);
  const load = isPlugin ? () => Promise.resolve(def) : async () => unwrap(await def.loader());
  return {
    type: def.id,
    id: def.id,
    formats: def.formats ?? ["svg"],
    detect: (_firstParty, clean2, config) => def.detector(clean2(), config),
    load,
    ...isPlugin ? { eager: def } : {},
    ...loadAscii ? { loadAscii } : {}
  };
}

export {
  MAX_STEPS,
  DEFAULT_LIMITS,
  LIMIT_CODES,
  LimitError,
  resolveLimits,
  checkSource,
  checkLimit,
  checkDepth,
  TAB,
  LF,
  CR,
  SPACE,
  BANG,
  DQUOTE,
  HASH,
  PERCENT,
  AMP,
  APOSTROPHE,
  LPAREN,
  RPAREN,
  STAR,
  PLUS,
  COMMA,
  DASH,
  DOT,
  SLASH,
  DIGIT_0,
  COLON,
  SEMI,
  LT,
  EQUALS,
  GT,
  QUESTION,
  AT,
  LBRACKET,
  BACKSLASH,
  RBRACKET,
  CARET,
  UNDERSCORE,
  BACKTICK,
  LOWER_A,
  LOWER_C,
  LOWER_D,
  LOWER_E,
  LOWER_G,
  LOWER_H,
  LOWER_O,
  LOWER_S,
  LOWER_V,
  LOWER_X,
  LBRACE,
  PIPE,
  RBRACE,
  TILDE,
  ASCII_MAX,
  HIGH_SURROGATE_FIRST,
  HIGH_SURROGATE_LAST,
  LOW_SURROGATE_FIRST,
  LOW_SURROGATE_LAST,
  scanWhile,
  lineEnd,
  newlineAt,
  isSpace,
  isDigit,
  isLetter,
  isWord,
  isBlank,
  Diagnostics,
  formatExpected,
  formatList,
  clampDiagnosticEof,
  LineIndex,
  formatDiagnostic,
  MermaidError,
  NotLoadedError,
  UnsupportedFormatError,
  errorFromDiagnostics,
  num,
  LINK_TARGETS,
  pathBuilder,
  translate,
  rotate,
  scale,
  transforms,
  parseColor,
  rgbToHsl,
  shiftHsl,
  hslToRgb,
  formatColor,
  luminance,
  contrastRatio,
  composite,
  RE_LENGTH,
  RE_NUMBER,
  declarationValue,
  isSafeStyleValue,
  fontFamilyValue,
  checkColor,
  checkCssColor,
  checkFilter,
  checkLength,
  px,
  BLEND_MODES,
  PROPERTIES,
  styleText,
  styleScope,
  reducedMotionStyle,
  themeStyleSheet,
  writeFragment,
  series,
  TAILWIND_400,
  TAILWIND_300,
  SERIES_TINTS,
  BASE_SERIES,
  BASE_PLOT,
  paletteSlots,
  BASE_SECONDARY,
  INVERTED_SCALE,
  LABEL_SCALE,
  hueSources,
  darkenedScale,
  gitSources,
  gitPalettes,
  PALETTE_LIMIT,
  checkPalette,
  createTheme,
  DEFAULT_FONT_FAMILY,
  REDUX_FONT_FAMILY,
  resolveFontFamily,
  familyNames,
  NEO_ARROWHEADS,
  REDUX_PADDING,
  NEO_GIT,
  NEO_GIT_DARK_MODE,
  REDUX_SERIES,
  setDefaultBase,
  cdnUrl,
  withCdnBase,
  DEFAULT_THEME,
  resolveThemeName,
  loadTheme,
  loadedTheme,
  renderErrorSvg,
  MAX_BLOCK_DEPTH,
  openerRange,
  tooDeep,
  DEFAULT_SCHEMES,
  resolveSecurityLevel,
  RE_SCHEME,
  RE_NETWORK_PATH,
  decodePercent,
  RE_MARKUP,
  isImageDataUrl,
  embeddedSvg,
  stageStart,
  stageEnd,
  drawDiagram,
  drawText,
  HookRunner,
  readManifest,
  INTEGRATOR_ONLY_KEYS,
  resolveText,
  isYamlMap,
  isSpaceOrBreak,
  isSeqItem,
  splitKey,
  stripComment,
  leading,
  trimBlanks,
  YamlReader,
  parseYaml,
  preprocess,
  diagramStart,
  firstPartyDetects,
  dataAstOf,
  parseStep,
  fullParse,
  sectionOf,
  AnalysisCache,
  isPlain,
  mergeInto,
  optionsKey,
  defaultIdPrefix,
  snapshot,
  Overlays,
  directiveConfig,
  SiteConfigs,
  textConfig,
  why,
  toMermaidError,
  unsupportedDiagram,
  cloneWarning,
  toWarning,
  PLACEHOLDER,
  MAX_BOXES,
  INLINE_LIMIT,
  inlineSpans,
  Style,
  SMALLER,
  markMonotone,
  isMonotoneMeasurer,
  builtInRow,
  glyphEnd,
  unitsWidth,
  SLICE,
  UNITS,
  tableMeasurerWith,
  tableMeasurer,
  pxProfile,
  cellProfile,
  fromPx,
  OUTWARD,
  rectOf,
  hits,
  grow,
  V12_SPACING,
  layered3 as layered,
  endLabels,
  growRect,
  layoutTitles,
  cellLayout,
  layoutForUnits,
  builtIn,
  layoutName,
  isElkName,
  Registry
};
