import {
  fontSizePx
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style
} from "./chunk-MY6BSTRB.mjs";

// shared/src/svg/graph.ts
var TAG_RADIUS = 6;
function blank(label) {
  return label.lines.every((line) => line.every((s) => s.kind !== "box" && !s.text.trim()));
}
function edgeLabel(w, label, at, id, paint) {
  if (blank(label)) return;
  const { fill, stroke, text, patch } = paint;
  const width = label.width + patch.x;
  const height = label.height + patch.y;
  w.open("g", { class: "edgeLabel", "data-id": id });
  w.outline("label", "rect", {
    x: at.x - width / 2,
    y: at.y - height / 2,
    width,
    height,
    rx: TAG_RADIUS,
    fill,
    stroke,
    "stroke-width": 1
  });
  w.label(label, at.x, at.y, text);
  w.close();
}
function emphasisBits(style) {
  const t = style.text;
  const weight = t["font-weight"];
  const bold = weight === "bold" || weight === "bolder" || Number(weight) >= 600;
  return (bold ? Style.Bold : 0) | (t["font-style"] === "italic" ? Style.Italic : 0);
}
function addsEmphasis(label, style) {
  const mask = (Style.Bold | Style.Italic) & ~emphasisBits(style);
  return label.lines.some((line) => line.some((run) => (run.style & mask) !== 0));
}
function textStyle(style, font) {
  const size = fontSizePx(style.text["font-size"], font.size);
  return [
    size !== void 0 && size > 0 && size < 1e3 ? { ...font, size } : font,
    emphasisBits(style)
  ];
}

export {
  edgeLabel,
  addsEmphasis,
  textStyle
};
