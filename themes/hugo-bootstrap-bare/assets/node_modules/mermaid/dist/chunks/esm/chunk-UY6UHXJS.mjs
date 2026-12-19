// shared/src/layout/segment-clip.ts
function clipSegment({ x: px, y: py }, { x: dx, y: dy }, { x0, y0, x1, y1 }) {
  let enter = 0;
  let leave = 1;
  for (const [d, room] of [
    [-dx, px - x0],
    [dx, x1 - px],
    [-dy, py - y0],
    [dy, y1 - py]
  ]) {
    if (d === 0) {
      if (room < 0) return void 0;
    } else if (d < 0) enter = Math.max(enter, room / d);
    else leave = Math.min(leave, room / d);
  }
  return enter <= leave ? [enter, leave] : void 0;
}

export {
  clipSegment
};
