import {
  Kind,
  TokenWriter,
  codePointEnd,
  kindSet
} from "./chunk-VWTZUDWZ.mjs";
import {
  LBRACE,
  LF,
  PERCENT,
  RBRACE,
  isSpace,
  isWord,
  scanWhile
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/table.ts
var A = {
  none: 0,
  /** `this.begin(…)` / `this.pushState(…)`. */
  begin: 1,
  /** `this.popState()`. */
  pop: 2,
  /** `this.popState(); this.begin(…)`. */
  popBegin: 3
};
var rule = (match, kind, action = A.none, state = 0, lead) => ({ match, kind, action, state, lead });
var code = (x, p) => x.text.charCodeAt(p);
var fold = (c) => c >= 65 && c <= 90 ? c + 32 : c;
function literal(x, word, p) {
  if (p + word.length > x.n) return -1;
  for (let k = 0; k < word.length; k++) {
    if (fold(x.text.charCodeAt(p + k)) !== word.charCodeAt(k)) return -1;
  }
  return p + word.length;
}
function blanks(x, p) {
  return scanWhile(x.text, p, isSpace);
}
function lineEnd(x, p) {
  const e = x.text.indexOf("\n", p);
  return e === -1 ? x.n : e;
}
function until(x, c, p) {
  const e = x.text.indexOf(c, p);
  return e === -1 ? x.n : e;
}
var starting = (first, match) => Object.assign(match, { first });
var firstOf = (word) => {
  const w = word.charCodeAt(0);
  return (c) => fold(c) === w;
};
var keyword = (word) => starting(firstOf(word), (x, p) => {
  const e = literal(x, word, p);
  return e < 0 || isWord(code(x, e)) ? -1 : e;
});
var exact = (word) => starting(firstOf(word), (x, p) => literal(x, word, p));
var wordThen = (word, c) => starting(firstOf(word), (x, p) => {
  const e = literal(x, word, p);
  if (e < 0) return -1;
  const b = blanks(x, e);
  return code(x, b) === c ? blanks(x, b + 1) : -1;
});
var char = (c) => starting(
  (d) => d === c,
  (x, p) => code(x, p) === c ? p + 1 : -1
);
var run = (test) => starting(test, (x, p) => {
  let j = p;
  while (j < x.n && test(x.text.charCodeAt(j))) j++;
  return j > p ? j : -1;
});
var isPercent = (c) => c === PERCENT;
var comment = /* @__PURE__ */ starting(isPercent, (x, p) => {
  if (code(x, p) !== PERCENT || code(x, p + 1) !== PERCENT || code(x, p + 2) === LBRACE) return -1;
  return lineEnd(x, p + 2);
});
var commentAfter = /* @__PURE__ */ starting(
  (c) => c !== RBRACE,
  (x, p) => {
    if (p >= x.n || code(x, p) === RBRACE) return -1;
    if (code(x, p + 1) !== PERCENT || code(x, p + 2) !== PERCENT) return -1;
    return lineEnd(x, p + 3);
  }
);
var anyComment = /* @__PURE__ */ starting(
  isPercent,
  (x, p) => code(x, p) === PERCENT && code(x, p + 1) === PERCENT ? lineEnd(x, p + 2) : -1
);
function tableGrammar(rules, conditions, states, words) {
  const dispatch = conditions.map(
    (list) => Array.from(
      { length: 128 },
      (_, c) => list.filter((k) => {
        const first = rules[k]?.match.first;
        return first === void 0 || first(c);
      })
    )
  );
  return { rules, conditions, dispatch, states, words: kindSet(...words) };
}
function lexTable(src, v12, grammar, onRule, probe) {
  return new TableLexer(src, v12, grammar, onRule).run(probe);
}
var TableLexer = class {
  constructor(src, v12, g, onRule) {
    this.src = src;
    this.v12 = v12;
    this.g = g;
    this.onRule = onRule;
    this.scan = { text: v12.text, n: v12.text.length };
    this.holes = v12.holes;
    this.failedTo = new Int32Array(g.rules.length).fill(-1);
    this.w = new TokenWriter((v12.text.length / 3 | 0) + 8);
  }
  scan;
  w;
  starts = [];
  ends = [];
  stack = [];
  state = 0;
  hole = 0;
  holes;
  /** Per blank-led rule, the end of the blank run it last failed across (else -1). */
  failedTo;
  /** Where the last matching step ended. */
  matchEnd = 0;
  run(probe) {
    if (probe === void 0) this.lex();
    else this.lexProbed(probe);
    this.trivia(this.src.length + 1);
    const tokens = this.w.finish(this.src);
    this.starts.push(this.v12.length);
    this.ends.push(this.v12.length);
    return {
      tokens,
      textStart: Int32Array.from(this.starts),
      textEnd: Int32Array.from(this.ends),
      v12: this.v12
    };
  }
  /** Every step, to the one at the end of the text. */
  lex() {
    const { n } = this.scan;
    let p = 0;
    for (let done = false; !done; ) {
      if (p >= n) done = true;
      p = this.advance(p, this.step(p));
    }
  }
  /** {@link lex}, telling `probe` each step's source range and start condition. */
  lexProbed(probe) {
    const { n } = this.scan;
    const { states } = this.g;
    let p = 0;
    for (let done = false; !done; ) {
      if (p >= n) done = true;
      const before = p;
      const mode = states[this.state] ?? "";
      const k = this.step(p);
      p = this.advance(p, k);
      const start = this.sourceStart(before);
      probe.lexed(start, p > before ? this.stepEnd(p, k) : start, mode);
    }
    probe.lexed(this.src.length, this.src.length, states[this.state] ?? "");
  }
  /** The source end, for the probe, of the step that applied rule `k` and ended at `p`. */
  stepEnd(p, k) {
    const end = this.sourceEnd(p - 1);
    return k >= 0 && this.g.words[this.g.rules[k].kind] === 1 ? end + 1 : end;
  }
  /**
   * The offset after the step at `p` that applied rule `k` (-1: none matched). Where jison would
   * throw, one `Error` token: zero-width before a line break, so the initial state lexes it;
   * else one code point, so the token never splits an emoji.
   */
  advance(p, k) {
    if (k >= 0) return this.matchEnd;
    if (p >= this.scan.n) return p;
    const c = this.scan.text.charCodeAt(p);
    const end = c === LF ? p : codePointEnd(this.scan.text, p);
    this.emit(Kind.Error, p, end);
    this.stack.length = 0;
    this.state = 0;
    return end;
  }
  /**
   * Apply the first matching rule of the current state at `p` (through the dispatch table for
   * an ASCII character): the rule's number, its end in {@link matchEnd}; -1 when none matches.
   */
  step(p) {
    const { scan, g, failedTo } = this;
    const c = p < scan.n ? scan.text.charCodeAt(p) : -1;
    const list = c >= 0 && c < 128 ? g.dispatch[this.state]?.[c] : g.conditions[this.state];
    if (list === void 0) return -1;
    for (const k of list) {
      const r = g.rules[k];
      const lead = r.lead;
      if (lead !== void 0 && p < (failedTo[k] ?? -1)) continue;
      const e = r.match(scan, p);
      if (e < 0) {
        if (lead !== void 0) failedTo[k] = lead(scan, p);
        continue;
      }
      this.apply(k, r, p, e);
      return k;
    }
    return -1;
  }
  /** Rule `k` (`r`) matched `text[p, e)`: its action and its token. */
  apply(k, r, p, e) {
    this.onRule?.(k);
    if (r.action === A.begin) {
      this.stack.push(this.state);
      this.state = r.state;
    } else if (r.action === A.pop) this.state = this.stack.pop() ?? 0;
    else if (r.action === A.popBegin) this.state = r.state;
    this.emit(r.kind, p, e);
    this.matchEnd = e;
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** Source offset where `text[i]` starts (the end of the source past v12's own text). */
  sourceStart(i) {
    const v = this.v12;
    if (i >= v.length) return this.src.length;
    return v.starts ? v.starts[i] ?? 0 : v.from + i;
  }
  /** Source offset where `text[i]` ends. */
  sourceEnd(i) {
    const v = this.v12;
    if (i >= v.length) return this.src.length;
    return v.ends ? v.ends[i] ?? 0 : v.from + i + 1;
  }
  /** Write the removed spans that start before `at` (a source offset) as trivia. */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      this.w.push(h.kind === "comment" ? Kind.Comment : Kind.Directive, h.start, h.end);
      this.starts.push(-1);
      this.ends.push(-1);
    }
  }
  /**
   * Write `text[s, e)` with its source range. The `\n` v12 appended is no source text: a token
   * that ends with it ends at the source's last character it took (zero-width at the end when it
   * took only that `\n`), so it never encloses a trailing comment.
   */
  emit(kind, s, e) {
    const start = this.sourceStart(s);
    const last = Math.min(e, this.v12.length);
    const end = last > s ? Math.max(start, this.sourceEnd(last - 1)) : start;
    this.trivia(start);
    this.w.push(kind, start, end);
    this.starts.push(s);
    this.ends.push(e);
  }
};
var COMMENTS = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive);
function outerRanges(l, opens, closes, skipped) {
  const { kind, length } = l.tokens;
  const glue = new Glue(l);
  for (let i = 0; i < length; i++) {
    const k = kind[i] ?? 0;
    if (COMMENTS[k] === 1) continue;
    if (opens[k] === 1) glue.open(i);
    else if (closes[k] === 1) glue.close(i);
    else if (skipped[k] !== 1) glue.token(i);
  }
  return [glue.os, glue.oe];
}
var Glue = class {
  constructor(l) {
    this.l = l;
    this.os = Uint32Array.from(l.tokens.start);
    this.oe = Uint32Array.from(l.tokens.end);
  }
  os;
  oe;
  /** Where the opening glue before the next token starts, or -1. */
  pending = -1;
  /** The last token the parser sees, or -1. */
  prev = -1;
  /** Token `i` is opening glue: the first of a run starts the next token. */
  open(i) {
    if (this.pending < 0) this.pending = this.l.tokens.start[i] ?? 0;
  }
  /** Token `i` is closing glue: it ends the token before it, when it has one. */
  close(i) {
    const { l, prev } = this;
    const touches = prev >= 0 && l.textEnd[prev] === l.textStart[i];
    if (touches && this.pending < 0) this.oe[prev] = l.tokens.end[i] ?? 0;
    this.pending = -1;
  }
  /** Token `i` is one the parser sees. */
  token(i) {
    if (this.pending >= 0) this.os[i] = this.pending;
    this.pending = -1;
    this.prev = i;
  }
};

export {
  A,
  rule,
  code,
  fold,
  literal,
  blanks,
  lineEnd,
  until,
  starting,
  keyword,
  exact,
  wordThen,
  char,
  run,
  comment,
  commentAfter,
  anyComment,
  tableGrammar,
  lexTable,
  outerRanges
};
