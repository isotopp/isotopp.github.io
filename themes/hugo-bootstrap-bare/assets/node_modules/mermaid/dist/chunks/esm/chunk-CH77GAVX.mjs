import {
  CORNER,
  RULE,
  TIP_STEPS,
  WAVE,
  box,
  bulge,
  capInset,
  capRy,
  centred,
  cylinderPath,
  cylinderRim,
  cylinderSize,
  drawCircle,
  drawPoly,
  drawRect,
  flat,
  flatAcross,
  frameLines,
  grown,
  lines,
  outlineInset,
  padded,
  poly,
  ring,
  roundInset,
  roundSpan,
  roundedPolygon,
  wave,
  waveDip
} from "./chunk-5AISEJT7.mjs";

// shared/src/shapes/basic.ts
var rect = { size: box, span: flat, draw: (w, W, H, a) => centred(w, W, H, a) };
var rounded = {
  size: (tw, th, p) => ({ w: Math.max(tw, 12) + 2 * p.pad, h: th + 2 * p.pad, dy: 0 }),
  span: flat,
  draw: (w, W, H, a, _l, p) => centred(w, W, H, a, Math.min(p.r, H / 2))
};
var stadium = {
  // Top and bottom: flat between the caps, then round with them (an end a layout puts on a
  // cap, as TALA can, D785).
  inset: (W, H, side, t) => side & 1 ? bulge(t, H / 2, H / 2) : bulge(Math.max(0, Math.abs(t) - (W - H) / 2), H / 2, H / 2),
  span: (W, H, s) => s ? H * 0.6 : W - H,
  // v12 stadiumDimensions: room for the label inside the caps, at least 1.5 × the height.
  size: (tw, th, p) => {
    const { x, y } = p.stadium;
    const h = th + y;
    const cap = Math.sqrt(Math.max(0, h * h - th * th));
    return { w: Math.max(tw + h / 4 + x, 1.5 * h, tw + x + h - cap), h, dy: 0 };
  },
  draw: (w, W, H, a) => centred(w, W, H, a, H / 2)
};
var framedRect = {
  span: flat,
  size: /* @__PURE__ */ padded((p) => p.subroutine, 16),
  draw: (w, W, H, a, line) => {
    centred(w, W, H, a);
    frameLines(w, W, H, line);
  }
};
function drawCylinder(w, { W, H, extra }, a, line) {
  const rx = W / 2;
  const ry = capRy(W);
  const barrel = { left: -rx, right: rx, top: -H / 2 + ry, bottom: H / 2 - ry, rx, ry };
  w.outline("node", "path", { d: cylinderPath(w, barrel), ...a });
  w.outline("divider", "path", { d: cylinderRim(w, barrel, extra), ...line, fill: "none" });
}
var cylinder = {
  inset: capInset,
  span: (W, H, s) => s ? H - 2 * CORNER - 12 : W * 0.6,
  size: (tw, th, p) => cylinderSize(tw, th, p.cylinder),
  draw: (w, W, H, a, line) => drawCylinder(w, { W, H, extra: 0 }, a, line)
};
var circle = {
  inset: roundInset,
  span: roundSpan,
  size: (tw, th, p) => {
    const d = Math.max(Math.hypot(tw, th) + p.circlePad, p.circleMin);
    return { w: d, h: d, dy: 0 };
  },
  draw: (w, W, _H, a) => drawCircle(w, W / 2, a)
};
var doubleCircle = {
  inset: roundInset,
  span: roundSpan,
  // v12: the inner ring clears the label diagonal by ringPad, the outer ring is ringGap out.
  size: (tw, th, p) => {
    const d = Math.hypot(tw, th) + 2 * (p.ringPad + p.ringGap);
    return { w: d, h: d, dy: 0 };
  },
  draw: (w, W, _H, a, line, p) => {
    drawCircle(w, W / 2, a);
    ring(w, Math.max(0, W / 2 - p.ringGap), line);
  }
};
var rhombusPoints = (W, H) => [
  0,
  -H / 2,
  W / 2,
  0,
  0,
  H / 2,
  -W / 2,
  0
];
var rhombusInset = (W, H, side, t) => side & 1 ? Math.abs(t) * W / H : Math.abs(t) * H / W;
var rounds = (p) => p.diamondR !== void 0 && p.diamondR > 0;
var diamondOutline = (W, H, p) => [
  rounds(p) ? roundedPolygon(rhombusPoints(W, H), p.diamondR) : rhombusPoints(W, H)
];
var roundedRhombusInset = (W, H, side, t, p) => {
  const [along, deep] = side & 1 ? [H / 2, W / 2] : [W / 2, H / 2];
  const k = Math.min(p.diamondR / Math.hypot(along, deep), 0.5);
  const at = Math.abs(t);
  if (at > along * (1 - k)) return outlineInset(diamondOutline(W, H, p), W, H, side, t);
  if (at >= along * k) return at * deep / along;
  const u = (t / (along * k) + 1) / 2;
  const i = Math.min(TIP_STEPS - 1, Math.floor(u * TIP_STEPS));
  const depth = (v) => deep * k * (1 - 2 * v + 2 * v * v);
  const [d0, d1] = [depth(i / TIP_STEPS), depth((i + 1) / TIP_STEPS)];
  return d0 + (d1 - d0) * (u * TIP_STEPS - i);
};
var diamond = {
  // Rounded tips stand back from the box: an end at a tip meets the curve.
  inset: (W, H, side, t, p) => rounds(p) ? roundedRhombusInset(W, H, side, t, p) : rhombusInset(W, H, side, t, p),
  span: roundSpan,
  size: (tw, th, p) => {
    const s = tw + th + 2 * p.pad;
    return { w: s, h: s, dy: 0 };
  },
  points: rhombusPoints,
  outline: diamondOutline,
  draw: (w, W, H, a, _l, p) => drawPoly(w, "node", rhombusPoints(W, H), p.diamondR, a)
};
var hexagon = {
  inset: (_W, _H, side, t, p) => side & 1 ? 2 * Math.abs(t) / p.hexagonSlant : 0,
  span: (W, H, s) => s ? H * 0.5 : W - H / 2 - CORNER,
  size: (tw, th, p) => {
    const h = th + p.hexagon.y;
    return { w: tw + 2 * (h / p.hexagonSlant) + p.hexagon.x, h, dy: 0 };
  },
  points: (W, H, p) => {
    const m = H / p.hexagonSlant;
    const x = W / 2;
    const y = H / 2;
    return [-x + m, -y, x - m, -y, x, 0, x - m, y, -x + m, y, -x, 0];
  },
  draw: (w, W, H, a, _l, p) => poly(w, hexagon.points(W, H, p), a)
};
var odd = {
  // The notch on the left is H / 4 deep at the middle and runs out at the corners.
  inset: (_W, H, side, t) => side === 3 ? H / 4 * (1 - Math.min(1, 2 * Math.abs(t) / H)) : 0,
  span: /* @__PURE__ */ flatAcross(() => 0),
  size: /* @__PURE__ */ padded((p) => p.odd, 0, 0.25),
  points: (W, H) => {
    const x = W / 2;
    const y = H / 2;
    return [-x, -y, x, -y, x, y, -x, y, -x + H / 4, 0];
  },
  draw: (w, W, H, a, _l, p) => poly(w, odd.points(W, H, p), a)
};
var lean = /* @__PURE__ */ padded((p) => p.lean, 0, 0.5);
function leanInset([tl, tr, br, bl]) {
  return (_W, H, side, t) => {
    if (!(side & 1)) return 0;
    const down = Math.min(1, Math.max(0, t / H + 0.5));
    const [top, bottom] = side === 1 ? [tr, br] : [tl, bl];
    return H / 4 * ((top ? 1 - down : 0) + (bottom ? down : 0));
  };
}
function slanted(cuts, size = lean) {
  const [tl, tr, br, bl] = cuts;
  const points = (W, H) => {
    const s = H / 4;
    const l = -W / 2;
    const r = W / 2;
    return [
      tl ? l + s : l,
      -H / 2,
      tr ? r - s : r,
      -H / 2,
      br ? r - s : r,
      H / 2,
      bl ? l + s : l,
      H / 2
    ];
  };
  return {
    inset: leanInset(cuts),
    span: flatAcross((H) => H / 4),
    size,
    points,
    draw: (w, W, H, a) => poly(w, points(W, H), a)
  };
}
var leanRight = /* @__PURE__ */ slanted([true, false, true, false]);
var leanLeft = /* @__PURE__ */ slanted([false, true, false, true]);
var trapezoidBottom = /* @__PURE__ */ slanted([true, true, false, false]);
var trapezoidTop = /* @__PURE__ */ slanted(
  [false, false, true, true],
  /* @__PURE__ */ padded((p) => p.lean, 0, 0.5, true)
);
var waveInset = (W, _H, side, t) => side === 2 ? WAVE.depth - waveDip(t, W / 2) : 0;
var cornerInset = (len, t, r) => {
  const k = Math.abs(t) - (len / 2 - r);
  return r > 0 && k > 0 ? r - Math.sqrt(Math.max(0, r * r - Math.min(k, r) ** 2)) : 0;
};
var CARD_PAD = 8;
var CARD_GAP = 8;
var CARD_ROW = 20;
var CARD_MIN_W = 80;
var cardRadius = (W, H, p) => Math.min(p.r, W / 2, H / 2);
var linedDocument = {
  plain: true,
  inset: waveInset,
  span: flat,
  size: /* @__PURE__ */ grown(RULE, WAVE.depth, -WAVE.depth / 2),
  draw: (w, W, H, a, line) => {
    wave(w, W, H, a);
    lines(w, [-W / 2 + RULE, -H / 2, -W / 2 + RULE, H / 2 - 6], line);
  }
};
var collapsedGroup = {
  span: flat,
  inset: (W, H, side, t, p) => cornerInset(side & 1 ? H : W, t, cardRadius(W, H, p)),
  size: (tw, th) => ({
    w: Math.max(tw + 2 * CARD_PAD, CARD_MIN_W),
    h: th + CARD_GAP + CARD_ROW + 2 * CARD_PAD,
    dy: -(CARD_GAP + CARD_ROW) / 2
  }),
  draw: (w, W, H, a, line, p) => {
    const x = -W / 2;
    const y = -H / 2;
    drawRect(w, { x, y, width: W, height: H, rx: cardRadius(W, H, p) }, a);
    const th = H - CARD_GAP - CARD_ROW - 2 * CARD_PAD;
    const sy = y + CARD_PAD + th + CARD_GAP;
    w.outline("divider", "line", {
      class: "collapsed-separator",
      x1: x + CARD_PAD,
      y1: sy,
      x2: x + W - CARD_PAD,
      y2: sy,
      stroke: line.stroke,
      "stroke-width": 0.75,
      "stroke-dasharray": "3,3"
    });
    for (let i = -1; i <= 1; i++)
      w.outline("mark", "circle", {
        class: "collapsed-indicator",
        cx: i * 10,
        cy: sy + CARD_ROW / 2,
        r: 2.5,
        fill: line.stroke,
        opacity: 0.6
      });
  }
};

export {
  rect,
  rounded,
  stadium,
  framedRect,
  drawCylinder,
  cylinder,
  circle,
  doubleCircle,
  rhombusPoints,
  rhombusInset,
  diamond,
  hexagon,
  odd,
  leanRight,
  leanLeft,
  trapezoidBottom,
  trapezoidTop,
  waveInset,
  linedDocument,
  collapsedGroup
};
