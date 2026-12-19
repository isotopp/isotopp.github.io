import {
  quotedEntities
} from "./chunk-ZDNX47AY.mjs";
import "./chunk-2Z77URQ4.mjs";
import {
  bodySourceView,
  parsePreamble
} from "./chunk-STYQ76WO.mjs";
import {
  isMarkdownString
} from "./chunk-DVTCHOR2.mjs";
import {
  finishDocument,
  parseWarnings,
  probeTested
} from "./chunk-JDRM4BCB.mjs";
import {
  idsKey,
  invalidSize,
  laidOutSize,
  nullRecord,
  pairwiseRule,
  setIdOf,
  vennStyles
} from "./chunk-7KKKLCUN.mjs";
import {
  authoredColours
} from "./chunk-Z4MGY6NP.mjs";
import {
  StateLexer,
  lowerCode
} from "./chunk-IG4MSXUD.mjs";
import {
  configNumber
} from "./chunk-KES5AG7G.mjs";
import {
  FIRST_DIAGRAM_KIND,
  ID_CONTROL,
  ID_RESERVED,
  Kind,
  ParseState,
  STOP2 as STOP,
  checkStyle,
  codePointEnd,
  cook,
  fixedPaint,
  idEscaper,
  isHex,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel,
  significantTokens,
  skipTo
} from "./chunk-VWTZUDWZ.mjs";
import {
  COLON,
  COMMA,
  DASH,
  DOT,
  DQUOTE,
  HASH,
  LBRACE,
  LBRACKET,
  LF,
  PERCENT,
  PLUS,
  RBRACE,
  RBRACKET,
  RPAREN,
  SEMI,
  UNDERSCORE,
  checkColor,
  checkLimit,
  diagramStart,
  formatColor,
  formatList,
  hslToRgb,
  isBlank,
  isDigit,
  isLetter,
  isSpace,
  isWord,
  luminance,
  parseColor,
  preprocess,
  resolveLimits,
  rgbToHsl,
  shiftHsl,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-venn/src/config.ts
var VENN_CONFIG_DEFAULTS = {
  width: 800,
  height: 450,
  padding: 15,
  useDebugLayout: false
};
function vennPluginDefaults(defaults) {
  const { padding: _padding, ...rest } = defaults;
  return rest;
}
var MINIMUM = {
  width: 1,
  height: 1,
  padding: 0
};
function vennLayoutConfig(section) {
  const given = section ?? {};
  const length = (key) => {
    const n = configNumber(given[key]);
    return n !== void 0 && n >= MINIMUM[key] ? n : VENN_CONFIG_DEFAULTS[key];
  };
  const debug = given.useDebugLayout;
  return {
    width: length("width"),
    height: length("height"),
    padding: length("padding"),
    useDebugLayout: typeof debug === "boolean" ? debug : VENN_CONFIG_DEFAULTS.useDebugLayout
  };
}

// diagram-venn/src/generated/config-defaults.ts
var vennConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "width": 800,
  "height": 450,
  "padding": 15,
  "useDebugLayout": false
};

// diagram-venn/src/labels.ts
function vennLabels(model) {
  const out = [];
  if (model.title !== void 0) out.push(model.title);
  for (const s of model.subsets) {
    const text = s.label ?? setIdOf(s);
    if (text !== void 0) out.push(text);
  }
  for (const t of model.textNodes) out.push(t.label ?? t.id);
  return out;
}

// diagram-venn/src/codes.ts
var VENN_UNION_ONE_SET = "VENN_UNION_ONE_SET";
var VENN_UNKNOWN_SET = "VENN_UNKNOWN_SET";
var VENN_DUPLICATE = "VENN_DUPLICATE";
var VENN_UNKNOWN_TARGET = "VENN_UNKNOWN_TARGET";
var VENN_INVALID_SIZE = "VENN_INVALID_SIZE";
var VENN_EMPTY = "VENN_EMPTY";
var VENN_ZERO_SET = "VENN_ZERO_SET";

