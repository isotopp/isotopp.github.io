import {
  cook,
  decodeEntities
} from "./chunk-VWTZUDWZ.mjs";
import {
  AMP,
  HASH
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/display-text.ts
var TYPED_AMP = "\uFDD0";
function displayText(src, start, end, view, convert = (s) => s) {
  if (!has(src, start, end, HASH)) return convert(cook(src, start, end, view));
  let out = "";
  let from = start;
  for (let p = start; p < end; p++) {
    if (src.charCodeAt(p) !== AMP) continue;
    out += cook(src, from, p, view) + cook(src, p, p + 1, view).replace("&", TYPED_AMP);
    from = p + 1;
  }
  out += cook(src, from, end, view);
  return decodeEntities(convert(out)).replaceAll(TYPED_AMP, "&");
}
function has(src, start, end, c) {
  for (let i = start; i < end; i++) if (src.charCodeAt(i) === c) return true;
  return false;
}

export {
  displayText
};
