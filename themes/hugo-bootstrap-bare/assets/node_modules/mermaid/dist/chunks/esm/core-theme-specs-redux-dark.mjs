import {
  REDUX_DARK_BASE,
  REDUX_DARK_GIT,
  REDUX_DARK_GIT_DARK_MODE,
  REDUX_DARK_SERIES,
  REDUX_DARK_TOKENS,
  REDUX_DARK_VALUES
} from "./chunk-JM56O6AN.mjs";
import {
  CONTRAST_LABELS,
  DARK_HUE_SOURCES,
  gitLabelRules
} from "./chunk-RAHFOBGE.mjs";
import {
  BASE_PLOT,
  darkenedScale
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/redux-dark.ts
var theme = {
  name: "redux-dark",
  dark: true,
  family: "redux",
  base: REDUX_DARK_BASE,
  tokens: REDUX_DARK_TOKENS,
  rules: {
    ...gitLabelRules("invert(lightenHsl(#1f2020, 16%))", "#cccccc")
  },
  values: REDUX_DARK_VALUES,
  // v12 theme-redux-dark.js: hue steps darkened by 25 (75 under darkMode); git as base derives it.
  palettes: {
    plotColorArray: BASE_PLOT,
    ...darkenedScale(DARK_HUE_SOURCES, 25),
    // D544: the label ink, black where it fails on the fill (slot 8); darkMode reads it too.
    cScaleLabel: CONTRAST_LABELS,
    seriesColorArray: REDUX_DARK_SERIES,
    ...REDUX_DARK_GIT
  },
  darkModePalettes: { ...darkenedScale(DARK_HUE_SOURCES, 75), ...REDUX_DARK_GIT_DARK_MODE }
};
var redux_dark_default = theme;
export {
  redux_dark_default as default
};
