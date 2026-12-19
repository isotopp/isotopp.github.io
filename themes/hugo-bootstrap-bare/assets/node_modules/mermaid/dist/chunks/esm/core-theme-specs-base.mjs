import {
  CLASSIC_ARROWHEADS,
  CLASSIC_PADDING
} from "./chunk-IOQQCZSS.mjs";
import "./chunk-RAHFOBGE.mjs";
import {
  BASE_PLOT,
  BASE_SERIES,
  DEFAULT_FONT_FAMILY,
  LABEL_SCALE,
  darkenedScale,
  gitPalettes,
  gitSources,
  hueSources
} from "./chunk-MY6BSTRB.mjs";

// core/src/theme/specs/base.ts
var SOURCES = hueSources(true);
var GIT = gitSources("primaryColor", "secondaryColor", "tertiaryColor");
var base = {
  name: "base",
  dark: false,
  family: "classic",
  base: {
    primaryColor: "#fff4dd",
    // v12 adjust(primaryColor, { h: -120 }) and { h: 180, l: 5 }: #f4ddff and #f6f9ff.
    secondaryColor: "adjustHue(primaryColor, -120)",
    tertiaryColor: "lightenHsl(adjustHue(primaryColor, 180), 5%)",
    background: "#f4f4f4",
    primaryTextColor: "#333333",
    // v12 invert(background): #0b0b0b.
    lineColor: "invert(background)",
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: "16px"
  },
  tokens: {
    strokeWidth: 1,
    clusterStrokeWidth: 1,
    radius: 5,
    fontWeight: "normal",
    spacing1: 4,
    spacing2: 8,
    spacing3: 16,
    ...CLASSIC_ARROWHEADS,
    ...CLASSIC_PADDING,
    useGradient: false
  },
  // v12 theme-base.js sets the note colours in its constructor, so neither darkMode nor
  // primaryTextColor moves them (#825).
  values: { noteBkgColor: "#fff5ad", noteTextColor: "#333333" },
  rules: {
    // v12 theme-base.js draws errors in the tertiary colours (#825).
    errorBkgColor: "tertiaryColor",
    errorTextColor: "tertiaryTextColor"
  },
  // v12 theme-base.js: hue steps darkened by 25 (75 under darkMode); git darkened by 25
  // (lightened under darkMode, with black branch labels).
  palettes: {
    plotColorArray: BASE_PLOT,
    ...darkenedScale(SOURCES, 25),
    cScaleLabel: LABEL_SCALE,
    // v12 theme-base.js's series, every slot derived from the base colours (D656).
    seriesColorArray: BASE_SERIES,
    ...gitPalettes(GIT)
  },
  darkModePalettes: {
    ...darkenedScale(SOURCES, 75),
    ...gitPalettes(GIT, "lightenHsl", "black")
  }
};
var base_default = base;
export {
  base_default as default
};