// diagram-venn/src/parser/text.ts
var esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}+${ID_CONTROL}`);
function quoted(trimmed) {
  return trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"');
}
function normalizeText(text) {
  const trimmed = text.trim();
  return quoted(trimmed) ? trimmed.slice(1, -1) : trimmed;
}
function titleText(text) {
  const trimmed = text.trim();
  return quoted(trimmed) ? trimmed.slice(1, -1) : text;
}
var BARE_ID = /^[A-Za-z_][A-Za-z0-9\-_]*$/;
var KEYWORD_FIRST = /^(?:(?:set|union|text|style|venn-beta)(?![A-Za-z0-9_])|title$)/i;
function isBareId(name) {
  return BARE_ID.test(name) && !KEYWORD_FIRST.test(name);
}
function idText(name) {
  return isBareId(name) ? name : `"${name}"`;
}

// diagram-venn/src/solver/circles.ts
var SMALL = 1e-10;
function intersectionStats(circles) {
  const intersectionPoints = getIntersectionPoints(circles);
  const innerPoints = intersectionPoints.filter((p) => containedInCircles(p, circles));
  let arcArea = 0;
  let polygonArea = 0;
  const arcs = [];
  if (innerPoints.length > 1) {
    const center = getCenter(innerPoints);
    for (const p of innerPoints) p.angle = Math.atan2(p.x - center.x, p.y - center.y);
    innerPoints.sort((a, b) => b.angle - a.angle);
    let p2 = innerPoints[innerPoints.length - 1];
    for (const p1 of innerPoints) {
      polygonArea += (p2.x + p1.x) * (p1.y - p2.y);
      const midPoint = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const arc = smallestArc(circles, p1, p2, midPoint);
      if (arc !== null) {
        arcs.push(arc);
        arcArea += circleArea(arc.circle.radius, arc.width);
        p2 = p1;
      }
    }
  } else {
    let smallest = circles[0];
    for (let i = 1; i < circles.length; ++i) {
      if (circles[i].radius < smallest.radius) smallest = circles[i];
    }
    let disjoint = false;
    for (const circle of circles) {
      if (distance(circle, smallest) > Math.abs(smallest.radius - circle.radius)) {
        disjoint = true;
        break;
      }
    }
    if (disjoint) {
      arcArea = polygonArea = 0;
    } else {
      arcArea = smallest.radius * smallest.radius * Math.PI;
      arcs.push({
        circle: smallest,
        p1: { x: smallest.x, y: smallest.y + smallest.radius },
        p2: { x: smallest.x - SMALL, y: smallest.y + smallest.radius },
        width: smallest.radius * 2,
        large: true,
        sweep: true
      });
    }
  }
  polygonArea /= 2;
  return { area: arcArea + polygonArea, arcs };
}
function smallestArc(circles, p1, p2, midPoint) {
  let arc = null;
  for (const parent of p1.parentIndex) {
    if (!p2.parentIndex.includes(parent)) continue;
    const circle = circles[parent];
    const a1 = Math.atan2(p1.x - circle.x, p1.y - circle.y);
    const a2 = Math.atan2(p2.x - circle.x, p2.y - circle.y);
    let angleDiff = a2 - a1;
    if (angleDiff < 0) angleDiff += 2 * Math.PI;
    const a = a2 - angleDiff / 2;
    let width = distance(midPoint, {
      x: circle.x + circle.radius * Math.sin(a),
      y: circle.y + circle.radius * Math.cos(a)
    });
    if (width > circle.radius * 2) width = circle.radius * 2;
    if (arc === null || arc.width > width) {
      arc = { circle, width, p1, p2, large: width > circle.radius, sweep: true };
    }
  }
  return arc;
}
function intersectionArea(circles) {
  return intersectionStats(circles).area;
}
function containedInCircles(point, circles) {
  return circles.every((circle) => distance(point, circle) < circle.radius + SMALL);
}
function getIntersectionPoints(circles) {
  const ret = [];
  for (let i = 0; i < circles.length; ++i) {
    for (let j = i + 1; j < circles.length; ++j) {
      for (const p of circleCircleIntersection(circles[i], circles[j])) {
        ret.push({ x: p.x, y: p.y, parentIndex: [i, j] });
      }
    }
  }
  return ret;
}
function circleArea(r, width) {
  return r * r * Math.acos(1 - width / r) - (r - width) * Math.sqrt(width * (2 * r - width));
}
function distance(p1, p2) {
  return Math.sqrt((p1.x - p2.x) * (p1.x - p2.x) + (p1.y - p2.y) * (p1.y - p2.y));
}
function circleOverlap(r1, r2, d) {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) * Math.min(r1, r2);
  const w1 = r1 - (d * d - r2 * r2 + r1 * r1) / (2 * d);
  const w2 = r2 - (d * d - r1 * r1 + r2 * r2) / (2 * d);
  return circleArea(r1, w1) + circleArea(r2, w2);
}
function circleCircleIntersection(p1, p2) {
  const d = distance(p1, p2);
  const r1 = p1.radius;
  const r2 = p2.radius;
  if (d >= r1 + r2 || d <= Math.abs(r1 - r2)) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(r1 * r1 - a * a);
  const x0 = p1.x + a * (p2.x - p1.x) / d;
  const y0 = p1.y + a * (p2.y - p1.y) / d;
  const rx = -(p2.y - p1.y) * (h / d);
  const ry = -(p2.x - p1.x) * (h / d);
  return [
    { x: x0 + rx, y: y0 - ry },
    { x: x0 - rx, y: y0 + ry }
  ];
}
function getCenter(points) {
  let x = 0;
  let y = 0;
  for (const point of points) {
    x += point.x;
    y += point.y;
  }
  return { x: x / points.length, y: y / points.length };
}

// diagram-venn/src/solver/normalize.ts
var ORIENTATION = Math.PI / 2;
function orientateCircles(circles, orientation) {
  circles.sort((a, b) => b.radius - a.radius);
  if (circles.length > 0) {
    const largestX = circles[0].x;
    const largestY = circles[0].y;
    for (const circle of circles) {
      circle.x -= largestX;
      circle.y -= largestY;
    }
  }
  if (circles.length === 2) {
    const [first, second] = circles;
    const dist = distance(first, second);
    if (dist < Math.abs(second.radius - first.radius)) {
      second.x = first.x + first.radius - second.radius - 1e-10;
      second.y = first.y;
    }
  }
  if (circles.length > 1) {
    const rotation = Math.atan2(circles[1].x, circles[1].y) - orientation;
    const c = Math.cos(rotation);
    const s = Math.sin(rotation);
    for (const circle of circles) {
      const x = circle.x;
      const y = circle.y;
      circle.x = c * x - s * y;
      circle.y = s * x + c * y;
    }
  }
  if (circles.length > 2) {
    let angle = Math.atan2(circles[2].x, circles[2].y) - orientation;
    while (angle < 0) angle += 2 * Math.PI;
    while (angle > 2 * Math.PI) angle -= 2 * Math.PI;
    if (angle > Math.PI) {
      const slope = circles[1].y / (1e-10 + circles[1].x);
      for (const circle of circles) {
        const d = (circle.x + slope * circle.y) / (1 + slope * slope);
        circle.x = 2 * d - circle.x;
        circle.y = 2 * d * slope - circle.y;
      }
    }
  }
}
function disjointCluster(circles) {
  const parent = new Map(circles.map((c) => [c, c]));
  function find(circle) {
    const p = parent.get(circle);
    if (p !== circle) parent.set(circle, find(p));
    return parent.get(circle);
  }
  const union = (x, y) => {
    parent.set(find(x), find(y));
  };
  for (let i = 0; i < circles.length; ++i) {
    for (let j = i + 1; j < circles.length; ++j) {
      const maxDistance = circles[i].radius + circles[j].radius;
      if (distance(circles[i], circles[j]) + 1e-10 < maxDistance) {
        union(circles[j], circles[i]);
      }
    }
  }
  const disjointClusters = /* @__PURE__ */ new Map();
  for (const circle of circles) {
    const setid = find(circle).setid;
    let cluster = disjointClusters.get(setid);
    if (!cluster) disjointClusters.set(setid, cluster = []);
    cluster.push(circle);
  }
  return [...disjointClusters.values()];
}
function getBoundingBox(circles) {
  const minMax = (d) => {
    const hi = circles.reduce((acc, c) => Math.max(acc, c[d] + c.radius), Number.NEGATIVE_INFINITY);
    const lo = circles.reduce((acc, c) => Math.min(acc, c[d] - c.radius), Number.POSITIVE_INFINITY);
    return { max: hi, min: lo };
  };
  return { xRange: minMax("x"), yRange: minMax("y") };
}
function normalizeSolution(solution, orientation = ORIENTATION) {
  let circles = fromObjectNotation(solution).map((d) => ({ ...d }));
  const clusters = disjointCluster(circles);
  for (const cluster of clusters) {
    orientateCircles(cluster, orientation);
    const bounds = getBoundingBox(cluster);
    cluster.size = (bounds.xRange.max - bounds.xRange.min) * (bounds.yRange.max - bounds.yRange.min);
    cluster.bounds = bounds;
  }
  clusters.sort((a, b) => b.size - a.size);
  circles = clusters[0];
  let returnBounds = circles.bounds;
  const spacing = (returnBounds.xRange.max - returnBounds.xRange.min) / 50;
  function addCluster(cluster, right, bottom) {
    if (!cluster) return;
    const bounds = cluster.bounds;
    let xOffset;
    let yOffset;
    if (right) {
      xOffset = returnBounds.xRange.max - bounds.xRange.min + spacing;
    } else {
      xOffset = returnBounds.xRange.max - bounds.xRange.max;
      const centreing = (bounds.xRange.max - bounds.xRange.min) / 2 - (returnBounds.xRange.max - returnBounds.xRange.min) / 2;
      if (centreing < 0) xOffset += centreing;
    }
    if (bottom) {
      yOffset = returnBounds.yRange.max - bounds.yRange.min + spacing;
    } else {
      yOffset = returnBounds.yRange.max - bounds.yRange.max;
      const centreing = (bounds.yRange.max - bounds.yRange.min) / 2 - (returnBounds.yRange.max - returnBounds.yRange.min) / 2;
      if (centreing < 0) yOffset += centreing;
    }
    for (const c of cluster) {
      c.x += xOffset;
      c.y += yOffset;
      circles.push(c);
    }
  }
  let index = 1;
  while (index < clusters.length) {
    addCluster(clusters[index], true, false);
    addCluster(clusters[index + 1], false, true);
    addCluster(clusters[index + 2], true, true);
    index += 3;
    returnBounds = getBoundingBox(circles);
  }
  return toObjectNotation(circles);
}
function scaleSolution(solution, boxWidth, boxHeight, padding) {
  const circles = fromObjectNotation(solution);
  const width = boxWidth - 2 * padding;
  const height = boxHeight - 2 * padding;
  const { xRange, yRange } = getBoundingBox(circles);
  if (xRange.max === xRange.min || yRange.max === yRange.min) {
    return solution;
  }
  const xScaling = width / (xRange.max - xRange.min);
  const yScaling = height / (yRange.max - yRange.min);
  const scaling = Math.min(yScaling, xScaling);
  const xOffset = (width - (xRange.max - xRange.min) * scaling) / 2;
  const yOffset = (height - (yRange.max - yRange.min) * scaling) / 2;
  return toObjectNotation(
    circles.map((circle) => ({
      radius: scaling * circle.radius,
      x: padding + xOffset + (circle.x - xRange.min) * scaling,
      y: padding + yOffset + (circle.y - yRange.min) * scaling,
      setid: circle.setid
    }))
  );
}
function toObjectNotation(circles) {
  const r = nullRecord();
  for (const circle of circles) r[circle.setid] = circle;
  return r;
}
function fromObjectNotation(solution) {
  return Object.keys(solution).map((id) => Object.assign(solution[id], { setid: id }));
}

// shared/src/random.ts
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + 1831565813 >>> 0;
    let t = state;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// diagram-venn/src/solver/random.ts
var VENN_SEED = 795564573;

// diagram-venn/src/solver/fmin.ts
function bisect(f, from, b) {
  const maxIterations = 100;
  const tolerance = 1e-10;
  let a = from;
  const fA = f(a);
  const fB = f(b);
  let delta = b - a;
  if (fA * fB > 0) {
    throw new Error("Initial bisect points must have opposite signs");
  }
  if (fA === 0) return a;
  if (fB === 0) return b;
  for (let i = 0; i < maxIterations; ++i) {
    delta /= 2;
    const mid = a + delta;
    const fMid = f(mid);
    if (fMid * fA >= 0) a = mid;
    if (Math.abs(delta) < tolerance || fMid === 0) return mid;
  }
  return a + delta;
}
function zeros(n) {
  const r = new Array(n);
  for (let i = 0; i < n; ++i) r[i] = 0;
  return r;
}
function zerosM(n, m) {
  return zeros(n).map(() => zeros(m));
}
function dot(a, b) {
  let ret = 0;
  for (let i = 0; i < a.length; ++i) ret += a[i] * b[i];
  return ret;
}
function norm2(a) {
  return Math.sqrt(dot(a, a));
}
function scale(ret, value, c) {
  for (let i = 0; i < value.length; ++i) ret[i] = value[i] * c;
}
function weightedSum(ret, w1, v1, w2, v2) {
  for (let j = 0; j < ret.length; ++j) ret[j] = w1 * v1[j] + w2 * v2[j];
}
function nelderMead(f, x0, parameters = {}) {
  const maxIterations = parameters.maxIterations ?? x0.length * 200;
  const nonZeroDelta = 1.05;
  const zeroDelta = 1e-3;
  const minErrorDelta = parameters.minErrorDelta ?? 1e-6;
  const minTolerance = parameters.minErrorDelta ?? 1e-5;
  const rho = 1;
  const chi = 2;
  const psi = -0.5;
  const sigma = 0.5;
  let maxDiff;
  const N = x0.length;
  const simplex = new Array(N + 1);
  simplex[0] = x0;
  x0.fx = f(x0);
  for (let i = 0; i < N; ++i) {
    const point = [...x0];
    point[i] = point[i] ? point[i] * nonZeroDelta : zeroDelta;
    simplex[i + 1] = point;
    point.fx = f(point);
  }
  function updateSimplex(value) {
    const worst = simplex[N];
    for (let i = 0; i < value.length; i++) worst[i] = value[i];
    worst.fx = value.fx;
  }
  const sortOrder = (a, b) => a.fx - b.fx;
  const centroid = [...x0];
  const reflected = [...x0];
  const contracted = [...x0];
  const expanded = [...x0];
  for (let iteration = 0; iteration < maxIterations; ++iteration) {
    simplex.sort(sortOrder);
    maxDiff = 0;
    for (let i = 0; i < N; ++i) {
      maxDiff = Math.max(maxDiff, Math.abs(simplex[0][i] - simplex[1][i]));
    }
    if (Math.abs(simplex[0].fx - simplex[N].fx) < minErrorDelta && maxDiff < minTolerance) {
      break;
    }
    for (let i = 0; i < N; ++i) {
      centroid[i] = 0;
      for (let j = 0; j < N; ++j) centroid[i] += simplex[j][i];
      centroid[i] /= N;
    }
    const worst = simplex[N];
    weightedSum(reflected, 1 + rho, centroid, -rho, worst);
    reflected.fx = f(reflected);
    if (reflected.fx < simplex[0].fx) {
      weightedSum(expanded, 1 + chi, centroid, -chi, worst);
      expanded.fx = f(expanded);
      if (expanded.fx < reflected.fx) updateSimplex(expanded);
      else updateSimplex(reflected);
    } else if (reflected.fx >= simplex[N - 1].fx) {
      let shouldReduce = false;
      if (reflected.fx > worst.fx) {
        weightedSum(contracted, 1 + psi, centroid, -psi, worst);
        contracted.fx = f(contracted);
        if (contracted.fx < worst.fx) updateSimplex(contracted);
        else shouldReduce = true;
      } else {
        weightedSum(contracted, 1 - psi * rho, centroid, psi * rho, worst);
        contracted.fx = f(contracted);
        if (contracted.fx < reflected.fx) updateSimplex(contracted);
        else shouldReduce = true;
      }
      if (shouldReduce) {
        for (let i = 1; i < simplex.length; ++i) {
          const point = simplex[i];
          weightedSum(point, 1 - sigma, simplex[0], sigma, point);
          point.fx = f(point);
        }
      }
    } else {
      updateSimplex(reflected);
    }
  }
  simplex.sort(sortOrder);
  return { fx: simplex[0].fx, x: simplex[0] };
}
function wolfeLineSearch(f, pk, current, next, a0) {
  const phi0 = current.fx;
  const phiPrime0 = dot(current.fxprime, pk);
  let phi = phi0;
  let phiOld = phi0;
  let phiPrime = phiPrime0;
  let aPrev = 0;
  let a = a0 || 1;
  const c1 = 1e-6;
  const c2 = 0.1;
  function zoom(lo, high, phiAtLo) {
    let aLo = lo;
    let aHigh = high;
    let phiLo = phiAtLo;
    for (let iteration = 0; iteration < 16; ++iteration) {
      a = (aLo + aHigh) / 2;
      weightedSum(next.x, 1, current.x, a, pk);
      phi = next.fx = f(next.x, next.fxprime);
      phiPrime = dot(next.fxprime, pk);
      if (phi > phi0 + c1 * a * phiPrime0 || phi >= phiLo) {
        aHigh = a;
      } else {
        if (Math.abs(phiPrime) <= -c2 * phiPrime0) return a;
        if (phiPrime * (aHigh - aLo) >= 0) aHigh = aLo;
        aLo = a;
        phiLo = phi;
      }
    }
    return 0;
  }
  for (let iteration = 0; iteration < 10; ++iteration) {
    weightedSum(next.x, 1, current.x, a, pk);
    phi = next.fx = f(next.x, next.fxprime);
    phiPrime = dot(next.fxprime, pk);
    if (phi > phi0 + c1 * a * phiPrime0 || iteration && phi >= phiOld) {
      return zoom(aPrev, a, phiOld);
    }
    if (Math.abs(phiPrime) <= -c2 * phiPrime0) return a;
    if (phiPrime >= 0) return zoom(a, aPrev, phi);
    phiOld = phi;
    aPrev = a;
    a *= 2;
  }
  return a;
}
function conjugateGradient(f, initial, params = {}) {
  let current = { x: [...initial], fx: 0, fxprime: [...initial] };
  let next = { x: [...initial], fx: 0, fxprime: [...initial] };
  const yk = [...initial];
  let temp;
  let a = 1;
  const maxIterations = params.maxIterations ?? initial.length * 20;
  current.fx = f(current.x, current.fxprime);
  const pk = [...current.fxprime];
  scale(pk, current.fxprime, -1);
  for (let i = 0; i < maxIterations; ++i) {
    a = wolfeLineSearch(f, pk, current, next, a);
    if (!a) {
      scale(pk, current.fxprime, -1);
    } else {
      weightedSum(yk, 1, next.fxprime, -1, current.fxprime);
      const deltaK = dot(current.fxprime, current.fxprime);
      const betaK = Math.max(0, dot(yk, next.fxprime) / deltaK);
      weightedSum(pk, betaK, pk, -1, next.fxprime);
      temp = current;
      current = next;
      next = temp;
    }
    if (norm2(current.fxprime) <= 1e-5) break;
  }
  return current;
}

// diagram-venn/src/solver/regions.ts
function circleMargin(current, interior, exterior) {
  let margin = interior[0].radius - distance(interior[0], current);
  for (let i = 1; i < interior.length; ++i) {
    const m = interior[i].radius - distance(interior[i], current);
    if (m <= margin) margin = m;
  }
  for (const e of exterior) {
    const m = distance(e, current) - e.radius;
    if (m <= margin) margin = m;
  }
  return margin;
}
function computeTextCentre(interior, exterior) {
  const points = [];
  for (const c of interior) {
    points.push({ x: c.x, y: c.y });
    points.push({ x: c.x + c.radius / 2, y: c.y });
    points.push({ x: c.x - c.radius / 2, y: c.y });
    points.push({ x: c.x, y: c.y + c.radius / 2 });
    points.push({ x: c.x, y: c.y - c.radius / 2 });
  }
  let initial = points[0];
  let margin = circleMargin(points[0], interior, exterior);
  for (let i = 1; i < points.length; ++i) {
    const m = circleMargin(points[i], interior, exterior);
    if (m >= margin) {
      initial = points[i];
      margin = m;
    }
  }
  const solution = nelderMead(
    (p) => -1 * circleMargin({ x: p[0], y: p[1] }, interior, exterior),
    [initial.x, initial.y],
    { maxIterations: 500, minErrorDelta: 1e-10 }
  ).x;
  const ret = { x: solution[0], y: solution[1] };
  let valid = true;
  for (const i of interior) {
    if (distance(ret, i) > i.radius) {
      valid = false;
      break;
    }
  }
  for (const e of exterior) {
    if (distance(ret, e) < e.radius) {
      valid = false;
      break;
    }
  }
  if (valid) return ret;
  if (interior.length === 1) return { x: interior[0].x, y: interior[0].y };
  const { arcs } = intersectionStats(interior);
  if (arcs.length === 0) return { x: 0, y: -1e3, disjoint: true };
  if (arcs.length === 1) return { x: arcs[0].circle.x, y: arcs[0].circle.y };
  if (exterior.length) return computeTextCentre(interior, []);
  return getCenter(arcs.map((a) => a.p1));
}
function getOverlappingCircles(circles) {
  const ret = nullRecord();
  const circleids = Object.keys(circles);
  for (const circleid of circleids) ret[circleid] = [];
  for (let i = 0; i < circleids.length; i++) {
    const ci = circleids[i];
    const a = circles[ci];
    for (let j = i + 1; j < circleids.length; ++j) {
      const cj = circleids[j];
      const b = circles[cj];
      const d = distance(a, b);
      if (d + b.radius <= a.radius + 1e-10) ret[cj].push(ci);
      else if (d + a.radius <= b.radius + 1e-10) ret[ci].push(cj);
    }
  }
  return ret;
}
function computeTextCentres(circles, areas) {
  const ret = /* @__PURE__ */ new Map();
  const overlapped = getOverlappingCircles(circles);
  for (const { sets: area } of areas) {
    const areaids = nullRecord();
    const exclude = nullRecord();
    for (const id of area) {
      areaids[id] = true;
      for (const o of overlapped[id]) exclude[o] = true;
    }
    const interior = [];
    const exterior = [];
    for (const setid in circles) {
      if (setid in areaids) interior.push(circles[setid]);
      else if (!(setid in exclude)) exterior.push(circles[setid]);
    }
    ret.set(idsKey(area), computeTextCentre(interior, exterior));
  }
  return ret;
}
function intersectionAreaPath(circles) {
  if (circles.length === 0) return void 0;
  const { arcs } = intersectionStats(circles);
  if (arcs.length === 0) return void 0;
  if (arcs.length === 1) {
    const { x, y, radius: r } = arcs[0].circle;
    return {
      start: { x: x - r, y },
      arcs: [
        { radius: r, large: true, sweep: false, to: { x: x - r + r * 2, y } },
        { radius: r, large: true, sweep: false, to: { x: x - r, y } }
      ]
    };
  }
  return {
    start: { x: arcs[0].p2.x, y: arcs[0].p2.y },
    arcs: arcs.map((arc) => ({
      radius: arc.circle.radius,
      large: arc.large,
      sweep: arc.sweep,
      to: { x: arc.p1.x, y: arc.p1.y }
    }))
  };
}

// diagram-venn/src/solver/solve.ts
var MAX_ITERATIONS = 500;
var SMALL2 = 1e-10;
function fitCircles(areas, options) {
  const all = addMissingAreas(areas);
  const circles = bestInitialLayout(all, options);
  const setids = Object.keys(circles);
  const initial = [];
  for (const setid of setids) {
    initial.push(circles[setid].x);
    initial.push(circles[setid].y);
  }
  const solution = nelderMead(
    (values) => {
      const current = nullRecord();
      for (let i = 0; i < setids.length; ++i) {
        const setid = setids[i];
        current[setid] = {
          x: values[2 * i],
          y: values[2 * i + 1],
          radius: circles[setid].radius
        };
      }
      return lossFunction(current, all);
    },
    initial,
    { maxIterations: MAX_ITERATIONS }
  );
  const positions = solution.x;
  for (let i = 0; i < setids.length; ++i) {
    const setid = setids[i];
    circles[setid].x = positions[2 * i];
    circles[setid].y = positions[2 * i + 1];
  }
  return circles;
}
function distanceFromIntersectArea(r1, r2, overlap) {
  if (Math.min(r1, r2) * Math.min(r1, r2) * Math.PI <= overlap + SMALL2) {
    return Math.abs(r1 - r2);
  }
  return bisect((d) => circleOverlap(r1, r2, d) - overlap, 0, r1 + r2);
}
function addMissingAreas(areas) {
  const r = areas.map((s) => ({ ...s }));
  const toKey = (arr) => arr.join(";");
  const ids = [];
  const pairs = /* @__PURE__ */ new Set();
  for (const area of r) {
    if (area.sets.length === 1) {
      ids.push(area.sets[0]);
    } else if (area.sets.length === 2) {
      const a = area.sets[0];
      const b = area.sets[1];
      pairs.add(toKey(area.sets));
      pairs.add(toKey([b, a]));
    }
  }
  ids.sort((a, b) => {
    if (a === b) return 0;
    return a < b ? -1 : 1;
  });
  for (let i = 0; i < ids.length; ++i) {
    const a = ids[i];
    for (let j = i + 1; j < ids.length; ++j) {
      const b = ids[j];
      if (!pairs.has(toKey([a, b]))) r.push({ sets: [a, b], size: 0 });
    }
  }
  return r;
}
function getDistanceMatrices(areas, sets, setids) {
  const distances = zerosM(sets.length, sets.length);
  const constraints = zerosM(sets.length, sets.length);
  for (const current of areas.filter((x) => x.sets.length === 2)) {
    const left = setids[current.sets[0]];
    const right = setids[current.sets[1]];
    const r1 = Math.sqrt(sets[left].size / Math.PI);
    const r2 = Math.sqrt(sets[right].size / Math.PI);
    const d = distanceFromIntersectArea(r1, r2, current.size);
    distances[left][right] = distances[right][left] = d;
    let c = 0;
    if (current.size + 1e-10 >= Math.min(sets[left].size, sets[right].size)) {
      c = 1;
    } else if (current.size <= 1e-10) {
      c = -1;
    }
    constraints[left][right] = constraints[right][left] = c;
  }
  return { distances, constraints };
}
function constrainedMDSGradient(x, fxprime, distances, constraints) {
  for (let i = 0; i < fxprime.length; ++i) fxprime[i] = 0;
  let loss = 0;
  for (let i = 0; i < distances.length; ++i) {
    const xi = x[2 * i];
    const yi = x[2 * i + 1];
    for (let j = i + 1; j < distances.length; ++j) {
      const xj = x[2 * j];
      const yj = x[2 * j + 1];
      const dij = distances[i][j];
      const constraint = constraints[i][j];
      const squaredDistance = (xj - xi) * (xj - xi) + (yj - yi) * (yj - yi);
      const d = Math.sqrt(squaredDistance);
      const delta = squaredDistance - dij * dij;
      if (constraint > 0 && d <= dij || constraint < 0 && d >= dij) continue;
      loss += 2 * delta * delta;
      fxprime[2 * i] += 4 * delta * (xi - xj);
      fxprime[2 * i + 1] += 4 * delta * (yi - yj);
      fxprime[2 * j] += 4 * delta * (xj - xi);
      fxprime[2 * j + 1] += 4 * delta * (yj - yi);
    }
  }
  return loss;
}
function bestInitialLayout(areas, options) {
  let initial = greedyLayout(areas);
  if (areas.length >= 8) {
    const constrained = constrainedMDSLayout(areas, options);
    const constrainedLoss = lossFunction(constrained, areas);
    const greedyLoss = lossFunction(initial, areas);
    if (constrainedLoss + 1e-8 < greedyLoss) initial = constrained;
  }
  return initial;
}
function constrainedMDSLayout(areas, options) {
  const restarts = 10;
  const sets = [];
  const setids = nullRecord();
  for (const area of areas) {
    if (area.sets.length === 1) {
      setids[area.sets[0]] = sets.length;
      sets.push(area);
    }
  }
  const matrices = getDistanceMatrices(areas, sets, setids);
  const { constraints } = matrices;
  const norm = norm2(matrices.distances.map(norm2)) / matrices.distances.length;
  const distances = matrices.distances.map((row) => row.map((value) => value / norm));
  const obj = (x, fxprime) => constrainedMDSGradient(x, fxprime, distances, constraints);
  let best = null;
  for (let i = 0; i < restarts; ++i) {
    const initial = zeros(distances.length * 2).map(() => options.random());
    const current = conjugateGradient(obj, initial, { maxIterations: MAX_ITERATIONS });
    if (!best || current.fx < best.fx) best = current;
  }
  const positions = best.x;
  const circles = nullRecord();
  for (let i = 0; i < sets.length; ++i) {
    const set = sets[i];
    circles[set.sets[0]] = {
      x: positions[2 * i] * norm,
      y: positions[2 * i + 1] * norm,
      radius: Math.sqrt(set.size / Math.PI)
    };
  }
  return circles;
}
function greedyLayout(areas) {
  const circles = nullRecord();
  const setOverlaps = nullRecord();
  for (const area of areas) {
    if (area.sets.length === 1) {
      const set = area.sets[0];
      circles[set] = { x: 1e10, y: 1e10, size: area.size, radius: Math.sqrt(area.size / Math.PI) };
      setOverlaps[set] = [];
    }
  }
  const pairs = areas.filter((a) => a.sets.length === 2);
  for (const current of pairs) {
    let weight = 1;
    const left = current.sets[0];
    const right = current.sets[1];
    if (current.size + SMALL2 >= Math.min(circles[left].size, circles[right].size)) weight = 0;
    setOverlaps[left].push({ set: right, size: current.size, weight });
    setOverlaps[right].push({ set: left, size: current.size, weight });
  }
  const mostOverlapped = [];
  for (const set of Object.keys(setOverlaps)) {
    let size = 0;
    for (const o of setOverlaps[set]) size += o.size * o.weight;
    mostOverlapped.push({ set, size });
  }
  const sortOrder = (a, b) => b.size - a.size;
  mostOverlapped.sort(sortOrder);
  const positioned = nullRecord();
  const isPositioned = (element) => element.set in positioned;
  const positionSet = (point, index) => {
    circles[index].x = point.x;
    circles[index].y = point.y;
    positioned[index] = true;
  };
  positionSet({ x: 0, y: 0 }, mostOverlapped[0].set);
  for (let i = 1; i < mostOverlapped.length; ++i) {
    const setIndex = mostOverlapped[i].set;
    const overlap = setOverlaps[setIndex].filter(isPositioned);
    const set = circles[setIndex];
    overlap.sort(sortOrder);
    if (overlap.length === 0) {
      throw new Error("missing pairwise overlap information");
    }
    const points = [];
    for (let j = 0; j < overlap.length; ++j) {
      const p1 = circles[overlap[j].set];
      const d1 = distanceFromIntersectArea(set.radius, p1.radius, overlap[j].size);
      points.push({ x: p1.x + d1, y: p1.y });
      points.push({ x: p1.x - d1, y: p1.y });
      points.push({ y: p1.y + d1, x: p1.x });
      points.push({ y: p1.y - d1, x: p1.x });
      for (let k = j + 1; k < overlap.length; ++k) {
        const p2 = circles[overlap[k].set];
        const d2 = distanceFromIntersectArea(set.radius, p2.radius, overlap[k].size);
        points.push(
          ...circleCircleIntersection(
            { x: p1.x, y: p1.y, radius: d1 },
            { x: p2.x, y: p2.y, radius: d2 }
          )
        );
      }
    }
    let bestLoss = 1e50;
    let bestPoint = points[0];
    for (const point of points) {
      circles[setIndex].x = point.x;
      circles[setIndex].y = point.y;
      const localLoss = lossFunction(circles, pairs);
      if (localLoss < bestLoss) {
        bestLoss = localLoss;
        bestPoint = point;
      }
    }
    positionSet(bestPoint, setIndex);
  }
  return circles;
}
function lossFunction(circles, overlaps2) {
  let output = 0;
  for (const area of overlaps2) {
    if (area.sets.length === 1) continue;
    let overlap;
    if (area.sets.length === 2) {
      const left = circles[area.sets[0]];
      const right = circles[area.sets[1]];
      overlap = circleOverlap(left.radius, right.radius, distance(left, right));
    } else {
      overlap = intersectionArea(area.sets.map((d) => circles[d]));
    }
    output += (overlap - area.size) * (overlap - area.size);
  }
  return output;
}

// diagram-venn/src/solver/index.ts
function solveVenn(areas, box) {
  if (areas.length === 0) return { circles: nullRecord(), centres: /* @__PURE__ */ new Map() };
  const solution = normalizeSolution(
    fitCircles(areas, { random: seededRandom(VENN_SEED) }),
    ORIENTATION
  );
  const circles = scaleSolution(
    solution,
    box.width,
    box.height,
    box.padding
  );
  return { circles, centres: computeTextCentres(circles, areas) };
}

// diagram-venn/src/theme/slots.ts
var VENN_SLOTS = 8;
var slotOf = (index) => index % VENN_SLOTS;
var slotVar = (slot) => `venn${slotOf(slot) + 1}`;

// diagram-venn/src/layout/geometry.ts
var overlaps = (a, b, eps = 0) => a.x < b.x + b.width - eps && b.x < a.x + a.width - eps && a.y < b.y + b.height - eps && b.y < a.y + a.height - eps;
var circleBox = (c, grow = 0) => {
  const r = c.radius + grow;
  return { x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r };
};
function* drawnBoxes(layout) {
  const { offset } = layout;
  const moved = (r) => ({ ...r, x: r.x + offset.x, y: r.y + offset.y });
  yield ["the canvas", { x: 0, y: 0, width: layout.width, height: layout.height }];
  if (layout.title) yield ["the title", layout.title];
  for (const area of layout.areas) {
    const name = area.sets.join(" \u2229 ");
    const c = area.circle;
    if (c) yield [`set ${name}'s circle`, moved(circleBox(c, c.strokeWidth / 2))];
    if (area.label) yield [`${name}'s label`, moved(area.label)];
  }
  for (const t of layout.textAreas) {
    for (const n of t.nodes) yield [`text node ${n.id}'s label`, moved(n.label)];
  }
  if (layout.debug) {
    const { circleStroke, cellStroke } = layout.debug;
    for (const c of layout.debug.circles)
      yield ["a debug circle", moved(circleBox(c, circleStroke / 2))];
    for (const c of layout.debug.cells) {
      const d = cellStroke / 2;
      yield [
        "a debug cell",
        moved({ x: c.x - d, y: c.y - d, width: c.width + 2 * d, height: c.height + 2 * d })
      ];
    }
  }
}
function boxUnion(boxes) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const r of boxes) {
    x0 = Math.min(x0, r.x);
    y0 = Math.min(y0, r.y);
    x1 = Math.max(x1, r.x + r.width);
    y1 = Math.max(y1, r.y + r.height);
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

// diagram-venn/src/layout/metrics.ts
var VENN_METRICS = {
  referenceWidth: 1600,
  titleHeight: 48,
  titleBaseline: 32,
  titleFontSize: 32,
  labelFontSize: 48,
  textFontSize: 40,
  circleStroke: 5,
  maxLabelLines: 3,
  labelWidthSteps: 24,
  textBoxMinWidth: 80,
  textBoxMinHeight: 60,
  textBoxFactor: 1.9,
  innerRadiusFallback: 0.6,
  labelOffsetMax: 32,
  labelOffsetFactor: 0.25,
  labelTextGap: 10,
  gridPasses: 8,
  fewNodesOffset: 30,
  fewNodes: 2,
  cellFactor: 0.9,
  debugCircleStroke: 1.5,
  debugCellStroke: 1
};
var NORMAL_WEIGHT = 400;

// diagram-venn/src/layout/layout.ts
var ignoreWarning = () => void 0;
function withPairs(subsets) {
  const sizes2 = /* @__PURE__ */ new Map();
  for (const s of subsets) {
    const id = setIdOf(s);
    if (id !== void 0) sizes2.set(id, s.size);
  }
  const added = pairwiseRule(subsets).added().map(
    (pair) => ({
      sets: pair,
      size: Math.min(sizes2.get(pair[0]) ?? 0, sizes2.get(pair[1]) ?? 0) / 4
    })
  );
  return [...subsets, ...added];
}
function layoutVenn(model, ctx) {
  const config = vennLayoutConfig(ctx.config.venn);
  const m = VENN_METRICS;
  const { width, height } = config;
  const scale2 = width / m.referenceWidth;
  const family = ctx.theme.value("fontFamily");
  const font = (size) => ({ family, size, weight: NORMAL_WEIGHT });
  const fonts = {
    label: font(m.labelFontSize * scale2),
    text: font(m.textFontSize * scale2),
    title: font(m.titleFontSize)
  };
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const reading = {
    config: ctx.config,
    warn: ctx.warn ?? ignoreWarning,
    ...inline
  };
  const sources = /* @__PURE__ */ new Map();
  const measure = (text, labelFont, maxWidth, markdown = false) => {
    const written = markdown ? text.slice(1, -1) : text;
    const key = `${markdown ? "m" : "p"}${written}`;
    const source = sources.get(key) ?? readLabel(written, { markdown }, reading);
    sources.set(key, source);
    return layoutLabel(source.text, labelFont, maxWidth, ctx.measurer, {
      ...inline,
      ...source,
      keepWords: true
    });
  };
  const titleText2 = model.title === void 0 ? void 0 : measure(model.title, fonts.title, Infinity, model.titleMarkdown);
  const titleHeight = titleText2 ? m.titleHeight * scale2 : 0;
  const chartHeight = Math.max(0, height - titleHeight);
  const padding = 2 * config.padding < Math.min(width, chartHeight) ? config.padding : 0;
  const drawn = drawnAreas(model, ctx.warn ?? ignoreWarning);
  const solved = solveVenn(drawn, { width, height: chartHeight, padding });
  const labels = placeLabels(
    drawn,
    solved,
    (text, maxWidth, markdown) => capped(text, fonts.label, maxWidth, (t, f, w) => measure(t, f, w, markdown))
  );
  const styles = vennStyles(model);
  const areas = areasOf({
    drawn,
    solved,
    labels,
    styles,
    circleStroke: m.circleStroke * scale2
  });
  const byKey = /* @__PURE__ */ new Map();
  for (const d of drawn) byKey.set(idsKey(d.sets), d);
  const textAreas = textAreasOf(model, byKey, solved, {
    scale: scale2,
    labels,
    font: fonts.text,
    measure,
    styles
  });
  const debug = config.useDebugLayout ? {
    circles: textAreas.map((t) => t.inner),
    cells: textAreas.flatMap((t) => t.nodes.map((n) => n.cell)),
    circleStroke: m.debugCircleStroke * scale2,
    cellStroke: m.debugCellStroke * scale2
  } : void 0;
  const title = titleText2 && placeCentred(titleText2, width / 2, m.titleBaseline * scale2);
  const offset = { x: 0, y: titleHeight };
  const drawing = {
    width,
    height,
    offset,
    areas,
    textAreas,
    ...title ? { title } : {},
    ...debug ? { debug } : {}
  };
  return {
    ...drawing,
    scale: scale2,
    titleHeight,
    padding,
    fonts,
    bounds: boxUnion([...drawnBoxes(drawing)].map(([, box]) => box))
  };
}
function drawnAreas(model, warn) {
  const data = withPairs(
    model.subsets.map((s) => ({
      sets: s.sets,
      size: laidOutSize(s.size),
      ast: s.ast,
      ...s.label !== void 0 ? { label: s.label } : {},
      ...s.markdown ? { markdown: s.markdown } : {}
    }))
  );
  const dropped = /* @__PURE__ */ new Set();
  const declared = /* @__PURE__ */ new Set();
  for (const d of data) {
    const id = setIdOf(d);
    if (id === void 0) continue;
    declared.add(id);
    if (d.size === 0) dropped.add(id);
  }
  const zero = /* @__PURE__ */ new Set();
  for (const s of model.subsets) {
    const id = setIdOf(s);
    if (id !== void 0 && s.size === 0) zero.add(id);
  }
  if (zero.size > 0) {
    const ids = formatList([...zero].map((id) => `\`${idText(id)}\``));
    const one = zero.size === 1;
    warn({
      code: VENN_ZERO_SET,
      message: `Not drawn: ${one ? "set" : "sets"} ${ids} of size 0, and every overlap with ${one ? "it" : "them"}. Give each set a size above 0.`
    });
  }
  return data.filter((d) => d.sets.every((id) => declared.has(id) && !dropped.has(id)));
}
function placeLabels(drawn, { circles, centres }, wrap) {
  const texts = /* @__PURE__ */ new Map();
  for (const d of drawn) if (d.label) texts.set(idsKey(d.sets), d);
  const placed = /* @__PURE__ */ new Map();
  const taken = [];
  for (const d of drawn) {
    const key = idsKey(d.sets);
    if (placed.has(key)) continue;
    const at = visible(centres.get(key));
    const labelled = texts.get(key);
    const text = labelled?.label ?? setIdOf(d);
    if (!at || text === void 0 || text === "") {
      placed.set(key, void 0);
      continue;
    }
    const wrapped = wrap(text, circles[d.sets[0]].radius, (labelled ?? d).markdown);
    const label2 = clear(placeCentred(wrapped, Math.floor(at.x), Math.floor(at.y)), taken);
    taken.push(label2);
    placed.set(key, label2);
  }
  return placed;
}
function areasOf({ drawn, solved, labels, styles, circleStroke }) {
  const { circles, centres } = solved;
  let setIndex = 0;
  return drawn.map((d) => {
    const key = idsKey(d.sets);
    const members = d.sets.map((id) => circles[id]);
    const path = intersectionAreaPath(members);
    const at = visible(centres.get(key));
    const label2 = labels.get(key);
    const style = styles.get(key);
    const common = {
      sets: d.sets,
      ...d.ast !== void 0 ? { ast: d.ast } : {},
      size: d.size,
      ...path ? { path } : {},
      ...at ? { centre: at } : {},
      ...label2 ? { label: label2 } : {},
      ...style ? { style } : {}
    };
    if (setIdOf(d) === void 0) return { kind: "overlap", ...common };
    const { x, y, radius } = members[0];
    const index = setIndex++;
    return {
      kind: "set",
      ...common,
      circle: { x, y, radius, strokeWidth: strokeOf(style?.["stroke-width"], circleStroke) },
      index,
      slot: slotOf(index)
    };
  });
}
function visible(centre) {
  return centre && !centre.disjoint ? { x: centre.x, y: centre.y } : void 0;
}
function strokeOf(value, fallback) {
  const n = value === void 0 ? Number.NaN : Number.parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}
var RE_BREAK = /\\n|\r\n?|\n|<br\s*\/?>/gi;
function capped(text, font, maxWidth, measure) {
  const { maxLabelLines: max, labelWidthSteps } = VENN_METRICS;
  const parts = text.split(RE_BREAK);
  const source = parts.length > max ? [...parts.slice(0, max - 1), parts.slice(max - 1).join(" ")].join("<br>") : text;
  const first = measure(source, font, maxWidth);
  if (first.lines.length <= max) return first;
  const natural = measure(source, font, Infinity);
  if (natural.lines.length >= max) return natural;
  let lo = maxWidth;
  let hi = natural.width;
  let best = natural;
  for (let step = 0; step < labelWidthSteps; step++) {
    const mid = (lo + hi) / 2;
    const at = measure(source, font, mid);
    if (at.lines.length <= max) {
      hi = mid;
      best = at;
    } else lo = mid;
  }
  return best;
}
function clear(label2, taken) {
  let at = label2;
  for (; ; ) {
    const on = taken.filter((t) => overlaps(at, t));
    if (on.length === 0) return at;
    at = { ...at, y: Math.max(at.y, ...on.map((t) => t.y + t.height)) };
  }
}
function placeCentred(text, x, y) {
  return {
    x: x - text.width / 2,
    y: y - text.height / 2,
    width: text.width,
    height: text.height,
    text
  };
}
function textAreasOf(model, byKey, { circles, centres }, parts) {
  const m = VENN_METRICS;
  const { scale: scale2 } = parts;
  const groups = /* @__PURE__ */ new Map();
  for (const node of model.textNodes) {
    const key = idsKey(node.sets);
    const group = groups.get(key);
    if (group) group.push(node);
    else groups.set(key, [node]);
  }
  const out = [];
  for (const [key, nodes] of groups) {
    const area = byKey.get(key);
    const centre = visible(centres.get(key));
    if (!area || !centre) continue;
    const members = area.sets.map((id) => circles[id]);
    const minCircleRadius = Math.min(...members.map((c) => c.radius));
    const innerRadiusRaw = Math.min(
      ...members.map((c) => c.radius - Math.hypot(centre.x - c.x, centre.y - c.y))
    );
    let innerRadius = Number.isFinite(innerRadiusRaw) ? Math.max(0, innerRadiusRaw) : 0;
    if (innerRadius === 0 && Number.isFinite(minCircleRadius)) {
      innerRadius = minCircleRadius * m.innerRadiusFallback;
    }
    const innerWidth = Math.max(m.textBoxMinWidth * scale2, innerRadius * m.textBoxFactor);
    const innerHeight = Math.max(m.textBoxMinHeight * scale2, innerRadius * m.textBoxFactor);
    const hasLabel = area.label !== void 0 && area.label.length > 0;
    const labelOffsetBase = hasLabel ? Math.min(m.labelOffsetMax * scale2, innerRadius * m.labelOffsetFactor) : 0;
    const fewOffset = nodes.length <= m.fewNodes ? m.fewNodesOffset * scale2 : 0;
    const inner = { x: centre.x, y: centre.y, radius: innerRadius };
    const v12Grid = {
      x: centre.x - innerWidth / 2,
      y: centre.y - innerHeight / 2 + labelOffsetBase + fewOffset,
      width: innerWidth,
      height: innerHeight
    };
    const cols = Math.max(1, Math.ceil(Math.sqrt(nodes.length)));
    const rows = Math.max(1, Math.ceil(nodes.length / cols));
    const cells = { inner, v12: v12Grid, nodes, cols, rows, own: parts.labels.get(key) };
    const v12Nodes = placeNodes(cells, v12Grid, parts);
    const cleared = clearGrid(cells, v12Nodes, parts);
    const grid = cleared?.grid ?? v12Grid;
    const placed = cleared ? placeNodes(cleared.cells, grid, parts) : v12Nodes;
    out.push({ sets: area.sets, inner, grid, nodes: placed });
  }
  return out;
}
function placeNodes(cells, grid, parts) {
  const { cellFactor } = VENN_METRICS;
  const cellWidth = grid.width / cells.cols;
  const cellHeight = grid.height / cells.rows;
  return cells.nodes.map((node, i) => {
    const col = i % cells.cols;
    const row = Math.floor(i / cells.cols);
    const x = grid.x + cellWidth * (col + 1 / 2);
    const y = grid.y + cellHeight * (row + 1 / 2);
    const boxWidth = cellWidth * cellFactor;
    const boxHeight = cellHeight * cellFactor;
    const text = parts.measure(node.label ?? node.id, parts.font, boxWidth, node.markdown);
    const style = parts.styles.get(idsKey([node.id]));
    return {
      ast: node.ast,
      id: node.id,
      cell: {
        x: grid.x + cellWidth * col,
        y: grid.y + cellHeight * row,
        width: cellWidth,
        height: cellHeight
      },
      box: { x: x - boxWidth / 2, y: y - boxHeight / 2, width: boxWidth, height: boxHeight },
      label: placeCentred(text, x, y),
      ...style ? { style } : {}
    };
  });
}
function clearGrid(v12Cells, v12Nodes, parts) {
  const gap = VENN_METRICS.labelTextGap * parts.scale;
  const labels = [...parts.labels.values()].filter((l) => l !== void 0);
  const first = v12Cells.own ? [v12Cells.own] : labels.filter((l) => v12Nodes.some((n) => overlaps(n.label, l)));
  if (first.length === 0) return void 0;
  const cells = fewerColumns(v12Cells, parts);
  const below = (met) => Math.max(...met.map((l) => l.y + l.height + gap));
  let grid = fitted(cells, Math.max(cells.v12.y, below(first)), parts);
  for (; ; ) {
    const boxes = placeNodes(cells, grid, parts).map((n) => n.box);
    const met = labels.filter((l) => boxes.some((b) => overlaps(b, l)));
    if (met.length === 0) return { cells, grid };
    grid = fitted(cells, below(met), parts);
  }
}
function fitted(cells, top, parts) {
  const m = VENN_METRICS;
  const { scale: scale2 } = parts;
  const least = { width: m.textBoxMinWidth * scale2, height: m.textBoxMinHeight * scale2 };
  const fit = (width2) => {
    const { texts, fits } = boxed(cells, cells.cols, width2, parts);
    const tallest = Math.max(...texts.map((t) => t.height));
    return { height: Math.max(least.height, cells.rows * tallest / m.cellFactor), fits };
  };
  let width = cells.v12.width;
  let { height } = fit(width);
  for (let pass = 0; pass < m.gridPasses; pass++) {
    const next = Math.max(least.width, Math.min(width, chord(cells.inner, top, height)));
    if (next >= width) break;
    const at = fit(next);
    if (!at.fits || top + at.height > cells.inner.y + cells.inner.radius) break;
    width = next;
    height = at.height;
  }
  return { x: cells.inner.x - width / 2, y: top, width, height };
}
function fewerColumns(cells, parts) {
  const word = Math.max(
    ...cells.nodes.map((n) => parts.measure(n.label ?? n.id, parts.font, 0, n.markdown).width)
  );
  const room = Math.floor(cells.v12.width * VENN_METRICS.cellFactor / word);
  const cols = Math.max(1, Math.min(cells.cols, room));
  if (cols === cells.cols) return cells;
  return { ...cells, cols, rows: Math.ceil(cells.nodes.length / cols) };
}
function boxed(cells, cols, width, parts) {
  const box = width / cols * VENN_METRICS.cellFactor;
  const texts = cells.nodes.map((n) => parts.measure(n.label ?? n.id, parts.font, box, n.markdown));
  return { texts, fits: texts.every((t) => t.width <= box) };
}
function chord(inner, top, height) {
  const r = inner.radius;
  const d0 = top - inner.y;
  const d1 = d0 + height;
  const far = d1 <= r ? Math.max(Math.abs(d0), d1) : Math.abs(d0);
  return 2 * Math.sqrt(Math.max(0, r * r - far * far));
}

// diagram-venn/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `venn-beta` (case-insensitive, then `\b`). */
  Venn: F,
  /** `title`, one `\s` (a line break too), then `[^#\n;]+`: the whole token, keyword included. */
  Title: F + 1,
  /** `set` (case-insensitive, then `\b`). */
  Set: F + 2,
  /** `union` (case-insensitive, then `\b`). */
  Union: F + 3,
  /** `text` (case-insensitive, then `\b`) that does not follow an {@link IndentText}. */
  Text: F + 4,
  /** `style` (case-insensitive, then `\b`). */
  Style: F + 5,
  /**
   * The blanks at a line start before `text` while indent mode is on (from a `set` or `union`
   * to the next line that starts with anything else, blank and comment lines aside). jison
   * returns `INDENT_TEXT` for them.
   */
  IndentText: F + 6,
  /** The `text` right after an {@link IndentText} (jison returns no token for it). */
  IndentTextKeyword: F + 7,
  /** `["…"]` (`[^"]*` inside, line breaks included); its text is the inside. */
  QuotedLabel: F + 8,
  /** `[…]` (`[^\]"]+` inside, line breaks included); its text is the inside, trimmed. */
  Label: F + 9,
  /** `[+-]?(\d+(\.\d+)?|\.\d+)`. */
  Numeric: F + 10,
  /** `#` and three to eight hex digits. */
  HexColor: F + 11,
  /** `rgba(` four numbers `)`, case-insensitive, `\s*` (line breaks too) around each. */
  RgbaColor: F + 12,
  /** `rgb(` three numbers `)`, case-insensitive, `\s*` (line breaks too) around each. */
  RgbColor: F + 13,
  /** `[A-Za-z_][A-Za-z0-9\-_]*`. */
  Identifier: F + 14,
  /** `"[^"]*"`, quotes kept, line breaks included. */
  String: F + 15,
  Comma: F + 16,
  Colon: F + 17,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 18
};
var JISON_NAMES = {
  [T.Venn]: "VENN",
  [T.Title]: "TITLE",
  [T.Set]: "SET",
  [T.Union]: "UNION",
  [T.Text]: "TEXT",
  [T.Style]: "STYLE",
  [T.IndentText]: "INDENT_TEXT",
  [T.QuotedLabel]: "BRACKET_LABEL",
  [T.Label]: "BRACKET_LABEL",
  [T.Numeric]: "NUMERIC",
  [T.HexColor]: "HEXCOLOR",
  [T.RgbaColor]: "RGBACOLOR",
  [T.RgbColor]: "RGBCOLOR",
  [T.Identifier]: "IDENTIFIER",
  [T.String]: "STRING",
  [T.Comma]: "COMMA",
  [T.Colon]: "COLON",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-venn/src/parser/lexer.ts
var S = { INITIAL: 0, BOL: 1 };
var S_NAMES = ["INITIAL", "bol"];
var isTitleStop = (c) => c === HASH || c === LF || c === SEMI;
var isRgbDigit = (c) => isDigit(c) || c === DOT;
function digits(text, from) {
  let e = from;
  while (isDigit(text.charCodeAt(e))) e++;
  return e;
}
function fraction(text, at) {
  return text.charCodeAt(at) === DOT && isDigit(text.charCodeAt(at + 1)) ? digits(text, at + 2) : at;
}
var OPTIONS = { charsPerToken: 4, crlf: "fold", dropSpace: true };
function lex(src, from, view, modeAt) {
  const lexer = new VennLexer(src, from, view, OPTIONS);
  const tokens = lexer.run(modeAt);
  const { mode } = lexer;
  const textOf = (kind, start, end) => {
    const text = cook(src, start, end, view);
    if (kind === T.QuotedLabel) return text.slice(2, -2);
    return kind === T.Label ? text.slice(1, -1).trim() : text;
  };
  return {
    tokens,
    textOf,
    text: (j) => textOf(tokens.kind[j] ?? 0, tokens.start[j] ?? 0, tokens.end[j] ?? 0),
    ...mode === void 0 ? {} : { mode }
  };
}
var VennLexer = class extends StateLexer {
  /** Indent mode: on from a `set` or `union` until a line starts with anything else. */
  indent = false;
  /**
   * Whether anything but blanks, comments and line breaks was scanned: only before that is bare
   * `venn` lexed as {@link T.Venn} (D946); after it, `venn` is an ordinary `Identifier`.
   */
  started = false;
  /** The next `"` at or after the last lookup (-2: not looked up; -1: none). */
  nextQuote = -2;
  /** The next `]` or `"` at or after the last lookup (-2: not looked up). */
  nextLabelStop = -2;
  /** The start condition at the offset `run` was given. */
  mode;
  /**
   * `text` with v12's other rewrites that change what a rule matches, each in place (the
   * length is kept): a `"` that v12's `cleanupText` turned into `'` reads `'`, and each
   * `#name;` entity reads `ﬂ`, the name and `¶`, so no rule takes its `#` or `;` (v12's placeholders).
   */
  prepare(text, { mask }) {
    return quotedEntities(text, mask, (q) => this.source(q));
  }
  run(modeAt) {
    this.trim();
    const probe = modeAt === void 0 ? void 0 : {
      lexed: (from, to, name) => {
        if (this.mode === void 0 && (from >= modeAt || to > modeAt)) this.mode = name;
      }
    };
    this.loop(probe, S_NAMES);
    if (modeAt !== void 0) this.mode ??= S_NAMES[this.state];
    this.emit(T.Eof, this.len, this.len);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The first `"` at or after `q`, or -1. `q` never decreases between calls. */
  quote(q) {
    let e = this.nextQuote;
    if (e === -2 || e !== -1 && e < q) this.nextQuote = e = this.text.indexOf('"', q);
    return e;
  }
  /** The first `]` or `"` at or after `q`, or the end. `q` never decreases between calls. */
  labelStop(q) {
    let e = this.nextLabelStop;
    if (e === -2 || e < q) {
      e = q;
      while (e < this.n) {
        const c = this.text.charCodeAt(e);
        if (c === RBRACKET || c === DQUOTE) break;
        e++;
      }
      this.nextLabelStop = e;
    }
    return e;
  }
  /** Whether the keyword `word` (lower case) is at `q`, followed by `\b`. */
  keyword(word, q) {
    return this.literal(word, q) && !isWord(this.text.charCodeAt(q + word.length));
  }
  // --- Rules --------------------------------------------------------------------------------
  step(c) {
    const { text, p } = this;
    const d = text.charCodeAt(p + 1);
    if (c === PERCENT && d === PERCENT && text.charCodeAt(p + 2) !== LBRACE || c !== RBRACE && d === PERCENT && text.charCodeAt(p + 2) === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(p + 1));
      return;
    }
    if (this.state === S.BOL && this.bol(c)) return;
    if (c === LF) {
      let e = p + 1;
      while (text.charCodeAt(e) === LF) e++;
      this.emit(Kind.Newline, p, e);
      this.state = S.BOL;
      return;
    }
    if (c === PERCENT && d === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(p + 2));
      return;
    }
    if (isBlank(c)) {
      this.p = this.blanks(p);
      return;
    }
    if (!this.word(c) && !this.punctuation(c)) this.emit(Kind.Error, p, codePointEnd(text, p));
    this.started = true;
  }
  /** The `<bol>` rules. False when none applies (a line break). */
  bol(c) {
    const { p } = this;
    if (isBlank(c)) {
      const b = this.blanks(p);
      if (this.indent && this.keyword("text", b)) {
        this.emit(T.IndentText, p, b);
        this.emit(T.IndentTextKeyword, b, b + 4);
        this.state = S.INITIAL;
        return true;
      }
      this.p = b;
      return true;
    }
    if (c === LF) return false;
    this.indent = false;
    this.state = S.INITIAL;
    return true;
  }
  /** The keyword and word rules, in jison's order. False when none matches. */
  word(c) {
    const { p } = this;
    if (this.keywords(c)) return true;
    if (c === LBRACKET) return this.label();
    const num = this.numeric(c);
    if (num > p) {
      this.emit(T.Numeric, p, num);
      return true;
    }
    if (c === HASH) return this.hex();
    if (lowerCode(c) === 114 && this.rgb()) return true;
    if (isLetter(c) || c === UNDERSCORE) {
      const { text } = this;
      let e = p + 1;
      for (let k = text.charCodeAt(e); isWord(k) || k === DASH; k = text.charCodeAt(++e)) ;
      this.emit(T.Identifier, p, e);
      return true;
    }
    return false;
  }
  /** `"title"\s[^#\n;]+`, then the keywords, each with `\b`. */
  keywords(c) {
    const { text, p } = this;
    const lc = lowerCode(c);
    if (lc === 116 && this.literal("title", p) && isSpace(text.charCodeAt(p + 5)) && p + 6 < this.n && !isTitleStop(text.charCodeAt(p + 6))) {
      let e = p + 7;
      while (e < this.n && !isTitleStop(text.charCodeAt(e))) e++;
      this.emit(T.Title, p, e);
      return true;
    }
    if (lc === 118 && this.vennHeader(p)) return true;
    if (lc === 115 && this.keyword("set", p)) {
      this.indent = true;
      return this.token(T.Set, 3);
    }
    if (lc === 117 && this.keyword("union", p)) {
      this.indent = true;
      return this.token(T.Union, 5);
    }
    if (lc === 116 && this.keyword("text", p)) return this.token(T.Text, 4);
    if (lc === 115 && this.keyword("style", p)) return this.token(T.Style, 5);
    return false;
  }
  /** `venn-beta`, or bare `venn` before the first non-trivia token (D946). */
  vennHeader(p) {
    if (this.keyword("venn-beta", p)) return this.token(T.Venn, 9);
    return !this.started && this.keyword("venn", p) && this.text.charCodeAt(p + 4) !== DASH && this.token(T.Venn, 4);
  }
  /** `\[\"[^\"]*\"\]`, then `\[[^\]\"]+\]`, at a `[`. */
  label() {
    const { text, p } = this;
    if (text.charCodeAt(p + 1) === DQUOTE) {
      const q = this.quote(p + 2);
      if (q === -1 || text.charCodeAt(q + 1) !== RBRACKET) return false;
      this.emit(T.QuotedLabel, p, q + 2);
      return true;
    }
    const e = this.labelStop(p + 1);
    if (e === p + 1 || text.charCodeAt(e) !== RBRACKET) return false;
    this.emit(T.Label, p, e + 1);
    return true;
  }
  /** `\#[0-9a-fA-F]{3,8}`, at a `#`. */
  hex() {
    const { text, p } = this;
    let e = p + 1;
    while (e < p + 9 && isHex(text.charCodeAt(e))) e++;
    if (e < p + 4) return false;
    this.emit(T.HexColor, p, e);
    return true;
  }
  /** `rgba(…)` with four numbers, then `rgb(…)` with three, at an `r`. */
  rgb() {
    const { p } = this;
    const four = this.literal("rgba(", p);
    if (!four && !this.literal("rgb(", p)) return false;
    const e = four ? this.numbers(p + 5, 4) : this.numbers(p + 4, 3);
    if (e < 0) return false;
    this.emit(four ? T.RgbaColor : T.RgbColor, p, e);
    return true;
  }
  /** `"[^"]*"`, `,` and `:`. False when none matches. */
  punctuation(c) {
    const { p } = this;
    if (c === DQUOTE) {
      const q = this.quote(p + 1);
      if (q === -1) return false;
      this.emit(T.String, p, q + 1);
      return true;
    }
    if (c === COMMA) return this.token(T.Comma, 1);
    if (c === COLON) return this.token(T.Colon, 1);
    return false;
  }
  /** Write a token of `length` characters at `p`. */
  token(kind, length) {
    this.emit(kind, this.p, this.p + length);
    return true;
  }
  /** The end of `[+-]?(\d+(\.\d+)?|\.\d+)` at `p`, or `p`. */
  numeric(c) {
    const { text, p } = this;
    const start = c === PLUS || c === DASH ? p + 1 : p;
    if (isDigit(text.charCodeAt(start))) return fraction(text, digits(text, start));
    const e = fraction(text, start);
    return e > start ? e : p;
  }
  /**
   * The end of `count` numbers `\s*[0-9.]+\s*` separated by `,` and closed by `)`, from
   * `from` (just past `rgb(` or `rgba(`), or -1.
   */
  numbers(from, count) {
    const { text } = this;
    let q = from;
    for (let k = 0; k < count; k++) {
      q = this.spaces(q);
      if (!isRgbDigit(text.charCodeAt(q))) return -1;
      while (isRgbDigit(text.charCodeAt(q))) q++;
      q = this.spaces(q);
      const sep = text.charCodeAt(q);
      if (sep !== (k === count - 1 ? RPAREN : COMMA)) return -1;
      q++;
    }
    return q;
  }
};

