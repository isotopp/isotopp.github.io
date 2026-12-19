import {
  REDUX_DARK_BASE,
  REDUX_DARK_GIT,
  REDUX_DARK_GIT_DARK_MODE,
  REDUX_DARK_TOKENS,
  REDUX_DARK_VALUES
} from "./chunk-JM56O6AN.mjs";
import {
  gitLabelRules
} from "./chunk-RAHFOBGE.mjs";
import {
  BASE_PLOT,
  INVERTED_SCALE,
  TAILWIND_300,
  TAILWIND_400,
  paletteSlots,
  series
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/redux-dark-color.ts
var theme = {
  name: "redux-dark-color",
  dark: true,
  family: "redux",
  base: REDUX_DARK_BASE,
  tokens: REDUX_DARK_TOKENS,
  rules: {
    ...gitLabelRules("invert(lightenHsl(#1f2020, 16%))", "#cccccc")
  },
  values: {
    ...REDUX_DARK_VALUES,
    // v12 draws labels on its series colours in the light ink here.
    seriesTextColor: "#28253d"
  },
  palettes: {
    plotColorArray: BASE_PLOT,
    borderColorArray: TAILWIND_400,
    bkgColorArray: [],
    cScale: TAILWIND_300,
    cScaleInv: INVERTED_SCALE,
    // v12 theme-redux-dark-color.js: each label is its slot darkened by 75.
    cScaleLabel: paletteSlots((i) => `darkenHsl(cScale${i}, 75%)`),
    // v12 `pie<i+1> ||= cScale<i>`: reads of the Tailwind-300 `cScale`, so they follow an
    // author's `cScale` override (D334), then v12's fixed 900 shades as tints.
    seriesColorArray: [
      ...paletteSlots((i) => `cScale${i}`),
      ...series("#701a75 #134e4a #7c2d12 #581c87 #14532d #4c1d95 #7f1d1d #713f12")
    ],
    ...REDUX_DARK_GIT
  },
  darkModePalettes: REDUX_DARK_GIT_DARK_MODE
};
var redux_dark_color_default = theme;

export {
  redux_dark_color_default
};
