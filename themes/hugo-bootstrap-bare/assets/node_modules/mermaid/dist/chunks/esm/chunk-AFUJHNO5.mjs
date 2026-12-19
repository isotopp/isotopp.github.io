// shared/src/svg/route.ts
var LEAD = 6;
var STEP_INSET = 12;
var RADIUS = 5;
var HANDLE = 0.62;
var D3_CURVES = /* @__PURE__ */ new Set([
  "basis",
  "bumpX",
  "bumpY",
  "cardinal",
  "catmullRom",
  "monotoneX",
  "monotoneY",
  "natural"
]);
var isStepped = (kind) => kind === "step" || kind === "stepBefore" || kind === "stepAfter";
var DEFAULT_CURVE = "rounded";
function curveKind(curve, warn) {
  if (curve === void 0 || D3_CURVES.has(curve)) return "curved";
  if (curve === "linear" || curve === "rounded") return curve;
  if (isStepped(curve)) return curve;
  warn?.({
    code: "CURVE_UNKNOWN",
    message: `Unknown curve "${curve}": edges are drawn with the default curve (curve: ${DEFAULT_CURVE})`
  });
  return DEFAULT_CURVE;
}
function curveReporter(warn) {
  const seen = /* @__PURE__ */ new Set();
  return (curve) => curveKind(curve, (w) => {
    if (curve === void 0 || seen.has(curve)) return;
    seen.add(curve);
    warn(w);
  });
}
function curveResolver(global, fallback, warn) {
  const kindOf = curveReporter(warn);
  return (...own) => {
    const name = own.find((c) => c !== void 0) ?? global;
    return name === void 0 ? fallback : kindOf(name);
  };
}
function curveRouting(kind) {
  if (kind === "linear") return "straight";
  return kind === "curved" ? "curved" : "stepped";
}
var ease = (across, along) => Math.max(0.25, Math.min(0.5, 4 * Math.abs(along) / (Math.abs(across) || 1)));
function stepCorner(kind, from, to, startTrim, endTrim) {
  const sign = Math.sign(to - from);
  const inset = Math.min(STEP_INSET, Math.max(0, Math.abs(to - from) - startTrim - endTrim) / 4);
  if (kind === "stepBefore") return from + sign * (startTrim + inset);
  if (kind === "stepAfter") return to - sign * (endTrim + inset);
  return (from + to) / 2;
}
function movedStep(kind, route, startTrim, endTrim) {
  if (kind === "step" || route.length !== 4) return route;
  const [a, b, c, d] = route;
  const eq = (u, v) => Math.abs(u - v) < 0.01;
  const between = (at, from, to) => {
    const sign = Math.sign(to - from);
    return sign !== 0 && sign * (at - (from + sign * startTrim)) > 0 && sign * (to - sign * endTrim - at) > 0;
  };
  if (eq(a.x, b.x) && eq(b.y, c.y) && eq(c.x, d.x)) {
    if (!between(b.y, a.y, d.y)) return route;
    const y = stepCorner(kind, a.y, d.y, startTrim, endTrim);
    return [a, { ...b, y }, { ...c, y }, d];
  }
  if (eq(a.y, b.y) && eq(b.x, c.x) && eq(c.y, d.y)) {
    if (!between(b.x, a.x, d.x)) return route;
    const x = stepCorner(kind, a.x, d.x, startTrim, endTrim);
    return [a, { ...b, x }, { ...c, x }, d];
  }
  return route;
}
var near = (ax, ay, bx, by) => Math.abs(ax - bx) < 0.01 && Math.abs(ay - by) < 0.01;
var Legs = class {
  constructor(kind, route, startTrim, endTrim) {
    this.kind = kind;
    this.linear = kind === "linear";
    if (isStepped(kind)) {
      const points = movedStep(kind, route, startTrim, endTrim);
      this.p = [];
      for (const [i, p] of points.entries()) {
        this.step(p, i === 1 ? startTrim : 0, i === points.length - 1 ? endTrim : 0);
        this.p.push(p);
      }
    } else this.p = route;
    this.last = this.p.length - 1;
  }
  p;
  last = 0;
  /** The unit vector {@link unit} found. */
  ux = 0;
  uy = 0;
  linear;
  /** Adds the turn of a stepped route between the last point and p, where they are not in line. */
  step(p, startTrim, endTrim) {
    const last = this.p.length - 1;
    if (last < 0) return;
    const px = this.x(last);
    const py = this.y(last);
    const offset = Math.abs(p.x - px) >= 0.01 && Math.abs(p.y - py) >= 0.01;
    if (!offset) return;
    if (p.axis !== "h") {
      const ty = stepCorner(this.kind, py, p.y, startTrim, endTrim);
      this.turn(px, ty, px, py, p);
      this.turn(p.x, ty, px, py, p);
      return;
    }
    const tx = stepCorner(this.kind, px, p.x, startTrim, endTrim);
    this.turn(tx, py, px, py, p);
    this.turn(tx, p.y, px, py, p);
  }
  turn(x, y, px, py, p) {
    if (near(x, y, px, py) || near(x, y, p.x, p.y)) return;
    this.p.push({ x, y, axis: p.axis });
  }
  x(i) {
    return this.p[i].x;
  }
  y(i) {
    return this.p[i].y;
  }
  /** 1 where point i's leg runs across (`axis: 'h'`), else 0 (also past the end). */
  axis(i) {
    return this.p[i]?.axis === "h" ? 1 : 0;
  }
  /** Replaces point i by a new record at (x, y) with the same axis. */
  move(i, x, y) {
    this.p[i] = { x, y, axis: this.p[i].axis };
  }
  aligned(i) {
    return Math.abs(this.x(i) - this.x(i - 1)) < 0.01 || Math.abs(this.y(i) - this.y(i - 1)) < 0.01;
  }
  straight(i) {
    return this.linear || this.kind === "rounded" || this.aligned(i);
  }
  /** Sets ({@link ux}, {@link uy}) to the way the line leaves point i towards point j. */
  unit(i, j, axis) {
    if (!this.straight(Math.max(i, j))) {
      this.ux = axis === 0 ? 0 : Math.sign(this.x(j) - this.x(i)) || 1;
      this.uy = axis === 0 ? Math.sign(this.y(j) - this.y(i)) || 1 : 0;
      return;
    }
    const dx = this.x(j) - this.x(i);
    const dy = this.y(j) - this.y(i);
    const len = Math.hypot(dx, dy) || 1;
    this.ux = dx / len;
    this.uy = dy / len;
  }
  length(i) {
    return Math.abs(this.x(i) - this.x(i - 1)) + Math.abs(this.y(i) - this.y(i - 1));
  }
  /** Whether the route turns a right angle at point i. */
  turns(i) {
    return !this.linear && i > 0 && i < this.last && this.aligned(i) && this.aligned(i + 1) && this.length(i) >= 0.01 && this.length(i + 1) >= 0.01 && Math.abs(this.x(i) - this.x(i - 1)) < 0.01 !== Math.abs(this.x(i + 1) - this.x(i)) < 0.01;
  }
  /** Whether point i lies part of the way along one straight run, where it adds nothing. */
  midRun(i) {
    if (i >= this.last || !this.aligned(i) || !this.aligned(i + 1)) return false;
    const x = this.x(i);
    const y = this.y(i);
    return (x - this.x(i - 1)) * (this.x(i + 1) - x) + (y - this.y(i - 1)) * (this.y(i + 1) - y) > 0;
  }
  /** How far leg i runs along (ux, uy). */
  along(i, ux, uy) {
    return Math.abs(this.x(i) - this.x(i - 1)) * Math.abs(ux) + Math.abs(this.y(i) - this.y(i - 1)) * Math.abs(uy);
  }
  /** Inserts a new record at (x, y) before point `at`, with the axis of the point there now. */
  insert(at, x, y) {
    this.p.splice(at, 0, { x, y, axis: this.p[at].axis });
    this.last++;
  }
};
var lead = (run) => Math.min(LEAD, run / 4);
function routePath(w, route, kind, startTrim, endTrim, radius) {
  return drawRoute(w, [...route], kind, startTrim, endTrim, radius);
}
function drawEdgeRoute(w, route, e, startTrim, endTrim, points) {
  const kind = route.curve ?? (e.source === e.target ? "rounded" : e.curve);
  return points ? drawRoute(w, points, kind, startTrim, endTrim, route.radius) : routePath(w, route.points, kind, startTrim, endTrim, route.radius);
}
function drawRoute(w, route, kind, startTrim, endTrim, radius) {
  const r = new Legs(kind, route, startTrim, endTrim);
  let last = r.last;
  r.unit(0, 1, r.axis(1));
  const sdx = r.ux;
  const sdy = r.uy;
  r.unit(last - 1, last, r.axis(last));
  const edx = r.ux;
  const edy = r.uy;
  const sx = r.x(0);
  const sy = r.y(0);
  const ex = r.x(last);
  const ey = r.y(last);
  r.move(0, sx + sdx * startTrim, sy + sdy * startTrim);
  r.move(last, ex - edx * endTrim, ey - edy * endTrim);
  const arrives = endTrim > 0 && (!r.straight(last) || r.turns(last - 1)) ? lead(r.along(last, edx, edy)) : 0;
  const leaves = startTrim > 0 && (!r.straight(1) || r.turns(1)) ? lead(r.along(1, sdx, sdy)) : 0;
  if (arrives >= 1) {
    r.insert(last, r.x(last) - edx * arrives, r.y(last) - edy * arrives);
    last++;
  }
  if (leaves >= 1) {
    r.insert(1, r.x(0) + sdx * leaves, r.y(0) + sdy * leaves);
    last++;
  }
  return { d: draw(w, r, kind, radius), sx, sy, sdx: -sdx, sdy: -sdy, ex, ey, edx, edy };
}
var Pen = class {
  constructor(w, r, kind) {
    this.r = r;
    this.kind = kind;
    this.stepped = isStepped(kind);
    this.atX = r.x(0);
    this.atY = r.y(0);
    this.b = w.path().moveTo(this.atX, this.atY);
  }
  b;
  atX;
  atY;
  stepped;
  lineTo(x, y) {
    if (near(x, y, this.atX, this.atY)) return;
    this.b.lineTo(x, y);
    this.atX = x;
    this.atY = y;
  }
  /** One S along the flow to point i, which is not in line with the point before it. */
  sweep(i) {
    const { atX, atY } = this;
    const x = this.r.x(i);
    const y = this.r.y(i);
    const down = this.r.axis(i) === 0;
    const run = down ? y - atY : x - atX;
    const k = Math.abs(run) * ease(down ? x - atX : y - atY, run);
    const ux = down ? 0 : Math.sign(run) * k;
    const uy = down ? Math.sign(run) * k : 0;
    this.b.curveTo(atX + ux, atY + uy, x - ux, y - uy, x, y);
    this.atX = x;
    this.atY = y;
  }
  /** The rounded right-angle turn at point i; `radius` as {@link routePath}'s. */
  corner(i, radius = RADIUS) {
    const { r, kind } = this;
    const x = r.x(i);
    const y = r.y(i);
    let before = r.turns(i - 1) ? r.length(i) / 2 : r.length(i);
    let after = r.turns(i + 1) ? r.length(i + 1) / 2 : r.length(i + 1);
    if (kind === "rounded") before = after = Math.min(radius, before, after);
    if (this.stepped || !before) {
      this.lineTo(x, y);
      return;
    }
    r.unit(i - 1, i, r.axis(i));
    const ux = r.ux;
    const uy = r.uy;
    r.unit(i, i + 1, r.axis(i + 1));
    const vx = r.ux;
    const vy = r.uy;
    this.lineTo(x - ux * before, y - uy * before);
    const atX = x + vx * after;
    const atY = y + vy * after;
    this.atX = atX;
    this.atY = atY;
    if (kind === "rounded") {
      this.b.arcTo(before, before, 0, false, ux * vy - uy * vx > 0, atX, atY);
    } else {
      this.b.curveTo(
        x - ux * before * (1 - HANDLE),
        y - uy * before * (1 - HANDLE),
        x + vx * after * (1 - HANDLE),
        y + vy * after * (1 - HANDLE),
        atX,
        atY
      );
    }
  }
  done() {
    return this.b.done();
  }
};
function draw(w, r, kind, radius) {
  const pen = new Pen(w, r, kind);
  for (let i = 1; i <= r.last; i++) {
    if (!r.straight(i)) pen.sweep(i);
    else if (r.turns(i)) pen.corner(i, radius);
    else if (!r.midRun(i)) pen.lineTo(r.x(i), r.y(i));
  }
  return pen.done();
}

export {
  LEAD,
  DEFAULT_CURVE,
  curveKind,
  curveResolver,
  curveRouting,
  routePath,
  drawEdgeRoute
};
