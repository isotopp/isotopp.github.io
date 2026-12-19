import {
  truncateLineWithEllipsis
} from "./chunk-ED67YWKG.mjs";
import {
  slotOutline,
  slotTint
} from "./chunk-XJ7FB7GG.mjs";
import {
  RuleLexer,
  RuleParser,
  commonTrivia,
  textProbeMode,
  textStatements,
  unclosedLabel,
  unreadAccessibility
} from "./chunk-T4GDGNTR.mjs";
import {
  isMarkdownString,
  stringValue
} from "./chunk-DVTCHOR2.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  packetConfig,
  packetConfigDefaults,
  packetLabelSource
} from "./chunk-KDQSVCTE.mjs";
import "./chunk-IL6RMH45.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  centreX,
  centreY,
  kindSet,
  layoutLabel,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  COLON,
  DASH,
  DIGIT_0,
  DOT,
  DQUOTE,
  PALETTE_LIMIT,
  PLUS,
  checkLimit,
  diagramStart,
  isDigit,
  preprocess,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-packet/src/layout/metrics.ts
var PACKET_METRICS = {
  margin: 1,
  bitsPadding: 10,
  bitNumberGap: 2,
  bitNumberSpace: 2
};
var NORMAL_WEIGHT = 400;
var FIT_STEPS = 4;

