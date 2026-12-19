import {
  checkColor,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-c4/src/beta/model.ts
function isC4Beta(model) {
  return "kind" in model;
}

// diagram-c4/src/beta/colour.ts
var RE_WORD = /^[\w-]+$/;
var RE_CURRENT = /^currentColor$/i;
function styleColour(value) {
  const named = !RE_WORD.test(value) || RE_CURRENT.test(value);
  return named || parseColor(value) ? checkColor(value) : void 0;
}

// diagram-c4/src/beta/style-keys.ts
var PAINT_KEYS = /* @__PURE__ */ new Set(["fill", "stroke", "color", "line"]);
function stylesByTarget(model) {
  const out = /* @__PURE__ */ new Map();
  for (const style of model.styles) {
    const target = out.get(style.target);
    if (target) target.push(style);
    else out.set(style.target, [style]);
  }
  return out;
}
function keysOf(styles, targets) {
  const keys = {};
  for (const target of targets)
    for (const style of styles.get(target) ?? [])
      for (const { key, value } of style.entries)
        if (PAINT_KEYS.has(key)) {
          const said = { key, value, target, ast: style.ast };
          keys[key] = said;
        }
  return keys;
}

export {
  isC4Beta,
  styleColour,
  stylesByTarget,
  keysOf
};
