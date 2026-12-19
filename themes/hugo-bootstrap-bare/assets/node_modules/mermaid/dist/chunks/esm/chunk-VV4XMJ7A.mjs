import {
  SameLineTracker,
  abortStatement,
  excerpt,
  expectedMessage,
  lineTokens,
  nextLineStart,
  strayBlankExtra
} from "./chunk-PSFLM6N7.mjs";
import {
  RuleLexer,
  isBreak,
  textProbeMode
} from "./chunk-T4GDGNTR.mjs";
import {
  accDescrValue,
  accTitleValue,
  titleValue
} from "./chunk-DVTCHOR2.mjs";
import {
  ampEntities
} from "./chunk-XFU5HYIT.mjs";
import {
  TokenParser,
  mentionId,
  tokenRange
} from "./chunk-JDRM4BCB.mjs";
import {
  rawConfigNumber,
  shownValue,
  useMaxWidth
} from "./chunk-KES5AG7G.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  STOP2 as STOP,
  cook,
  dropAt,
  foundText,
  idEscaper,
  kindSet,
  localOffset,
  sourceView,
  tagQuotes
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  COLON,
  DASH,
  DQUOTE,
  HASH,
  PERCENT,
  RPAREN,
  SEMI,
  SPACE,
  TAB,
  UNDERSCORE,
  checkDepth,
  checkLimit,
  isBlank,
  isLetter,
  isSpace,
  isWord,
  lineEnd,
  newlineAt,
  preprocess,
  scanWhile
} from "./chunk-MY6BSTRB.mjs";

// diagram-treeview/src/model.ts
function highlighted(node) {
  return node?.cssClass === "highlight";
}