// diagram-packet/src/layout/layout.ts
function layoutPacket(model, ctx) {
  const checked = packetConfig(ctx.config.packet ?? {}).config;
  const options = { ...checked, bitsPerRow: model.bitsPerRow };
  const { rowHeight, bitWidth, bitsPerRow, paddingX, showBits } = options;
  const descending = options.bitOrder === "descending";
  const pY = options.paddingY + (showBits ? PACKET_METRICS.bitsPadding : 0);
  const pitch = rowHeight + pY;
  const family = ctx.theme.value("fontFamily");
  const font = (size) => ({ family, size, weight: NORMAL_WEIGHT });
  const fonts = {
    label: font(ctx.theme.number("packetLabelFontSize")),
    byte: font(ctx.theme.number("packetByteFontSize")),
    title: font(ctx.theme.number("packetTitleFontSize"))
  };
  const strokeWidth = ctx.theme.number("packetBlockStrokeWidth");
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const measure = (source, f) => layoutLabel(source.text, f, Infinity, ctx.measurer, { ...source, ...inline });
  const sources = model.fields.map((f) => packetLabelSource(f, ctx));
  const { ascent, descent } = ctx.measurer.metrics(fonts.byte);
  const fitted = (source, width2) => {
    let f = fonts.label;
    let t = measure(source, f);
    const min = Math.min(fonts.label.size, fonts.byte.size);
    for (let i = 1; t.width > width2 && f.size > min; i++) {
      const scaled = f.size * (Math.max(width2, 0) / t.width);
      f = font(i < FIT_STEPS ? Math.max(min, scaled) : min);
      t = measure(source, f);
    }
    if (t.width <= width2) return { text: t, font: f };
    return { text: truncateLabel(t, width2, f, ctx.measurer), font: f, fullText: plainText(t) };
  };
  const bitNumber = (bit, role, x, y, anchor) => {
    const text = String(bit);
    const w = ctx.measurer.width(text, fonts.byte, 0);
    const left = x - w * ANCHOR_SHARE[anchor];
    return {
      text,
      bit,
      role,
      x,
      y,
      anchor,
      box: { x: left, y: y - ascent, width: w, height: ascent + descent }
    };
  };
  const firstPiece = /* @__PURE__ */ new Set();
  const widthOf = (p) => Math.max(0, (p.end - p.start + 1) * bitWidth - paddingX);
  const piece = (p, rowY, h, label) => {
    const f = model.fields[p.field];
    const bits = p.end - p.start + 1;
    const first = p.start % bitsPerRow;
    const column = descending ? bitsPerRow - first - bits : first;
    const x = column * bitWidth + PACKET_METRICS.margin;
    const width2 = widthOf(p);
    const box2 = { x, y: rowY, width: width2, height: h };
    const cx = x + width2 / 2;
    const cy = rowY + h / 2;
    const placed = {
      x: cx - label.text.width / 2,
      y: cy - label.text.height / 2,
      width: label.text.width,
      height: label.text.height,
      ...label
    };
    const bitNumbers = [];
    if (showBits) {
      const y = rowY - PACKET_METRICS.bitNumberGap;
      const [leading, trailing] = descending ? [p.end, p.start] : [p.start, p.end];
      if (bits === 1) bitNumbers.push(bitNumber(leading, "start", cx, y, "middle"));
      else {
        bitNumbers.push(bitNumber(leading, "start", x, y, "start"));
        bitNumbers.push(bitNumber(trailing, "end", x + width2, y, "end"));
      }
    }
    const isFirst = !firstPiece.has(p.field);
    firstPiece.add(p.field);
    return {
      field: p.field,
      ast: f.astId,
      first: isFirst,
      start: p.start,
      end: p.end,
      bits,
      box: box2,
      label: placed,
      bitNumbers
    };
  };
  let grown = 0;
  const rows = model.rows.map((pieces, r) => {
    const y = r * pitch + pY + grown;
    const labels = pieces.map((p) => fitted(sources[p.field], widthOf(p)));
    const height2 = labels.reduce((h, l) => Math.max(h, l.text.height), rowHeight);
    grown += height2 - rowHeight;
    const placed = pieces.map((p, i) => piece(p, y, height2, labels[i]));
    return { y, height: height2, pieces: dropCrowdedNumbers(placed) };
  });
  const width = bitWidth * bitsPerRow + 2 * PACKET_METRICS.margin;
  const height = pitch * (rows.length + 1) - (model.title ? 0 : rowHeight) + grown;
  let title;
  if (model.title) {
    const text = measure(packetLabelSource(model.title, ctx), fonts.title);
    const last = rows[rows.length - 1];
    const bottom = last ? last.y + last.height : -Infinity;
    const y = Math.max(height - pitch / 2 - text.lineHeight / 2, bottom);
    title = {
      x: width / 2 - text.width / 2,
      y,
      width: text.width,
      height: text.height,
      text,
      font: fonts.title
    };
  }
  const box = new Box();
  box.add({ x: 0, y: 0, width, height });
  const half = strokeWidth / 2;
  for (const row of rows)
    for (const p of row.pieces) {
      const b = p.box;
      box.add({
        x: b.x - half,
        y: b.y - half,
        width: b.width + strokeWidth,
        height: b.height + strokeWidth
      });
      box.add(p.label);
      for (const n of p.bitNumbers) box.add(n.box);
    }
  if (title) box.add(title);
  return {
    width,
    height,
    options,
    paddingY: pY,
    rows,
    ...title ? { title } : {},
    strokeWidth,
    fonts,
    bounds: box.rect()
  };
}
function crowdedLoser(left, right) {
  if (left.role === "end") return left;
  if (right.role === "end") return right;
  const oneBit = (n) => n.anchor === "middle";
  return oneBit(left) && !oneBit(right) ? left : right;
}
function dropCrowdedNumbers(pieces) {
  const all = pieces.flatMap((p) => p.bitNumbers).sort((a, b) => a.box.x - b.box.x);
  const dropped = /* @__PURE__ */ new Set();
  all.forEach((a, i) => {
    const reach = a.box.x + a.box.width + PACKET_METRICS.bitNumberSpace;
    for (let j = i + 1; j < all.length && all[j].box.x < reach; j++) {
      const b = all[j];
      if (dropped.has(a)) return;
      if (dropped.has(b)) continue;
      dropped.add(crowdedLoser(a, b));
    }
  });
  if (dropped.size === 0) return pieces;
  return pieces.map((p) => {
    const left = p.bitNumbers.filter((n) => dropped.has(n));
    if (left.length === 0) return p;
    return {
      ...p,
      bitNumbers: p.bitNumbers.filter((n) => !dropped.has(n)),
      droppedBitNumbers: left
    };
  });
}
function plainText(label) {
  return label.lines.map((line) => line.map((r) => r.text).join("")).join("\n");
}
function truncateLabel(label, maxWidth, font, measurer) {
  const lines = [];
  const widths = [];
  const indents = [];
  for (let i = 0; i < label.lines.length; i++) {
    const indent = label.indents[i] ?? 0;
    const width = label.widths[i];
    if (width <= maxWidth) {
      lines.push(label.lines[i]);
      widths.push(width);
      indents.push(indent);
      continue;
    }
    const [runs, cutWidth] = truncateLineWithEllipsis(
      label.lines[i],
      maxWidth - indent,
      font,
      measurer,
      { allowEmpty: true }
    );
    lines.push(runs);
    if (runs.length === 0) {
      widths.push(0);
      indents.push(0);
    } else {
      widths.push(indent + cutWidth);
      indents.push(indent);
    }
  }
  if (lines.every((l) => l.length === 0)) {
    return {
      lines: [],
      indents: [],
      widths: [],
      width: 0,
      height: 0,
      lineHeight: label.lineHeight,
      baseline: label.baseline
    };
  }
  return { ...label, lines, indents, widths, width: Math.max(0, ...widths) };
}
var ANCHOR_SHARE = {
  start: 0,
  middle: 1 / 2,
  end: 1
};
var Box = RectUnion;

