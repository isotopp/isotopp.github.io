import {
  hueSources,
  paletteSlots
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/scales.ts
var DARK_HUE_SOURCES = /* @__PURE__ */ hueSources(
  true,
  "primaryColor",
  "ifSet(secondaryColor, lightenHsl(#1f2020, 16%))",
  "ifSet(tertiaryColor, adjustHue(#1f2020, -160))"
);
var CONTRAST_LABELS = /* @__PURE__ */ paletteSlots(
  (i) => `contrast(cScale${i}, scaleLabelColor, #000000)`
);
var darkModeLabels = (keep = {}) => paletteSlots((i) => keep[i] ?? "ifSet(scaleLabelColor, #000000)");
var classicGitLabels = (label) => paletteSlots((i) => i === 0 || i === 3 ? `invert(${label})` : label, 8);
var fixedGit = (git) => ({
  git,
  gitInv: git.map((c) => `invert(${c})`)
});
var gitLabelRules = (text, border, background = "secondaryColor") => ({
  badgeTextColor: `ifSet(secondaryTextColor, ${text})`,
  badgeBkg: background,
  calloutBorder: `ifSet(primaryBorderColor, ${border})`
});

export {
  DARK_HUE_SOURCES,
  CONTRAST_LABELS,
  darkModeLabels,
  classicGitLabels,
  fixedGit,
  gitLabelRules
};
