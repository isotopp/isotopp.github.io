// shared/src/shapes/kit.ts
var MIN_SLANT = 1;
function themePads(theme, pad) {
  const padOf = (name) => theme.padding(name, pad);
  const xy = (shape) => ({
    x: padOf(`${shape}PaddingX`),
    y: padOf(`${shape}PaddingY`)
  });
  return {
    node: xy("node"),
    r: theme.number("radius"),
    pad,
    stadium: xy("stadium"),
    hexagon: xy("hexagon"),
    hexagonSlant: Math.max(theme.number("hexagonSlant"), MIN_SLANT),
    subroutine: xy("subroutine"),
    cylinder: xy("cylinder"),
    lean: xy("lean"),
    odd: xy("odd"),
    ringGap: theme.number("doubleCircleGap"),
    ringPad: padOf("doubleCirclePadding"),
    circlePad: padOf("circlePadding"),
    circleMin: theme.number("circleMinDiameter"),
    diamondR: theme.number("diamondRadius")
  };
}
var CORNER = 12;
var FRAME = 8;
var NONE = { fill: "none", stroke: "none" };
var flat = (W, H, s) => (s ? H : W) - 2 * CORNER;
var flatAcross = (cut) => (W, H, s) => (s ? H : W - 2 * cut(H)) - 2 * CORNER;
function axisExtent(polygons, u) {
  let lo = Infinity;
  let hi = -Infinity;
  for (const c of polygons)
    for (let i = u; i < c.length; i += 2) {
      lo = Math.min(lo, c[i]);
      hi = Math.max(hi, c[i]);
    }
  return [lo, hi];
}
var polygonInset = (points) => (W, H, side, t, p) => {
  const c = points(W, H, p);
  const [lo, hi] = axisExtent([c], side & 1);
  return polygonHit(c, W, H, side, Math.min(hi, Math.max(lo, t)), true);
};
function polygonHit(c, W, H, side, t, flatSide = false) {
  const u = side & 1;
  const far = side === 1 || side === 2 ? 1 : -1;
  let best = Infinity;
  for (let i = 0; i < c.length; i += 2) {
    const j = (i + 2) % c.length;
    const [a, b] = [c[i + u], c[j + u]];
    if ((a - t) * (b - t) > 0 || a === b && !flatSide) continue;
    const [av, bv] = [c[i + (u ^ 1)], c[j + (u ^ 1)]];
    const v = a === b ? far * Math.max(far * av, far * bv) : av + (t - a) / (b - a) * (bv - av);
    best = Math.min(best, (u ? W : H) / 2 - far * v);
  }
  return best;
}
function outlineInset(polygons, W, H, side, t) {
  const [lo, hi] = axisExtent(polygons, side & 1);
  const at = Math.min(hi - 1e-9, Math.max(lo + 1e-9, t));
  let best = Infinity;
  for (const c of polygons) best = Math.min(best, polygonHit(c, W, H, side, at));
  return best;
}
function ellipsePolygon(cx, cy, rx, ry, n = 64) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = 2 * Math.PI * i / n;
    out.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
  }
  return out;
}
function roundedRectPolygon(x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  const corners = [
    [x + w - k, y + k, -Math.PI / 2],
    [x + w - k, y + h - k, 0],
    [x + k, y + h - k, Math.PI / 2],
    [x + k, y + k, Math.PI]
  ];
  const out = [];
  for (const [cx, cy, a0] of corners)
    for (let i = 0; i <= 8; i++) {
      const a = a0 + i * Math.PI / 16;
      out.push(cx + k * Math.cos(a), cy + k * Math.sin(a));
    }
  return out;
}
var circleOutline = (W) => [ellipsePolygon(0, 0, W / 2, W / 2)];
var bulge = (t, half, depth) => {
  const k = Math.min(1, Math.abs(t) / half);
  return depth * (1 - Math.sqrt(1 - k * k));
};
var roundInset = (W, H, side, t) => side & 1 ? bulge(t, H / 2, W / 2) : bulge(t, W / 2, H / 2);
var roundSpan = (W, H, s) => (s ? H : W) * 0.6;
var capRy = (W) => Math.min(12, Math.max(6, W / 14));
var queueRx = (H) => Math.min(12, H / 4);
var capInset = (W, _H, side, t) => side & 1 ? 0 : bulge(t, W / 2, capRy(W));
var fixed = (w, h) => () => ({ w, h, dy: 0 });
var box = (tw, th, p) => ({
  w: Math.max(tw, 12) + 2 * p.node.x,
  h: th + 2 * p.node.y,
  dy: 0
});
var grown = (ex, ey, dy = 0, exH = 0) => (tw, th, p) => {
  const h = th + 2 * p.node.y + ey;
  return { w: tw + 2 * p.node.x + ex + exH * h, h, dy };
};
var padded = (pick, ex = 0, exH = 0, each = false) => (tw, th, p) => {
  const { x, y } = pick(p);
  const k = each ? 2 : 1;
  const h = th + k * y;
  return { w: tw + k * x + ex + exH * h, h, dy: 0 };
};
function cylinderSize(tw, th, pad, extra = 0, least = 56) {
  const w = Math.max(tw + pad.x, least);
  const ry = capRy(w);
  return { w, h: th + pad.y + 3 * ry + extra, dy: ry / 2 + extra / 2 };
}
function drawRect(w, at, a) {
  w.outline("node", "rect", {
    x: at.x,
    y: at.y,
    width: at.width,
    height: at.height,
    rx: at.rx,
    ...a
  });
}
var centred = (w, W, H, a, rx) => drawRect(w, { x: -W / 2, y: -H / 2, width: W, height: H, rx }, a);
var poly = (w, points, a) => w.outline("node", "polygon", { points, ...a });
function roundedCorners(points, r) {
  const n = points.length;
  const out = [];
  for (let i = 0; i < n; i += 2) {
    const [x, y] = [points[i], points[i + 1]];
    const corner = [x, y];
    for (const j of [(i + n - 2) % n, (i + 2) % n]) {
      const [dx, dy] = [points[j] - x, points[j + 1] - y];
      const len = Math.hypot(dx, dy);
      const k = len > 0 ? Math.min(Math.max(r, 0) / len, 0.5) : 0;
      corner.push(x + dx * k, y + dy * k);
    }
    out.push([corner[2], corner[3], x, y, corner[4], corner[5]]);
  }
  return out;
}
function roundedPolyPath(w, points, r) {
  const b = w.path();
  roundedCorners(points, r).forEach(([sx, sy, cx, cy, ex, ey], i) => {
    if (i === 0) b.moveTo(sx, sy);
    else b.lineTo(sx, sy);
    b.quadTo(cx, cy, ex, ey);
  });
  return b.close().done();
}
var TIP_STEPS = 4;
function roundedPolygon(points, r, steps = TIP_STEPS) {
  const out = [];
  for (const [sx, sy, cx, cy, ex, ey] of roundedCorners(points, r))
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const [a, b, c] = [(1 - u) * (1 - u), 2 * u * (1 - u), u * u];
      out.push(a * sx + b * cx + c * ex, a * sy + b * cy + c * ey);
    }
  return out;
}
function drawPoly(w, role, points, r, a) {
  if (r && r > 0) w.outline(role, "path", { d: roundedPolyPath(w, points, r), ...a });
  else w.outline(role, "polygon", { points, ...a });
}
var drawCircle = (w, r, a, role = "node", cx, cy) => w.outline(role, "circle", { cx, cy, r, ...a });
var ring = (w, r, line) => drawCircle(w, r, { ...line, fill: "none" }, "divider");
function segments(w, coords) {
  const b = w.path();
  for (let i = 0; i + 3 < coords.length; i += 4)
    b.moveTo(coords[i], coords[i + 1]).lineTo(coords[i + 2], coords[i + 3]);
  return b.done();
}
function lines(w, coords, a) {
  w.outline("divider", "path", { d: segments(w, coords), ...a, fill: "none" });
}
function frameLines(w, W, H, line) {
  const x = W / 2 - FRAME;
  lines(w, [-x, -H / 2, -x, H / 2, x, -H / 2, x, H / 2], line);
}
var WAVE = { depth: 10, control: 12 };
var waveDip = (x, half) => {
  const u = Math.min(1, Math.abs(x) / half);
  return 2 * WAVE.control * u * (1 - u) * (x > 0 ? -1 : 1);
};
var RULE = 8;
function wave(w, W, H, a) {
  const x = W / 2;
  const base = H / 2 - WAVE.depth;
  const q = W / 4;
  const d = w.path().moveTo(-x, -H / 2).lineTo(x, -H / 2).lineTo(x, base).quadTo(x - q, base - WAVE.control, 0, base).quadTo(-q, base + WAVE.control, -x, base).close().done();
  w.outline("node", "path", { d, ...a });
}
var cylinderPath = (w, { left, right, top, bottom, rx, ry }) => w.path().moveTo(left, top).arcTo(rx, ry, 0, false, true, right, top).lineTo(right, bottom).arcTo(rx, ry, 0, false, true, left, bottom).close().done();
function cylinderRim(w, { left, right, top, rx, ry }, extra = 0) {
  const b = w.path().moveTo(left, top).arcTo(rx, ry, 0, false, false, right, top);
  if (extra) b.moveTo(left, top + extra).arcTo(rx, ry, 0, false, false, right, top + extra);
  return b.done();
}
var queuePath = (w, { left, right, top, bottom, rx, ry }) => w.path().moveTo(left, top).lineTo(right, top).arcTo(rx, ry, 0, false, true, right, bottom).lineTo(left, bottom).arcTo(rx, ry, 0, false, true, left, top).close().done();
var queueRim = (w, { right, top, bottom, rx, ry }) => w.path().moveTo(right, top).arcTo(rx, ry, 0, false, false, right, bottom).done();
var HEAD = 0.23;
var HEAD_MIN = 16;
var HEAD_MAX = 80;
var OVERLAP = 0.27;
var BODY = 0.6;
var personHead = (W) => Math.min(HEAD_MAX, Math.max(HEAD_MIN, W * HEAD));
var personNeck = (r) => 2 * r - r * OVERLAP;
function personSize(W, h) {
  const r = personHead(W);
  const overlap = r * OVERLAP;
  const body = Math.max(overlap + h, W * BODY);
  return { h: body + 2 * r - overlap, dy: r };
}
function personFigure(W, H) {
  const r = personHead(W);
  return { r, bodyTop: -H / 2 + 2 * r - r * OVERLAP };
}
function towardCentre(p, polygons) {
  let best = 1;
  for (const c of polygons) {
    for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
      const [ex, ey] = [c[i] - c[j], c[i + 1] - c[j + 1]];
      const [ax, ay] = [c[j] - p.x, c[j + 1] - p.y];
      const den = ey * -p.x + ex * p.y;
      if (den === 0) continue;
      const s = (ax * ey - ay * ex) / den;
      const u = (ay * p.x - ax * p.y) / den;
      if (s >= 0 && s <= 1 && u >= 0 && u <= 1) best = Math.min(best, s);
    }
  }
  return best;
}

export {
  themePads,
  CORNER,
  NONE,
  flat,
  flatAcross,
  polygonInset,
  outlineInset,
  ellipsePolygon,
  roundedRectPolygon,
  circleOutline,
  bulge,
  roundInset,
  roundSpan,
  capRy,
  queueRx,
  capInset,
  fixed,
  box,
  grown,
  padded,
  cylinderSize,
  drawRect,
  centred,
  poly,
  TIP_STEPS,
  roundedPolygon,
  drawPoly,
  drawCircle,
  ring,
  segments,
  lines,
  frameLines,
  WAVE,
  waveDip,
  RULE,
  wave,
  cylinderPath,
  cylinderRim,
  queuePath,
  queueRim,
  personHead,
  personNeck,
  personSize,
  personFigure,
  towardCentre
};