// diagram-packet/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `packet-beta` keyword (no boundary after it in v12). */
  PacketBeta: F,
  /** The `packet` keyword, followed by `%%`, a blank or the end. */
  Packet: F + 1,
  /** `-` between the two ends of a range. */
  Dash: F + 2,
  /** `+` before a bit count. */
  Plus: F + 3,
  Colon: F + 4,
  /** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
  AccDescr: F + 5,
  /** `accTitle: …` to `%%` or the line end, with the blanks before it. */
  AccTitle: F + 6,
  /** `title …` to `%%` or the line end, with the blanks before it. */
  Title: F + 7,
  /** A bit number or count: `0`, or `[1-9][0-9]*` not followed by `.`. */
  Int: F + 8,
  /** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
  String: F + 9,
  /** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
  Yaml: F + 10
};
var PACKET_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Yaml
);

// diagram-packet/src/parser/lexer.ts
var OPTIONS = {
  accDescr: T.AccDescr,
  accTitle: T.AccTitle,
  title: T.Title,
  string: T.String,
  yaml: T.Yaml,
  charsPerToken: 6
};
function lex(src, from, view) {
  return new PacketLexer(src, from, view, OPTIONS).run();
}
var PacketLexer = class extends RuleLexer {
  tail = commonTrivia(
    this.text,
    this.match.bind(this),
    this.directiveOrComment.bind(this)
  );
  /** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
  scan(p) {
    const { text } = this;
    const c = text.charCodeAt(p);
    let e = text.startsWith("packet-beta", p) ? this.match(T.PacketBeta, p + 11) : -1;
    if (e < 0) e = this.keyword("packet", p, T.Packet);
    if (e < 0 && c === DASH) {
      e = this.yaml(p);
      if (e < 0) e = this.match(T.Dash, p + 1);
    }
    if (e < 0 && c === PLUS) return this.match(T.Plus, p + 1);
    if (e < 0 && c === COLON) return this.match(T.Colon, p + 1);
    if (e < 0 && isDigit(c)) return this.int(p);
    if (e < 0 && (c === DQUOTE || c === APOSTROPHE)) return this.string(p, c);
    if (e < 0) e = this.accessibility(p);
    return e < 0 ? this.tail(p, c) : e;
  }
  // --- Rules --------------------------------------------------------------------------------
  /**
   * INT: `0|[1-9][0-9]*(?!\.)`. `0` binds without the lookahead (`01` is `0`, `1`); a digit run
   * before a `.` gives up its last digit (`10.` is `1`, then `0`), and a single digit before it
   * fails.
   */
  int(p) {
    const { text } = this;
    if (text.charCodeAt(p) === DIGIT_0) return this.match(T.Int, p + 1);
    let d = p + 1;
    while (d < this.n && isDigit(text.charCodeAt(d))) d++;
    if (text.charCodeAt(d) !== DOT) return this.match(T.Int, d);
    return d - p >= 2 ? this.match(T.Int, d - 1) : -1;
  }
};