// diagram-venn/src/parser/warnings.ts
function warnVenn(d, input) {
  const at = (p) => [p.what, p.quote && input.quote(p.quote)].filter(Boolean).join(" ");
  duplicates(d, input, at);
  sizes(d, input, at);
  unknownTargets(d, input, at);
  if (input.subsets.length === 0 && !d.hasErrors) {
    d.warning(
      VENN_EMPTY,
      "The diagram has no sets, so only its title is drawn. Add a set with `set A`.",
      input.header
    );
  }
}
function duplicates(d, { subsets }, at) {
  const seen = /* @__PURE__ */ new Map();
  const firsts = [];
  const addedFirst = /* @__PURE__ */ new Set();
  const repeats = [];
  for (const p of subsets) {
    const key = idsKey(p.value.sets);
    const earlier = seen.get(key);
    if (earlier) {
      repeats.push(p);
      if (!addedFirst.has(key)) {
        addedFirst.add(key);
        firsts.push(earlier);
      }
    } else {
      seen.set(key, p);
    }
  }
  const first = repeats[0];
  if (!first) return;
  const verb = repeats.length === 1 ? "repeats an earlier one" : "repeat earlier ones";
  const related = [
    ...repeats.slice(1).map((p) => ({ message: `Also repeated: ${at(p)}.`, range: p.range })),
    ...firsts.map((p) => ({ message: `First declared here: ${at(p)}.`, range: p.range }))
  ];
  d.warning(
    VENN_DUPLICATE,
    `A set or overlap is declared more than once: ${formatList(repeats.map(at))} ${verb}. Each copy is drawn, and the last size counts; declare each once.`,
    first.range,
    related.length > 0 ? { related } : void 0
  );
}
function sizes(d, { subsets }, at) {
  const bad = subsets.filter((p) => invalidSize(p.value.size));
  const first = bad[0];
  if (!first) return;
  const huge = bad.some((p) => p.value.size > 0);
  const what = huge ? "A size below 0, or too large to lay out," : "A size below 0";
  const use = huge ? "Use a size of 0 or more, with at most 154 digits." : "Use a size of 0 or more.";
  const related = bad.slice(1).map((p) => ({
    message: `Also laid out as 0: ${at(p)}.`,
    range: p.range
  }));
  d.warning(
    VENN_INVALID_SIZE,
    `${what} is laid out as 0: ${formatList(bad.map(at))}. ${use}`,
    first.range,
    related.length > 0 ? { related } : void 0
  );
}
function unknownTargets(d, input, at) {
  const keys = /* @__PURE__ */ new Map();
  const key = (ids) => {
    let k = keys.get(ids);
    if (k === void 0) keys.set(ids, k = idsKey(ids));
    return k;
  };
  const declared = /* @__PURE__ */ new Set();
  for (const { value } of input.subsets) declared.add(key(value.sets));
  const pairs = pairwiseRule(input.subsets.map((p) => p.value));
  const drawn = (ids) => declared.has(key(ids)) || ids.length === 2 && pairs.covers(ids[0], ids[1]);
  const textIds = new Set(input.textNodes.map((t) => t.value.id));
  const named = input.textNodes.filter((t) => !drawn(t.value.sets));
  for (const s of input.styles) {
    const { targets } = s.value;
    const one = targets.length === 1 ? targets[0] : void 0;
    if (!drawn(targets) && !(one !== void 0 && textIds.has(one))) named.push(s);
  }
  named.sort((a, b) => a.range.start - b.range.start);
  if (input.perOccurrence) {
    for (const p of named) eachUnknown(d, p, at, (id) => declared.has(idsKey([id])));
    return;
  }
  const first = named[0];
  if (!first) return;
  const verb = named.length === 1 ? "names" : "name";
  const related = named.slice(1).map((p) => ({
    message: `Also not drawn: ${at(p)}.`,
    range: p.range
  }));
  d.warning(
    VENN_UNKNOWN_TARGET,
    `Not drawn: ${formatList(named.map(at))} ${verb} no declared set, overlap or text node. Declare it with \`set\` or \`union\`.`,
    first.range,
    related.length > 0 ? { related } : void 0
  );
}
function eachUnknown(d, p, at, isSet) {
  const ids = p.ids ?? [];
  const missing = ids.filter((n) => !isSet(n.name));
  for (const m of missing) {
    const id = idText(m.name);
    d.warning(
      VENN_UNKNOWN_TARGET,
      `Not drawn: no \`set ${id}\` declares \`${id}\`, which ${at(p)} names. Declare it with \`set ${id}\`.`,
      m.range
    );
  }
  const first = ids[0];
  const last = ids[ids.length - 1];
  if (missing.length > 0 || !first || !last) return;
  const overlap = `union ${ids.map((n) => idText(n.name)).join(",")}`;
  d.warning(
    VENN_UNKNOWN_TARGET,
    `Not drawn: no \`${overlap}\` declares the overlap ${at(p)} names. Declare it with \`${overlap}\`.`,
    { start: first.range.start, end: last.range.end }
  );
}