// diagram-treeview/src/parser/convert.ts
function trimBlanksEnd(text) {
  let e = text.length;
  while (e > 0 && isBlank(text.charCodeAt(e - 1))) e--;
  return text.slice(0, e);
}
function indentValue(image) {
  return image.length;
}
function quotedValue(image) {
  return image.slice(1, -1);
}
function bareValue(image) {
  return trimBlanksEnd(image);
}
function classValue(image) {
  return image.trim().slice(3).trim();
}
function iconValue(image) {
  const t = image.trim();
  return t.substring(5, t.length - 1);
}
function descValue(image) {
  return image.trim().slice(2).trim();
}
function nodeName(converted) {
  const directory = converted.endsWith("/");
  return { name: directory ? converted.slice(0, -1) : converted, directory };
}
function markdownName(name) {
  return name.length >= 2 && /^`[^`]*`$/.test(name);
}
function writtenName(name, directory) {
  return directory ? `${name}/` : name;
}
function nodeIcon(converted) {
  return converted === "" ? "none" : converted;
}
var TITLE = "title";
var ACC_TITLE = "accTitle";
var ACC_DESCR = "accDescr";

// diagram-treeview/src/parser/text.ts
function entityAt(text, i) {
  if (text.charCodeAt(i) !== HASH) return -1;
  let j = i + 1;
  while (j < text.length && isWord(text.charCodeAt(j))) j++;
  return j > i + 1 && text.charCodeAt(j) === SEMI ? j + 1 : -1;
}
function numericEntity(text, i, end) {
  return /^\d+$/.test(text.slice(i + 1, end - 1));
}
function grow(a, b, size) {
  const copy = (x) => {
    const y = new x.constructor(size);
    y.set(x.subarray(0, Math.min(x.length, size)));
    return y;
  };
  return [copy(a), copy(b)];
}

// diagram-treeview/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var HEADER = "treeView";
var HEADER_BETA = "treeView-beta";
var HEADERS = [HEADER_BETA, HEADER];
var isHeaderLine = (trimmed) => trimmed === HEADER || trimmed === HEADER_BETA;
var T = {
  /**
   * `treeView-beta` followed by `%%`, a `\s` character or the end. Its longer alternative is
   * the bare name, so `treeView-beta   ` (trailing blanks) is a bare name.
   */
  TreeViewBeta: F,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 1,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 2,
  /** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
  Title: F + 3,
  /** Blanks, `:::`, blanks and a class name (`[A-Za-z_][\w-]*`). */
  ClassAnnotation: F + 4,
  /** Blanks and `icon(…)`: `[\w-]*`, optionally `:` and `[\w-]+`, then `)`. */
  IconAnnotation: F + 5,
  /** Blanks, `##` and the rest of the line. */
  DescAnnotation: F + 6,
  /** A run of blanks (`[ \t]+`), anywhere: v12's skipped WS never matches. */
  Indentation: F + 7,
  /** `"…"` or `'…'`: no escapes, may span lines. */
  QuotedName: F + 8,
  /**
   * A name: a character that is not a blank, a line break or a quote (and no `:::`, `icon(`
   * or `##` there), then everything up to the line end or a blank run before an annotation.
   */
  BareName: F + 9
};
var TREEVIEW_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive);
var LANGIUM_NAMES = {
  [T.TreeViewBeta]: "treeView-beta",
  [T.AccDescr]: "ACC_DESCR",
  [T.AccTitle]: "ACC_TITLE",
  [T.Title]: "TITLE",
  [T.ClassAnnotation]: "CLASS_ANNOTATION",
  [T.IconAnnotation]: "ICON_ANNOTATION",
  [T.DescAnnotation]: "DESC_ANNOTATION",
  [T.Indentation]: "INDENTATION",
  [T.QuotedName]: "QUOTED_NAME",
  [T.BareName]: "BARE_NAME",
  [Kind.Newline]: "NL",
  [Kind.Comment]: "ML_COMMENT",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-treeview/src/parser/box.ts
var TAB_WIDTH = 4;
var INDENT_UNIT = 4;
var DEFAULT_WIDTH = 4;
var PLACEHOLDER_EXTRA = 2;
var NUMERIC_PLACEHOLDER_EXTRA = 3;
var isDash = (c) => c === 9472 || c === 9473;
var isVertical = (c) => c === 9474 || c === 9475;
var isBranch = (c) => c === 9492 || c === 9495 || c === 9500 || c === 9507;
var isGlyph = (c) => isDash(c) || isVertical(c) || isBranch(c);
var COMMENT_LINE = /^\s*%%/;
var METADATA_LINE = /^\s*(title[\t ]|accTitle[\t ]*:|accDescr[\t ]*[:{])/;
var NONE = { kind: "none" };
var MESSAGES = {
  "empty-node": "Empty node \u2014 expected a filename or directory name after the box-drawing prefix",
  indent: "Unexpected indentation without box-drawing characters. In box-drawing format, use \u251C\u2500\u2500 or \u2514\u2500\u2500 prefixes for indented nodes."
};
function boxDrawing(text, from) {
  let glyph = from;
  while (glyph < text.length && !isGlyph(text.charCodeAt(glyph))) glyph++;
  if (glyph >= text.length) return NONE;
  const lines = splitLines(text, from);
  const at = (l) => text.slice(l.start, l.end);
  const header = lines.findIndex((l) => isHeaderLine(at(l).trim()));
  if (header < 0) return NONE;
  const width = segmentWidth(lines.slice(header + 1).map(at));
  if (width === 0) return NONE;
  const out = new Output(text, text.length - from);
  let previous;
  const keep = (l) => {
    if (previous) out.lineBreak(previous.end, previous.next);
    previous = l;
  };
  const errors = [];
  const fail = (code, i, l, point) => {
    errors.push({
      code,
      message: MESSAGES[code],
      line: i + 1,
      start: l.start,
      end: l.end,
      at: point
    });
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const line = at(l);
    if (i <= header || passes(line)) {
      keep(l);
      out.copy(l.start, l.end);
      continue;
    }
    if (decoration(line)) continue;
    const branch = branchColumn(line);
    if (branch) {
      const content = branchContent(line, branch.index, l.start);
      if (!content) {
        fail("empty-node", i, l, l.start + branch.index);
        continue;
      }
      keep(l);
      const depth = Math.round(branch.col / width) + 1;
      out.indent(INDENT_UNIT * depth, l.start, (content.map[0] ?? l.start + 1) - 1);
      out.mapped(content.text, content.map);
      continue;
    }
    const kind = glyphs(line);
    if (kind === "only") continue;
    if (kind === "none" && isSpace(line.charCodeAt(0))) {
      fail("indent", i, l, l.start);
      continue;
    }
    keep(l);
    out.copy(l.start, l.end);
  }
  const [first, ...rest] = errors;
  if (first) return { kind: "error", errors: [first, ...rest], rewrite: out.finish() };
  return { kind: "rewrite", rewrite: out.finish() };
}
function segmentWidth(lines) {
  let boxed = false;
  let width = 0;
  for (const line of lines) {
    if (passes(line) || decoration(line)) continue;
    if (!boxed) boxed = glyphs(line) !== "none";
    if (width === 0) {
      const col = branchColumn(line)?.col ?? 0;
      if (col > 0) width = col;
    }
    if (boxed && width > 0) break;
  }
  if (!boxed) return 0;
  return width === 0 ? DEFAULT_WIDTH : width;
}
function splitLines(text, from) {
  const n = text.length;
  const lines = [];
  for (let s = from; ; ) {
    const e = lineEnd(text, s);
    if (e >= n) {
      lines.push({ start: s, end: n, next: n }, { start: n, end: n, next: n });
      return lines;
    }
    const next = e + newlineAt(text, e);
    lines.push({ start: s, end: e, next });
    s = next;
  }
}
function passes(line) {
  return line.trim() === "" || COMMENT_LINE.test(line) || METADATA_LINE.test(line);
}
function decoration(line) {
  for (let j = 0; j < line.length; j++) {
    const c = line.charCodeAt(j);
    if (!isSpace(c) && !isVertical(c)) return false;
  }
  return line.length > 0;
}
function glyphs(line) {
  let only = true;
  let some = false;
  for (let j = 0; j < line.length; j++) {
    const c = line.charCodeAt(j);
    if (isGlyph(c)) some = true;
    else if (!isSpace(c)) only = false;
  }
  if (!some) return "none";
  return only ? "only" : "some";
}
function branchColumn(line) {
  let col = 0;
  for (let j = 0; j < line.length; j++) {
    const c = line.charCodeAt(j);
    if (isBranch(c)) return { index: j, col };
    if (c === TAB) {
      col += TAB_WIDTH;
      continue;
    }
    const end = entityAt(line, j);
    if (end > 0) {
      const extra = numericEntity(line, j, end) ? NUMERIC_PLACEHOLDER_EXTRA : PLACEHOLDER_EXTRA;
      col += end - j + extra;
      j = end - 1;
      continue;
    }
    col++;
  }
  return void 0;
}
function branchContent(line, index, lineStart) {
  let j = index + 1;
  while (j < line.length && isDash(line.charCodeAt(j))) j++;
  while (j < line.length && (line.charCodeAt(j) === SPACE || line.charCodeAt(j) === TAB)) j++;
  let e = line.length;
  while (e > j && isSpace(line.charCodeAt(e - 1))) e--;
  if (e <= j) return void 0;
  let text = "";
  const map = [];
  for (let k = j; k < e; k++) {
    if (line.charCodeAt(k) === TAB) {
      text += " ".repeat(TAB_WIDTH);
      for (let t = 0; t < TAB_WIDTH; t++) map.push(lineStart + k);
    } else {
      text += line[k];
      map.push(lineStart + k);
    }
  }
  return { text, map };
}
var Output = class {
  constructor(input, capacity) {
    this.input = input;
    const size = Math.max(16, capacity + (capacity >> 1));
    this.first = new Uint32Array(size);
    this.last = new Uint32Array(size);
  }
  parts = [];
  n = 0;
  first;
  last;
  /** `[start, end)` of the input, as it is. */
  copy(start, end) {
    this.reserve(end - start);
    for (let i = start; i < end; i++) this.put(i, i);
    this.parts.push(this.input.slice(start, end));
  }
  /** `count` spaces standing for the input `[first, last]` (a box prefix). */
  indent(count, first, last) {
    this.reserve(count);
    for (let k = 0; k < count; k++) this.put(first, last);
    this.parts.push(" ".repeat(count));
  }
  /** `text`, character `k` standing for the input offset `map[k]`. */
  mapped(text, map) {
    this.reserve(text.length);
    for (const m of map) this.put(m, m);
    this.parts.push(text);
  }
  /** `\n` standing for the input line break `[end, next)`. */
  lineBreak(end, next) {
    this.reserve(1);
    this.put(end, Math.max(end, next - 1));
    this.parts.push("\n");
  }
  finish() {
    return {
      text: this.parts.join(""),
      first: this.first.slice(0, this.n),
      last: this.last.slice(0, this.n)
    };
  }
  put(first, last) {
    this.first[this.n] = first;
    this.last[this.n] = last;
    this.n++;
  }
  reserve(more) {
    if (this.n + more <= this.first.length) return;
    [this.first, this.last] = grow(
      this.first,
      this.last,
      Math.max(this.first.length * 2, this.n + more)
    );
  }
};

// diagram-treeview/src/parser/lexer.ts
var ICON = "icon(";
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  trivia: TREEVIEW_TRIVIA,
  charsPerToken: 4,
  trim: false
};
var isNameStart = (c) => isLetter(c) || c === UNDERSCORE;
var isNameChar = (c) => isWord(c) || c === DASH;
function lex(src, from, view) {
  const viewText = view.mask ? tagQuotes(view) : view.text;
  let p = localOffset(view, from);
  while (p < viewText.length && isSpace(viewText.charCodeAt(p))) p++;
  return new TreeViewLexer(src, from, view, boxDrawing(viewText, p), viewText, p).lexed();
}
var TreeViewLexer = class extends RuleLexer {
  /**
   * @param viewText - The view's text, tag quotes turned.
   * @param p - Where the body starts in `viewText`, after its leading blanks.
   */
  constructor(src, from, view, box, viewText, p) {
    const rewrite = box.kind === "none" ? void 0 : box.rewrite;
    const text = rewrite ? rewrite.text.slice(0, -1) : viewText;
    super(src, from, { ...view, text, mask: void 0 }, OPTIONS);
    this.from = from;
    this.view = view;
    this.box = box;
    this.rewrite = rewrite;
    this.p = rewrite ? 0 : p;
    const capacity = (this.len - this.p >> 2) + 8;
    this.starts = new Int32Array(capacity);
    this.ends = new Int32Array(capacity);
  }
  rewrite;
  /** Each token's start and end in the lexed text, -1 for a removed span. */
  starts;
  ends;
  count = 0;
  lexed() {
    this.lexAll();
    const tokens = this.w.finish(this.src);
    this.record(-1, -1);
    const { src, view, rewrite, starts, ends, len } = this;
    const fromRewrite = (r, s, e) => ampEntities(r.text.slice(s, Math.min(e, len)));
    return {
      tokens,
      box: this.box,
      text: (j) => {
        const s = starts[j] ?? -1;
        if (rewrite && s >= 0) return fromRewrite(rewrite, s, ends[j] ?? s);
        return cook(src, tokens.start[j] ?? 0, tokens.end[j] ?? 0, view);
      },
      before: (j) => {
        if (rewrite) return fromRewrite(rewrite, 0, Math.max(0, starts[j] ?? 0));
        return cook(src, this.from, tokens.start[j] ?? 0, view).trimStart();
      },
      source: (v) => this.offsets ? this.offsets.source(v) : v
    };
  }
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const { text } = this;
    const c = text.charCodeAt(p);
    const header = this.matchHeader(p);
    if (header >= 0) return header;
    const blank = isBlank(c);
    const q = blank ? this.blanks(p) : p;
    let e = this.accessibilityAt(q);
    if (e < 0 && blank) e = this.annotation(q);
    if (e < 0 && blank) e = this.match(T.Indentation, q);
    if (e < 0 && (c === DQUOTE || c === APOSTROPHE)) e = this.quoted(p, c);
    if (e < 0 && c === PERCENT && text.charCodeAt(p + 1) === PERCENT) {
      e = this.match(Kind.Comment, lineEnd(this.text, p + 2));
    }
    if (e < 0 && isBreak(c)) e = this.match(Kind.Newline, p + newlineAt(text, p));
    if (e < 0) {
      const bare = this.bareName(p);
      if (bare > p) e = this.match(T.BareName, bare);
    }
    return e;
  }
  /**
   * `treeView-beta(?:(?=%%)|(?!\S))` anywhere, or bare `treeView(?:(?=%%)|(?!\S))` at the
   * diagram start only (D946), each giving way to a longer bare name.
   */
  matchHeader(p) {
    const { text } = this;
    let word;
    if (text.startsWith(HEADER_BETA, p)) word = HEADER_BETA;
    else if (!this.seenToken && text.startsWith(HEADER, p)) word = HEADER;
    if (word === void 0) return -1;
    const e = p + word.length;
    const d = text.charCodeAt(e);
    if (e >= this.n || isSpace(d) || d === PERCENT && text.charCodeAt(e + 1) === PERCENT) {
      const bare = this.bareName(p);
      return bare > e ? this.match(T.BareName, bare) : this.match(T.TreeViewBeta, e);
    }
    return -1;
  }
  // --- Rules --------------------------------------------------------------------------------
  /**
   * CLASS_ANNOTATION, ICON_ANNOTATION and DESC_ANNOTATION at `q`, the end of the blank run
   * before it: `:::[ \t]*[A-Za-z_][\w-]*`, `icon\([\w-]*(?::[\w-]+)?\)`, `##[^\n\r]*`.
   */
  annotation(q) {
    const { text } = this;
    const c = text.charCodeAt(q);
    if (c === COLON && text.startsWith(":::", q)) {
      const r = this.blanks(q + 3);
      if (!isNameStart(text.charCodeAt(r))) return -1;
      return this.match(T.ClassAnnotation, this.nameChars(r + 1));
    }
    if (text.startsWith(ICON, q)) {
      let r = this.nameChars(q + ICON.length);
      if (text.charCodeAt(r) === COLON) {
        const s = this.nameChars(r + 1);
        if (s > r + 1) r = s;
      }
      return text.charCodeAt(r) === RPAREN ? this.match(T.IconAnnotation, r + 1) : -1;
    }
    if (c === HASH && text.charCodeAt(q + 1) === HASH) {
      return this.match(T.DescAnnotation, lineEnd(this.text, q + 2));
    }
    return -1;
  }
  /** QUOTED_NAME: `"[^"]*"` or `'[^']*'`; a failed scan leaves no quote of its kind after. */
  quoted(p, quote) {
    const close = this.text.indexOf(String.fromCharCode(quote), p + 1);
    return close < 0 ? -1 : this.match(T.QuotedName, close + 1);
  }
  /**
   * BARE_NAME's end from `p`, or `p` when none starts there:
   * `(?!:::|icon\(|##)[^ \t\n\r"'](?:(?![ \t]+:::[ \t]*[A-Za-z_]|[ \t]+icon\(|[ \t]+##)[^\n\r])*`.
   * The lookahead holds at every blank of a run or at none (it reads past the whole run), so it
   * is checked once per run.
   */
  bareName(p) {
    const { text, n } = this;
    const c = text.charCodeAt(p);
    if (p >= this.len || isBlank(c) || isBreak(c) || c === DQUOTE || c === APOSTROPHE) return p;
    if (this.annotationAt(p)) return p;
    let j = p + 1;
    while (j < n) {
      const d = text.charCodeAt(j);
      if (isBreak(d)) break;
      if (isBlank(d)) {
        const k = this.blanks(j);
        if (this.annotationAt(k, true)) break;
        j = k;
        continue;
      }
      j++;
    }
    return j;
  }
  /**
   * Whether an annotation starts at `k`: `:::`, `icon(` or `##`; after a blank run (`run`)
   * the `:::` needs `[ \t]*[A-Za-z_]` after it.
   */
  annotationAt(k, run = false) {
    const { text } = this;
    const c = text.charCodeAt(k);
    if (c === COLON && text.startsWith(":::", k)) {
      return !run || isNameStart(text.charCodeAt(this.blanks(k + 3)));
    }
    if (c === HASH) return text.charCodeAt(k + 1) === HASH;
    return text.startsWith(ICON, k);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The end of the run of `[\w-]` from `q`. */
  nameChars(q) {
    return scanWhile(this.text, q, isNameChar);
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** Source offset of the first source character `text[i]` stands for. */
  sourceStart(i) {
    if (i >= this.len) return this.src.length;
    const v = this.rewrite ? this.rewrite.first[i] ?? 0 : i;
    return this.offsets ? this.offsets.source(v) : v;
  }
  /** Source offset of the last source character `text[i]` stands for. */
  sourceLast(i) {
    const v = this.rewrite ? this.rewrite.last[i] ?? 0 : i;
    return this.offsets ? this.offsets.source(v) : v;
  }
  /** Write the removed spans that start before `at` (a source offset) as trivia. */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      if (h.kind === "comment") this.push(Kind.Comment, h.start, h.end, -1, -1);
      else if (h.kind === "directive") this.push(Kind.Directive, h.start, h.end, -1, -1);
    }
  }
  /** Write the token `text[s, e)` with its source range. */
  emit(kind, s, e) {
    const a = this.sourceStart(s);
    const last = Math.min(e, this.len);
    let b = last > s ? this.sourceLast(last - 1) + 1 : a;
    if (b < a) b = a;
    if (this.holes.length > 0) {
      this.trivia(a);
      if (b > a) b = dropAt(this.holes, this.hole, b);
    }
    this.push(kind, a, b, s, e);
  }
  push(kind, a, b, s, e) {
    this.w.push(kind, a, b);
    this.record(s, e);
  }
  /** Keep a token's start and end in {@link text} (-1 for a removed span). */
  record(s, e) {
    if (this.count === this.starts.length) {
      [this.starts, this.ends] = grow(this.starts, this.ends, this.count * 2 + 8);
    }
    this.starts[this.count] = s;
    this.ends[this.count] = e;
    this.count++;
  }
};