// diagram-packet/src/normalise.ts
var MAX_PACKET_ROWS = 1e4;
var RowSplitter = class {
  constructor(bitsPerRow) {
    this.bitsPerRow = bitsPerRow;
  }
  fields = [];
  done = [];
  /** The row being filled (v12's `word`) and its 1-based number (v12's `row`). */
  word = [];
  row = 1;
  capped = false;
  /**
   * Add `field`'s pieces. A field none of whose pieces fit is left out of {@link fields}.
   * Returns the first bit the cap drops, the first time it drops one; else `undefined`.
   */
  add(field) {
    const index = this.fields.length;
    const bpr = this.bitsPerRow;
    let start = field.start;
    let placed = false;
    let dropped;
    for (; ; ) {
      if (this.done.length >= MAX_PACKET_ROWS) {
        if (!this.capped) dropped = start;
        this.capped = true;
        break;
      }
      const rowEnd = this.row * bpr - 1;
      const end = Math.min(field.end, rowEnd);
      this.word.push(Object.freeze({ field: index, start, end }));
      placed = true;
      if (end === rowEnd) {
        this.done.push(Object.freeze(this.word));
        this.word = [];
        this.row++;
      }
      if (end === field.end) break;
      start = end + 1;
    }
    if (placed) this.fields.push(Object.freeze(field));
    return dropped;
  }
  /** Every row, the one being filled included. Call once, after the last {@link add}. */
  rows() {
    if (this.word.length > 0) this.done.push(Object.freeze(this.word));
    this.word = [];
    return this.done;
  }
};

