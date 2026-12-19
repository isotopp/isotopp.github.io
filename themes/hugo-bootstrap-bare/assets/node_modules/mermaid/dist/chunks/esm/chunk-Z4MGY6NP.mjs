import {
  checkCssColor
} from "./chunk-MY6BSTRB.mjs";

// shared/src/config/authored.ts
function authoredColours(config) {
  const vars = config.themeVariables;
  const names = /* @__PURE__ */ new Set();
  if (typeof vars !== "object" || vars === null) return names;
  for (const [name, v] of Object.entries(vars)) {
    if (typeof v === "string" && checkCssColor(v) !== void 0) names.add(name);
  }
  return names;
}

export {
  authoredColours
};