// diagram-treeview/src/parser/normalise.ts
var escapeName = idEscaper("%/@");
function buildTree(nodes) {
  const roots = [];
  const all = [];
  const stack = [];
  const paths = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    while (stack.length > 0 && n.level <= (stack[stack.length - 1]?.level ?? -1)) stack.pop();
    const parent = stack[stack.length - 1];
    const path = parent ? `${parent.path}/${escapeName(n.name)}` : escapeName(n.name);
    const count = (paths.get(path) ?? 0) + 1;
    paths.set(path, count);
    n.id = count === 1 ? `node:${path}` : `node:${path}@${count}`;
    n.depth = stack.length;
    const m = {
      name: n.name,
      directory: n.directory,
      depth: n.depth,
      level: n.level,
      children: [],
      astId: n.id,
      range: Object.freeze({ ...n.range })
    };
    if (n.markdown) m.markdown = true;
    if (n.icon !== void 0) m.icon = nodeIcon(n.icon);
    if (n.cssClass) m.cssClass = n.cssClass;
    if (n.description) m.description = n.description;
    (parent ? parent.m.children : roots).push(m);
    all.push(m);
    stack.push({ m, level: n.level, path });
  }
  for (let i = all.length - 1; i >= 0; i--) {
    const m = all[i];
    Object.freeze(m.children);
    Object.freeze(m);
  }
  return { nodes: all, roots };
}
function normalise(parts) {
  const { nodes, roots } = buildTree(parts.nodes);
  const model = {
    roots: Object.freeze(roots),
    nodes: Object.freeze(nodes),
    accTitle: parts.accTitle,
    accDescr: parts.accDescr
  };
  if (parts.title !== "") {
    model.title = parts.title;
    if (parts.titleAstId !== void 0) model.titleAstId = parts.titleAstId;
  } else if (parts.frontMatterTitle !== void 0 && parts.frontMatterTitle !== "") {
    model.title = parts.frontMatterTitle;
  }
  return model;
}

