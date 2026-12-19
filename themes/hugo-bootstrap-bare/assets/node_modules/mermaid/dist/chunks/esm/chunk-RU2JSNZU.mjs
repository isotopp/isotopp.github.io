// diagram-radar/src/layout/curve.ts
function closedRoundCurve(points, tension) {
  const n = points.length;
  const at = (i) => points[(i + n) % n];
  const out = [];
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    out.push({
      c1: { x: p1.x + (p2.x - p0.x) * tension, y: p1.y + (p2.y - p0.y) * tension },
      c2: { x: p2.x - (p3.x - p1.x) * tension, y: p2.y - (p3.y - p1.y) * tension },
      to: p2
    });
  }
  return out;
}
function relativeRadius(value, min, max, radius) {
  if (!(max > min || max < min)) return 0;
  const clipped = Math.min(Math.max(value, min), max);
  if (clipped === max) return radius;
  if (clipped === min) return 0;
  const share = (clipped - min) / (max - min);
  return Number.isFinite(share) ? radius * share : 0;
}

export {
  closedRoundCurve,
  relativeRadius
};
