import {
  Canvas,
  drawText
} from "./chunk-WFDFES4D.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-info/src/ascii.ts
function ascii(_model, layout, ctx) {
  const canvas = new Canvas(0, 0, ctx.styleCells);
  drawText(canvas, 0, 0, layout.text);
  canvas.ownership?.finish(0, 0, []);
  return canvas.toString();
}
export {
  ascii
};
