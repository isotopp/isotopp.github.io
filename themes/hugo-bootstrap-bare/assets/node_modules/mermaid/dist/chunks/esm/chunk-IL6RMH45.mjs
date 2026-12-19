// shared/src/parser/facet.ts
var span = (start, end) => ({ start, end });
function trimmed(text, r, keepBlank = false) {
  let { start, end } = r;
  while (start < end && /\s/.test(text[start])) start++;
  while (end > start && /\s/.test(text[end - 1])) end--;
  return start < end || !keepBlank ? span(start, end) : span(r.start, r.end);
}
function code(text) {
  const runs = text.match(/`+/g) ?? [];
  const fence = "`".repeat(Math.max(0, ...runs.map((r) => r.length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") || text === "" ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

export {
  span,
  trimmed,
  code
};
