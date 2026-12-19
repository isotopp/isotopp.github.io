import {
  decodeEntities
} from "./chunk-VWTZUDWZ.mjs";
import {
  DEFAULT_THEME,
  loadedTheme,
  resolveThemeName,
  sectionOf
} from "./chunk-MY6BSTRB.mjs";

// mermaid-base/src/web-fonts.ts
var DEFAULT_WEIGHTS = [400, 700];
var THEME_FONT_KEYS = ["fontFamily", "zenumlFontFamily"];
var FONT_LOAD_TIMEOUT_MS = 3e3;
var OBLIQUE_ANGLES = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:deg|grad|rad|turn)?(?:\s+([+-]?(?:\d+\.?\d*|\.\d+))(?:deg|grad|rad|turn)?)?$/i;
var stripQuotes = (name) => name.trim().replace(/^(['"])(.*)\1$/, "$2").trim();
var trimSemicolons = (text) => {
  let end = text.length;
  while (text[end - 1] === ";") end--;
  return text.slice(0, end);
};
var stackFamilies = (stack) => stack.split(",").map((part) => stripQuotes(trimSemicolons(part.trim())).toLowerCase()).filter((name) => name !== "");
var nonEmptyString = (value) => typeof value === "string" && value.trim() !== "" ? value : void 0;
function addWeight(value, weights) {
  if (typeof value !== "number" && typeof value !== "string") return;
  if (typeof value === "string" && value.trim() === "") return;
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isInteger(n) && n >= 1 && n <= 1e3) weights.add(n);
}
function collectObjectFonts(sec, stacks, weights) {
  for (const [key, value] of Object.entries(sec)) {
    if (key === "fontFamily" || key.endsWith("FontFamily")) {
      const stack = nonEmptyString(value);
      if (stack) stacks.push(stack);
    } else if (key === "fontWeight" || key.endsWith("FontWeight")) {
      addWeight(value, weights);
    }
  }
}
function collectSectionFonts(config, section, stacks, weights) {
  if (!section) return;
  const names = typeof section === "string" ? [section] : section;
  for (const name of names) {
    const sec = config[name];
    if (sec && typeof sec === "object") {
      collectObjectFonts(sec, stacks, weights);
    }
  }
}
function collectThemeFonts(config, stacks, weights) {
  const vars = config.themeVariables;
  const choice = resolveThemeName(config.theme);
  const primary = loadedTheme(choice.name) ?? loadedTheme(DEFAULT_THEME);
  const dark = choice.dark ? loadedTheme(choice.dark) : void 0;
  if (vars) {
    for (const key of THEME_FONT_KEYS) {
      const stack = nonEmptyString(vars[key]);
      if (stack) stacks.push(stack);
    }
    addWeight(vars.fontWeight, weights);
  }
  if (!nonEmptyString(vars?.fontFamily)) {
    if (primary?.base.fontFamily) stacks.push(primary.base.fontFamily);
    if (dark?.base.fontFamily && dark.base.fontFamily !== primary?.base.fontFamily) {
      stacks.push(dark.base.fontFamily);
    }
  }
  addWeight(primary?.tokens.fontWeight, weights);
  addWeight(dark?.tokens.fontWeight, weights);
}
function diagramFonts(config, section) {
  const stacks = [];
  const weights = new Set(DEFAULT_WEIGHTS);
  collectThemeFonts(config, stacks, weights);
  const altFont = nonEmptyString(config.altFontFamily);
  if (altFont) stacks.push(altFont);
  collectSectionFonts(config, section, stacks, weights);
  const families = /* @__PURE__ */ new Set();
  for (const stack of stacks) {
    for (const name of stackFamilies(stack)) families.add(name);
  }
  return { families, weights };
}
function addNonWhitespace(text, chars) {
  for (const ch of text) {
    if (ch > " ") chars.add(ch);
  }
}
function sampleText(source, labels) {
  const chars = /* @__PURE__ */ new Set(["a"]);
  addNonWhitespace(source, chars);
  if (labels) {
    for (const label of labels) {
      addNonWhitespace(label, chars);
      if (label.includes("&")) addNonWhitespace(decodeEntities(label), chars);
    }
  }
  return [...chars].join("");
}
function browserFonts() {
  if (typeof document === "undefined") return void 0;
  const fonts = document.fonts;
  if (!fonts?.size || typeof fonts.load !== "function" || typeof fonts[Symbol.iterator] !== "function") {
    return void 0;
  }
  return fonts;
}
function obliqueStyles(rest) {
  if (rest === "") return ["italic"];
  const m = OBLIQUE_ANGLES.exec(rest);
  if (!m) return ["italic"];
  const first = Number(m[1]);
  if (m[2] === void 0) return first === 0 ? ["normal"] : ["italic"];
  const second = Number(m[2]);
  const min = Math.min(first, second);
  const max = Math.max(first, second);
  if (min === 0 && max === 0) return ["normal"];
  return min <= 0 && max >= 0 ? ["normal", "italic"] : ["italic"];
}
function faceStyles(style) {
  const s = style?.trim().toLowerCase() ?? "normal";
  if (s === "italic") return ["italic"];
  if (s === "oblique" || s.startsWith("oblique ")) return obliqueStyles(s.slice(7).trim());
  return ["normal"];
}
function pendingFamilies(fonts, families) {
  const pending = /* @__PURE__ */ new Map();
  for (const face of fonts) {
    if (face.status !== "unloaded" && face.status !== "loading") continue;
    const raw = stripQuotes(face.family);
    const norm = raw.toLowerCase();
    if (!families.has(norm)) continue;
    let entry = pending.get(norm);
    if (!entry) pending.set(norm, entry = { raw, styles: /* @__PURE__ */ new Set() });
    for (const st of faceStyles(face.style)) entry.styles.add(st);
  }
  return [...pending.values()];
}
function isFontReady(fonts, spec, sample) {
  if (typeof fonts.check !== "function") return false;
  try {
    return fonts.check(spec, sample);
  } catch {
    return false;
  }
}
function queueFontLoads(fonts, entries, weights, sample) {
  const loads = [];
  for (const { raw, styles } of entries) {
    const quoted = JSON.stringify(raw);
    for (const style of styles) {
      const prefix = style === "italic" ? "italic " : "";
      for (const weight of weights) {
        const spec = `${prefix}${weight} 16px ${quoted}`;
        if (isFontReady(fonts, spec, sample)) continue;
        loads.push(
          Promise.resolve().then(() => fonts.load(spec, sample)).catch(() => void 0)
        );
      }
    }
  }
  return loads;
}
function remainingMs(timeoutMs, budget) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return void 0;
  if (!budget) return timeoutMs;
  budget.deadline ??= Date.now() + timeoutMs;
  return Math.max(0, budget.deadline - Date.now());
}
async function waitBounded(promise, waitMs) {
  if (waitMs === void 0) {
    await promise;
    return;
  }
  if (waitMs <= 0) return;
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(resolve, waitMs);
  });
  try {
    await Promise.race([promise, timeout]);
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
async function loadWebFonts(config, source, options = {}) {
  const { section, timeoutMs = FONT_LOAD_TIMEOUT_MS, budget, labels } = options;
  if (budget?.deadline !== void 0 && Date.now() >= budget.deadline) return;
  const fonts = browserFonts();
  if (!fonts) return;
  const { families, weights } = diagramFonts(config, section);
  if (families.size === 0) return;
  const pending = pendingFamilies(fonts, families);
  if (pending.length === 0) return;
  const loads = queueFontLoads(fonts, pending, weights, sampleText(source, labels));
  if (loads.length > 0) await waitBounded(Promise.all(loads), remainingMs(timeoutMs, budget));
}
function web_fonts_default(a, budget) {
  return loadWebFonts(a.prepared.config, a.source, {
    section: sectionOf(a.detected, a.plugin),
    budget,
    labels: a.plugin.labels?.(a.prepared.parse.model)
  });
}
export {
  web_fonts_default as default,
  loadWebFonts
};
