import {
  Kind,
  SourceOffsets,
  TokenWriter,
  dropAt,
  firstHole,
  localOffset
} from "./chunk-VWTZUDWZ.mjs";
import {
  CR,
  LF,
  isBlank,
  isSpace,
  scanWhile
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/state-lexer.ts
var DOT_ENDS = ["\n", "\u2028", "\u2029"];
var lowerCode = (c) => c >= 65 && c <= 90 ? c + 32 : c;
function entityPlaceholders(text) {
  return text.includes("#") ? text.replace(/#(\w+);/g, (_, name) => `\uFB02${name}\xB6`) : text;
}
function lexerText(text) {
  return entityPlaceholders(text.includes("\r") ? text.replace(/\r/g, "\n") : text);
}
var StateLexer = class {
  constructor(src, from, view, options) {
    this.src = src;
    this.crStart = options.crlf === "keep";
    this.dropSpace = options.dropSpace;
    this.offsets = view.runs && new SourceOffsets(view.runs);
    this.holes = view.holes;
    this.hole = firstHole(view, from);
    const start = localOffset(view, from);
    this.raw = view.text;
    let text = this.viewText(view);
    if (options.crlf === "fold" && text.includes("\r", start)) {
      const at = new Uint32Array(text.length + 1);
      text = this.fold(text, start, at);
      this.at = at.subarray(0, text.length + 1);
    }
    this.len = text.length;
    this.text = this.prepare(text, view) + "\n";
    this.n = this.text.length;
    this.p = start;
    this.w = new TokenWriter(((this.len - this.p) / options.charsPerToken | 0) + 8);
    this.plain = this.isPlain(src.length);
    this.tailDelta = src.length - this.len;
    this.tailFrom = this.initTail(view);
  }
  /** The text v12 lexed, plus the line break v12 appended. */
  text;
  /** Length of v12's text without the appended line break. */
  len;
  n;
  /** The view's text: CRs as written. */
  raw;
  /**
   * `at[i]` is the view-text offset of `text[i]` (`at[len]` its end), when a CR made the two
   * differ; else undefined and they are the same.
   */
  at;
  offsets;
  holes;
  /** The next removed span to write as trivia. */
  hole;
  /** The end of the last token's source range (dropped `;` before it belong to a token). */
  covered = 0;
  w;
  stack = [];
  /** The start condition; 0 is INITIAL. */
  state = 0;
  p;
  crStart;
  /** The next line end a regex `.` stops at, cached for {@link dotEnd} (-2: not looked up). */
  nextEnd = [-2, -2, -2];
  dropSpace;
  /** Whether a text offset is its source offset: nothing removed, folded or added. */
  plain;
  /** Offset shift (`src.length - len`) and start of the tail fast path (else `n + 1`). */
  tailDelta;
  tailFrom;
  /** The text to lex, before line breaks are folded: the view's, unless a lexer rewrites it. */
  viewText(view) {
    return view.text;
  }
  /**
   * The lexed text from v12's (same length): placeholders for entities and tag quotes, where
   * the lexer has them. Called from the constructor, after the offset maps are set.
   */
  prepare(text, _view) {
    return text;
  }
  /**
   * `raw` with every CRLF and lone CR as one LF, as v12 had it, and in `at` where each
   * character came from. A CR and an LF that a removed span left side by side are two line
   * ends: v12 turned CRs into LFs before it removed anything. Offsets before `start` are kept.
   */
  fold(raw, start, at) {
    const out = [];
    let k = 0;
    let run = 0;
    for (let q = 0; q < raw.length; q++) {
      at[k++] = q;
      if (raw.charCodeAt(q) !== CR) continue;
      out.push(raw.slice(run, q), "\n");
      run = q + 1;
      if (q >= start && raw.charCodeAt(q + 1) === LF && this.adjacent(q)) {
        q++;
        run = q + 1;
      }
    }
    out.push(raw.slice(run));
    at[k] = raw.length;
    return out.join("");
  }
  /** Whether view-text offsets `q` and `q + 1` are next to each other in the source. */
  adjacent(q) {
    const o = this.offsets;
    return !o || o.source(q + 1) === o.source(q) + 1;
  }
  /** v12 trimmed leading blanks (after removing comments) before lexing. */
  trim() {
    const { text } = this;
    while (this.p < this.len && isSpace(text.charCodeAt(this.p))) this.p++;
  }
  /**
   * Step to the end of the text. With a `probe`, each step's source range is reported with the
   * start condition (its name in `names`) it was read in: an opener's text is read in the state
   * before it, a closer's in the one it leaves. Two loops, so a plain lex does no probe work.
   */
  loop(probe, names) {
    const { text, n } = this;
    if (probe === void 0) while (this.p < n) this.step(text.charCodeAt(this.p));
    else {
      while (this.p < n) {
        const before = this.source(this.p);
        const state = this.state;
        this.step(text.charCodeAt(this.p));
        probe.lexed(before, this.source(this.p), names[state] ?? "");
      }
      probe.lexed(this.src.length, this.src.length, names[this.state] ?? "");
    }
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** View-text offset of `text[i]`. */
  view(i) {
    return this.at ? this.at[i] ?? 0 : i;
  }
  /** Source offset of `text[i]`; the end of the source from the appended line break on. */
  source(i) {
    if (i >= this.len) return this.src.length;
    const v = this.at ? this.at[i] ?? 0 : i;
    return this.offsets ? this.offsets.source(v) : v;
  }
  /** Source offset just past the last source character of `text[i]` (a CRLF's LF). */
  sourceEnd(i) {
    const v = (this.at ? this.at[i + 1] ?? 0 : i + 1) - 1;
    return (this.offsets ? this.offsets.source(v) : v) + 1;
  }
  /**
   * Write the removed spans that start before `at` (a source offset) as trivia. With
   * {@link StateLexerOptions.dropSpace}, a dropped `;` that no token's range took (one after
   * skipped blanks) is a `Space` token of its own.
   */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      if (h.kind === "comment") this.w.push(Kind.Comment, h.start, h.end);
      else if (h.kind === "directive") this.w.push(Kind.Directive, h.start, h.end);
      else if (this.dropSpace && h.start >= this.covered) this.w.push(Kind.Space, h.start, h.end);
    }
  }
  /**
   * Write the token `text[s, end)` with its source range, and move to `next` (default `end`:
   * an opener may end before the blanks it consumed).
   */
  emit(kind, s, end, next = end) {
    if (this.plain) this.emitPlain(kind, s, end, next);
    else if (this.hole >= this.holes.length && s >= this.tailFrom)
      this.emitTail(kind, s, end, next);
    else this.emitMapped(kind, s, end, next);
  }
  /** `emit` through the offset maps, CRLF start adjustment and hole trivia. */
  emitMapped(kind, s, end, next) {
    let a = this.source(s);
    const last = Math.min(end, this.len);
    let b = last > s ? this.sourceEnd(last - 1) : a;
    if (this.crStart && b > a) {
      const { src } = this;
      if (src.charCodeAt(a) === LF && src.charCodeAt(a - 1) === CR) a--;
    }
    if (this.hole < this.holes.length) {
      this.trivia(a);
      if (b > a) b = this.dropAt(b);
    }
    this.w.push(kind, a, b);
    if (b > this.covered) this.covered = b;
    this.p = next;
  }
  /** `emit` where the lexed text is the source: `source` and `sourceEnd` are the identity. */
  emitPlain(kind, s, end, next) {
    const len = this.len;
    const a = s < len ? s : len;
    const last = end < len ? end : len;
    const b = last > s ? last : a;
    this.w.push(kind, a, b);
    if (b > this.covered) this.covered = b;
    this.p = next;
  }
  /** `emit` past every hole and in the last uncut run: source offsets shift by `tailDelta`. */
  emitTail(kind, s, end, next) {
    const len = this.len;
    const d = this.tailDelta;
    const a = s < len ? s + d : this.src.length;
    const last = end < len ? end : len;
    const b = last > s ? last + d : a;
    this.w.push(kind, a, b);
    if (b > this.covered) this.covered = b;
    this.p = next;
  }
  isPlain(srcLen) {
    return !this.offsets && !this.at && !this.crStart && this.holes.length === 0 && this.len === srcLen;
  }
  /** First `text` offset where `source(i) === i + tailDelta` once all holes are emitted. */
  initTail(view) {
    if (this.at || this.crStart || this.len !== this.raw.length) return this.n + 1;
    if (!view.runs) return this.holes.length === 0 && this.tailDelta === 0 ? 0 : this.len + 1;
    const last = view.runs.length - 2;
    const t0 = view.runs[last] ?? 0;
    const s0 = view.runs[last + 1] ?? 0;
    return s0 - t0 === this.tailDelta ? t0 : this.len;
  }
  /** The end of the `;` v12 dropped at `b`, which belongs to the token before it; else `b`. */
  dropAt(b) {
    return dropAt(this.holes, this.hole, b);
  }
  /** Enter `state` (jison `pushState`). */
  pushState(state) {
    this.stack.push(this.state);
    this.state = state;
  }
  /** Leave the current state (jison `popState`). */
  popState() {
    this.state = this.stack.pop() ?? 0;
  }
  /** Write the token `text[p, end)` and enter `state` (jison `begin`). */
  begin(kind, end, state) {
    this.emit(kind, this.p, end);
    this.stack.push(this.state);
    this.state = state;
  }
  /** Write the token `text[p, end)` and leave the current state (jison `popState`). */
  pop(kind, end) {
    this.emit(kind, this.p, end);
    this.state = this.stack.pop() ?? 0;
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The first LF at or after `q` (jison `[^\n]*` ends there), else the end. */
  lineEnd(q) {
    const e = this.text.indexOf("\n", q);
    return e === -1 ? this.n : e;
  }
  /**
   * The first line end a regex `.` stops at (LF, U+2028, U+2029; CRs are LFs by now) at or
   * after `q`, else the end. Found with `indexOf`, keeping the next of each; `q` never
   * decreases between calls, so all calls cost one pass over the text.
   */
  dotEnd(q) {
    let min = this.n;
    for (let k = 0; k < 3; k++) {
      let e = this.nextEnd[k] ?? -1;
      if (e !== -1 && e < q) this.nextEnd[k] = e = this.text.indexOf(DOT_ENDS[k] ?? "", q);
      if (e !== -1 && e < min) min = e;
    }
    return min;
  }
  /** The end of the run of `[\t ]` from `q`. */
  blanks(q) {
    return scanWhile(this.text, q, isBlank);
  }
  /** The end of the run of `\s` from `q`. */
  spaces(q) {
    return scanWhile(this.text, q, isSpace);
  }
  /** Whether the case-insensitive literal `word` (lower case) is at `q`. */
  literal(word, q) {
    if (q + word.length > this.n) return false;
    for (let k = 0; k < word.length; k++) {
      if (lowerCode(this.text.charCodeAt(q + k)) !== word.charCodeAt(k)) return false;
    }
    return true;
  }
};

export {
  lowerCode,
  entityPlaceholders,
  lexerText,
  StateLexer
};