// diagram-packet/src/parser/parser.ts
var HEADERS = [T.Packet, T.PacketBeta];
var TEXT = [T.Title, T.AccTitle, T.AccDescr];
var FIELD = [T.Int, T.Plus];
var STATEMENT = [...FIELD, ...TEXT];
var DOC = [...STATEMENT, Kind.Newline, Kind.EOF];
var HEAD = [...HEADERS, Kind.Newline];
var AFTER_START = [T.Dash, T.Colon];
var PROBE_FOLLOWS = kindSet(T.Colon, T.Plus, T.Dash, T.String);
var TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
var EXPECTED = new ExpectedTable([
  ["`packet`", HEADERS],
  ["a bit number such as `16`", [T.Int]],
  ["`-` and the last bit", [T.Dash]],
  ["`+` and a number of bits", [T.Plus]],
  ["`:` and a label", [T.Colon]],
  ['a label in quotes, such as `"Source Port"`', [T.String]],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var EXPECTED_LINE = new ExpectedTable([
  ["`packet`", HEADERS],
  ['a field such as `0-15: "Source Port"` or `+16: "Data"`', FIELD],
  ["`title`, `accTitle:` or `accDescr`", TEXT],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var ONE_PER_LINE = "put each field and statement on a line of its own";
var FIELD_FORM = 'write a field as `0-15: "label"`, `16: "label"` or `+8: "label"`';
function parsePacket(src, options = {}) {
  return new PacketParser(src, options).parse();
}
var GRAMMAR = {
  lex,
  trivia: PACKET_TRIVIA,
  probeFollows: PROBE_FOLLOWS,
  probeMode: /* @__PURE__ */ textProbeMode({
    texts: TEXTS,
    accDescr: T.AccDescr,
    string: T.String
  }),
  expected: EXPECTED,
  statements: STATEMENT,
  onePerLine: ONE_PER_LINE
};
var PacketParser = class extends RuleParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
    const { config, problems } = packetConfig(options.config);
    this.bitsPerRow = config.bitsPerRow;
    this.rows = new RowSplitter(config.bitsPerRow);
    const at = { start: this.pre.bodyStart, end: this.pre.bodyStart };
    for (const p of problems) this.st.diagnostics.warning("PACKET_CONFIG_INVALID", p.message, at);
  }
  children = [];
  bitsPerRow;
  /** v12's `lastBit`: the last bit of the fields so far. */
  lastBit = -1;
  rows;
  /** The last in-text value of each (v12's Langium assignments: the last one wins). */
  texts = { title: "", accTitle: "", accDescr: "" };
  /** The field statements so far, for the integrator's cap. */
  fieldCount = 0;
  parse() {
    this.statement(() => this.header());
    this.document();
    const fields = {
      fields: Object.freeze(this.rows.fields),
      rows: Object.freeze(this.rows.rows()),
      bitsPerRow: this.bitsPerRow
    };
    return this.finish(fields, this.texts, this.children, this.options);
  }
  // ---- tokens -------------------------------------------------------------------------
  span(from, to) {
    return { start: this.range(from).start, end: this.range(to).end };
  }
  // ---- errors and recovery ------------------------------------------------------------
  /**
   * Text no token rule matched: an unclosed string or `accDescr {`, an unquoted label, or stray
   * characters. `want` is what the parser expected there.
   */
  unmatched(where, want) {
    const { st } = this;
    const text = this.raw();
    if (unclosedLabel(st.diagnostics, text, where)) throw STOP;
    if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    let why = "";
    if (want.includes(T.String)) why = '; a label goes in quotes, such as `"Source Port"`';
    else if (want.includes(T.Colon)) why = `; ${FIELD_FORM}`;
    else if (want.includes(T.Packet)) why = "; a diagram starts with `packet` or `packet-beta`";
    else if (text === ";") {
      why = `; \`;\` does not end a statement in a packet diagram: ${ONE_PER_LINE}`;
    } else if (/^[0-9]/.test(text)) why = "; a bit number is a whole number such as `16`";
    st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
    throw STOP;
  }
  failHint() {
    const k = this.kind();
    if (HEADERS.includes(k)) return "a diagram has one `packet`, at its start";
    if (STATEMENT.includes(k)) return ONE_PER_LINE;
    if (k === T.String || k === T.Colon || k === T.Dash) return FIELD_FORM;
    return void 0;
  }
  // ---- rules --------------------------------------------------------------------------
  /** `NEWLINE* ("packet" | "packet-beta")` */
  header() {
    for (; ; ) {
      this.tested(HEAD);
      if (this.kind() !== Kind.Newline) break;
      this.i++;
    }
    const k = this.kind();
    if (!HEADERS.includes(k)) this.fail(HEADERS);
    const range = this.range(this.i++);
    this.st.statement("header", range);
    this.children.push({ id: "packet", type: "Header", range, beta: k === T.PacketBeta });
  }
  /**
   * `(TitleAndAccessibilities | PacketBlock | NEWLINE)* EOF`. `restart` is whether the count
   * restarts at the next field: after a field whose bits could not be read, so one broken field
   * gives one error (R-PARSE-4, pitfall 8). A text statement or a stray line leaves it as it is,
   * so a gap after stray text is still reported.
   */
  document() {
    let restart = false;
    for (; ; ) {
      this.tested(DOC);
      const k = this.kind();
      if (k === Kind.EOF) return;
      if (k === Kind.Newline) {
        this.i++;
        continue;
      }
      if (FIELD.includes(k) || this.startsLikeBits()) {
        restart = this.fieldStatement(restart);
        continue;
      }
      const text = TEXTS[k];
      this.statement(() => {
        if (text) this.textStatement(text, this.texts, this.children);
        else this.unexpected(DOC, void 0, EXPECTED_LINE.names(DOC));
      });
    }
  }
  /** Text no rule took that starts with a digit (`8.5: "a"`): a field whose bits are broken. */
  startsLikeBits() {
    return this.kind() === Kind.Error && /^[0-9]/.test(this.raw());
  }
  /**
   * One field, recovering on failure. Returns whether the count restarts at the next field:
   * true when this field's bits could not be read.
   */
  fieldStatement(restart) {
    let read = false;
    try {
      if (this.kind() === Kind.Error) this.fail(FIELD);
      const bits = this.bits();
      read = true;
      this.field(bits, restart);
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
    return !read;
  }
  /** `INT ("-" INT)? | "+" INT`: a field's bits, as written. */
  bits() {
    const first = this.i;
    if (this.kind() === T.Plus) {
      this.i++;
      const n = this.expect(T.Int, FIELD_FORM);
      return { bits: Number(this.raw(n)), range: this.span(first, n) };
    }
    const s = this.i++;
    const start = Number(this.raw(s));
    this.tested(AFTER_START);
    if (this.kind() === T.Int) {
      this.fail(AFTER_START, "a bit number has no leading zeros, and a range is written `0-15`");
    }
    if (this.kind() !== T.Dash) return { start, range: this.range(s) };
    this.i++;
    const e = this.expect(T.Int, FIELD_FORM);
    return { start, end: Number(this.raw(e)), range: this.span(first, e) };
  }
  /**
   * `PacketBlock: bits ":" STRING EOL`, after its bits. They are checked first, so a later
   * syntax error in the field still moves the count on; `restart` as in {@link document}.
   */
  field(written, restart) {
    const { start, end, error } = this.resolve(written, restart);
    this.expect(T.Colon, FIELD_FORM);
    const s = this.expect(T.String);
    const labelRange = this.range(s);
    const image = this.raw(s);
    const label = stringValue(image);
    const range = { start: written.range.start, end: labelRange.end };
    const astId = this.id(`field:${start}-${end}`);
    const field = {
      start,
      end,
      bits: end - start + 1,
      label,
      astId,
      ...isMarkdownString(image) ? { markdown: true } : {}
    };
    let dropped = error;
    if (!dropped && !this.place(field, range)) dropped = { reason: "rowCap" };
    this.children.push({
      id: astId,
      type: "Field",
      range,
      start,
      end,
      label,
      labelRange,
      bitsRange: written.range,
      ...dropped ? { dropped } : {}
    });
    this.st.statement("field", range);
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      ++this.fieldCount,
      this.options.maxNodes,
      "fields",
      range
    );
    this.st.symbol(label, "field", labelRange, "def");
    this.lineEnd();
  }
  /**
   * v12's `populate` checks, in its order, each an error with v12's message (D341). Returns the
   * resolved range, and moves `lastBit` on: to the field's end, a reversed field's start, or
   * nowhere for `+0`.
   */
  resolve(written, restart) {
    const where = written.range;
    const { start: s, end: e } = written;
    const failed = (code, message) => {
      this.st.diagnostics.error(code, message, where);
      return { reason: "error", code, message };
    };
    if (s !== void 0 && e !== void 0 && e < s) {
      const error2 = failed(
        "PACKET_END_BEFORE_START",
        `Packet block ${s} - ${e} is invalid. End must be greater than start.`
      );
      this.lastBit = s;
      return { start: s, end: e, error: error2 };
    }
    const next = restart && s !== void 0 ? s : this.lastBit + 1;
    const start = s ?? next;
    const end = e ?? start + (written.bits ?? 1) - 1;
    if (written.bits === 0) {
      const error2 = failed(
        "PACKET_ZERO_BITS",
        `Packet block ${start} is invalid. Cannot have a zero bit field.`
      );
      return { start, end, error: error2 };
    }
    this.lastBit = end;
    if (start === next) return { start, end };
    const error = failed(
      "PACKET_NOT_CONTIGUOUS",
      `Packet block ${start} - ${e ?? start} is not contiguous. It should start from ${next}.`
    );
    return { start, end, error };
  }
  /**
   * Split `field` into rows (`normalise.ts`); the first field the cap cuts warns (D342).
   * Returns whether any of it is drawn: false when it lies wholly past the cap.
   */
  place(field, range) {
    const before = this.rows.fields.length;
    const dropped = this.rows.add(field);
    if (dropped !== void 0) {
      this.st.diagnostics.warning(
        "PACKET_TRUNCATED",
        `The packet has more than ${MAX_PACKET_ROWS} rows: bit ${dropped} and the bits after it are not drawn.`,
        range
      );
    }
    return this.rows.fields.length > before;
  }
};

// diagram-packet/src/parser/detect.ts
function detectPacket(src, pre = preprocess(src)) {
  return src.startsWith("packet", diagramStart(src, pre));
}

// diagram-packet/src/theme/slots.ts
var blockFillVar = (n) => `packetBlockFill${n}`;
var blockStrokeVar = (n) => `packetBlockStroke${n}`;
function perSlot(key, f) {
  const out = {};
  for (let n = 0; n < PALETTE_LIMIT; n++) out[key(n)] = f(n);
  return out;
}

// diagram-packet/src/render/paint.ts
function paints(theme2, fields, titled) {
  const slots = theme2.value("packetSlotColors") === "true" ? Math.min(fields, PALETTE_LIMIT) : 0;
  const read = (one, slot) => {
    if (slots === 0) {
      const paint = theme2.color(one);
      return () => paint;
    }
    const list = Array.from({ length: slots }, (_, n) => theme2.color(slot(n)));
    return (field) => list[field % PALETTE_LIMIT];
  };
  return {
    blockFill: read("packetBlockFillColor", blockFillVar),
    blockStroke: read("packetBlockStrokeColor", blockStrokeVar),
    label: theme2.color("packetLabelColor"),
    startByte: theme2.color("packetStartByteColor"),
    endByte: theme2.color("packetEndByteColor"),
    ...titled ? { title: theme2.color("packetTitleColor") } : {}
  };
}

// diagram-packet/src/render/render.ts
function renderPacket(model, layout, ctx, w) {
  const title = layout.title;
  const paint = paints(ctx.theme, model.fields.length, title !== void 0);
  openRoot(model, layout, ctx, paint, w);
  const parts = { model, paint, w };
  for (const row of layout.rows) {
    w.open("g");
    for (const p of row.pieces) drawPiece(parts, p);
    w.close();
  }
  if (title)
    w.label(title.text, centreX(title), centreY(title), {
      class: "packetTitle",
      fill: paint.title,
      "font-size": title.font.size
    });
  w.close();
}
function drawPiece({ model, paint, w }, p) {
  const field = model.fields[p.field];
  const rect = {
    class: "packetBlock",
    "data-id": `${field.start}-${field.end}`,
    "data-ast": p.first ? p.ast : void 0,
    ...p.box,
    fill: paint.blockFill(p.field),
    stroke: paint.blockStroke(p.field)
  };
  const fullText = p.label.fullText;
  if (fullText !== void 0) {
    w.open("rect", rect);
    w.open("title");
    w.text(fullText);
    w.close();
    w.close();
  } else {
    w.leaf("rect", rect);
  }
  w.label(p.label.text, centreX(p.label), centreY(p.label), {
    class: "packetLabel",
    "font-size": p.label.font.size,
    ...fullText !== void 0 ? { "pointer-events": "none" } : {}
  });
  for (const n of p.bitNumbers) {
    w.open("text", {
      class: `packetByte ${n.role}`,
      x: n.x,
      y: n.y,
      "text-anchor": n.anchor,
      fill: n.role === "start" ? paint.startByte : paint.endByte
    });
    w.text(n.text);
    w.close();
  }
}
function openRoot(model, layout, ctx, paint, w) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "packet",
    viewBox: layout.bounds,
    maxWidth: config.packet?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": font,
      // Inherited by every piece.
      fill: paint.label,
      "font-size": layout.fonts.byte.size,
      "stroke-width": layout.strokeWidth
    }
  });
}

