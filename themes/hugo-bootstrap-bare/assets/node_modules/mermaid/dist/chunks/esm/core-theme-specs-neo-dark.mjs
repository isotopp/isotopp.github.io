import {
  REDUX_DARK_SERIES
} from "./chunk-JM56O6AN.mjs";
import {
  DARK_HUE_SOURCES,
  gitLabelRules
} from "./chunk-RAHFOBGE.mjs";
import {
  BASE_PLOT,
  DEFAULT_FONT_FAMILY,
  LABEL_SCALE,
  NEO_ARROWHEADS,
  REDUX_PADDING,
  darkenedScale,
  gitPalettes
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/neo-dark.ts
var NEO_DARK_GIT = gitPalettes(
  ["#0b0000", "#4d1037", "#3f5258", "#4f2f1b", "#6e0a0a", "#3b0048", "#995a01", "#154706"],
  "lightenHsl"
);
var neoDark = {
  name: "neo-dark",
  dark: true,
  family: "neo",
  base: {
    primaryColor: "#1f2020",
    // v12 lighten(primaryColor, 16) and adjust(primaryColor, { h: -160 }).
    secondaryColor: "#474949",
    tertiaryColor: "#201f1f",
    background: "#333333",
    primaryTextColor: "#e0dfdf",
    lineColor: "#cccccc",
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: "14px"
  },
  tokens: {
    // D183: v12 neo-dark had 1; 2 like `neo`.
    strokeWidth: 2,
    clusterStrokeWidth: 1,
    radius: 3,
    fontWeight: "normal",
    spacing1: 4,
    spacing2: 8,
    spacing3: 16,
    ...NEO_ARROWHEADS,
    ...REDUX_PADDING,
    // v12 theme-neo-dark.js: outlines take the blue-to-red gradient (D182).
    useGradient: true
  },
  rules: {
    ...gitLabelRules("invert(lightenHsl(#1f2020, 16%))", "#cccccc")
  },
  values: {
    // v12 `drop-shadow( 1px 2px 2px rgba(185,185,185,0.2))`, normalised for `checkFilter`.
    dropShadow: "drop-shadow(1px 2px 2px rgb(185 185 185 / 0.2))",
    mainBkg: "#2a2020",
    textColor: "#cccccc",
    // v12 invert(background), whatever the mode.
    primaryBorderColor: "#cccccc",
    // v12 has #b8b6b6, which is 4.49:1 on secondaryColor; a shade lighter meets AA (D183).
    secondaryTextColor: "#b9b7b7",
    tertiaryTextColor: "#dfe0e0",
    nodeTextColor: "#e0dfdf",
    titleColor: "#dfe0e0",
    border2: "#ffffff40",
    noteBkgColor: "#fff5ad",
    // khroma darken(secondaryColor, 10), whatever the mode.
    mutedBorder: "#2e3030",
    errorBkgColor: "#201f1f",
    errorTextColor: "#dfe0e0",
    // v12 theme-neo-dark.js (D182).
    gradientStart: "#0042eb",
    gradientStop: "#eb0042"
  },
  // v12 theme-neo-dark.js: hue steps darkened by 25 (75 under darkMode).
  palettes: {
    plotColorArray: BASE_PLOT,
    ...darkenedScale(DARK_HUE_SOURCES, 25),
    cScaleLabel: LABEL_SCALE,
    seriesColorArray: REDUX_DARK_SERIES,
    ...NEO_DARK_GIT
  },
  darkModePalettes: {
    ...darkenedScale(DARK_HUE_SOURCES, 75),
    gitBranchLabel: NEO_DARK_GIT.gitBranchLabel.map(() => "black")
  }
};
var neo_dark_default = neoDark;
export {
  neo_dark_default as default
};
