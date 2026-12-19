import {
  Kind,
  STOP2 as STOP,
  TRIVIA
} from "./chunk-VWTZUDWZ.mjs";
import {
  formatExpected
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/line-tokens.ts
function lineTokens(stream, trivia = TRIVIA) {
  const skip = (k) => k === Kind.Newline || trivia[k] === 1;
  let n = 0;
  for (let j = 0; j < stream.length; j++) if (!skip(stream.kind[j] ?? Kind.EOF)) n++;
  const kind = new Uint16Array(n);
  const start = new Uint32Array(n);
  const end = new Uint32Array(n);
  const index = new Uint32Array(n);
  const lineStart = new Uint8Array(n);
  let o = 0;
  let line = 1;
  for (let j = 0; j < stream.length; j++) {
    const k = stream.kind[j] ?? Kind.EOF;
    if (k === Kind.Newline) line = 1;
    if (skip(k)) continue;
    kind[o] = k;
    start[o] = stream.start[j] ?? 0;
    end[o] = stream.end[j] ?? 0;
    index[o] = j;
    lineStart[o] = line;
    line = 0;
    o++;
  }
  return { kind, start, end, index, lineStart, length: n };
}
function nextLineStart(tokens, from) {
  let j = from;
  while (j < tokens.length && (tokens.kind[j] ?? Kind.EOF) !== Kind.EOF && tokens.lineStart[j] !== 1)
    j++;
  return Math.min(j, Math.max(tokens.length - 1, 0));
}
var EXCERPT = 24;
function excerpt(text) {
  const line = text.split("\n", 1)[0] ?? "";
  return line.length > EXCERPT || line !== text ? `${line.slice(0, EXCERPT)}\u2026` : line;
}
function expectedMessage(names, found, why) {
  return `Expected ${formatExpected(names)}, got ${found}${why ? `; ${why}` : ""}.`;
}
function abortStatement(diagnostics, code, message, where, extra) {
  diagnostics.error(code, message, where, extra);
  throw STOP;
}
function strayBlankExtra(expected, end, unit, nextRange) {
  return {
    expected,
    ...end ? {} : { related: [{ message: `the next ${unit}`, range: nextRange }] }
  };
}
var SameLineTracker = class {
  constructor(tokens, diagnostics, code, unit, found) {
    this.tokens = tokens;
    this.diagnostics = diagnostics;
    this.code = code;
    this.unit = unit;
    this.found = found;
  }
  active;
  seen = false;
  /** Mark that a valid item was parsed so another item on the same line triggers a warning. */
  markItem() {
    this.seen = true;
  }
  /** Reset after a non-item statement or error recovery. */
  reset() {
    this.seen = false;
    this.active = void 0;
  }
  /** Record a warning when `head` starts on the same line as the previous item. */
  check(blank, head) {
    const sameLine = this.tokens.lineStart[head] !== 1 && (blank < 0 || this.tokens.lineStart[blank] !== 1);
    if (!sameLine) {
      this.active = void 0;
      return;
    }
    if (!this.seen) return;
    const range = {
      start: this.tokens.start[head] ?? 0,
      end: this.tokens.end[head] ?? 0
    };
    const shown = this.found(head);
    if (this.active) {
      (this.active.related ??= []).push({ message: `${shown} starts another ${this.unit}`, range });
      return;
    }
    this.active = this.diagnostics.warning(
      this.code,
      `${shown} starts a second ${this.unit} on this line. It is read as a ${this.unit} of its own, indented by the blanks before it, so it may nest under the ${this.unit} before it. Put each ${this.unit} on its own line.`,
      range
    );
  }
};

export {
  lineTokens,
  nextLineStart,
  excerpt,
  expectedMessage,
  abortStatement,
  strayBlankExtra,
  SameLineTracker
};