// diagram-treeview/src/parser/parser.ts
var TREEVIEW_NODES_ON_ONE_LINE = "TREEVIEW_NODES_ON_ONE_LINE";
var TREEVIEW_TRAILING_BLANK = "TREEVIEW_TRAILING_BLANK";
var TREEVIEW_ANNOTATION_NEXT_LINE = "TREEVIEW_ANNOTATION_NEXT_LINE";
var TREEVIEW_NAME_READ_AS_TITLE = "TREEVIEW_NAME_READ_AS_TITLE";
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var NAME = [T.QuotedName, T.BareName];
var ANNOTATION = [T.ClassAnnotation, T.IconAnnotation, T.DescAnnotation];
var DOC_NEXT = [...TEXT, T.Indentation, ...NAME, Kind.EOF];
var NODE_NEXT = [T.Indentation, ...NAME, Kind.EOF];
var AFTER_BLANK = [...NAME, ...TEXT];
var PROBE_FOLLOWS = /* @__PURE__ */ kindSet(T.Indentation, T.QuotedName, T.IconAnnotation);
var TEXT_STATEMENTS = {
  [T.Title]: { type: "Title", word: TITLE, value: titleValue },
  [T.AccTitle]: { type: "AccTitle", word: ACC_TITLE, value: accTitleValue },
  [T.AccDescr]: { type: "AccDescr", word: ACC_DESCR, value: accDescrValue }
};
var probeMode = /* @__PURE__ */ textProbeMode({
  texts: TEXT_STATEMENTS,
  accDescr: T.AccDescr,
  string: T.QuotedName,
  other: (src, kind, start, _end, o) => {
    if (kind !== T.DescAnnotation) return void 0;
    return o >= src.indexOf("##", start) + 2 ? "description" : "INITIAL";
  }
});
var EXPECTED = new ExpectedTable([
  ["`treeView` (or `treeView-beta`)", [T.TreeViewBeta]],
  ['a name (`index.js`, `src/` or `"my file"`)', NAME],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["the end of the text", [Kind.EOF]]
]);
var MARKS = [":::", "##", "icon("];
var MARK_EXAMPLE = {
  ":::": ":::highlight",
  "##": "## notes",
  "icon(": "icon(file)"
};
var bySource = (x, y) => x.range.start - y.range.start;
function parseTreeView(src, options = {}) {
  return new TreeViewParser(src, options).parse();
}
var TreeViewParser = class extends TokenParser {
  constructor(src, opts) {
    super(src);
    this.opts = opts;
    const pre = this.pre = opts.preprocessed ?? preprocess(src);
    if (!opts.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    const view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    this.lexed = lex(src, pre.bodyStart, view);
    this.tokens = this.t = lineTokens(this.lexed.tokens);
    this.sameLine = new SameLineTracker(
      this.t,
      this.st.diagnostics,
      TREEVIEW_NODES_ON_ONE_LINE,
      "node",
      (j) => this.found(j)
    );
    if (opts.probe !== void 0) {
      const tokens = this.lexed.tokens;
      const probe = this.probe = new Probe(src, opts.probe, PROBE_FOLLOWS);
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(tokens);
      probe.lexed(probe.offset, probe.offset, probeMode(src, tokens, probe.offset));
    }
  }
  pre;
  lexed;
  tokens;
  t;
  /** Where the statement that failed stopped. */
  failedAt = 0;
  st = new ParseState();
  probe;
  children = [];
  /** Mentions per id base (`title`, …), for the `@n` suffixes. */
  mentions = /* @__PURE__ */ new Map();
  nodes = [];
  /** The statement span of each of {@link nodes}. */
  nodeSpans = [];
  /** Whether a node has started: `title`, `accTitle` and `accDescr` are allowed only before. */
  started = false;
  /** Tracks consecutive nodes starting on the same line. */
  sameLine;
  /** The last in-text value of each (v12's Langium assignments: the last one wins). */
  texts = {
    Title: "",
    AccTitle: "",
    AccDescr: ""
  };
  titleAstId;
  parse() {
    const { st, src, lexed } = this;
    if (lexed.box.kind === "error") for (const e of lexed.box.errors) this.boxError(e);
    this.statement(() => this.header());
    this.document();
    const model = this.model();
    this.foldSubtrees(model);
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: src.length },
      children: this.children
    };
    const result = st.result(model, ast, lexed.tokens, this.opts, this.probe);
    return { ...result, diagnostics: [...result.diagnostics].sort(bySource) };
  }
  // ---- tokens -------------------------------------------------------------------------
  range(j = this.i) {
    return tokenRange(this.t, j);
  }
  /** The range of the token at `j` without the blanks it starts or ends with. */
  trimmed(j) {
    const r = this.range(j);
    while (r.start < r.end && isBlank(this.src.charCodeAt(r.start))) r.start++;
    while (r.end > r.start && isBlank(this.src.charCodeAt(r.end - 1))) r.end--;
    return r;
  }
  /** Whether a line break comes before the token at `j`. */
  startsLine(j = this.i) {
    return this.t.lineStart[j] === 1;
  }
  /** Whether the token at `j` ends where the next one starts. */
  glued(j) {
    return j >= 0 && (this.t.end[j] ?? 0) === (this.t.start[j + 1] ?? -1);
  }
  /** A token's text as v12's lexer read it (the box pass's on a rewritten line). */
  text(j = this.i) {
    return this.lexed.text(this.t.index[j] ?? this.lexed.tokens.length - 1);
  }
  /**
   * Probe hook: the parser tests the token at `j` for `kinds` (a constant list), or would accept
   * them there. Records them when it is the probed token; a plain parse returns at once.
   */
  tested(kinds, j = this.i) {
    const p = this.probe;
    if (p === void 0) return;
    if (p.isAt(this.t, j, this.pre.bodyStart)) p.tested(kinds, this.t.start[j] ?? 0);
  }
  /** `id`, then `id@2`, `id@3`, … */
  id(base) {
    return mentionId(this.mentions, base);
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the token at `j`. */
  found(j = this.i) {
    const k = this.kind(j);
    if (k === T.Indentation) return "a blank";
    return foundText(k, this.text(j));
  }
  /** Record an error at `where` and stop the statement. */
  stop(code, message, where, extra) {
    this.failedAt = this.i;
    abortStatement(this.st.diagnostics, code, message, where, extra);
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint) {
    if (this.kind() === Kind.Error) this.badCharacters();
    const names = EXPECTED.names(want);
    this.stop("UNEXPECTED", expectedMessage(names, this.found(), hint), this.range(), {
      expected: names
    });
  }
  /** Whether a `)` follows `at` on its line. */
  closedOnLine(at) {
    const { src } = this;
    for (let k = at; k < src.length; k++) {
      const c = src.charAt(k);
      if (c === ")") return true;
      if (c === "\n" || c === "\r") return false;
    }
    return false;
  }
  /**
   * Text no token rule matched: an unclosed name, an annotation with no name before it on its
   * line, an `icon(` with no `)` after it on its line (`UNCLOSED_ICON`, so a completion that
   * opens one is still to be closed), or one that is no icon annotation.
   */
  badCharacters() {
    const where = this.range();
    const { src } = this;
    const c = src.charCodeAt(where.start);
    if (c === DQUOTE || src.startsWith("'", where.start)) {
      const q = src.charAt(where.start);
      this.stop(
        "UNCLOSED_STRING",
        `Unclosed name: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the name.`,
        where,
        { expected: [`\`${q}\``] }
      );
    }
    const prev = this.i - 1;
    const atStart = this.startsLine() || this.kind(prev) === T.Indentation && this.startsLine(prev);
    const mark = MARKS.find((m) => src.startsWith(m, where.start));
    let why = `\`${excerpt(this.text())}\` is not part of a name or an annotation`;
    if (mark !== void 0 && atStart) {
      why = `\`${mark}\` annotates the name before it on its line, so a line cannot start with it: write the name first (\`index.js ${MARK_EXAMPLE[mark]}\`), or put a name that starts so in quotes`;
    } else if (mark !== void 0 && this.kind(prev) === T.QuotedName && this.glued(prev)) {
      why = `\`${mark}\` after a quoted name needs a blank before it, as in \`"my file" ${MARK_EXAMPLE[mark]}\``;
    } else if (mark === "icon(" && !this.closedOnLine(where.start)) {
      this.stop(
        "UNCLOSED_ICON",
        "Unclosed icon: the `icon(` has no closing `)`. Add `)` after the icon name, as in `icon(logos:react)`.",
        where,
        { expected: ["`)`"] }
      );
    } else if (mark === "icon(") {
      why = "`icon(` needs its `)`, and an icon name is letters, digits, `-` and `_`, with an optional `pack:` before it, as in `icon(logos:react)`";
    }
    this.stop("UNEXPECTED_CHARACTER", `Unexpected character: ${why}.`, where);
  }
  /**
   * A box-drawing error (v12's box pass threw), at its source line and column (D486): an empty
   * node from its branch glyph to the line end, an indent over its blanks.
   */
  boxError(e) {
    const { src, lexed } = this;
    const start = lexed.source(e.at);
    const end = e.end > e.start ? lexed.source(e.end - 1) + 1 : start;
    if (e.code === "empty-node") {
      this.st.diagnostics.error(
        "BOX_EMPTY_NODE",
        "Empty node: this line has a box-drawing prefix and no name after it. Write a name after the prefix, or remove the line.",
        { start, end },
        { expected: EXPECTED.names(NAME) }
      );
      return;
    }
    let b = start;
    while (b < end && isSpace(src.charCodeAt(b))) b++;
    this.st.diagnostics.error(
      "BOX_UNEXPECTED_INDENT",
      "Unexpected indentation: this line starts with blanks but has no `\u251C\u2500\u2500` or `\u2514\u2500\u2500` prefix, and the diagram is drawn with box-drawing lines. Write the prefix before its name, or remove the blanks.",
      { start, end: b }
    );
  }
  /**
   * After an error, skip to the next token that starts a line (R-PARSE-4): the token that
   * failed when it starts one and the statement read something before it, else the first after
   * it.
   */
  recover(from) {
    this.probe?.freeze();
    this.i = nextLineStart(this.t, this.failedAt > from ? this.failedAt : from + 1);
    this.sameLine.reset();
  }
  /** Run one statement rule; on failure, recover. */
  statement(rule) {
    const from = this.i;
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(from);
    }
  }
  // ---- rules --------------------------------------------------------------------------
  /** `"treeView"` or `"treeView-beta"` */
  header() {
    this.tested([T.TreeViewBeta]);
    if (this.kind() !== T.TreeViewBeta) {
      const text = this.text();
      let hint = "a treeView starts with `treeView` (or `treeView-beta`), alone on its line";
      const matched = HEADERS.find((h) => text.startsWith(h));
      if (this.kind() === T.BareName && matched !== void 0) {
        hint = /^[\s%]/.test(text.slice(matched.length)) ? `nothing may follow \`${matched}\` on its line, not even blanks or a \`%%\` comment` : `\`${excerpt(text.trim())}\` is not a diagram type: write \`treeView\` or \`treeView-beta\``;
      }
      this.fail([T.TreeViewBeta], hint);
    }
    const range = this.range(this.i++);
    this.st.statement("header", range);
    this.children.push({ id: "treeView", type: "Header", range });
  }
  /** `(ACC_DESCR | ACC_TITLE | TITLE)* TreeNode* EOF` */
  document() {
    for (; ; ) {
      this.tested(this.started ? NODE_NEXT : DOC_NEXT);
      const k = this.kind();
      if (k === Kind.EOF) return;
      const text = TEXT_STATEMENTS[k];
      this.statement(() => {
        if (text) this.textStatement(text);
        else this.node();
      });
    }
  }
  /** `(ACC_DESCR | ACC_TITLE | TITLE)`: the last of each wins; only before the first node. */
  textStatement({ type, word, value }) {
    if (this.started) this.lateText(word);
    const j = this.i++;
    const image = this.text(j);
    const range = this.trimmed(j);
    const text = value(image);
    const id = this.id(word);
    this.texts[type] = text;
    if (type === "Title") {
      this.titleAstId = id;
      if (image.trim() === TITLE) this.titleTrap(j);
    }
    this.children.push({ id, type, range, text });
    this.st.statement(word, range);
    this.sameLine.reset();
  }
  /** The text statement at the cursor comes after a node (v12 allows them only before). */
  lateText(word) {
    const j = this.i;
    const glued = this.kind(j + 1) === T.BareName && this.glued(j);
    const name = glued ? `${this.text(j).trim()}${bareValue(this.text(j + 1))}` : "";
    const why = glued ? `the name \`${excerpt(name)}\` is read as \`${word}\`: put it in quotes, \`"${excerpt(name)}"\`` : `\`title\`, \`accTitle\` and \`accDescr\` go before the first node`;
    this.fail(NODE_NEXT, why);
  }
  /** A `title` glued to a bare name: the first node `title.txt` is a title and `.txt`. */
  titleTrap(j) {
    if (this.kind(j + 1) !== T.BareName || !this.glued(j)) return;
    const rest = bareValue(this.text(j + 1));
    const name = `${TITLE}${rest}`;
    this.st.diagnostics.warning(
      TREEVIEW_NAME_READ_AS_TITLE,
      `\`${excerpt(name)}\` is read as an empty \`title\` and a node \`${excerpt(rest)}\`. Put the name in quotes, \`"${excerpt(name)}"\`.`,
      { start: this.trimmed(j).start, end: this.trimmed(j + 1).end }
    );
  }
  /** `TreeNode: INDENTATION? (QUOTED_NAME | BARE_NAME) (annotation)*` */
  node() {
    const first = !this.started;
    this.started = true;
    const blank = this.kind() === T.Indentation ? this.i++ : -1;
    const next = first ? DOC_NEXT : NODE_NEXT;
    const afterBlank = first ? AFTER_BLANK : NAME;
    const want = blank < 0 ? next : afterBlank;
    if (blank >= 0) this.tested(want);
    const level = blank >= 0 ? indentValue(this.text(blank)) : 0;
    const k = this.kind();
    if (k !== T.QuotedName && k !== T.BareName) this.notName(blank, want);
    const head = this.i++;
    this.lineWarnings(blank, head);
    const image = this.text(head);
    const quoted = k === T.QuotedName;
    const { name, directory } = nodeName(quoted ? quotedValue(image) : bareValue(image));
    const nameRange = this.trimmed(head);
    if (quoted) nameRange.end = this.range(head).end;
    const node = {
      id: "",
      type: "Node",
      range: { start: nameRange.start, end: nameRange.end },
      name,
      nameRange,
      directory,
      ...quoted && markdownName(name) ? { markdown: true } : {},
      level,
      depth: 0
    };
    for (; ; ) {
      this.tested(ANNOTATION);
      const a = this.kind();
      if (!ANNOTATION.includes(a)) break;
      this.annotation(node, a);
    }
    this.nodes.push(node);
    this.children.push(node);
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      this.nodes.length,
      this.opts.maxNodes,
      "nodes",
      node.range
    );
    this.nodeSpans.push(this.st.statement("node", { ...node.range }));
    this.st.symbol(name, "node", { ...nameRange }, "def");
    this.sameLine.markItem();
  }
  /** One annotation of `node`: the last of each kind wins. */
  annotation(node, kind) {
    const j = this.i++;
    const image = this.text(j);
    const range = this.trimmed(j);
    node.range.end = range.end;
    if (this.startsLine(j)) {
      this.st.diagnostics.warning(
        TREEVIEW_ANNOTATION_NEXT_LINE,
        `\`${excerpt(image.trim())}\` starts a line, so it annotates \`${excerpt(node.name)}\`, the node before it. Write it after that name, on its line.`,
        range,
        { related: [{ message: "the node it annotates", range: { ...node.nameRange } }] }
      );
    }
    if (kind === T.ClassAnnotation) {
      node.cssClass = classValue(image);
      node.classRange = range;
    } else if (kind === T.IconAnnotation) {
      node.icon = iconValue(image);
      node.iconRange = range;
    } else {
      node.description = descValue(image);
      node.descriptionRange = range;
    }
  }
  /**
   * The token after a node's indent (or where a node starts) is no name; `want` is what the
   * probe was told may stand there.
   */
  notName(blank, want) {
    const k = this.kind();
    if (blank >= 0 && (k === T.Indentation || k === Kind.EOF)) this.strayBlank(blank);
    if (k === T.TreeViewBeta) {
      this.fail(
        want,
        'a treeView has one `treeView-beta`, at its start: write `"treeView-beta"` for a node of that name'
      );
    }
    if (ANNOTATION.includes(k)) {
      this.fail(
        want,
        "an annotation follows the name it belongs to, as in `index.js :::highlight`"
      );
    }
    this.fail(want);
  }
  /**
   * Where the blank run at `blank` is, for messages: on a line of its own, before a `%%`
   * comment, or at the end of a line.
   */
  blankAt(blank) {
    const r = this.range(blank);
    if (this.startsLine(blank)) return { own: true, where: "this line holds only blanks" };
    if (this.src.charCodeAt(r.end) === PERCENT) {
      return { own: false, where: "there is a blank before the `%%` comment" };
    }
    return { own: false, where: "there is a blank at the end of the line" };
  }
  /**
   * A blank run with no name after it on its line: at the end of a line (after a quoted name
   * or an annotation), before an inline comment, or on a line of its own. v12 read it as the
   * indent of the next node, and the token after it is no name. Recovery resumes at the next
   * node's indent.
   */
  strayBlank(blank) {
    const { own: own2, where } = this.blankAt(blank);
    const end = this.kind() === Kind.EOF;
    const next = end ? "and no node follows it" : "and the next node has an indent of its own";
    this.stop(
      "STRAY_BLANK",
      `Unexpected blank: ${where}, which a treeView reads as the indent of the next node, ${next}. Remove ${own2 ? "the blanks" : "it"}.`,
      this.range(blank),
      strayBlankExtra(EXPECTED.names(NAME), end, "node", this.range())
    );
  }
  /**
   * Warnings at a node's start: a second node on a line, and an indent that is a blank at the
   * end of the line before, or a line of blanks.
   */
  lineWarnings(blank, head) {
    this.sameLine.check(blank, head);
    if (blank >= 0 && this.startsLine(head)) {
      const { own: own2, where } = this.blankAt(blank);
      this.st.diagnostics.warning(
        TREEVIEW_TRAILING_BLANK,
        `This node is indented by the blanks before it, and ${where}: a treeView reads the blanks before a name as its indent, wherever they are. Remove ${own2 ? "them" : "it"}.`,
        this.range(blank),
        { related: [{ message: "the node it indents", range: this.range(head) }] }
      );
    }
  }
  // ---- the model ----------------------------------------------------------------------
  /**
   * Folding: each node with nodes under it gets a span over its subtree, from its name to the
   * end of its last descendant, and the spans of the nodes under it nest in it. The model's
   * nodes are {@link nodes} in the same order.
   */
  foldSubtrees(model) {
    const { nodes } = model;
    const parents = /* @__PURE__ */ new Set();
    const ends = /* @__PURE__ */ new Map();
    for (let k = nodes.length - 1; k >= 0; k--) {
      const n = nodes[k];
      const last = n.children[n.children.length - 1];
      const end = last === void 0 ? n.range.end : ends.get(last) ?? n.range.end;
      ends.set(n, end);
      const span = this.nodeSpans[k];
      if (span === void 0 || last === void 0) continue;
      span.range.end = end;
      parents.add(span);
    }
    const { statements } = this.st;
    const flat = statements.splice(0);
    const stack = [];
    for (const s of flat) {
      while (stack.length > 0 && s.range.start >= (stack[stack.length - 1]?.range.end ?? 0))
        stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) (parent.children ??= []).push(s);
      else statements.push(s);
      if (parents.has(s)) stack.push(s);
    }
  }
  model() {
    const { diagnostics } = this.st;
    const resolved = normalise({
      nodes: this.nodes,
      title: this.texts.Title,
      titleAstId: this.titleAstId,
      accTitle: this.texts.AccTitle,
      accDescr: this.texts.AccDescr,
      frontMatterTitle: this.pre.frontMatter?.title
    });
    checkDepth(this.st.diagnostics, this.nodes, this.opts.maxDepth);
    const warnings = diagnostics.list.filter((d) => d.severity === "warning").sort(bySource);
    return Object.freeze({ ...resolved, warnings: Object.freeze(warnings) });
  }
};