// diagram-venn/src/parser/parser.ts
var TRIVIA = kindSet(Kind.Comment, Kind.Directive, Kind.Space);
var STATEMENT_KINDS = [T.Title, T.Set, T.Union, T.Text, T.IndentText, T.Style];
var BOUNDARY = kindSet(...STATEMENT_KINDS, Kind.Newline, T.Eof, Kind.EOF);
var P_HEAD = [T.Venn, Kind.Newline];
var P_STATEMENT = [...STATEMENT_KINDS, Kind.Newline, T.Eof];
var P_STATEMENT_OR_HEAD = [T.Venn, ...P_STATEMENT];
var P_INDENT_TEXT = [T.IndentTextKeyword];
var P_ID = [T.Identifier, T.String];
var ID_KINDS = kindSet(...P_ID);
var P_COMMA = [T.Comma];
var P_LABEL = [T.QuotedLabel, T.Label];
var LABEL_KINDS = kindSet(...P_LABEL);
var P_COLON = [T.Colon];
var P_SIZE = [T.Numeric];
var P_TEXT_ID = [T.Numeric, T.Identifier, T.String];
var P_KEY = [T.Identifier];
var P_VALUE_WORD = [T.Identifier, T.Numeric, T.HexColor, T.RgbColor, T.RgbaColor];
var VALUE_KINDS = kindSet(...P_VALUE_WORD);
var P_VALUE = [T.String, ...P_VALUE_WORD];
var PROBE_FOLLOWS = kindSet(T.Comma, T.Colon, T.String, T.QuotedLabel, T.Label);
function valueMode(src, tokens, o) {
  for (let j = 0; j < tokens.length; j++) {
    const start = tokens.start[j] ?? 0;
    const end = tokens.end[j] ?? 0;
    if (start >= o) break;
    const kind = tokens.kind[j] ?? Kind.EOF;
    if (kind === Kind.Error) {
      const c = src.charCodeAt(start);
      if ((c === DQUOTE || c === LBRACKET) && !/[\n\r]/.test(src.slice(start, o)))
        return c === DQUOTE ? "string" : "label";
      continue;
    }
    if (end < o) continue;
    if (kind === T.String && o < end) return "string";
    if ((kind === T.QuotedLabel || kind === T.Label) && o < end) return "label";
    if (kind === T.Title && o > start + "title".length) return "title";
  }
  return void 0;
}
var HEADER = ["`venn` (or `venn-beta`)"];
var STATEMENT = ["`set`", "`union`", "`text`", "`style`", "`title`"];
var SET_ID = ['a set id such as `A` or `"A b"`'];
var SIZE = ["a size such as `10`"];
var TEXT_ID = ['the id of the text node, such as `t1`, `"t 1"` or `12`'];
var STYLE_TARGET = ["a set, overlap or text node id such as `A`"];
var STYLE_KEY = ["a style such as `fill: #f00`"];
var COLON2 = ["`:`"];
var STYLE_VALUE = ['a value such as `red`, `#f00`, `2px` or `"\u2026"`'];
var HEADER_HINT = "a venn diagram starts with `venn` (or `venn-beta`)";
var ONE_HEADER = "`venn` (or `venn-beta`) starts the diagram and comes only once";
var ONE_SET = "a `set` names one set; write an overlap as `union A,B`";
var LABEL_HINT = 'a label goes right after its id, as in `set A["Alpha"]`';
var NUMBER_LABEL = 'a text node whose id is a number takes no label; quote the id, as in `"12"`';
var SIZE_FORM = "a size is a number, as in `set A:10` or `set A:2.5`";
var SIZE_HINT = 'a size goes after the id or the label, as in `set A:10` or `set A["Alpha"]:10`';
var TEXT_HINT = "`text` names its sets first, as in `text A t1`; an indented `text t1` right under a `set` or `union` takes its sets";
var STYLE_HINT = "each style is `key: value`, and a `,` separates them, as in `fill: red, color: blue`";
var QUOTE_HINT = 'an id is letters, digits, `_` and `-`, starting with a letter or `_`; quote any other id, as in `set "\xC4 b"`';
var LAST_ASCII = 127;
function parseVenn(src, options = {}) {
  return new VennParser(src, options).parse();
}
var VennParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
    this.pre = pre;
    this.probe = probe;
    this.lexed = lex(src, pre.bodyStart, bodySourceView(src, pre), options.probe);
    this.t = significantTokens(this.lexed.tokens, TRIVIA);
    if (probe) {
      if (probe.mode !== "frontMatter") probe.trivia(this.lexed.tokens);
      const o = probe.offset;
      probe.lexed(o, o, valueMode(src, this.lexed.tokens, o) ?? this.lexed.mode ?? "INITIAL");
    }
  }
  pre;
  lexed;
  /** The significant tokens (pitfall 7). */
  t;
  i = 0;
  st = new ParseState();
  probe;
  children = [];
  /** Mentions per id base, for the `@n` suffixes. */
  mentions = /* @__PURE__ */ new Map();
  styleCount = 0;
  subsets = [];
  textNodes = [];
  styles = [];
  /** v12's `knownSets`: the ids of the `set` statements read so far. */
  knownSets = /* @__PURE__ */ new Set();
  /**
   * v12's `currentSets`: the sorted ids of the last `set` or `union`, for the indented `text`
   * lines after it; undefined after a `union` that failed v12's checks.
   */
  currentSets;
  /** The last in-text title (v12's `setDiagramTitle`: the last one wins). */
  title;
  headerSeen = false;
  /** The header is read or was reported missing. */
  headerReported = false;
  headerRange;
  /** The open `set` or `union` span, which holds the indented `text` lines after it. */
  block;
  /** Ids defined so far per symbol kind: the first occurrence defines (D418). */
  defined = { set: /* @__PURE__ */ new Set(), text: /* @__PURE__ */ new Set() };
  /** One-id style targets, resolved once every set and text id is known. */
  styleTargets = [];
  parse() {
    const { st, pre, src } = this;
    this.header();
    this.document();
    this.resolveStyleTargets();
    warnVenn(st.diagnostics, {
      subsets: this.subsets,
      textNodes: this.textNodes,
      styles: this.styles,
      header: this.headerRange ?? { start: pre.bodyStart, end: pre.bodyStart },
      quote: (r) => this.shown(r),
      perOccurrence: this.options.perOccurrence === true
    });
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const model = {
      subsets: this.subsets.map((p) => p.value),
      textNodes: this.textNodes.map((p) => p.value),
      styles: this.styles.map((p) => p.value),
      ...titleOf(this.title, pre.frontMatter?.title),
      warnings: parseWarnings(st)
    };
    return finishDocument(
      st,
      model,
      { start: pre.bodyStart, end: src.length, children: this.children },
      this.lexed.tokens,
      this.options,
      this.probe
    );
  }
  // ---- tokens -------------------------------------------------------------------------
  kind(i = this.i) {
    return this.t.kind[i] ?? Kind.EOF;
  }
  range(i = this.i) {
    const j = Math.min(i, this.t.length - 1);
    return { start: this.t.start[j] ?? 0, end: this.t.end[j] ?? 0 };
  }
  /** A token's text as v12's parser read it (`Lexed.textOf`). */
  raw(i = this.i) {
    if (i >= this.t.length) return "";
    return this.lexed.textOf(this.kind(i), this.t.start[i] ?? 0, this.t.end[i] ?? 0);
  }
  /**
   * Probe hook: the parser tests token `j` for `kinds` (a constant list), or would accept them
   * there. Records them when it is the probed token.
   */
  tested(kinds, j = this.i) {
    probeTested(this.probe, this.t, j, kinds, this.pre.bodyStart);
  }
  is(set, i = this.i) {
    return set[this.kind(i)] === 1;
  }
  /** Whether token `i` ends the text: the end, or v12's appended (zero-width) line break. */
  atEnd(i = this.i) {
    const k = this.kind(i);
    if (k === Kind.EOF || k === T.Eof) return true;
    const r = this.range(i);
    return k === Kind.Newline && r.start === r.end;
  }
  /** `base`, then `base@2`, `base@3`, … */
  id(base) {
    const n = (this.mentions.get(base) ?? 0) + 1;
    this.mentions.set(base, n);
    return n === 1 ? base : `${base}@${n}`;
  }
  /** An id token: its model value (v12's `normalizeText`) and range. */
  name(i = this.i) {
    return { name: normalizeText(this.raw(i)), range: this.range(i) };
  }
  /**
   * Whether the id at `name` was written as a markdown string (`"`…`"`, #1368): its quotes are
   * gone from the model, and without them an id in backticks would be drawn as written.
   */
  markdownId(name) {
    return isMarkdownString(this.src.slice(name.range.start, name.range.end));
  }
  /** The source text of `r` as a message shows it: its first line, at most 24 characters. */
  shown(r) {
    const text = this.src.slice(r.start, r.end).trim();
    const line = text.split(/\r\n?|\n/, 1)[0] ?? "";
    return line.length > 24 || line !== text ? `\`${line.slice(0, 24)}\u2026\`` : `\`${line}\``;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the current token. */
  found() {
    if (this.atEnd()) return "the end of the text";
    if (this.kind() === Kind.Newline) return "a line break";
    return this.shown(this.range());
  }
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint) {
    if (this.kind() === Kind.Error) {
      this.badCharacters();
      throw STOP;
    }
    this.st.diagnostics.unexpected(
      "UNEXPECTED",
      this.range(),
      [...names],
      this.found(),
      void 0,
      hint
    );
    throw STOP;
  }
  /**
   * Why the current token cannot start a statement, where a likely cause shows: `prev` is the
   * statement right before it on the same line.
   */
  explain(prev) {
    const k = this.kind();
    if (k === T.Venn) return ONE_HEADER;
    if (prev?.type === "Set" && (k === T.Comma || this.is(ID_KINDS))) return ONE_SET;
    if (this.is(LABEL_KINDS)) return prev?.type === "Text" ? NUMBER_LABEL : LABEL_HINT;
    if (k === T.Colon) return SIZE_HINT;
    return void 0;
  }
  /**
   * Report the run of characters no token rule matched from the current token (the lexer emits
   * one error token per code point): an unclosed string or label, or stray characters.
   */
  badCharacters() {
    const at = this.range();
    let end = at.end;
    for (let i = this.i + 1; this.kind(i) === Kind.Error && this.range(i).start === end; i++) {
      end = this.range(i).end;
    }
    const { src } = this;
    const text = src.slice(at.start, end);
    const d = this.st.diagnostics;
    const first = text.charAt(0);
    if (first === '"') {
      d.error(
        "UNCLOSED_STRING",
        'Unclosed string: the `"` has no closing `"`. Add `"` after the text.',
        at
      );
      return;
    }
    if (first === "[") {
      let k = at.start + 1;
      while (k < src.length && src[k] !== "]" && src[k] !== '"' && src[k] !== "\n") k++;
      if (k === at.start + 1 && src[k] === "]") {
        d.error(
          "UNEXPECTED_CHARACTER",
          "Empty label `[]`: write its text between the brackets, or leave the label out.",
          { start: at.start, end: k + 1 }
        );
      } else if (src[k] === '"') {
        d.error(
          "UNEXPECTED_CHARACTER",
          'A label with a `"` in it is quoted whole, as in `["a label"]`, and holds no other `"`.',
          at
        );
      } else {
        d.error(
          "UNCLOSED_LABEL",
          "Unclosed label: the `[` has no closing `]`. Add `]` after the label.",
          at
        );
      }
      return;
    }
    const shown = text.length > 24 ? `${text.slice(0, 24)}\u2026` : text;
    const why = explainCharacters(text);
    d.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why ? `; ${why}` : ""}.`, {
      start: at.start,
      end
    });
  }
  /**
   * Skip to the next statement after an error in the statement that started at token `from`
   * (R-PARSE-4): a statement keyword or a line break. A keyword after the statement's first
   * token is where the next one starts.
   */
  recover(from) {
    this.probe?.freeze();
    const at = this.i > from && this.is(BOUNDARY) ? this.i : this.i + 1;
    this.i = skipTo(this.t, Math.min(at, this.t.length), BOUNDARY);
  }
  /** Run one statement rule; on failure, recover. Returns what the rule made. */
  statement(rule) {
    const from = this.i;
    try {
      return rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(from);
      return void 0;
    }
  }
  // ---- rules --------------------------------------------------------------------------
  /** `NEWLINE* VENN`. Without it the rest is still read, and a later `venn-beta` is taken as it. */
  header() {
    for (; ; ) {
      this.tested(P_HEAD);
      if (this.kind() !== Kind.Newline || this.atEnd()) break;
      this.i++;
    }
    if (this.kind() === T.Venn) this.takeHeader();
    else this.statement(() => this.fail(HEADER, HEADER_HINT));
    this.headerReported = true;
  }
  takeHeader() {
    const range = this.range(this.i++);
    this.headerSeen = true;
    this.headerRange = range;
    this.st.statement("header", range);
  }
  /** `( NEWLINE | statement )* EOF` */
  document() {
    let prev;
    for (; ; ) {
      this.tested(this.headerSeen ? P_STATEMENT : P_STATEMENT_OR_HEAD);
      if (this.atEnd()) return;
      const k = this.kind();
      if (k === Kind.Newline) {
        prev = void 0;
        this.i++;
        continue;
      }
      if (k === T.Venn && !this.headerSeen) {
        this.takeHeader();
        continue;
      }
      if (k !== T.IndentText) this.block = void 0;
      const before = prev;
      prev = this.statement(() => {
        if (k === T.Title) return this.titleStatement();
        if (k === T.Set) return this.setStatement();
        if (k === T.Union) return this.unionStatement();
        if (k === T.Text) return this.textStatement();
        if (k === T.IndentText) return this.indentedText();
        if (k === T.Style) return this.styleStatement();
        if (this.headerSeen || this.headerReported) this.fail(STATEMENT, this.explain(before));
        return this.fail(HEADER, HEADER_HINT);
      });
    }
  }
  /** `id = IDENTIFIER | STRING` */
  ident(names, hint) {
    this.tested(P_ID);
    if (!this.is(ID_KINDS)) this.fail(names, hint);
    return this.name(this.i++);
  }
  /** `ids = id ( "," id )*` */
  ids(names, hint) {
    const out = [this.ident(names, hint)];
    for (; ; ) {
      this.tested(P_COMMA);
      if (this.kind() !== T.Comma) break;
      this.i++;
      out.push(this.ident(names, hint));
    }
    return out;
  }
  /** `[ label ]`: the label as v12's DB kept it (an empty one is none), and where it ends. */
  label(end) {
    this.tested(P_LABEL);
    if (!this.is(LABEL_KINDS)) return { end };
    const raw = this.raw();
    const range = this.range(this.i++);
    const quoted2 = this.src.slice(range.start + 1, range.end - 1);
    const mark = isMarkdownString(quoted2) ? { markdown: true } : {};
    return raw ? { label: normalizeText(raw), ...mark, end: range.end } : { end: range.end };
  }
  /** `[ label ] [ ":" NUMERIC ]` after the ids ending at `end`; the size as v12's `parseFloat`. */
  tail(end) {
    const tail = this.label(end);
    this.tested(P_COLON);
    if (this.kind() !== T.Colon) return tail;
    this.i++;
    this.tested(P_SIZE);
    if (this.kind() !== T.Numeric) this.fail(SIZE, SIZE_FORM);
    tail.size = Number.parseFloat(this.raw());
    tail.end = this.range(this.i++).end;
    return tail;
  }
  /** `TITLE`: v12 keeps the text after `title` and one blank (`substr(6)`). */
  titleStatement() {
    const range = this.range();
    const text = this.raw(this.i++).slice(6);
    this.title = text;
    const node = { id: this.id("title"), type: "Title", range, text };
    this.children.push(node);
    this.st.statement("title", range);
    return node;
  }
  /** `SET id [ label ] [ ":" NUMERIC ]` */
  setStatement() {
    const start = this.range(this.i++).start;
    const name = this.ident(SET_ID);
    const tail = this.tail(name.range.end);
    const range = { start, end: tail.end };
    const node = {
      id: this.id(`set:${esc(name.name)}`),
      type: "Set",
      range,
      name,
      ...optional(tail)
    };
    this.children.push(node);
    this.symbol("set", name);
    this.knownSets.add(name.name);
    this.block = this.st.statement("set", { ...range });
    const drawn = tail.label === void 0 ? this.markdownId(name) : tail.markdown === true;
    this.addSubset({ ast: node.id, sets: [name.name], written: 1, tail, range, drawn });
    return node;
  }
  /** `UNION ids [ label ] [ ":" NUMERIC ]`, then v12's two checks. */
  unionStatement() {
    const start = this.range(this.i++).start;
    const members = this.ids(SET_ID);
    const tail = this.tail(members[members.length - 1]?.range.end ?? start);
    const range = { start, end: tail.end };
    const sets = members.map((m) => m.name).sort();
    const node = {
      id: this.id(`union:${sets.map(esc).join("+")}`),
      type: "Union",
      range,
      members,
      ...optional(tail)
    };
    this.children.push(node);
    for (const m of members) this.symbol("set", m, "ref");
    this.block = this.st.statement("union", { ...range });
    this.currentSets = void 0;
    const d = this.st.diagnostics;
    if (members.length < 2) {
      d.error(
        VENN_UNION_ONE_SET,
        "union requires multiple identifiers: a `union` is the overlap of two or more sets, as in `union A,B`.",
        range
      );
      return node;
    }
    const unknown = members.filter((m) => !this.knownSets.has(m.name));
    const first = unknown[0];
    if (first) {
      const names = unknown.map((m) => m.name).join(", ");
      d.error(
        VENN_UNKNOWN_SET,
        `unknown set identifier: ${names}. A \`union\` names sets declared before it, as in \`set ${idText(first.name)}\`.`,
        first.range
      );
      return node;
    }
    const drawn = tail.markdown === true;
    this.addSubset({ ast: node.id, sets, written: members.length, tail, range, drawn });
    return node;
  }
  /** `TEXT ids ( NUMERIC | id [ label ] )` */
  textStatement() {
    const start = this.range(this.i++).start;
    const members = this.ids(SET_ID, TEXT_HINT);
    for (const m of members) this.symbol("set", m, "ref");
    const sets = members.map((m) => m.name).sort();
    return this.textTail(start, sets, members, false);
  }
  /** `INDENT_TEXT "text" ( NUMERIC | id [ label ] )`: the sets of the last `set` or `union`. */
  indentedText() {
    this.i++;
    const start = this.range().start;
    this.tested(P_INDENT_TEXT);
    if (this.kind() === T.IndentTextKeyword) this.i++;
    return this.textTail(start, this.currentSets, [], true);
  }
  textTail(start, sets, members, indented) {
    this.tested(P_TEXT_ID);
    const number = this.kind() === T.Numeric;
    if (!number && !this.is(ID_KINDS)) this.fail(TEXT_ID, indented ? void 0 : TEXT_HINT);
    const name = this.name(this.i++);
    const { label: label2, end, markdown } = number ? { end: name.range.end } : this.label(name.range.end);
    const drawn = label2 === void 0 ? !number && this.markdownId(name) : markdown === true;
    const range = { start, end };
    const node = {
      id: this.id(`text:${esc(name.name)}`),
      type: "Text",
      range,
      indented,
      members,
      name,
      ...label2 !== void 0 ? { label: label2 } : {}
    };
    this.children.push(node);
    this.symbol("text", name);
    if (indented && this.block) {
      (this.block.children ??= []).push({ kind: "text", range });
      this.block.range.end = end;
    } else this.st.statement("text", range);
    if (sets === void 0) return node;
    const value = {
      ast: node.id,
      sets,
      id: name.name,
      ...label2 !== void 0 ? { label: label2 } : {},
      ...drawn ? { markdown: true } : {}
    };
    this.textNodes.push({ value, range, what: "the text node", quote: name.range, ids: members });
    this.counted(range);
    return node;
  }
  /** `STYLE ids field ( "," field )*` */
  styleStatement() {
    const start = this.range(this.i++).start;
    const targets = this.ids(STYLE_TARGET);
    const fields = [this.field()];
    for (; ; ) {
      this.tested(P_COMMA);
      if (this.kind() !== T.Comma) break;
      this.i++;
      fields.push(this.field());
    }
    const end = fields[fields.length - 1]?.valueRange.end ?? start;
    const range = { start, end };
    const node = {
      id: `style:${++this.styleCount}`,
      type: "Style",
      range,
      targets,
      fields
    };
    this.children.push(node);
    this.st.statement("style", range);
    const one = targets.length === 1 ? targets[0] : void 0;
    if (one) this.styleTargets.push(one);
    else for (const t of targets) this.symbol("set", t, "ref");
    const properties = {};
    for (const f of fields) properties[f.key] = f.value;
    const value = {
      ast: node.id,
      targets: targets.map((t) => t.name).sort(),
      properties
    };
    this.styles.push({ value, range, what: "the style", ids: targets });
    return node;
  }
  /** `field = IDENTIFIER ":" ( STRING | value+ )`; values joined with a blank, as in v12. */
  field() {
    this.tested(P_KEY);
    if (this.kind() !== T.Identifier) this.fail(STYLE_KEY, STYLE_HINT);
    const keyRange = this.range();
    const key = this.raw(this.i++);
    this.tested(P_COLON);
    if (this.kind() !== T.Colon) this.fail(COLON2, STYLE_HINT);
    this.i++;
    this.tested(P_VALUE);
    if (this.kind() === T.String) {
      const valueRange = this.range();
      return { key, keyRange, value: normalizeText(this.raw(this.i++)), valueRange };
    }
    if (!this.is(VALUE_KINDS)) this.fail(STYLE_VALUE);
    const start = this.range().start;
    const parts = [];
    let end = start;
    while (this.is(VALUE_KINDS)) {
      parts.push(this.raw());
      end = this.range(this.i++).end;
      this.tested(P_VALUE_WORD);
    }
    return { key, keyRange, value: normalizeText(parts.join(" ")), valueRange: { start, end } };
  }
  // ---- model and symbols --------------------------------------------------------------
  /** v12's `addSubsetData`: sorted ids, the size or `10 / n²`, the last sets for `text`. */
  addSubset({ ast, sets, written, tail, range, drawn }) {
    this.currentSets = sets;
    const value = {
      ast,
      sets,
      size: tail.size ?? 10 / Math.pow(written, 2),
      ...tail.size === void 0 && { defaultSize: true },
      ...tail.label !== void 0 ? { label: tail.label } : {},
      ...drawn ? { markdown: true } : {}
    };
    this.subsets.push({ value, range, quote: range });
    this.counted(range);
  }
  /** The integrator's cap on what the chart draws (R-SEC-5, #721): one more, at `range`. */
  counted(range) {
    const count = this.subsets.length + this.textNodes.length;
    const { maxNodes } = this.options;
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      count,
      maxNodes,
      "sets, unions and text nodes",
      range
    );
  }
  /** A `set` or `text` id occurrence; without a role, the first of a name defines it (D418). */
  symbol(kind, n, role) {
    const seen = this.defined[kind];
    const r = role ?? (seen.has(n.name) ? "ref" : "def");
    if (r === "def") seen.add(n.name);
    this.st.symbol(n.name, kind, n.range, r);
  }
  /** A one-id style target: a set when one has the id, else a text node when one has it. */
  resolveStyleTargets() {
    for (const t of this.styleTargets) {
      const text = !this.defined.set.has(t.name) && this.defined.text.has(t.name);
      this.st.symbol(t.name, text ? "text" : "set", t.range, "ref");
    }
  }
};
function titleOf(written, front) {
  const inText = written === void 0 ? "" : titleText(written);
  if (inText)
    return isMarkdownString(written.trim()) ? { title: inText, titleMarkdown: true } : { title: inText };
  return front ? { title: front } : {};
}
function optional(tail) {
  return {
    ...tail.label !== void 0 ? { label: tail.label } : {},
    ...tail.size !== void 0 ? { size: tail.size } : {}
  };
}
function explainCharacters(text) {
  if (text === ";") return "`;` is not venn syntax: a statement ends at the line end";
  if (text.charCodeAt(0) > LAST_ASCII) return QUOTE_HINT;
  if (text.startsWith(".")) return "a number has digits after its `.`, as in `1.5`";
  if (text.startsWith("{") || text.startsWith("(")) {
    return "a venn statement takes no brackets but a `[label]`";
  }
  return void 0;
}

