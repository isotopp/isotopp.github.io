import {
  rawConfigNumber,
  shownValue
} from "./chunk-KES5AG7G.mjs";
import {
  readLabel
} from "./chunk-VWTZUDWZ.mjs";

// diagram-packet/src/generated/config-defaults.ts
var packetConfigDefaults = {
  "useMaxWidth": true,
  "rowHeight": 32,
  "bitWidth": 32,
  "bitsPerRow": 32,
  "showBits": true,
  "bitOrder": "ascending",
  "paddingX": 5,
  "paddingY": 5
};

// diagram-packet/src/config.ts
var KEYS = {
  rowHeight: true,
  bitWidth: true,
  bitsPerRow: true,
  showBits: true,
  bitOrder: true,
  paddingX: true,
  paddingY: true
};
var { useMaxWidth: _onlyTheRendererReadsIt, ...schemaDefaults } = packetConfigDefaults;
function hasEveryDefault(d) {
  return Object.keys(KEYS).every((k) => Reflect.get(d, k) !== void 0);
}
if (!hasEveryDefault(schemaDefaults)) {
  throw new Error("config.schema.yaml gives a PacketDiagramConfig key no default");
}
var PACKET_CONFIG_DEFAULTS = Object.freeze(schemaDefaults);
var LENGTHS = [
  ["rowHeight", 1, false, "a number of 1 or more"],
  ["bitWidth", 1, false, "a number of 1 or more"],
  ["bitsPerRow", 1, true, "a whole number of 1 or more"],
  ["paddingX", 0, false, "a number of 0 or more"],
  ["paddingY", 0, false, "a number of 0 or more"]
];
function packetConfig(section) {
  const given = section ?? {};
  const out = { ...PACKET_CONFIG_DEFAULTS };
  const problems = [];
  for (const [key, min, whole, wants] of LENGTHS) {
    const value = given[key];
    if (value === void 0) continue;
    const n = rawConfigNumber(value);
    if (Number.isFinite(n) && n >= min && (!whole || Number.isInteger(n))) {
      out[key] = n;
      continue;
    }
    const used = PACKET_CONFIG_DEFAULTS[key];
    problems.push({
      key,
      message: `packet.${key} is ${shownValue(value)}, not ${wants}; using the default ${used}.`
    });
  }
  if (given.showBits !== void 0) out.showBits = Boolean(given.showBits);
  if (given.bitOrder !== void 0) {
    out.bitOrder = given.bitOrder === "descending" ? "descending" : "ascending";
  }
  return { config: Object.freeze(out), problems };
}

// diagram-packet/src/label-source.ts
function packetLabelSource(label, ctx) {
  if (typeof label === "string") return readLabel(label, {}, ctx);
  const markdown = label.markdown === true;
  return readLabel(markdown ? label.label.slice(1, -1) : label.label, { markdown }, ctx);
}

export {
  packetConfigDefaults,
  packetConfig,
  packetLabelSource
};
