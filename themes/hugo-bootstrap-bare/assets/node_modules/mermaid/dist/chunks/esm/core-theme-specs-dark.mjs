import {
  redux_dark_color_default
} from "./chunk-SHNBTU3A.mjs";
import "./chunk-JM56O6AN.mjs";
import "./chunk-RAHFOBGE.mjs";
import {
  DEFAULT_FONT_FAMILY,
  paletteSlots
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/dark.ts
var INK = "#e8e9f7";
var BORDER = "#8a8ff5";
var theme = {
  ...redux_dark_color_default,
  name: "dark",
  family: "indigo",
  // The redux font is not inherited: this theme draws in the default stack (D929).
  base: {
    ...redux_dark_color_default.base,
    fontFamily: DEFAULT_FONT_FAMILY,
    background: "#13141f",
    primaryTextColor: INK,
    lineColor: INK
  },
  palettes: {
    ...redux_dark_color_default.palettes,
    // The chart series (D909): a soft indigo for the first, which is the bars of most charts,
    // then the item colours from their orange on, which is most often a line over the bars.
    plotColorArray: ["#7175cf", ...paletteSlots((i) => `borderColorArray${(i + 2) % 12}`)]
  },
  // The tips of a diamond are rounded by 4 px (D909).
  tokens: { ...redux_dark_color_default.tokens, diamondRadius: 4 },
  values: {
    ...redux_dark_color_default.values,
    primaryBorderColor: BORDER,
    nodeBorder: BORDER,
    mainBkg: "#23254a",
    textColor: INK,
    nodeTextColor: INK,
    titleColor: INK
  }
};
var dark_default = theme;
export {
  dark_default as default
};