// diagram-venn/src/parser/detect.ts
var WORD_OR_DASH = /[\w-]/;
function detectVenn(src, pre = preprocess(src)) {
  const start = diagramStart(src, pre);
  if (src.startsWith("venn-beta", start)) return true;
  return src.startsWith("venn", start) && !WORD_OR_DASH.test(src.charAt(start + 4));
}

// diagram-venn/src/render/colour.ts
var shiftLightness = (c, dl) => hslToRgb(shiftHsl(rgbToHsl(c), 0, dl), c[3]);
var isDark = (c) => luminance(c) < 0.5;

// diagram-venn/src/render/paint.ts
var VENN_PAINT = {
  /** A circle's `fill-opacity` when no style gives one. */
  circleFillOpacity: 0.1,
  circleStrokeOpacity: 0.95,
  /** A styled overlap's `fill-opacity`. */
  overlapFillOpacity: 1,
  /** The lightness a set label moves from its circle's colour. */
  labelShift: 30,
  /** v12's background when the theme has none it can read (`isDark(background || '#f4f4f4')`). */
  background: "#f4f4f4",
  debugCircle: "purple",
  debugCell: "teal",
  /** `useDebugLayout`'s dashes, in px at 1600 (× scale). */
  debugCircleDash: [6, 4],
  debugCellDash: [4, 3]
};
var READ = ["fill", "fill-opacity", "stroke", "color"];
var UNSTYLED = {};
function vennPaints(ctx) {
  const { theme: theme2 } = ctx;
  const checked = /* @__PURE__ */ new Map();
  const styled = (style) => {
    const props = style ?? UNSTYLED;
    let out = checked.get(props);
    if (out) return out;
    const decls = READ.flatMap((k) => props[k] === void 0 ? [] : [`${k}:${props[k]}`]);
    const { shape, text } = checkStyle(decls, ctx.warn);
    out = {
      ...shape.fill !== void 0 ? { fill: shape.fill } : {},
      ...shape["fill-opacity"] !== void 0 ? { fillOpacity: shape["fill-opacity"] } : {},
      ...shape.stroke !== void 0 ? { stroke: shape.stroke } : {},
      ...text.fill !== void 0 ? { color: text.fill } : {}
    };
    checked.set(props, out);
    return out;
  };
  const authored = authoredColours(ctx.config);
  const isAuthored = (name) => authored.has(name);
  const palette = theme2.palette("borderColorArray");
  const slotColour = (k) => {
    const name = slotVar(k);
    if (palette.length > 0 && !isAuthored(name)) {
      const c = palette[k % palette.length];
      return { paint: c, rgba: parseColor(c) };
    }
    if (theme2.value(name) === "currentColor") return void 0;
    return { paint: theme2.color(name), rgba: theme2.rgba(name) };
  };
  const written = [];
  for (let k = 0; k < VENN_SLOTS; k++) {
    const c = slotColour(k);
    if (c) written.push(c);
  }
  const setColour = (index) => written.length > 0 ? written[index % written.length] : { paint: theme2.color("primaryColor"), rgba: theme2.rgba("primaryColor") };
  const background = theme2.rgba("background") ?? parseColor(VENN_PAINT.background);
  const shift = isDark(background) ? VENN_PAINT.labelShift : -VENN_PAINT.labelShift;
  let ink;
  const setText = () => ink ??= theme2.color("vennSetTextColor");
  const labelOn = (rgba) => {
    const c = rgba && checkColor(formatColor(shiftLightness(rgba, shift)));
    return c ?? setText();
  };
  return {
    circle(style, index) {
      const st = styled(style);
      const base = st.fill ? { paint: st.fill, rgba: parseColor(st.fill) } : setColour(index);
      return {
        fill: base.paint,
        fillOpacity: st.fillOpacity ?? VENN_PAINT.circleFillOpacity,
        stroke: st.stroke ?? base.paint,
        label: st.color ?? labelOn(base.rgba)
      };
    },
    overlap(style) {
      const st = styled(style);
      return { ...st.fill ? { fill: st.fill } : {}, label: st.color ?? setText() };
    },
    textNode: (style) => styled(style).color ?? setText(),
    title: () => theme2.color("vennTitleTextColor")
  };
}

