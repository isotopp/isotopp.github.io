import {
  MermaidError,
  builtInRow,
  familyNames,
  tableMeasurerWith
} from "./chunk-MY6BSTRB.mjs";

// core/src/text/font-tables.ts
var DIGITS = (127 - 32 + 256 - 160) * 2;
var RE_PACKED = /^[0-9a-z]*$/i;
function familyName(name) {
  const names = typeof name === "string" ? familyNames(name) : [];
  return names.length === 1 ? names[0] : void 0;
}
function isPacked(value, digits = DIGITS) {
  return typeof value === "string" && value.length === digits && RE_PACKED.test(value);
}
var isNumber = (v) => typeof v === "number" && v >= 0 && v < Infinity;
var NUMBER = "a number, 0 or more";
var PACKED = `${DIGITS} base-36 digits`;
var FIELDS = [
  ["format", (v) => v === 1 || v === 2, "1 or 2"],
  ["family", familyName, "one family name"],
  [
    "aliases",
    (v) => v === void 0 || Array.isArray(v) && v.every(familyName),
    "a list of family names"
  ],
  ["ascent", isNumber, NUMBER],
  ["descent", isNumber, NUMBER],
  ["lineGap", isNumber, NUMBER],
  ["regular", isPacked, PACKED],
  ["bold", (v) => v === void 0 || isPacked(v), PACKED]
];
var RANGE_FROM = 256;
var RANGE_TO = 65535;
var BOUND = `an integer from ${RANGE_FROM} to ${RANGE_TO}`;
var isBound = (v) => Number.isInteger(v) && v >= RANGE_FROM && v <= RANGE_TO;
function rangeProblem(v, at) {
  if (typeof v !== "object" || v === null)
    return `${at} must be a range { from, to, regular, bold? }`;
  const r = v;
  if (!isBound(r.from)) return `${at}.from must be ${BOUND}`;
  if (!isBound(r.to) || r.to < r.from) return `${at}.to must be ${BOUND}, from or more`;
  const digits = (r.to - r.from + 1) * 2;
  const what = `${digits} base-36 digits, two per code point from ${r.from} to ${r.to}`;
  if (!isPacked(r.regular, digits)) return `${at}.regular must be ${what}`;
  if (r.bold !== void 0 && !isPacked(r.bold, digits)) return `${at}.bold must be ${what}`;
  return void 0;
}
function rangeMap(ranges, weight) {
  const out = /* @__PURE__ */ new Map();
  for (const r of ranges) {
    const packed = r[weight] ?? r.regular;
    for (let c = r.from; c <= r.to; c++) {
      const at = (c - r.from) * 2;
      if (!out.has(c)) out.set(c, parseInt(packed.slice(at, at + 2), 36));
    }
  }
  return out;
}
function rangesProblem(e) {
  if (e.format === 1)
    return e.ranges === void 0 ? void 0 : "ranges must be absent in format 1";
  if (!Array.isArray(e.ranges))
    return "ranges must be a list of ranges { from, to, regular, bold? }";
  for (const [i, r] of e.ranges.entries()) {
    const problem = rangeProblem(r, `ranges[${i}]`);
    if (problem) return problem;
  }
  return void 0;
}
function checked(entry, i) {
  const e = entry ?? {};
  const name = typeof e.family === "string" ? ` ("${e.family}")` : "";
  const fail = (problem2) => {
    throw new MermaidError("SEMANTIC", `Font table ${i}${name}: ${problem2}.`);
  };
  for (const [key2, ok, what] of FIELDS) if (!ok(e[key2])) fail(`${key2} must be ${what}`);
  const problem = rangesProblem(e);
  if (problem) fail(problem);
  const { family, aliases = [], ascent, descent, lineGap, ranges = [] } = entry;
  const regular = entry.regular.toLowerCase();
  const names = [family, ...aliases].map(familyName);
  const bold = entry.bold?.toLowerCase() ?? regular;
  const row = [ascent, descent, lineGap, regular, bold];
  if (!ranges.length) return [names, row, [names, row]];
  const maps = [rangeMap(ranges, "regular"), rangeMap(ranges, "bold")];
  const key = [names, row, maps.map((m) => [...m])];
  return [names, [ascent, descent, lineGap, regular, bold, maps], key];
}
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
function createTableMeasurer(options = {}) {
  const { faces: list = [] } = options;
  if (!Array.isArray(list)) throw new MermaidError("SEMANTIC", "Font tables must be a list.");
  const rows = list.map(checked);
  const given = /* @__PURE__ */ new Map();
  for (const [names, row] of rows) for (const n of names) if (!given.has(n)) given.set(n, row);
  return tableMeasurerWith(
    (name) => given.get(name) ?? builtInRow(name),
    rows.length ? `table:${hash(JSON.stringify(rows.map(([, , key]) => key)))}` : "table"
  );
}
export {
  createTableMeasurer
};
