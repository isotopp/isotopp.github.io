import {
  Kind
} from "./chunk-VWTZUDWZ.mjs";

// shared/src/parser/document.ts
function quoteFound(raw, empty) {
  const text = raw.trim();
  if (empty !== void 0 && text === "") return empty;
  return text.length > 24 ? `\`${text.slice(0, 24)}\u2026\`` : `\`${text}\``;
}
function tokenRange(tokens, j) {
  return { start: tokens.start[j] ?? 0, end: tokens.end[j] ?? 0 };
}
function probeTested(probe, tokens, j, kinds, from = 0) {
  if (probe?.isAt(tokens, j, from)) probe.tested(kinds, tokens.start[j] ?? 0);
}
function mentionId(mentions, base) {
  const n = (mentions.get(base) ?? 0) + 1;
  mentions.set(base, n);
  return n === 1 ? base : `${base}@${n}`;
}
function parseWarnings(st) {
  return st.diagnostics.list.filter((d) => d.severity === "warning");
}
function finishDocument(st, model, doc, tokens, options, probe) {
  const ast = {
    id: "doc",
    type: "Document",
    range: { start: doc.start, end: doc.end },
    children: doc.children
  };
  return st.result(model, ast, tokens, options, probe);
}
var TokenParser = class {
  constructor(src) {
    this.src = src;
  }
  i = 0;
  kind(j = this.i) {
    return this.tokens.kind[j] ?? Kind.EOF;
  }
};
var OffsetTokenParser = class extends TokenParser {
  start(j) {
    return this.tokens.start[j] ?? 0;
  }
  end(j) {
    return this.tokens.end[j] ?? 0;
  }
};

export {
  quoteFound,
  tokenRange,
  probeTested,
  mentionId,
  parseWarnings,
  finishDocument,
  TokenParser,
  OffsetTokenParser
};