// diagram-venn/src/render/render.ts
var outlined = (a) => a.path !== void 0;
function renderVenn(model, layout, ctx, w) {
  const paints = vennPaints(ctx);
  const areas = layout.areas.filter(outlined).map(
    (area) => area.kind === "set" ? { area, circle: paints.circle(area.style, area.index) } : { area, overlap: paints.overlap(area.style) }
  );
  const textNodes = layout.textAreas.map((t) => t.nodes.map((n) => paints.textNode(n.style)));
  const titleInk = layout.title && paints.title();
  const scene = { w, layout, areas, textNodes };
  openRoot(model, scene, ctx);
  if (layout.title && titleInk)
    label(w, layout.title, {
      class: "venn-title",
      "data-id": "title",
      "font-size": layout.fonts.title.size,
      fill: titleInk
    });
  w.open("g", { transform: translate(layout.offset.x, layout.offset.y) });
  for (const d of areas) drawArea(scene, d);
  if (model.textNodes.length > 0) drawTextNodes(scene);
  w.close();
  w.close();
}
function pathData(w, p) {
  const b = w.path().moveTo(p.start.x, p.start.y);
  for (const a of p.arcs) b.arcTo(a.radius, a.radius, 0, a.large, a.sweep, a.to.x, a.to.y);
  return b.done();
}
function drawArea({ w, layout }, d) {
  const { area } = d;
  const id = area.sets.join("_");
  w.open("g", {
    class: area.kind === "set" ? `venn-area venn-circle venn-set-${area.slot}` : "venn-area venn-intersection",
    "data-venn-sets": id,
    "data-id": id,
    "data-ast": area.ast
  });
  const dPath = pathData(w, area.path);
  let ink;
  if ("circle" in d) {
    const c = d.circle;
    w.outline("node", "path", {
      d: dPath,
      fill: c.fill,
      "fill-opacity": c.fillOpacity,
      stroke: c.stroke,
      "stroke-width": d.area.circle.strokeWidth,
      "stroke-opacity": VENN_PAINT.circleStrokeOpacity
    });
    ink = c.label;
  } else {
    const o = d.overlap;
    if (o.fill)
      w.outline("node", "path", {
        d: dPath,
        fill: o.fill,
        "fill-opacity": VENN_PAINT.overlapFillOpacity
      });
    else w.leaf("path", { d: dPath, fill: "transparent", "fill-opacity": 0 });
    ink = o.label;
  }
  if (area.label)
    label(w, area.label, {
      class: "label",
      "data-id": id,
      "font-size": layout.fonts.label.size,
      fill: ink
    });
  w.close();
}
function drawTextNodes({ w, layout, textNodes }) {
  const debug = layout.debug;
  const dash = (d) => d.map((n) => n * layout.scale).join(" ");
  w.open("g", { class: "venn-text-nodes" });
  layout.textAreas.forEach((t, k) => {
    w.open("g", { class: "venn-text-area", "font-size": layout.fonts.text.size });
    if (debug)
      w.leaf("circle", {
        class: "venn-text-debug-circle",
        cx: t.inner.x,
        cy: t.inner.y,
        r: t.inner.radius,
        fill: "none",
        stroke: fixedPaint(VENN_PAINT.debugCircle),
        "stroke-width": debug.circleStroke,
        "stroke-dasharray": dash(VENN_PAINT.debugCircleDash)
      });
    t.nodes.forEach((n, i) => {
      if (debug)
        w.leaf("rect", {
          class: "venn-text-debug-cell",
          x: n.cell.x,
          y: n.cell.y,
          width: n.cell.width,
          height: n.cell.height,
          fill: "none",
          stroke: fixedPaint(VENN_PAINT.debugCell),
          "stroke-width": debug.cellStroke,
          "stroke-dasharray": dash(VENN_PAINT.debugCellDash)
        });
      label(w, n.label, {
        class: "venn-text-node",
        "data-id": n.id,
        "data-ast": n.ast,
        fill: textNodes[k][i]
      });
    });
    w.close();
  });
  w.close();
}
function label(w, p, attrs) {
  w.label(p.text, p.x + p.width / 2, p.y + p.height / 2, attrs);
}
function openRoot(model, { w, layout }, ctx) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "venn",
    viewBox: layout.bounds,
    maxWidth: config.venn?.useMaxWidth !== false,
    title: model.title,
    attrs: { "font-family": font }
  });
}