// diagram-treeview/src/generated/config-defaults.ts
var treeViewConfigDefaults = {
  "useMaxWidth": true,
  "rowIndent": 10,
  "paddingX": 5,
  "paddingY": 5,
  "lineThickness": 1,
  "showIcons": false,
  "defaultIconPack": "",
  "filenameIcons": {},
  "extensionIcons": {}
};

// diagram-treeview/src/config.ts
var TREEVIEW_CONFIG_INVALID = "TREEVIEW_CONFIG_INVALID";
function schemaDefault(key) {
  const value = treeViewConfigDefaults[key];
  if (value === void 0) throw new Error(`treeView.${key} has no default: run pnpm gen:config`);
  return value;
}
var DEFAULT_LENGTHS = {
  rowIndent: schemaDefault("rowIndent"),
  paddingX: schemaDefault("paddingX"),
  paddingY: schemaDefault("paddingY"),
  lineThickness: schemaDefault("lineThickness")
};
var DEFAULT_SHOW_ICONS = schemaDefault("showIcons");
var DEFAULT_ICON_PACK = schemaDefault("defaultIconPack");
var LENGTHS = ["rowIndent", "paddingX", "paddingY", "lineThickness"];
var MAPS = ["filenameIcons", "extensionIcons"];
function iconMap(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return void 0;
  const out = {};
  for (const [k, v] of Object.entries(value)) if (typeof v === "string") out[k] = v;
  return out;
}
function treeViewOptions(section, warn) {
  const given = section ?? {};
  const invalid = (key, wants, used) => warn?.({
    code: TREEVIEW_CONFIG_INVALID,
    message: `treeView.${key} is ${shownValue(given[key])}, not ${wants}; using the default ${shownValue(used)}`
  });
  const lengths = { ...DEFAULT_LENGTHS };
  for (const key of LENGTHS) {
    if (given[key] === void 0) continue;
    const n = rawConfigNumber(given[key]);
    if (Number.isFinite(n) && n >= 0) lengths[key] = n;
    else invalid(key, "a number of 0 or more", DEFAULT_LENGTHS[key]);
  }
  let defaultIconPack = DEFAULT_ICON_PACK;
  if (typeof given.defaultIconPack === "string") defaultIconPack = given.defaultIconPack;
  else if (given.defaultIconPack !== void 0)
    invalid("defaultIconPack", "a string", DEFAULT_ICON_PACK);
  const maps = {};
  for (const key of MAPS) {
    if (given[key] === void 0) continue;
    const map = iconMap(given[key]);
    if (map) maps[key] = map;
    else invalid(key, "a map of names to icons", {});
  }
  return {
    rowIndent: lengths.rowIndent,
    paddingX: lengths.paddingX,
    paddingY: lengths.paddingY,
    lineThickness: lengths.lineThickness,
    showIcons: given.showIcons === void 0 ? DEFAULT_SHOW_ICONS : Boolean(given.showIcons),
    defaultIconPack,
    ...maps
  };
}
function treeViewUseMaxWidth(section) {
  return useMaxWidth(section?.useMaxWidth, "truthy");
}

