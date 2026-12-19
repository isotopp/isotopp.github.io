import {
  decodePlaceholders
} from "./chunk-XFU5HYIT.mjs";
import {
  QUOTE,
  SourceOffsets,
  localOffset,
  sourceView
} from "./chunk-VWTZUDWZ.mjs";
import {
  CR,
  HASH,
  LF,
  SEMI,
  isDigit,
  isSpace,
  isWord
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/v12-text.ts
var PLACEHOLDER_OPEN = "\uFB02\xB0";
var PLACEHOLDER_OPEN_DIGITS = PLACEHOLDER_OPEN + "\xB0";
var PLACEHOLDER_CLOSE = "\xB6\xDF";
var Builder = class {
  parts = [];
  starts;
  ends;
  n = 0;
  constructor(capacity) {
    this.starts = new Uint32Array(capacity + 1);
    this.ends = new Uint32Array(capacity + 1);
  }
  push(ch, start, end) {
    if (this.n === this.starts.length) this.grow();
    this.parts.push(ch);
    this.starts[this.n] = start;
    this.ends[this.n] = end;
    this.n++;
  }
  /** Copy `c[i]`. */
  keep(c, i) {
    this.push(c.text[i] ?? "", c.starts[i] ?? 0, c.ends[i] ?? 0);
  }
  done() {
    return {
      text: this.parts.join(""),
      starts: this.starts.subarray(0, this.n),
      ends: this.ends.subarray(0, this.n)
    };
  }
  grow() {
    const starts = new Uint32Array(this.starts.length * 2);
    starts.set(this.starts);
    this.starts = starts;
    const ends = new Uint32Array(this.ends.length * 2);
    ends.set(this.ends);
    this.ends = ends;
  }
};
function v12Text(src, from, directives, spread = false) {
  const view = sourceView(src, from, directives);
  const holes = view.holes.filter((h) => h.kind !== "drop" && h.start >= from);
  if (view.holes.length === 0 && view.mask === void 0 && isPlain(src, from)) {
    const text = src.slice(from) + "\n";
    return { text, length: text.length - 1, starts: void 0, ends: void 0, from, holes };
  }
  const out = withEntities(trimmed(view, from), spread);
  return {
    text: out.text + "\n",
    length: out.text.length,
    starts: appendEnd(out.starts, src.length),
    ends: appendEnd(out.ends, src.length),
    from: 0,
    holes
  };
}
function isPlain(src, from) {
  return !src.includes("\r", from) && !src.includes("#", from) && !isSpace(src.charCodeAt(from));
}
function sourceAt(offsets, i) {
  return offsets ? offsets.source(i) : i;
}
function trimmed(view, from) {
  const { text, mask } = view;
  const offsets = view.runs ? new SourceOffsets(view.runs) : void 0;
  const b = new Builder(text.length);
  let i = localOffset(view, from);
  while (i < text.length && isSpace(text.charCodeAt(i))) i++;
  while (i < text.length) {
    const s = sourceAt(offsets, i);
    if (text.charCodeAt(i) === CR) {
      const crlf = text.charCodeAt(i + 1) === LF && sourceAt(offsets, i + 1) === s + 1;
      const width = crlf ? 2 : 1;
      b.push("\n", s, s + width);
      i += width;
      continue;
    }
    b.push(((mask?.[s] ?? 0) & QUOTE) !== 0 ? "'" : text[i] ?? "", s, s + 1);
    i++;
  }
  return b.done();
}
function appendEnd(a, end) {
  const c = new Uint32Array(a.length + 1);
  c.set(a);
  c[a.length] = end;
  return c;
}
function placeholder(b, chars, start, end, spread) {
  for (let k = 0; k < chars.length; k++) {
    b.push(chars[k] ?? "", spread || k === 0 ? start : end, end);
  }
}
function withEntities(c, spread) {
  const t = c.text;
  if (!t.includes("#")) return c;
  const b = new Builder(t.length + 8);
  for (let i = 0; i < t.length; i++) {
    const j = t.charCodeAt(i) === HASH ? entityEnd(t, i) : -1;
    if (j < 0) {
      b.keep(c, i);
      continue;
    }
    const open = allDigits(t, i + 1, j) ? PLACEHOLDER_OPEN_DIGITS : PLACEHOLDER_OPEN;
    placeholder(b, open, c.starts[i] ?? 0, c.ends[i] ?? 0, spread);
    for (let k = i + 1; k < j; k++) b.keep(c, k);
    placeholder(b, PLACEHOLDER_CLOSE, c.starts[j] ?? 0, c.ends[j] ?? 0, spread);
    i = j;
  }
  return b.done();
}
function entityEnd(t, i) {
  let j = i + 1;
  while (j < t.length && isWord(t.charCodeAt(j))) j++;
  return j > i + 1 && t.charCodeAt(j) === SEMI ? j : -1;
}
function allDigits(t, s, e) {
  for (let k = s; k < e; k++) if (!isDigit(t.charCodeAt(k))) return false;
  return true;
}
function tokenText(l, i) {
  const s = l.textStart[i] ?? -1;
  if (s < 0) return l.tokens.source.slice(l.tokens.start[i] ?? 0, l.tokens.end[i] ?? 0);
  return l.v12.text.slice(s, Math.min(l.textEnd[i] ?? s, l.v12.length));
}
var tokenValue = (l, i) => decodePlaceholders(tokenText(l, i));

export {
  v12Text,
  tokenText,
  tokenValue
};
