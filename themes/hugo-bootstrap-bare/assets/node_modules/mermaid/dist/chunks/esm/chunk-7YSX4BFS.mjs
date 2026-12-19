import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  checkColor,
  scale,
  transforms
} from "./chunk-MY6BSTRB.mjs";

// shared/src/svg/unknown-icon.ts
var UNKNOWN_ICON_SIZE = 80;
function unknownIcon() {
  const white = checkColor("#fff");
  const question = {
    fill: white,
    ...checkStyle(["font-family: ArialMT, Arial", "font-size: 67.75px"]).text
  };
  return {
    tag: "g",
    attrs: {},
    children: [
      {
        tag: "rect",
        attrs: {
          width: UNKNOWN_ICON_SIZE,
          height: UNKNOWN_ICON_SIZE,
          fill: checkColor("#087ebf"),
          "stroke-width": 0
        }
      },
      { tag: "text", attrs: { x: 21.16, y: 64.67, ...question }, children: ["?"] }
    ]
  };
}
function scaledUnknownIcon(size) {
  const glyph = unknownIcon();
  return {
    ...glyph,
    attrs: { ...glyph.attrs, transform: transforms(scale(size / UNKNOWN_ICON_SIZE)) }
  };
}

export {
  unknownIcon,
  scaledUnknownIcon
};