// diagram-packet/src/labels.ts
function packetLabels(model) {
  return [...model.title === void 0 ? [] : [model.title], ...model.fields.map((f) => f.label)];
}

// diagram-packet/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("packetStartByteColor pks color startByteColor packetEndByteColor pke color endByteColor packetLabelColor pkl color labelColor packetTitleColor pkt color titleColor packetBlockStrokeColor pkb color blockStrokeColor packetBlockFillColor pkf color blockFillColor packetByteFontSize pkbz length byteFontSize packetLabelFontSize pklz length labelFontSize packetTitleFontSize pktz length titleFontSize packetBlockStrokeWidth pkbw length blockStrokeWidth packetSlotColors pkn flag - packetBlockFill0 pkf0 color - packetBlockFill1 pkf1 color - packetBlockFill2 pkf2 color - packetBlockFill3 pkf3 color - packetBlockFill4 pkf4 color - packetBlockFill5 pkf5 color - packetBlockFill6 pkf6 color - packetBlockFill7 pkf7 color - packetBlockFill8 pkf8 color - packetBlockFill9 pkf9 color - packetBlockFill10 pkf10 color - packetBlockFill11 pkf11 color - packetBlockStroke0 pkb0 color - packetBlockStroke1 pkb1 color - packetBlockStroke2 pkb2 color - packetBlockStroke3 pkb3 color - packetBlockStroke4 pkb4 color - packetBlockStroke5 pkb5 color - packetBlockStroke6 pkb6 color - packetBlockStroke7 pkb7 color - packetBlockStroke8 pkb8 color - packetBlockStroke9 pkb9 color - packetBlockStroke10 pkb10 color - packetBlockStroke11 pkb11 color -");

