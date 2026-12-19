import {
  shownValue
} from "./chunk-KES5AG7G.mjs";
import {
  checkCssColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-sankey/src/codes.ts
var SANKEY_CYCLE = "SANKEY_CYCLE";
var SANKEY_INVALID_VALUE = "SANKEY_INVALID_VALUE";
var SANKEY_VALUE_TRAILING_TEXT = "SANKEY_VALUE_TRAILING_TEXT";
var SANKEY_CONFIG_INVALID = "SANKEY_CONFIG_INVALID";
var SANKEY_COLOR_INVALID = "SANKEY_COLOR_INVALID";

// diagram-sankey/src/generated/config-defaults.ts
var sankeyConfigDefaults = {
  "useMaxWidth": true,
  "width": 600,
  "height": 400,
  "linkColor": "gradient",
  "nodeAlignment": "justify",
  "showValues": true,
  "prefix": "",
  "suffix": "",
  "nodeWidth": 10,
  "nodePadding": 12,
  "labelStyle": "legacy"
};

// diagram-sankey/src/config.ts
var DEFAULTS = sankeyConfigDefaults;
var ALIGNMENTS = Object.keys({
  left: true,
  right: true,
  center: true,
  justify: true
});
var LABEL_STYLES = Object.keys({
  legacy: true,
  outlined: true
});
var MODES = /* @__PURE__ */ new Set(["gradient", "source", "target"]);
function linkPaint(given) {
  if (typeof given !== "string") return void 0;
  return MODES.has(given) ? given : checkCssColor(given);
}
var length = (value) => {
  let n = Number.NaN;
  if (typeof value === "number") n = value;
  else if (typeof value === "string" && value.trim() !== "") n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : void 0;
};
var oneOf = (values) => (value) => typeof value === "string" && values.includes(value) ? value : void 0;
var ofType = (type) => (value) => typeof value === type ? value : void 0;
var LENGTH = [length, "a number of 0 or more"];
var READERS = {
  width: LENGTH,
  height: LENGTH,
  nodeWidth: LENGTH,
  nodePadding: LENGTH,
  nodeAlignment: [oneOf(ALIGNMENTS), `one of ${ALIGNMENTS.join(", ")}`],
  showValues: [ofType("boolean"), "true or false"],
  prefix: [ofType("string"), "a string"],
  suffix: [ofType("string"), "a string"],
  labelStyle: [oneOf(LABEL_STYLES), `one of ${LABEL_STYLES.join(", ")}`],
  useMaxWidth: [ofType("boolean"), "true or false"]
};
function readNodeColors(given) {
  const colours = /* @__PURE__ */ new Map();
  const dropped = [];
  if (given === void 0) return { colours, dropped };
  if (given === null || typeof given !== "object" || Array.isArray(given)) return void 0;
  for (const [id, value] of Object.entries(given)) {
    const colour = typeof value === "string" ? checkCssColor(value) : void 0;
    if (colour) colours.set(id, colour);
    else dropped.push([`nodeColors.${id}`, shownValue(value)]);
  }
  return { colours, dropped };
}
var invalid = (key, value, wants, using) => ({
  code: SANKEY_CONFIG_INVALID,
  message: `sankey.${key} is ${shownValue(value)}, not ${wants}; using ${using}`,
  path: `sankey.${key}`
});
function sankeyLayoutConfig(section, warn) {
  const s = section ?? {};
  const out = {};
  for (const key of Object.keys(READERS)) {
    const [read2, wants] = READERS[key];
    const value = s[key];
    const got = value === void 0 ? void 0 : read2(value);
    out[key] = got ?? DEFAULTS[key];
    if (value !== void 0 && got === void 0)
      warn?.(invalid(key, value, wants, `the default ${shownValue(DEFAULTS[key])}`));
  }
  const dropped = [];
  const linkColor = s.linkColor === void 0 ? void 0 : linkPaint(s.linkColor);
  if (s.linkColor !== void 0 && linkColor === void 0)
    dropped.push(["linkColor", shownValue(s.linkColor)]);
  const read = readNodeColors(s.nodeColors);
  if (read) dropped.push(...read.dropped);
  else warn?.(invalid("nodeColors", s.nodeColors, "an object of node colours", "none"));
  if (dropped.length > 0)
    warn?.({
      code: SANKEY_COLOR_INVALID,
      message: `Not a colour, so the default is drawn instead: ${dropped.map(([key, value]) => `sankey.${key} ${value}`).join(", ")}`,
      path: `sankey.${dropped[0][0]}`
    });
  return {
    ...out,
    nodeColors: read?.colours ?? /* @__PURE__ */ new Map(),
    linkColor: linkColor ?? DEFAULTS.linkColor
  };
}

export {
  SANKEY_CYCLE,
  SANKEY_INVALID_VALUE,
  SANKEY_VALUE_TRAILING_TEXT,
  sankeyConfigDefaults,
  sankeyLayoutConfig
};
