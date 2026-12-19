import {
  isLineEnd
} from "./chunk-VWTZUDWZ.mjs";
import {
  BACKSLASH,
  isBlank,
  isSpace
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/common-values.ts
var ESCAPES = {
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "	",
  v: "\v",
  0: "\0"
};
function unquote(image, escapes = ESCAPES, keepLastBackslash = false) {
  const body = image.slice(1, -1);
  if (!body.includes("\\")) return body;
  let out = "";
  for (let i = 0; i < body.length; i++) {
    const c = body[i] ?? "";
    if (c.charCodeAt(0) !== BACKSLASH || keepLastBackslash && i + 1 >= body.length) {
      out += c;
      continue;
    }
    const e = body[++i] ?? "";
    out += escapes[e] ?? e;
  }
  return out;
}
function stringValue(image) {
  return unquote(image);
}
var isMarkdownString = (image) => RE_MARKDOWN_STRING.test(image);
var RE_MARKDOWN_STRING = /^(["'])`[^`]*`\1$/;
function oneLine(text) {
  const t = text.trim();
  return /[\t ]{2}/.test(t) ? t.replace(/[\t ]{2,}/g, " ") : t;
}
function titleValue(image) {
  return oneLine(image.slice(image.indexOf("title") + 5));
}
function accTitleValue(image) {
  return oneLine(image.slice(image.indexOf(":", image.indexOf("accTitle")) + 1));
}
function accDescrValue(image) {
  let j = image.indexOf("accDescr") + 8;
  while (isBlank(image.charCodeAt(j))) j++;
  if (image[j] === ":") return oneLine(image.slice(j + 1));
  const body = image.slice(image.indexOf("{", j) + 1, image.lastIndexOf("}"));
  return dropLineEnds(dropLineStarts(body)).replace(/[\t ]{2,}/g, " ").replace(/[\n\r]{2,}/g, "\n");
}
function dropLineStarts(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  for (; ; ) {
    while (i < n && isSpace(text.charCodeAt(i))) i++;
    const from = i;
    while (i < n && !isLineEnd(text.charCodeAt(i))) i++;
    if (i >= n) return out + text.slice(from);
    out += text.slice(from, ++i);
  }
}
function dropLineEnds(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    const from = i;
    while (i < n && !isSpace(text.charCodeAt(i))) i++;
    out += text.slice(from, i);
    const a = i;
    while (i < n && isSpace(text.charCodeAt(i))) i++;
    if (i === n) break;
    out += text.slice(lastLineEnd(text, a, i), i);
  }
  return out;
}
function lastLineEnd(text, a, end) {
  for (let i = end - 1; i > a; i--) {
    if (isLineEnd(text.charCodeAt(i))) return i;
  }
  return a;
}

export {
  unquote,
  stringValue,
  isMarkdownString,
  oneLine,
  titleValue,
  accTitleValue,
  accDescrValue
};