// diagram-packet/src/theme/table.ts
var LIGHT = {
  packetStartByteColor: "black",
  packetEndByteColor: "black",
  packetLabelColor: "black",
  packetTitleColor: "black",
  packetBlockStrokeColor: "black",
  packetBlockFillColor: "#efefef",
  // Every slot is the one fill and the one stroke, but in the `indigo` family (D909).
  ...perSlot(blockFillVar, () => "packetBlockFillColor"),
  ...perSlot(blockStrokeVar, () => "packetBlockStrokeColor")
};
var LENGTHS = {
  packetSlotColors: false,
  packetByteFontSize: 10,
  packetLabelFontSize: 12,
  packetTitleFontSize: 14,
  packetBlockStrokeWidth: 1
};
var DARK = {
  rules: {
    packetStartByteColor: "primaryTextColor",
    packetEndByteColor: "primaryTextColor",
    packetLabelColor: "primaryTextColor",
    packetTitleColor: "primaryTextColor",
    packetBlockStrokeColor: "primaryTextColor",
    packetBlockFillColor: "background"
  }
};
var ENTRIES_FOR_EVERY_FAMILY = { tokens: LENGTHS, dark: DARK };
var INK = "textColor";
var TINTED = {
  fallback: "redux",
  tokens: { packetSlotColors: true, packetBlockStrokeWidth: 1.5 },
  rules: {
    packetStartByteColor: INK,
    packetEndByteColor: INK,
    packetLabelColor: INK,
    packetTitleColor: INK,
    ...perSlot(blockFillVar, (n) => `ifSet(packetBlockFillColor, ${slotTint(n)})`),
    ...perSlot(blockStrokeVar, (n) => `ifSet(packetBlockStrokeColor, ${slotOutline(n)})`)
  }
};
var theme = {
  section: "packet",
  vars: THEME_VARIABLE_TABLE,
  rules: { light: LIGHT },
  families: {
    classic: ENTRIES_FOR_EVERY_FAMILY,
    redux: ENTRIES_FOR_EVERY_FAMILY,
    indigo: TINTED,
    neo: { fallback: "redux" }
  }
};

// diagram-packet/src/plugin.ts
var packet = {
  id: "packet",
  // Text output is the lazily loaded `./ascii` entry (manifest key `ascii`, #464).
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: { ...packetConfigDefaults },
  theme,
  detector: (text) => detectPacket(text),
  parse: (text, ctx) => parsePacket(text, {
    preprocessed: ctx.preprocessed,
    config: ctx.config.packet,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: packetLabels,
  layout: (model, ctx) => layoutPacket(model, ctx),
  render: (model, layout, ctx, w) => renderPacket(model, layout, ctx, w)
};
export {
  packet as default,
  packet
};
