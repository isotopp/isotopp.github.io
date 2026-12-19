// shared/src/svg/arrowheads.ts
function arrowheads(theme) {
  return {
    gap: theme.number("arrowheadGap"),
    length: theme.number("arrowheadLength"),
    width: theme.number("arrowheadWidth"),
    circleSize: theme.number("circleArrowheadSize"),
    circleGap: theme.number("circleArrowheadGap"),
    crossSize: theme.number("crossArrowheadSize"),
    crossGap: theme.number("crossArrowheadGap"),
    crossStrokeWidth: theme.number("crossArrowheadStrokeWidth")
  };
}
function markerTrim(type, g) {
  if (type === "arrow_point") return pointTrim(g.gap, g.length);
  if (type === "arrow_circle") return g.circleGap + g.circleSize / 2;
  if (type === "arrow_cross") return g.crossGap + g.crossSize / 2;
  return 0;
}
function markerReach(type, g) {
  if (type === "arrow_point") return { back: g.gap + g.length, side: g.width / 2 };
  if (type === "arrow_circle") return { back: g.circleGap + g.circleSize, side: g.circleSize / 2 };
  if (type === "arrow_cross") {
    const half = g.crossSize / 2 + g.crossStrokeWidth / 2;
    return { back: g.crossGap + g.crossSize / 2 + half, side: half };
  }
  return { back: 0, side: 0 };
}
var pointTrim = (gap, length) => gap + Math.max(0, length - 1);
function marker(w, type, { x, y, dx, dy }, paint, g, fade = false) {
  if (type === "arrow_point") {
    const tipX = x - dx * g.gap;
    const tipY = y - dy * g.gap;
    const baseX = tipX - dx * g.length;
    const baseY = tipY - dy * g.length;
    const acrossX = -dy * (g.width / 2);
    const acrossY = dx * (g.width / 2);
    const d = w.path().moveTo(tipX, tipY).lineTo(baseX + acrossX, baseY + acrossY).lineTo(baseX - acrossX, baseY - acrossY).close().done();
    w.leaf("path", {
      class: "marker",
      d,
      fill: paint.fill,
      opacity: paint.opacity,
      "fill-opacity": paint["fill-opacity"],
      stroke: "none"
    });
  } else if (type === "arrow_circle") {
    const r = g.circleSize / 2;
    const back = g.circleGap + r;
    w.leaf("circle", {
      class: "marker",
      cx: x - dx * back,
      cy: y - dy * back,
      r,
      ...paint,
      stroke: "none"
    });
  } else if (type === "arrow_cross") {
    const half = g.crossSize / 2;
    const cx = x - dx * (g.crossGap + half);
    const cy = y - dy * (g.crossGap + half);
    const ux = (dx - dy) * half;
    const uy = (dy + dx) * half;
    const vx = (dx + dy) * half;
    const vy = (dy - dx) * half;
    const d = w.path().moveTo(cx - ux, cy - uy).lineTo(cx + ux, cy + uy).moveTo(cx - vx, cy - vy).lineTo(cx + vx, cy + vy).done();
    w.leaf(
      "path",
      fade ? {
        class: "marker",
        d,
        stroke: paint.fill,
        "stroke-width": g.crossStrokeWidth,
        opacity: paint.opacity,
        "stroke-opacity": paint["fill-opacity"]
      } : { class: "marker", d, stroke: paint.fill, "stroke-width": g.crossStrokeWidth }
    );
  }
}

export {
  arrowheads,
  markerTrim,
  markerReach,
  pointTrim,
  marker
};
