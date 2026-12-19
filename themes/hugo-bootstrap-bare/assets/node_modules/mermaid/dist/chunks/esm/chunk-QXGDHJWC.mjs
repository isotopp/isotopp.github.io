// core/src/layout/title.ts
function titleLow(g) {
  return g.titlePosition?.startsWith("bottom") === true;
}
function titleAlign(g) {
  if (g.titlePosition?.endsWith("left")) return -1;
  return g.titlePosition?.endsWith("right") ? 1 : 0;
}
function titlePoint(g, [x0, y0, x1, y1], drop, inset) {
  const side = titleAlign(g);
  const reach = (x1 - x0) / 2 - inset - (g.title?.width ?? 0) / 2;
  return { x: (x0 + x1) / 2 + side * reach, y: titleLow(g) ? y1 - drop : y0 + drop };
}

export {
  titleLow,
  titleAlign,
  titlePoint
};