// diagram-treeview/src/icons.ts
var BUILTIN_ICON_PACK = "mermaid-treeview";
var BUILTIN_ICONS = ["file", "folder"];
function isBuiltinIcon(name) {
  return name === `${BUILTIN_ICON_PACK}:file` || name === `${BUILTIN_ICON_PACK}:folder`;
}
function own(map, key) {
  return map !== void 0 && Object.hasOwn(map, key) ? map[key] : void 0;
}
function detectIcon(name, options) {
  const byName = own(options?.filenameIcons, name);
  if (byName) return byName;
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return void 0;
  const ext = name.slice(dot).toLowerCase();
  return own(options?.extensionIcons, ext) ?? own(options?.extensionIcons, ext.slice(1));
}
function qualify(icon, defaultIconPack) {
  if (icon.includes(":")) return icon;
  if (BUILTIN_ICONS.includes(icon) || !defaultIconPack) return `${BUILTIN_ICON_PACK}:${icon}`;
  return `${defaultIconPack}:${icon}`;
}
function resolveIcon(node, options) {
  if (node.icon === "none") return void 0;
  if (node.icon) return qualify(node.icon, options.defaultIconPack);
  if (!options.showIcons) return void 0;
  if (!node.directory) {
    const detected = detectIcon(node.name, options);
    if (detected === "none") return void 0;
    if (detected) return qualify(detected, options.defaultIconPack);
  }
  return `${BUILTIN_ICON_PACK}:${node.directory ? "folder" : "file"}`;
}

export {
  highlighted,
  writtenName,
  HEADER,
  HEADER_BETA,
  parseTreeView,
  treeViewConfigDefaults,
  treeViewOptions,
  treeViewUseMaxWidth,
  BUILTIN_ICON_PACK,
  isBuiltinIcon,
  resolveIcon
};