// diagram-venn/src/theme/generated/variables.ts
function table(text) {
  const rows = text.split(" ");
  const out = {};
  for (let i = 0; i < rows.length; i += 4) {
    const alias = rows[i + 1];
    const kind = rows[i + 2];
    const nested = rows[i + 3];
    out[rows[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("venn1 vn1 color - venn2 vn2 color - venn3 vn3 color - venn4 vn4 color - venn5 vn5 color - venn6 vn6 color - venn7 vn7 color - venn8 vn8 color - vennTitleTextColor vnt color - vennSetTextColor vns color -");

// diagram-venn/src/theme/table.ts
function perSlot(f) {
  const out = {};
  for (let i = 0; i < VENN_SLOTS; i++) out[slotVar(i)] = f(i);
  return out;
}
var DEFAULT_SLOTS = [
  "darkenHsl(canvasItemBkg, 30%)",
  "darkenHsl(badgeBkg, 30%)",
  "darkenHsl(canvasItemBkg3, 40%)",
  "literal(darkenHsl(adjustHue(canvasItemBkg, 60), 30%))",
  "literal(darkenHsl(adjustHue(canvasItemBkg, -60), 30%))",
  "literal(darkenHsl(adjustHue(badgeBkg, 60), 30%))",
  "literal(darkenHsl(adjustHue(canvasItemBkg, 120), 30%))",
  "literal(darkenHsl(adjustHue(badgeBkg, 120), 30%))"
];
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      vennTitleTextColor: "ifSet(titleColor, inline(titleColor, ifSet(tertiaryTextColor, inline(tertiaryTextColor, invert(tertiaryColor)))))",
      vennSetTextColor: "textColor"
    }
  },
  families: {
    classic: {
      rules: perSlot((i) => DEFAULT_SLOTS[i]),
      dark: { rules: perSlot((i) => `literal(lightenHsl(cScale${i}, 30%))`) }
    }
  }
};

// diagram-venn/src/plugin.ts
var venn = {
  id: "venn",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: vennPluginDefaults(vennConfigDefaults),
  detector: (text) => detectVenn(text),
  parse: (text, ctx) => parseVenn(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: vennLabels,
  layout: (model, ctx) => layoutVenn(model, ctx),
  render: (model, layout, ctx, w) => renderVenn(model, layout, ctx, w),
  theme
};
export {
  venn as default,
  venn
};
