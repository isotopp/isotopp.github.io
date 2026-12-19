// shared/src/text/ellipsis.ts
var ELLIPSIS = "\u2026";
function fitRunWithEllipsis(run, rest, room, font, measurer) {
  const chars = [...run.text];
  const textOf = (n) => chars.slice(0, n).join("").trimEnd() + ELLIPSIS;
  const widthOf = (n) => measurer.width(textOf(n), font, run.style);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (rest + widthOf(mid) <= room) lo = mid;
    else hi = mid - 1;
  }
  return { ...run, text: textOf(lo), width: widthOf(lo) };
}
function truncateLineWithEllipsis(runs, room, font, measurer, options = {}) {
  const out = [...runs];
  let width = out.reduce((s, r) => s + r.width, 0);
  while (out.length > 0) {
    const last = out.pop();
    const rest = width - last.width;
    const dots2 = measurer.width(ELLIPSIS, font, last.style);
    if (last.kind !== "box" && rest + dots2 <= room) {
      const run = fitRunWithEllipsis(last, rest, room, font, measurer);
      out.push(run);
      return [out, rest + run.width];
    }
    width = rest;
  }
  const dots = measurer.width(ELLIPSIS, font, 0);
  if (options.allowEmpty && !(dots <= room)) return [[], 0];
  return [[{ text: ELLIPSIS, style: 0, width: dots }], dots];
}

export {
  truncateLineWithEllipsis
};
