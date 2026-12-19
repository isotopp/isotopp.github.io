import {
  checkGraph,
  checkGroupTitle,
  checkLabelSizes
} from "./chunk-FSWPPXQJ.mjs";
import {
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// core/src/layout/swimlane/lanes.ts
function buildLaneModel(nodes) {
  const byId = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    byId.set(node.id, node);
  }
  const lanes = /* @__PURE__ */ new Set();
  for (const node of nodes) {
    if (node.isGroup && !node.parentId) {
      lanes.add(node.id);
    }
  }
  const walk = (id, stopAt) => {
    const seen = /* @__PURE__ */ new Set([id]);
    let current = byId.get(id)?.parentId;
    while (current && !seen.has(current)) {
      if (stopAt.has(current)) {
        return current;
      }
      seen.add(current);
      current = byId.get(current)?.parentId;
    }
    return null;
  };
  const laneCache = /* @__PURE__ */ new Map();
  const laneIdOf = (id) => {
    const cached = laneCache.get(id);
    if (cached !== void 0) {
      return cached;
    }
    const lane = walk(id, lanes);
    laneCache.set(id, lane);
    return lane;
  };
  return {
    isLane: (id) => lanes.has(id),
    laneIdOf
  };
}

// core/src/layout/swimlane/helpers.ts
var DEFAULT_SWIMLANE_ID = "__swimlane_default__";
var TOP_LANE_TITLE_BAND_HEIGHT = 21;
var MIN_TOP_LANE_HORIZONTAL_PADDING = 20;
var MIN_HEADER_MARGIN = 36;
function topLaneTitleBandHeight(lane) {
  return Math.max(TOP_LANE_TITLE_BAND_HEIGHT, lane.titleSize?.height ?? 0);
}
function topLaneHorizontalPadding(lane) {
  return Math.max(lane.padding ?? MIN_TOP_LANE_HORIZONTAL_PADDING, MIN_TOP_LANE_HORIZONTAL_PADDING);
}
var DEFAULT_GROUP_PADDING = 20;
function nestedSideInset(group) {
  const box = group.paddingBox;
  return box ? Math.max(box.left, box.right) : (group.padding ?? DEFAULT_GROUP_PADDING) / 2;
}
function insetToLane(group, byId, isLane, insetOf) {
  const seen = /* @__PURE__ */ new Set();
  let inset = 0;
  for (let current = group; current; ) {
    if (isLane(current.id)) {
      return inset;
    }
    if (seen.has(current.id)) {
      return void 0;
    }
    seen.add(current.id);
    inset += insetOf(current);
    current = current.parentId === void 0 ? void 0 : byId.get(current.parentId);
  }
  return void 0;
}
function deepestNestedInset(nodes, isLane, insetOf) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const insets = nodes.filter((node) => node.isGroup && !isLane(node.id)).map((group) => insetToLane(group, byId, isLane, insetOf) ?? 0);
  return Math.max(0, ...insets);
}
function topLaneGap(nodes, nodeSpacing) {
  const model = buildLaneModel([...nodes]);
  const paddings = nodes.filter((node) => node.isGroup && model.isLane(node.id)).map(topLaneHorizontalPadding);
  const reach = Math.max(0, ...paddings) + deepestNestedInset(nodes, model.isLane, nestedSideInset);
  return Math.max(2 * nodeSpacing, 2 * reach);
}
function sideLaneGap(nodes, nodeSpacing) {
  const { isLane } = buildLaneModel([...nodes]);
  const up = deepestNestedInset(nodes, isLane, nestedTitleBand);
  const down = deepestNestedInset(nodes, isLane, (g) => g.paddingBox?.bottom ?? 0);
  return Math.max(2 * nodeSpacing, up + down);
}
function assignTopLaneTitleRect(lane) {
  const { x, y, width, height } = lane;
  const contentTop = lane.swimlaneContentTop;
  if (typeof x !== "number" || typeof y !== "number" || typeof width !== "number" || typeof height !== "number" || typeof contentTop !== "number" || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width) || !Number.isFinite(height) || !Number.isFinite(contentTop) || width <= 0 || height <= 0) {
    delete lane.groupTitleRect;
    return;
  }
  const top = y - height / 2;
  const headerBottom = Math.min(contentTop, y + height / 2);
  const titleHeight = Math.min(topLaneTitleBandHeight(lane), Math.max(0, headerBottom - top));
  const bottom = top + titleHeight;
  if (bottom <= top) {
    delete lane.groupTitleRect;
    return;
  }
  lane.groupTitleRect = {
    left: x - width / 2,
    right: x + width / 2,
    top,
    bottom
  };
}
function prepareLayoutForSwimlanes(layout) {
  const direction = layout.direction;
  const nodes = layout.nodes;
  const laneModel = buildLaneModel(nodes);
  for (const node of nodes) {
    if (!laneModel.isLane(node.id)) {
      continue;
    }
    node.shape = "swimlane";
    node.direction = direction;
  }
  const looseNodes = nodes.filter((node) => !node.isGroup && !node.parentId);
  if (looseNodes.length === 0) {
    return;
  }
  let defaultLane = nodes.find((node) => node.id === DEFAULT_SWIMLANE_ID);
  if (!defaultLane) {
    defaultLane = {
      id: DEFAULT_SWIMLANE_ID,
      isGroup: true,
      shape: "swimlane",
      padding: 20,
      direction
    };
    nodes.push(defaultLane);
  } else if (defaultLane.isGroup) {
    defaultLane.shape = "swimlane";
    defaultLane.direction = direction;
  }
  for (const node of looseNodes) {
    node.parentId = DEFAULT_SWIMLANE_ID;
  }
}
function toGraphView(layout) {
  const allNodes = layout.nodes.filter((n) => !n.isEdgeLabel);
  const nodeById = /* @__PURE__ */ new Map();
  for (const n of allNodes) {
    nodeById.set(n.id, n);
  }
  const edges = [];
  for (const e of layout.edges) {
    const src = e.start;
    const dst = e.end;
    if (!src || !dst || e.isLayoutOnly) {
      continue;
    }
    if (src === dst) {
      continue;
    }
    edges.push({ id: e.id, src, dst, ref: e });
  }
  const groupNodes = allNodes.filter((n) => n.isGroup);
  const nonGroupNodes = allNodes.filter((n) => !n.isGroup);
  const nodesInGroupOrder = [...groupNodes].reverse();
  const nodes = [...nodesInGroupOrder, ...nonGroupNodes].map((n) => n.id);
  return { nodes, edges, layout, nodeById };
}
function groupsDeepestFirst(allNodes) {
  const byId = new Map(allNodes.map((n) => [n.id, n]));
  const depthOf = (node) => {
    let depth = 0;
    let parentId = node.parentId;
    const seen = /* @__PURE__ */ new Set([node.id]);
    while (parentId !== void 0 && !seen.has(parentId)) {
      seen.add(parentId);
      depth++;
      parentId = byId.get(parentId)?.parentId;
    }
    return depth;
  };
  return allNodes.filter((n) => n.isGroup).map((n) => ({ node: n, depth: depthOf(n) })).sort((a, b) => b.depth - a.depth).map((entry) => entry.node);
}
var NESTED_TITLE_GAP = 8;
function nestedTitleRoom(group) {
  return group.titleSize?.height ? group.titleSize.height + NESTED_TITLE_GAP : 0;
}
function nestedTitleBand(group) {
  return (group.paddingBox?.top ?? 0) + nestedTitleRoom(group);
}
function applyNestedGroupBounds(group, b, titleSide = "top") {
  const box = group.paddingBox;
  const pad = group.padding ?? 20;
  const room = nestedTitleRoom(group);
  const left = b.minX - (box ? box.left : pad / 2);
  const right = b.maxX + (box ? box.right : pad / 2);
  const top = b.minY - (box ? box.top : pad / 2) - (titleSide === "top" ? room : 0);
  const bottom = b.maxY + (box ? box.bottom : pad / 2) + (titleSide === "bottom" ? room : 0);
  group.x = (left + right) / 2;
  group.y = (top + bottom) / 2;
  group.width = Math.max(0, right - left);
  group.height = Math.max(0, bottom - top);
}
function placeNodes(layout, ordered, coords, layerGap, nodeGap) {
  let layerIndex = 0;
  for (const layer of ordered.layers) {
    let orderIndex = 0;
    for (const id of layer) {
      const node = layout.nodeById.get(id);
      if (!node) {
        orderIndex++;
        continue;
      }
      node.layer = layerIndex;
      node.order = orderIndex;
      node.x = coords.x[id] ?? orderIndex * nodeGap;
      node.y = coords.y[id] ?? layerIndex * layerGap;
      orderIndex++;
    }
    layerIndex++;
  }
}
function childBounds(children, coords) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const child of children) {
    const cx = child.x ?? coords.x[child.id];
    const cy = child.y ?? coords.y[child.id];
    const cw = child.width ?? 0;
    const ch = child.height ?? 0;
    if (cx !== void 0 && cy !== void 0) {
      if (!child.isEdgeLabel) {
        minX = Math.min(minX, cx - cw / 2);
        maxX = Math.max(maxX, cx + cw / 2);
      }
      minY = Math.min(minY, cy - ch / 2);
      maxY = Math.max(maxY, cy + ch / 2);
    }
  }
  return minX === Infinity || minY === Infinity ? null : { minX, maxX, minY, maxY };
}
function solveLaneWidths(laneIds, centers, baseWidths) {
  const count = laneIds.length;
  const laneWidths = /* @__PURE__ */ new Map();
  if (count === 1) {
    laneWidths.set(laneIds[0], baseWidths[0]);
    return laneWidths;
  }
  const d = [];
  for (let i = 0; i < count - 1; i++) {
    d.push(centers[i + 1] - centers[i]);
  }
  const u = Array.from({ length: count }, () => 0);
  for (let i = 0; i < count - 1; i++) {
    u[i + 1] = 2 * d[i] - u[i];
  }
  let lowerBound = 0;
  let upperBound = Number.POSITIVE_INFINITY;
  for (let i = 0; i < count; i++) {
    const baseW = baseWidths[i];
    if (i % 2 === 0) {
      lowerBound = Math.max(lowerBound, baseW - u[i]);
    } else {
      upperBound = Math.min(upperBound, u[i] - baseW);
    }
  }
  const x = lowerBound <= upperBound ? (lowerBound + upperBound) / 2 : lowerBound;
  for (let i = 0; i < count; i++) {
    const w = u[i] + (i % 2 === 0 ? x : -x);
    laneWidths.set(laneIds[i], Math.max(baseWidths[i], w));
  }
  return laneWidths;
}
function sizeTopLevelLanes(topLevelGroups, groupBounds) {
  let globalMinY = Infinity;
  let globalMaxY = -Infinity;
  let maxPad = 0;
  let maxBand = TOP_LANE_TITLE_BAND_HEIGHT;
  for (const lane of topLevelGroups) {
    const pad = lane.padding ?? 20;
    if (pad > maxPad) {
      maxPad = pad;
    }
    maxBand = Math.max(maxBand, topLaneTitleBandHeight(lane));
    const b = groupBounds.get(lane.id);
    if (!b) {
      continue;
    }
    globalMinY = Math.min(globalMinY, b.minY);
    globalMaxY = Math.max(globalMaxY, b.maxY);
  }
  if (globalMinY === Infinity || globalMaxY === -Infinity) {
    return;
  }
  const contentHeight = Math.max(0, globalMaxY - globalMinY);
  const minHeaderMargin = Math.max(
    MIN_HEADER_MARGIN,
    maxBand + MIN_HEADER_MARGIN - TOP_LANE_TITLE_BAND_HEIGHT
  );
  const verticalMargin = Math.max(maxPad, minHeaderMargin);
  const laneHeight = contentHeight + 2 * verticalMargin;
  const centerY = (globalMinY + globalMaxY) / 2;
  for (const lane of topLevelGroups) {
    lane.y = centerY;
    lane.height = laneHeight;
    lane.swimlaneContentTop = globalMinY;
  }
  const sortedLanes = [...topLevelGroups].sort((a, b) => (a.x ?? 0) - (b.x ?? 0));
  const laneIds = [];
  const centers = [];
  const baseWidths = [];
  for (const lane of sortedLanes) {
    const b = groupBounds.get(lane.id);
    if (!b) {
      continue;
    }
    laneIds.push(lane.id);
    centers.push((b.minX + b.maxX) / 2);
    baseWidths.push(Math.max(0, b.maxX - b.minX) + 2 * topLaneHorizontalPadding(lane));
  }
  if (laneIds.length === 0) {
    return;
  }
  const laneWidths = solveLaneWidths(laneIds, centers, baseWidths);
  for (const lane of topLevelGroups) {
    const w = laneWidths.get(lane.id);
    if (w !== void 0) {
      lane.width = w;
    }
    assignTopLaneTitleRect(lane);
  }
}
function writeBackToLayoutData(g, ordered, coords, opts) {
  const { layout } = g;
  placeNodes(g, ordered, coords, opts?.layerGap ?? 100, opts?.nodeGap ?? 40);
  const allNodes = layout.nodes;
  for (const label of allNodes) {
    const lx = coords.x[label.id];
    const ly = coords.y[label.id];
    if (label.isEdgeLabel && lx !== void 0 && ly !== void 0) {
      label.x = lx;
      label.y = ly;
    }
  }
  const groupBounds = /* @__PURE__ */ new Map();
  const laneModel = buildLaneModel(allNodes);
  const topLevelGroups = [];
  for (const group of groupsDeepestFirst(allNodes)) {
    if (laneModel.isLane(group.id)) {
      topLevelGroups.push(group);
    }
    const children = allNodes.filter((n) => n.parentId === group.id);
    const bounds = childBounds(children, coords);
    if (!bounds) {
      group.x = group.x ?? 0;
      group.y = group.y ?? 0;
      group.width = group.width ?? 0;
      group.height = group.height ?? 0;
    } else if (group.parentId) {
      applyNestedGroupBounds(group, bounds, layout.direction === "BT" ? "bottom" : "top");
      groupBounds.set(group.id, bounds);
    } else {
      const pad = group.padding ?? 20;
      const { minX, maxX, minY, maxY } = bounds;
      group.x = (minX + maxX) / 2;
      group.y = (minY + maxY) / 2;
      group.width = Math.max(0, maxX - minX) + 2 * topLaneHorizontalPadding(group);
      group.height = Math.max(0, maxY - minY) + pad;
      groupBounds.set(group.id, bounds);
    }
  }
  if (topLevelGroups.length > 0 && groupBounds.size > 0) {
    sizeTopLevelLanes(topLevelGroups, groupBounds);
  }
}

// core/src/layout/swimlane/laneFit.ts
var MARGIN = 10;
var spanOf = (n, axis) => {
  const half = ((axis === "x" ? n.width : n.height) ?? 0) / 2;
  return { lo: (n[axis] ?? 0) - half, hi: (n[axis] ?? 0) + half };
};
function setSpan(lane, axis, to) {
  const from = spanOf(lane, axis);
  lane[axis] = (to.lo + to.hi) / 2;
  if (axis === "x") lane.width = to.hi - to.lo;
  else lane.height = to.hi - to.lo;
  const r = lane.groupTitleRect;
  if (!r) return;
  const [lo, hi] = axis === "x" ? ["left", "right"] : ["top", "bottom"];
  const spans = Math.abs(r[lo] - from.lo) < 0.5 && Math.abs(r[hi] - from.hi) < 0.5;
  const shift = to.lo - from.lo;
  lane.groupTitleRect = spans ? { ...r, [lo]: to.lo, [hi]: to.hi } : { ...r, [lo]: r[lo] + shift, [hi]: r[hi] + shift };
}
var same = (a, b) => Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6;
function routePoints(data, groups) {
  const out = [];
  for (const e of data.edges) {
    const pts = e.points ?? [];
    if (e.isLayoutOnly || pts.length < 2) continue;
    let from = 0;
    let to = pts.length;
    if (groups.has(e.start)) while (from < to && same(pts[from], pts[0])) from++;
    if (groups.has(e.end)) while (to > from && same(pts[to - 1], pts.at(-1))) to--;
    out.push(...pts.slice(from, to));
  }
  for (const n of data.nodes) {
    if (!n.isEdgeLabel || n.x === void 0 || n.y === void 0) continue;
    const [w, h] = [(n.width ?? 0) / 2, (n.height ?? 0) / 2];
    out.push({ x: n.x - w, y: n.y - h }, { x: n.x + w, y: n.y + h });
  }
  return out;
}
function moveEnd(pts, atStart, axis, at, to) {
  const route = atStart ? pts : pts.reverse();
  const end = route[0];
  if (Math.abs(end[axis] - at) > 0.5) {
    if (!atStart) pts.reverse();
    return;
  }
  let copies = 1;
  while (copies < route.length && same(route[copies], end)) copies++;
  const next = route[copies];
  const other = axis === "x" ? "y" : "x";
  const along = next !== void 0 && Math.abs(next[other] - end[other]) < 0.5;
  const moved = { ...end, [axis]: to };
  if (along) route.splice(0, copies, moved);
  else route.unshift(moved);
  if (!atStart) pts.reverse();
}
function followBorder(edges, lane, axis, at, to) {
  for (const e of edges) {
    const pts = e.points;
    if (!pts || pts.length < 2) continue;
    if (e.start === lane.id) moveEnd(pts, true, axis, at, to);
    if (e.end === lane.id) moveEnd(pts, false, axis, at, to);
  }
}
function fitLanesToRoutes(data) {
  const laneModel = buildLaneModel(data.nodes);
  const lanes = data.nodes.filter(
    (n) => laneModel.isLane(n.id) && (n.width ?? 0) > 0 && (n.height ?? 0) > 0
  );
  if (lanes.length === 0) return;
  const groups = new Set(data.nodes.filter((n) => n.isGroup).map((n) => n.id));
  const points = routePoints(data, groups);
  if (points.length === 0) return;
  const sideways = data.direction === "LR" || data.direction === "RL";
  const flow = sideways ? "x" : "y";
  const cross = sideways ? "y" : "x";
  const lo = Math.min(...lanes.map((l) => spanOf(l, flow).lo));
  const hi = Math.max(...lanes.map((l) => spanOf(l, flow).hi));
  const band = Math.max(
    0,
    ...lanes.map((l) => {
      const r = l.groupTitleRect;
      if (!r) return 0;
      return sideways ? r.right - r.left : r.bottom - r.top;
    })
  );
  const first = Math.min(...points.map((p) => p[flow]));
  const last = Math.max(...points.map((p) => p[flow]));
  const grown = { lo: Math.min(lo, first - MARGIN - band), hi: Math.max(hi, last + MARGIN) };
  if (grown.lo < lo || grown.hi > hi) {
    for (const lane of lanes) {
      const old = spanOf(lane, flow);
      setSpan(lane, flow, grown);
      followBorder(data.edges, lane, flow, old.lo, grown.lo);
      followBorder(data.edges, lane, flow, old.hi, grown.hi);
    }
  }
  const ordered = [...lanes].sort((a, b) => (a[cross] ?? 0) - (b[cross] ?? 0));
  const near2 = ordered[0];
  const far = ordered.at(-1);
  const nearSpan = spanOf(near2, cross);
  const low = Math.min(...points.map((p) => p[cross])) - MARGIN;
  if (low < nearSpan.lo) {
    setSpan(near2, cross, { lo: low, hi: nearSpan.hi });
    followBorder(data.edges, near2, cross, nearSpan.lo, low);
  }
  const farSpan = spanOf(far, cross);
  const high = Math.max(...points.map((p) => p[cross])) + MARGIN;
  if (high > farSpan.hi) {
    setSpan(far, cross, { lo: farSpan.lo, hi: high });
    followBorder(data.edges, far, cross, farSpan.hi, high);
  }
}
var isPlaced = (n) => (n.width ?? 0) > 0 && (n.height ?? 0) > 0;
function shiftBeyond(data, axis, at, by) {
  for (const n of data.nodes) {
    const v = n[axis];
    if (v === void 0 || v < at || n.isGroup && !isPlaced(n)) continue;
    n[axis] = v + by;
    const r = n.groupTitleRect;
    if (r && axis === "x") n.groupTitleRect = { ...r, left: r.left + by, right: r.right + by };
    if (r && axis === "y") n.groupTitleRect = { ...r, top: r.top + by, bottom: r.bottom + by };
  }
  for (const e of data.edges) for (const p of e.points ?? []) if (p[axis] >= at) p[axis] += by;
}
function fitLanesToTitles(data) {
  const laneModel = buildLaneModel(data.nodes);
  const sideways = data.direction === "LR" || data.direction === "RL";
  const cross = sideways ? "y" : "x";
  const lanes = data.nodes.filter((n) => laneModel.isLane(n.id) && n.titleSize && isPlaced(n)).sort((a, b) => (a[cross] ?? 0) - (b[cross] ?? 0));
  for (const lane of lanes) {
    const span = spanOf(lane, cross);
    const side = topLaneHorizontalPadding(lane);
    const grow = lane.titleSize.width + 2 * side - (span.hi - span.lo);
    if (grow <= 0) continue;
    const [centre2, rect] = [lane[cross], lane.groupTitleRect];
    shiftBeyond(data, cross, span.lo + 0.5, grow / 2);
    shiftBeyond(data, cross, span.hi + grow / 2 - 0.5, grow / 2);
    lane[cross] = centre2;
    if (rect) lane.groupTitleRect = rect;
    setSpan(lane, cross, { lo: span.lo, hi: span.hi + grow });
  }
}
function widenLaneSide(data, lane, axis, side, grow) {
  if (grow <= 0) return;
  const span = spanOf(lane, axis);
  const [centre2, rect] = [lane[axis], lane.groupTitleRect];
  shiftBeyond(data, axis, side === "lo" ? span.lo + 0.5 : span.hi - 0.5, grow);
  lane[axis] = centre2;
  if (rect) lane.groupTitleRect = rect;
  setSpan(lane, axis, { lo: span.lo, hi: span.hi + grow });
}
function growGroupToBox(data, group, box, margin = MARGIN) {
  if (!isPlaced(group)) return;
  const padTop = Math.max(margin, group.paddingBox?.top ?? margin);
  const oldX = spanOf(group, "x");
  const newX = {
    lo: Math.min(oldX.lo, box.left - margin),
    hi: Math.max(oldX.hi, box.right + margin)
  };
  if (newX.lo < oldX.lo || newX.hi > oldX.hi) {
    setSpan(group, "x", newX);
    if (newX.lo < oldX.lo) followBorder(data.edges, group, "x", oldX.lo, newX.lo);
    if (newX.hi > oldX.hi) followBorder(data.edges, group, "x", oldX.hi, newX.hi);
  }
  const oldY = spanOf(group, "y");
  const newY = {
    lo: Math.min(oldY.lo, box.top - padTop),
    hi: Math.max(oldY.hi, box.bottom + margin)
  };
  if (newY.lo < oldY.lo || newY.hi > oldY.hi) {
    setSpan(group, "y", newY);
    if (newY.lo < oldY.lo) followBorder(data.edges, group, "y", oldY.lo, newY.lo);
    if (newY.hi > oldY.hi) followBorder(data.edges, group, "y", oldY.hi, newY.hi);
  }
}

// core/src/layout/swimlane/direction/lrTransform.ts
function buildNodeMap(nodes) {
  return new Map(nodes.map((node) => [node.id, node]));
}
function groupDepth(group, nodeById) {
  const seen = /* @__PURE__ */ new Set([group.id]);
  let depth = 0;
  let parentId = group.parentId;
  while (parentId && !seen.has(parentId)) {
    const parent = nodeById.get(parentId);
    if (!parent?.isGroup) {
      break;
    }
    seen.add(parentId);
    depth++;
    parentId = parent.parentId;
  }
  return depth;
}
function boundsForChildren(children) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const child of children) {
    const cx = child.x;
    const cy = child.y;
    if (typeof cx !== "number" || typeof cy !== "number") {
      continue;
    }
    const w = child.width ?? 0;
    const h = child.height ?? 0;
    minX = Math.min(minX, cx - w / 2);
    maxX = Math.max(maxX, cx + w / 2);
    minY = Math.min(minY, cy - h / 2);
    maxY = Math.max(maxY, cy + h / 2);
  }
  if (minX === Infinity || minY === Infinity) {
    return null;
  }
  return { minX, maxX, minY, maxY };
}
function recomputeNestedGroupBounds(nodes) {
  const nodeById = buildNodeMap(nodes);
  const groupsByDepth = nodes.filter((node) => node.isGroup && node.parentId).sort((a, b) => groupDepth(b, nodeById) - groupDepth(a, nodeById));
  for (const group of groupsByDepth) {
    const children = nodes.filter((node) => node.parentId === group.id);
    const bounds = boundsForChildren(children);
    if (bounds) {
      applyNestedGroupBounds(group, bounds);
    }
  }
}
function mirrorAxis(layout, axis) {
  const nodes = layout.nodes;
  const edges = layout.edges;
  const contentNodes = nodes.filter((node) => !node.isGroup);
  let min = Infinity;
  let max = -Infinity;
  for (const node of contentNodes) {
    const value = node[axis];
    if (typeof value !== "number") {
      continue;
    }
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return false;
  }
  const mirror = (value) => min + max - value;
  for (const node of nodes) {
    const value = node[axis];
    if (typeof value === "number") {
      node[axis] = mirror(value);
    }
    const titleRect = node.groupTitleRect;
    if (titleRect) {
      node.groupTitleRect = axis === "x" ? {
        ...titleRect,
        left: mirror(titleRect.right),
        right: mirror(titleRect.left)
      } : {
        ...titleRect,
        top: mirror(titleRect.bottom),
        bottom: mirror(titleRect.top)
      };
    }
  }
  for (const edge of edges) {
    for (const point of edge.points ?? []) {
      point[axis] = mirror(point[axis]);
    }
  }
  return true;
}
function applyBtDirectionTransform(layout) {
  const nodes = layout.nodes;
  if (!nodes.some((node) => !node.isGroup)) {
    return true;
  }
  if (!mirrorAxis(layout, "y")) {
    return false;
  }
  recomputeNestedGroupBounds(nodes);
  for (const node of nodes) {
    const rect = node.groupTitleRect;
    if (rect && node.y !== void 0 && node.height !== void 0) {
      const top = node.y - node.height / 2;
      node.groupTitleRect = { ...rect, top, bottom: top + (rect.bottom - rect.top) };
    }
  }
  return true;
}
function flowAxisStretch(nodes) {
  const scaledNodes = nodes.filter((n) => !n.isGroup && !n.isEdgeLabel);
  if (scaledNodes.length === 0) {
    return 1;
  }
  let totalWidth = 0;
  let totalHeight = 0;
  for (const n of scaledNodes) {
    totalWidth += n.width ?? 0;
    totalHeight += n.height ?? 0;
  }
  const avgWidth = totalWidth / scaledNodes.length;
  const avgHeight = totalHeight / scaledNodes.length;
  return avgHeight > 0 ? Math.max(1, avgWidth / avgHeight) : 1;
}
var LANE_TITLE_BAND = 36;
var LANE_TITLE_SPARE = 15;
function leftTitleBandWidth(lanes) {
  let band = LANE_TITLE_BAND;
  for (const lane of lanes) {
    if (lane.titleSize) {
      band = Math.max(band, topLaneTitleBandHeight(lane) + LANE_TITLE_SPARE);
    }
  }
  return band;
}
function rotateContent(layout, contentNodes, titleBandSize) {
  const placed2 = contentNodes.filter((n) => typeof n.x === "number" && typeof n.y === "number");
  let minX = Infinity;
  let minY = Infinity;
  for (const n of placed2) {
    minX = Math.min(minX, n.x);
    minY = Math.min(minY, n.y);
  }
  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return false;
  }
  const horizontalScaleFactor = flowAxisStretch(contentNodes);
  const rotate = (p) => {
    const x0 = p.x ?? 0;
    const y0 = p.y ?? 0;
    p.x = (y0 - minY) * horizontalScaleFactor + titleBandSize;
    p.y = x0 - minX;
  };
  for (const n of placed2) {
    rotate(n);
  }
  for (const e of layout.edges) {
    for (const p of e.points ?? []) {
      rotate(p);
    }
  }
  return true;
}
function placeLanes(laneBounds, geometry) {
  const { laneLeft, laneWidth, verticalMargin, titleBandSize } = geometry;
  const centerX = laneLeft + laneWidth / 2;
  laneBounds.sort((a, b) => a.centerY - b.centerY);
  for (let i = 0; i < laneBounds.length; i++) {
    const curr = laneBounds[i];
    const prev = laneBounds[i - 1];
    const next = laneBounds[i + 1];
    const laneTop = prev ? (prev.contentBottom + curr.contentTop) / 2 : curr.contentTop - verticalMargin;
    const laneBottom = next ? (curr.contentBottom + next.contentTop) / 2 : curr.contentBottom + verticalMargin;
    curr.lane.x = centerX;
    curr.lane.y = (laneTop + laneBottom) / 2;
    curr.lane.width = laneWidth;
    curr.lane.height = Math.max(0, laneBottom - laneTop);
    curr.lane.swimlaneContentTop = curr.contentTop;
    curr.lane.groupTitleRect = {
      left: laneLeft,
      right: laneLeft + titleBandSize,
      top: laneTop,
      bottom: laneBottom
    };
  }
}
function applyLrDirectionTransform(layout, direction = "LR") {
  const nodes = layout.nodes;
  const contentNodes = nodes.filter((n) => !n.isGroup);
  const laneModel = buildLaneModel(nodes);
  const laneNodes = nodes.filter((n) => laneModel.isLane(n.id));
  const titleBandSize = leftTitleBandWidth(laneNodes);
  if (!rotateContent(layout, contentNodes, titleBandSize)) {
    return false;
  }
  if (direction === "RL") {
    mirrorAxis(layout, "x");
  }
  recomputeNestedGroupBounds(nodes);
  if (laneNodes.length === 0) {
    return true;
  }
  const childrenByLane = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    if (laneModel.isLane(n.id)) {
      continue;
    }
    const laneId = laneModel.laneIdOf(n.id);
    if (!laneId) {
      continue;
    }
    const bucket = childrenByLane.get(laneId) ?? [];
    bucket.push(n);
    childrenByLane.set(laneId, bucket);
  }
  let maxPad = 0;
  for (const lane of laneNodes) {
    const pad = lane.padding ?? 0;
    if (pad > maxPad) {
      maxPad = pad;
    }
  }
  const laneBounds = [];
  let globalMinXChild = Infinity;
  let globalMaxXChild = -Infinity;
  for (const lane of laneNodes) {
    const bounds = boundsForChildren(childrenByLane.get(lane.id) ?? []);
    if (!bounds) {
      continue;
    }
    globalMinXChild = Math.min(globalMinXChild, bounds.minX);
    globalMaxXChild = Math.max(globalMaxXChild, bounds.maxX);
    laneBounds.push({
      lane,
      contentTop: bounds.minY,
      contentBottom: bounds.maxY,
      centerY: (bounds.minY + bounds.maxY) / 2
    });
  }
  if (globalMinXChild === Infinity || globalMaxXChild === -Infinity) {
    return true;
  }
  const fullContentWidth = Math.max(0, globalMaxXChild - globalMinXChild);
  const horizontalMargin = Math.max(maxPad, 10);
  const bodyWidth = fullContentWidth + 2 * horizontalMargin;
  const laneWidth = titleBandSize + bodyWidth;
  const bodyCenter = (globalMinXChild + globalMaxXChild) / 2;
  const bodyLeft = bodyCenter - bodyWidth / 2;
  const laneLeft = bodyLeft - titleBandSize;
  const verticalMargin = Math.max(maxPad, titleBandSize);
  placeLanes(laneBounds, { laneLeft, laneWidth, verticalMargin, titleBandSize });
  return true;
}

// core/src/layout/swimlane/endLabels.ts
var OUTWARD = {
  top: { axis: "y", sign: -1 },
  bottom: { axis: "y", sign: 1 },
  left: { axis: "x", sign: -1 },
  right: { axis: "x", sign: 1 }
};
function rectOf(c, s) {
  return {
    x0: c.x - s.width / 2,
    y0: c.y - s.height / 2,
    x1: c.x + s.width / 2,
    y1: c.y + s.height / 2
  };
}
function hits(a, b) {
  const e = 1e-6;
  return a.x0 < b.x1 - e && b.x0 < a.x1 - e && a.y0 < b.y1 - e && b.y0 < a.y1 - e;
}
function markerRect(end, side, m) {
  const { axis, sign } = OUTWARD[side];
  const centre2 = { ...end, [axis]: end[axis] + sign * m.length / 2 };
  const size = axis === "x" ? { width: m.length, height: m.width } : { width: m.width, height: m.length };
  return rectOf(centre2, size);
}
function endLabelAt(points, side, size, room, { walls, taken }) {
  const p = points[0];
  const { axis, sign } = OUTWARD[side];
  const cross = axis === "x" ? "y" : "x";
  let lean = 0;
  for (const q of points) {
    const d = q[cross] - p[cross];
    if (Math.abs(d) > 1e-6) {
      lean = Math.sign(d);
      break;
    }
  }
  const deep = axis === "x" ? size.width : size.height;
  const wide = axis === "x" ? size.height : size.width;
  const at = (away, push) => {
    const out = p[axis] + sign * (room.along + push + deep / 2);
    const off = p[cross] + away * (room.across + wide / 2);
    return axis === "x" ? { x: out, y: off } : { x: off, y: out };
  };
  const pushFor = (away) => {
    let push = 0;
    for (let tries = 0; tries <= taken.length; tries++) {
      const r = rectOf(at(away, push), size);
      if (walls.some((w) => hits(r, w))) return void 0;
      const hit = taken.find((t) => hits(r, t));
      if (!hit) return push;
      const lo = axis === "x" ? "x0" : "y0";
      const hi = axis === "x" ? "x1" : "y1";
      push += sign > 0 ? hit[hi] - r[lo] : r[hi] - hit[lo];
    }
    return void 0;
  };
  const first = lean > 0 ? -1 : 1;
  const a = pushFor(first);
  const b = pushFor(-first);
  if (a !== void 0 && (b === void 0 || a <= b)) return at(first, a);
  if (b !== void 0) return at(-first, b);
  return at(first, 0);
}
function placeEndLabels(graph, model) {
  if (!graph.edges.some((e) => e.startLabel ?? e.endLabel)) return;
  const M = graph.metrics ?? pxProfile.engine;
  const headRoom = graph.headRoom ?? 0;
  const walls = [...model.nodes.values()].map((b) => rectOf(b, b));
  for (const g of graph.groups) {
    const placed2 = model.groups.get(g.id);
    if (g.title && placed2) walls.push(rectOf(placed2.title, g.title));
  }
  const taken = [];
  for (const e of graph.edges) {
    const placed2 = model.edges.get(e.id);
    if (!placed2 || placed2.points.length < 2) continue;
    if (e.label && placed2.label) taken.push(rectOf(placed2.label, e.label));
    const { points, ports } = placed2;
    if (e.startMarker) taken.push(markerRect(points[0], ports.source, e.startMarker));
    if (e.endMarker) taken.push(markerRect(points.at(-1), ports.target, e.endMarker));
  }
  const around = { walls, taken };
  for (const e of graph.edges) {
    const placed2 = model.edges.get(e.id);
    if (!placed2 || placed2.points.length < 2) continue;
    const { points, ports } = placed2;
    const room = { along: M.endLabelAlong, across: M.endLabelAcross };
    if (e.startLabel) {
      placed2.startLabel = endLabelAt(points, ports.source, e.startLabel, room, around);
      taken.push(rectOf(placed2.startLabel, e.startLabel));
    }
    if (e.endLabel) {
      const head = { ...room, along: room.along + headRoom };
      placed2.endLabel = endLabelAt([...points].reverse(), ports.target, e.endLabel, head, around);
      taken.push(rectOf(placed2.endLabel, e.endLabel));
    }
  }
}

// core/src/layout/swimlane/placeholderRoutes.ts
var LOOP = 10;
var sides = (b) => ({
  left: b.x - b.width / 2,
  right: b.x + b.width / 2,
  top: b.y - b.height / 2,
  bottom: b.y + b.height / 2
});
function pt(x, y, axis) {
  return { x, y, axis };
}
function vertical(s, t) {
  const a = sides(s);
  const b = sides(t);
  const down = b.top >= a.bottom;
  const y0 = down ? a.bottom : a.top;
  const y1 = down ? b.top : b.bottom;
  const ports = down ? { source: "bottom", target: "top" } : { source: "top", target: "bottom" };
  if (Math.abs(s.x - t.x) < 0.5) return { points: [pt(s.x, y0, "v"), pt(s.x, y1, "v")], ports };
  const mid = (y0 + y1) / 2;
  return {
    points: [pt(s.x, y0, "v"), pt(s.x, mid, "v"), pt(t.x, mid, "h"), pt(t.x, y1, "v")],
    ports
  };
}
function horizontal(s, t) {
  const a = sides(s);
  const b = sides(t);
  const right = b.left >= a.right;
  const x0 = right ? a.right : a.left;
  const x1 = right ? b.left : b.right;
  const ports = right ? { source: "right", target: "left" } : { source: "left", target: "right" };
  if (Math.abs(s.y - t.y) < 0.5) return { points: [pt(x0, s.y, "h"), pt(x1, s.y, "h")], ports };
  const mid = (x0 + x1) / 2;
  return {
    points: [pt(x0, s.y, "h"), pt(mid, s.y, "h"), pt(mid, t.y, "v"), pt(x1, t.y, "h")],
    ports
  };
}
function loop(s) {
  const { right } = sides(s);
  const dy = s.height / 4;
  return {
    points: [
      pt(right, s.y - dy, "h"),
      pt(right + LOOP, s.y - dy, "h"),
      pt(right + LOOP, s.y + dy, "v"),
      pt(right, s.y + dy, "h")
    ],
    ports: { source: "right", target: "right" }
  };
}
function nested(s, t) {
  const a = sides(s);
  const b = sides(t);
  const inner = s.width * s.height <= t.width * t.height ? s : t;
  const outerTop = Math.min(a.top, b.top);
  const innerTop = Math.max(a.top, b.top);
  const [y0, y1] = inner === s ? [innerTop, outerTop] : [outerTop, innerTop];
  return {
    points: [pt(inner.x, y0, "v"), pt(inner.x, y1, "v")],
    ports: { source: "top", target: "top" }
  };
}
function placeholderRoute(s, t, flowVertical, selfLoop) {
  if (selfLoop) return loop(s);
  const a = sides(s);
  const b = sides(t);
  const apartY = b.top >= a.bottom || a.top >= b.bottom;
  const apartX = b.left >= a.right || a.left >= b.right;
  if (apartY && (flowVertical || !apartX)) return vertical(s, t);
  if (apartX) return horizontal(s, t);
  return nested(s, t);
}

// core/src/layout/swimlane/adapter.ts
function check(graph) {
  checkGraph(graph, { group: checkGroupTitle, edge: checkLabelSizes });
  if (graph.grid !== void 0)
    throw new RangeError(`layout: grid is not supported by swimlane, got ${graph.grid}`);
}
function toLayoutData(graph, tuning = {}) {
  check(graph);
  const groups = graph.groups.map((g) => ({
    id: g.id,
    isGroup: true,
    padding: Math.max(g.padding.left, g.padding.right),
    paddingBox: { ...g.padding },
    ...g.parent === void 0 ? {} : { parentId: g.parent },
    ...g.title ? { titleSize: { ...g.title } } : {}
  }));
  const nodes = graph.nodes.map((n) => ({
    id: n.id,
    isGroup: false,
    width: n.width,
    height: n.height,
    ...n.parent === void 0 ? {} : { parentId: n.parent },
    ...n.shape === void 0 ? {} : { shape: n.shape }
  }));
  return {
    nodes: [...groups.reverse(), ...nodes],
    edges: graph.edges.map((e) => ({
      id: e.id,
      start: e.source,
      end: e.target,
      ...e.label ? { label: { ...e.label } } : {}
    })),
    direction: graph.direction,
    config: {
      flowchart: { nodeSpacing: graph.spacing.node, rankSpacing: graph.spacing.rank },
      swimlane: { ...tuning }
    }
  };
}
var edgeOf = (n, axis, far) => {
  const half = ((axis === "x" ? n.width : n.height) ?? 0) / 2;
  return (n[axis] ?? 0) + (far ? half : -half);
};
function placeEmptyLanes(data, laneOrder) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  const lanes = laneOrder.map((id) => byId.get(id));
  if (lanes.every(isPlaced)) return;
  const sideways = data.direction === "LR" || data.direction === "RL";
  const cross = sideways ? "y" : "x";
  const flow = sideways ? "x" : "y";
  const reference = lanes.find(isPlaced);
  const band = sideways ? leftTitleBandWidth(lanes) : 0;
  const flowSize = reference ? (sideways ? reference.width : reference.height) ?? 0 : 2 * 36 + band;
  const flowCentre = reference ? reference[flow] ?? 0 : flowSize / 2;
  let at = reference ? edgeOf(reference, cross, false) : 0;
  for (const lane of lanes) {
    if (isPlaced(lane)) {
      at = edgeOf(lane, cross, true);
      continue;
    }
    const pad = topLaneHorizontalPadding(lane);
    const size = Math.max(2 * pad, (lane.titleSize?.width ?? 0) + 2 * pad);
    shiftBeyond(data, cross, at, size);
    lane[cross] = at + size / 2;
    lane[flow] = flowCentre;
    lane.width = sideways ? flowSize : size;
    lane.height = sideways ? size : flowSize;
    const left = lane.x - lane.width / 2;
    const top = lane.y - lane.height / 2;
    lane.groupTitleRect = sideways ? { left, right: left + band, top, bottom: top + lane.height } : { left, right: left + lane.width, top, bottom: top + topLaneTitleBandHeight(lane) };
    at += size;
  }
}
var boxOf = (n) => ({
  x: n.x ?? 0,
  y: n.y ?? 0,
  width: n.width ?? 0,
  height: n.height ?? 0
});
function sideOf(b, p) {
  const d = [
    ["top", Math.abs(p.y - (b.y - b.height / 2))],
    ["bottom", Math.abs(p.y - (b.y + b.height / 2))],
    ["left", Math.abs(p.x - (b.x - b.width / 2))],
    ["right", Math.abs(p.x - (b.x + b.width / 2))]
  ];
  return d.reduce((best, s) => s[1] < best[1] ? s : best)[0];
}
function holds(byId, group, id) {
  const seen = /* @__PURE__ */ new Set();
  for (let p = byId.get(id)?.parentId; p !== void 0 && !seen.has(p); p = byId.get(p)?.parentId) {
    if (p === group) return true;
    seen.add(p);
  }
  return false;
}
function routes(graph, data) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  const flowVertical = data.direction === "TB" || data.direction === "BT";
  const edgeById = new Map(data.edges.map((e) => [e.id, e]));
  const out = /* @__PURE__ */ new Map();
  for (const e of graph.edges) {
    const s = boxOf(byId.get(e.source));
    const t = boxOf(byId.get(e.target));
    const own = edgeById.get(e.id);
    const routed = (own?.points ?? []).filter(
      (p, i, all) => i === 0 || Math.abs(p.x - all[i - 1].x) + Math.abs(p.y - all[i - 1].y) > 1e-6
    );
    const nested2 = holds(byId, e.source, e.target) || holds(byId, e.target, e.source);
    let placed2;
    if (routed.length < 2 || nested2) {
      placed2 = placeholderRoute(s, t, flowVertical, e.source === e.target);
    } else {
      const points = routed.map((p, i) => {
        const prev = routed[i - 1] ?? routed[i + 1];
        return { x: p.x, y: p.y, axis: Math.abs(prev.x - p.x) < 0.5 ? "v" : "h" };
      });
      placed2 = {
        points,
        ports: { source: sideOf(s, points[0]), target: sideOf(t, points.at(-1)) }
      };
    }
    const label = own?.labelNodeId ? byId.get(own.labelNodeId) : void 0;
    if (label) placed2.label = { x: label.x ?? 0, y: label.y ?? 0 };
    out.set(e.id, placed2);
  }
  return out;
}
function titleOf(g, isLane) {
  const r = g.groupTitleRect;
  if (r) return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
  const top = (g.y ?? 0) - (g.height ?? 0) / 2;
  const band = isLane ? topLaneTitleBandHeight(g) : nestedTitleBand(g);
  return { x: g.x ?? 0, y: top + band / 2 };
}
function translate(model, dx, dy) {
  const move = (p) => ({ ...p, x: p.x + dx, y: p.y + dy });
  for (const b of [...model.nodes.values(), ...model.groups.values()]) {
    b.x += dx;
    b.y += dy;
  }
  for (const g of model.groups.values()) g.title = move(g.title);
  for (const e of model.edges.values()) {
    e.points = e.points.map(move);
    if (e.label) e.label = move(e.label);
    if (e.startLabel) e.startLabel = move(e.startLabel);
    if (e.endLabel) e.endLabel = move(e.endLabel);
  }
}
function extent(graph, model) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const take = (p, s) => {
    const [w, h] = [s?.width ?? 0, s?.height ?? 0];
    x0 = Math.min(x0, p.x - w / 2);
    x1 = Math.max(x1, p.x + w / 2);
    y0 = Math.min(y0, p.y - h / 2);
    y1 = Math.max(y1, p.y + h / 2);
  };
  for (const b of [...model.nodes.values(), ...model.groups.values()]) take(b, b);
  for (const e of graph.edges) {
    const placed2 = model.edges.get(e.id);
    if (!placed2) continue;
    for (const p of placed2.points) take(p);
    if (placed2.label) take(placed2.label, e.label);
    if (placed2.startLabel) take(placed2.startLabel, e.startLabel);
    if (placed2.endLabel) take(placed2.endLabel, e.endLabel);
  }
  return x0 === Infinity ? [0, 0, 0, 0] : [x0, y0, x1, y1];
}
function toLayoutModel(graph, data) {
  placeEmptyLanes(data, data.laneOrder ?? []);
  const laneModel = buildLaneModel(data.nodes);
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  const model = {
    width: 0,
    height: 0,
    nodes: new Map(graph.nodes.map((n) => [n.id, boxOf(byId.get(n.id))])),
    edges: routes(graph, data),
    groups: new Map(
      data.nodes.filter((n) => n.isGroup).map((g) => [g.id, { ...boxOf(g), title: titleOf(g, laneModel.isLane(g.id)) }])
    ),
    direction: graph.direction
  };
  placeEndLabels(graph, model);
  const [x0, y0, x1, y1] = extent(graph, model);
  const pad = graph.diagramPadding ?? 0;
  translate(model, pad - x0, pad - y0);
  model.width = x1 - x0 + 2 * pad;
  model.height = y1 - y0 + 2 * pad;
  return model;
}

// core/src/layout/swimlane/edgeLabelNodes.ts
var labelNodeIdOf = (edgeId) => `\0edge-label\0${edgeId}`;
var containerOf = (node) => node.isGroup && !node.parentId ? node.id : node.parentId;
function createEdgeLabelNodes(data) {
  const nodesToAdd = [];
  const layoutOnlyEdges = [];
  const nodeById = /* @__PURE__ */ new Map();
  for (const node of data.nodes) {
    nodeById.set(node.id, node);
  }
  for (const edge of data.edges) {
    const label = edge.label;
    if (!label) {
      continue;
    }
    if (edge.isLayoutOnly) {
      continue;
    }
    if (edge.labelNodeId) {
      continue;
    }
    const sourceNode = nodeById.get(edge.start);
    const targetNode = nodeById.get(edge.end);
    if (!sourceNode || !targetNode) {
      continue;
    }
    const labelNodeId = labelNodeIdOf(edge.id);
    const isCrossLane = containerOf(sourceNode) !== containerOf(targetNode);
    const labelLane = isCrossLane ? containerOf(targetNode) : containerOf(sourceNode);
    const labelNode = {
      id: labelNodeId,
      edgeStart: edge.start,
      edgeEnd: edge.end,
      shape: "labelRect",
      width: label.width,
      height: label.height,
      isEdgeLabel: true,
      isDummy: true,
      isGroup: false,
      ...labelLane === void 0 ? {} : { parentId: labelLane }
    };
    nodesToAdd.push(labelNode);
    edge.labelNodeId = labelNodeId;
    layoutOnlyEdges.push(
      { id: `${edge.id}\0to-label`, start: edge.start, end: labelNodeId, isLayoutOnly: true },
      { id: `${edge.id}\0from-label`, start: labelNodeId, end: edge.end, isLayoutOnly: true }
    );
  }
  return {
    ...data,
    nodes: [...data.nodes, ...nodesToAdd],
    edges: [...data.edges, ...layoutOnlyEdges]
  };
}

// core/src/layout/swimlane/direction/geometry.ts
var EPS = 1e-3;
function measuredNodeRect(node) {
  const cx = node.x ?? 0;
  const cy = node.y ?? 0;
  const width = node.width ?? 0;
  const height = node.height ?? 0;
  return width > 0 && height > 0 ? { cx, cy, rect: rectFromCenterSize(cx, cy, width, height) } : void 0;
}
function nodeBoundsInfoFor(node) {
  if (node.isGroup) {
    return void 0;
  }
  const measured = measuredNodeRect(node);
  if (!measured) {
    return void 0;
  }
  const id = String(node.id ?? "");
  return {
    id,
    cx: measured.cx,
    cy: measured.cy,
    rect: measured.rect
  };
}
function samePoint(a, b, epsilon = EPS) {
  return Math.abs(a.x - b.x) < epsilon && Math.abs(a.y - b.y) < epsilon;
}
function sameX(a, b, epsilon = EPS) {
  return Math.abs(a.x - b.x) < epsilon;
}
function sameY(a, b, epsilon = EPS) {
  return Math.abs(a.y - b.y) < epsilon;
}
function isHorizontalSegment(a, b, epsilon = EPS) {
  return sameY(a, b, epsilon) && Math.abs(a.x - b.x) > epsilon;
}
function isVerticalSegment(a, b, epsilon = EPS) {
  return sameX(a, b, epsilon) && Math.abs(a.y - b.y) > epsilon;
}
function overlapLength(a1, a2, b1, b2) {
  return Math.max(
    0,
    Math.min(Math.max(a1, a2), Math.max(b1, b2)) - Math.max(Math.min(a1, a2), Math.min(b1, b2))
  );
}
function sameAxisSegmentOverlapLength(a, b, epsilon = EPS) {
  if (a.horizontal && b.horizontal && sameY(a.a, b.a, epsilon)) {
    return overlapLength(a.a.x, a.b.x, b.a.x, b.b.x);
  }
  if (a.vertical && b.vertical && sameX(a.a, b.a, epsilon)) {
    return overlapLength(a.a.y, a.b.y, b.a.y, b.b.y);
  }
  return 0;
}
function orthogonalSegmentsForPoints(points, epsilon = EPS) {
  const result = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const horizontal2 = isHorizontalSegment(a, b, epsilon);
    const vertical2 = isVerticalSegment(a, b, epsilon);
    if (horizontal2 || vertical2) {
      result.push({ index: i, a, b, horizontal: horizontal2, vertical: vertical2 });
    }
  }
  return result;
}
function countOrthogonalBends(points, epsilon = EPS) {
  const segments = orthogonalSegmentsForPoints(points, epsilon);
  let bends = 0;
  for (let i = 1; i < segments.length; i++) {
    if (segments[i - 1].horizontal !== segments[i].horizontal) {
      bends++;
    }
  }
  return bends;
}
function bendPoints(points) {
  const segments = orthogonalSegmentsForPoints(dedupeConsecutivePoints(points));
  return segments.slice(1).flatMap((segment, i) => {
    return segments[i].horizontal === segment.horizontal ? [] : [segment.a];
  });
}
function distanceToSegment(p, segment) {
  const dx = Math.max(
    Math.min(segment.a.x, segment.b.x) - p.x,
    0,
    p.x - Math.max(segment.a.x, segment.b.x)
  );
  const dy = Math.max(
    Math.min(segment.a.y, segment.b.y) - p.y,
    0,
    p.y - Math.max(segment.a.y, segment.b.y)
  );
  return Math.hypot(dx, dy);
}
function routesTouchAtBend(first, second, tolerance) {
  const touches = (bendsOf, path) => {
    const segments = orthogonalSegmentsForPoints(dedupeConsecutivePoints(path));
    return bendPoints(bendsOf).some(
      (bend) => segments.some((segment) => distanceToSegment(bend, segment) < tolerance)
    );
  };
  return touches(first, second) || touches(second, first);
}
function dedupeConsecutivePoints(points, epsilon = EPS) {
  const result = [];
  for (const point of points) {
    const last = result.length > 0 ? result[result.length - 1] : void 0;
    if (!last || !samePoint(last, point, epsilon)) {
      result.push({ x: point.x, y: point.y });
    }
  }
  return result;
}
function classifyThreeSegmentRoute(points, epsilon = EPS) {
  if (!points || points.length !== 4) {
    return void 0;
  }
  const [p0, p1, p2, p3] = points;
  const isHVH = isHorizontalSegment(p0, p1, epsilon) && isVerticalSegment(p1, p2, epsilon) && isHorizontalSegment(p2, p3, epsilon);
  if (isHVH) {
    return { kind: "HVH", p0, p1, p2, p3 };
  }
  const isVHV = isVerticalSegment(p0, p1, epsilon) && isHorizontalSegment(p1, p2, epsilon) && isVerticalSegment(p2, p3, epsilon);
  return isVHV ? { kind: "VHV", p0, p1, p2, p3 } : void 0;
}
function segmentBoundsOverlapRect(a, b, rect, buffer = 0) {
  const segMinX = Math.min(a.x, b.x);
  const segMaxX = Math.max(a.x, b.x);
  const segMinY = Math.min(a.y, b.y);
  const segMaxY = Math.max(a.y, b.y);
  return segMaxX > rect.left - buffer && segMinX < rect.right + buffer && segMaxY > rect.top - buffer && segMinY < rect.bottom + buffer;
}
function pointInsideRect(point, rect, buffer = 0) {
  return point.x > rect.left + buffer && point.x < rect.right - buffer && point.y > rect.top + buffer && point.y < rect.bottom - buffer;
}
function rectContainsRect(outer, inner) {
  return outer.left <= inner.left && outer.right >= inner.right && outer.top <= inner.top && outer.bottom >= inner.bottom;
}
function rectsOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
function inflateRect(rect, margin) {
  return {
    left: rect.left - margin,
    right: rect.right + margin,
    top: rect.top - margin,
    bottom: rect.bottom + margin
  };
}
function rectFromCenterSize(cx, cy, width, height) {
  return {
    left: cx - width / 2,
    right: cx + width / 2,
    top: cy - height / 2,
    bottom: cy + height / 2
  };
}
function rectOfNodeBounds(node) {
  return measuredNodeRect(node)?.rect;
}
function portForRectSide(node, side) {
  switch (side) {
    case "top":
      return { x: node.cx, y: node.rect.top };
    case "bottom":
      return { x: node.cx, y: node.rect.bottom };
    case "left":
      return { x: node.rect.left, y: node.cy };
    case "right":
      return { x: node.rect.right, y: node.cy };
  }
}
function buildOrthogonalPortPath(src, srcSide, dst, dstSide, anchor, epsilon = EPS) {
  const srcH = srcSide === "left" || srcSide === "right";
  const dstH = dstSide === "left" || dstSide === "right";
  if (srcH && dstH) {
    const opposingDir = srcSide === "right" && dstSide === "left" && src.x < dst.x || srcSide === "left" && dstSide === "right" && src.x > dst.x;
    if (opposingDir) {
      if (sameY(src, dst, epsilon)) {
        return [src, dst];
      }
      const midX = (src.x + dst.x) / 2;
      return [src, { x: midX, y: src.y }, { x: midX, y: dst.y }, dst];
    }
    if (srcSide === dstSide) {
      if (sameY(src, dst, epsilon)) {
        return void 0;
      }
      const intX = srcSide === "left" ? Math.min(src.x, dst.x) - anchor : Math.max(src.x, dst.x) + anchor;
      return [src, { x: intX, y: src.y }, { x: intX, y: dst.y }, dst];
    }
    return void 0;
  }
  if (!srcH && !dstH) {
    if (srcSide === dstSide) {
      if (sameX(src, dst, epsilon)) {
        return void 0;
      }
      const intY = srcSide === "top" ? Math.min(src.y, dst.y) - anchor : Math.max(src.y, dst.y) + anchor;
      return [src, { x: src.x, y: intY }, { x: dst.x, y: intY }, dst];
    }
    const sameDir = srcSide === "bottom" && dstSide === "top" && src.y < dst.y || srcSide === "top" && dstSide === "bottom" && src.y > dst.y;
    if (!sameDir) {
      return void 0;
    }
    if (sameX(src, dst, epsilon)) {
      return [src, dst];
    }
    const midY = (src.y + dst.y) / 2;
    return [src, { x: src.x, y: midY }, { x: dst.x, y: midY }, dst];
  }
  if (srcH && !dstH) {
    const sameDirSrc2 = srcSide === "right" && dst.x > src.x || srcSide === "left" && dst.x < src.x;
    const sameDirDst2 = dstSide === "top" && src.y < dst.y || dstSide === "bottom" && src.y > dst.y;
    return sameDirSrc2 && sameDirDst2 ? [src, { x: dst.x, y: src.y }, dst] : void 0;
  }
  const sameDirSrc = srcSide === "bottom" && dst.y > src.y || srcSide === "top" && dst.y < src.y;
  const sameDirDst = dstSide === "left" && src.x < dst.x || dstSide === "right" && src.x > dst.x;
  return sameDirSrc && sameDirDst ? [src, { x: src.x, y: dst.y }, dst] : void 0;
}
function buildSameSideTrackPath(src, side, dst, track) {
  return side === "left" || side === "right" ? [src, { x: track, y: src.y }, { x: track, y: dst.y }, dst] : [src, { x: src.x, y: track }, { x: dst.x, y: track }, dst];
}
function collectRealNodeBounds(nodes) {
  const nodeInfoById = /* @__PURE__ */ new Map();
  const realNodeRects = [];
  for (const node of nodes) {
    if (node.isEdgeLabel) {
      continue;
    }
    const info = nodeBoundsInfoFor(node);
    if (!info) {
      continue;
    }
    nodeInfoById.set(info.id, info);
    realNodeRects.push({ id: info.id, rect: info.rect });
  }
  return { nodeInfoById, realNodeRects };
}
function collectNodeRectEntries(nodes) {
  const realNodeRects = [];
  const labelNodeRects = [];
  for (const node of nodes) {
    const info = nodeBoundsInfoFor(node);
    if (!info) {
      continue;
    }
    const entry = { id: info.id, rect: info.rect };
    if (node.isEdgeLabel) {
      labelNodeRects.push(entry);
    } else {
      realNodeRects.push(entry);
    }
  }
  return { realNodeRects, labelNodeRects };
}
function getNodePairGeometry(edge, nodeInfoById, epsilon = EPS) {
  const srcId = edge.start;
  const dstId = edge.end;
  if (!srcId || !dstId) {
    return void 0;
  }
  const srcInfo = nodeInfoById.get(srcId);
  const dstInfo = nodeInfoById.get(dstId);
  if (!srcInfo || !dstInfo) {
    return void 0;
  }
  return {
    srcId,
    dstId,
    srcInfo,
    dstInfo,
    collinearX: Math.abs(srcInfo.cx - dstInfo.cx) < epsilon,
    collinearY: Math.abs(srcInfo.cy - dstInfo.cy) < epsilon
  };
}
function segmentHitsAnyRect(a, b, rects, excludeIds = [], shrink = 0) {
  for (const entry of rects) {
    if (excludeIds.includes(entry.id)) {
      continue;
    }
    if (segmentBoundsOverlapRect(a, b, entry.rect, -shrink)) {
      return true;
    }
  }
  return false;
}
function orthogonalSegmentsCross(a1, b1, a2, b2, epsilon = EPS, endpointTolerance = 1e-6) {
  const s1H = sameY(a1, b1, epsilon);
  const s1V = sameX(a1, b1, epsilon);
  const s2H = sameY(a2, b2, epsilon);
  const s2V = sameX(a2, b2, epsilon);
  if (s1H && s2H || s1V && s2V) {
    return false;
  }
  if (!(s1H || s1V) || !(s2H || s2V)) {
    return false;
  }
  const horiz = s1H ? { a: a1, b: b1 } : { a: a2, b: b2 };
  const vert = s1V ? { a: a1, b: b1 } : { a: a2, b: b2 };
  const hY = horiz.a.y;
  const hX1 = Math.min(horiz.a.x, horiz.b.x);
  const hX2 = Math.max(horiz.a.x, horiz.b.x);
  const vX = vert.a.x;
  const vY1 = Math.min(vert.a.y, vert.b.y);
  const vY2 = Math.max(vert.a.y, vert.b.y);
  if (vX < hX1 || vX > hX2 || hY < vY1 || hY > vY2) {
    return false;
  }
  const matchesHorizEndpoint = Math.abs(vX - horiz.a.x) < endpointTolerance && Math.abs(hY - horiz.a.y) < endpointTolerance || Math.abs(vX - horiz.b.x) < endpointTolerance && Math.abs(hY - horiz.b.y) < endpointTolerance;
  const matchesVertEndpoint = Math.abs(vX - vert.a.x) < endpointTolerance && Math.abs(hY - vert.a.y) < endpointTolerance || Math.abs(vX - vert.b.x) < endpointTolerance && Math.abs(hY - vert.b.y) < endpointTolerance;
  return !(matchesHorizEndpoint && matchesVertEndpoint);
}
function sameAxisSegmentsOverlap(a1, b1, a2, b2, epsilon = EPS) {
  const s1H = sameY(a1, b1, epsilon);
  const s1V = sameX(a1, b1, epsilon);
  const s2H = sameY(a2, b2, epsilon);
  const s2V = sameX(a2, b2, epsilon);
  if (s1V && s2V && sameX(a1, a2, epsilon)) {
    return overlapLength(a1.y, b1.y, a2.y, b2.y) > epsilon;
  }
  if (s1H && s2H && sameY(a1, a2, epsilon)) {
    return overlapLength(a1.x, b1.x, a2.x, b2.x) > epsilon;
  }
  return false;
}
function segmentConflictsWithAnyEdge(a, b, edges, excludeEdge, {
  epsilon = EPS,
  skipDegenerateOther = false
} = {}) {
  for (const other of edges) {
    if (other === excludeEdge || other.isLayoutOnly) {
      continue;
    }
    const points = other.points;
    if (!points || points.length < 2) {
      continue;
    }
    for (let i = 0; i < points.length - 1; i++) {
      const oa = points[i];
      const ob = points[i + 1];
      if (skipDegenerateOther && samePoint(oa, ob, epsilon)) {
        continue;
      }
      if (orthogonalSegmentsCross(a, b, oa, ob, epsilon) || sameAxisSegmentsOverlap(a, b, oa, ob, epsilon)) {
        return true;
      }
    }
  }
  return false;
}
function orthogonalSegmentsStrictlyCross(a1, b1, a2, b2, epsilon = EPS) {
  const aHoriz = sameY(a1, b1, epsilon);
  const aVert = sameX(a1, b1, epsilon);
  const bHoriz = sameY(a2, b2, epsilon);
  const bVert = sameX(a2, b2, epsilon);
  if (!(aHoriz && bVert || aVert && bHoriz)) {
    return false;
  }
  const horiz = aHoriz ? { a: a1, b: b1 } : { a: a2, b: b2 };
  const vert = aHoriz ? { a: a2, b: b2 } : { a: a1, b: b1 };
  const hY = horiz.a.y;
  const hXmin = Math.min(horiz.a.x, horiz.b.x);
  const hXmax = Math.max(horiz.a.x, horiz.b.x);
  const vX = vert.a.x;
  const vYmin = Math.min(vert.a.y, vert.b.y);
  const vYmax = Math.max(vert.a.y, vert.b.y);
  return vX > hXmin + epsilon && vX < hXmax - epsilon && hY > vYmin + epsilon && hY < vYmax - epsilon;
}
function strictlyBetween(value, a, b) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return value > lo + EPS && value < hi - EPS;
}
function isCollinearIntermediate(prev, cur, next) {
  if (sameX(prev, cur) && sameX(cur, next)) {
    return strictlyBetween(cur.y, prev.y, next.y);
  }
  if (sameY(prev, cur) && sameY(cur, next)) {
    return strictlyBetween(cur.x, prev.x, next.x);
  }
  return false;
}
function simplifyPolylineOnce(points) {
  let changed = false;
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const prev = out[out.length - 1];
    const cur = points[i];
    const next = i + 1 < points.length ? points[i + 1] : void 0;
    if (prev && next) {
      if (samePoint(prev, next)) {
        i++;
        changed = true;
        continue;
      }
      if (isCollinearIntermediate(prev, cur, next)) {
        changed = true;
        continue;
      }
    }
    out.push(cur);
  }
  return { points: out, changed };
}
function orthogonalizePolyline(pts) {
  const cleaned = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const prev = cleaned[cleaned.length - 1];
    const curr = pts[i];
    if (!sameX(prev, curr) && !sameY(prev, curr)) {
      const prevPrev = cleaned.length >= 2 ? cleaned[cleaned.length - 2] : void 0;
      const incomingVertical = prevPrev ? sameX(prevPrev, prev) : false;
      const corner = incomingVertical ? { x: prev.x, y: curr.y } : { x: curr.x, y: prev.y };
      cleaned.push(corner);
    }
    cleaned.push(curr);
  }
  const deduped = [];
  for (const p of cleaned) {
    const last = deduped[deduped.length - 1];
    if (!last || !samePoint(last, p)) {
      deduped.push(p);
    }
  }
  return deduped;
}
function simplifyPolyline(pts) {
  if (pts.length < 3) {
    return pts;
  }
  let work = [...pts];
  for (let guard = 0; guard < 32; guard++) {
    const result = simplifyPolylineOnce(work);
    work = result.points;
    if (!result.changed) {
      break;
    }
  }
  return work;
}

// core/src/layout/swimlane/config.ts
var ARROWHEAD_GAP = 4;
var EDGE_STROKE_WIDTH = 2;
var LINE_HOP_RADIUS = 6;
var SWIMLANE_ARROWHEAD_LENGTH = 10.5;
var ARROW_POINT_PULL_BACK = 4;
var EDGE_ROUTING = {
  /** Spacing between parallel edges in the same corridor (px) */
  EDGE_GAP: 12,
  /** Horizontal offset from lane boundary to corridor center (px) */
  LANE_MARGIN: 20,
  /** Edge of the square the point marker draws an arrowhead in (px); see markers.js */
  ARROWHEAD_SIZE: 8,
  /** The radius a swimlane edge's corners are rounded with when drawn (px); `drawRoute` in shared's `svg/route.ts` */
  CORNER_RADIUS: 5,
  /**
   * Closest a crossing may come to an end of either edge (px): the pull-back and the arrowhead
   * there, the hop drawn over the crossing, and `ARROWHEAD_GAP` between them
   */
  TERMINAL_HOP_CLEARANCE: ARROW_POINT_PULL_BACK + SWIMLANE_ARROWHEAD_LENGTH + LINE_HOP_RADIUS + ARROWHEAD_GAP,
  LINE_HOP_RADIUS,
  ARROWHEAD_GAP,
  /** Closest two edges may end on one face of a node: an arrowhead and the gap beside it (px) */
  MIN_ARROWHEAD_SPACING: 12,
  EDGE_STROKE_WIDTH,
  /**
   * Distance under which a bend of one route and another route read as one stroke (px): the
   * gap kept between arrowheads plus the stroke width, the least a reader can see between two lines
   */
  ROUTE_TOUCH_TOLERANCE: ARROWHEAD_GAP + EDGE_STROKE_WIDTH
};
var PRECISION = {
  /** Epsilon for floating-point comparisons */
  EPSILON: 1e-6
};
var LAYERING = {
  /** Default number of iterations for gravity-based layering */
  GRAVITY_ITERATIONS: 8,
  /** Maximum number of passes for crossing-based rank optimization */
  MAX_CROSSING_OPTIMIZATION_PASSES: 4,
  /** Whether to compact single-input nodes by default */
  DEFAULT_COMPACT_SINGLE_INPUT: true
};
var COORDINATES = {
  /** Default vertical gap between layers (px) */
  DEFAULT_LAYER_GAP: 100,
  /** Default horizontal gap between nodes (px) */
  DEFAULT_NODE_GAP: 40,
  /**
   * Room kept between an edge label and the nodes the edge joins (px). Anchoring
   * keeps a label 12 from an edge's endpoint and buffers it by 3 from other
   * geometry, so a label reserved between two ranks needs 15 to be anchored there;
   * 16 leaves one pixel to spare.
   */
  EDGE_LABEL_CLEARANCE: 16
};
var DIAMOND_SHAPES = /* @__PURE__ */ new Set(["question", "diamond", "diam", "decision"]);
var HEXAGON_SHAPES = /* @__PURE__ */ new Set(["hexagon", "hex", "notch-pent"]);
var isDiamondShape = (shape = "") => DIAMOND_SHAPES.has(shape);
var isHexagonShape = (shape = "") => HEXAGON_SHAPES.has(shape);
var hasVertexFaces = (shape) => isDiamondShape(shape) || isHexagonShape(shape);

// core/src/layout/swimlane/direction/terminalGeometry.ts
var EPS2 = 1e-3;
var OBSTACLE_BUFFER = 2;
var runsAlongFace = (side) => side === "top" || side === "bottom" ? "x" : "y";
function endpointThroughFace(point, rect, side) {
  const axis = runsAlongFace(side);
  const [lo, hi] = axis === "x" ? [rect.left, rect.right] : [rect.top, rect.bottom];
  const outward = {
    top: rect.top - point.y,
    bottom: point.y - rect.bottom,
    left: rect.left - point.x,
    right: point.x - rect.right
  }[side];
  return outward > -EPS2 && point[axis] >= lo - EPS2 && point[axis] <= hi + EPS2;
}
function faceIsOwn(face, edge, edges) {
  const nodeId = face.node.id;
  return edges.every((other) => {
    if (other === edge || other.isLayoutOnly) {
      return true;
    }
    const points = other.points ?? [];
    const ends = [
      [other.start, points.at(0)],
      [other.end, points.at(-1)]
    ];
    return ends.every(
      ([id, point]) => id !== nodeId || !point || !endpointThroughFace(point, face.rect, face.side)
    );
  });
}
function strictCrossings(route, other) {
  const otherSegments = orthogonalSegmentsForPoints(other, EPS2);
  return orthogonalSegmentsForPoints(route, EPS2).reduce(
    (count, segment) => count + otherSegments.filter(
      (o) => orthogonalSegmentsStrictlyCross(segment.a, segment.b, o.a, o.b, EPS2)
    ).length,
    0
  );
}
function overlapsAny(route, other) {
  const otherSegments = orthogonalSegmentsForPoints(other, EPS2);
  return orthogonalSegmentsForPoints(route, EPS2).some(
    (segment) => otherSegments.some((o) => sameAxisSegmentsOverlap(segment.a, segment.b, o.a, o.b, EPS2))
  );
}
function clearOfOtherEdges(edge, current, moved, edges) {
  const tolerance = EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE;
  return edges.every((other) => {
    const points = dedupeConsecutivePoints(other.points ?? [], EPS2);
    if (other === edge || other.isLayoutOnly || points.length < 2) {
      return true;
    }
    return !overlapsAny(moved, points) && strictCrossings(moved, points) <= strictCrossings(current, points) && (!routesTouchAtBend(moved, points, tolerance) || routesTouchAtBend(current, points, tolerance));
  });
}
function clearOfNodes(edge, moved, obstacles) {
  const ownLabel = edge.labelNodeId;
  const endpointIds = [edge.start, edge.end].filter((id) => Boolean(id));
  const segments = orthogonalSegmentsForPoints(moved, EPS2);
  return segments.every((segment) => {
    const touchesEndpoint = segment.index === 0 || segment.index === segments.length - 1;
    const excluded = touchesEndpoint ? endpointIds : [];
    return !segmentHitsAnyRect(
      segment.a,
      segment.b,
      obstacles.realNodeRects,
      excluded,
      OBSTACLE_BUFFER
    ) && !segmentHitsAnyRect(
      segment.a,
      segment.b,
      obstacles.labelNodeRects,
      ownLabel ? [ownLabel] : [],
      OBSTACLE_BUFFER
    );
  });
}

// core/src/layout/swimlane/direction/endpointClip.ts
var INSIDE_EPS = 0.5;
var CORNER_CLEARANCE = 4;
function endpointContextFor(edge, nodeByIdMap, minPoints) {
  const candidate = edge;
  if (candidate.isLayoutOnly || !candidate.points || candidate.points.length < minPoints) {
    return void 0;
  }
  const src = candidate.start ? nodeByIdMap.get(candidate.start) : void 0;
  const dst = candidate.end ? nodeByIdMap.get(candidate.end) : void 0;
  return {
    edge: candidate,
    points: candidate.points,
    srcRect: src ? rectOfNodeBounds(src) : void 0,
    dstRect: dst ? rectOfNodeBounds(dst) : void 0
  };
}
function segmentEnterPoint(outside, inside, r) {
  if (sameY(outside, inside, EPS2)) {
    const x = outside.x < r.left ? r.left : r.right;
    return { x, y: outside.y };
  }
  if (sameX(outside, inside, EPS2)) {
    const y = outside.y < r.top ? r.top : r.bottom;
    return { x: outside.x, y };
  }
  return {
    x: Math.min(r.right, Math.max(r.left, outside.x)),
    y: Math.min(r.bottom, Math.max(r.top, outside.y))
  };
}
function clipEndpoint(points, rect, atStart) {
  const step = atStart ? 1 : -1;
  let outsideIndex = atStart ? 0 : points.length - 1;
  while (outsideIndex >= 0 && outsideIndex < points.length && pointInsideRect(points[outsideIndex], rect, INSIDE_EPS)) {
    outsideIndex += step;
  }
  if (outsideIndex < 0 || outsideIndex >= points.length) {
    return points;
  }
  const insideIndex = outsideIndex - step;
  if (insideIndex < 0 || insideIndex >= points.length) {
    return points;
  }
  const entry = segmentEnterPoint(points[outsideIndex], points[insideIndex], rect);
  return atStart ? [entry, ...points.slice(outsideIndex)] : [...points.slice(0, outsideIndex + 1), entry];
}
function clipEdgeEndpointsToNodeBoundaries(edges, nodeByIdMap) {
  for (const edge of edges) {
    const context = endpointContextFor(edge, nodeByIdMap, 2);
    if (!context) {
      continue;
    }
    let next = [...context.points];
    if (context.srcRect) {
      next = clipEndpoint(next, context.srcRect, true);
    }
    if (context.dstRect) {
      next = clipEndpoint(next, context.dstRect, false);
    }
    next = simplifyPolyline(orthogonalizePolyline(next));
    next = clearStraightEndpointCornerConnections(next, context.srcRect, context.dstRect);
    context.edge.points = simplifyPolyline(orthogonalizePolyline(next));
  }
}
function snapEndpointToBoundary(inner, endpoint, r, useApproachSide = false) {
  if (sameY(inner, endpoint, EPS2)) {
    if (endpoint.y < r.top - EPS2 || endpoint.y > r.bottom + EPS2) {
      return endpoint;
    }
    if (useApproachSide) {
      if (inner.x < r.left - EPS2) {
        return { x: r.left, y: inner.y };
      }
      if (inner.x > r.right + EPS2) {
        return { x: r.right, y: inner.y };
      }
    }
    const toLeft = Math.abs(endpoint.x - r.left) <= Math.abs(endpoint.x - r.right);
    return { x: toLeft ? r.left : r.right, y: inner.y };
  }
  if (sameX(inner, endpoint, EPS2)) {
    if (endpoint.x < r.left - EPS2 || endpoint.x > r.right + EPS2) {
      return endpoint;
    }
    if (useApproachSide) {
      if (inner.y < r.top - EPS2) {
        return { x: inner.x, y: r.top };
      }
      if (inner.y > r.bottom + EPS2) {
        return { x: inner.x, y: r.bottom };
      }
    }
    const toTop = Math.abs(endpoint.y - r.top) <= Math.abs(endpoint.y - r.bottom);
    return { x: inner.x, y: toTop ? r.top : r.bottom };
  }
  return endpoint;
}
function firstDistinctAdjacent(points, endpointIndex, step) {
  const endpoint = points[endpointIndex];
  for (let index = endpointIndex + step; index >= 0 && index < points.length; index += step) {
    const candidate = points[index];
    if (!samePoint(candidate, endpoint, EPS2)) {
      return candidate;
    }
  }
  return points[endpointIndex + step];
}
function cornerClearanceRange(min, max) {
  const lo = min + CORNER_CLEARANCE;
  const hi = max - CORNER_CLEARANCE;
  return lo <= hi ? { lo, hi } : { lo: (min + max) / 2, hi: (min + max) / 2 };
}
function clampToCornerClearance(value, min, max) {
  const { lo, hi } = cornerClearanceRange(min, max);
  return Math.min(hi, Math.max(lo, value));
}
function intersectRanges(ranges) {
  const lo = Math.max(...ranges.map((range) => range.lo));
  const hi = Math.min(...ranges.map((range) => range.hi));
  if (lo > hi) {
    return void 0;
  }
  return { lo, hi };
}
function clearanceRangeForSide(r, side) {
  return side === "left" || side === "right" ? cornerClearanceRange(r.top, r.bottom) : cornerClearanceRange(r.left, r.right);
}
function terminalSideForSegment(endpoint, adjacent, r) {
  const yWithin = endpoint.y >= r.top - EPS2 && endpoint.y <= r.bottom + EPS2;
  const xWithin = endpoint.x >= r.left - EPS2 && endpoint.x <= r.right + EPS2;
  if (sameY(endpoint, adjacent, EPS2) && yWithin) {
    if (Math.abs(endpoint.x - r.left) < EPS2) {
      return "left";
    }
    if (Math.abs(endpoint.x - r.right) < EPS2) {
      return "right";
    }
  }
  if (sameX(endpoint, adjacent, EPS2) && xWithin) {
    if (Math.abs(endpoint.y - r.top) < EPS2) {
      return "top";
    }
    if (Math.abs(endpoint.y - r.bottom) < EPS2) {
      return "bottom";
    }
  }
  return void 0;
}
function isHorizontalSide(side) {
  return side === "left" || side === "right";
}
function straightClearanceRange(start, end, srcRect, dstRect, horizontal2) {
  const ranges = [];
  const srcSide = srcRect ? terminalSideForSegment(start, end, srcRect) : void 0;
  const dstSide = dstRect ? terminalSideForSegment(end, start, dstRect) : void 0;
  if (srcRect && srcSide && isHorizontalSide(srcSide) === horizontal2) {
    ranges.push(clearanceRangeForSide(srcRect, srcSide));
  }
  if (dstRect && dstSide && isHorizontalSide(dstSide) === horizontal2) {
    ranges.push(clearanceRangeForSide(dstRect, dstSide));
  }
  return ranges.length > 0 ? intersectRanges(ranges) : void 0;
}
function clearStraightEndpointCornerAxis(start, end, srcRect, dstRect, horizontal2) {
  const range = straightClearanceRange(start, end, srcRect, dstRect, horizontal2);
  if (!range) {
    return void 0;
  }
  const current = horizontal2 ? start.y : start.x;
  const next = Math.min(range.hi, Math.max(range.lo, current));
  if (Math.abs(next - current) < EPS2) {
    return void 0;
  }
  return horizontal2 ? [
    { x: start.x, y: next },
    { x: end.x, y: next }
  ] : [
    { x: next, y: start.y },
    { x: next, y: end.y }
  ];
}
function clearStraightEndpointCornerConnections(points, srcRect, dstRect) {
  if (points.length !== 2) {
    return points;
  }
  const [start, end] = points;
  if (sameY(start, end, EPS2)) {
    return clearStraightEndpointCornerAxis(start, end, srcRect, dstRect, true) ?? points;
  }
  if (sameX(start, end, EPS2)) {
    return clearStraightEndpointCornerAxis(start, end, srcRect, dstRect, false) ?? points;
  }
  return points;
}
function cornerClearedEndpoint(endpoint, r, side) {
  return isHorizontalSide(side) ? { x: endpoint.x, y: clampToCornerClearance(endpoint.y, r.top, r.bottom) } : { x: clampToCornerClearance(endpoint.x, r.left, r.right), y: endpoint.y };
}
function moveCollinearEndpointRun(points, endpointIndex, step, endpoint, adjusted, horizontalTerminal) {
  const next = points.map((point) => ({ ...point }));
  for (let index = endpointIndex; index >= 0 && index < points.length; index += step) {
    const point = points[index];
    if (horizontalTerminal && !sameY(point, endpoint, EPS2)) {
      break;
    }
    if (!horizontalTerminal && !sameX(point, endpoint, EPS2)) {
      break;
    }
    if (horizontalTerminal) {
      next[index].y = adjusted.y;
    } else {
      next[index].x = adjusted.x;
    }
  }
  return next;
}
function clearEndpointCornerConnection(points, r, atStart) {
  if (points.length < 2) {
    return points;
  }
  const endpointIndex = atStart ? 0 : points.length - 1;
  const step = atStart ? 1 : -1;
  const endpoint = points[endpointIndex];
  const adjacent = firstDistinctAdjacent(points, endpointIndex, step);
  if (!adjacent) {
    return points;
  }
  const side = terminalSideForSegment(endpoint, adjacent, r);
  if (!side) {
    return points;
  }
  const horizontalTerminal = isHorizontalSide(side);
  const adjusted = cornerClearedEndpoint(endpoint, r, side);
  if (samePoint(endpoint, adjusted, EPS2)) {
    return points;
  }
  return moveCollinearEndpointRun(
    points,
    endpointIndex,
    step,
    endpoint,
    adjusted,
    horizontalTerminal
  );
}
function borderSideForSegment(a, b, r) {
  const xWithin = Math.min(a.x, b.x) >= r.left - EPS2 && Math.max(a.x, b.x) <= r.right + EPS2;
  const yWithin = Math.min(a.y, b.y) >= r.top - EPS2 && Math.max(a.y, b.y) <= r.bottom + EPS2;
  if (Math.abs(a.y - r.top) < EPS2 && Math.abs(b.y - r.top) < EPS2 && xWithin) {
    return "top";
  }
  if (Math.abs(a.y - r.bottom) < EPS2 && Math.abs(b.y - r.bottom) < EPS2 && xWithin) {
    return "bottom";
  }
  if (Math.abs(a.x - r.left) < EPS2 && Math.abs(b.x - r.left) < EPS2 && yWithin) {
    return "left";
  }
  if (Math.abs(a.x - r.right) < EPS2 && Math.abs(b.x - r.right) < EPS2 && yWithin) {
    return "right";
  }
  return void 0;
}
function leavesOutward(side, from, to, r) {
  switch (side) {
    case "top":
      return sameX(from, to, EPS2) && to.y < r.top - EPS2;
    case "bottom":
      return sameX(from, to, EPS2) && to.y > r.bottom + EPS2;
    case "left":
      return sameY(from, to, EPS2) && to.x < r.left - EPS2;
    case "right":
      return sameY(from, to, EPS2) && to.x > r.right + EPS2;
  }
}
function collapseOwnBorderStub(points, r, atStart) {
  if (points.length < 3) {
    return points;
  }
  if (atStart) {
    const side2 = borderSideForSegment(points[0], points[1], r);
    if (side2 && leavesOutward(side2, points[1], points[2], r)) {
      return points.slice(1);
    }
    return points;
  }
  const last = points.length - 1;
  const side = borderSideForSegment(points[last - 1], points[last], r);
  if (side && leavesOutward(side, points[last - 1], points[last - 2], r)) {
    return points.slice(0, last);
  }
  return points;
}
function snapAndCollapseEndpoints(points, srcRect, dstRect) {
  let next = points;
  if (srcRect) {
    const adjacent = firstDistinctAdjacent(next, 0, 1);
    if (adjacent) {
      const snapped = snapEndpointToBoundary(adjacent, next[0], srcRect);
      if (snapped !== next[0]) {
        next = [snapped, ...next.slice(1)];
      }
    }
    next = collapseOwnBorderStub(next, srcRect, true);
  }
  if (dstRect) {
    const last = next.length - 1;
    const adjacent = firstDistinctAdjacent(next, last, -1);
    if (adjacent) {
      const snapped = snapEndpointToBoundary(adjacent, next[last], dstRect, true);
      if (snapped !== next[last]) {
        next = [...next.slice(0, last), snapped];
      }
    }
    next = collapseOwnBorderStub(next, dstRect, false);
  }
  const straightCleared = clearStraightEndpointCornerConnections(next, srcRect, dstRect);
  if (straightCleared !== next || next.length === 2) {
    return straightCleared;
  }
  if (srcRect) {
    next = clearEndpointCornerConnection(next, srcRect, true);
  }
  if (dstRect) {
    next = clearEndpointCornerConnection(next, dstRect, false);
  }
  return next;
}
function prepareEdgeEndpointsForRenderer(edges, nodeByIdMap) {
  for (const edge of edges) {
    const context = endpointContextFor(edge, nodeByIdMap, 2);
    if (!context) {
      continue;
    }
    const input = dedupeConsecutivePoints(context.points, EPS2);
    const newPts = snapAndCollapseEndpoints(input, context.srcRect, context.dstRect);
    if (newPts.length < 3) {
      context.edge.points = newPts;
      continue;
    }
    const duplicated = [
      newPts[0],
      { ...newPts[0] },
      ...newPts.slice(1, -1),
      newPts[newPts.length - 1],
      { ...newPts[newPts.length - 1] }
    ];
    context.edge.points = duplicated;
  }
}

// core/src/layout/swimlane/direction/edgeEndCrop.ts
var BOX_SHAPES = /* @__PURE__ */ new Set([
  "rect",
  "squareRect",
  "proc",
  "process",
  "rectangle",
  "fr-rect",
  "subroutine",
  "subprocess",
  "subproc",
  "framed-rectangle",
  "lin-rect",
  "lined-rectangle",
  "lined-process",
  "lin-proc",
  "shaded-process",
  "tag-rect",
  "tagged-rectangle",
  "tag-proc",
  "tagged-process",
  "div-rect",
  "div-proc",
  "divided-rectangle",
  "divided-process",
  "win-pane",
  "window-pane",
  "internal-storage",
  "note",
  "square",
  "datastore",
  "data-store"
]);
var drawsItsBox = (node) => node.shape === void 0 || BOX_SHAPES.has(node.shape);
var SQUARE_EPS = 1e-6;
var MIN_CONTACT_LENGTH = 1;
function clipAxis(start, delta, [low, high], [from, to]) {
  if (Math.abs(delta) <= SQUARE_EPS) {
    return start > low && start < high ? [from, to] : void 0;
  }
  const a = (low - start) / delta;
  const b = (high - start) / delta;
  const t0 = Math.max(from, Math.min(a, b));
  const t1 = Math.min(to, Math.max(a, b));
  return t0 <= t1 ? [t0, t1] : void 0;
}
function firstContact(a, b, r) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const alongX = clipAxis(a.x, dx, [r.left, r.right], [0, 1]);
  const inside = alongX && clipAxis(a.y, dy, [r.top, r.bottom], alongX);
  if (!inside || (inside[1] - inside[0]) * Math.hypot(dx, dy) < MIN_CONTACT_LENGTH) {
    return void 0;
  }
  return { x: a.x + inside[0] * dx, y: a.y + inside[0] * dy };
}
function cropAtBox(points, rect, atStart) {
  const step = atStart ? -1 : 1;
  for (let i = atStart ? points.length - 1 : 0; points[i + step]; i += step) {
    const from = points[i];
    const to = points[i + step];
    if (sameX(from, to, SQUARE_EPS) || sameY(from, to, SQUARE_EPS)) {
      const contact = firstContact(from, to, rect);
      if (contact) {
        return atStart ? [contact, ...points.slice(i)] : [...points.slice(0, i + 1), contact];
      }
    }
  }
  return points;
}
function endsToCrop(edge, nodeByIdMap) {
  const src = nodeByIdMap.get(edge.start);
  const dst = nodeByIdMap.get(edge.end);
  if (src === dst || src?.isGroup || dst?.isGroup) {
    return void 0;
  }
  return { src, dst };
}
var hasLength = (points) => points.some((point, i) => {
  const before = points[i - 1];
  return before !== void 0 && !samePoint(point, before, SQUARE_EPS);
});
function cropEnds(points, src, dst) {
  const dstRect = dst && drawsItsBox(dst) ? rectOfNodeBounds(dst) : void 0;
  const toEnd = dstRect ? cropAtBox(points, dstRect, false) : points;
  const srcRect = src && drawsItsBox(src) ? rectOfNodeBounds(src) : void 0;
  return srcRect ? cropAtBox(toEnd, srcRect, true) : toEnd;
}
function cropEdgeEndsToShapes(edges, nodeByIdMap) {
  const originals = /* @__PURE__ */ new Map();
  for (const edge of edges) {
    if (edge.isLayoutOnly || !edge.points) continue;
    const ends = endsToCrop(edge, nodeByIdMap);
    if (!ends) continue;
    const points = cropEnds(edge.points, ends.src, ends.dst);
    if (points !== edge.points && hasLength(points)) {
      originals.set(edge, edge.points);
      edge.points = points;
    }
  }
  return originals;
}
var againstCorner = (p, r) => {
  const clear = CORNER_CLEARANCE - EPS2;
  return Math.min(Math.abs(p.x - r.left), Math.abs(p.x - r.right)) < clear && Math.min(Math.abs(p.y - r.top), Math.abs(p.y - r.bottom)) < clear;
};
var runsThrough = (points, rect) => points.some((p, i) => i > 0 && segmentBoundsOverlapRect(points[i - 1], p, rect));
function endsAgainstCorner(edge, points, nodeByIdMap) {
  const against = (id, point) => {
    const node = nodeByIdMap.get(id);
    const rect = node ? rectOfNodeBounds(node) : void 0;
    return rect !== void 0 && point !== void 0 && againstCorner(point, rect);
  };
  return against(edge.start, points[0]) || against(edge.end, points[points.length - 1]);
}
function revertUnsafeCrops(originals, nodeByIdMap) {
  const { realNodeRects, labelNodeRects } = collectNodeRectEntries(nodeByIdMap.values());
  const boxes = [...realNodeRects, ...labelNodeRects];
  for (const [edge, old] of originals) {
    const now = edge.points;
    if (endsAgainstCorner(edge, now, nodeByIdMap) || boxes.some(
      ({ id, rect }) => id !== edge.labelNodeId && runsThrough(now, rect) && !runsThrough(old, rect)
    )) {
      edge.points = old;
    }
  }
}
function restoreLabelledDetours(originals, nodeByIdMap) {
  for (const [edge, old] of originals) {
    const label = edge.labelNodeId && nodeByIdMap.get(edge.labelNodeId);
    const box = label && rectOfNodeBounds(label);
    if (box && !runsThrough(edge.points, box) && runsThrough(old, box)) {
      edge.points = old;
    }
  }
}

// core/src/layout/swimlane/direction/portSwap.ts
var EPS3 = 1e-6;
var MIN_PORT_SPACING = 8;
var PORT_SHIFT = MIN_PORT_SPACING;
var TRY_DELTAS = [0, PORT_SHIFT, -PORT_SHIFT, 2 * PORT_SHIFT, -2 * PORT_SHIFT];
function portSwapToLShape(edges, nodes) {
  const { nodeInfoById, realNodeRects } = collectRealNodeBounds(nodes);
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const pts = edge.points;
    if (!pts || pts.length < 4) {
      continue;
    }
    const route = classifyThreeSegmentRoute(dedupeConsecutivePoints(pts, EPS3), EPS3);
    if (!route) {
      continue;
    }
    const { p3 } = route;
    const isHVH = route.kind === "HVH";
    const nodePair = getNodePairGeometry(edge, nodeInfoById, EPS3);
    if (!nodePair) {
      continue;
    }
    const { srcId, dstId, srcInfo, dstInfo, collinearX, collinearY } = nodePair;
    if (collinearX || collinearY) {
      continue;
    }
    let newPts;
    const srcRect = srcInfo.rect;
    for (const delta of TRY_DELTAS) {
      let np0;
      let np1;
      let np2;
      if (isHVH) {
        const dstBelow = dstInfo.cy > srcInfo.cy;
        const newSrcY = dstBelow ? srcRect.bottom : srcRect.top;
        const newSrcX = srcInfo.cx + delta;
        if (newSrcX <= srcRect.left + EPS3 || newSrcX >= srcRect.right - EPS3) {
          continue;
        }
        np0 = { x: newSrcX, y: newSrcY };
        np1 = { x: newSrcX, y: p3.y };
        np2 = { x: p3.x, y: p3.y };
      } else {
        const dstEast = dstInfo.cx > srcInfo.cx;
        const newSrcX = dstEast ? srcRect.right : srcRect.left;
        const newSrcY = srcInfo.cy + delta;
        if (newSrcY <= srcRect.top + EPS3 || newSrcY >= srcRect.bottom - EPS3) {
          continue;
        }
        np0 = { x: newSrcX, y: newSrcY };
        np1 = { x: p3.x, y: newSrcY };
        np2 = { x: p3.x, y: p3.y };
      }
      const firstSegDegenerate = samePoint(np0, np1, EPS3);
      const secondSegDegenerate = samePoint(np1, np2, EPS3);
      if (firstSegDegenerate && secondSegDegenerate) {
        continue;
      }
      if (!firstSegDegenerate && segmentHitsAnyRect(np0, np1, realNodeRects, [srcId], 1)) {
        continue;
      }
      if (!secondSegDegenerate && segmentHitsAnyRect(np1, np2, realNodeRects, [dstId], 1)) {
        continue;
      }
      const firstSegConflicts = !firstSegDegenerate && segmentConflictsWithAnyEdge(np0, np1, edges, edge, {
        epsilon: EPS3,
        skipDegenerateOther: true
      });
      const secondSegConflicts = !secondSegDegenerate && segmentConflictsWithAnyEdge(np1, np2, edges, edge, {
        epsilon: EPS3,
        skipDegenerateOther: true
      });
      if (firstSegConflicts || secondSegConflicts) {
        continue;
      }
      if (firstSegDegenerate) {
        newPts = [np1, np2];
      } else if (secondSegDegenerate) {
        newPts = [np0, np1];
      } else {
        newPts = [np0, np1, np2];
      }
      break;
    }
    if (newPts) {
      edge.points = newPts;
    }
  }
}

// core/src/layout/swimlane/direction/terminalStub.ts
function collapseShortTerminalStub(edges, nodeByIdMap) {
  const MIN_STUB = 10;
  const EPS_LOCAL2 = 1e-3;
  const BUFFER = 2;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const rawPts = edge.points;
    if (!rawPts || rawPts.length < 4) {
      continue;
    }
    const pts = dedupeConsecutivePoints(rawPts, EPS_LOCAL2);
    if (pts.length < 4) {
      continue;
    }
    const nLast = pts.length - 1;
    const endPt = pts[nLast];
    const penultPt = pts[nLast - 1];
    const prevPt = pts[nLast - 2];
    const lastDx = endPt.x - penultPt.x;
    const lastDy = endPt.y - penultPt.y;
    const lastLen = Math.hypot(lastDx, lastDy);
    if (lastLen >= MIN_STUB || lastLen < EPS_LOCAL2) {
      continue;
    }
    const penultDx = penultPt.x - prevPt.x;
    const penultDy = penultPt.y - prevPt.y;
    const penultLen = Math.hypot(penultDx, penultDy);
    if (penultLen < EPS_LOCAL2) {
      continue;
    }
    const lastIsHoriz = isHorizontalSegment(penultPt, endPt, EPS_LOCAL2);
    const lastIsVert = isVerticalSegment(penultPt, endPt, EPS_LOCAL2);
    const penultIsHoriz = isHorizontalSegment(prevPt, penultPt, EPS_LOCAL2);
    const penultIsVert = isVerticalSegment(prevPt, penultPt, EPS_LOCAL2);
    if (!(lastIsHoriz && penultIsVert || lastIsVert && penultIsHoriz)) {
      continue;
    }
    const dstId = edge.end;
    const srcId = edge.start;
    const dst = dstId ? nodeByIdMap.get(dstId) : void 0;
    if (!dst) {
      continue;
    }
    const dstCx = dst.x ?? 0;
    const dstCy = dst.y ?? 0;
    const dstRect = rectOfNodeBounds(dst);
    if (!dstRect) {
      continue;
    }
    let newPrev;
    let newEnd;
    if (penultIsVert) {
      const approachFromBelow = penultDy < 0;
      newPrev = { x: dstCx, y: prevPt.y };
      newEnd = { x: dstCx, y: approachFromBelow ? dstRect.bottom : dstRect.top };
    } else {
      const approachFromLeft = penultDx > 0;
      newPrev = { x: prevPt.x, y: dstCy };
      newEnd = { x: approachFromLeft ? dstRect.right : dstRect.left, y: dstCy };
    }
    if (segmentHitsAnyRect(newPrev, newEnd, realNodeRects, dstId ? [dstId] : [], -BUFFER)) {
      continue;
    }
    if (segmentHitsAnyRect(newPrev, newEnd, labelRects, [], -BUFFER)) {
      continue;
    }
    if (srcId) {
      const src = nodeByIdMap.get(srcId);
      const srcRect = src ? rectOfNodeBounds(src) : void 0;
      if (srcRect && pointInsideRect(newPrev, srcRect, BUFFER)) {
        continue;
      }
    }
    const ownSegmentKey = (a, b) => `${a.x.toFixed(3)},${a.y.toFixed(3)}|${b.x.toFixed(3)},${b.y.toFixed(3)}`;
    const selfSegments = /* @__PURE__ */ new Set();
    for (let i = 0; i < pts.length - 1; i++) {
      selfSegments.add(ownSegmentKey(pts[i], pts[i + 1]));
    }
    const segmentCrossesOtherEdge = (from, to) => {
      for (const other of edges) {
        if (other === edge) {
          continue;
        }
        if (other.isLayoutOnly) {
          continue;
        }
        const oPts = other.points;
        if (!oPts || oPts.length < 2) {
          continue;
        }
        for (let i = 0; i < oPts.length - 1; i++) {
          const a = oPts[i];
          const b = oPts[i + 1];
          if (selfSegments.has(ownSegmentKey(a, b))) {
            continue;
          }
          if (orthogonalSegmentsStrictlyCross(from, to, a, b, EPS_LOCAL2)) {
            return true;
          }
        }
      }
      return false;
    };
    if (segmentCrossesOtherEdge(newPrev, newEnd)) {
      continue;
    }
    if (nLast - 3 >= 0) {
      const beforePrev = pts[nLast - 3];
      const endpointIds = [srcId, dstId].filter((id) => Boolean(id));
      if (segmentHitsAnyRect(beforePrev, newPrev, realNodeRects, endpointIds, -BUFFER)) {
        continue;
      }
      if (segmentCrossesOtherEdge(beforePrev, newPrev)) {
        continue;
      }
    }
    const head = pts.slice(0, nLast - 2);
    const newPts = [...head, newPrev, newEnd];
    edge.points = newPts;
    const labelId = edge.labelNodeId;
    if (labelId) {
      const labelNode = nodeByIdMap.get(labelId);
      if (labelNode) {
        const lw = labelNode.width ?? 0;
        const lh = labelNode.height ?? 0;
        if (lw > 0 && lh > 0) {
          let bestMidX;
          let bestMidY;
          let bestLen = -1;
          for (let i = 0; i < newPts.length - 1; i++) {
            const a = newPts[i];
            const b = newPts[i + 1];
            const segLen = Math.hypot(b.x - a.x, b.y - a.y);
            const isHoriz = sameY(a, b, EPS_LOCAL2);
            const isVert = sameX(a, b, EPS_LOCAL2);
            const fits = isHoriz && segLen >= lw + 2 || isVert && segLen >= lh + 2;
            if (!fits) {
              continue;
            }
            if (segLen > bestLen) {
              bestLen = segLen;
              bestMidX = (a.x + b.x) / 2;
              bestMidY = (a.y + b.y) / 2;
            }
          }
          if (bestMidX !== void 0 && bestMidY !== void 0) {
            labelNode.x = bestMidX;
            labelNode.y = bestMidY;
          }
        }
      }
    }
  }
}

// core/src/layout/swimlane/direction/crossingIndex.ts
function countBelow(values, limit, orEqual) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const mid = low + high >>> 1;
    const value = values[mid];
    if (value < limit || orEqual && value === limit) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}
var StabCounter = class {
  at;
  /** Fenwick nodes, 1-based: node `i` holds the spans `i - (i & -i) .. i - 1`. */
  from = [new Float64Array(0)];
  to = [new Float64Array(0)];
  constructor(spans) {
    const kept = spans.filter((s) => s.from < s.to && !Number.isNaN(s.at));
    kept.sort((a, b) => a.at - b.at);
    this.at = Float64Array.from(kept, (s) => s.at);
    for (let node = 1; node <= kept.length; node++) {
      const held = kept.slice(node - (node & -node), node);
      this.from.push(Float64Array.from(held, (s) => s.from).sort());
      this.to.push(Float64Array.from(held, (s) => s.to).sort());
    }
  }
  /** Of the first `end` spans, those with `from < through < to`. */
  below(end, through) {
    let count = 0;
    for (let node = end; node > 0; node -= node & -node) {
      count += countBelow(this.from[node], through, false) - countBelow(this.to[node], through, true);
    }
    return count;
  }
  count(after, before, through) {
    if (!(after < before)) {
      return 0;
    }
    const start = countBelow(this.at, after, true);
    const end = countBelow(this.at, before, false);
    return end > start ? this.below(end, through) - this.below(start, through) : 0;
  }
};
var COUNT_TABLE_START = 1024;
var MIX_A = 3432918353;
var MIX_B = 461845907;
var bitsOf = new Float64Array(1);
var wordsOf = new Uint32Array(bitsOf.buffer);
function mix(hash, value) {
  bitsOf[0] = value === 0 ? 0 : value;
  const low = Math.imul(hash ^ Math.imul(wordsOf[0], MIX_A), MIX_B);
  const high = Math.imul((low << 13 | low >>> 19) ^ Math.imul(wordsOf[1], MIX_A), MIX_B);
  return high << 13 | high >>> 19;
}
var CountTable = class {
  keys = new Float64Array(3 * COUNT_TABLE_START);
  /** The answer in each slot, or -1 for an empty slot. */
  counts = new Int32Array(COUNT_TABLE_START).fill(-1);
  used = 0;
  counter;
  constructor(counter) {
    this.counter = counter;
  }
  count(after, before, through) {
    if (hasNaN(after, before, through)) {
      return this.counter.count(after, before, through);
    }
    const slot = this.slotOf(after, before, through);
    const stored = this.counts[slot];
    if (stored !== -1) {
      return stored;
    }
    const count = this.counter.count(after, before, through);
    this.store(slot, after, before, through, count);
    return count;
  }
  /** The slot that holds the key, or the empty slot where it goes. */
  slotOf(after, before, through) {
    const mask = this.counts.length - 1;
    let slot = mix(mix(mix(0, after), before), through) & mask;
    while (this.counts[slot] !== -1 && !this.holds(slot, after, before, through)) {
      slot = slot + 1 & mask;
    }
    return slot;
  }
  holds(slot, after, before, through) {
    const k = 3 * slot;
    return this.keys[k] === after && this.keys[k + 1] === before && this.keys[k + 2] === through;
  }
  store(slot, after, before, through, count) {
    this.keys[3 * slot] = after;
    this.keys[3 * slot + 1] = before;
    this.keys[3 * slot + 2] = through;
    this.counts[slot] = count;
    if (++this.used * 2 > this.counts.length) {
      this.grow();
    }
  }
  /** Twice the slots, every answer moved to its slot there. */
  grow() {
    const { keys, counts } = this;
    this.keys = new Float64Array(2 * keys.length);
    this.counts = new Int32Array(2 * counts.length).fill(-1);
    for (let old = 0; old < counts.length; old++) {
      if (counts[old] !== -1) {
        const after = keys[3 * old];
        const before = keys[3 * old + 1];
        const through = keys[3 * old + 2];
        const slot = this.slotOf(after, before, through);
        this.keys[3 * slot] = after;
        this.keys[3 * slot + 1] = before;
        this.keys[3 * slot + 2] = through;
        this.counts[slot] = counts[old];
      }
    }
  }
};
var hasNaN = (a, b, c) => Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c);
function buildSegmentCrossingIndex(segments, epsilon) {
  const horizontal2 = [];
  const vertical2 = [];
  for (const { a, b, horizontal: isHorizontal } of segments) {
    if (isHorizontal) {
      horizontal2.push({
        at: a.y,
        from: Math.min(a.x, b.x) + epsilon,
        to: Math.max(a.x, b.x) - epsilon
      });
    } else {
      vertical2.push({
        at: a.x,
        from: Math.min(a.y, b.y) + epsilon,
        to: Math.max(a.y, b.y) - epsilon
      });
    }
  }
  const horizontals = new StabCounter(horizontal2);
  const verticals = new StabCounter(vertical2);
  const crossingVerticals = new CountTable(verticals);
  const crossingHorizontals = new CountTable(horizontals);
  return {
    count(queried) {
      let count = 0;
      for (const { a, b, horizontal: isHorizontal } of queried) {
        count += isHorizontal ? crossingVerticals.count(Math.min(a.x, b.x) + epsilon, Math.max(a.x, b.x) - epsilon, a.y) : crossingHorizontals.count(
          Math.min(a.y, b.y) + epsilon,
          Math.max(a.y, b.y) - epsilon,
          a.x
        );
      }
      return count;
    }
  };
}
function countSegmentCrossings(first, second, epsilon) {
  let count = 0;
  for (const one of first) {
    for (const other of second) {
      if (orthogonalSegmentsStrictlyCross(one.a, one.b, other.a, other.b, epsilon)) {
        count++;
      }
    }
  }
  return count;
}
function flaggedSegmentsCross(one, other, epsilon) {
  if (!(one.horizontal && other.vertical || one.vertical && other.horizontal)) {
    return false;
  }
  const horizontal2 = one.horizontal ? one : other;
  const vertical2 = one.horizontal ? other : one;
  return strictlyWithin(vertical2.a.x, horizontal2.a.x, horizontal2.b.x, epsilon) && strictlyWithin(horizontal2.a.y, vertical2.a.y, vertical2.b.y, epsilon);
}
var strictlyWithin = (value, a, b, epsilon) => value > Math.min(a, b) + epsilon && value < Math.max(a, b) - epsilon;
function countFlaggedSegmentCrossings(first, second, epsilon) {
  let count = 0;
  for (const one of first) {
    for (const other of second) {
      if (flaggedSegmentsCross(one, other, epsilon)) {
        count++;
      }
    }
  }
  return count;
}
function countCrossingsWithOthersUpTo(index, segments, own, epsilon, limit) {
  let count = 0;
  for (const segment of segments) {
    const one = [segment];
    count += index.count(one) - countFlaggedSegmentCrossings(one, own, epsilon);
    if (count > limit) {
      return count;
    }
  }
  return count;
}
var Sorted = class {
  keys;
  items;
  constructor(items, key) {
    this.items = items.filter((item) => !Number.isNaN(key(item)));
    this.items.sort((a, b) => key(a) - key(b));
    this.keys = Float64Array.from(this.items, key);
  }
  /** The items whose key is in `low .. high`, both ends included. */
  *within(low, high) {
    for (let i = countBelow(this.keys, low, false); i < this.keys.length; i++) {
      if (this.keys[i] > high) {
        return;
      }
      yield this.items[i];
    }
  }
  /** How many items `within(low, high)` yields. */
  countWithin(low, high) {
    return Math.max(0, countBelow(this.keys, high, true) - countBelow(this.keys, low, false));
  }
};
function shapesTouchAtBend(first, second, tolerance) {
  const touches = (bends, segments) => bends.some((bend) => segments.some((segment) => distanceToSegment(bend, segment) < tolerance));
  return touches(first.bends, second.touchSegments) || touches(second.bends, first.touchSegments);
}
var lineOf = (segment) => segment.horizontal ? segment.a.y : segment.a.x;
function buildTrackConflictIndex(routes2, { lineTolerance, minShared, touchTolerance }) {
  const segments = [];
  const bends = [];
  for (const [owner, shape] of routes2) {
    for (const value of shape.touchSegments) {
      segments.push({ owner, value });
    }
    for (const value of shape.bends) {
      bends.push({ owner, value });
    }
  }
  const horizontals = new Sorted(
    segments.filter((s) => s.value.horizontal),
    (s) => s.value.a.y
  );
  const verticals = new Sorted(
    segments.filter((s) => !s.value.horizontal),
    (s) => s.value.a.x
  );
  const bendsByX = new Sorted(bends, (bend) => bend.value.x);
  const bendsByY = new Sorted(bends, (bend) => bend.value.y);
  const lineReach = lineTolerance + 1;
  const touchReach = touchTolerance + 1;
  function* conflicting(path) {
    for (const segment of path.segments) {
      const line = lineOf(segment);
      const sameAxis = segment.horizontal ? horizontals : verticals;
      for (const other of sameAxis.within(line - lineReach, line + lineReach)) {
        if (sameAxisSegmentOverlapLength(segment, other.value, lineTolerance) >= minShared) {
          yield other.owner;
        }
      }
    }
    for (const bend of path.bends) {
      for (const other of horizontals.within(bend.y - touchReach, bend.y + touchReach)) {
        if (distanceToSegment(bend, other.value) < touchTolerance) {
          yield other.owner;
        }
      }
      for (const other of verticals.within(bend.x - touchReach, bend.x + touchReach)) {
        if (distanceToSegment(bend, other.value) < touchTolerance) {
          yield other.owner;
        }
      }
    }
    for (const segment of path.touchSegments) {
      const line = lineOf(segment);
      const near2 = segment.horizontal ? bendsByY : bendsByX;
      for (const other of near2.within(line - touchReach, line + touchReach)) {
        if (distanceToSegment(other.value, segment) < touchTolerance) {
          yield other.owner;
        }
      }
    }
  }
  return {
    conflicts(path, except, limit) {
      const found = /* @__PURE__ */ new Set();
      for (const owner of conflicting(path)) {
        if (owner !== except && found.add(owner).size >= limit) {
          break;
        }
      }
      return found;
    }
  };
}
function buildRectHitIndex(rects, buffer) {
  const byLeft = new Sorted([...rects], (entry) => entry.rect.left);
  const byTop = new Sorted([...rects], (entry) => entry.rect.top);
  const widest = Math.max(0, ...rects.map((entry) => entry.rect.right - entry.rect.left));
  const tallest = Math.max(0, ...rects.map((entry) => entry.rect.bottom - entry.rect.top));
  const reach = buffer + 1;
  return {
    hits(a, b, excludeIds) {
      const x = [Math.min(a.x, b.x) - widest - reach, Math.max(a.x, b.x) + reach];
      const y = [
        Math.min(a.y, b.y) - tallest - reach,
        Math.max(a.y, b.y) + reach
      ];
      const near2 = byLeft.countWithin(...x) <= byTop.countWithin(...y) ? byLeft.within(...x) : byTop.within(...y);
      for (const entry of near2) {
        if (!excludeIds.includes(entry.id) && segmentBoundsOverlapRect(a, b, entry.rect, buffer)) {
          return true;
        }
      }
      return false;
    }
  };
}
function buildSegmentLineIndex(segments) {
  const all = [...segments];
  const horizontals = new Sorted(
    all.filter((entry) => entry.segment.horizontal),
    (entry) => entry.segment.a.y
  );
  const verticals = new Sorted(
    all.filter((entry) => !entry.segment.horizontal),
    (entry) => entry.segment.a.x
  );
  return {
    sameAxisNear(segment, reach) {
      const line = lineOf(segment);
      return (segment.horizontal ? horizontals : verticals).within(line - reach, line + reach);
    }
  };
}
function countCrossingsPerRoute(segmentsOf, index, epsilon) {
  const byRoute = /* @__PURE__ */ new Map();
  let twice = 0;
  for (const [route, segments] of segmentsOf) {
    const count = index.count(segments) - countSegmentCrossings(segments, segments, epsilon);
    byRoute.set(route, count);
    twice += count;
  }
  return { byRoute, total: twice / 2 };
}

// core/src/layout/swimlane/pointKeys.ts
var PointKeys = class {
  digits;
  keys = /* @__PURE__ */ new Map();
  constructor(digits) {
    this.digits = digits;
  }
  key(x, y) {
    let byY = this.keys.get(x);
    if (!byY) {
      byY = /* @__PURE__ */ new Map();
      this.keys.set(x, byY);
    }
    let key = byY.get(y);
    if (key === void 0) {
      key = `${x.toFixed(this.digits)},${y.toFixed(this.digits)}`;
      byY.set(y, key);
    }
    return key;
  }
};

// core/src/layout/swimlane/direction/laneContainment.ts
var BAND_TOLERANCE = 0.5;
function sharedLaneBand(edge, laneModel, nodeByIdMap) {
  const startLane = edge.start ? laneModel.laneIdOf(edge.start) : null;
  const endLane = edge.end ? laneModel.laneIdOf(edge.end) : null;
  if (!startLane || startLane !== endLane) {
    return void 0;
  }
  const lane = nodeByIdMap.get(startLane);
  return lane ? rectOfNodeBounds(lane) : void 0;
}
function staysInsideBand(points, band) {
  return points.every(
    (point) => point.x >= band.left - BAND_TOLERANCE && point.x <= band.right + BAND_TOLERANCE && point.y >= band.top - BAND_TOLERANCE && point.y <= band.bottom + BAND_TOLERANCE
  );
}
var isFlat = (a, b) => Math.abs(a.y - b.y) < BAND_TOLERANCE;
var isUpright = (a, b) => Math.abs(a.x - b.x) < BAND_TOLERANCE;
var strictlyBetween2 = (value, a, b) => value > Math.min(a, b) + BAND_TOLERANCE && value < Math.max(a, b) - BAND_TOLERANCE;
function crossingOf(flat, upright) {
  const x = upright[0].x;
  const y = flat[0].y;
  return strictlyBetween2(x, flat[0].x, flat[1].x) && strictlyBetween2(y, upright[0].y, upright[1].y) ? { x, y } : void 0;
}
var crossesUpright = (flat, others) => others.some(
  (other) => other.some(
    (point, j) => j > 0 && isUpright(other[j - 1], point) && crossingOf(flat, [other[j - 1], point]) !== void 0
  )
);
function hopsStayInsideBand(route, others, band, hopRadius) {
  for (let i = 0; i < route.length - 1; i++) {
    const flat = [route[i], route[i + 1]];
    const hopTop = flat[0].y - hopRadius;
    if (isFlat(...flat) && hopTop < band.top - BAND_TOLERANCE && crossesUpright(flat, others)) {
      return false;
    }
  }
  return true;
}
function crossingPointsBetween(a, b) {
  const points = [];
  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < b.length - 1; j++) {
      const first = [a[i], a[i + 1]];
      const second = [b[j], b[j + 1]];
      let hit;
      if (isFlat(...first) && isUpright(...second)) {
        hit = crossingOf(first, second);
      } else if (isUpright(...first) && isFlat(...second)) {
        hit = crossingOf(second, first);
      }
      if (hit) {
        points.push(hit);
      }
    }
  }
  return points;
}

// core/src/layout/swimlane/direction/materializedGeometry.ts
var EPS_LOCAL = 1e-3;
var MIN_SHARED = 8;
var upperCaseDirection = (raw) => typeof raw === "string" ? raw.toUpperCase() : "";
var segmentsFor = orthogonalSegmentsForPoints;
var orthogonallyAligned = (a, b) => sameX(a, b, EPS_LOCAL) || sameY(a, b, EPS_LOCAL);
function separateSharedRenderedTerminalLanes(edges, nodeByIdMap) {
  const MIN_FACE_CLEARANCE = 16;
  const TRACK_SHIFT = 7;
  const rectIntersect = (node, point) => {
    const x = node.x ?? 0;
    const y = node.y ?? 0;
    const dx = point.x - x;
    const dy = point.y - y;
    let w = (node.width ?? 0) / 2;
    let h = (node.height ?? 0) / 2;
    if (Math.abs(dy) * w > Math.abs(dx) * h) {
      if (dy < 0) {
        h = -h;
      }
      return { x: x + (dy === 0 ? 0 : h * dx / dy), y: y + h };
    }
    if (dx < 0) {
      w = -w;
    }
    return { x: x + w, y: y + (dx === 0 ? 0 : w * dy / dx) };
  };
  const terminalLaneFor = (edge, atStart) => {
    const points = dedupeConsecutivePoints(edge.points ?? []);
    if (points.length < 2) {
      return void 0;
    }
    const nodeId = atStart ? edge.start : edge.end;
    const node = nodeId ? nodeByIdMap.get(nodeId) : void 0;
    const rect = node ? rectOfNodeBounds(node) : void 0;
    if (!node || !nodeId || !rect) {
      return void 0;
    }
    const endpoint = atStart ? points[0] : points[points.length - 1];
    const adjacent = atStart ? points[1] : points[points.length - 2];
    const boundary = rectIntersect(node, endpoint);
    let railEnd = endpoint;
    if (orthogonallyAligned(adjacent, boundary)) {
      railEnd = adjacent;
    }
    if (sameX(boundary, railEnd, EPS_LOCAL)) {
      return {
        edge,
        edgeId: String(edge.id ?? ""),
        nodeId,
        atStart,
        orientation: "V",
        coord: boundary.x,
        min: Math.min(boundary.y, railEnd.y),
        max: Math.max(boundary.y, railEnd.y),
        boundary,
        railEnd,
        rect
      };
    }
    if (sameY(boundary, railEnd, EPS_LOCAL)) {
      return {
        edge,
        edgeId: String(edge.id ?? ""),
        nodeId,
        atStart,
        orientation: "H",
        coord: boundary.y,
        min: Math.min(boundary.x, railEnd.x),
        max: Math.max(boundary.x, railEnd.x),
        boundary,
        railEnd,
        rect
      };
    }
    return void 0;
  };
  const projectedOverlapLength = (a, b) => Math.max(0, Math.min(a.max, b.max) - Math.max(a.min, b.min));
  const sameTerminalFace = (a, b) => {
    if (a.nodeId !== b.nodeId || a.orientation !== b.orientation) {
      return false;
    }
    if (a.orientation === "H") {
      const aOnHorizontalFace = Math.abs(a.boundary.x - a.rect.left) < 1 || Math.abs(a.boundary.x - a.rect.right) < 1;
      return aOnHorizontalFace && sameX(a.boundary, b.boundary, 1);
    }
    const aOnVerticalFace = Math.abs(a.boundary.y - a.rect.top) < 1 || Math.abs(a.boundary.y - a.rect.bottom) < 1;
    return aOnVerticalFace && sameY(a.boundary, b.boundary, 1);
  };
  const exactTerminalLaneConflict = (a, b) => {
    if (a.nodeId !== b.nodeId || a.orientation !== b.orientation) {
      return false;
    }
    const shared = projectedOverlapLength(a, b);
    return shared >= MIN_SHARED && Math.abs(a.coord - b.coord) < 0.5;
  };
  const nearTerminalLaneConflict = (a, b) => {
    if (a.nodeId !== b.nodeId || a.orientation !== b.orientation || a.orientation !== "H" || a.atStart === b.atStart) {
      return false;
    }
    const shared = projectedOverlapLength(a, b);
    if (shared < MIN_SHARED) {
      return false;
    }
    const faceSpan = a.rect.bottom - a.rect.top;
    if (shared < faceSpan || shared > 2 * faceSpan) {
      return false;
    }
    return sameTerminalFace(a, b) && Math.abs(a.coord - b.coord) < MIN_FACE_CLEARANCE;
  };
  const shiftedCandidate2 = (lane, shift) => {
    const points = dedupeConsecutivePoints(lane.edge.points ?? []);
    if (points.length < 2) {
      return void 0;
    }
    const shiftedBoundary = lane.orientation === "V" ? { x: lane.boundary.x + shift, y: lane.boundary.y } : { x: lane.boundary.x, y: lane.boundary.y + shift };
    const shiftedRailEnd = lane.orientation === "V" ? { x: lane.railEnd.x + shift, y: lane.railEnd.y } : { x: lane.railEnd.x, y: lane.railEnd.y + shift };
    const boundaryStaysOnSameFace = () => {
      if (Math.abs(lane.boundary.y - lane.rect.top) < 1 || Math.abs(lane.boundary.y - lane.rect.bottom) < 1) {
        return sameY(shiftedBoundary, lane.boundary, EPS_LOCAL) && shiftedBoundary.x >= lane.rect.left + 1 && shiftedBoundary.x <= lane.rect.right - 1;
      }
      if (Math.abs(lane.boundary.x - lane.rect.left) < 1 || Math.abs(lane.boundary.x - lane.rect.right) < 1) {
        return sameX(shiftedBoundary, lane.boundary, EPS_LOCAL) && shiftedBoundary.y >= lane.rect.top + 1 && shiftedBoundary.y <= lane.rect.bottom - 1;
      }
      return false;
    };
    if (!boundaryStaysOnSameFace()) {
      return void 0;
    }
    if (lane.atStart) {
      const railEndIsAdjacent2 = points.length > 1 && samePoint(points[1], lane.railEnd, EPS_LOCAL);
      const rest = points.slice(railEndIsAdjacent2 ? 2 : 1);
      const next = rest[0];
      if (next && !orthogonallyAligned(next, shiftedRailEnd)) {
        return void 0;
      }
      return [shiftedBoundary, shiftedRailEnd, ...rest];
    }
    const railEndIsAdjacent = points.length > 1 && samePoint(points[points.length - 2], lane.railEnd, EPS_LOCAL);
    const before = points.slice(0, railEndIsAdjacent ? -2 : -1);
    const previous = before[before.length - 1];
    if (previous && !orthogonallyAligned(previous, shiftedRailEnd)) {
      return void 0;
    }
    return [...before, shiftedRailEnd, shiftedBoundary];
  };
  const laneIsStraightCollinearConnector = (lane) => {
    const edge = lane.edge;
    const points = dedupeConsecutivePoints(edge.points ?? []);
    if (points.length !== 2) {
      return false;
    }
    const startId = edge.start;
    const endId = edge.end;
    const start = startId ? nodeByIdMap.get(startId) : void 0;
    const end = endId ? nodeByIdMap.get(endId) : void 0;
    if (!start || !end) {
      return false;
    }
    const startX = start.x ?? 0;
    const startY = start.y ?? 0;
    const endX = end.x ?? 0;
    const endY = end.y ?? 0;
    const [a, b] = points;
    return sameY(a, b, EPS_LOCAL) && Math.abs(startY - endY) < 1 && Math.abs(startX - endX) > 1 || sameX(a, b, EPS_LOCAL) && Math.abs(startX - endX) < 1 && Math.abs(startY - endY) > 1;
  };
  const shifts = [
    -TRACK_SHIFT,
    TRACK_SHIFT,
    -2 * TRACK_SHIFT,
    2 * TRACK_SHIFT,
    -3 * TRACK_SHIFT,
    3 * TRACK_SHIFT
  ];
  for (let iteration = 0; iteration < 8; iteration++) {
    const lanes = edges.flatMap(
      (edge) => edge.isLayoutOnly ? [] : [terminalLaneFor(edge, true), terminalLaneFor(edge, false)]
    ).filter((lane) => Boolean(lane));
    let fixed = false;
    for (let i = 0; i < lanes.length && !fixed; i++) {
      for (let j = i + 1; j < lanes.length && !fixed; j++) {
        const first = lanes[i];
        const second = lanes[j];
        if (first.edge === second.edge || !(exactTerminalLaneConflict(first, second) || nearTerminalLaneConflict(first, second))) {
          continue;
        }
        const fixingNearConflict = !exactTerminalLaneConflict(first, second);
        const candidates = [first, second].sort((a, b) => {
          const aPreservesStraight = laneIsStraightCollinearConnector(a);
          const bPreservesStraight = laneIsStraightCollinearConnector(b);
          if (aPreservesStraight !== bPreservesStraight) {
            return Number(aPreservesStraight) - Number(bPreservesStraight);
          }
          return Number(!b.atStart) - Number(!a.atStart);
        });
        for (const lane of candidates) {
          for (const shift of shifts) {
            const candidate = shiftedCandidate2(lane, shift);
            if (!candidate) {
              continue;
            }
            const nextLane = terminalLaneFor({ ...lane.edge, points: candidate }, lane.atStart);
            if (!nextLane || lanes.some(
              (other) => other.edge !== lane.edge && (exactTerminalLaneConflict(nextLane, other) || fixingNearConflict && nearTerminalLaneConflict(nextLane, other))
            )) {
              continue;
            }
            lane.edge.points = candidate;
            fixed = true;
            break;
          }
          if (fixed) {
            break;
          }
        }
      }
    }
    if (!fixed) {
      return;
    }
  }
}
function collapseRedundantRectangularDoglegs(edges, nodeByIdMap) {
  const BUFFER = 2;
  const MAX_ITERATIONS = 8;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  const candidateIsSafe = (edge, candidate) => {
    const sourceId = edge.start;
    const targetId = edge.end;
    const candidateSegments = segmentsFor(candidate);
    if (candidateSegments.length !== candidate.length - 1) {
      return false;
    }
    const endpointIds = [sourceId, targetId].filter((id) => Boolean(id));
    for (const segment of candidateSegments) {
      if (segmentHitsAnyRect(segment.a, segment.b, realNodeRects, endpointIds, -BUFFER)) {
        return false;
      }
      if (segmentHitsAnyRect(segment.a, segment.b, labelRects, [], -BUFFER)) {
        return false;
      }
    }
    for (const other of edges) {
      if (other === edge || other.isLayoutOnly) {
        continue;
      }
      const otherPoints = other.points;
      if (!otherPoints || otherPoints.length < 2) {
        continue;
      }
      for (const candidateSegment of candidateSegments) {
        for (const otherSegment of segmentsFor(dedupeConsecutivePoints(otherPoints))) {
          if (sameAxisSegmentOverlapLength(candidateSegment, otherSegment, 0.5) >= MIN_SHARED) {
            return false;
          }
          if (orthogonalSegmentsStrictlyCross(
            candidateSegment.a,
            candidateSegment.b,
            otherSegment.a,
            otherSegment.b,
            EPS_LOCAL
          )) {
            return false;
          }
        }
      }
    }
    return true;
  };
  const withoutDogleg = (points, i) => {
    if (i + 4 >= points.length) {
      return void 0;
    }
    const p0 = points[i];
    const p1 = points[i + 1];
    const p2 = points[i + 2];
    const p3 = points[i + 3];
    const p4 = points[i + 4];
    const terminalVerticalDogleg = isHorizontalSegment(p0, p1) && isVerticalSegment(p1, p2) && isHorizontalSegment(p2, p3) && isVerticalSegment(p3, p4) && sameX(p0, p3, EPS_LOCAL) && sameX(p0, p4, EPS_LOCAL) && sameX(p1, p2, EPS_LOCAL) && (p1.x - p0.x) * (p3.x - p2.x) < 0;
    const terminalHorizontalDogleg = isVerticalSegment(p0, p1) && isHorizontalSegment(p1, p2) && isVerticalSegment(p2, p3) && isHorizontalSegment(p3, p4) && sameY(p0, p3, EPS_LOCAL) && sameY(p0, p4, EPS_LOCAL) && sameY(p1, p2, EPS_LOCAL) && (p1.y - p0.y) * (p3.y - p2.y) < 0;
    if (terminalVerticalDogleg || terminalHorizontalDogleg) {
      return dedupeConsecutivePoints([...points.slice(0, i + 1), p4, ...points.slice(i + 5)]);
    }
    if (i + 5 >= points.length) {
      return void 0;
    }
    const p5 = points[i + 5];
    const verticalDogleg = isVerticalSegment(p0, p1) && isHorizontalSegment(p1, p2) && isVerticalSegment(p2, p3) && isHorizontalSegment(p3, p4) && isVerticalSegment(p4, p5) && sameX(p0, p4, EPS_LOCAL) && sameX(p0, p5, EPS_LOCAL) && sameX(p2, p3, EPS_LOCAL) && (p2.x - p1.x) * (p4.x - p3.x) < 0;
    const horizontalDogleg = isHorizontalSegment(p0, p1) && isVerticalSegment(p1, p2) && isHorizontalSegment(p2, p3) && isVerticalSegment(p3, p4) && isHorizontalSegment(p4, p5) && sameY(p0, p4, EPS_LOCAL) && sameY(p0, p5, EPS_LOCAL) && sameY(p2, p3, EPS_LOCAL) && (p2.y - p1.y) * (p4.y - p3.y) < 0;
    if (!verticalDogleg && !horizontalDogleg) {
      return void 0;
    }
    return dedupeConsecutivePoints([...points.slice(0, i + 1), p5, ...points.slice(i + 6)]);
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    let fixed = false;
    for (const edge of edges) {
      if (edge.isLayoutOnly) {
        continue;
      }
      const points = dedupeConsecutivePoints(edge.points ?? []);
      for (let i = 0; i <= points.length - 5; i++) {
        const candidate = withoutDogleg(points, i);
        if (!candidate || !candidateIsSafe(edge, candidate)) {
          continue;
        }
        edge.points = candidate;
        fixed = true;
        break;
      }
      if (fixed) {
        break;
      }
    }
    if (!fixed) {
      return;
    }
  }
}
function liftObstacleHuggingSameSideRails(edges, nodeByIdMap) {
  const BUFFER = 2;
  const CLEARANCE = 20;
  const MAX_ITERATIONS = 8;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  const pointsFor = (edge, replacementEdge, replacement) => dedupeConsecutivePoints(
    edge === replacementEdge ? replacement ?? [] : edge.points ?? []
  );
  const strictCrossingCount = (replacementEdge, replacement) => {
    let count = 0;
    for (let i = 0; i < visibleEdges.length; i++) {
      const firstSegments = segmentsFor(pointsFor(visibleEdges[i], replacementEdge, replacement));
      for (let j = i + 1; j < visibleEdges.length; j++) {
        const secondSegments = segmentsFor(
          pointsFor(visibleEdges[j], replacementEdge, replacement)
        );
        for (const firstSegment of firstSegments) {
          for (const secondSegment of secondSegments) {
            if (orthogonalSegmentsStrictlyCross(
              firstSegment.a,
              firstSegment.b,
              secondSegment.a,
              secondSegment.b,
              EPS_LOCAL
            )) {
              count++;
            }
          }
        }
      }
    }
    return count;
  };
  const middleRail = (points) => {
    const segments = segmentsFor(points);
    if (segments.length !== 3) {
      return void 0;
    }
    const middle = segments[1];
    if (segments[0].horizontal === middle.horizontal || segments[2].horizontal === middle.horizontal) {
      return void 0;
    }
    return {
      index: middle.index,
      horizontal: middle.horizontal,
      vertical: middle.vertical,
      segment: middle
    };
  };
  const blockingRectsFor = (edge, rail) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    return realNodeRects.filter((entry) => {
      if (endpointIds.includes(entry.id)) {
        return false;
      }
      const rect = entry.rect;
      if (rail.horizontal) {
        const xOverlap = overlapLength(rail.a.x, rail.b.x, rect.left, rect.right);
        return xOverlap >= MIN_SHARED && rail.a.y >= rect.top - BUFFER && rail.a.y <= rect.bottom + BUFFER;
      }
      const yOverlap = overlapLength(rail.a.y, rail.b.y, rect.top, rect.bottom);
      return yOverlap >= MIN_SHARED && rail.a.x >= rect.left - BUFFER && rail.a.x <= rect.right + BUFFER;
    });
  };
  const candidateByMovingRail = (points, rail, coord) => {
    const candidate = points.map((point) => ({ ...point }));
    if (rail.horizontal) {
      candidate[rail.index].y = coord;
      candidate[rail.index + 1].y = coord;
    } else if (rail.vertical) {
      candidate[rail.index].x = coord;
      candidate[rail.index + 1].x = coord;
    } else {
      return void 0;
    }
    const simplified = simplifyPolyline(dedupeConsecutivePoints(candidate));
    return segmentsFor(simplified).length === simplified.length - 1 ? simplified : void 0;
  };
  const candidateIsSafe = (edge, candidate, currentCrossings) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    const candidateSegments = segmentsFor(candidate);
    if (candidateSegments.length !== candidate.length - 1) {
      return false;
    }
    for (const segment of candidateSegments) {
      if (segmentHitsAnyRect(segment.a, segment.b, realNodeRects, endpointIds, -BUFFER)) {
        return false;
      }
      if (segmentHitsAnyRect(segment.a, segment.b, labelRects, [], -BUFFER)) {
        return false;
      }
    }
    for (const other of visibleEdges) {
      if (other === edge) {
        continue;
      }
      for (const candidateSegment of candidateSegments) {
        for (const otherSegment of segmentsFor(pointsFor(other))) {
          if (sameAxisSegmentOverlapLength(candidateSegment, otherSegment, 0.5) >= MIN_SHARED) {
            return false;
          }
        }
      }
    }
    return strictCrossingCount(edge, candidate) <= currentCrossings;
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    const currentCrossings = strictCrossingCount();
    let fixed = false;
    for (const edge of visibleEdges) {
      const points = pointsFor(edge);
      const rail = middleRail(points);
      if (!rail) {
        continue;
      }
      const blockers2 = blockingRectsFor(edge, rail.segment);
      if (blockers2.length === 0) {
        continue;
      }
      const coords = rail.horizontal ? [
        Math.min(...blockers2.map((entry) => entry.rect.top)) - CLEARANCE,
        Math.max(...blockers2.map((entry) => entry.rect.bottom)) + CLEARANCE
      ] : [
        Math.min(...blockers2.map((entry) => entry.rect.left)) - CLEARANCE,
        Math.max(...blockers2.map((entry) => entry.rect.right)) + CLEARANCE
      ];
      for (const coord of coords) {
        const candidate = candidateByMovingRail(points, rail.segment, coord);
        if (!candidate || !candidateIsSafe(edge, candidate, currentCrossings)) {
          continue;
        }
        edge.points = candidate;
        fixed = true;
        break;
      }
      if (fixed) {
        break;
      }
    }
    if (!fixed) {
      return;
    }
  }
}
function liftRailsOffForeignEdgeLabels(edges, nodeByIdMap) {
  const BUFFER = 2;
  const CLEARANCE = EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE;
  const { realNodeRects, labelNodeRects } = collectNodeRectEntries(nodeByIdMap.values());
  if (labelNodeRects.length === 0) {
    return;
  }
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  const pointsFor = (edge) => dedupeConsecutivePoints(edge.points ?? []);
  const segmentsByEdge = new Map(visibleEdges.map((edge) => [edge, segmentsFor(pointsFor(edge))]));
  const othersOf = (edge) => visibleEdges.filter((other) => other !== edge).map((other) => segmentsByEdge.get(other));
  const crossingsOf = (own, others) => {
    let count = 0;
    for (const segments of others) {
      for (const a of own) {
        for (const b of segments) {
          if (orthogonalSegmentsStrictlyCross(a.a, a.b, b.a, b.b, EPS_LOCAL)) {
            count++;
          }
        }
      }
    }
    return count;
  };
  const railHugsRect = (rail, rect) => rail.horizontal ? overlapLength(rail.a.x, rail.b.x, rect.left, rect.right) >= MIN_SHARED && rail.a.y >= rect.top - BUFFER && rail.a.y <= rect.bottom + BUFFER : overlapLength(rail.a.y, rail.b.y, rect.top, rect.bottom) >= MIN_SHARED && rail.a.x >= rect.left - BUFFER && rail.a.x <= rect.right + BUFFER;
  const step = (from, to) => {
    const sign = (d) => Math.abs(d) < EPS_LOCAL ? 0 : Math.sign(d);
    return `${sign(to.x - from.x)},${sign(to.y - from.y)}`;
  };
  const keepsTerminalLegs = (points, candidate) => step(points[0], points[1]) === step(candidate[0], candidate[1]) && step(points.at(-2), points.at(-1)) === step(candidate.at(-2), candidate.at(-1));
  const candidateIsSafe = (edge, candidateSegments, others) => {
    const ownLabel = edge.labelNodeId ? [edge.labelNodeId] : [];
    const last = candidateSegments.length - 1;
    for (const [i, segment] of candidateSegments.entries()) {
      const ends = [i === 0 && edge.start, i === last && edge.end].filter(
        (id) => Boolean(id)
      );
      if (segmentHitsAnyRect(segment.a, segment.b, realNodeRects, ends, -BUFFER) || segmentHitsAnyRect(segment.a, segment.b, labelNodeRects, ownLabel, -BUFFER)) {
        return false;
      }
    }
    for (const segments of others) {
      for (const a of candidateSegments) {
        for (const b of segments) {
          if (sameAxisSegmentOverlapLength(a, b, 0.5) >= MIN_SHARED) {
            return false;
          }
        }
      }
    }
    return true;
  };
  let rails = 1;
  for (const segments of segmentsByEdge.values()) {
    rails += Math.max(0, segments.length - 2);
  }
  for (let iteration = 0; iteration < rails; iteration++) {
    let fixed = false;
    for (const edge of visibleEdges) {
      const points = pointsFor(edge);
      const segments = segmentsByEdge.get(edge);
      if (segments.length !== points.length - 1 || segments.length < 3) {
        continue;
      }
      for (const rail of segments.slice(1, -1)) {
        const label = labelNodeRects.find(
          (entry) => entry.id !== edge.labelNodeId && railHugsRect(rail, entry.rect)
        );
        if (!label) {
          continue;
        }
        const coord = rail.horizontal ? rail.a.y : rail.a.x;
        const [low, high] = rail.horizontal ? [label.rect.top, label.rect.bottom] : [label.rect.left, label.rect.right];
        const coords = [low - CLEARANCE, high + CLEARANCE].sort(
          (a, b) => Math.abs(a - coord) - Math.abs(b - coord)
        );
        const others = othersOf(edge);
        const crossings = crossingsOf(segments, others);
        for (const next of coords) {
          const moved = points.map((point) => ({ ...point }));
          for (const i of [rail.index, rail.index + 1]) {
            moved[i] = rail.horizontal ? { ...moved[i], y: next } : { ...moved[i], x: next };
          }
          const candidate = simplifyPolyline(dedupeConsecutivePoints(moved));
          const candidateSegments = segmentsFor(candidate);
          if (candidateSegments.length === candidate.length - 1 && keepsTerminalLegs(points, candidate) && candidateIsSafe(edge, candidateSegments, others) && crossingsOf(candidateSegments, others) <= crossings) {
            edge.points = candidate;
            segmentsByEdge.set(edge, candidateSegments);
            fixed = true;
            break;
          }
        }
        if (fixed) {
          break;
        }
      }
      if (fixed) {
        break;
      }
    }
    if (!fixed) {
      return;
    }
  }
}
var LANE_TITLE_CLEARANCE = 4;
function validTitleRect(node) {
  const rect = node.groupTitleRect;
  if (!rect || !Number.isFinite(rect.left) || !Number.isFinite(rect.right) || !Number.isFinite(rect.top) || !Number.isFinite(rect.bottom) || rect.right <= rect.left || rect.bottom <= rect.top) {
    return void 0;
  }
  return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
}
function validLaneSize(pos, extent2) {
  return typeof pos === "number" && typeof extent2 === "number" && Number.isFinite(pos) && Number.isFinite(extent2) && extent2 > 0;
}
function validLaneTitle(node, isLeft) {
  const rect = validTitleRect(node);
  if (!rect) return void 0;
  const ok = isLeft ? validLaneSize(node.x, node.width) : validLaneSize(node.y, node.height);
  if (!ok) return void 0;
  const w = rect.right - rect.left;
  const h = rect.bottom - rect.top;
  const [cross, primary] = isLeft ? [w, h] : [h, w];
  return cross > 0 && primary >= cross ? rect : void 0;
}
function collectLaneTitles(nodeByIdMap, layoutDirection, side) {
  const nodes = [...nodeByIdMap.values()];
  const laneModel = buildLaneModel(nodes);
  const isLeft = side === "left";
  const out = [];
  for (const node of nodes) {
    if (!laneModel.isLane(node.id)) continue;
    const direction = upperCaseDirection(node.direction ?? layoutDirection);
    const isHorizontal = direction === "LR" || direction === "RL";
    if (isHorizontal !== isLeft) continue;
    const rect = validLaneTitle(node, isLeft);
    if (rect) out.push({ node, rect });
  }
  return out;
}
function horizontalSegmentIntersectsTitle(segment, rect) {
  if (!segment.horizontal) return false;
  const y = segment.a.y;
  if (y < rect.top - EPS_LOCAL || y > rect.bottom + EPS_LOCAL) return false;
  return overlapLength(segment.a.x, segment.b.x, rect.left, rect.right) >= MIN_SHARED;
}
function verticalSegmentIntersectsTitle(segment, rect) {
  if (!segment.vertical) return false;
  const x = segment.a.x;
  if (x < rect.left - EPS_LOCAL || x > rect.right + EPS_LOCAL) return false;
  return overlapLength(segment.a.y, segment.b.y, rect.top, rect.bottom) >= MIN_SHARED;
}
function maxTitleBandShift(edges, lanes, shiftFor) {
  let maxDelta = 0;
  for (const edge of edges) {
    if (edge.isLayoutOnly) continue;
    const points = dedupeConsecutivePoints(edge.points ?? []);
    for (const segment of segmentsFor(points)) {
      for (const lane of lanes) {
        const delta = shiftFor(segment, lane.rect);
        if (delta > maxDelta) maxDelta = delta;
      }
    }
  }
  return maxDelta;
}
function liftTopLaneTitleBandsAboveRails(edges, nodeByIdMap, layoutDirection) {
  const lanes = collectLaneTitles(nodeByIdMap, layoutDirection, "top");
  if (lanes.length === 0) return;
  const topDelta = maxTitleBandShift(
    edges,
    lanes,
    (segment, rect) => horizontalSegmentIntersectsTitle(segment, rect) ? rect.bottom - segment.a.y + LANE_TITLE_CLEARANCE : 0
  );
  if (topDelta <= EPS_LOCAL) return;
  for (const lane of lanes) {
    const y = lane.node.y;
    const height = lane.node.height;
    if (typeof y !== "number" || typeof height !== "number") continue;
    lane.node.y = y - topDelta / 2;
    lane.node.height = height + topDelta;
    lane.node.groupTitleRect = {
      ...lane.rect,
      top: lane.rect.top - topDelta,
      bottom: lane.rect.bottom - topDelta
    };
  }
}
function leftTitleShiftFor(segment, rect) {
  if (verticalSegmentIntersectsTitle(segment, rect)) {
    return rect.right - segment.a.x + LANE_TITLE_CLEARANCE;
  }
  if (horizontalSegmentIntersectsTitle(segment, rect)) {
    return rect.right - Math.min(segment.a.x, segment.b.x) + LANE_TITLE_CLEARANCE;
  }
  return 0;
}
function shiftLeftLaneTitleBandsLeftOfRails(edges, nodeByIdMap, layoutDirection) {
  const lanes = collectLaneTitles(nodeByIdMap, layoutDirection, "left");
  if (lanes.length === 0) return;
  const leftDelta = maxTitleBandShift(edges, lanes, leftTitleShiftFor);
  if (leftDelta <= EPS_LOCAL) return;
  for (const lane of lanes) {
    const x = lane.node.x;
    const width = lane.node.width;
    if (typeof x !== "number" || typeof width !== "number") continue;
    lane.node.x = x - leftDelta / 2;
    lane.node.width = width + leftDelta;
    lane.node.groupTitleRect = {
      ...lane.rect,
      left: lane.rect.left - leftDelta,
      right: lane.rect.right - leftDelta
    };
  }
}
function indexRoutes(visibleEdges) {
  const points = new Map(
    visibleEdges.map(
      (edge) => [edge, dedupeConsecutivePoints(edge.points ?? [])]
    )
  );
  const segments = new Map(
    visibleEdges.map((edge) => [edge, segmentsFor(points.get(edge))])
  );
  const crossings = buildSegmentCrossingIndex([...segments.values()].flat(), EPS_LOCAL);
  const bends = new Map(
    visibleEdges.map((edge) => [edge, countOrthogonalBends(points.get(edge))])
  );
  return {
    points,
    segments,
    crossings,
    lines: buildSegmentLineIndex(
      visibleEdges.flatMap((owner) => segments.get(owner).map((segment) => ({ owner, segment })))
    ),
    bends,
    totalBends: [...bends.values()].reduce((sum, count) => sum + count, 0),
    ...countCrossingsPerRoute(segments, crossings, EPS_LOCAL)
  };
}
function swapDestinationTerminalTailsToReduceCrossings(edges, nodeByIdMap) {
  const BUFFER = 2;
  const MAX_ITERATIONS = 4;
  const { realNodeRects } = collectNodeRectEntries(nodeByIdMap.values());
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  let round = indexRoutes(visibleEdges);
  const replacementPointsFor = (edge) => round.points.get(edge) ?? [];
  const terminalTailFor = (edge) => {
    const points = replacementPointsFor(edge);
    if (points.length < 4) {
      return void 0;
    }
    const tailStart = points[points.length - 2];
    const terminal = points[points.length - 1];
    if (!isHorizontalSegment(tailStart, terminal, EPS_LOCAL) && !isVerticalSegment(tailStart, terminal, EPS_LOCAL)) {
      return void 0;
    }
    return { tailStart, terminal };
  };
  const candidateWithDestinationTail = (edge, tail) => {
    const points = replacementPointsFor(edge);
    if (points.length < 3) {
      return void 0;
    }
    const start = points[0];
    const firstTurn = points[1];
    let connector;
    if (isHorizontalSegment(start, firstTurn, EPS_LOCAL)) {
      connector = { x: firstTurn.x, y: tail.tailStart.y };
    } else if (isVerticalSegment(start, firstTurn, EPS_LOCAL)) {
      connector = { x: tail.tailStart.x, y: firstTurn.y };
    } else {
      return void 0;
    }
    const candidate = simplifyPolyline(
      dedupeConsecutivePoints([start, firstTurn, connector, tail.tailStart, tail.terminal])
    );
    return segmentsFor(candidate).length === candidate.length - 1 ? candidate : void 0;
  };
  const pathHasNodeHit = (edge, path) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    const segments = segmentsFor(path);
    const destination = realNodeRects.filter(
      (entry) => entry.id === edge.end
    );
    for (const [index, segment] of segments.entries()) {
      if (segmentHitsAnyRect(segment.a, segment.b, realNodeRects, endpointIds, -BUFFER)) {
        return true;
      }
      if (index < segments.length - 1 && segmentHitsAnyRect(segment.a, segment.b, destination, [], -BUFFER)) {
        return true;
      }
    }
    return false;
  };
  const sharesTrack = (first, second) => sameAxisSegmentOverlapLength(first, second, 0.5) >= MIN_SHARED;
  const pathHasSharedTrack = ([edge, path], [partner, partnerPath]) => {
    const partnerSegments = segmentsFor(dedupeConsecutivePoints(partnerPath));
    return segmentsFor(path).some(
      (segment) => partnerSegments.some((other) => sharesTrack(segment, other)) || [...round.lines.sameAxisNear(segment, 1)].some(
        ({ owner, segment: other }) => owner !== edge && owner !== partner && sharesTrack(segment, other)
      )
    );
  };
  const candidateIsSafe = (replacement, partner) => !pathHasNodeHit(replacement[0], replacement[1]) && !pathHasSharedTrack(replacement, partner);
  const crossingsAmongOthers = (segments, excluded) => round.crossings.count(segments) - excluded.reduce(
    (sum, edge) => sum + countSegmentCrossings(segments, round.segments.get(edge), EPS_LOCAL),
    0
  );
  const scoreSwap = ([first, firstPoints], [second, secondPoints]) => {
    const firstSegments = segmentsFor(dedupeConsecutivePoints(firstPoints));
    const secondSegments = segmentsFor(dedupeConsecutivePoints(secondPoints));
    const pair = [first, second];
    const kept = round.total - (round.byRoute.get(first) + round.byRoute.get(second)) + countSegmentCrossings(round.segments.get(first), round.segments.get(second), EPS_LOCAL);
    return {
      crossings: kept + crossingsAmongOthers(firstSegments, pair) + crossingsAmongOthers(secondSegments, pair) + countSegmentCrossings(firstSegments, secondSegments, EPS_LOCAL),
      bends: round.totalBends - round.bends.get(first) - round.bends.get(second) + countOrthogonalBends(dedupeConsecutivePoints(firstPoints)) + countOrthogonalBends(dedupeConsecutivePoints(secondPoints))
    };
  };
  const edgesByDestination = () => {
    const result = /* @__PURE__ */ new Map();
    for (const edge of visibleEdges) {
      const dstId = edge.end;
      if (!dstId || !nodeByIdMap.has(dstId)) {
        continue;
      }
      const points = replacementPointsFor(edge);
      if (points.length < 4) {
        continue;
      }
      const bucket = result.get(dstId) ?? [];
      bucket.push(edge);
      result.set(dstId, bucket);
    }
    return result;
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    if (iteration > 0) {
      round = indexRoutes(visibleEdges);
    }
    const currentCrossings = round.total;
    if (currentCrossings === 0) {
      return;
    }
    const currentBends = round.totalBends;
    let bestReplacements;
    let bestCrossings = currentCrossings;
    let bestBends = currentBends;
    for (const destinationEdges of edgesByDestination().values()) {
      for (let i = 0; i < destinationEdges.length; i++) {
        for (let j = i + 1; j < destinationEdges.length; j++) {
          const first = destinationEdges[i];
          const second = destinationEdges[j];
          const firstTail = terminalTailFor(first);
          const secondTail = terminalTailFor(second);
          if (!firstTail || !secondTail) {
            continue;
          }
          const firstCandidate = candidateWithDestinationTail(first, secondTail);
          const secondCandidate = candidateWithDestinationTail(second, firstTail);
          if (!firstCandidate || !secondCandidate) {
            continue;
          }
          const replacements = /* @__PURE__ */ new Map([
            [first, firstCandidate],
            [second, secondCandidate]
          ]);
          if (!candidateIsSafe([first, firstCandidate], [second, secondCandidate]) || !candidateIsSafe([second, secondCandidate], [first, firstCandidate])) {
            continue;
          }
          const { crossings: candidateCrossings, bends: candidateBends } = scoreSwap(
            [first, firstCandidate],
            [second, secondCandidate]
          );
          if (candidateCrossings >= currentCrossings) {
            continue;
          }
          if (candidateCrossings > bestCrossings || candidateCrossings === bestCrossings && candidateBends >= bestBends) {
            continue;
          }
          bestReplacements = replacements;
          bestCrossings = candidateCrossings;
          bestBends = candidateBends;
        }
      }
    }
    if (!bestReplacements) {
      return;
    }
    for (const [edge, points] of bestReplacements) {
      edge.points = points;
    }
  }
}
function reassignCrossingExternalRailChannels(edges, nodeByIdMap) {
  const BUFFER = 2;
  const RAIL_CHANNEL_GAP = 12;
  const MAX_ITERATIONS = 4;
  const MAX_EXHAUSTIVE_COMPONENT = 6;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  const nodeHits = buildRectHitIndex(realNodeRects, BUFFER);
  const labelHits = buildRectHitIndex(labelRects, BUFFER);
  const startRound = () => indexRoutes(visibleEdges);
  let round = startRound();
  const replacementPointsFor = (edge) => round.points.get(edge) ?? [];
  const endpointRectsFor = (edge) => {
    const srcId = edge.start;
    const dstId = edge.end;
    const srcNode = srcId ? nodeByIdMap.get(srcId) : void 0;
    const dstNode = dstId ? nodeByIdMap.get(dstId) : void 0;
    const src = srcNode ? rectOfNodeBounds(srcNode) : void 0;
    const dst = dstNode ? rectOfNodeBounds(dstNode) : void 0;
    return src && dst ? { src, dst } : void 0;
  };
  const externalRailForSegment = (edge, points, segment) => {
    if (segment.index <= 0 || segment.index + 1 >= points.length - 1) {
      return void 0;
    }
    const endpointRects = endpointRectsFor(edge);
    if (!endpointRects) {
      return void 0;
    }
    if (segment.vertical) {
      const coord = segment.a.x;
      const leftBound = Math.min(endpointRects.src.left, endpointRects.dst.left);
      const rightBound = Math.max(endpointRects.src.right, endpointRects.dst.right);
      const side = coord < leftBound - EPS_LOCAL ? "left" : coord > rightBound + EPS_LOCAL ? "right" : void 0;
      if (!side) {
        return void 0;
      }
      return {
        edge,
        points,
        segmentIndex: segment.index,
        axis: "vertical",
        side,
        coord,
        min: Math.min(segment.a.y, segment.b.y),
        max: Math.max(segment.a.y, segment.b.y)
      };
    }
    if (segment.horizontal) {
      const coord = segment.a.y;
      const topBound = Math.min(endpointRects.src.top, endpointRects.dst.top);
      const bottomBound = Math.max(endpointRects.src.bottom, endpointRects.dst.bottom);
      const side = coord < topBound - EPS_LOCAL ? "top" : coord > bottomBound + EPS_LOCAL ? "bottom" : void 0;
      if (!side) {
        return void 0;
      }
      return {
        edge,
        points,
        segmentIndex: segment.index,
        axis: "horizontal",
        side,
        coord,
        min: Math.min(segment.a.x, segment.b.x),
        max: Math.max(segment.a.x, segment.b.x)
      };
    }
    return void 0;
  };
  const collectExternalRails = () => {
    const rails = [];
    for (const edge of visibleEdges) {
      const points = replacementPointsFor(edge);
      for (const segment of round.segments.get(edge) ?? []) {
        const rail = externalRailForSegment(edge, points, segment);
        if (rail) {
          rails.push(rail);
        }
      }
    }
    return rails;
  };
  const railsInteract = (a, b) => a.edge !== b.edge && a.axis === b.axis && a.side === b.side && overlapLength(a.min, a.max, b.min, b.max) >= MIN_SHARED;
  const connectedComponents = (rails) => {
    const result = [];
    const seen = /* @__PURE__ */ new Set();
    for (const rail of rails) {
      if (seen.has(rail)) {
        continue;
      }
      const queue = [rail];
      const component = [];
      seen.add(rail);
      while (queue.length > 0) {
        const current = queue.pop();
        component.push(current);
        for (const next of rails) {
          if (!seen.has(next) && railsInteract(current, next)) {
            seen.add(next);
            queue.push(next);
          }
        }
      }
      if (component.length > 1) {
        result.push(component);
      }
    }
    return result;
  };
  const uniqueCoordsFor = (component) => {
    const coords = [];
    for (const rail of component) {
      if (!coords.some((coord) => Math.abs(coord - rail.coord) < EPS_LOCAL)) {
        coords.push(rail.coord);
      }
    }
    while (coords.length < component.length) {
      const min = Math.min(...coords);
      const max = Math.max(...coords);
      const side = component[0].side;
      coords.push(
        side === "left" || side === "top" ? min - RAIL_CHANNEL_GAP * (component.length - coords.length) : max + RAIL_CHANNEL_GAP * (component.length - coords.length)
      );
    }
    return coords;
  };
  const coordinateAssignmentsFor = (component) => {
    const current = component.map((rail) => rail.coord);
    const coords = uniqueCoordsFor(component);
    const assignments = [];
    if (component.length <= MAX_EXHAUSTIVE_COMPONENT) {
      const used = new Array(coords.length).fill(false);
      const next = [];
      const visit = () => {
        if (next.length === component.length) {
          if (next.some((coord, index) => Math.abs(coord - current[index]) >= EPS_LOCAL)) {
            assignments.push([...next]);
          }
          return;
        }
        for (const [i, coord] of coords.entries()) {
          if (used[i]) {
            continue;
          }
          used[i] = true;
          next.push(coord);
          visit();
          next.pop();
          used[i] = false;
        }
      };
      visit();
      return assignments;
    }
    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const assignment = [...current];
        [assignment[i], assignment[j]] = [assignment[j], assignment[i]];
        assignments.push(assignment);
      }
    }
    return assignments;
  };
  const sharesTrack = (first, second) => sameAxisSegmentOverlapLength(first, second, 0.5) >= MIN_SHARED;
  const sameSegments = (first, second) => first.length === second.length && first.every((segment, index) => {
    const other = second[index];
    return segment.a.x === other.a.x && segment.a.y === other.a.y && segment.b.x === other.b.x && segment.b.y === other.b.y;
  });
  const draftFor = (context, edge, coordAt) => {
    const places = context.railsOf.get(edge) ?? [];
    const key = places.map(coordAt).join(",");
    const drafts = context.drafts.get(edge) ?? /* @__PURE__ */ new Map();
    context.drafts.set(edge, drafts);
    if (drafts.has(key)) {
      return drafts.get(key);
    }
    const points = replacementPointsFor(edge).map((point) => ({ x: point.x, y: point.y }));
    for (const place of places) {
      const rail = context.rails[place];
      const coord = coordAt(place);
      if (rail.axis === "vertical") {
        points[rail.segmentIndex].x = coord;
        points[rail.segmentIndex + 1].x = coord;
      } else {
        points[rail.segmentIndex].y = coord;
        points[rail.segmentIndex + 1].y = coord;
      }
    }
    const simplified = simplifyPolyline(dedupeConsecutivePoints(points));
    const rawSegments = segmentsFor(simplified);
    let draft;
    if (rawSegments.length === simplified.length - 1) {
      const endpointIds = [
        edge.start,
        edge.end
      ].filter((id) => Boolean(id));
      const deduped = dedupeConsecutivePoints(simplified);
      draft = {
        points: simplified,
        segments: segmentsFor(deduped),
        bends: countOrthogonalBends(deduped),
        hitsRect: rawSegments.some(
          (segment) => nodeHits.hits(segment.a, segment.b, endpointIds) || labelHits.hits(segment.a, segment.b, [])
        )
      };
    }
    drafts.set(key, draft);
    return draft;
  };
  const contextFor = (rails) => {
    const railsOf = /* @__PURE__ */ new Map();
    for (const [place, rail] of rails.entries()) {
      const places = railsOf.get(rail.edge) ?? [];
      places.push(place);
      railsOf.set(rail.edge, places);
    }
    const members = [...railsOf.keys()];
    const context = {
      rails,
      edges: members,
      members: new Set(members),
      railsOf,
      drafts: /* @__PURE__ */ new Map(),
      kept: /* @__PURE__ */ new Map(),
      lines: buildSegmentLineIndex([]),
      sharing: /* @__PURE__ */ new Map(),
      sharingPairs: 0,
      mustChange: [],
      simplified: [],
      bends: round.totalBends
    };
    for (const edge of members) {
      const kept = draftFor(context, edge, (place) => rails[place].coord);
      context.kept.set(edge, kept);
      context.bends += (kept?.bends ?? 0) - (round.bends.get(edge) ?? 0);
      if (!kept || kept.hitsRect) {
        context.mustChange.push(edge);
      }
      if (kept && !sameSegments(kept.segments, round.segments.get(edge) ?? [])) {
        context.simplified.push(edge);
      }
    }
    context.lines = buildSegmentLineIndex(
      members.flatMap(
        (owner) => (context.kept.get(owner)?.segments ?? []).map((segment) => ({ owner, segment }))
      )
    );
    let outside = 0;
    let inside = 0;
    for (const edge of members) {
      const sharing = /* @__PURE__ */ new Set();
      for (const segment of context.kept.get(edge)?.segments ?? []) {
        for (const other of round.lines.sameAxisNear(segment, 1)) {
          if (!context.members.has(other.owner) && sharesTrack(segment, other.segment)) {
            sharing.add(other.owner);
          }
        }
      }
      outside += sharing.size;
      for (const segment of context.kept.get(edge)?.segments ?? []) {
        for (const other of context.lines.sameAxisNear(segment, 1)) {
          if (other.owner !== edge && sharesTrack(segment, other.segment)) {
            sharing.add(other.owner);
          }
        }
      }
      inside += sharing.size;
      context.sharing.set(edge, sharing);
    }
    context.sharingPairs = outside + (inside - outside) / 2;
    return context;
  };
  const candidateIsSafe = (context, changed) => {
    if (context.mustChange.some((edge) => !changed.has(edge))) {
      return false;
    }
    const moved = [...changed];
    if (moved.some(([, draft]) => draft.hitsRect)) {
      return false;
    }
    let covered = 0;
    for (const [index, [edge]] of moved.entries()) {
      const sharing = context.sharing.get(edge);
      covered += sharing?.size ?? 0;
      for (let earlier = 0; earlier < index; earlier++) {
        if (sharing?.has(moved[earlier][0])) {
          covered--;
        }
      }
    }
    if (covered !== context.sharingPairs) {
      return false;
    }
    for (const [index, [, draft]] of moved.entries()) {
      for (const segment of draft.segments) {
        for (const other of round.lines.sameAxisNear(segment, 1)) {
          if (!context.members.has(other.owner) && sharesTrack(segment, other.segment)) {
            return false;
          }
        }
        for (const other of context.lines.sameAxisNear(segment, 1)) {
          if (!changed.has(other.owner) && sharesTrack(segment, other.segment)) {
            return false;
          }
        }
        for (let later = index + 1; later < moved.length; later++) {
          if (moved[later][1].segments.some((other) => sharesTrack(segment, other))) {
            return false;
          }
        }
      }
    }
    return true;
  };
  const crossingCountWith = (context, changed) => {
    const state = [];
    for (const edge of context.simplified) {
      if (!changed.has(edge)) {
        state.push([edge, context.kept.get(edge).segments]);
      }
    }
    for (const [edge, draft] of changed) {
      state.push([edge, draft.segments]);
    }
    const count = (first, second) => countSegmentCrossings(first, second, EPS_LOCAL);
    let total = round.total;
    for (const [index, [edge, segments]] of state.entries()) {
      const current = round.segments.get(edge) ?? [];
      total += round.crossings.count(segments) - (round.byRoute.get(edge) ?? 0);
      for (const [otherIndex, [other, otherSegments]] of state.entries()) {
        const otherCurrent = round.segments.get(other) ?? [];
        total -= count(segments, otherCurrent);
        if (otherIndex > index) {
          total += count(current, otherCurrent) + count(segments, otherSegments);
        }
      }
    }
    return total;
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    round = startRound();
    const currentCrossings = round.total;
    if (currentCrossings === 0) {
      return;
    }
    let best;
    let bestCrossings = currentCrossings;
    let bestBends = round.totalBends;
    let bestDisplacement = Number.POSITIVE_INFINITY;
    const consider = (context, among, coordAt, displacement) => {
      const changed = /* @__PURE__ */ new Map();
      for (const edge of among) {
        const draft = draftFor(context, edge, coordAt);
        if (!draft) {
          return;
        }
        if (draft !== context.kept.get(edge)) {
          changed.set(edge, draft);
        }
      }
      if (!candidateIsSafe(context, changed)) {
        return;
      }
      const candidateCrossings = crossingCountWith(context, changed);
      if (candidateCrossings >= currentCrossings) {
        return;
      }
      let candidateBends = context.bends;
      for (const [edge, draft] of changed) {
        candidateBends += draft.bends - (context.kept.get(edge)?.bends ?? 0);
      }
      const candidateDisplacement = displacement();
      if (candidateCrossings > bestCrossings || candidateCrossings === bestCrossings && (candidateBends > bestBends || candidateBends === bestBends && candidateDisplacement >= bestDisplacement)) {
        return;
      }
      best = { context, changed };
      bestCrossings = candidateCrossings;
      bestBends = candidateBends;
      bestDisplacement = candidateDisplacement;
    };
    for (const component of connectedComponents(collectExternalRails())) {
      const context = contextFor(component);
      if (component.length <= MAX_EXHAUSTIVE_COMPONENT) {
        for (const assignment of coordinateAssignmentsFor(component)) {
          consider(
            context,
            context.edges,
            (place) => assignment[place],
            () => component.reduce(
              (sum, rail, index) => sum + Math.abs(assignment[index] - rail.coord),
              0
            )
          );
        }
        continue;
      }
      for (let i = 0; i < component.length; i++) {
        for (let j = i + 1; j < component.length; j++) {
          const [first, second] = [component[i], component[j]];
          const coordAt = (place) => place === i ? second.coord : place === j ? first.coord : component[place].coord;
          consider(
            context,
            first.edge === second.edge ? [first.edge] : [first.edge, second.edge],
            coordAt,
            () => 0 + Math.abs(second.coord - first.coord) + Math.abs(first.coord - second.coord)
          );
        }
      }
    }
    if (!best) {
      return;
    }
    for (const edge of best.context.edges) {
      const draft = best.changed.get(edge) ?? best.context.kept.get(edge);
      if (draft) {
        edge.points = draft.points;
      }
    }
  }
}
function shortcutRedundantOrthogonalJogs(edges, nodeByIdMap) {
  const BUFFER = 2;
  const MAX_ITERATIONS = 8;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  const nodeHits = buildRectHitIndex(realNodeRects, BUFFER);
  const labelHits = buildRectHitIndex(labelRects, BUFFER);
  const startRound = () => indexRoutes(visibleEdges);
  let round = startRound();
  const pointsFor = (edge) => round.points.get(edge) ?? [];
  const pathLength = (points) => segmentsFor(points).reduce((sum, segment) => {
    const dx = segment.a.x - segment.b.x;
    const dy = segment.a.y - segment.b.y;
    return sum + Math.hypot(dx, dy);
  }, 0);
  const strictCrossingCount = (replacementEdge, replacement) => {
    if (!replacementEdge) {
      return round.total;
    }
    const rerouted = segmentsFor(dedupeConsecutivePoints(replacement ?? []));
    return round.total - (round.byRoute.get(replacementEdge) ?? 0) + round.crossings.count(rerouted) - countSegmentCrossings(rerouted, round.segments.get(replacementEdge) ?? [], EPS_LOCAL);
  };
  const segmentRunsAlongRectBorder = (segment, rect) => {
    if (segment.horizontal) {
      const y = segment.a.y;
      const onBorder = Math.abs(y - rect.top) < 1 || Math.abs(y - rect.bottom) < 1;
      return onBorder && overlapLength(segment.a.x, segment.b.x, rect.left, rect.right) >= MIN_SHARED;
    }
    if (segment.vertical) {
      const x = segment.a.x;
      const onBorder = Math.abs(x - rect.left) < 1 || Math.abs(x - rect.right) < 1;
      return onBorder && overlapLength(segment.a.y, segment.b.y, rect.top, rect.bottom) >= MIN_SHARED;
    }
    return false;
  };
  const endpointRectsFor = (edge) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    const rects = [];
    for (const id of endpointIds) {
      const node = nodeByIdMap.get(id);
      const rect = node ? rectOfNodeBounds(node) : void 0;
      if (rect) {
        rects.push(rect);
      }
    }
    return rects;
  };
  const shortcutCandidatesAt = (points, index) => {
    if (index + 3 >= points.length) {
      return [];
    }
    const p0 = points[index];
    const p1 = points[index + 1];
    const p2 = points[index + 2];
    const p3 = points[index + 3];
    const isHVH = isHorizontalSegment(p0, p1, EPS_LOCAL) && isVerticalSegment(p1, p2, EPS_LOCAL) && isHorizontalSegment(p2, p3, EPS_LOCAL);
    const isVHV = isVerticalSegment(p0, p1, EPS_LOCAL) && isHorizontalSegment(p1, p2, EPS_LOCAL) && isVerticalSegment(p2, p3, EPS_LOCAL);
    if (!isHVH && !isVHV) {
      return [];
    }
    const outerSegmentsOppose = isHVH ? Math.sign(p1.x - p0.x) !== Math.sign(p3.x - p2.x) : Math.sign(p1.y - p0.y) !== Math.sign(p3.y - p2.y);
    if (!outerSegmentsOppose) {
      return [];
    }
    const corners = sameX(p0, p3, EPS_LOCAL) || sameY(p0, p3, EPS_LOCAL) ? [] : [
      { x: p0.x, y: p3.y },
      { x: p3.x, y: p0.y }
    ];
    const rawCandidates = corners.length === 0 ? [[...points.slice(0, index + 1), ...points.slice(index + 3)]] : corners.map((corner) => [
      ...points.slice(0, index + 1),
      corner,
      ...points.slice(index + 3)
    ]);
    const seen = /* @__PURE__ */ new Set();
    return rawCandidates.map((candidate) => simplifyPolyline(dedupeConsecutivePoints(candidate))).filter((candidate) => {
      if (segmentsFor(candidate).length !== candidate.length - 1) {
        return false;
      }
      if (!candidate.some((point) => samePoint(point, p3, EPS_LOCAL))) {
        return false;
      }
      const key = candidate.map((point) => `${point.x.toFixed(3)},${point.y.toFixed(3)}`).join("|");
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  };
  const candidateIsSafe = (edge, candidate, currentCrossings) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    const endpointRects = endpointRectsFor(edge);
    const candidateSegments = segmentsFor(candidate);
    let currentSegments;
    const alreadyRoutedThere = (segment) => {
      currentSegments ??= segmentsFor(pointsFor(edge));
      return currentSegments.some((current) => segmentLiesWithin(segment, current));
    };
    for (const segment of candidateSegments) {
      if (nodeHits.hits(segment.a, segment.b, endpointIds)) {
        return false;
      }
      if (labelHits.hits(segment.a, segment.b, [])) {
        return false;
      }
      if (endpointRects.some((rect) => segmentRunsAlongRectBorder(segment, rect)) && !alreadyRoutedThere(segment)) {
        return false;
      }
    }
    for (const candidateSegment of candidateSegments) {
      for (const other of round.lines.sameAxisNear(candidateSegment, 1)) {
        if (other.owner !== edge && sameAxisSegmentOverlapLength(candidateSegment, other.segment, 0.5) >= MIN_SHARED) {
          return false;
        }
      }
    }
    return strictCrossingCount(edge, candidate) <= currentCrossings;
  };
  const entersRect = (points, rect) => segmentsFor(points).some(
    (segment) => segmentBoundsOverlapRect(segment.a, segment.b, rect, -BUFFER)
  );
  const entersAnotherEndBox = (edge, candidate) => endpointRectsFor(edge).some(
    (rect) => !entersRect(pointsFor(edge), rect) && entersRect(candidate, rect)
  );
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    round = startRound();
    const currentCrossings = strictCrossingCount();
    let bestEdge;
    let bestPath;
    let bestCrossings = currentCrossings;
    let bestBends = Number.POSITIVE_INFINITY;
    let bestLength = Number.POSITIVE_INFINITY;
    for (const edge of visibleEdges) {
      const currentPoints = pointsFor(edge);
      const currentBends = countOrthogonalBends(currentPoints, EPS_LOCAL);
      const currentLength = pathLength(currentPoints);
      for (let index = 0; index <= currentPoints.length - 4; index++) {
        for (const candidate of shortcutCandidatesAt(currentPoints, index)) {
          const candidateBends = countOrthogonalBends(candidate, EPS_LOCAL);
          const candidateLength = pathLength(candidate);
          const improvesShape = candidateBends < currentBends || candidateBends === currentBends && candidateLength < currentLength - EPS_LOCAL;
          if (!improvesShape || entersAnotherEndBox(edge, candidate) || !candidateIsSafe(edge, candidate, currentCrossings)) {
            continue;
          }
          const candidateCrossings = strictCrossingCount(edge, candidate);
          if (candidateCrossings > bestCrossings || candidateCrossings === bestCrossings && (candidateBends > bestBends || candidateBends === bestBends && candidateLength >= bestLength)) {
            continue;
          }
          bestEdge = edge;
          bestPath = candidate;
          bestCrossings = candidateCrossings;
          bestBends = candidateBends;
          bestLength = candidateLength;
        }
      }
    }
    if (!bestEdge || !bestPath) {
      return;
    }
    bestEdge.points = bestPath;
  }
}
var sideCandidatesByLayout = /* @__PURE__ */ new WeakMap();
function keptSideCandidatesOf(nodeByIdMap) {
  let kept = sideCandidatesByLayout.get(nodeByIdMap);
  if (!kept) {
    kept = /* @__PURE__ */ new Map();
    sideCandidatesByLayout.set(nodeByIdMap, kept);
  }
  return kept;
}
var exactNumbersKey = (values) => values.map((value) => Object.is(value, -0) ? "-0" : String(value)).join(",");
function resolveRenderedOrthogonalCrossings(edges, nodeByIdMap) {
  const ANCHOR = 20;
  const EXTRA_CHANNEL_COUNT = 2;
  const MAX_ITERATIONS = 4;
  const MAX_PAIR_CANDIDATES_PER_EDGE = 48;
  const realNodes = [];
  for (const node of nodeByIdMap.values()) {
    if (node.isGroup || node.isEdgeLabel) {
      continue;
    }
    const cx = node.x ?? 0;
    const cy = node.y ?? 0;
    const rect = rectOfNodeBounds(node);
    if (!rect) {
      continue;
    }
    realNodes.push({
      id: String(node.id ?? ""),
      cx,
      cy,
      rect
    });
  }
  if (realNodes.length === 0) {
    return;
  }
  const nodeInfoById = new Map(realNodes.map((node) => [node.id, node]));
  const realNodeRects = realNodes.map((node) => ({ id: node.id, rect: node.rect }));
  const sides2 = ["top", "bottom", "left", "right"];
  const outsideTracks = {
    top: Math.min(...realNodes.map((node) => node.rect.top)) - ANCHOR,
    bottom: Math.max(...realNodes.map((node) => node.rect.bottom)) + ANCHOR,
    left: Math.min(...realNodes.map((node) => node.rect.left)) - ANCHOR,
    right: Math.max(...realNodes.map((node) => node.rect.right)) + ANCHOR
  };
  const visibleEdges = edges.filter((edge) => !edge.isLayoutOnly);
  const edgeIndex = new Map(visibleEdges.map((edge, index) => [edge, index]));
  const routedBefore = new Map(
    visibleEdges.map((edge) => [edge, dedupeConsecutivePoints(edge.points ?? [])])
  );
  let activeTracks = outsideTracks;
  const outwardTracksForSide = (side) => {
    const outward = side === "left" || side === "top" ? -1 : 1;
    const tracks = [];
    for (let channel = 0; channel <= EXTRA_CHANNEL_COUNT; channel++) {
      tracks.push(activeTracks[side] + outward * ANCHOR * channel);
    }
    return tracks;
  };
  const startRound = () => {
    const points = new Map(
      visibleEdges.map(
        (edge) => [edge, dedupeConsecutivePoints(edge.points ?? [])]
      )
    );
    const segments = new Map(
      visibleEdges.map((edge) => [edge, segmentsFor(points.get(edge))])
    );
    return {
      points,
      segments,
      crossings: buildSegmentCrossingIndex([...segments.values()].flat(), EPS_LOCAL),
      candidates: /* @__PURE__ */ new Map()
    };
  };
  let round = startRound();
  const basePointsFor = (edge) => round.points.get(edge) ?? [];
  const baseSegmentsFor = (edge) => round.segments.get(edge) ?? [];
  const routeShape = (points, segments = segmentsFor(points)) => ({
    segments,
    touchSegments: segmentsFor(dedupeConsecutivePoints(points)),
    bends: bendPoints(points)
  });
  const crossingCountBetweenSegments = (firstSegments, secondSegments) => countFlaggedSegmentCrossings(firstSegments, secondSegments, EPS_LOCAL);
  const crossingsWithOtherEdges = (edge, segments) => crossingsWithOtherEdgesUpTo(edge, segments, Number.POSITIVE_INFINITY);
  const crossingsWithOtherEdgesUpTo = (edge, segments, limit) => countCrossingsWithOthersUpTo(
    round.crossings,
    segments,
    baseSegmentsFor(edge),
    EPS_LOCAL,
    limit
  );
  const crossingsIfBest = (edge, segments, candidateBends, settled, bestCrossings, bestBends) => {
    const allowed = (candidateBends < bestBends ? bestCrossings : bestCrossings - 1) - settled;
    const withOthers = crossingsWithOtherEdgesUpTo(edge, segments, allowed);
    return withOthers > allowed ? Number.POSITIVE_INFINITY : settled + withOthers;
  };
  const extentOf = (points) => {
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    return {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys)
    };
  };
  const apart = (a, b) => a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top;
  const crossingSnapshot = () => {
    let count = 0;
    const pairs = [];
    const edgeSet = /* @__PURE__ */ new Set();
    const edgeOrder = [];
    const addEdge = (edge) => {
      if (!edgeSet.has(edge)) {
        edgeSet.add(edge);
        edgeOrder.push(edge);
      }
    };
    const extents = visibleEdges.map((edge) => extentOf(basePointsFor(edge)));
    for (let i = 0; i < visibleEdges.length; i++) {
      const first = visibleEdges[i];
      const firstSegments = baseSegmentsFor(first);
      for (let j = i + 1; j < visibleEdges.length; j++) {
        if (apart(extents[i], extents[j])) {
          continue;
        }
        const second = visibleEdges[j];
        const pairCount = crossingCountBetweenSegments(firstSegments, baseSegmentsFor(second));
        if (pairCount > 0) {
          count += pairCount;
          pairs.push({ first, second, count: pairCount });
          addEdge(first);
          addEdge(second);
        }
      }
    }
    edgeOrder.sort((a, b) => (edgeIndex.get(a) ?? 0) - (edgeIndex.get(b) ?? 0));
    return {
      count,
      pairs,
      edgeSet,
      edges: edgeOrder
    };
  };
  const crossingComponents = (snapshot) => {
    const neighbors = /* @__PURE__ */ new Map();
    for (const pair of snapshot.pairs) {
      const firstNeighbors = neighbors.get(pair.first) ?? /* @__PURE__ */ new Set();
      firstNeighbors.add(pair.second);
      neighbors.set(pair.first, firstNeighbors);
      const secondNeighbors = neighbors.get(pair.second) ?? /* @__PURE__ */ new Set();
      secondNeighbors.add(pair.first);
      neighbors.set(pair.second, secondNeighbors);
    }
    const components = [];
    const seen = /* @__PURE__ */ new Set();
    for (const edge of snapshot.edges) {
      if (seen.has(edge)) {
        continue;
      }
      const queue = [edge];
      const component = [];
      seen.add(edge);
      while (queue.length > 0) {
        const current = queue.pop();
        component.push(current);
        for (const next of neighbors.get(current) ?? []) {
          if (!seen.has(next)) {
            seen.add(next);
            queue.push(next);
          }
        }
      }
      component.sort((a, b) => (edgeIndex.get(a) ?? 0) - (edgeIndex.get(b) ?? 0));
      if (component.length > 1) {
        components.push(component);
      }
    }
    return components;
  };
  const endpointIdsFor = (edge) => [edge.start, edge.end].filter(
    (id) => Boolean(id)
  );
  const pairSearchGroups = (snapshot) => {
    const groups = [];
    for (const component of crossingComponents(snapshot)) {
      const componentSet = new Set(component);
      const componentEndpointIds = new Set(component.flatMap((edge) => endpointIdsFor(edge)));
      const group = [...component];
      for (const edge of visibleEdges) {
        if (componentSet.has(edge)) {
          continue;
        }
        if (endpointIdsFor(edge).some((id) => componentEndpointIds.has(id))) {
          group.push(edge);
        }
      }
      group.sort((a, b) => (edgeIndex.get(a) ?? 0) - (edgeIndex.get(b) ?? 0));
      groups.push(group);
    }
    return groups;
  };
  const currentCrossingsByEdge = (current) => {
    const result = /* @__PURE__ */ new Map();
    for (const pair of current.pairs) {
      result.set(pair.first, (result.get(pair.first) ?? 0) + pair.count);
      result.set(pair.second, (result.get(pair.second) ?? 0) + pair.count);
    }
    return result;
  };
  const pathLength = (points) => points.slice(1).reduce((sum, point, index) => {
    const previous = points[index];
    return sum + Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y);
  }, 0);
  const totalBends = () => visibleEdges.reduce((sum, edge) => sum + countOrthogonalBends(basePointsFor(edge)), 0);
  const totalLength = () => visibleEdges.reduce((sum, edge) => sum + pathLength(basePointsFor(edge)), 0);
  const improvesRoute = (path, crossings, bends, route) => crossings < route.crossings || crossings === route.crossings && bends < route.bends && pathLength(path) <= route.length + EPS_LOCAL;
  const nodeHits = buildRectHitIndex(realNodeRects, 2);
  const pathHitsNode = (edge, pathSegments) => {
    const endpointIds = [edge.start, edge.end].filter(
      (id) => Boolean(id)
    );
    const ownRects = endpointIds.flatMap((id) => nodeInfoById.get(id)?.rect ?? []);
    return pathSegments.some(
      (segment) => nodeHits.hits(segment.a, segment.b, endpointIds) || ownRects.some((rect) => segmentBoundsOverlapRect(segment.a, segment.b, rect, -1))
    );
  };
  const pushOrthogonalCandidate = (candidates, points) => {
    const candidate = simplifyPolyline(dedupeConsecutivePoints(points));
    if (segmentsFor(candidate).length === candidate.length - 1) {
      candidates.push(candidate);
    }
  };
  const sideIsHorizontal = (side) => side === "left" || side === "right";
  const localTrackForSameSide = (src, side, dst) => {
    switch (side) {
      case "left":
        return Math.min(src.x, dst.x) - ANCHOR;
      case "right":
        return Math.max(src.x, dst.x) + ANCHOR;
      case "top":
        return Math.min(src.y, dst.y) - ANCHOR;
      case "bottom":
        return Math.max(src.y, dst.y) + ANCHOR;
    }
  };
  const addSameSideCandidates = (candidates, src, srcSide, dst) => {
    const outward = srcSide === "left" || srcSide === "top" ? -1 : 1;
    const trackSeeds = [localTrackForSameSide(src, srcSide, dst), activeTracks[srcSide]];
    for (const seed of trackSeeds) {
      for (let channel = 0; channel <= EXTRA_CHANNEL_COUNT; channel++) {
        pushOrthogonalCandidate(
          candidates,
          buildSameSideTrackPath(src, srcSide, dst, seed + outward * ANCHOR * channel)
        );
      }
    }
  };
  const addHorizontalToVerticalCandidates = (candidates, src, srcSide, dst, dstSide) => {
    for (const xTrack of outwardTracksForSide(srcSide)) {
      for (const yTrack of outwardTracksForSide(dstSide)) {
        pushOrthogonalCandidate(candidates, [
          src,
          { x: xTrack, y: src.y },
          { x: xTrack, y: yTrack },
          { x: dst.x, y: yTrack },
          dst
        ]);
      }
    }
  };
  const addVerticalToHorizontalCandidates = (candidates, src, srcSide, dst, dstSide) => {
    for (const yTrack of outwardTracksForSide(srcSide)) {
      for (const xTrack of outwardTracksForSide(dstSide)) {
        pushOrthogonalCandidate(candidates, [
          src,
          { x: src.x, y: yTrack },
          { x: xTrack, y: yTrack },
          { x: xTrack, y: dst.y },
          dst
        ]);
      }
    }
  };
  const addHorizontalPairCandidates = (candidates, src, srcSide, dst, dstSide) => {
    const yTracks = [...outwardTracksForSide("top"), ...outwardTracksForSide("bottom")];
    for (const srcTrack of outwardTracksForSide(srcSide)) {
      for (const dstTrack of outwardTracksForSide(dstSide)) {
        for (const yTrack of yTracks) {
          pushOrthogonalCandidate(candidates, [
            src,
            { x: srcTrack, y: src.y },
            { x: srcTrack, y: yTrack },
            { x: dstTrack, y: yTrack },
            { x: dstTrack, y: dst.y },
            dst
          ]);
        }
      }
    }
  };
  const addVerticalPairCandidates = (candidates, src, srcSide, dst, dstSide) => {
    const xTracks = [...outwardTracksForSide("left"), ...outwardTracksForSide("right")];
    for (const srcTrack of outwardTracksForSide(srcSide)) {
      for (const dstTrack of outwardTracksForSide(dstSide)) {
        for (const xTrack of xTracks) {
          pushOrthogonalCandidate(candidates, [
            src,
            { x: src.x, y: srcTrack },
            { x: xTrack, y: srcTrack },
            { x: xTrack, y: dstTrack },
            { x: dst.x, y: dstTrack },
            dst
          ]);
        }
      }
    }
  };
  const pointKeys = new PointKeys(3);
  const pathKey = (path) => path.map((point) => pointKeys.key(point.x, point.y)).join("|");
  const dedupeCandidatePaths = (candidates) => {
    const seen = /* @__PURE__ */ new Set();
    return candidates.map((candidate) => dedupeConsecutivePoints(candidate)).filter((candidate) => {
      const key = pathKey(candidate);
      if (seen.has(key) || candidate.length < 2) {
        return false;
      }
      seen.add(key);
      return true;
    });
  };
  const buildCandidatesForSides = (src, srcSide, dst, dstSide) => {
    const candidates = [];
    const base = buildOrthogonalPortPath(src, srcSide, dst, dstSide, ANCHOR, EPS_LOCAL);
    if (base) {
      pushOrthogonalCandidate(candidates, base);
    }
    if (srcSide === dstSide) {
      addSameSideCandidates(candidates, src, srcSide, dst);
    }
    const srcHorizontal = sideIsHorizontal(srcSide);
    const dstHorizontal = sideIsHorizontal(dstSide);
    if (srcHorizontal && !dstHorizontal) {
      addHorizontalToVerticalCandidates(candidates, src, srcSide, dst, dstSide);
    } else if (!srcHorizontal && dstHorizontal) {
      addVerticalToHorizontalCandidates(candidates, src, srcSide, dst, dstSide);
    } else if (srcHorizontal) {
      addHorizontalPairCandidates(candidates, src, srcSide, dst, dstSide);
    } else {
      addVerticalPairCandidates(candidates, src, srcSide, dst, dstSide);
    }
    return dedupeCandidatePaths(candidates);
  };
  const addVerticalDepartureOuterTrackCandidates = (candidates, first, departure, dstNode) => {
    const externalXTracks = [...outwardTracksForSide("left"), ...outwardTracksForSide("right")];
    const externalYTracks = [...outwardTracksForSide("top"), ...outwardTracksForSide("bottom")];
    for (const side of sides2) {
      const dst = portForRectSide(dstNode, side);
      const targetYTracks = side === "top" || side === "bottom" ? outwardTracksForSide(side) : externalYTracks;
      for (const track of externalXTracks) {
        if (sideIsHorizontal(side)) {
          pushOrthogonalCandidate(candidates, [
            first,
            departure,
            { x: track, y: departure.y },
            { x: track, y: dst.y },
            dst
          ]);
        }
        for (const targetTrack of targetYTracks) {
          pushOrthogonalCandidate(candidates, [
            first,
            departure,
            { x: track, y: departure.y },
            { x: track, y: targetTrack },
            { x: dst.x, y: targetTrack },
            dst
          ]);
        }
      }
    }
  };
  const addHorizontalDepartureOuterTrackCandidates = (candidates, first, departure, dstNode) => {
    const externalXTracks = [...outwardTracksForSide("left"), ...outwardTracksForSide("right")];
    const externalYTracks = [...outwardTracksForSide("top"), ...outwardTracksForSide("bottom")];
    for (const side of sides2) {
      const dst = portForRectSide(dstNode, side);
      const targetXTracks = side === "left" || side === "right" ? outwardTracksForSide(side) : externalXTracks;
      for (const track of externalYTracks) {
        if (!sideIsHorizontal(side)) {
          pushOrthogonalCandidate(candidates, [
            first,
            departure,
            { x: departure.x, y: track },
            { x: dst.x, y: track },
            dst
          ]);
        }
        for (const targetTrack of targetXTracks) {
          pushOrthogonalCandidate(candidates, [
            first,
            departure,
            { x: departure.x, y: track },
            { x: targetTrack, y: track },
            { x: targetTrack, y: dst.y },
            dst
          ]);
        }
      }
    }
  };
  const terminalPreservingOuterTrackCandidates = (edge) => {
    const srcId = edge.start;
    const dstId = edge.end;
    const dstNode = dstId ? nodeInfoById.get(dstId) : void 0;
    if (!srcId || !dstNode) {
      return [];
    }
    const points = dedupeConsecutivePoints(edge.points ?? []);
    if (points.length < 4) {
      return [];
    }
    const first = points[0];
    const departure = points[1];
    const candidates = [];
    if (isVerticalSegment(first, departure, EPS_LOCAL)) {
      addVerticalDepartureOuterTrackCandidates(candidates, first, departure, dstNode);
    } else if (isHorizontalSegment(first, departure, EPS_LOCAL)) {
      addHorizontalDepartureOuterTrackCandidates(candidates, first, departure, dstNode);
    }
    return candidates;
  };
  const toCandidate = (path) => ({
    path,
    rerouted: segmentsFor(dedupeConsecutivePoints(path)),
    bends: countOrthogonalBends(path, EPS_LOCAL)
  });
  const sideCandidates = /* @__PURE__ */ new Map();
  const builtSideCandidates = keptSideCandidatesOf(nodeByIdMap);
  const boxOf3 = ({ cx, cy, rect }) => [
    cx,
    cy,
    rect.left,
    rect.top,
    rect.right,
    rect.bottom
  ];
  const sideCandidatesFor = (srcNode, dstNode) => {
    const fromSrc = sideCandidates.get(srcNode) ?? /* @__PURE__ */ new Map();
    sideCandidates.set(srcNode, fromSrc);
    let candidates = fromSrc.get(dstNode);
    const key = candidates ? "" : exactNumbersKey([
      ...boxOf3(srcNode),
      ...boxOf3(dstNode),
      activeTracks.top,
      activeTracks.bottom,
      activeTracks.left,
      activeTracks.right
    ]);
    candidates ??= builtSideCandidates.get(key);
    if (candidates) {
      fromSrc.set(dstNode, candidates);
    } else {
      candidates = [];
      for (const srcSide of sides2) {
        const srcPort = portForRectSide(srcNode, srcSide);
        for (const dstSide of sides2) {
          const dstPort = portForRectSide(dstNode, dstSide);
          for (const path of buildCandidatesForSides(srcPort, srcSide, dstPort, dstSide)) {
            candidates.push(toCandidate(path));
          }
        }
      }
      fromSrc.set(dstNode, candidates);
      builtSideCandidates.set(key, candidates);
    }
    return candidates;
  };
  const candidatesByRoute = /* @__PURE__ */ new Map();
  const keptCandidatesFor = (edge) => {
    const kept = candidatesByRoute.get(edge);
    return kept && kept.points === edge.points && kept.tracks === activeTracks ? kept.candidates : void 0;
  };
  const builtCandidatesFor = (edge) => {
    const srcId = edge.start;
    const dstId = edge.end;
    const srcNode = srcId ? nodeInfoById.get(srcId) : void 0;
    const dstNode = dstId ? nodeInfoById.get(dstId) : void 0;
    const candidates = srcNode && dstNode ? [
      ...sideCandidatesFor(srcNode, dstNode),
      ...terminalPreservingOuterTrackCandidates(edge).map(toCandidate)
    ] : [];
    candidatesByRoute.set(edge, { points: edge.points, tracks: activeTracks, candidates });
    return candidates;
  };
  const candidatesFor = (edge) => {
    let candidates = round.candidates.get(edge);
    if (!candidates) {
      candidates = keptCandidatesFor(edge) ?? builtCandidatesFor(edge);
      round.candidates.set(edge, candidates);
    }
    return candidates;
  };
  const sharedTrackConflictsFor = (edge, candidatePath, candidateSegments, limit) => {
    round.conflicts ??= buildTrackConflictIndex(
      visibleEdges.map((other) => [other, routeShape(basePointsFor(other))]),
      {
        lineTolerance: 0.5,
        minShared: MIN_SHARED,
        touchTolerance: EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE
      }
    );
    return round.conflicts.conflicts(routeShape(candidatePath, candidateSegments), edge, limit);
  };
  const pairCandidatesFor = (edge, current, crossingCountByEdge) => {
    const seen = /* @__PURE__ */ new Set();
    const candidates = candidatesFor(edge).map((candidate) => simplifyPolyline(dedupeConsecutivePoints(candidate.path))).filter((candidate) => {
      if (pathHitsNode(edge, segmentsFor(candidate))) {
        return false;
      }
      const key = pathKey(candidate);
      if (seen.has(key) || candidate.length < 2) {
        return false;
      }
      seen.add(key);
      return true;
    }).map((candidate) => {
      const candidateSegments = segmentsFor(candidate);
      const crossingsWithOthers = crossingsWithOtherEdges(edge, candidateSegments);
      return {
        candidate,
        candidateSegments,
        crossingsWithOthers,
        crossings: current.count - (crossingCountByEdge.get(edge) ?? 0) + crossingsWithOthers,
        bends: countOrthogonalBends(candidate, EPS_LOCAL),
        totalBends: countOrthogonalBends(candidate),
        length: pathLength(candidate)
      };
    }).filter(({ crossings }) => crossings <= current.count).sort((a, b) => a.crossings - b.crossings || a.bends - b.bends || a.length - b.length);
    return candidates.slice(0, MAX_PAIR_CANDIDATES_PER_EDGE).map((candidate) => {
      return {
        path: candidate.candidate,
        segments: candidate.candidateSegments,
        sharedTrackConflicts: sharedTrackConflictsFor(
          edge,
          candidate.candidate,
          candidate.candidateSegments,
          2
        ),
        crossingsWithOthers: candidate.crossingsWithOthers,
        totalBends: candidate.totalBends,
        length: candidate.length
      };
    });
  };
  const conflictsOnlyWith = (candidate, edge) => {
    for (const conflict of candidate.sharedTrackConflicts) {
      if (conflict !== edge) {
        return false;
      }
    }
    return true;
  };
  const remainingCrossings = (option, partner) => {
    const partnerSegments = baseSegmentsFor(partner);
    return option.candidates.map(
      (candidate) => conflictsOnlyWith(candidate, partner) ? candidate.crossingsWithOthers - crossingCountBetweenSegments(candidate.segments, partnerSegments) : void 0
    );
  };
  const candidateShape = (candidate) => candidate.shape ??= routeShape(candidate.path, candidate.segments);
  const candidatesShareTrack = (firstCandidate, secondCandidate) => firstCandidate.segments.some(
    (firstSegment) => secondCandidate.segments.some(
      (secondSegment) => sameAxisSegmentOverlapLength(firstSegment, secondSegment, 0.5) >= MIN_SHARED
    )
  ) || shapesTouchAtBend(
    candidateShape(firstCandidate),
    candidateShape(secondCandidate),
    EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE
  );
  const scorePairReplacement = (context, first, firstCandidate, second, secondCandidate, crossings) => {
    if (crossings >= context.current.count) {
      return void 0;
    }
    return {
      replacements: /* @__PURE__ */ new Map([
        [first.edge, firstCandidate.path],
        [second.edge, secondCandidate.path]
      ]),
      crossings,
      bends: context.currentBends - (context.baseBendsByEdge.get(first.edge) ?? 0) - (context.baseBendsByEdge.get(second.edge) ?? 0) + firstCandidate.totalBends + secondCandidate.totalBends,
      length: context.currentLength - (context.baseLengthByEdge.get(first.edge) ?? 0) - (context.baseLengthByEdge.get(second.edge) ?? 0) + firstCandidate.length + secondCandidate.length
    };
  };
  const pairScoreIsBetter = (candidate, best) => candidate.crossings < best.crossings || candidate.crossings === best.crossings && (candidate.bends < best.bends || candidate.bends === best.bends && candidate.length < best.length);
  const bestScoreForOptionPair = (context, first, second, best) => {
    const { current, crossingCountByEdge } = context;
    const settled = current.count - (crossingCountByEdge.get(first.edge) ?? 0) - (crossingCountByEdge.get(second.edge) ?? 0) + (context.pairCounts.get(first.edge)?.get(second.edge) ?? 0);
    const firstRemaining = remainingCrossings(first, second.edge);
    const secondRemaining = remainingCrossings(second, first.edge);
    let pairBest = best;
    for (const [i, firstCandidate] of first.candidates.entries()) {
      const firstCrossings = firstRemaining[i];
      if (firstCrossings === void 0) {
        continue;
      }
      for (const [j, secondCandidate] of second.candidates.entries()) {
        const secondCrossings = secondRemaining[j];
        if (secondCrossings === void 0) {
          continue;
        }
        const floor = settled + firstCrossings + secondCrossings;
        if (floor >= current.count || floor > pairBest.crossings) {
          continue;
        }
        const score = scorePairReplacement(
          context,
          first,
          firstCandidate,
          second,
          secondCandidate,
          floor + crossingCountBetweenSegments(firstCandidate.segments, secondCandidate.segments)
        );
        if (score && pairScoreIsBetter(score, pairBest) && !candidatesShareTrack(firstCandidate, secondCandidate)) {
          pairBest = score;
        }
      }
    }
    return pairBest;
  };
  const bestPairedReplacement = (current) => {
    const currentBends = totalBends();
    const currentLength = totalLength();
    const crossingCountByEdge = currentCrossingsByEdge(current);
    const baseBendsByEdge = new Map(
      visibleEdges.map((edge) => [edge, countOrthogonalBends(basePointsFor(edge))])
    );
    const baseLengthByEdge = new Map(
      visibleEdges.map((edge) => [edge, pathLength(basePointsFor(edge))])
    );
    const pairCounts = /* @__PURE__ */ new Map();
    for (const { first, second, count } of current.pairs) {
      for (const [one, other] of [
        [first, second],
        [second, first]
      ]) {
        const counts = pairCounts.get(one) ?? /* @__PURE__ */ new Map();
        counts.set(other, count);
        pairCounts.set(one, counts);
      }
    }
    const optionsByEdge = /* @__PURE__ */ new Map();
    const groups = pairSearchGroups(current);
    for (const group of groups) {
      for (const edge of group) {
        if (optionsByEdge.has(edge)) {
          continue;
        }
        const candidates = pairCandidatesFor(edge, current, crossingCountByEdge);
        if (candidates.length > 0) {
          optionsByEdge.set(edge, { edge, candidates });
        }
      }
    }
    let best = {
      replacements: /* @__PURE__ */ new Map(),
      crossings: current.count,
      bends: currentBends,
      length: currentLength
    };
    const scoringContext = {
      current,
      currentBends,
      currentLength,
      baseBendsByEdge,
      baseLengthByEdge,
      crossingCountByEdge,
      pairCounts
    };
    for (const group of groups) {
      const crossingEdgeSet = new Set(group.filter((edge) => current.edgeSet.has(edge)));
      const options = group.map((edge) => optionsByEdge.get(edge)).filter((option) => Boolean(option));
      for (let i = 0; i < options.length; i++) {
        const first = options[i];
        for (let j = i + 1; j < options.length; j++) {
          const second = options[j];
          if (!crossingEdgeSet.has(first.edge) && !crossingEdgeSet.has(second.edge)) {
            continue;
          }
          best = bestScoreForOptionPair(scoringContext, first, second, best);
        }
      }
    }
    return best.replacements.size > 0 ? best.replacements : void 0;
  };
  const laneModel = buildLaneModel([...nodeByIdMap.values()]);
  const laneTracks = (band) => {
    const inside = realNodes.filter((node) => staysInsideBand([{ x: node.cx, y: node.cy }], band));
    if (inside.length === 0) {
      return void 0;
    }
    return {
      top: Math.min(...inside.map((node) => node.rect.top)) - ANCHOR,
      bottom: Math.max(...inside.map((node) => node.rect.bottom)) + ANCHOR,
      left: Math.min(...inside.map((node) => node.rect.left)) - ANCHOR,
      right: Math.max(...inside.map((node) => node.rect.right)) + ANCHOR
    };
  };
  const candidatePathsOnTracks = (edge, tracks) => {
    const srcNode = edge.start ? nodeInfoById.get(edge.start) : void 0;
    const dstNode = edge.end ? nodeInfoById.get(edge.end) : void 0;
    if (!srcNode || !dstNode) {
      return [];
    }
    activeTracks = tracks;
    try {
      const paths = sides2.flatMap(
        (srcSide) => sides2.flatMap(
          (dstSide) => buildCandidatesForSides(
            portForRectSide(srcNode, srcSide),
            srcSide,
            portForRectSide(dstNode, dstSide),
            dstSide
          )
        )
      );
      return [...paths, ...terminalPreservingOuterTrackCandidates(edge)];
    } finally {
      activeTracks = outsideTracks;
    }
  };
  const pathEntersItsEnds = (edge, pathSegments) => {
    const ends = endpointIdsFor(edge);
    const rects = realNodeRects.filter((entry) => ends.includes(entry.id));
    return pathSegments.some((segment) => segmentHitsAnyRect(segment.a, segment.b, rects, [], 2));
  };
  const crossingsNearTips = (edge, path) => {
    let count = 0;
    for (const other of visibleEdges) {
      if (other === edge) {
        continue;
      }
      const otherPath = basePointsFor(other);
      const tips = [path[0], path.at(-1), otherPath[0], otherPath.at(-1)];
      count += crossingPointsBetween(path, otherPath).filter(
        (point) => tips.some(
          (tip) => tip !== void 0 && Math.hypot(tip.x - point.x, tip.y - point.y) < EDGE_ROUTING.TERMINAL_HOP_CLEARANCE
        )
      ).length;
    }
    return count;
  };
  const inLaneCandidatesFor = (edge, band) => {
    const tracks = laneTracks(band);
    const paths = [
      ...candidatesFor(edge).map((candidate) => candidate.path),
      ...tracks ? candidatePathsOnTracks(edge, tracks) : [],
      routedBefore.get(edge) ?? []
    ];
    const others = visibleEdges.filter((other) => other !== edge).map(basePointsFor);
    return paths.map((path) => simplifyPolyline(dedupeConsecutivePoints(path))).filter(
      (path) => path.length >= 2 && staysInsideBand(path, band) && hopsStayInsideBand(path, others, band, EDGE_ROUTING.LINE_HOP_RADIUS)
    ).filter((path) => {
      const pathSegments = segmentsFor(path);
      return !pathHitsNode(edge, pathSegments) && !pathEntersItsEnds(edge, pathSegments) && sharedTrackConflictsFor(edge, path, pathSegments, 1).size === 0;
    });
  };
  const bestInLaneCandidate = (edge, band) => {
    let best;
    for (const path of inLaneCandidatesFor(edge, band)) {
      if (crossingsNearTips(edge, path) > 0) {
        continue;
      }
      const score = [
        crossingsWithOtherEdges(edge, segmentsFor(path)),
        countOrthogonalBends(path, EPS_LOCAL),
        pathLength(path)
      ];
      const differs = best ? score.findIndex((value, i) => value !== best.score[i]) : -1;
      if (!best || differs >= 0 && score[differs] < best.score[differs]) {
        best = { path, score };
      }
    }
    return best?.path;
  };
  const keepSameLaneEdgesInside = () => {
    let roundIsCurrent = false;
    for (const edge of visibleEdges) {
      const band = sharedLaneBand(edge, laneModel, nodeByIdMap);
      if (!band || staysInsideBand(edge.points ?? [], band)) {
        continue;
      }
      if (!roundIsCurrent) {
        round = startRound();
        roundIsCurrent = true;
      }
      const best = bestInLaneCandidate(edge, band);
      if (best) {
        edge.points = best.map((point) => ({ ...point }));
        roundIsCurrent = false;
      }
    }
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    round = startRound();
    const current = crossingSnapshot();
    const currentCrossings = current.count;
    if (currentCrossings === 0) {
      break;
    }
    const crossingCountByEdge = currentCrossingsByEdge(current);
    let bestEdge;
    let bestPath;
    let bestCrossings = currentCrossings;
    let bestBends = Number.POSITIVE_INFINITY;
    for (const edge of current.edges) {
      const route = {
        crossings: currentCrossings,
        bends: countOrthogonalBends(basePointsFor(edge), EPS_LOCAL),
        length: pathLength(basePointsFor(edge))
      };
      const settled = currentCrossings - (crossingCountByEdge.get(edge) ?? 0);
      for (const { path: candidate, rerouted, bends: candidateBends } of candidatesFor(edge)) {
        const candidateCrossings = crossingsIfBest(
          edge,
          rerouted,
          candidateBends,
          settled,
          bestCrossings,
          bestBends
        );
        if (!improvesRoute(candidate, candidateCrossings, candidateBends, route)) {
          continue;
        }
        if (candidateCrossings > bestCrossings || candidateCrossings === bestCrossings && candidateBends >= bestBends) {
          continue;
        }
        const candidateSegments = segmentsFor(candidate);
        if (pathHitsNode(edge, candidateSegments) || sharedTrackConflictsFor(edge, candidate, candidateSegments, 1).size > 0) {
          continue;
        }
        bestEdge = edge;
        bestPath = candidate;
        bestCrossings = candidateCrossings;
        bestBends = candidateBends;
      }
    }
    if (bestEdge && bestPath) {
      bestEdge.points = bestPath.map((point) => ({ ...point }));
      continue;
    }
    const pairedReplacement = bestPairedReplacement(current);
    if (!pairedReplacement) {
      break;
    }
    for (const [edge, points] of pairedReplacement) {
      edge.points = points;
    }
  }
  keepSameLaneEdgesInside();
}
function segmentLiesWithin(inner, outer) {
  const within3 = (value, a, b) => value >= Math.min(a, b) - EPS_LOCAL && value <= Math.max(a, b) + EPS_LOCAL;
  if (inner.horizontal && outer.horizontal && Math.abs(inner.a.y - outer.a.y) < EPS_LOCAL) {
    return within3(inner.a.x, outer.a.x, outer.b.x) && within3(inner.b.x, outer.a.x, outer.b.x);
  }
  if (inner.vertical && outer.vertical && Math.abs(inner.a.x - outer.a.x) < EPS_LOCAL) {
    return within3(inner.a.y, outer.a.y, outer.b.y) && within3(inner.b.y, outer.a.y, outer.b.y);
  }
  return false;
}

// core/src/layout/swimlane/direction/detourSimplification.ts
var EPS4 = 1e-3;
var MIN_SHARED2 = 8;
function simplifyDetouredEdges(edges, nodes) {
  const { nodeInfoById, realNodeRects } = collectRealNodeBounds(nodes);
  const sides2 = ["top", "bottom", "left", "right"];
  const ANCHOR = 20;
  const outsideTracks = {
    top: Math.min(...realNodeRects.map((node) => node.rect.top)) - ANCHOR,
    bottom: Math.max(...realNodeRects.map((node) => node.rect.bottom)) + ANCHOR,
    left: Math.min(...realNodeRects.map((node) => node.rect.left)) - ANCHOR,
    right: Math.max(...realNodeRects.map((node) => node.rect.right)) + ANCHOR
  };
  const buildOrthogonalPathCandidates = (src, srcSide, dst, dstSide) => {
    const paths = [];
    const base = buildOrthogonalPortPath(src, srcSide, dst, dstSide, ANCHOR, EPS4);
    if (base) {
      paths.push(base);
    }
    if (srcSide === dstSide) {
      paths.push(buildSameSideTrackPath(src, srcSide, dst, outsideTracks[srcSide]));
    }
    return paths;
  };
  const pathHitsNode = (pts, excludeIds) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (segmentHitsAnyRect(a, b, realNodeRects, excludeIds, 1)) {
        return true;
      }
    }
    return false;
  };
  const pathConflictCount = (path, currentEdge, includeIncidentEdges = false) => {
    let conflicts = 0;
    const pathSegments = orthogonalSegmentsForPoints(path, EPS4);
    const currentStart = currentEdge.start;
    const currentEnd = currentEdge.end;
    for (const other of edges) {
      if (other === currentEdge || other.isLayoutOnly) {
        continue;
      }
      const otherStart = other.start;
      const otherEnd = other.end;
      if (!includeIncidentEdges && currentStart && currentEnd && (otherStart === currentStart || otherStart === currentEnd || otherEnd === currentStart || otherEnd === currentEnd)) {
        continue;
      }
      const otherPts = other.points;
      if (!otherPts || otherPts.length < 2) {
        continue;
      }
      for (const pathSegment of pathSegments) {
        for (const otherSegment of orthogonalSegmentsForPoints(otherPts, EPS4)) {
          if (orthogonalSegmentsCross(
            pathSegment.a,
            pathSegment.b,
            otherSegment.a,
            otherSegment.b,
            EPS4,
            EPS4
          )) {
            conflicts++;
            continue;
          }
          if (sameAxisSegmentOverlapLength(pathSegment, otherSegment, EPS4) >= MIN_SHARED2) {
            conflicts++;
          }
        }
      }
    }
    return conflicts;
  };
  const BEND_THRESHOLD = 4;
  const nearestSideOfRect = (pt2, info) => {
    const dTop = Math.abs(pt2.y - info.rect.top);
    const dBottom = Math.abs(pt2.y - info.rect.bottom);
    const dLeft = Math.abs(pt2.x - info.rect.left);
    const dRight = Math.abs(pt2.x - info.rect.right);
    let best = "top";
    let bestDist = dTop;
    if (dBottom < bestDist) {
      best = "bottom";
      bestDist = dBottom;
    }
    if (dLeft < bestDist) {
      best = "left";
      bestDist = dLeft;
    }
    if (dRight < bestDist) {
      best = "right";
    }
    return best;
  };
  const faceClaims = /* @__PURE__ */ new Map();
  const addFaceClaim = (nodeId, side, edgeId) => {
    const claims = faceClaims.get(nodeId) ?? [];
    claims.push({ side, edgeId });
    faceClaims.set(nodeId, claims);
  };
  for (const e of edges) {
    if (e.isLayoutOnly) {
      continue;
    }
    const pts = e.points ?? [];
    if (pts.length < 1) {
      continue;
    }
    const eId = e.id ?? "";
    const startId = e.start;
    const endId = e.end;
    if (startId) {
      const info = nodeInfoById.get(startId);
      if (info) {
        addFaceClaim(startId, nearestSideOfRect(pts[0], info), eId);
      }
    }
    if (endId) {
      const info = nodeInfoById.get(endId);
      if (info) {
        addFaceClaim(endId, nearestSideOfRect(pts[pts.length - 1], info), eId);
      }
    }
  }
  const faceIsClaimed = (nodeId, side, ignoreEdgeId) => {
    return faceClaims.get(nodeId)?.some((c) => c.edgeId !== ignoreEdgeId && c.side === side) ?? false;
  };
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const pts = edge.points;
    if (!pts || pts.length < 2) {
      continue;
    }
    const currentBends = countOrthogonalBends(pts, EPS4);
    if (currentBends < BEND_THRESHOLD) {
      continue;
    }
    const srcId = edge.start;
    const dstId = edge.end;
    if (!srcId || !dstId) {
      continue;
    }
    const srcInfo = nodeInfoById.get(srcId);
    const dstInfo = nodeInfoById.get(dstId);
    if (!srcInfo || !dstInfo) {
      continue;
    }
    const edgeId = edge.id ?? "";
    const currentCrossingConflicts = pathConflictCount(pts, edge, true);
    const currentNonIncidentConflicts = pathConflictCount(pts, edge);
    let bestPath;
    let bestCrossingConflicts = currentCrossingConflicts;
    let bestBends = currentBends;
    for (const srcSide of sides2) {
      if (faceIsClaimed(srcId, srcSide, edgeId)) {
        continue;
      }
      const srcPort = portForRectSide(srcInfo, srcSide);
      for (const dstSide of sides2) {
        if (faceIsClaimed(dstId, dstSide, edgeId)) {
          continue;
        }
        const dstPort = portForRectSide(dstInfo, dstSide);
        for (const path of buildOrthogonalPathCandidates(srcPort, srcSide, dstPort, dstSide)) {
          if (pathHitsNode(path, [srcId, dstId])) {
            continue;
          }
          const pathBends = countOrthogonalBends(path, EPS4);
          if (currentCrossingConflicts > 0) {
            const pathCrossingConflicts = pathConflictCount(path, edge, true);
            if (pathCrossingConflicts > bestCrossingConflicts || pathCrossingConflicts === bestCrossingConflicts && pathBends >= bestBends) {
              continue;
            }
            bestCrossingConflicts = pathCrossingConflicts;
            bestBends = pathBends;
            bestPath = path;
            continue;
          }
          if (pathConflictCount(path, edge) > currentNonIncidentConflicts) {
            continue;
          }
          if (pathBends < bestBends) {
            bestBends = pathBends;
            bestPath = path;
          }
        }
      }
    }
    if (bestPath) {
      edge.points = bestPath;
      const refreshSrc = faceClaims.get(srcId);
      if (refreshSrc) {
        faceClaims.set(
          srcId,
          refreshSrc.filter((c) => c.edgeId !== edgeId)
        );
      }
      const refreshDst = faceClaims.get(dstId);
      if (refreshDst) {
        faceClaims.set(
          dstId,
          refreshDst.filter((c) => c.edgeId !== edgeId)
        );
      }
      addFaceClaim(srcId, nearestSideOfRect(bestPath[0], srcInfo), edgeId);
      addFaceClaim(dstId, nearestSideOfRect(bestPath[bestPath.length - 1], dstInfo), edgeId);
    }
  }
}

// core/src/layout/swimlane/direction/spikeRemoval.ts
var EPS5 = 1e-3;
function isSpike(a, b, c) {
  const dx1 = b.x - a.x;
  const dy1 = b.y - a.y;
  const dx2 = c.x - b.x;
  const dy2 = c.y - b.y;
  if (dx1 * dx2 + dy1 * dy2 >= 0) {
    return false;
  }
  const shorter = Math.min(Math.hypot(dx1, dy1), Math.hypot(dx2, dy2));
  return shorter > 0 && Math.abs(dx1 * dy2 - dy1 * dx2) < EPS5 * shorter;
}
function cutSpikes(given) {
  let points = given;
  let at = spikeAt(points);
  while (at >= 0) {
    points = dedupeConsecutivePoints(points.filter((_, i) => i !== at));
    at = spikeAt(points);
  }
  return points === given ? points : simplifyPolyline(points);
}
function spikeAt(points) {
  return points.findIndex(
    (point, i) => i > 0 && i < points.length - 1 && isSpike(points[i - 1], point, points[i + 1])
  );
}
function collapseRouteSpikes(edges) {
  let changed = false;
  for (const edge of edges) {
    const points = edge.points;
    if (edge.isLayoutOnly || !points || points.length < 3) {
      continue;
    }
    const given = dedupeConsecutivePoints(points);
    const collapsed = cutSpikes(given);
    if (collapsed.length >= 2 && collapsed !== given) {
      edge.points = collapsed;
      changed = true;
    }
  }
  return changed;
}

// core/src/layout/swimlane/direction/labelAnchoring.ts
var EPS6 = 1e-3;
var MARKER_CLEARANCE_LENGTH = 10;
var MARKER_CLEARANCE_HALF_WIDTH = 7;
function markerClearanceRectFor(pts, atStart) {
  const terminalIndex = atStart ? 0 : pts.length - 1;
  const step = atStart ? 1 : -1;
  const tip = pts[terminalIndex];
  const inner = pts[terminalIndex + step];
  if (!tip || !inner) {
    return void 0;
  }
  const dx = inner.x - tip.x;
  const dy = inner.y - tip.y;
  const len = Math.abs(dx) + Math.abs(dy);
  if (len < EPS6) {
    return void 0;
  }
  if (Math.abs(dy) <= EPS6) {
    const x2 = tip.x + Math.sign(dx) * MARKER_CLEARANCE_LENGTH;
    return {
      left: Math.min(tip.x, x2),
      right: Math.max(tip.x, x2),
      top: tip.y - MARKER_CLEARANCE_HALF_WIDTH,
      bottom: tip.y + MARKER_CLEARANCE_HALF_WIDTH
    };
  }
  if (Math.abs(dx) <= EPS6) {
    const y2 = tip.y + Math.sign(dy) * MARKER_CLEARANCE_LENGTH;
    return {
      left: tip.x - MARKER_CLEARANCE_HALF_WIDTH,
      right: tip.x + MARKER_CLEARANCE_HALF_WIDTH,
      top: Math.min(tip.y, y2),
      bottom: Math.max(tip.y, y2)
    };
  }
  return {
    left: Math.min(tip.x, inner.x),
    right: Math.max(tip.x, inner.x),
    top: Math.min(tip.y, inner.y),
    bottom: Math.max(tip.y, inner.y)
  };
}
function isStraightJoin(a, b, c) {
  const first = { x: b.x - a.x, y: b.y - a.y };
  const second = { x: c.x - b.x, y: c.y - b.y };
  const chord = Math.hypot(c.x - a.x, c.y - a.y);
  return first.x * second.x + first.y * second.y > 0 && Math.abs(first.x * second.y - first.y * second.x) < EPS6 * chord;
}
function withoutStraightJoins(route) {
  const points = dedupeConsecutivePoints(route, EPS6);
  return points.filter((point, i) => {
    const before = points[i - 1];
    const after = points[i + 1];
    return !before || !after || !isStraightJoin(before, point, after);
  });
}
function normalizeRect(rect) {
  return {
    left: Math.min(rect.left, rect.right),
    right: Math.max(rect.left, rect.right),
    top: Math.min(rect.top, rect.bottom),
    bottom: Math.max(rect.top, rect.bottom)
  };
}
function labelOverlapsOwnMarker(rect, pts) {
  const visiblePts = dedupeConsecutivePoints(pts);
  const startMarker = markerClearanceRectFor(visiblePts, true);
  const endMarker = markerClearanceRectFor(visiblePts, false);
  return [startMarker, endMarker].some(
    (marker) => marker && rectsOverlap(rect, normalizeRect(marker))
  );
}
function midpointThen(seg, ts, anchorAtT) {
  return [{ midX: seg.midX, midY: seg.midY }, ...ts.map((t) => anchorAtT(seg, t))];
}
function anchorLabelsToPolyline(edges, nodeByIdMap) {
  const allEdgeSegments = [];
  for (const other of edges) {
    if (other.isLayoutOnly) {
      continue;
    }
    const pts = other.points;
    if (!pts || pts.length < 2) {
      continue;
    }
    for (let i = 0; i < pts.length - 1; i++) {
      allEdgeSegments.push({ edgeId: other.id, p1: pts[i], p2: pts[i + 1] });
    }
  }
  const foreignNodeRects = [];
  const laneGroups = [];
  const laneModel = buildLaneModel([...nodeByIdMap.values()]);
  for (const n of nodeByIdMap.values()) {
    const isGroup = n.isGroup;
    if (laneModel.isLane(n.id)) {
      const rect2 = rectOfNodeBounds(n);
      if (rect2) {
        laneGroups.push({
          id: n.id,
          rect: rect2
        });
      }
      continue;
    }
    if (isGroup) {
      continue;
    }
    if (n.isEdgeLabel) {
      continue;
    }
    const rect = rectOfNodeBounds(n);
    if (!rect) {
      continue;
    }
    foreignNodeRects.push({
      nodeId: n.id,
      rect
    });
  }
  const LABEL_PLACEMENT_BUFFER = 3;
  const LABEL_LANE_MARGIN = 1;
  const LABEL_ENDPOINT_CLEARANCE = 12;
  const LABEL_BEND_CLEARANCE = EDGE_ROUTING.CORNER_RADIUS * Math.SQRT2;
  const labelOverlapsForeignNode = (labelId, rect) => {
    const buffered = inflateRect(rect, LABEL_PLACEMENT_BUFFER);
    for (const { nodeId, rect: nr } of foreignNodeRects) {
      if (nodeId === labelId) {
        continue;
      }
      if (rectsOverlap(buffered, nr)) {
        return true;
      }
    }
    return false;
  };
  const labelOverlapsForeignEdge = (edgeId, rect) => {
    const buffered = inflateRect(rect, LABEL_PLACEMENT_BUFFER);
    for (const s of allEdgeSegments) {
      if (s.edgeId === edgeId) {
        continue;
      }
      if (segmentBoundsOverlapRect(s.p1, s.p2, buffered)) {
        return true;
      }
    }
    return false;
  };
  const labelOverlapsAnything = (labelId, edgeId, rect) => labelOverlapsForeignNode(labelId, rect) || labelOverlapsForeignEdge(edgeId, rect);
  const placedLabelRects = [];
  const findContainingLane = (rect) => {
    for (const { id, rect: laneRect } of laneGroups) {
      if (rectContainsRect(laneRect, rect)) {
        return id;
      }
    }
    return void 0;
  };
  const overlapsPlacedLabel = (labelId, rect) => placedLabelRects.some(
    (placed2) => placed2.labelId !== labelId && rectsOverlap(rect, placed2.rect)
  );
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const labelId = edge.labelNodeId;
    if (!labelId) {
      continue;
    }
    const labelNode = nodeByIdMap.get(labelId);
    if (!labelNode) {
      continue;
    }
    const pts = edge.points ? withoutStraightJoins(edge.points) : void 0;
    if (!pts || pts.length < 2) {
      continue;
    }
    const lw = labelNode.width ?? 0;
    const lh = labelNode.height ?? 0;
    if (lw <= 0 || lh <= 0) {
      continue;
    }
    const segments = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      if (dx < EPS6 && dy < EPS6) {
        continue;
      }
      if (dx >= EPS6 && dy >= EPS6) {
        continue;
      }
      segments.push({
        idx: i,
        length: dx + dy,
        orientation: dx >= EPS6 ? "horizontal" : "vertical",
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2
      });
    }
    if (segments.length === 0) {
      continue;
    }
    const middleSegments = segments.length >= 3 ? segments.slice(1, -1) : segments;
    const poolBase = middleSegments.length > 0 ? middleSegments : segments;
    const labelLongAxis = lw >= lh ? "horizontal" : "vertical";
    const rankSegments = (pool) => {
      return [...pool].sort((a, b) => {
        const aLongAxis = a.orientation === labelLongAxis;
        const bLongAxis = b.orientation === labelLongAxis;
        if (aLongAxis !== bLongAxis) {
          return aLongAxis ? -1 : 1;
        }
        const aFits = a.length >= (a.orientation === "horizontal" ? lw : lh) + 2;
        const bFits = b.length >= (b.orientation === "horizontal" ? lw : lh) + 2;
        if (aFits !== bFits) {
          return aFits ? -1 : 1;
        }
        return b.length - a.length;
      });
    };
    const firstVisibleSegment = segments[0];
    const lastVisibleSegment = segments[segments.length - 1];
    const ALONG_SEGMENT_TS = [0.5, 0.25, 0.75, 0.05, 0.95, 0.15, 0.85, 0.1, 0.9];
    const anchorAtT = (seg, t) => {
      const a = pts[seg.idx];
      const b = pts[seg.idx + 1];
      return {
        midX: a.x + (b.x - a.x) * t,
        midY: a.y + (b.y - a.y) * t
      };
    };
    const clamp2 = (value, min, max) => Math.min(max, Math.max(min, value));
    const pointInsideRectInclusive = (point, rect) => point.midX >= rect.left - EPS6 && point.midX <= rect.right + EPS6 && point.midY >= rect.top - EPS6 && point.midY <= rect.bottom + EPS6;
    const placementForAnchor = (anchor) => {
      const centeredRect = rectFromCenterSize(anchor.midX, anchor.midY, lw, lh);
      const centeredLane = findContainingLane(centeredRect);
      if (centeredLane) {
        return { laneId: centeredLane, anchor, rect: centeredRect };
      }
      const containingLane = laneGroups.find(({ rect }) => pointInsideRectInclusive(anchor, rect));
      if (!containingLane) {
        return void 0;
      }
      const minX = containingLane.rect.left + lw / 2 + LABEL_LANE_MARGIN;
      const maxX = containingLane.rect.right - lw / 2 - LABEL_LANE_MARGIN;
      const minY = containingLane.rect.top + lh / 2 + LABEL_LANE_MARGIN;
      const maxY = containingLane.rect.bottom - lh / 2 - LABEL_LANE_MARGIN;
      if (minX > maxX || minY > maxY) {
        return void 0;
      }
      const clampedAnchor = {
        midX: clamp2(anchor.midX, minX, maxX),
        midY: clamp2(anchor.midY, minY, maxY)
      };
      const clampedRect = rectFromCenterSize(clampedAnchor.midX, clampedAnchor.midY, lw, lh);
      return pointInsideRectInclusive(anchor, clampedRect) ? { laneId: containingLane.id, anchor: clampedAnchor, rect: clampedRect } : void 0;
    };
    const distanceAlongSegment = (seg, anchor, endpoint) => seg.orientation === "horizontal" ? Math.abs(anchor.midX - endpoint.x) : Math.abs(anchor.midY - endpoint.y);
    const labelHalfExtentOf = (seg) => seg.orientation === "horizontal" ? lw / 2 : lh / 2;
    const labelClearsTerminalEndpoints = (seg, anchor) => {
      const requiredDistance = labelHalfExtentOf(seg) + LABEL_ENDPOINT_CLEARANCE;
      if (seg === firstVisibleSegment) {
        const start = pts[seg.idx];
        if (distanceAlongSegment(seg, anchor, start) + EPS6 < requiredDistance) {
          return false;
        }
      }
      if (seg === lastVisibleSegment) {
        const end = pts[seg.idx + 1];
        if (distanceAlongSegment(seg, anchor, end) + EPS6 < requiredDistance) {
          return false;
        }
      }
      return clearsBends(seg, anchor);
    };
    const clearsBends = (seg, anchor) => {
      const bends = [
        seg === firstVisibleSegment ? void 0 : pts[seg.idx],
        seg === lastVisibleSegment ? void 0 : pts[seg.idx + 1]
      ];
      return bends.every(
        (bend) => !bend || distanceAlongSegment(seg, anchor, bend) + EPS6 >= labelHalfExtentOf(seg) + LABEL_BEND_CLEARANCE
      );
    };
    const clearRangeTs = (seg, endClearance = labelHalfExtentOf(seg) + LABEL_ENDPOINT_CLEARANCE, fractions = [0.5, 0.25, 0.75, 0.1, 0.9]) => {
      if (fractions.length === 0) {
        return [];
      }
      const bendClearance = labelHalfExtentOf(seg) + LABEL_BEND_CLEARANCE;
      const low = (seg === firstVisibleSegment ? endClearance : bendClearance) / seg.length;
      const high = 1 - (seg === lastVisibleSegment ? endClearance : bendClearance) / seg.length;
      if (low > high + EPS6) {
        return [];
      }
      if (high - low <= EPS6) {
        return [(low + high) / 2];
      }
      return fractions.map((f) => low + (high - low) * f);
    };
    const trySegmentTs = (seg, ts) => {
      for (const t of ts) {
        const placement = placementForAnchor(anchorAtT(seg, t));
        if (!placement || !labelClearsTerminalEndpoints(seg, placement.anchor)) {
          continue;
        }
        if (labelOverlapsOwnMarker(placement.rect, pts)) {
          continue;
        }
        if (overlapsPlacedLabel(labelId, placement.rect)) {
          continue;
        }
        if (!labelOverlapsAnything(labelId, edge.id, placement.rect)) {
          return { laneId: placement.laneId, anchor: placement.anchor };
        }
      }
      return void 0;
    };
    const tryPool = (pool) => {
      const rankedPool = rankSegments(pool);
      for (const seg of rankedPool) {
        const match = trySegmentTs(seg, ALONG_SEGMENT_TS) ?? trySegmentTs(seg, clearRangeTs(seg));
        if (match) {
          return match;
        }
      }
      return void 0;
    };
    const findLaneContainingFallback = (pool, requireEndpointClearance, allowForeignEdgeOverlap = false, offMiddle = []) => {
      const rankedPool = rankSegments(pool);
      for (const seg of rankedPool) {
        const ts = offMiddle.length > 0 ? clearRangeTs(seg, 0, offMiddle) : [];
        for (const anchor of midpointThen(seg, ts, anchorAtT)) {
          const placement = placementForAnchor(anchor);
          const clears = placement && (requireEndpointClearance ? labelClearsTerminalEndpoints(seg, placement.anchor) : clearsBends(seg, placement.anchor));
          if (placement && clears && !labelOverlapsOwnMarker(placement.rect, pts) && !overlapsPlacedLabel(labelId, placement.rect) && !labelOverlapsForeignNode(labelId, placement.rect) && (allowForeignEdgeOverlap || !labelOverlapsForeignEdge(edge.id, placement.rect))) {
            return { laneId: placement.laneId, anchor: placement.anchor };
          }
        }
      }
      return void 0;
    };
    const chosen = tryPool(poolBase) ?? (poolBase.length < segments.length ? tryPool(segments) : void 0) ?? findLaneContainingFallback(segments, true) ?? findLaneContainingFallback(segments, false) ?? findLaneContainingFallback(segments, false, true) ?? // Last, so a label placed by the stages above stays there: the ends of what the bends leave.
    findLaneContainingFallback(segments, false, false, [0.5, 0, 1]);
    if (chosen) {
      labelNode.x = chosen.anchor.midX;
      labelNode.y = chosen.anchor.midY;
      labelNode.parentId = chosen.laneId;
    }
    rememberLabelBox(placedLabelRects, labelId, labelNode, lw, lh);
  }
}
function rememberLabelBox(placed2, labelId, labelNode, width, height) {
  if (labelNode.x === void 0 || labelNode.y === void 0) {
    return;
  }
  const entry = { labelId, rect: rectFromCenterSize(labelNode.x, labelNode.y, width, height) };
  const priorIdx = placed2.findIndex((other) => other.labelId === labelId);
  if (priorIdx >= 0) {
    placed2[priorIdx] = entry;
  } else {
    placed2.push(entry);
  }
}

// core/src/layout/swimlane/direction/siblingSharedFaceRouting.ts
var EPS7 = 1e-6;
var MIN_PORT_SPACING2 = 8;
var PORT_SHIFT2 = MIN_PORT_SPACING2 / 2;
var PAIR_SIBLING_SHIFT = EDGE_ROUTING.MIN_ARROWHEAD_SPACING;
var LABEL_CLEARANCE_BUFFER = 3;
var CLEAR_SHIFTS = [EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE, EDGE_ROUTING.MIN_ARROWHEAD_SPACING];
function crowdsFaceNeighbour(edges, edge, nodeId, { cx, cy }, end, axis) {
  const centre2 = { x: cx, y: cy };
  const across2 = axis === "x" ? "y" : "x";
  const faceSide = Math.sign(end[across2] - centre2[across2]);
  for (const other of edges) {
    if (other === edge || other.isLayoutOnly || !other.points?.length) {
      continue;
    }
    const attached = [
      ...other.end === nodeId ? [other.points.at(-1)] : [],
      ...other.start === nodeId ? [other.points[0]] : []
    ];
    if (attached.some(
      (p) => Math.sign(p[across2] - centre2[across2]) === faceSide && Math.abs(p[axis] - end[axis]) < EDGE_ROUTING.MIN_ARROWHEAD_SPACING - EPS7
    )) {
      return true;
    }
  }
  return false;
}
function touchesCornerOfAnotherRoute(edges, edge, line) {
  return edges.some(
    (other) => other !== edge && !other.isLayoutOnly && Boolean(other.points?.length) && routesTouchAtBend(line, other.points, EDGE_ROUTING.ROUTE_TOUCH_TOLERANCE)
  );
}
function pairKey(a, b) {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}
function shiftDeltas(effectiveShift) {
  const shifts = /* @__PURE__ */ new Set([effectiveShift, ...CLEAR_SHIFTS.map((s) => Math.max(s, effectiveShift))]);
  return [0, ...[...shifts].flatMap((shift) => [shift, -shift])];
}
function staysOnFaces(ctx, src, dst) {
  const { srcInfo, dstInfo } = ctx.nodePair;
  const [lo, hi] = ctx.shiftAxis === "x" ? ["left", "right"] : ["top", "bottom"];
  const on = (p, r) => p[ctx.shiftAxis] > r[lo] && p[ctx.shiftAxis] < r[hi];
  return on(src, srcInfo.rect) && on(dst, dstInfo.rect);
}
function rescueLine(edges, edge, ctx) {
  const { srcId, dstId, srcInfo, dstInfo } = ctx.nodePair;
  let crowded;
  for (const delta of ctx.deltas) {
    const src = { ...ctx.targetSrc, [ctx.shiftAxis]: ctx.targetSrc[ctx.shiftAxis] + delta };
    const dst = { ...ctx.targetDst, [ctx.shiftAxis]: ctx.targetDst[ctx.shiftAxis] + delta };
    if (!staysOnFaces(ctx, src, dst) || segmentHitsAnyRect(src, dst, ctx.realNodeRects, [srcId, dstId], 1) || segmentConflictsWithAnyEdge(src, dst, edges, edge, { epsilon: EPS7 })) {
      continue;
    }
    const rescued = [src, dst];
    if (crowdsFaceNeighbour(edges, edge, srcId, srcInfo, src, ctx.shiftAxis) || crowdsFaceNeighbour(edges, edge, dstId, dstInfo, dst, ctx.shiftAxis) || touchesCornerOfAnotherRoute(edges, edge, rescued)) {
      crowded ??= rescued;
      continue;
    }
    return rescued;
  }
  return crowded;
}
function straightenCollinearSiblingDetours(edges, nodes) {
  const { nodeInfoById, realNodeRects } = collectRealNodeBounds(nodes);
  const labelDimById = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    const id = n.id;
    if (n.isGroup) {
      continue;
    }
    if (n.isEdgeLabel) {
      labelDimById.set(id, {
        w: n.width ?? 0,
        h: n.height ?? 0
      });
    }
  }
  const pairSiblingsOf = (thisEdge, thisSrcId, thisDstId) => {
    const targetPair = pairKey(thisSrcId, thisDstId);
    return edges.filter(
      (other) => other !== thisEdge && !other.isLayoutOnly && other.start && other.end && pairKey(other.start, other.end) === targetPair
    );
  };
  const labelClearanceFor = (thisEdge, siblings, axis) => {
    let maxHalf = 0;
    for (const { labelNodeId } of [thisEdge, ...siblings]) {
      const dim = labelNodeId ? labelDimById.get(labelNodeId) : void 0;
      if (dim) {
        maxHalf = Math.max(maxHalf, axis === "x" ? dim.w / 2 : dim.h / 2);
      }
    }
    return maxHalf > 0 ? maxHalf + LABEL_CLEARANCE_BUFFER : 0;
  };
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const pts = edge.points;
    if (!classifyThreeSegmentRoute(pts, EPS7)) {
      continue;
    }
    const nodePair = getNodePairGeometry(edge, nodeInfoById, EPS7);
    if (!nodePair) {
      continue;
    }
    const { srcId, dstId, srcInfo, dstInfo, collinearX, collinearY } = nodePair;
    if (collinearX === collinearY) {
      continue;
    }
    let targetSrc;
    let targetDst;
    if (collinearX) {
      const dstBelow = dstInfo.cy > srcInfo.cy;
      targetSrc = { x: srcInfo.cx, y: dstBelow ? srcInfo.rect.bottom : srcInfo.rect.top };
      targetDst = { x: dstInfo.cx, y: dstBelow ? dstInfo.rect.top : dstInfo.rect.bottom };
    } else {
      const dstEast = dstInfo.cx > srcInfo.cx;
      targetSrc = { x: dstEast ? srcInfo.rect.right : srcInfo.rect.left, y: srcInfo.cy };
      targetDst = { x: dstEast ? dstInfo.rect.left : dstInfo.rect.right, y: dstInfo.cy };
    }
    if (segmentHitsAnyRect(targetSrc, targetDst, realNodeRects, [srcId, dstId], 1)) {
      continue;
    }
    const shiftAxis = collinearX ? "x" : "y";
    const siblings = pairSiblingsOf(edge, srcId, dstId);
    const labelShift = labelClearanceFor(edge, siblings, shiftAxis);
    const effectiveShift = Math.max(
      labelShift,
      siblings.length > 0 ? PAIR_SIBLING_SHIFT : PORT_SHIFT2
    );
    const rescued = rescueLine(edges, edge, {
      nodePair,
      targetSrc,
      targetDst,
      deltas: shiftDeltas(effectiveShift),
      shiftAxis,
      realNodeRects
    });
    if (rescued) {
      edge.points = rescued;
    }
  }
}

// core/src/layout/swimlane/direction/sharedTrackNudging.ts
function nudgeSharedInteriorSubpaths(edges, nodeByIdMap) {
  const EPS_LOCAL2 = 1e-3;
  const MIN_SHARED3 = 8;
  const TRACK_SHIFT = 7;
  const MIN_TRACK_GAP = TRACK_SHIFT;
  const SOURCE_DETOUR_STUB = 20;
  const BUFFER = 2;
  const MAX_ITERATIONS = 12;
  const { realNodeRects, labelNodeRects: labelRects } = collectNodeRectEntries(
    nodeByIdMap.values()
  );
  const nodeHits = buildRectHitIndex(realNodeRects, BUFFER);
  const labelHits = buildRectHitIndex(labelRects, BUFFER);
  let round;
  const segmentsFor2 = (edge, points) => {
    return orthogonalSegmentsForPoints(points, EPS_LOCAL2).map((segment) => ({
      ...segment,
      edge,
      interior: segment.index >= 1 && segment.index <= points.length - 3
    }));
  };
  const allSegments = () => {
    const result = [];
    for (const edge of edges) {
      if (edge.isLayoutOnly) {
        continue;
      }
      const points = edge.points;
      if (!points || points.length < 2) {
        continue;
      }
      result.push(...segmentsFor2(edge, dedupeConsecutivePoints(points)));
    }
    return result;
  };
  const hasCrowdedParallelTrack = (a, b) => {
    if (a.horizontal && b.horizontal) {
      return overlapLength(a.a.x, a.b.x, b.a.x, b.b.x) >= MIN_SHARED3 && Math.abs(a.a.y - b.a.y) < MIN_TRACK_GAP;
    }
    if (a.vertical && b.vertical) {
      return overlapLength(a.a.y, a.b.y, b.a.y, b.b.y) >= MIN_SHARED3 && Math.abs(a.a.x - b.a.x) < MIN_TRACK_GAP;
    }
    return false;
  };
  const candidateIsSafe = (edge, candidate) => {
    const sourceId = edge.start;
    const targetId = edge.end;
    const candidateSegments = segmentsFor2(edge, candidate);
    if (candidateSegments.length !== candidate.length - 1) {
      return false;
    }
    const endpointIds = [sourceId, targetId].filter((id) => Boolean(id));
    const ownLabelIds = edge.labelNodeId ? [edge.labelNodeId] : [];
    for (const segment of candidateSegments) {
      if (nodeHits.hits(segment.a, segment.b, endpointIds)) {
        return false;
      }
      if (labelHits.hits(segment.a, segment.b, ownLabelIds)) {
        return false;
      }
    }
    for (const candidateSegment of candidateSegments) {
      for (const other of round.lines.sameAxisNear(candidateSegment, MIN_TRACK_GAP + 1)) {
        if (other.owner.edge !== edge && hasCrowdedParallelTrack(candidateSegment, other.owner)) {
          return false;
        }
      }
    }
    return round.crossings.count(candidateSegments) === countSegmentCrossings(candidateSegments, round.byEdge.get(edge) ?? [], EPS_LOCAL2);
  };
  const shiftedCandidate2 = (segment, shift) => {
    const points = dedupeConsecutivePoints(segment.edge.points ?? []);
    if (points.length < 4 || segment.index >= points.length - 1) {
      return void 0;
    }
    const candidate = points.map((p) => ({ ...p }));
    if (segment.horizontal) {
      candidate[segment.index].y += shift;
      candidate[segment.index + 1].y += shift;
    } else if (segment.vertical) {
      candidate[segment.index].x += shift;
      candidate[segment.index + 1].x += shift;
    } else {
      return void 0;
    }
    return segmentsFor2(segment.edge, candidate).length === candidate.length - 1 ? candidate : void 0;
  };
  const nodeCenter = (node, rect) => ({
    x: node.x ?? (rect.left + rect.right) / 2,
    y: node.y ?? (rect.top + rect.bottom) / 2
  });
  const sourceDetourContextFor = (segment) => {
    const edge = segment.edge;
    const points = dedupeConsecutivePoints(edge.points ?? []);
    if (points.length !== 4 || segment.index !== 1) {
      return void 0;
    }
    const sourceNode = edge.start ? nodeByIdMap.get(edge.start) : void 0;
    const targetNode = edge.end ? nodeByIdMap.get(edge.end) : void 0;
    const sourceRect = sourceNode ? rectOfNodeBounds(sourceNode) : void 0;
    const targetRect = targetNode ? rectOfNodeBounds(targetNode) : void 0;
    const tail = points.slice(segment.index + 2);
    if (!sourceNode || !targetNode || !sourceRect || !targetRect || tail.length === 0) {
      return void 0;
    }
    return {
      sourceCenter: nodeCenter(sourceNode, sourceRect),
      targetCenter: nodeCenter(targetNode, targetRect),
      sourceRect,
      tail
    };
  };
  const verticalSourceDetour = (segment, shift, sourceCenter, targetCenter, sourceRect, tail) => {
    const targetBelow = targetCenter.y >= sourceCenter.y;
    const sourcePortY = targetBelow ? sourceRect.bottom : sourceRect.top;
    const stubY = sourcePortY + (targetBelow ? SOURCE_DETOUR_STUB : -SOURCE_DETOUR_STUB);
    if (targetBelow && segment.b.y <= stubY + EPS_LOCAL2 || !targetBelow && segment.b.y >= stubY - EPS_LOCAL2) {
      return void 0;
    }
    const railX = segment.a.x + shift;
    return dedupeConsecutivePoints(
      [
        { x: sourceCenter.x, y: sourcePortY },
        { x: sourceCenter.x, y: stubY },
        { x: railX, y: stubY },
        { x: railX, y: segment.b.y },
        ...tail
      ],
      EPS_LOCAL2
    );
  };
  const horizontalSourceDetour = (segment, shift, sourceCenter, targetCenter, sourceRect, tail) => {
    const targetRight = targetCenter.x >= sourceCenter.x;
    const sourcePortX = targetRight ? sourceRect.right : sourceRect.left;
    const stubX = sourcePortX + (targetRight ? SOURCE_DETOUR_STUB : -SOURCE_DETOUR_STUB);
    if (targetRight && segment.b.x <= stubX + EPS_LOCAL2 || !targetRight && segment.b.x >= stubX - EPS_LOCAL2) {
      return void 0;
    }
    const railY = segment.a.y + shift;
    return dedupeConsecutivePoints(
      [
        { x: sourcePortX, y: sourceCenter.y },
        { x: stubX, y: sourceCenter.y },
        { x: stubX, y: railY },
        { x: segment.b.x, y: railY },
        ...tail
      ],
      EPS_LOCAL2
    );
  };
  const sourceDetourCandidate = (segment, shift) => {
    const context = sourceDetourContextFor(segment);
    if (!context) {
      return void 0;
    }
    if (segment.vertical) {
      return verticalSourceDetour(
        segment,
        shift,
        context.sourceCenter,
        context.targetCenter,
        context.sourceRect,
        context.tail
      );
    }
    if (segment.horizontal) {
      return horizontalSourceDetour(
        segment,
        shift,
        context.sourceCenter,
        context.targetCenter,
        context.sourceRect,
        context.tail
      );
    }
    return void 0;
  };
  const shifts = [
    -TRACK_SHIFT,
    TRACK_SHIFT,
    -2 * TRACK_SHIFT,
    2 * TRACK_SHIFT,
    -3 * TRACK_SHIFT,
    3 * TRACK_SHIFT
  ];
  const startRound = (segments) => {
    const byEdge = /* @__PURE__ */ new Map();
    for (const segment of segments) {
      const own = byEdge.get(segment.edge) ?? [];
      own.push(segment);
      byEdge.set(segment.edge, own);
    }
    return {
      position: new Map(segments.map((segment, index) => [segment, index])),
      byEdge,
      lines: buildSegmentLineIndex(segments.map((segment) => ({ owner: segment, segment }))),
      crossings: buildSegmentCrossingIndex(segments, EPS_LOCAL2),
      fixes: /* @__PURE__ */ new Map()
    };
  };
  const fixFor = (segment) => {
    let fix = round.fixes.get(segment);
    if (fix === void 0) {
      fix = null;
      for (const shift of shifts) {
        const direct = shiftedCandidate2(segment, shift);
        if (direct && candidateIsSafe(segment.edge, direct)) {
          fix = direct;
          break;
        }
        const detoured = sourceDetourCandidate(segment, shift);
        if (detoured && candidateIsSafe(segment.edge, detoured)) {
          fix = detoured;
          break;
        }
      }
      round.fixes.set(segment, fix);
    }
    return fix;
  };
  const crowdingAfter = (first) => {
    const from = round.position.get(first) ?? 0;
    const place = (segment) => round.position.get(segment) ?? 0;
    return [...round.lines.sameAxisNear(first, MIN_TRACK_GAP + 1)].map((entry) => entry.owner).filter(
      (second) => place(second) > from && second.edge !== first.edge && hasCrowdedParallelTrack(first, second)
    ).sort((a, b) => place(a) - place(b));
  };
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    const segments = allSegments();
    round = startRound(segments);
    let fixed = false;
    for (let i = 0; i < segments.length && !fixed; i++) {
      const first = segments[i];
      for (const second of crowdingAfter(first)) {
        const candidates = [first, second].filter((segment) => segment.interior);
        for (const segment of candidates) {
          const fix = fixFor(segment);
          if (fix) {
            segment.edge.points = fix;
            fixed = true;
            break;
          }
        }
        if (fixed) {
          break;
        }
      }
    }
    if (!fixed) {
      return;
    }
  }
}

// core/src/layout/swimlane/direction/alignedEdgeStraightening.ts
var ALIGNED_CENTRE_TOLERANCE = 1;
function placed(node) {
  const rect = node && !node.isGroup ? rectOfNodeBounds(node) : void 0;
  return node && rect ? { node, rect, cx: node.x ?? 0, cy: node.y ?? 0 } : void 0;
}
function verticalLine(src, dst) {
  const down = dst.rect.top > src.rect.bottom;
  if (!down && dst.rect.bottom >= src.rect.top) {
    return void 0;
  }
  const [srcSide, dstSide] = down ? ["bottom", "top"] : ["top", "bottom"];
  return {
    from: { node: src.node, rect: src.rect, side: srcSide },
    to: { node: dst.node, rect: dst.rect, side: dstSide },
    points: [
      { x: src.cx, y: down ? src.rect.bottom : src.rect.top },
      { x: src.cx, y: down ? dst.rect.top : dst.rect.bottom }
    ]
  };
}
function horizontalLine(src, dst) {
  const right = dst.rect.left > src.rect.right;
  if (!right && dst.rect.right >= src.rect.left) {
    return void 0;
  }
  const [srcSide, dstSide] = right ? ["right", "left"] : ["left", "right"];
  return {
    from: { node: src.node, rect: src.rect, side: srcSide },
    to: { node: dst.node, rect: dst.rect, side: dstSide },
    points: [
      { x: right ? src.rect.right : src.rect.left, y: src.cy },
      { x: right ? dst.rect.left : dst.rect.right, y: src.cy }
    ]
  };
}
function crossGroupPair(edge, nodeByIdMap) {
  const src = placed(nodeByIdMap.get(edge.start));
  const dst = placed(nodeByIdMap.get(edge.end));
  if (!src || !dst || src.node === dst.node) {
    return void 0;
  }
  return src.node.parentId === dst.node.parentId ? void 0 : [src, dst];
}
function straightLineFor(edge, nodeByIdMap) {
  const pair = crossGroupPair(edge, nodeByIdMap);
  if (!pair) {
    return void 0;
  }
  const [src, dst] = pair;
  if (Math.abs(src.cx - dst.cx) <= ALIGNED_CENTRE_TOLERANCE) {
    return verticalLine(src, dst);
  }
  return Math.abs(src.cy - dst.cy) <= ALIGNED_CENTRE_TOLERANCE ? horizontalLine(src, dst) : void 0;
}
var isAlready = (current, line) => current.length === line.length && current.every((p, i) => Math.abs(p.x - line[i].x) < EPS2 && Math.abs(p.y - line[i].y) < EPS2);
function lineIsClear(edge, line, current, edges, obstacles) {
  return faceIsOwn(line.from, edge, edges) && faceIsOwn(line.to, edge, edges) && clearOfNodes(edge, line.points, obstacles) && clearOfOtherEdges(edge, current, line.points, edges);
}
function straighten(edge, edges, nodeByIdMap, obstacles) {
  const line = straightLineFor(edge, nodeByIdMap);
  const current = dedupeConsecutivePoints(edge.points ?? [], EPS2);
  if (!line || current.length < 2 || isAlready(current, line.points)) {
    return false;
  }
  if (!lineIsClear(edge, line, current, edges, obstacles)) {
    return false;
  }
  edge.points = line.points;
  return true;
}
function straightenOpposedPair(edge, edges, nodeByIdMap, obstacles) {
  const twins = edges.filter(
    (o) => o !== edge && !o.isLayoutOnly && o.start === edge.end && o.end === edge.start
  );
  const twin = twins[0];
  const line = straightLineFor(edge, nodeByIdMap);
  const current = dedupeConsecutivePoints(edge.points ?? [], EPS2);
  const twinCurrent = dedupeConsecutivePoints(twin?.points ?? [], EPS2);
  if (!twin || twins.length > 1 || !line || current.length < 3 || twinCurrent.length < 2 || [line.from, line.to].some((f) => hasVertexFaces(f.node.shape))) {
    return false;
  }
  const others = edges.filter((o) => o !== edge && o !== twin);
  if (!faceIsOwn(line.from, edge, others) || !faceIsOwn(line.to, edge, others)) {
    return false;
  }
  const axis = line.points[0].x === line.points[1].x ? "x" : "y";
  const half = EDGE_ROUTING.MIN_ARROWHEAD_SPACING / 2;
  const centre2 = line.points[0][axis];
  const fits = [line.from.rect, line.to.rect].every((r) => {
    const [lo, hi] = axis === "x" ? [r.left, r.right] : [r.top, r.bottom];
    return centre2 - 2 * half >= lo && centre2 + 2 * half <= hi;
  });
  if (!fits) {
    return false;
  }
  const shifted = (d) => line.points.map((p) => ({ ...p, [axis]: p[axis] + d }));
  for (const sign of [-1, 1]) {
    const mine = shifted(sign * half);
    const theirs = shifted(-sign * half).reverse();
    if (clearOfNodes(edge, mine, obstacles) && clearOfNodes(twin, theirs, obstacles) && clearOfOtherEdges(edge, current, mine, others) && clearOfOtherEdges(twin, twinCurrent, theirs, others)) {
      edge.points = mine;
      twin.points = theirs;
      return true;
    }
  }
  return false;
}
function straightenAlignedCrossLaneEdges(edges, nodeByIdMap) {
  const obstacles = collectNodeRectEntries(nodeByIdMap.values());
  let changed = false;
  for (const edge of edges) {
    if (!edge.isLayoutOnly && (straighten(edge, edges, nodeByIdMap, obstacles) || // v13 (#636): or with its opposed twin, side by side.
    straightenOpposedPair(edge, edges, nodeByIdMap, obstacles))) {
      changed = true;
    }
  }
  return changed;
}

// core/src/layout/swimlane/direction/terminalLegAlignment.ts
var isDiamond = (node) => isDiamondShape(node.shape);
var near = (a, b) => Math.abs(a - b) < EPS2;
var within = (value, lo, hi) => value >= lo - EPS2 && value <= hi + EPS2;
function verticalLegFace(endpoint, next, rect) {
  if (!sameX(endpoint, next, EPS2) || !within(endpoint.x, rect.left, rect.right)) {
    return void 0;
  }
  if (near(endpoint.y, rect.bottom) && next.y > endpoint.y) {
    return "bottom";
  }
  return near(endpoint.y, rect.top) && next.y < endpoint.y ? "top" : void 0;
}
function horizontalLegFace(endpoint, next, rect) {
  if (!sameY(endpoint, next, EPS2) || !within(endpoint.y, rect.top, rect.bottom)) {
    return void 0;
  }
  if (near(endpoint.x, rect.right) && next.x > endpoint.x) {
    return "right";
  }
  return near(endpoint.x, rect.left) && next.x < endpoint.x ? "left" : void 0;
}
var faceOfLeg = (endpoint, next, rect) => verticalLegFace(endpoint, next, rect) ?? horizontalLegFace(endpoint, next, rect);
function terminalFrom(edge, node, rect, outward) {
  const side = faceOfLeg(outward[0], outward[1], rect);
  if (!side) {
    return void 0;
  }
  const axis = runsAlongFace(side);
  return near(outward[1][axis], outward[2][axis]) ? void 0 : { edge, node, rect, side, route: outward };
}
var endpointId = (edge, atStart) => atStart ? edge.start : edge.end;
function terminalAt(edge, atStart, nodeByIdMap) {
  const route = dedupeConsecutivePoints(edge.points ?? [], EPS2);
  const node = nodeByIdMap.get(endpointId(edge, atStart));
  const rect = node ? rectOfNodeBounds(node) : void 0;
  if (!node || !rect || route.length < 3) {
    return void 0;
  }
  return terminalFrom(edge, node, rect, atStart ? route : route.reverse());
}
function alignedCoord({ node, rect, side, route }) {
  const axis = runsAlongFace(side);
  const centre2 = (axis === "x" ? node.x : node.y) ?? 0;
  const along = route[0][axis];
  if (Math.abs(along - centre2) < EPS2) {
    return void 0;
  }
  if (isDiamond(node)) {
    return centre2;
  }
  const [lo, hi] = axis === "x" ? [rect.left, rect.right] : [rect.top, rect.bottom];
  return Math.min(along - lo, hi - along) <= CORNER_CLEARANCE + EPS2 ? centre2 : void 0;
}
function alignTerminal(terminal, edges, obstacles, atStart) {
  const target = alignedCoord(terminal);
  if (target === void 0 || !faceIsOwn(terminal, terminal.edge, edges)) {
    return false;
  }
  const axis = runsAlongFace(terminal.side);
  const [endpoint, legEnd, ...rest] = terminal.route;
  const movedOutward = simplifyPolyline(
    dedupeConsecutivePoints(
      [{ ...endpoint, [axis]: target }, { ...legEnd, [axis]: target }, ...rest],
      EPS2
    )
  );
  const current = atStart ? terminal.route : [...terminal.route].reverse();
  const moved = atStart ? movedOutward : [...movedOutward].reverse();
  if (!clearOfNodes(terminal.edge, moved, obstacles) || !clearOfOtherEdges(terminal.edge, current, moved, edges)) {
    return false;
  }
  terminal.edge.points = moved;
  return true;
}
function alignTerminalLegsToPorts(edges, nodeByIdMap) {
  const obstacles = collectNodeRectEntries(nodeByIdMap.values());
  let changed = false;
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    for (const atStart of [true, false]) {
      const terminal = terminalAt(edge, atStart, nodeByIdMap);
      if (terminal && alignTerminal(terminal, edges, obstacles, atStart)) {
        changed = true;
      }
    }
  }
  return changed;
}

// core/src/layout/swimlane/postProcessing.ts
function alignTerminalLegsAndRefresh(edges, nodeByIdMap) {
  const straightened = straightenAlignedCrossLaneEdges(edges, nodeByIdMap);
  if (alignTerminalLegsToPorts(edges, nodeByIdMap) || straightened) {
    anchorLabelsToPolyline(edges, nodeByIdMap);
    prepareEdgeEndpointsForRenderer(edges, nodeByIdMap);
  }
}
function postProcessSwimlaneLayout(layout, direction) {
  const nodes = layout.nodes;
  const edges = layout.edges;
  const contentNodes = nodes.filter((n) => !n.isGroup);
  if ((direction === "LR" || direction === "RL") && contentNodes.length > 0 && !applyLrDirectionTransform(layout, direction)) {
    return;
  }
  if (direction === "BT" && contentNodes.length > 0 && !applyBtDirectionTransform(layout)) {
    return;
  }
  for (const edge of edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const pts = edge.points;
    if (!pts || pts.length < 2) {
      continue;
    }
    edge.points = simplifyPolyline(orthogonalizePolyline(pts));
  }
  simplifyDetouredEdges(edges, nodes);
  straightenCollinearSiblingDetours(edges, nodes);
  portSwapToLShape(edges, nodes);
  const nodeByIdMap = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    nodeByIdMap.set(n.id, n);
  }
  anchorLabelsToPolyline(edges, nodeByIdMap);
  clipEdgeEndpointsToNodeBoundaries(edges, nodeByIdMap);
  collapseShortTerminalStub(edges, nodeByIdMap);
  nudgeSharedInteriorSubpaths(edges, nodeByIdMap);
  separateSharedRenderedTerminalLanes(edges, nodeByIdMap);
  collapseRedundantRectangularDoglegs(edges, nodeByIdMap);
  liftObstacleHuggingSameSideRails(edges, nodeByIdMap);
  swapDestinationTerminalTailsToReduceCrossings(edges, nodeByIdMap);
  const finalizeRenderedEdges = () => {
    resolveRenderedOrthogonalCrossings(edges, nodeByIdMap);
    separateSharedRenderedTerminalLanes(edges, nodeByIdMap);
    reassignCrossingExternalRailChannels(edges, nodeByIdMap);
    shortcutRedundantOrthogonalJogs(edges, nodeByIdMap);
    anchorLabelsToPolyline(edges, nodeByIdMap);
    prepareEdgeEndpointsForRenderer(edges, nodeByIdMap);
    liftObstacleHuggingSameSideRails(edges, nodeByIdMap);
    liftRailsOffForeignEdgeLabels(edges, nodeByIdMap);
    anchorLabelsToPolyline(edges, nodeByIdMap);
    prepareEdgeEndpointsForRenderer(edges, nodeByIdMap);
  };
  finalizeRenderedEdges();
  nudgeSharedInteriorSubpaths(edges, nodeByIdMap);
  finalizeRenderedEdges();
  alignTerminalLegsAndRefresh(edges, nodeByIdMap);
  if (collapseRouteSpikes(edges)) {
    anchorLabelsToPolyline(edges, nodeByIdMap);
    prepareEdgeEndpointsForRenderer(edges, nodeByIdMap);
  }
  liftTopLaneTitleBandsAboveRails(edges, nodeByIdMap, direction);
  shiftLeftLaneTitleBandsLeftOfRails(edges, nodeByIdMap, direction);
  liftTopLaneTitleBandsAboveRails(edges, nodeByIdMap, direction);
  shiftLeftLaneTitleBandsLeftOfRails(edges, nodeByIdMap, direction);
  const originals = cropEdgeEndsToShapes(edges, nodeByIdMap);
  if (originals.size) {
    prepareEdgeEndpointsForRenderer([...originals.keys()], nodeByIdMap);
    revertUnsafeCrops(originals, nodeByIdMap);
    anchorLabelsToPolyline(edges, nodeByIdMap);
    restoreLabelledDetours(originals, nodeByIdMap);
  }
}

// core/src/layout/swimlane/compare.ts
function byCodeUnit(a, b) {
  if (a < b) return -1;
  return a > b ? 1 : 0;
}

// core/src/layout/swimlane/phase0.helpers.ts
function normalizeGraph(g) {
  const nodeById = new Map(g.nodeById);
  const seen = /* @__PURE__ */ new Set();
  const edges = [];
  for (const e of g.edges) {
    if (!nodeById.has(e.src) || !nodeById.has(e.dst)) {
      continue;
    }
    const key = `${e.id}:${e.src}->${e.dst}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    edges.push(e);
  }
  const nodes = [...nodeById.keys()];
  return { nodes, edges, layout: g.layout, nodeById };
}
function incoming(g, v) {
  return g.edges.filter((e) => e.dst === v);
}
function buildSuccessorMap(g) {
  const succs = /* @__PURE__ */ new Map();
  for (const v of g.nodes) {
    succs.set(v, []);
  }
  for (const e of g.edges) {
    succs.get(e.src).push(e.dst);
  }
  return succs;
}
function buildSortedSuccessorMap(g) {
  const succs = buildSuccessorMap(g);
  for (const successors of succs.values()) {
    successors.sort(byCodeUnit);
  }
  return succs;
}
function buildInDegreeMap(g) {
  const indeg = /* @__PURE__ */ new Map();
  for (const v of g.nodes) {
    indeg.set(v, 0);
  }
  for (const e of g.edges) {
    indeg.set(e.dst, (indeg.get(e.dst) ?? 0) + 1);
  }
  return indeg;
}
function sortedZeroInDegreeNodes(g, indeg) {
  const sorted = [...indeg.entries()].filter(([, degree]) => degree === 0).map(([id]) => id).sort(byCodeUnit);
  const linked = new Set(g.edges.flatMap((e) => [e.src, e.dst]));
  const isUnconnected = (id) => !linked.has(id) && !g.nodeById.get(id)?.isGroup;
  const unconnected = [...indeg.keys()].filter((id) => indeg.get(id) === 0 && isUnconnected(id));
  let next = 0;
  return sorted.map((id) => isUnconnected(id) ? unconnected[next++] : id);
}
function buildPredecessorSuccessorMaps(g, includeEdge = () => true) {
  const preds = /* @__PURE__ */ new Map();
  const succs = /* @__PURE__ */ new Map();
  for (const v of g.nodes) {
    preds.set(v, []);
    succs.set(v, []);
  }
  for (const e of g.edges) {
    if (!includeEdge(e)) {
      continue;
    }
    succs.get(e.src).push(e.dst);
    preds.get(e.dst).push(e.src);
  }
  return { preds, succs };
}
function buildLayersFromRanks(g, order, rankOf, opts) {
  let maxRank = 0;
  for (const v of g.nodes) {
    if (opts?.skipGroups && g.nodeById.get(v)?.isGroup) {
      continue;
    }
    maxRank = Math.max(maxRank, rankOf[v] ?? 0);
  }
  const layers = Array.from({ length: maxRank + 1 }, () => []);
  for (const v of order) {
    if (opts?.skipGroups && g.nodeById.get(v)?.isGroup) {
      continue;
    }
    layers[Math.max(0, rankOf[v] ?? 0)].push(v);
  }
  return layers;
}
function topoSortIfAcyclic(g) {
  const indeg = buildInDegreeMap(g);
  const queue = sortedZeroInDegreeNodes(g, indeg);
  const order = [];
  const adj = buildSortedSuccessorMap(g);
  while (queue.length) {
    const u = queue.shift();
    order.push(u);
    for (const v of adj.get(u) ?? []) {
      indeg.set(v, (indeg.get(v) ?? 0) - 1);
      if ((indeg.get(v) ?? 0) === 0) {
        let i = 0;
        while (i < queue.length && queue[i] < v) {
          i++;
        }
        queue.splice(i, 0, v);
      }
    }
  }
  return order.length === g.nodes.length ? order : null;
}
function buildLayerIndex(layer) {
  const m = /* @__PURE__ */ new Map();
  let index = 0;
  for (const id of layer) {
    m.set(id, index);
    index++;
  }
  return m;
}
function countInversions(values) {
  const tmp = new Array(values.length);
  const count = (left, right) => {
    if (right - left <= 1) {
      return 0;
    }
    const mid = left + right >> 1;
    let inversions = count(left, mid) + count(mid, right);
    let i = left;
    let j = mid;
    let k = left;
    while (i < mid || j < right) {
      if (j >= right || i < mid && values[i] <= values[j]) {
        tmp[k++] = values[i++];
      } else {
        tmp[k++] = values[j++];
        inversions += mid - i;
      }
    }
    for (let t = left; t < right; t++) {
      values[t] = tmp[t];
    }
    return inversions;
  };
  return count(0, values.length);
}

// core/src/layout/swimlane/phase1.cycles.ts
function removeCycles_DFS(g) {
  const gn = normalizeGraph(g);
  const adj = /* @__PURE__ */ new Map();
  for (const v of gn.nodes) {
    adj.set(v, []);
  }
  for (const e of gn.edges) {
    adj.get(e.src).push(e);
  }
  for (const arr of adj.values()) {
    arr.sort((a, b) => a.dst === b.dst ? byCodeUnit(a.id, b.id) : byCodeUnit(a.dst, b.dst));
  }
  const color = /* @__PURE__ */ Object.create(null);
  for (const v of gn.nodes) {
    color[v] = 0;
  }
  const reversed = [];
  const dfs = (u) => {
    color[u] = 1;
    for (const e of adj.get(u) ?? []) {
      const v = e.dst;
      if (color[v] === 0) {
        dfs(v);
      } else if (color[v] === 1) {
        reversed.push(e);
      }
    }
    color[u] = 2;
  };
  const inDegree = buildInDegreeMap(gn);
  const seeds = [
    ...gn.nodes.filter((v) => (inDegree.get(v) ?? 0) === 0),
    ...gn.nodes.filter((v) => (inDegree.get(v) ?? 0) !== 0)
  ];
  for (const v of seeds) {
    if (color[v] === 0) {
      dfs(v);
    }
  }
  const toReverse = new Set(reversed.map((e) => `${e.id}:${e.src}->${e.dst}`));
  const acycEdges = gn.edges.map(
    (e) => toReverse.has(`${e.id}:${e.src}->${e.dst}`) ? { id: e.id, src: e.dst, dst: e.src, weight: e.weight, ref: e.ref } : e
  );
  const acyclic = {
    nodes: [...gn.nodes],
    edges: acycEdges,
    layout: gn.layout,
    nodeById: new Map(gn.nodeById)
  };
  return { acyclic, reversed };
}

// core/src/layout/swimlane/phase2.fixed.ts
function assignLayers_Fixed(gAcyclic, ranks) {
  const g = normalizeGraph(gAcyclic);
  const order = topoSortIfAcyclic(g) ?? [...g.nodes].sort();
  const rankOf = /* @__PURE__ */ Object.create(null);
  for (const v of order) {
    if (g.nodeById.get(v)?.isGroup) continue;
    const given = Object.hasOwn(ranks, v) ? ranks[v] : void 0;
    if (given !== void 0) {
      rankOf[v] = given;
      continue;
    }
    let base = 0;
    for (const e of g.edges) if (e.dst === v) base = Math.max(base, (rankOf[e.src] ?? -1) + 1);
    rankOf[v] = base;
  }
  return {
    layers: buildLayersFromRanks(g, order, rankOf, { skipGroups: true }),
    rankOf,
    dummy: /* @__PURE__ */ new Set()
  };
}

// core/src/layout/swimlane/phase2.options.ts
function buildTopLaneMap(g) {
  const model = buildLaneModel(g.layout.nodes);
  const cache = /* @__PURE__ */ new Map();
  for (const id of g.nodes) {
    cache.set(id, model.laneIdOf(id));
  }
  return cache;
}
function createTopLaneResolver(g) {
  const topLaneMap = buildTopLaneMap(g);
  return (id) => topLaneMap.get(id) ?? null;
}
function buildTopLaneOrder(g) {
  const nodes = g.layout.nodes;
  const model = buildLaneModel(nodes);
  const laneNodes = nodes.filter((node) => model.isLane(node.id));
  return [...new Set(laneNodes.map((node) => node.id))].reverse();
}
function resolveTopLaneOrder(g, preferredOrder) {
  const sourceOrder = buildTopLaneOrder(g);
  if (!preferredOrder || preferredOrder.length === 0) {
    return sourceOrder;
  }
  const sourceLaneIds = new Set(sourceOrder);
  const seen = /* @__PURE__ */ new Set();
  const resolved = [];
  for (const laneId of preferredOrder) {
    if (!sourceLaneIds.has(laneId) || seen.has(laneId)) {
      continue;
    }
    seen.add(laneId);
    resolved.push(laneId);
  }
  for (const laneId of sourceOrder) {
    if (seen.has(laneId)) {
      continue;
    }
    resolved.push(laneId);
  }
  return resolved;
}

// core/src/layout/swimlane/driving-tree.ts
function buildDrivingTree(graph, opts) {
  const g = normalizeGraph(graph);
  const laneOf = opts?.laneOf ?? (() => null);
  const rankHint = opts?.rankHint;
  const { preds } = buildPredecessorSuccessorMaps(g);
  for (const arr of preds.values()) {
    arr.sort(byCodeUnit);
  }
  const topoOrder = topoSortIfAcyclic(g) ?? [...g.nodes].sort(byCodeUnit);
  const topoIndex = /* @__PURE__ */ new Map();
  for (const [idx, id] of topoOrder.entries()) {
    topoIndex.set(id, idx);
  }
  const parent = /* @__PURE__ */ new Map();
  const children = /* @__PURE__ */ new Map();
  for (const node of g.nodes) {
    children.set(node, []);
  }
  for (const node of topoOrder) {
    const candidates = (preds.get(node) ?? []).filter((p) => parent.has(p));
    if (candidates.length > 0) {
      const chosen = chooseParent(node, candidates, {
        laneOf,
        rankHint,
        topoIndex
      });
      parent.set(node, chosen);
      children.get(chosen).push(node);
    } else if (!parent.has(node)) {
      parent.set(node, null);
    }
  }
  for (const node of g.nodes) {
    if (!parent.has(node)) {
      parent.set(node, null);
    }
  }
  const rootSet = /* @__PURE__ */ new Set();
  for (const node of g.nodes) {
    if ((parent.get(node) ?? null) === null) {
      rootSet.add(node);
    }
  }
  const roots = [...rootSet].sort((a, b) => {
    const ta = topoIndex.get(a) ?? 0;
    const tb = topoIndex.get(b) ?? 0;
    if (ta === tb) {
      return byCodeUnit(a, b);
    }
    return ta - tb;
  });
  const adjacency = buildAdjacency(g);
  const adjacencyList = /* @__PURE__ */ new Map();
  for (const [node, set] of adjacency.entries()) {
    adjacencyList.set(node, [...set].sort(byCodeUnit));
  }
  const componentOf = assignComponents(adjacencyList);
  const blocks = computeBlocks(adjacencyList);
  const nodeBlocks = /* @__PURE__ */ new Map();
  for (const node of g.nodes) {
    nodeBlocks.set(node, []);
  }
  for (const block of blocks) {
    for (const node of block.nodes) {
      const list = nodeBlocks.get(node);
      if (list) {
        list.push(block.id);
      } else {
        nodeBlocks.set(node, [block.id]);
      }
    }
  }
  const preorder = [];
  const postorder = [];
  const seen = /* @__PURE__ */ new Set();
  const walk = (node) => {
    if (seen.has(node)) {
      return;
    }
    seen.add(node);
    preorder.push(node);
    for (const child of children.get(node) ?? []) {
      walk(child);
    }
    postorder.push(node);
  };
  for (const root of roots) {
    walk(root);
  }
  for (const node of topoOrder) {
    walk(node);
  }
  return {
    parent,
    children,
    roots,
    componentOf,
    blocks,
    nodeBlocks,
    adjacency: adjacencyList,
    preorder,
    postorder,
    topologicalOrder: topoOrder
  };
}
function chooseParent(node, candidates, ctx) {
  const laneNode = ctx.laneOf(node);
  const sorted = [...candidates].sort((a, b) => {
    const laneA = ctx.laneOf(a);
    const laneB = ctx.laneOf(b);
    const sameLaneA = laneA !== null && laneA === laneNode;
    const sameLaneB = laneB !== null && laneB === laneNode;
    if (sameLaneA !== sameLaneB) {
      return sameLaneA ? -1 : 1;
    }
    const rankA = ctx.rankHint?.[a];
    const rankB = ctx.rankHint?.[b];
    if (rankA !== void 0 && rankB !== void 0 && rankA !== rankB) {
      return rankB - rankA;
    }
    const idxA = ctx.topoIndex.get(a) ?? 0;
    const idxB = ctx.topoIndex.get(b) ?? 0;
    if (idxA !== idxB) {
      return idxA - idxB;
    }
    return byCodeUnit(a, b);
  });
  return sorted[0];
}
function buildAdjacency(g) {
  const adjacency = /* @__PURE__ */ new Map();
  for (const node of g.nodes) {
    adjacency.set(node, /* @__PURE__ */ new Set());
  }
  for (const e of g.edges) {
    adjacency.get(e.src).add(e.dst);
    adjacency.get(e.dst).add(e.src);
  }
  return adjacency;
}
function assignComponents(adjacency) {
  const componentOf = /* @__PURE__ */ new Map();
  let componentId = 0;
  for (const node of adjacency.keys()) {
    if (componentOf.has(node)) {
      continue;
    }
    const stack = [node];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (componentOf.has(cur)) {
        continue;
      }
      componentOf.set(cur, componentId);
      for (const next of adjacency.get(cur) ?? []) {
        if (!componentOf.has(next)) {
          stack.push(next);
        }
      }
    }
    componentId++;
  }
  return componentOf;
}
function computeBlocks(adjacency) {
  const discovery = /* @__PURE__ */ new Map();
  const low = /* @__PURE__ */ new Map();
  const edgeStack = [];
  const blocks = [];
  let time = 0;
  const visit = (node, parent) => {
    discovery.set(node, ++time);
    low.set(node, time);
    for (const next of adjacency.get(node) ?? []) {
      if (next === parent) {
        continue;
      }
      if (!discovery.has(next)) {
        edgeStack.push([node, next]);
        visit(next, node);
        low.set(node, Math.min(low.get(node) ?? time, low.get(next) ?? time));
        if ((low.get(next) ?? 0) >= (discovery.get(node) ?? 0)) {
          blocks.push(popBlock(node, next, edgeStack, blocks.length));
        }
      } else if ((discovery.get(next) ?? 0) < (discovery.get(node) ?? 0)) {
        edgeStack.push([node, next]);
        low.set(node, Math.min(low.get(node) ?? time, discovery.get(next) ?? time));
      }
    }
  };
  for (const node of adjacency.keys()) {
    if (!discovery.has(node)) {
      visit(node, null);
    }
  }
  return blocks;
}
function popBlock(u, v, stack, id) {
  const edges = [];
  const nodes = /* @__PURE__ */ new Set();
  while (stack.length > 0) {
    const edge = stack.pop();
    edges.push(edge);
    nodes.add(edge[0]);
    nodes.add(edge[1]);
    if (edge[0] === u && edge[1] === v || edge[0] === v && edge[1] === u) {
      break;
    }
  }
  return { id, edges, nodes: [...nodes] };
}

// core/src/layout/swimlane/phase2.crossCounts.ts
function computeSubtreeCrossCounts(g, rankOf, tree) {
  const nodes = [...g.nodes];
  const indexOf = /* @__PURE__ */ new Map();
  for (const [i, node] of nodes.entries()) {
    indexOf.set(node, i);
  }
  const n = nodes.length;
  const parentIdx = new Array(n).fill(-1);
  const depth = new Array(n).fill(0);
  const queue = [];
  const seen = /* @__PURE__ */ new Set();
  for (const node of nodes) {
    const parentId = tree.parent.get(node) ?? null;
    const idx = indexOf.get(node);
    if (idx === void 0) {
      continue;
    }
    if (parentId === null) {
      parentIdx[idx] = -1;
      depth[idx] = 0;
      if (!seen.has(node)) {
        seen.add(node);
        queue.push(node);
      }
    }
  }
  while (queue.length > 0) {
    const current = queue.shift();
    const currentIdx = indexOf.get(current);
    if (currentIdx === void 0) {
      continue;
    }
    const childList = tree.children.get(current) ?? [];
    for (const child of childList) {
      if (seen.has(child)) {
        continue;
      }
      const childIdx = indexOf.get(child);
      if (childIdx === void 0) {
        continue;
      }
      parentIdx[childIdx] = currentIdx;
      depth[childIdx] = depth[currentIdx] + 1;
      seen.add(child);
      queue.push(child);
    }
  }
  for (const node of nodes) {
    if (seen.has(node)) {
      continue;
    }
    const idx = indexOf.get(node);
    if (idx === void 0) {
      continue;
    }
    parentIdx[idx] = -1;
    depth[idx] = 0;
    seen.add(node);
  }
  const maxLog = Math.max(1, Math.ceil(Math.log2(Math.max(1, n))) + 1);
  const up = Array.from({ length: maxLog }, () => new Array(n).fill(-1));
  for (let i = 0; i < n; i++) {
    up[0][i] = parentIdx[i];
  }
  for (let k = 1; k < maxLog; k++) {
    for (let i = 0; i < n; i++) {
      const prev = up[k - 1][i];
      up[k][i] = prev === -1 ? -1 : up[k - 1][prev];
    }
  }
  const lcaIndex = (a, b) => {
    let aIdx = a;
    let bIdx = b;
    if (aIdx === -1 || bIdx === -1) {
      return -1;
    }
    if (depth[aIdx] < depth[bIdx]) {
      [aIdx, bIdx] = [bIdx, aIdx];
    }
    const diff = depth[aIdx] - depth[bIdx];
    for (let k = 0; k < maxLog; k++) {
      if (diff >> k & 1) {
        aIdx = up[k][aIdx];
        if (aIdx === -1) {
          return -1;
        }
      }
    }
    if (aIdx === bIdx) {
      return aIdx;
    }
    for (let k = maxLog - 1; k >= 0; k--) {
      const upA = up[k][aIdx];
      const upB = up[k][bIdx];
      if (upA === -1 || upB === -1) {
        continue;
      }
      if (upA !== upB) {
        aIdx = upA;
        bIdx = upB;
      }
    }
    return up[0][aIdx];
  };
  const ownCounts = Array.from({ length: n }, () => /* @__PURE__ */ new Map());
  for (const edge of g.edges) {
    let src = edge.src;
    let dst = edge.dst;
    let ru = rankOf[src];
    let rv = rankOf[dst];
    if (ru === void 0 || rv === void 0) {
      continue;
    }
    if (ru > rv) {
      [src, dst] = [dst, src];
      [ru, rv] = [rv, ru];
    }
    if (ru === rv) {
      continue;
    }
    const upperIdx = indexOf.get(src);
    const lowerIdx = indexOf.get(dst);
    if (upperIdx === void 0 || lowerIdx === void 0) {
      continue;
    }
    const lca = lcaIndex(upperIdx, lowerIdx);
    if (lca === -1) {
      continue;
    }
    const bucket = ownCounts[lca];
    for (let layer = ru; layer < rv; layer++) {
      bucket.set(layer, (bucket.get(layer) ?? 0) + 1);
    }
  }
  const crossCounts = /* @__PURE__ */ new Map();
  const mergeInto = (target, source) => {
    if (source.size === 0) {
      return;
    }
    for (const [layer, value] of source) {
      target.set(layer, (target.get(layer) ?? 0) + value);
    }
  };
  const visited = /* @__PURE__ */ new Set();
  const dfs = (node) => {
    const idx = indexOf.get(node);
    visited.add(node);
    const base = idx === void 0 ? void 0 : ownCounts[idx];
    const accumulator = base ? new Map(base) : /* @__PURE__ */ new Map();
    const childList = tree.children.get(node) ?? [];
    for (const child of childList) {
      const childMap = dfs(child);
      const parentLayer = rankOf[node];
      if (parentLayer !== void 0) {
        let map = crossCounts.get(node);
        if (!map) {
          map = /* @__PURE__ */ new Map();
          crossCounts.set(node, map);
        }
        let value = childMap.get(parentLayer) ?? 0;
        const childLayer = rankOf[child];
        if (childLayer !== void 0 && childLayer > parentLayer) {
          value += 1;
        }
        map.set(child, value);
      }
      mergeInto(accumulator, childMap);
    }
    return accumulator;
  };
  for (const root of tree.roots) {
    if (!visited.has(root)) {
      dfs(root);
    }
  }
  for (const node of nodes) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }
  return crossCounts;
}

// core/src/layout/swimlane/phase2.multitree.core.ts
function annotateMinimumLayers(nodes, children, rankOf) {
  const minLayer = /* @__PURE__ */ new Map();
  const annotate = (node) => {
    let minL = rankOf[node] ?? 0;
    const childList = [...children.get(node) ?? []];
    childList.sort(compareByRankThenId(rankOf));
    for (const child of childList) {
      annotate(child);
      const childMin = minLayer.get(child);
      if (childMin !== void 0) {
        minL = Math.min(minL, childMin);
      }
    }
    minLayer.set(node, minL);
  };
  for (const node of nodes) {
    annotate(node);
  }
  return minLayer;
}
function compareByRankThenId(rankOf) {
  return (a, b) => {
    const ra = rankOf[a] ?? 0;
    const rb = rankOf[b] ?? 0;
    return ra === rb ? byCodeUnit(a, b) : ra - rb;
  };
}
function emitNodesInTreeOrder(roots, allNodes, rankOf, orderChildren) {
  let maxRank = 0;
  for (const node of allNodes) {
    const r = rankOf[node] ?? 0;
    if (r > maxRank) {
      maxRank = r;
    }
  }
  const layers = Array.from({ length: maxRank + 1 }, () => []);
  const emitted = /* @__PURE__ */ new Set();
  const emit = (node) => {
    if (emitted.has(node)) {
      return;
    }
    emitted.add(node);
    const layer = rankOf[node] ?? 0;
    (layers[layer] ??= []).push(node);
    for (const child of orderChildren(node)) {
      emit(child);
    }
  };
  for (const root of roots) {
    emit(root);
  }
  for (const node of allNodes) {
    if (!emitted.has(node)) {
      const layer = rankOf[node] ?? 0;
      (layers[layer] ??= []).push(node);
      emitted.add(node);
    }
  }
  return layers;
}
function deduplicateLayers(layers) {
  const result = [];
  for (const layer of layers) {
    const seen = /* @__PURE__ */ new Set();
    const deduped = [];
    for (const id of layer) {
      if (seen.has(id)) {
        continue;
      }
      seen.add(id);
      deduped.push(id);
    }
    result.push(deduped);
  }
  return result;
}

// core/src/layout/swimlane/phase2.multitree.order.ts
function createChildOrderer(children, rankOf, crossCounts, minLayer) {
  return (node) => {
    const raw = children.get(node) ?? [];
    if (raw.length === 0) {
      return [];
    }
    const layer = rankOf[node] ?? 0;
    const future = [];
    const present = [];
    const crossMap = crossCounts.get(node);
    for (const child of raw) {
      const minL = minLayer.get(child) ?? layer;
      if (minL > layer) {
        future.push({ child, min: minL });
      } else {
        present.push(child);
      }
    }
    future.sort((a, b) => {
      if (a.min === b.min) {
        return byCodeUnit(a.child, b.child);
      }
      return a.min - b.min;
    });
    present.sort((a, b) => {
      const ca = crossMap?.get(a) ?? 0;
      const cb = crossMap?.get(b) ?? 0;
      if (ca !== cb) {
        return ca - cb;
      }
      const ma = minLayer.get(a) ?? layer;
      const mb = minLayer.get(b) ?? layer;
      if (ma !== mb) {
        return ma - mb;
      }
      return byCodeUnit(a, b);
    });
    return [...future.map((item) => item.child), ...present];
  };
}
function buildMultitreeLayerOrder(g, rankOf, laneOf) {
  const tree = buildDrivingTree(g, {
    rankHint: rankOf,
    laneOf
  });
  const { children, roots } = tree;
  for (const node of g.nodes) {
    if (!children.has(node)) {
      children.set(node, []);
    }
  }
  const crossCounts = computeSubtreeCrossCounts(g, rankOf, tree);
  const rootsSorted = [...roots].sort(compareByRankThenId(rankOf));
  const minLayer = annotateMinimumLayers(rootsSorted, children, rankOf);
  const orderChildren = createChildOrderer(children, rankOf, crossCounts, minLayer);
  let layers = emitNodesInTreeOrder(rootsSorted, g.nodes, rankOf, orderChildren);
  layers = deduplicateLayers(layers);
  return layers;
}

// core/src/layout/swimlane/phase2.crossOptimization.ts
function countCrossingsBetweenAdjacent(upper, lower, edges) {
  const upperSet = new Set(upper);
  const lowerSet = new Set(lower);
  const li = buildLayerIndex(lower);
  const vs = [];
  for (const e of edges) {
    if (upperSet.has(e.src) && lowerSet.has(e.dst)) {
      vs.push(li.get(e.dst));
    }
  }
  return countInversions(vs);
}
function totalCrossings(layers, edges, rankOf) {
  const expanded = [];
  for (const e of edges) {
    const ru = rankOf[e.src];
    const rv = rankOf[e.dst];
    if (ru === void 0 || rv === void 0 || ru === rv) {
      continue;
    }
    let upper = e.src;
    let lower = e.dst;
    let rUpper = ru;
    let rLower = rv;
    if (ru > rv) {
      upper = e.dst;
      lower = e.src;
      rUpper = rv;
      rLower = ru;
    }
    for (let L = rUpper; L < rLower; L++) {
      expanded.push({ id: `${e.id}@${L}`, src: upper, dst: lower, ref: e.ref });
    }
  }
  let sum = 0;
  for (let i = 0; i + 1 < layers.length; i++) {
    sum += countCrossingsBetweenAdjacent(layers[i], layers[i + 1], expanded);
  }
  return sum;
}
function optimizeRanksByCrossings(g, initialRank) {
  const rankOf = { ...initialRank };
  const { preds } = buildPredecessorSuccessorMaps(g);
  const laneOf = createTopLaneResolver(g);
  const layers = buildMultitreeLayerOrder(g, rankOf, laneOf);
  let best = totalCrossings(layers, g.edges, rankOf);
  const maxPasses = LAYERING.MAX_CROSSING_OPTIMIZATION_PASSES;
  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;
    const nodesByRank = [...g.nodes].sort((a, b) => (rankOf[b] ?? 0) - (rankOf[a] ?? 0));
    for (const v of nodesByRank) {
      const r = rankOf[v] ?? 0;
      if (r === 0) {
        continue;
      }
      let lb = 0;
      for (const u of preds.get(v) ?? []) {
        lb = Math.max(lb, (rankOf[u] ?? 0) + 1);
      }
      if (lb >= r) {
        continue;
      }
      const old = r;
      rankOf[v] = lb;
      const trialLayers = buildMultitreeLayerOrder(g, rankOf, laneOf);
      const score = totalCrossings(trialLayers, g.edges, rankOf);
      if (score < best) {
        best = score;
        changed = true;
      } else {
        rankOf[v] = old;
      }
    }
    if (!changed) {
      break;
    }
  }
  return rankOf;
}

// core/src/layout/swimlane/phase2.crossLaneAdjust.ts
function adjustCrossLaneSources(g, rankOf) {
  const topLaneOf = createTopLaneResolver(g);
  const nodesByRank = [...g.nodes].sort(
    (a, b) => (rankOf[a] ?? 0) - (rankOf[b] ?? 0) || byCodeUnit(a, b)
  );
  for (const v of nodesByRank) {
    const laneV = topLaneOf(v);
    if (!laneV) {
      continue;
    }
    const outEdges = g.edges.filter((e) => e.src === v);
    if (outEdges.length === 0) {
      continue;
    }
    let hasSameLaneSucc = false;
    let crossLaneCount = 0;
    for (const e of outEdges) {
      const laneDst = topLaneOf(e.dst);
      if (laneDst === null || laneDst === laneV) {
        hasSameLaneSucc = true;
      } else {
        crossLaneCount++;
      }
    }
    if (crossLaneCount === 0 || hasSameLaneSucc) {
      continue;
    }
    let crossLaneIncoming = 0;
    let hasSameLanePred = false;
    for (const e of g.edges) {
      if (e.dst !== v) {
        continue;
      }
      const laneSrc = topLaneOf(e.src);
      if (!laneSrc) {
        continue;
      }
      if (laneSrc === laneV) {
        hasSameLanePred = true;
      } else {
        crossLaneIncoming++;
      }
    }
    if (crossLaneIncoming > 0 || !hasSameLanePred) {
      continue;
    }
    const current = rankOf[v] ?? 0;
    const target = current + crossLaneCount;
    let lb = 0;
    for (const e of g.edges) {
      if (e.dst === v) {
        lb = Math.max(lb, (rankOf[e.src] ?? 0) + 1);
      }
    }
    const newRank = Math.max(current, lb, target);
    if (newRank !== current) {
      rankOf[v] = newRank;
    }
  }
}

// core/src/layout/swimlane/phase2.longestPath.ts
function assignLayers_LongestPath(gAcyclic, opts) {
  const g = normalizeGraph(gAcyclic);
  const order = topoSortIfAcyclic(g) ?? [...g.nodes].sort();
  const compact = opts?.compactSingleInput ?? false;
  const topLaneOf = createTopLaneResolver(g);
  let rankOf = /* @__PURE__ */ Object.create(null);
  for (const v of order) {
    const incAll = incoming(g, v);
    const inc = opts?.ignoreCrossLaneEdges ? incAll.filter((e) => {
      const laneSrc = topLaneOf(e.src);
      const laneDst = topLaneOf(v);
      if (!laneSrc || !laneDst) {
        return true;
      }
      return laneSrc === laneDst;
    }) : incAll;
    if (inc.length === 0) {
      rankOf[v] = 0;
    } else if (compact && inc.length === 1) {
      const u = inc[0].src;
      const laneU = topLaneOf(u);
      const laneV = topLaneOf(v);
      if (laneU !== laneV) {
        rankOf[v] = rankOf[u] ?? 0;
      } else {
        rankOf[v] = (rankOf[u] ?? 0) + 1;
      }
    } else {
      let mx = -Infinity;
      for (const e of inc) {
        mx = Math.max(mx, (rankOf[e.src] ?? 0) + 1);
      }
      rankOf[v] = mx === -Infinity ? 0 : mx;
    }
  }
  if (opts?.optimizeRanksByCrossings ?? false) {
    rankOf = optimizeRanksByCrossings(g, rankOf);
  }
  if (opts?.ignoreCrossLaneEdges) {
    adjustCrossLaneSources(g, rankOf);
  }
  const layers = buildMultitreeLayerOrder(g, rankOf, topLaneOf);
  return { layers, rankOf, dummy: /* @__PURE__ */ new Set() };
}

// core/src/layout/swimlane/phase2.gravity.ts
function assignLayers_Gravity(gAcyclic, opts) {
  const g = normalizeGraph(gAcyclic);
  const base = assignLayers_LongestPath(g, {
    compactSingleInput: opts?.compactSingleInput,
    ignoreCrossLaneEdges: opts?.ignoreCrossLaneEdges,
    optimizeRanksByCrossings: opts?.optimizeRanksByCrossings
  });
  const rankOf = { ...base.rankOf };
  const topLaneOf = createTopLaneResolver(g);
  const { preds, succs } = buildPredecessorSuccessorMaps(g, (e) => {
    if (opts?.ignoreCrossLaneEdges) {
      const laneSrc = topLaneOf(e.src);
      const laneDst = topLaneOf(e.dst);
      if (laneSrc && laneDst && laneSrc !== laneDst) {
        return false;
      }
    }
    return true;
  });
  const order = topoSortIfAcyclic(g) ?? [...g.nodes];
  const revOrder = [...order].reverse();
  const clampFeasible = (v, desired) => {
    let lb = 0;
    for (const u of preds.get(v) ?? []) {
      lb = Math.max(lb, (rankOf[u] ?? 0) + 1);
    }
    let ub = Number.POSITIVE_INFINITY;
    const s = succs.get(v) ?? [];
    if (s.length > 0) {
      ub = Math.min(...s.map((w) => (rankOf[w] ?? 0) - 1));
    }
    if (!Number.isFinite(ub)) {
      ub = Math.max(lb, desired);
    }
    return Math.min(Math.max(desired, lb), ub);
  };
  const iters = LAYERING.GRAVITY_ITERATIONS;
  const relaxOrder = (nodeOrder) => {
    let changed = false;
    for (const v of nodeOrder) {
      const ps = preds.get(v) ?? [];
      const ss = succs.get(v) ?? [];
      if (ps.length === 0 && ss.length === 0) {
        continue;
      }
      const predAvg = ps.length > 0 ? ps.reduce((a, u) => a + (rankOf[u] ?? 0) + 1, 0) / ps.length : rankOf[v] ?? 0;
      const succAvg = ss.length > 0 ? ss.reduce((a, w) => a + (rankOf[w] ?? 0) - 1, 0) / ss.length : rankOf[v] ?? 0;
      const desired = Math.round((predAvg + succAvg) / 2);
      const clamped = clampFeasible(v, desired);
      if (clamped !== rankOf[v]) {
        rankOf[v] = clamped;
        changed = true;
      }
    }
    return changed;
  };
  for (let it = 0; it < iters; it++) {
    const forwardChanged = relaxOrder(order);
    const backwardChanged = relaxOrder(revOrder);
    if (!forwardChanged && !backwardChanged) {
      break;
    }
  }
  for (const v of order) {
    let lb = 0;
    for (const u of preds.get(v) ?? []) {
      lb = Math.max(lb, (rankOf[u] ?? 0) + 1);
    }
    if ((rankOf[v] ?? 0) < lb) {
      rankOf[v] = lb;
    }
  }
  for (const v of revOrder) {
    const s = succs.get(v) ?? [];
    if (s.length > 0) {
      const ub = Math.min(...s.map((w) => (rankOf[w] ?? 0) - 1));
      if ((rankOf[v] ?? 0) > ub) {
        rankOf[v] = ub;
      }
    }
  }
  const layers = buildLayersFromRanks(g, order, rankOf);
  return { layers, rankOf, dummy: /* @__PURE__ */ new Set() };
}

// core/src/layout/swimlane/phase2.laneAwareCompact.ts
function topoSortByGenerationIfAcyclic(g) {
  const indeg = buildInDegreeMap(g);
  const adj = buildSortedSuccessorMap(g);
  let frontier = sortedZeroInDegreeNodes(g, indeg);
  const order = [];
  while (frontier.length > 0) {
    const nextFrontier = [];
    for (const u of frontier) {
      order.push(u);
      for (const v of adj.get(u) ?? []) {
        indeg.set(v, (indeg.get(v) ?? 0) - 1);
        if ((indeg.get(v) ?? 0) === 0) {
          nextFrontier.push(v);
        }
      }
    }
    frontier = nextFrontier.sort(byCodeUnit);
  }
  return order.length === g.nodes.length ? order : null;
}
function assignLayers_LaneAwareCompact(gAcyclic, opts) {
  const g = normalizeGraph(gAcyclic);
  const order = opts?.direction === "LR" ? topoSortByGenerationIfAcyclic(g) ?? [...g.nodes].sort() : topoSortIfAcyclic(g) ?? [...g.nodes].sort();
  const topLaneOf = createTopLaneResolver(g);
  const laneOf = (id) => topLaneOf(id) ?? id;
  const rankOf = /* @__PURE__ */ Object.create(null);
  const nextFree = /* @__PURE__ */ new Map();
  const edgeWeight = (u, v) => {
    const ignoreCrossLane = opts?.ignoreCrossLaneEdges ?? true;
    if (ignoreCrossLane) {
      return laneOf(u) === laneOf(v) ? 1 : 0;
    }
    return 1;
  };
  for (const v of order) {
    const node = g.nodeById.get(v);
    if (node?.isGroup) {
      continue;
    }
    const preds = incoming(g, v);
    let base = 0;
    if (preds.length > 0) {
      for (const e of preds) {
        const u = e.src;
        const ru = rankOf[u] ?? 0;
        base = Math.max(base, ru + edgeWeight(u, v));
      }
    }
    const lane = laneOf(v);
    const nf = nextFree.get(lane) ?? 0;
    const L = Math.max(base, nf);
    rankOf[v] = L;
    nextFree.set(lane, L + 1);
  }
  const layers = buildLayersFromRanks(g, order, rankOf, { skipGroups: true });
  return { layers, rankOf, dummy: /* @__PURE__ */ new Set() };
}

// core/src/layout/swimlane/phase2.dummies.ts
function makeProperLayering(layering, gAcyclic) {
  const g = normalizeGraph(gAcyclic);
  const { rankOf } = layering;
  const layers = layering.layers.map((l) => [...l]);
  const dummy = new Set(layering.dummy ? [...layering.dummy] : []);
  let dummySeq = 0;
  const nodeById = new Map(g.nodeById);
  const addDummyAt = (L) => {
    const id = `\0placeholder\0${dummySeq++}`;
    const dn = { id, isGroup: false, isDummy: true, width: 0, height: 0 };
    nodeById.set(id, dn);
    dummy.add(id);
    while (layers.length <= L) {
      layers.push([]);
    }
    layers[L].push(id);
    rankOf[id] = L;
    return id;
  };
  const edgesSorted = [...g.edges].sort((a, b) => {
    if (a.id !== b.id) {
      return byCodeUnit(a.id, b.id);
    }
    return a.src === b.src ? byCodeUnit(a.dst, b.dst) : byCodeUnit(a.src, b.src);
  });
  const newEdges = [];
  for (const e of edgesSorted) {
    const rU = rankOf[e.src] ?? 0;
    const rV = rankOf[e.dst] ?? 0;
    if (rV - rU <= 1) {
      newEdges.push(e);
      continue;
    }
    let prev = e.src;
    for (let L = rU + 1, k = 0; L < rV; L++, k++) {
      const d = addDummyAt(L);
      newEdges.push({ id: `${e.id}#${k}`, src: prev, dst: d, weight: e.weight, ref: e.ref });
      prev = d;
    }
    const lastIndex = rV - rU - 2;
    newEdges.push({
      id: `${e.id}#${Math.max(lastIndex + 1, 0)}`,
      src: prev,
      dst: e.dst,
      weight: e.weight,
      ref: e.ref
    });
  }
  const nodes = [...g.nodes, ...[...dummy].filter((id) => !g.nodes.includes(id))];
  const graphWithDummies = { nodes, edges: newEdges, layout: g.layout, nodeById };
  return { layering: { layers, rankOf, dummy }, graphWithDummies };
}

// core/src/layout/swimlane/phase3.ordering.ts
function median(values) {
  const n = values.length;
  if (n === 0) {
    return Number.POSITIVE_INFINITY;
  }
  const a = [...values].sort((x, y) => x - y);
  if (n % 2 === 1) {
    return a[(n - 1) / 2];
  }
  return 0.5 * (a[n / 2 - 1] + a[n / 2]);
}
function barycenter(values) {
  if (values.length === 0) {
    return Number.POSITIVE_INFINITY;
  }
  const s = values.reduce((acc, v) => acc + v, 0);
  return s / values.length;
}
function edgesAtNodes(edges) {
  const leaving = /* @__PURE__ */ new Map();
  const entering = /* @__PURE__ */ new Map();
  const add = (at, id, e) => {
    const list = at.get(id);
    if (list) {
      list.push(e);
    } else {
      at.set(id, [e]);
    }
  };
  for (const e of edges) {
    add(leaving, e.src, e);
    add(entering, e.dst, e);
  }
  return { leaving, entering };
}
function neighborPositionsFor(targetNodes, fixedIndex, edges, direction) {
  const neighborPositions = /* @__PURE__ */ new Map();
  for (const v of targetNodes) {
    neighborPositions.set(v, []);
  }
  for (const [v, positions] of neighborPositions) {
    const near2 = direction === "down" ? edges.entering.get(v) : edges.leaving.get(v);
    for (const e of near2 ?? []) {
      const position = fixedIndex.get(direction === "down" ? e.src : e.dst);
      if (position !== void 0) {
        positions.push(position);
      }
    }
  }
  return neighborPositions;
}
function currentOrderTieBreak(a, b, currentLayerIndex) {
  const ia = currentLayerIndex.get(a) ?? 0;
  const ib = currentLayerIndex.get(b) ?? 0;
  return ia !== ib ? ia - ib : byCodeUnit(a, b);
}
function sortByHeuristic(nodes, neighborPositions, currentLayerIndex) {
  const medians = new Map(nodes.map((id) => [id, median(neighborPositions.get(id) ?? [])]));
  return [...nodes].sort((a, b) => {
    const sa = medians.get(a);
    const sb = medians.get(b);
    if (sa === sb) {
      return currentOrderTieBreak(a, b, currentLayerIndex);
    }
    if (!isFinite(sa)) {
      return 1;
    }
    if (!isFinite(sb)) {
      return -1;
    }
    return sa - sb;
  });
}
function barycenterMemo(neighborPositions) {
  const known = /* @__PURE__ */ new Map();
  return (id) => {
    let bc = known.get(id);
    if (bc === void 0) {
      bc = barycenter(neighborPositions.get(id) ?? []);
      known.set(id, bc);
    }
    return bc;
  };
}
function reorderLayer(fixedLayer, targetLayer, edges, direction, topLaneOf, laneOrder) {
  const fixedIndex = buildLayerIndex(fixedLayer);
  const currIndex = buildLayerIndex(targetLayer);
  const neighborPositions = neighborPositionsFor(targetLayer, fixedIndex, edges, direction);
  if (!topLaneOf || !laneOrder || laneOrder.length === 0) {
    return sortByHeuristic(targetLayer, neighborPositions, currIndex);
  }
  const byLane = nodesByLane(targetLayer, topLaneOf);
  const result = inLaneOrder(laneOrder, byLane, neighborPositions, currIndex);
  insertNullLaneNodes(result, byLane.get(null), neighborPositions, currIndex);
  return result;
}
function nodesByLane(layer, topLaneOf) {
  const byLane = /* @__PURE__ */ new Map();
  for (const id of layer) {
    const lane = topLaneOf(id);
    const arr = byLane.get(lane) ?? [];
    arr.push(id);
    byLane.set(lane, arr);
  }
  return byLane;
}
function inLaneOrder(laneOrder, byLane, neighborPositions, currIndex) {
  const result = [];
  for (const lane of laneOrder) {
    const nodesInLane = byLane.get(lane);
    if (!nodesInLane || nodesInLane.length === 0) {
      continue;
    }
    const sorted = sortByHeuristic(nodesInLane, neighborPositions, currIndex);
    result.push(...sorted);
  }
  return result;
}
function insertNullLaneNodes(result, nullNodes, neighborPositions, currIndex) {
  if (!nullNodes || nullNodes.length === 0) {
    return;
  }
  const sorted = sortByHeuristic(nullNodes, neighborPositions, currIndex);
  const barycenterOf = barycenterMemo(neighborPositions);
  for (const nid of sorted) {
    const bc = barycenter(neighborPositions.get(nid) ?? []);
    result.splice(insertionIndex(bc, result, barycenterOf), 0, nid);
  }
}
function insertionIndex(bc, result, barycenterOf) {
  if (!isFinite(bc)) {
    return result.length;
  }
  for (const [i, rid] of result.entries()) {
    const rBc = barycenterOf(rid);
    if (bc < rBc) {
      return i;
    }
  }
  return result.length;
}
function crossingsOfNeighbours(left, right) {
  let count = 0;
  let below = 0;
  for (const position of left) {
    while (below < right.length && right[below] < position) {
      below++;
    }
    count += below;
  }
  return count;
}
function farEndPositions(layer, edgesOf, farEnd, other) {
  const otherIndex = buildLayerIndex(other);
  const positions = new Map(layer.map((id) => [id, []]));
  for (const [id, list] of positions) {
    for (const e of edgesOf.get(id) ?? []) {
      const position = otherIndex.get(e[farEnd]);
      if (position !== void 0) {
        list.push(position);
      }
    }
    list.sort((a, b) => a - b);
  }
  return positions;
}
function transposeImprove(upper, current, edges, next, topLaneOf) {
  const best = [...current];
  const above = farEndPositions(current, edges.entering, "src", upper);
  const below = farEndPositions(current, edges.leaving, "dst", next ?? []);
  const crossingsWhileLeft = (a, b) => crossingsOfNeighbours(above.get(a), above.get(b)) + crossingsOfNeighbours(below.get(a), below.get(b));
  const laneOf = lanesOf(current, topLaneOf);
  let improved = true;
  while (improved) {
    improved = swapPass(best, laneOf, crossingsWhileLeft);
  }
  return best;
}
function lanesOf(nodes, topLaneOf) {
  return topLaneOf ? new Map(nodes.map((id) => [id, topLaneOf(id)])) : null;
}
function swapPass(order, laneOf, crossingsWhileLeft) {
  let improved = false;
  for (let i = 0; i + 1 < order.length; i++) {
    const a = order[i];
    const b = order[i + 1];
    if (laneOf && laneOf.get(a) !== laneOf.get(b)) {
      continue;
    }
    if (crossingsWhileLeft(b, a) < crossingsWhileLeft(a, b)) {
      [order[i], order[i + 1]] = [b, a];
      improved = true;
    }
  }
  return improved;
}
function orderLayers(layering, gWithDummies, opts) {
  const layers = layering.layers.map((l) => [...l]);
  const edges = edgesAtNodes(gWithDummies.edges);
  const topLaneOf = createTopLaneResolver(gWithDummies);
  const laneOrder = resolveTopLaneOrder(gWithDummies, opts?.laneOrder);
  for (let s = 0; s < 3; s++) {
    for (let i = 1; i < layers.length; i++) {
      layers[i] = reorderLayer(layers[i - 1], layers[i], edges, "down", topLaneOf, laneOrder);
      layers[i] = transposeImprove(layers[i - 1], layers[i], edges, layers[i + 1], topLaneOf);
    }
    for (let i = layers.length - 2; i >= 0; i--) {
      layers[i] = reorderLayer(layers[i + 1], layers[i], edges, "up", topLaneOf, laneOrder);
      layers[i] = transposeImprove(layers[i + 1], layers[i], edges, layers[i - 1], topLaneOf);
    }
  }
  return { layers };
}

// core/src/layout/swimlane/selfLoops.ts
var LOOP2 = 26;
var LABEL_CLEARANCE = 16;
var LABEL_GAP = 5;
var STACK_GAP = 12;
var LEG_STEP = 6;
var CORNER = 4;
var CLEAR_BUFFER = 3;
var SIDE_TOUCH = 1;
var LANE_MARGIN = 10;
var centre = (n) => ({ x: n.x ?? 0, y: n.y ?? 0 });
var boxFromCenter = (c, w, h) => ({
  left: c.x - w / 2,
  right: c.x + w / 2,
  top: c.y - h / 2,
  bottom: c.y + h / 2
});
var rectOf2 = (n) => boxFromCenter(centre(n), n.width ?? 0, n.height ?? 0);
var across = (side) => side === "left" || side === "right";
var toPoint = (side, u, v) => across(side) ? { x: v, y: u } : { x: u, y: v };
function selfLoopReach(labelOut, extraOut = 0) {
  if (labelOut === void 0) {
    const standoff2 = LOOP2 + extraOut;
    return { standoff: standoff2, reach: standoff2 };
  }
  const standoff = Math.max(LOOP2 + extraOut, LABEL_CLEARANCE + extraOut + labelOut / 2);
  return { standoff, reach: standoff + labelOut / 2 };
}
function selfLoopRoomAcross(layout, isHorizontal) {
  const byId = new Map(layout.nodes.map((n) => [n.id, n]));
  const room = /* @__PURE__ */ new Map();
  for (const edge of layout.edges) {
    if (edge.isLayoutOnly || edge.start !== edge.end) continue;
    const label = edge.labelNodeId ? byId.get(edge.labelNodeId) : void 0;
    const labelOut = label ? (isHorizontal ? label.height : label.width) ?? 0 : void 0;
    const need = selfLoopReach(labelOut).reach + LANE_MARGIN;
    room.set(edge.start, Math.max(room.get(edge.start) ?? 0, need));
  }
  return room;
}
function sideFrame(node, side) {
  const r = rectOf2(node);
  const edge = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }[side];
  const [lo, hi] = across(side) ? [r.top, r.bottom] : [r.left, r.right];
  return { edge, lo, hi, mid: (lo + hi) / 2 };
}
function legOffset(sideLength, labelAcross, nestLevel) {
  const most = Math.max(0, sideLength / 2 - CORNER);
  const base = labelAcross === void 0 ? sideLength / 4 : labelAcross / 2 + LABEL_GAP;
  return Math.min(base + nestLevel * LEG_STEP, most);
}
function boundsOf(points, labelBox) {
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of points) {
    left = Math.min(left, p.x);
    right = Math.max(right, p.x);
    top = Math.min(top, p.y);
    bottom = Math.max(bottom, p.y);
  }
  if (labelBox) {
    left = Math.min(left, labelBox.left);
    right = Math.max(right, labelBox.right);
    top = Math.min(top, labelBox.top);
    bottom = Math.max(bottom, labelBox.bottom);
  }
  return { left, right, top, bottom };
}
function buildCandidate(node, side, label, extraOut, nestLevel) {
  const f = sideFrame(node, side);
  const out = side === "right" || side === "bottom" ? 1 : -1;
  const labelOut = label ? (across(side) ? label.width : label.height) ?? 0 : void 0;
  const labelAcross = label ? (across(side) ? label.height : label.width) ?? 0 : void 0;
  const { standoff, reach } = selfLoopReach(labelOut, extraOut);
  const far = f.edge + out * standoff;
  const offset = legOffset(f.hi - f.lo, labelAcross, nestLevel);
  const [a, b] = [f.mid - offset, f.mid + offset];
  const points = [
    toPoint(side, a, f.edge),
    toPoint(side, a, far),
    toPoint(side, b, far),
    toPoint(side, b, f.edge)
  ];
  const labelCenter = label ? toPoint(side, f.mid, far) : void 0;
  const labelBox = labelCenter ? boxFromCenter(labelCenter, label.width ?? 0, label.height ?? 0) : void 0;
  return {
    points,
    labelCenter,
    labelBox,
    outerEdge: f.edge + out * reach,
    reach,
    bounds: boundsOf(points, labelBox)
  };
}
function preferredSides(direction) {
  switch (direction) {
    case "LR":
      return ["bottom", "top", "left", "right"];
    case "RL":
      return ["bottom", "top", "right", "left"];
    case "BT":
      return ["right", "left", "bottom", "top"];
    default:
      return ["right", "left", "top", "bottom"];
  }
}
function sideAt(node, p) {
  const r = rectOf2(node);
  if (Math.abs(p.x - r.left) <= SIDE_TOUCH) return "left";
  if (Math.abs(p.x - r.right) <= SIDE_TOUCH) return "right";
  if (Math.abs(p.y - r.top) <= SIDE_TOUCH) return "top";
  if (Math.abs(p.y - r.bottom) <= SIDE_TOUCH) return "bottom";
  return void 0;
}
var boxesMeet = (a, b, buf) => a.left - buf < b.right && b.left < a.right + buf && a.top - buf < b.bottom && b.top < a.bottom + buf;
var segmentBox = (a, b) => ({
  left: Math.min(a.x, b.x),
  right: Math.max(a.x, b.x),
  top: Math.min(a.y, b.y),
  bottom: Math.max(a.y, b.y)
});
var shiftPt = (p, axis, by) => {
  if (by === 0) return p;
  return axis === "x" ? { x: p.x + by, y: p.y } : { x: p.x, y: p.y + by };
};
var shiftBox = (b, axis, by) => {
  if (by === 0) return b;
  return axis === "x" ? { ...b, left: b.left + by, right: b.right + by } : { ...b, top: b.top + by, bottom: b.bottom + by };
};
var shiftCoord = (p, plan) => plan.grow > 0 && p[plan.axis] >= plan.cut ? shiftPt(p, plan.axis, plan.grow) : p;
var isCrossSide = (sideways, side) => sideways ? side === "top" || side === "bottom" : side === "left" || side === "right";
function laneWidening(direction, lane, side, outerEdge, nestedDepth) {
  const sideways = direction === "LR" || direction === "RL";
  const axis = sideways ? "y" : "x";
  if (!isCrossSide(sideways, side) || !lane || !isPlaced(lane)) {
    return { axis, laneSide: "hi", grow: 0, cut: Infinity, shiftCandidate: 0 };
  }
  const half = ((axis === "x" ? lane.width : lane.height) ?? 0) / 2;
  const center = lane[axis] ?? 0;
  const margin = (nestedDepth + 1) * LANE_MARGIN;
  if (side === "left" || side === "top") {
    const lo = center - half;
    const grow2 = Math.max(0, lo + margin - outerEdge);
    return { axis, laneSide: "lo", grow: grow2, cut: lo + 0.5, shiftCandidate: grow2 };
  }
  const hi = center + half;
  const grow = Math.max(0, outerEdge - (hi - margin));
  return { axis, laneSide: "hi", grow, cut: hi - 0.5, shiftCandidate: 0 };
}
function candidateHitsBox(points, labelBox, target) {
  if (labelBox && boxesMeet(labelBox, target, CLEAR_BUFFER)) return true;
  for (let i = 1; i < points.length; i++) {
    if (boxesMeet(segmentBox(points[i - 1], points[i]), target, CLEAR_BUFFER)) return true;
  }
  return false;
}
function shiftedCandidate(candidate, plan) {
  const pts = candidate.points.map((p) => shiftPt(p, plan.axis, plan.shiftCandidate));
  const lBox = candidate.labelBox ? shiftBox(candidate.labelBox, plan.axis, plan.shiftCandidate) : void 0;
  return { pts, lBox };
}
function hitsOtherNode(data, node, label, pts, lBox, plan) {
  for (const n of data.nodes) {
    if (n === node || n === label || n.isGroup || n.x === void 0 || n.y === void 0) continue;
    const by = plan.grow > 0 && n[plan.axis] >= plan.cut ? plan.grow : 0;
    if (candidateHitsBox(pts, lBox, shiftBox(rectOf2(n), plan.axis, by))) return true;
  }
  return false;
}
function someEdgeSegment(data, edge, plan, predicate) {
  for (const e of data.edges) {
    const ePts = e.points;
    if (e === edge || e.isLayoutOnly || !ePts || ePts.length < 2) continue;
    for (let j = 1; j < ePts.length; j++) {
      if (predicate(segmentBox(shiftCoord(ePts[j - 1], plan), shiftCoord(ePts[j], plan)))) {
        return true;
      }
    }
  }
  return false;
}
function clearWithShift(ctx, candidate, plan, labelOnly = false) {
  const { pts, lBox } = shiftedCandidate(candidate, plan);
  if (hitsOtherNode(ctx.data, ctx.node, ctx.label, pts, lBox, plan)) return false;
  if (labelOnly && !lBox) return true;
  return !someEdgeSegment(
    ctx.data,
    ctx.edge,
    plan,
    (seg) => labelOnly ? boxesMeet(lBox, seg, CLEAR_BUFFER) : candidateHitsBox(pts, lBox, seg)
  );
}
function clearancePast(side, lBox, seg) {
  switch (side) {
    case "right":
      return seg.right + CLEAR_BUFFER - lBox.left;
    case "left":
      return lBox.right - (seg.left - CLEAR_BUFFER);
    case "bottom":
      return seg.bottom + CLEAR_BUFFER - lBox.top;
    case "top":
      return lBox.bottom - (seg.top - CLEAR_BUFFER);
  }
}
function extraToClearLabel(data, edge, side, candidate, plan) {
  const { lBox } = shiftedCandidate(candidate, plan);
  if (!lBox) return 0;
  let extra = 0;
  someEdgeSegment(data, edge, plan, (seg) => {
    if (boxesMeet(lBox, seg, CLEAR_BUFFER)) {
      extra = Math.max(extra, clearancePast(side, lBox, seg));
    }
    return false;
  });
  return extra;
}
function recordSide(node, p, bucket) {
  const side = sideAt(node, p);
  if (side) bucket.add(side);
}
function usedSidesOf(data, edge, node) {
  const byOther = /* @__PURE__ */ new Set();
  const byLoop = /* @__PURE__ */ new Set();
  for (const e of data.edges) {
    if (e === edge || e.isLayoutOnly || !e.points?.length) continue;
    const bucket = e.start === e.end ? byLoop : byOther;
    if (e.start === node.id) recordSide(node, e.points[0], bucket);
    if (e.end === node.id) recordSide(node, e.points.at(-1), bucket);
  }
  return { byOther, byLoop };
}
function ancestryOf(node, byId, laneModel) {
  if (node.isGroup && laneModel.isLane(node.id)) return { lane: void 0, nested: [] };
  const nested2 = [];
  const seen = /* @__PURE__ */ new Set([node.id]);
  for (let p = node.parentId; p !== void 0 && !seen.has(p); p = byId.get(p)?.parentId) {
    seen.add(p);
    const group = byId.get(p);
    if (!group?.isGroup) break;
    if (laneModel.isLane(group.id)) return { lane: group, nested: nested2 };
    nested2.push(group);
  }
  return { lane: void 0, nested: nested2 };
}
function stackedChoice(ctx, side, useStack = true) {
  const entry = useStack ? ctx.stack.get(`${ctx.node.id}\0${side}`) : void 0;
  return entry ? { side, extraOut: entry.reach + STACK_GAP, nestLevel: entry.count } : { side, extraOut: 0, nestLevel: 0 };
}
function firstClearSide(ctx, sides2, useStack) {
  for (const side of sides2) {
    const choice = stackedChoice(ctx, side, useStack);
    const candidate = buildCandidate(ctx.node, side, ctx.label, choice.extraOut, choice.nestLevel);
    const plan = laneWidening(
      ctx.data.direction,
      ctx.lane,
      side,
      candidate.outerEdge,
      ctx.nestedDepth
    );
    if (clearWithShift(ctx, candidate, plan)) return choice;
  }
  return void 0;
}
function firstLabelSide(ctx, sides2) {
  for (const side of sides2) {
    const { extraOut, nestLevel } = stackedChoice(ctx, side);
    const candidate = buildCandidate(ctx.node, side, ctx.label, extraOut, nestLevel);
    const plan = laneWidening(
      ctx.data.direction,
      ctx.lane,
      side,
      candidate.outerEdge,
      ctx.nestedDepth
    );
    const bump = extraToClearLabel(ctx.data, ctx.edge, side, candidate, plan);
    const total = extraOut + bump;
    const next = bump > 0 ? buildCandidate(ctx.node, side, ctx.label, total, nestLevel) : candidate;
    const nextPlan = laneWidening(
      ctx.data.direction,
      ctx.lane,
      side,
      next.outerEdge,
      ctx.nestedDepth
    );
    if (clearWithShift(ctx, next, nextPlan, true)) {
      return { side, extraOut: total, nestLevel };
    }
  }
  return void 0;
}
function pickSide(ctx) {
  const sides2 = preferredSides(ctx.data.direction);
  const { byOther, byLoop } = usedSidesOf(ctx.data, ctx.edge, ctx.node);
  const nonOther = sides2.filter((s) => !byOther.has(s));
  const free = nonOther.filter((s) => !byLoop.has(s));
  const looped = nonOther.filter((s) => byLoop.has(s));
  return firstClearSide(ctx, free, false) ?? firstClearSide(ctx, looped, true) ?? firstLabelSide(ctx, nonOther) ?? (nonOther[0] ? stackedChoice(ctx, nonOther[0]) : void 0) ?? firstClearSide(ctx, sides2, true) ?? stackedChoice(ctx, sides2[0]);
}
function routeSelfLoops(data) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  const laneModel = buildLaneModel(data.nodes);
  const stack = /* @__PURE__ */ new Map();
  for (const edge of data.edges) {
    if (edge.isLayoutOnly || edge.start !== edge.end) continue;
    const node = byId.get(edge.start);
    if (!node) continue;
    const label = edge.labelNodeId ? byId.get(edge.labelNodeId) : void 0;
    const { lane, nested: nested2 } = ancestryOf(node, byId, laneModel);
    const { side, extraOut, nestLevel } = pickSide({
      data,
      edge,
      node,
      label,
      lane,
      nestedDepth: nested2.length,
      stack
    });
    let candidate = buildCandidate(node, side, label, extraOut, nestLevel);
    const plan = laneWidening(data.direction, lane, side, candidate.outerEdge, nested2.length);
    if (plan.grow > 0 && lane) {
      widenLaneSide(data, lane, plan.axis, plan.laneSide, plan.grow);
      candidate = buildCandidate(node, side, label, extraOut, nestLevel);
    }
    edge.points = candidate.points;
    if (label && candidate.labelCenter) {
      label.x = candidate.labelCenter.x;
      label.y = candidate.labelCenter.y;
    }
    stack.set(`${node.id}\0${side}`, { reach: candidate.reach, count: nestLevel + 1 });
    let box = candidate.bounds;
    for (const group of nested2) {
      growGroupToBox(data, group, box, LANE_MARGIN);
      box = rectOf2(group);
    }
  }
}

// core/src/layout/swimlane/phase4.coordinates.ts
var NULL_LANE = "null";
function nestedTitleGaps(nodes, rankOf, bt) {
  const kids = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    if (!n.parentId) continue;
    const list = kids.get(n.parentId);
    if (list) list.push(n);
    else kids.set(n.parentId, [n]);
  }
  const gapCache = /* @__PURE__ */ new Map();
  const visiting = /* @__PURE__ */ new Set();
  const gapOf = (id) => {
    if (gapCache.has(id)) return gapCache.get(id);
    if (visiting.has(id)) return void 0;
    visiting.add(id);
    let best;
    for (const n of kids.get(id) ?? []) {
      const g = n.isGroup ? gapOf(n.id) : rankOf.get(n.id);
      if (g === void 0) continue;
      const gap = n.isGroup || bt ? g : g - 1;
      if (best === void 0 || (bt ? gap > best : gap < best)) best = gap;
    }
    visiting.delete(id);
    gapCache.set(id, best);
    return best;
  };
  const roomCache = /* @__PURE__ */ new Map();
  const roomAt = (group, gap) => {
    const cached = roomCache.get(group.id);
    if (cached !== void 0) return cached;
    if (visiting.has(group.id)) return 0;
    visiting.add(group.id);
    let inner = 0;
    for (const c of kids.get(group.id) ?? []) {
      if (c.isGroup && gapOf(c.id) === gap) inner = Math.max(inner, roomAt(c, gap));
    }
    visiting.delete(group.id);
    const total = nestedTitleRoom(group) + inner;
    roomCache.set(group.id, total);
    return total;
  };
  const gaps = /* @__PURE__ */ new Map();
  for (const group of nodes) {
    if (!group.isGroup || !group.parentId) continue;
    const gap = gapOf(group.id);
    if (gap === void 0) continue;
    const at = gaps.get(gap) ?? { room: 0, groups: /* @__PURE__ */ new Set() };
    at.room = Math.max(at.room, roomAt(group, gap));
    at.groups.add(group.id);
    gaps.set(gap, at);
  }
  return gaps;
}
function labelOffTitles(titles, getNode, labelId, bt) {
  if (!titles) return 0;
  const around = /* @__PURE__ */ new Set();
  for (let g = getNode(labelId)?.parentId; g && !around.has(g); g = getNode(g)?.parentId)
    around.add(g);
  const inside = [...titles.groups].some((id) => around.has(id));
  return (inside === bt ? -titles.room : titles.room) / 2;
}
function titleRoomBetween(g, ids, i) {
  const groupsOf = (id) => {
    const out = [];
    let n = g.nodeById.get(g.nodeById.get(id)?.parentId ?? "");
    for (; n?.parentId && !out.includes(n); n = g.nodeById.get(n.parentId)) out.push(n);
    return out;
  };
  const above = groupsOf(ids[i]);
  return groupsOf(ids[i + 1]).filter((n) => !above.includes(n)).reduce((sum, n) => sum + nestedTitleRoom(n), 0);
}
function rowSiblingGap(ids, i, nodeGap, loopRoom, edgesBefore, edgesAfter) {
  const left = ids[i];
  const right = ids[i + 1];
  const leftNeed = i > 0 || edgesBefore.has(left) ? loopRoom.get(left) ?? 0 : 0;
  const rightNeed = i + 1 < ids.length - 1 || edgesAfter.has(right) ? loopRoom.get(right) ?? 0 : 0;
  return Math.max(nodeGap, leftNeed, rightNeed);
}
function rowNodesWidth(ids, getWidth, gapAt) {
  let total = 0;
  for (let i = 0; i < ids.length; i++) {
    total += getWidth(ids[i]);
    if (i + 1 < ids.length) total += gapAt(i);
  }
  return total;
}
function assignCoordinates(ordered, gWithDummies, opts) {
  const layerGap = opts?.layerGap ?? COORDINATES.DEFAULT_LAYER_GAP;
  const nodeGap = opts?.nodeGap ?? COORDINATES.DEFAULT_NODE_GAP;
  const laneGap = opts?.laneGap ?? nodeGap * 2;
  const direction = opts?.direction ?? "TB";
  const isHorizontal = direction === "LR" || direction === "RL";
  const x = /* @__PURE__ */ Object.create(null);
  const y = /* @__PURE__ */ Object.create(null);
  const labelById = new Map(
    gWithDummies.layout.nodes.filter((n) => n.isEdgeLabel).map((n) => [n.id, n])
  );
  const getNode = (id) => labelById.get(id) ?? gWithDummies.nodeById.get(id);
  const getWidth = (id) => getNode(id)?.width ?? 0;
  const getHeight = (id) => getNode(id)?.height ?? 0;
  const topLaneOfNode = createTopLaneResolver(gWithDummies);
  const labelLane = /* @__PURE__ */ new Map();
  const topLaneOf = (id) => labelLane.has(id) ? labelLane.get(id) ?? null : topLaneOfNode(id);
  const laneOrderGlobal = resolveTopLaneOrder(gWithDummies, opts?.laneOrder);
  const lanesUsedSet = /* @__PURE__ */ new Set();
  for (const layer of ordered.layers) {
    for (const id of layer) {
      lanesUsedSet.add(topLaneOfNode(id));
    }
  }
  const hasNullLane = lanesUsedSet.has(null);
  const lanesUsed = laneOrderGlobal.filter((L) => lanesUsedSet.has(L));
  const laneOrderColumns = [...hasNullLane ? [null] : [], ...lanesUsed];
  const layers = ordered.layers;
  const rankOf = /* @__PURE__ */ new Map();
  for (const [li, layer] of layers.entries()) {
    for (const id of layer) {
      rankOf.set(id, li);
    }
  }
  const rowLabels = [];
  const gapLabels = [];
  const unrankedLabels = [];
  for (const edge of gWithDummies.layout.edges) {
    const labelId = edge.labelNodeId;
    const start = edge.start;
    const end = edge.end;
    if (!labelId || !labelById.has(labelId) || start === end) {
      continue;
    }
    const rs = rankOf.get(start);
    const rt = rankOf.get(end);
    if (rs === void 0 || rt === void 0) {
      const near2 = rs === void 0 ? end : start;
      const nearRank = rankOf.get(near2);
      if (nearRank === void 0) {
        unrankedLabels.push({ labelId, near: near2 });
        continue;
      }
      const other = near2 === start ? end : start;
      const lane = topLaneOfNode(near2);
      const order = (id) => laneOrderGlobal.indexOf(id ?? "");
      labelLane.set(labelId, lane);
      rowLabels.push({
        labelId,
        rank: nearRank,
        lane,
        side: order(topLaneOfNode(other) ?? other) < order(lane) ? "before" : "after"
      });
      continue;
    }
    labelLane.set(labelId, topLaneOfNode(end));
    if (rs === rt) {
      const column = (id) => laneOrderColumns.indexOf(topLaneOfNode(id));
      rowLabels.push({
        labelId,
        rank: rt,
        lane: topLaneOfNode(end),
        side: column(start) < column(end) ? "before" : "after"
      });
      continue;
    }
    const lo = Math.min(rs, rt);
    const hi = Math.max(rs, rt);
    gapLabels.push({
      labelId,
      start,
      end,
      gap: lo + Math.floor((hi - lo - 1) / 2),
      crossesLanes: topLaneOfNode(start) !== topLaneOfNode(end)
    });
  }
  const layerHeights = layers.map(
    (layer) => layer.reduce((m, v) => Math.max(m, getHeight(v)), 0)
  );
  for (const { labelId, rank } of rowLabels) {
    layerHeights[rank] = Math.max(layerHeights[rank], getHeight(labelId));
  }
  const extraLayerGaps = layers.map(() => 0);
  if (isHorizontal) {
    for (let i = 0; i + 1 < layers.length; i++) {
      const thisLayerMaxWidth = layers[i].reduce((m, v) => Math.max(m, getWidth(v)), 0);
      const nextLayerMaxWidth = layers[i + 1].reduce((m, v) => Math.max(m, getWidth(v)), 0);
      const thisLayerMaxHeight = layerHeights[i];
      const nextLayerMaxHeight = layerHeights[i + 1];
      const normalSpacing = thisLayerMaxHeight / 2 + nextLayerMaxHeight / 2;
      const requiredSpacing = (thisLayerMaxWidth + nextLayerMaxWidth) / 2;
      extraLayerGaps[i] = Math.max(0, requiredSpacing - normalSpacing - layerGap);
    }
  }
  const flowStretch = isHorizontal ? flowAxisStretch(gWithDummies.layout.nodes) : 1;
  const labelGapNeed = layers.map(() => 0);
  for (const { labelId, gap } of gapLabels) {
    const extent2 = isHorizontal ? getWidth(labelId) : getHeight(labelId);
    const need = (extent2 + 2 * COORDINATES.EDGE_LABEL_CLEARANCE) / flowStretch;
    labelGapNeed[gap] = Math.max(labelGapNeed[gap], need);
  }
  for (const [gap, need] of labelGapNeed.entries()) {
    extraLayerGaps[gap] += need;
  }
  const loopRoom = selfLoopRoomAcross(gWithDummies.layout, isHorizontal);
  const crossBefore = /* @__PURE__ */ new Set();
  const crossAfter = /* @__PURE__ */ new Set();
  if (loopRoom.size > 0) {
    const colOf = (id) => laneOrderColumns.indexOf(topLaneOfNode(id));
    for (const e of gWithDummies.layout.edges) {
      if (e.isLayoutOnly || e.start === e.end) continue;
      const [cs, ct] = [colOf(e.start), colOf(e.end)];
      if (cs < 0 || ct < 0 || cs === ct) continue;
      if (ct < cs) crossBefore.add(e.start);
      if (ct > cs) crossAfter.add(e.start);
      if (cs < ct) crossBefore.add(e.end);
      if (cs > ct) crossAfter.add(e.end);
    }
  }
  const gapFor = (ids) => (i) => (loopRoom.size === 0 ? nodeGap : rowSiblingGap(ids, i, nodeGap, loopRoom, crossBefore, crossAfter)) + (isHorizontal ? titleRoomBetween(gWithDummies, ids, i) : 0);
  const laneWidth = /* @__PURE__ */ Object.create(null);
  for (const L of lanesUsed) {
    laneWidth[L] = 0;
  }
  if (hasNullLane) {
    laneWidth[NULL_LANE] = 0;
  }
  for (const layer of layers) {
    const perLane = /* @__PURE__ */ Object.create(null);
    const nullIds = [];
    for (const id of layer) {
      const L = topLaneOf(id);
      if (L === null) {
        nullIds.push(id);
      } else {
        (perLane[L] ??= []).push(id);
      }
    }
    for (const [L, ids] of Object.entries(perLane)) {
      const total = rowNodesWidth(ids, getWidth, gapFor(ids));
      laneWidth[L] = Math.max(laneWidth[L] ?? 0, total);
    }
    if (hasNullLane && nullIds.length) {
      const totalNull = rowNodesWidth(nullIds, getWidth, gapFor(nullIds));
      laneWidth[NULL_LANE] = Math.max(laneWidth[NULL_LANE] ?? 0, totalNull);
    }
  }
  const gapLabelGroups = /* @__PURE__ */ new Map();
  for (const label of gapLabels) {
    const key = `${label.gap}:${topLaneOf(label.labelId)}`;
    const group = gapLabelGroups.get(key);
    if (group) {
      group.push(label);
    } else {
      gapLabelGroups.set(key, [label]);
    }
  }
  for (const group of gapLabelGroups.values()) {
    const L = topLaneOf(group[0].labelId);
    if (L !== null) {
      const span = group.reduce(
        (sum, l, i) => sum + getWidth(l.labelId) + (i > 0 ? nodeGap : 0),
        0
      );
      laneWidth[L] = Math.max(laneWidth[L] ?? 0, span);
    }
  }
  const rowLabelSpans = /* @__PURE__ */ new Map();
  for (const { labelId, rank, lane, side } of rowLabels) {
    const key = `${rank}:${lane}:${side}`;
    rowLabelSpans.set(key, (rowLabelSpans.get(key) ?? 0) + nodeGap + getWidth(labelId));
  }
  const rowLabelSpan = (rank, lane, side) => rowLabelSpans.get(`${rank}:${lane}:${side}`) ?? 0;
  for (const { rank, lane } of rowLabels) {
    const rowIds = layers[rank].filter((id) => topLaneOf(id) === lane);
    const nodesWidth = rowNodesWidth(rowIds, getWidth, gapFor(rowIds));
    const side = Math.max(rowLabelSpan(rank, lane, "before"), rowLabelSpan(rank, lane, "after"));
    const key = lane ?? NULL_LANE;
    laneWidth[key] = Math.max(laneWidth[key] ?? 0, nodesWidth + 2 * side);
  }
  const centerX = /* @__PURE__ */ new Map();
  {
    const widths = laneOrderColumns.map((L) => laneWidth[L ?? NULL_LANE] ?? 0);
    const totalW = widths.reduce((a, b) => a + b, 0) + laneGap * Math.max(0, laneOrderColumns.length - 1);
    let cursor = -totalW / 2;
    for (let i = 0; i < laneOrderColumns.length; i++) {
      const L = laneOrderColumns[i];
      const w = widths[i] ?? 0;
      const cx = cursor + w / 2;
      centerX.set(L, cx);
      cursor += w;
      if (i < laneOrderColumns.length - 1) {
        cursor += laneGap;
      }
    }
  }
  const gapCenterY = [];
  const titleGaps = isHorizontal ? /* @__PURE__ */ new Map() : nestedTitleGaps(gWithDummies.layout.nodes, rankOf, direction === "BT");
  for (const [gap, { room }] of titleGaps) {
    if (gap >= 0 && gap + 1 < layers.length) extraLayerGaps[gap] += room;
  }
  let yOffset = 0;
  for (const [li, layer] of layers.entries()) {
    const layerH = layerHeights[li] ?? 0;
    const byLane = /* @__PURE__ */ new Map();
    for (const id of layer) {
      const laneId = topLaneOf(id);
      const arr = byLane.get(laneId) ?? [];
      arr.push(id);
      byLane.set(laneId, arr);
    }
    for (const L of laneOrderColumns) {
      const nodesInLane = byLane.get(L) ?? [];
      if (nodesInLane.length === 0) {
        continue;
      }
      const cx = centerX.get(L);
      if (nodesInLane.length === 1) {
        const id = nodesInLane[0];
        x[id] = cx;
        y[id] = yOffset + layerH / 2;
      } else {
        const widths = nodesInLane.map((id) => getWidth(id));
        const gap = gapFor(nodesInLane);
        const total = rowNodesWidth(nodesInLane, getWidth, gap);
        let start = cx - total / 2;
        for (const [i, id] of nodesInLane.entries()) {
          const w = widths[i];
          x[id] = start + w / 2;
          y[id] = yOffset + layerH / 2;
          start += w + (i + 1 < nodesInLane.length ? gap(i) : 0);
        }
      }
    }
    const gapSize = layerGap + (extraLayerGaps[li] ?? 0);
    gapCenterY[li] = yOffset + layerH + gapSize / 2;
    yOffset += layerH + gapSize;
  }
  const rowEdge = /* @__PURE__ */ new Map();
  for (const { labelId, rank, lane, side } of rowLabels) {
    const key = `${rank}:${lane}:${side}`;
    if (!rowEdge.has(key)) {
      const inRow = layers[rank].filter((id) => topLaneOf(id) === lane);
      const edges = inRow.map(
        (id) => side === "before" ? x[id] - getWidth(id) / 2 : x[id] + getWidth(id) / 2
      );
      rowEdge.set(key, side === "before" ? Math.min(...edges) : Math.max(...edges));
    }
    const w = getWidth(labelId);
    const at = rowEdge.get(key) + (side === "before" ? -1 : 1) * (nodeGap + w / 2);
    x[labelId] = at;
    y[labelId] = y[layers[rank].find((id) => topLaneOf(id) === lane)];
    rowEdge.set(key, at + (side === "before" ? -1 : 1) * (w / 2));
  }
  for (const group of gapLabelGroups.values()) {
    const wanted = group.map(
      ({ start, end, crossesLanes }) => crossesLanes ? x[end] : ((x[start] ?? 0) + (x[end] ?? 0)) / 2
    );
    const order = group.map((_, i) => i).sort((a, b) => wanted[a] - wanted[b] || a - b);
    const placed2 = [];
    let right = -Infinity;
    for (const i of order) {
      const w = getWidth(group[i].labelId);
      placed2[i] = Math.max(wanted[i], right + nodeGap + w / 2);
      right = placed2[i] + w / 2;
    }
    const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
    const shift = mean(wanted) - mean(placed2);
    for (const [i, { labelId, gap }] of group.entries()) {
      x[labelId] = placed2[i] + shift;
      y[labelId] = gapCenterY[gap] + labelOffTitles(titleGaps.get(gap), getNode, labelId, direction === "BT");
    }
  }
  for (const { labelId, near: near2 } of unrankedLabels) {
    x[labelId] = x[near2] ?? 0;
    y[labelId] = y[near2] ?? 0;
  }
  const byRef = /* @__PURE__ */ new Map();
  for (const e of gWithDummies.edges) {
    const rid = e.ref.id;
    if (!byRef.has(rid)) {
      byRef.set(rid, []);
    }
    byRef.get(rid).push(e);
  }
  for (const [, chainEdges] of byRef) {
    if (chainEdges.length === 0) {
      continue;
    }
    const ref = chainEdges[0].ref;
    const src = ref.start;
    const dst = ref.end;
    const midX = Math.round(((x[src] ?? 0) + (x[dst] ?? 0)) / 2);
    const involved = /* @__PURE__ */ new Set();
    for (const e of chainEdges) {
      involved.add(e.src);
      involved.add(e.dst);
    }
    for (const vid of involved) {
      if (vid === src || vid === dst) {
        continue;
      }
      const node = gWithDummies.nodeById.get(vid);
      if (node?.isDummy) {
        x[vid] = midX;
      }
    }
  }
  return { x, y };
}

// core/src/layout/swimlane/laneOrdering.ts
var AUTOMATIC_LANE_ORDERING_RESTARTS = 8;
function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state += 1831565813;
    let t = state;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function deterministicShuffle(order, seed) {
  const shuffled = [...order];
  const random = mulberry32(seed);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
function sourceDistance(order, sourceIndex) {
  let distance = 0;
  for (const [index, laneId] of order.entries()) {
    distance += Math.abs(index - (sourceIndex.get(laneId) ?? index));
  }
  return distance;
}
function laneArrangementCost(order, weights) {
  const position = /* @__PURE__ */ new Map();
  for (const [index, laneId] of order.entries()) {
    position.set(laneId, index);
  }
  let cost = 0;
  for (const { a, b, weight } of weights) {
    const ai = position.get(a);
    const bi = position.get(b);
    if (ai === void 0 || bi === void 0) {
      continue;
    }
    cost += weight * Math.abs(ai - bi);
  }
  return cost;
}
function buildWeightedLaneEdges(g) {
  const sourceOrder = buildTopLaneOrder(g);
  if (sourceOrder.length < 2) {
    return [];
  }
  const sourceIndex = new Map(sourceOrder.map((laneId, index) => [laneId, index]));
  const topLaneOf = createTopLaneResolver(g);
  const weights = /* @__PURE__ */ new Map();
  for (const edge of g.layout.edges) {
    if (edge.isLayoutOnly) {
      continue;
    }
    const src = typeof edge.start === "string" ? edge.start : void 0;
    const dst = typeof edge.end === "string" ? edge.end : void 0;
    if (!src || !dst || !g.nodeById.has(src) || !g.nodeById.has(dst)) {
      continue;
    }
    const laneA = topLaneOf(src);
    const laneB = topLaneOf(dst);
    if (!laneA || !laneB || laneA === laneB) {
      continue;
    }
    const ia = sourceIndex.get(laneA);
    const ib = sourceIndex.get(laneB);
    if (ia === void 0 || ib === void 0) {
      continue;
    }
    const [a, b] = ia <= ib ? [laneA, laneB] : [laneB, laneA];
    const key = `${a}\0${b}`;
    const existing = weights.get(key);
    if (existing) {
      existing.weight++;
    } else {
      weights.set(key, { a, b, weight: 1 });
    }
  }
  return [...weights.values()];
}
function greedySwitch(startOrder, weights, sourceIndex) {
  const order = [...startOrder];
  let cost = laneArrangementCost(order, weights);
  let changed = true;
  let sweeps = 0;
  const maxSweeps = Math.max(1, order.length);
  while (changed && sweeps < maxSweeps) {
    changed = false;
    sweeps++;
    for (let i = 0; i + 1 < order.length; i++) {
      [order[i], order[i + 1]] = [order[i + 1], order[i]];
      const nextCost = laneArrangementCost(order, weights);
      if (nextCost < cost) {
        cost = nextCost;
        changed = true;
      } else {
        [order[i], order[i + 1]] = [order[i + 1], order[i]];
      }
    }
  }
  return {
    order,
    cost,
    sourceDistance: sourceDistance(order, sourceIndex)
  };
}
function isBetterCandidate(candidate, best) {
  if (candidate.cost !== best.cost) {
    return candidate.cost < best.cost;
  }
  return candidate.sourceDistance < best.sourceDistance;
}
function seedForRestart(sourceOrder, weights, restartIndex) {
  const weightSignature = [...weights].sort((a, b) => a.a === b.a ? byCodeUnit(a.b, b.b) : byCodeUnit(a.a, b.a)).map(({ a, b, weight }) => `${a}:${b}:${weight}`).join("|");
  return hashString(`${sourceOrder.join("|")}#${weightSignature}#${restartIndex}`);
}
function emptyLaneSlot(order, declared, index) {
  if (index > 0) return order.indexOf(declared[index - 1]) + 1;
  const next = declared.find((id) => order.includes(id));
  return next === void 0 ? 0 : order.indexOf(next);
}
function withEmptyLanesBesideDeclaredNeighbours(drawn, declared, empty) {
  const order = drawn.filter((id) => !empty.has(id));
  for (const [index, id] of declared.entries()) {
    if (empty.has(id)) order.splice(emptyLaneSlot(order, declared, index), 0, id);
  }
  return order;
}
function optimizeTopLaneOrder(g, opts = {}) {
  const sourceOrder = buildTopLaneOrder(g);
  if (sourceOrder.length < 2) {
    return sourceOrder;
  }
  const weights = buildWeightedLaneEdges(g);
  if (weights.length === 0) {
    return sourceOrder;
  }
  const sourceIndex = new Map(sourceOrder.map((laneId, index) => [laneId, index]));
  let best = greedySwitch(sourceOrder, weights, sourceIndex);
  const restarts = Math.max(0, opts.restarts ?? AUTOMATIC_LANE_ORDERING_RESTARTS);
  for (let i = 0; i < restarts; i++) {
    const seed = seedForRestart(sourceOrder, weights, i);
    const start = deterministicShuffle(sourceOrder, seed);
    const candidate = greedySwitch(start, weights, sourceIndex);
    if (isBetterCandidate(candidate, best)) {
      best = candidate;
    }
  }
  return best.order;
}

// core/src/layout/swimlane/pipeline.ts
function assignLayers(gAcyclic, opts) {
  if (opts?.fixedRanks) return assignLayers_Fixed(gAcyclic, opts.fixedRanks);
  const compactSingleInput = opts?.compactSingleInput ?? LAYERING.DEFAULT_COMPACT_SINGLE_INPUT;
  return opts?.ignoreCrossLaneEdges ?? true ? assignLayers_LaneAwareCompact(gAcyclic, {
    compactSingleInput,
    ignoreCrossLaneEdges: true,
    direction: opts?.direction
  }) : assignLayers_Gravity(gAcyclic, {
    compactSingleInput,
    ignoreCrossLaneEdges: false,
    optimizeRanksByCrossings: opts?.optimizeRanksByCrossings ?? true
  });
}
function sugiyamaLayout(g, opts) {
  const g0 = normalizeGraph(g);
  const laneOrder = opts?.automaticLaneOrdering ? optimizeTopLaneOrder(g0, { restarts: AUTOMATIC_LANE_ORDERING_RESTARTS }) : void 0;
  const cycleRes = removeCycles_DFS(g0);
  const gAcyclic = cycleRes.acyclic;
  const layering = assignLayers(gAcyclic, opts);
  const { layering: properLayering, graphWithDummies } = makeProperLayering(layering, gAcyclic);
  const ordered = orderLayers(properLayering, graphWithDummies, { laneOrder });
  const coordinates = assignCoordinates(ordered, graphWithDummies, {
    layerGap: opts?.layerGap,
    nodeGap: opts?.nodeGap,
    laneGap: opts?.laneGap,
    direction: opts?.direction,
    laneOrder
  });
  return {
    acyclic: gAcyclic,
    reversed: cycleRes.reversed,
    layering: properLayering,
    ordered,
    coordinates,
    laneOrder
  };
}

// core/src/layout/swimlane/orthogonalRouter/routedSegmentIndex.ts
function firstAtLeast(values, limit) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const mid = low + high >>> 1;
    if (values[mid] < limit) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}
var RoutedSegmentIndex = class {
  lines = {
    horizontal: { coords: [], items: [] },
    vertical: { coords: [], items: [] }
  };
  add(segment) {
    const { coords, items } = this.lines[segment.orientation];
    const at = firstAtLeast(coords, segment.coord);
    coords.splice(at, 0, segment.coord);
    items.splice(at, 0, segment);
  }
  /**
   * How many segments of `orientation`, none of edge `except`, run on a line within
   * `low .. high` and span `through` within `tolerance` of their ends.
   */
  countAcross(orientation, except, [low, high], through, tolerance) {
    const { coords, items } = this.lines[orientation];
    let count = 0;
    for (let i = firstAtLeast(coords, low); i < items.length && coords[i] <= high; i++) {
      const seg = items[i];
      if (seg.edgeIndex !== except && seg.from - tolerance <= through && seg.to + tolerance >= through) {
        count++;
      }
    }
    return count;
  }
};

// core/src/layout/swimlane/orthogonalRouter/gridSearch.ts
function firstPipeNear(sorted, at) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = low + high >>> 1;
    if (sorted[mid].coord - at > -1) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low < sorted.length && Math.abs(sorted[low].coord - at) < 1 ? low : -1;
}
var ObstacleLines = class {
  boxes;
  rows = /* @__PURE__ */ new Map();
  columns = /* @__PURE__ */ new Map();
  constructor(boxes) {
    this.boxes = boxes;
  }
  /** The boxes with `minY < y < maxY`. */
  row(y) {
    let boxes = this.rows.get(y);
    if (!boxes) {
      boxes = this.boxes.filter((box) => box.minY < y && box.maxY > y);
      this.rows.set(y, boxes);
    }
    return boxes;
  }
  /** The boxes with `minX < x < maxX`. */
  column(x) {
    let boxes = this.columns.get(x);
    if (!boxes) {
      boxes = this.boxes.filter((box) => box.minX < x && box.maxX > x);
      this.columns.set(x, boxes);
    }
    return boxes;
  }
  /**
   * Whether a box other than those of `start` and `end` blocks the step from (`x`, `y`) that
   * spans `minX .. maxX` and `minY .. maxY`: along the row `y` when `minX !== maxX`, else along
   * the column `x`. Both ends are open, so a step that only touches a box is not blocked.
   */
  blocksStep(x, y, [minX, maxX, minY, maxY], start, end) {
    if (minX !== maxX) {
      return this.row(y).some(
        (box) => box.nodeId !== start && box.nodeId !== end && box.maxX > minX && box.minX < maxX
      );
    }
    return this.column(x).some(
      (box) => box.nodeId !== start && box.nodeId !== end && box.maxY > minY && box.minY < maxY
    );
  }
};
var OpenList = class {
  /** The list as the last `shift` left it, sorted by `placedF`; changed entries still in place. */
  sorted = [];
  pushed = [];
  changed = [];
  byKey = /* @__PURE__ */ new Map();
  get length() {
    return this.sorted.length + this.pushed.length;
  }
  push(entry) {
    const placed2 = { entry, placedF: entry.f, state: "pushed", at: -1 };
    this.pushed.push(placed2);
    this.byKey.set(entry.key, placed2);
  }
  /** Sets the `f` of the entry with `key`, if the list holds one. */
  setF(key, f) {
    const placed2 = this.byKey.get(key);
    if (!placed2) {
      return;
    }
    if (placed2.state === "sorted") {
      placed2.at = this.indexOf(placed2);
      placed2.state = "changed";
      this.changed.push(placed2);
    }
    placed2.entry.f = f;
  }
  /** The entry the stable sort by `f` puts first, removed from the list. */
  shift() {
    if (this.changed.length > 0 || this.pushed.length > 0) {
      this.settle();
    }
    const first = this.sorted.shift();
    if (first) {
      this.byKey.delete(first.entry.key);
    }
    return first?.entry;
  }
  /** Where `placed` sits in `sorted`: among the entries placed with its `placedF`. */
  indexOf(placed2) {
    const { sorted } = this;
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const mid = low + high >>> 1;
      if (sorted[mid].placedF - placed2.placedF < 0) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    while (sorted[low] !== placed2) {
      low++;
    }
    return low;
  }
  /** Sorts as the router's sort did: by `f`, then by place in the list as it stood. */
  settle() {
    const { sorted } = this;
    const removed = this.changed.map((placed2) => placed2.at).sort((a, b) => a - b);
    const moving = [
      ...this.changed.map((placed2) => ({ placed: placed2, at: placed2.at })),
      ...this.pushed.map((placed2, i) => ({ placed: placed2, at: sorted.length + i }))
    ].sort((a, b) => a.placed.entry.f - b.placed.entry.f || a.at - b.at);
    for (let i = removed.length - 1; i >= 0; i--) {
      sorted.splice(removed[i], 1);
    }
    const standingIndex = (j) => {
      let skipped = 0;
      for (const r of removed) {
        if (r > j + skipped) {
          break;
        }
        skipped++;
      }
      return j + skipped;
    };
    const places = moving.map(({ placed: placed2, at }) => {
      let low = 0;
      let high = sorted.length;
      while (low < high) {
        const mid = low + high >>> 1;
        const order = sorted[mid].entry.f - placed2.entry.f;
        if (order < 0 || order === 0 && standingIndex(mid) < at) {
          low = mid + 1;
        } else {
          high = mid;
        }
      }
      return low;
    });
    for (let i = moving.length - 1; i >= 0; i--) {
      const { placed: placed2 } = moving[i];
      placed2.placedF = placed2.entry.f;
      placed2.state = "sorted";
      sorted.splice(places[i], 0, placed2);
    }
    this.changed.length = 0;
    this.pushed.length = 0;
  }
};

// core/src/layout/swimlane/orthogonalRouter/router.ts
var EPS8 = PRECISION.EPSILON;
var NODE_PADDING = 8;
var HORIZONTAL_PIPE_MARGIN = 15;
var VERTICAL_PIPE_MARGIN = 15;
var ROUTING_MARGIN = 25;
var ANCHOR_OFFSET = 20;
var TRACK_SPACING = 10;
function chooseOrthogonalSide(node, target, fallback) {
  const cx = node.x ?? 0;
  const cy = node.y ?? 0;
  const dx = target.x - cx;
  const dy = target.y - cy;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  if (absDx < EPS8 && absDy < EPS8) {
    return fallback;
  }
  const verticalBias = 3;
  if (absDy > EPS8 && absDy * verticalBias >= absDx) {
    return dy > 0 ? "bottom" : "top";
  }
  if (absDx > EPS8) {
    return dx > 0 ? "right" : "left";
  }
  return fallback;
}
var isDrawableSize = (value) => typeof value === "number" && Number.isFinite(value) && value > 0;
function drawnSize(node, fallback) {
  const drawn = node.metadata?.drawnExtent;
  return {
    w: isDrawableSize(drawn?.width) ? drawn.width : node.width ?? fallback,
    h: isDrawableSize(drawn?.height) ? drawn.height : node.height ?? fallback
  };
}
function sharedLineEndpointCoord(line, nextLine) {
  return Math.abs(line.to - nextLine.from) < EPS8 || Math.abs(line.to - nextLine.to) < EPS8 ? line.to : line.from;
}
function pointOnLine(line, along) {
  return line.orient === "vertical" ? { x: line.coord, y: along } : { x: along, y: line.coord };
}
function routeEdgesOrthogonal(data, direction) {
  const nodes = data.nodes;
  const originalEdges = data.edges;
  const edges = [];
  for (const oe of originalEdges) {
    if (oe.isLayoutOnly) {
      continue;
    }
    edges.push({
      ...oe,
      __originalEdge: oe
    });
  }
  const nodeById = /* @__PURE__ */ new Map();
  const laneByNodeId = /* @__PURE__ */ new Map();
  const pipes = [];
  const isLR = direction === "LR";
  for (const n of nodes) {
    nodeById.set(n.id, n);
  }
  const laneModel = buildLaneModel(nodes);
  const topLevelGroups = nodes.filter((n) => laneModel.isLane(n.id));
  for (const group of topLevelGroups) {
    const lane = { id: group.id };
    const assignLane = (n) => {
      laneByNodeId.set(n.id, lane);
      nodes.filter((child) => child.parentId === n.id).forEach(assignLane);
    };
    assignLane(group);
  }
  const obstacles = nodes.filter((n) => !n.isGroup && !n.isEdgeLabel).map((n) => {
    const w = n.width ?? 10;
    const h = n.height ?? 10;
    const x = n.x ?? 0;
    const y = n.y ?? 0;
    const padding = NODE_PADDING;
    return {
      nodeId: n.id,
      minX: x - w / 2 - padding,
      maxX: x + w / 2 + padding,
      minY: y - h / 2 - padding,
      maxY: y + h / 2 + padding,
      // For LR: TB x becomes LR y, so visual Y extent should be based on height
      visualXHalfExtent: isLR ? h / 2 + padding : w / 2 + padding
    };
  });
  const obstacleLines = new ObstacleLines(obstacles);
  const gridKeys = new PointKeys(1);
  const getOrAddPipe = (orientation, coord, spanMin, spanMax) => {
    let pipe = pipes.find((p) => p.orientation === orientation && Math.abs(p.coord - coord) < 1);
    if (!pipe) {
      pipe = {
        id: `pipe-${orientation}-${coord.toFixed(0)}`,
        orientation,
        coord,
        spanMin,
        spanMax,
        tracks: []
      };
      pipes.push(pipe);
    }
    pipe.spanMin = Math.min(pipe.spanMin, spanMin);
    pipe.spanMax = Math.max(pipe.spanMax, spanMax);
    return pipe;
  };
  const portForSide = (node, side) => {
    const { w, h } = drawnSize(node, 10);
    const cx = node.x ?? 0;
    const cy = node.y ?? 0;
    switch (side) {
      case "top":
        return { x: cx, y: cy - h / 2 };
      case "bottom":
        return { x: cx, y: cy + h / 2 };
      case "left":
        return { x: cx - w / 2, y: cy };
      case "right":
        return { x: cx + w / 2, y: cy };
    }
  };
  const getOrthogonalPort = (node, target, isSource) => portForSide(node, chooseOrthogonalSide(node, target, isSource ? "bottom" : "top"));
  const allRoutedSegments = [];
  const routedIndex = new RoutedSegmentIndex();
  const addRoutedSegment = (seg) => {
    routedIndex.add({ ...seg, coord: seg.pipe.coord });
    return allRoutedSegments.push(seg);
  };
  const edgeSegmentIndices = [];
  const straightIntraLaneEdges = /* @__PURE__ */ new Set();
  const CROSSING_PENALTY = 1e3;
  const crossingPenalty = (edgeIdx, from, to) => {
    if (allRoutedSegments.length === 0) {
      return 0;
    }
    const isHorizontal = Math.abs(from.y - to.y) < EPS8;
    const isVertical = Math.abs(from.x - to.x) < EPS8;
    if (!isHorizontal && !isVertical) {
      return 0;
    }
    const [low, high, through] = isHorizontal ? [Math.min(from.x, to.x) - EPS8, Math.max(from.x, to.x) + EPS8, from.y] : [Math.min(from.y, to.y) - EPS8, Math.max(from.y, to.y) + EPS8, from.x];
    if (high <= low) {
      return 0;
    }
    return CROSSING_PENALTY * routedIndex.countAcross(
      isHorizontal ? "vertical" : "horizontal",
      edgeIdx,
      [low, high],
      through,
      EPS8
    );
  };
  const routingOrder = edges.map((edge, idx) => {
    if (!edge.start || !edge.end) {
      return { idx, crossLane: 0, dx: 0, dy: 0 };
    }
    const srcNode = nodeById.get(edge.start);
    const dstNode = nodeById.get(edge.end);
    const srcLane = laneByNodeId.get(edge.start);
    const dstLane = laneByNodeId.get(edge.end);
    const crossLane = srcLane && dstLane && srcLane.id !== dstLane.id ? 1 : 0;
    const dx = srcNode && dstNode ? Math.abs((dstNode.x ?? 0) - (srcNode.x ?? 0)) : 0;
    const dy = srcNode && dstNode ? Math.abs((dstNode.y ?? 0) - (srcNode.y ?? 0)) : 0;
    return { idx, crossLane, dx, dy };
  }).sort((a, b) => {
    if (a.crossLane !== b.crossLane) {
      return b.crossLane - a.crossLane;
    }
    const aDist = a.dx + a.dy;
    const bDist = b.dx + b.dy;
    if (Math.abs(aDist - bDist) > 1) {
      return aDist - bDist;
    }
    return a.idx - b.idx;
  }).map((entry) => entry.idx);
  const isSegmentBlocked = (p1, p2, excludeStart, excludeEnd) => {
    const segMinX = Math.min(p1.x, p2.x);
    const segMaxX = Math.max(p1.x, p2.x);
    const segMinY = Math.min(p1.y, p2.y);
    const segMaxY = Math.max(p1.y, p2.y);
    return obstacles.some((obs) => {
      if (excludeStart && obs.nodeId === excludeStart) {
        return false;
      }
      if (excludeEnd && obs.nodeId === excludeEnd) {
        return false;
      }
      if (Math.abs(p1.x - p2.x) > EPS8) {
        return obs.minY < p1.y && obs.maxY > p1.y && obs.maxX > segMinX && obs.minX < segMaxX;
      }
      return obs.minX < p1.x && obs.maxX > p1.x && obs.maxY > segMinY && obs.minY < segMaxY;
    });
  };
  const portGroups = /* @__PURE__ */ new Map();
  const incidentEdgeTotals = /* @__PURE__ */ new Map();
  for (const edge of edges) {
    if (!edge.start || !edge.end || edge.start === edge.end) {
      continue;
    }
    incidentEdgeTotals.set(edge.start, (incidentEdgeTotals.get(edge.start) ?? 0) + 1);
    incidentEdgeTotals.set(edge.end, (incidentEdgeTotals.get(edge.end) ?? 0) + 1);
  }
  const determineSide = (node, target) => chooseOrthogonalSide(node, target, "bottom");
  const sideInfoByIdx = /* @__PURE__ */ new Map();
  for (const [i, e] of edges.entries()) {
    if (!e.start || !e.end || e.start === e.end) {
      continue;
    }
    if (e.points && e.points.length > 0) {
      continue;
    }
    const src = nodeById.get(e.start);
    const dst = nodeById.get(e.end);
    if (!src || !dst) {
      continue;
    }
    const dx = (dst.x ?? 0) - (src.x ?? 0);
    const dy = (dst.y ?? 0) - (src.y ?? 0);
    sideInfoByIdx.set(i, {
      edgeIdx: i,
      srcId: e.start,
      dstId: e.end,
      srcSide: determineSide(src, { x: dst.x ?? 0, y: dst.y ?? 0 }),
      dstSide: determineSide(dst, { x: src.x ?? 0, y: src.y ?? 0 }),
      absDx: Math.abs(dx),
      absDy: Math.abs(dy),
      dxSign: Math.sign(dx),
      dySign: Math.sign(dy)
    });
  }
  const preferenceStrength = (info) => {
    if (info.srcSide === "top" || info.srcSide === "bottom") {
      return info.absDx === 0 ? Infinity : info.absDy / info.absDx;
    }
    return info.absDy === 0 ? Infinity : info.absDx / info.absDy;
  };
  const secondarySides = (info) => {
    if (info.srcSide === "top" || info.srcSide === "bottom") {
      if (info.dxSign === 0) {
        return ["right", "left"];
      }
      return [info.dxSign > 0 ? "right" : "left"];
    }
    if (info.dySign === 0) {
      return ["bottom", "top"];
    }
    return [info.dySign > 0 ? "bottom" : "top"];
  };
  const secondarySide = (info) => secondarySides(info)[0];
  const sourceSideGroups = /* @__PURE__ */ new Map();
  for (const info of sideInfoByIdx.values()) {
    const key = `${info.srcId}:${info.srcSide}`;
    if (!sourceSideGroups.has(key)) {
      sourceSideGroups.set(key, []);
    }
    sourceSideGroups.get(key).push(info);
  }
  const sideLoad = /* @__PURE__ */ new Map();
  const loadKey = (nodeId, side) => `${nodeId}:${side}`;
  for (const info of sideInfoByIdx.values()) {
    sideLoad.set(
      loadKey(info.srcId, info.srcSide),
      (sideLoad.get(loadKey(info.srcId, info.srcSide)) ?? 0) + 1
    );
    sideLoad.set(
      loadKey(info.dstId, info.dstSide),
      (sideLoad.get(loadKey(info.dstId, info.dstSide)) ?? 0) + 1
    );
  }
  for (const group of sourceSideGroups.values()) {
    if (group.length < 2) {
      continue;
    }
    group.sort((a, b) => {
      const sa = preferenceStrength(a);
      const sb = preferenceStrength(b);
      if (Math.abs(sa - sb) > 1e-9) {
        return sb - sa;
      }
      return a.edgeIdx - b.edgeIdx;
    });
    for (let g = 1; g < group.length; g++) {
      const info = group[g];
      const primaryLoad = sideLoad.get(loadKey(info.srcId, info.srcSide)) ?? 0;
      const secondary = secondarySides(info).reduce(
        (best, side) => (sideLoad.get(loadKey(info.srcId, side)) ?? 0) < (sideLoad.get(loadKey(info.srcId, best)) ?? 0) ? side : best
      );
      const secondaryLoad = sideLoad.get(loadKey(info.srcId, secondary)) ?? 0;
      if (secondaryLoad >= primaryLoad) {
        continue;
      }
      sideLoad.set(loadKey(info.srcId, info.srcSide), primaryLoad - 1);
      sideLoad.set(loadKey(info.srcId, secondary), secondaryLoad + 1);
      info.srcSide = secondary;
    }
  }
  const isDiamondNode = (node) => isDiamondShape(node?.shape);
  const inSidesByNode = /* @__PURE__ */ new Map();
  for (const info of sideInfoByIdx.values()) {
    if (!inSidesByNode.has(info.dstId)) {
      inSidesByNode.set(info.dstId, /* @__PURE__ */ new Set());
    }
    inSidesByNode.get(info.dstId).add(info.dstSide);
  }
  for (const info of sideInfoByIdx.values()) {
    if (!isDiamondNode(nodeById.get(info.srcId))) {
      continue;
    }
    const inSides = inSidesByNode.get(info.srcId);
    if (!inSides?.has(info.srcSide)) {
      continue;
    }
    const secondary = secondarySide(info);
    if (inSides.has(secondary) || (sideLoad.get(loadKey(info.srcId, secondary)) ?? 0) > 0) {
      continue;
    }
    const primaryLoad = sideLoad.get(loadKey(info.srcId, info.srcSide)) ?? 0;
    sideLoad.set(loadKey(info.srcId, info.srcSide), Math.max(0, primaryLoad - 1));
    sideLoad.set(loadKey(info.srcId, secondary), 1);
    info.srcSide = secondary;
  }
  const hasVertexFaces2 = (node) => isHexagonShape(node?.shape);
  const outSidesByNode = /* @__PURE__ */ new Map();
  for (const info of sideInfoByIdx.values()) {
    if (!outSidesByNode.has(info.srcId)) {
      outSidesByNode.set(info.srcId, /* @__PURE__ */ new Set());
    }
    outSidesByNode.get(info.srcId).add(info.srcSide);
  }
  const secondaryDstSide = (info) => {
    if (info.dstSide === "top" || info.dstSide === "bottom") {
      return info.dxSign >= 0 ? "left" : "right";
    }
    return info.dySign >= 0 ? "top" : "bottom";
  };
  for (const info of sideInfoByIdx.values()) {
    if (!hasVertexFaces2(nodeById.get(info.dstId))) {
      continue;
    }
    const outSides = outSidesByNode.get(info.dstId);
    if (!outSides?.has(info.dstSide)) {
      continue;
    }
    const secondary = secondaryDstSide(info);
    if (outSides.has(secondary) || (sideLoad.get(loadKey(info.dstId, secondary)) ?? 0) > 0) {
      continue;
    }
    const primaryLoad = sideLoad.get(loadKey(info.dstId, info.dstSide)) ?? 0;
    sideLoad.set(loadKey(info.dstId, info.dstSide), Math.max(0, primaryLoad - 1));
    sideLoad.set(loadKey(info.dstId, secondary), 1);
    info.dstSide = secondary;
    const facing = info.dySign >= 0 ? "bottom" : "top";
    if ((secondary === "top" || secondary === "bottom") && inSidesByNode.get(info.srcId)?.has(info.srcSide) && !inSidesByNode.get(info.srcId)?.has(facing) && (sideLoad.get(loadKey(info.srcId, facing)) ?? 0) === 0) {
      const srcLoad = sideLoad.get(loadKey(info.srcId, info.srcSide)) ?? 0;
      sideLoad.set(loadKey(info.srcId, info.srcSide), Math.max(0, srcLoad - 1));
      sideLoad.set(loadKey(info.srcId, facing), 1);
      info.srcSide = facing;
    }
  }
  for (const info of sideInfoByIdx.values()) {
    const { edgeIdx: i, srcId, dstId, srcSide, dstSide } = info;
    const src = nodeById.get(srcId);
    const dst = nodeById.get(dstId);
    const srcKey = `${srcId}:${srcSide}:src`;
    const dstCoord = srcSide === "top" || srcSide === "bottom" ? dst.x ?? 0 : dst.y ?? 0;
    if (!portGroups.has(srcKey)) {
      portGroups.set(srcKey, []);
    }
    portGroups.get(srcKey).push({ edgeIdx: i, oppositeCoord: dstCoord });
    const dstKey = `${dstId}:${dstSide}:dst`;
    const srcCoord = dstSide === "top" || dstSide === "bottom" ? src.x ?? 0 : src.y ?? 0;
    if (!portGroups.has(dstKey)) {
      portGroups.set(dstKey, []);
    }
    portGroups.get(dstKey).push({ edgeIdx: i, oppositeCoord: srcCoord });
  }
  const portOffsets = /* @__PURE__ */ new Map();
  const MIN_PORT_SPACING3 = 8;
  for (const [key, group] of portGroups) {
    if (group.length < 2) {
      continue;
    }
    group.sort((a, b) => a.oppositeCoord - b.oppositeCoord);
    const parts = key.split(":");
    const nodeId = parts.slice(0, -2).join(":");
    const side = parts[parts.length - 2];
    const role = parts[parts.length - 1];
    const node = nodeById.get(nodeId);
    if (!node) {
      continue;
    }
    const isVerticalSide = side === "left" || side === "right";
    const drawnBox = drawnSize(node, 10);
    const sideLength = isVerticalSide ? drawnBox.h : drawnBox.w;
    const isDiamond2 = isDiamondShape(node.shape);
    const effectiveLength = isDiamond2 ? sideLength * 0.3 : sideLength;
    const MAX_PORT_SPACING = 20;
    const spacing = Math.min(
      MAX_PORT_SPACING,
      effectiveLength / (group.length - 1),
      Math.max(MIN_PORT_SPACING3, effectiveLength / (group.length + 1))
    );
    const totalSpan = spacing * (group.length - 1);
    const startOffset = -totalSpan / 2;
    for (const [j, element] of group.entries()) {
      const offset = startOffset + j * spacing;
      const offsetKey = `${element.edgeIdx}:${role}`;
      portOffsets.set(offsetKey, offset);
    }
  }
  const edgeHasLabelNode = (edgeIdx) => Boolean(edges[edgeIdx]?.labelNodeId);
  const faceHasLabelNode = (nodeId, side) => {
    if (!nodeId) {
      return false;
    }
    return (portGroups.get(`${nodeId}:${side}:src`) ?? []).some(
      ({ edgeIdx }) => edgeHasLabelNode(edgeIdx)
    ) || (portGroups.get(`${nodeId}:${side}:dst`) ?? []).some(
      ({ edgeIdx }) => edgeHasLabelNode(edgeIdx)
    );
  };
  const applyPortOffset = (basePort, side, offset) => {
    if (side === "top" || side === "bottom") {
      return { x: basePort.x + offset, y: basePort.y };
    }
    return { x: basePort.x, y: basePort.y + offset };
  };
  const portsForEdge = (edgeIndex, src, dst) => {
    const sideInfo = sideInfoByIdx.get(edgeIndex);
    const srcTarget = { x: dst.x ?? 0, y: dst.y ?? 0 };
    const dstTarget = { x: src.x ?? 0, y: src.y ?? 0 };
    const srcSide = sideInfo?.srcSide ?? determineSide(src, srcTarget);
    const dstSide = sideInfo?.dstSide ?? determineSide(dst, dstTarget);
    let pSrcPort = sideInfo ? portForSide(src, sideInfo.srcSide) : getOrthogonalPort(src, srcTarget, true);
    let pDstPort = sideInfo ? portForSide(dst, sideInfo.dstSide) : getOrthogonalPort(dst, dstTarget, false);
    const srcOffset = portOffsets.get(`${edgeIndex}:src`);
    const dstOffset = portOffsets.get(`${edgeIndex}:dst`);
    if (srcOffset !== void 0) {
      pSrcPort = applyPortOffset(pSrcPort, srcSide, srcOffset);
    }
    if (dstOffset !== void 0) {
      pDstPort = applyPortOffset(pDstPort, dstSide, dstOffset);
    }
    return { pSrcPort, pDstPort, srcSide, dstSide };
  };
  for (const i of routingOrder) {
    const e = edges[i];
    edgeSegmentIndices[i] = [];
    if (!e.start || !e.end) {
      continue;
    }
    if (e.points && e.points.length > 0) {
      continue;
    }
    if (e.start === e.end) {
      continue;
    }
    const src = nodeById.get(e.start);
    const dst = nodeById.get(e.end);
    if (!src || !dst) {
      continue;
    }
    const {
      pSrcPort,
      pDstPort,
      srcSide: srcPortSide,
      dstSide: dstPortSide
    } = portsForEdge(i, src, dst);
    const pSrcAnchor = { ...pSrcPort };
    const pDstAnchor = { ...pDstPort };
    const srcPortIsVertical = srcPortSide === "top" || srcPortSide === "bottom";
    const dstPortIsVertical = dstPortSide === "top" || dstPortSide === "bottom";
    if (srcPortIsVertical) {
      const isBottom = pSrcPort.y > (src.y ?? 0);
      pSrcAnchor.y = isBottom ? pSrcPort.y + ANCHOR_OFFSET : pSrcPort.y - ANCHOR_OFFSET;
    } else {
      const isRight = pSrcPort.x > (src.x ?? 0);
      pSrcAnchor.x = isRight ? pSrcPort.x + ANCHOR_OFFSET : pSrcPort.x - ANCHOR_OFFSET;
    }
    if (dstPortIsVertical) {
      const isBottom = pDstPort.y > (dst.y ?? 0);
      pDstAnchor.y = isBottom ? pDstPort.y + ANCHOR_OFFSET : pDstPort.y - ANCHOR_OFFSET;
    } else {
      const isRight = pDstPort.x > (dst.x ?? 0);
      pDstAnchor.x = isRight ? pDstPort.x + ANCHOR_OFFSET : pDstPort.x - ANCHOR_OFFSET;
    }
    const isPointInObstacle = (pt2, excludeNodeIds) => {
      for (const obs of obstacles) {
        if (excludeNodeIds.includes(obs.nodeId)) {
          continue;
        }
        if (pt2.x > obs.minX && pt2.x < obs.maxX && pt2.y > obs.minY && pt2.y < obs.maxY) {
          return { inside: true, obstacle: obs };
        }
      }
      return { inside: false };
    };
    const obstacleDetour = (port, node, opposite, obs, portIsVertical) => {
      if (portIsVertical) {
        const leavesPositiveSide2 = port.y > (node.y ?? 0);
        const goRight = (opposite.x ?? 0) >= port.x;
        return {
          x: goRight ? obs.maxX + HORIZONTAL_PIPE_MARGIN : obs.minX - HORIZONTAL_PIPE_MARGIN,
          y: leavesPositiveSide2 ? obs.maxY + VERTICAL_PIPE_MARGIN : obs.minY - VERTICAL_PIPE_MARGIN,
          leavesPositiveSide: leavesPositiveSide2
        };
      }
      const leavesPositiveSide = port.x > (node.x ?? 0);
      const goDown = (opposite.y ?? 0) >= port.y;
      return {
        x: leavesPositiveSide ? obs.maxX + HORIZONTAL_PIPE_MARGIN : obs.minX - HORIZONTAL_PIPE_MARGIN,
        y: goDown ? obs.maxY + VERTICAL_PIPE_MARGIN : obs.minY - VERTICAL_PIPE_MARGIN,
        leavesPositiveSide
      };
    };
    let srcHandleWaypoints = [];
    const endpointIds = [e.start, e.end];
    const srcCheck = isPointInObstacle(pSrcAnchor, endpointIds);
    if (srcCheck.inside && srcCheck.obstacle) {
      const obs = srcCheck.obstacle;
      if (srcPortIsVertical) {
        const detour = obstacleDetour(pSrcPort, src, dst, obs, true);
        pSrcAnchor.x = detour.x;
        pSrcAnchor.y = detour.y;
        const gapY = detour.leavesPositiveSide ? Math.min(obs.minY - 2, pSrcPort.y + ANCHOR_OFFSET) : Math.max(obs.maxY + 2, pSrcPort.y - ANCHOR_OFFSET);
        srcHandleWaypoints = [
          { x: pSrcPort.x, y: gapY },
          // Orthogonal step in the gap
          { x: detour.x, y: gapY },
          // Horizontal detour
          { x: detour.x, y: detour.y }
          // Down past obstacle
        ];
      } else {
        const detour = obstacleDetour(pSrcPort, src, dst, obs, false);
        const gapX = detour.leavesPositiveSide ? Math.min(obs.minX - 2, pSrcPort.x + ANCHOR_OFFSET) : Math.max(obs.maxX + 2, pSrcPort.x - ANCHOR_OFFSET);
        pSrcAnchor.x = detour.x;
        pSrcAnchor.y = detour.y;
        srcHandleWaypoints = [
          { x: gapX, y: pSrcPort.y },
          // Orthogonal step in the gap
          { x: gapX, y: detour.y },
          // Vertical detour
          { x: detour.x, y: detour.y }
          // Horizontal past obstacle
        ];
      }
    }
    let dstHandleWaypoints = [];
    const dstCheck = isPointInObstacle(pDstAnchor, endpointIds);
    if (dstCheck.inside && dstCheck.obstacle) {
      const obs = dstCheck.obstacle;
      if (dstPortIsVertical) {
        const detour = obstacleDetour(pDstPort, dst, src, obs, true);
        pDstAnchor.x = detour.x;
        pDstAnchor.y = detour.y;
        dstHandleWaypoints = [
          { x: detour.x, y: detour.y },
          // From anchor position
          { x: pDstPort.x, y: detour.y }
          // Go sideways to port's X
          // Then orthogonally to port
        ];
      } else {
        const detour = obstacleDetour(pDstPort, dst, src, obs, false);
        pDstAnchor.x = detour.x;
        pDstAnchor.y = detour.y;
        dstHandleWaypoints = [
          { x: detour.x, y: detour.y },
          // From anchor position
          { x: detour.x, y: pDstPort.y }
          // Go vertically to port's Y
        ];
      }
    }
    if (srcHandleWaypoints.length === 0 && dstHandleWaypoints.length === 0) {
      const hpMargin = HORIZONTAL_PIPE_MARGIN;
      const anchorsSameX = Math.abs(pSrcAnchor.x - pDstAnchor.x) < hpMargin;
      const anchorsSameY = Math.abs(pSrcAnchor.y - pDstAnchor.y) < hpMargin;
      const hasPortOffset = portOffsets.get(`${i}:src`) !== void 0 || portOffsets.get(`${i}:dst`) !== void 0;
      const srcFaceTotal = (portGroups.get(`${e.start ?? ""}:${srcPortSide}:src`)?.length ?? 0) + (portGroups.get(`${e.start ?? ""}:${srcPortSide}:dst`)?.length ?? 0);
      const dstFaceTotal = (portGroups.get(`${e.end ?? ""}:${dstPortSide}:src`)?.length ?? 0) + (portGroups.get(`${e.end ?? ""}:${dstPortSide}:dst`)?.length ?? 0);
      const faceContested = srcFaceTotal > 1 || dstFaceTotal > 1;
      const srcIncidentTotal = incidentEdgeTotals.get(e.start ?? "") ?? 0;
      const dstIncidentTotal = incidentEdgeTotals.get(e.end ?? "") ?? 0;
      const contestedFaceHasLabel = srcFaceTotal > 1 && faceHasLabelNode(e.start, srcPortSide) || dstFaceTotal > 1 && faceHasLabelNode(e.end, dstPortSide);
      const srcContestAllowsCenteredStraight = srcFaceTotal <= 1 || srcIncidentTotal <= 2;
      const dstContestAllowsCenteredStraight = dstFaceTotal <= 1 || dstIncidentTotal <= 2;
      const canPreserveSimpleContestedStraight = faceContested && !contestedFaceHasLabel && srcContestAllowsCenteredStraight && dstContestAllowsCenteredStraight;
      if ((anchorsSameX || anchorsSameY) && !hasPortOffset && (!faceContested || canPreserveSimpleContestedStraight)) {
        const directBlocked = isSegmentBlocked(pSrcPort, pDstPort, e.start, e.end);
        if (!directBlocked) {
          e.points = [{ ...pSrcPort }, { ...pSrcAnchor }, { ...pDstAnchor }, { ...pDstPort }];
          straightIntraLaneEdges.add(i);
          const fastPathOrientation = anchorsSameY ? "horizontal" : "vertical";
          const fastPathCoord = anchorsSameY ? pSrcPort.y : pSrcPort.x;
          const fastPathFrom = anchorsSameY ? Math.min(pSrcPort.x, pDstPort.x) : Math.min(pSrcPort.y, pDstPort.y);
          const fastPathTo = anchorsSameY ? Math.max(pSrcPort.x, pDstPort.x) : Math.max(pSrcPort.y, pDstPort.y);
          const fastPathPipe = {
            id: `fast-path-${fastPathOrientation}-${fastPathCoord.toFixed(0)}-${i}`,
            orientation: fastPathOrientation,
            coord: fastPathCoord,
            spanMin: fastPathFrom,
            spanMax: fastPathTo,
            tracks: []
          };
          addRoutedSegment({
            edgeIndex: i,
            segmentIndex: 0,
            orientation: fastPathOrientation,
            pipe: fastPathPipe,
            trackIndex: 0,
            from: fastPathFrom,
            to: fastPathTo
          });
          continue;
        }
      }
    }
    const srcPipe = getOrAddPipe("vertical", pSrcAnchor.x, pSrcAnchor.y, pSrcAnchor.y);
    pSrcAnchor.x = srcPipe.coord;
    const dstPipe = getOrAddPipe("vertical", pDstAnchor.x, pDstAnchor.y, pDstAnchor.y);
    pDstAnchor.x = dstPipe.coord;
    let bbMinX = Math.min(pSrcAnchor.x, pDstAnchor.x) - 50;
    let bbMaxX = Math.max(pSrcAnchor.x, pDstAnchor.x) + 50;
    let bbMinY = Math.min(pSrcAnchor.y, pDstAnchor.y) - 50;
    let bbMaxY = Math.max(pSrcAnchor.y, pDstAnchor.y) + 50;
    for (const obs of obstacles) {
      const pathMinX = Math.min(pSrcAnchor.x, pDstAnchor.x);
      const pathMaxX = Math.max(pSrcAnchor.x, pDstAnchor.x);
      const pathMinY = Math.min(pSrcAnchor.y, pDstAnchor.y);
      const pathMaxY = Math.max(pSrcAnchor.y, pDstAnchor.y);
      const obsBlocksPath = obs.minX < pathMaxX && obs.maxX > pathMinX && obs.minY < pathMaxY && obs.maxY > pathMinY;
      if (obsBlocksPath) {
        bbMinX = Math.min(bbMinX, obs.minX - ROUTING_MARGIN);
        bbMaxX = Math.max(bbMaxX, obs.maxX + ROUTING_MARGIN);
        bbMinY = Math.min(bbMinY, obs.minY - ROUTING_MARGIN);
        bbMaxY = Math.max(bbMaxY, obs.maxY + ROUTING_MARGIN);
      }
    }
    for (const obs of obstacles) {
      if (obs.maxX < bbMinX || obs.minX > bbMaxX || obs.maxY < bbMinY || obs.minY > bbMaxY) {
        continue;
      }
      const hMargin = HORIZONTAL_PIPE_MARGIN;
      getOrAddPipe("horizontal", obs.minY - hMargin, bbMinX, bbMaxX);
      getOrAddPipe("horizontal", obs.maxY + hMargin, bbMinX, bbMaxX);
      const vMargin = VERTICAL_PIPE_MARGIN;
      getOrAddPipe("vertical", obs.minX - vMargin, bbMinY, bbMaxY);
      getOrAddPipe("vertical", obs.maxX + vMargin, bbMinY, bbMaxY);
    }
    getOrAddPipe("horizontal", pSrcAnchor.y, bbMinX, bbMaxX);
    getOrAddPipe("horizontal", pDstAnchor.y, bbMinX, bbMaxX);
    const hPipes = pipes.filter(
      (p) => p.orientation === "horizontal" && p.coord >= bbMinY && p.coord <= bbMaxY
    );
    const vPipes = pipes.filter(
      (p) => p.orientation === "vertical" && p.coord >= bbMinX && p.coord <= bbMaxX
    );
    const getKey = (x, y) => gridKeys.key(x, y);
    const startKey = getKey(pSrcAnchor.x, pSrcAnchor.y);
    const endKey = getKey(pDstAnchor.x, pDstAnchor.y);
    const gScore = /* @__PURE__ */ new Map();
    const cameFrom = /* @__PURE__ */ new Map();
    const arrivalDir = /* @__PURE__ */ new Map();
    const openSet = /* @__PURE__ */ new Set();
    const openList = new OpenList();
    gScore.set(startKey, 0);
    arrivalDir.set(startKey, "n");
    openList.push({
      key: startKey,
      f: Math.hypot(pDstAnchor.x - pSrcAnchor.x, pDstAnchor.y - pSrcAnchor.y),
      pt: pSrcAnchor
    });
    openSet.add(startKey);
    let foundPath = [];
    const checkSegmentBlocked = (p1, p2) => {
      return isSegmentBlocked(p1, p2, e.start, e.end);
    };
    const cornerHV = { x: pDstAnchor.x, y: pSrcAnchor.y };
    const seg1HV_blocked = checkSegmentBlocked(pSrcAnchor, cornerHV);
    const seg2HV_blocked = checkSegmentBlocked(cornerHV, pDstAnchor);
    const pathHV_blocked = seg1HV_blocked || seg2HV_blocked;
    const cornerVH = { x: pSrcAnchor.x, y: pDstAnchor.y };
    const seg1VH_blocked = checkSegmentBlocked(pSrcAnchor, cornerVH);
    const seg2VH_blocked = checkSegmentBlocked(cornerVH, pDstAnchor);
    const pathVH_blocked = seg1VH_blocked || seg2VH_blocked;
    if (!pathHV_blocked) {
      if (Math.abs(pSrcAnchor.y - pDstAnchor.y) < EPS8 || Math.abs(pSrcAnchor.x - pDstAnchor.x) < EPS8) {
        foundPath = [pSrcAnchor, pDstAnchor];
      } else {
        foundPath = [pSrcAnchor, cornerHV, pDstAnchor];
      }
    } else if (!pathVH_blocked) {
      if (Math.abs(pSrcAnchor.x - pDstAnchor.x) < EPS8) {
        foundPath = [pSrcAnchor, pDstAnchor];
      } else {
        foundPath = [pSrcAnchor, cornerVH, pDstAnchor];
      }
    }
    if (foundPath.length === 0) {
      const sortedVPipes = vPipes.sort((a, b) => a.coord - b.coord);
      const hPipesSorted = hPipes.sort((a, b) => a.coord - b.coord);
      while (openList.length > 0) {
        const current = openList.shift();
        openSet.delete(current.key);
        if (current.key === endKey) {
          let currKey = endKey;
          let currPt = pDstAnchor;
          foundPath = [currPt];
          while (cameFrom.has(currKey)) {
            const prev = cameFrom.get(currKey);
            foundPath.unshift(prev);
            currPt = prev;
            currKey = getKey(prev.x, prev.y);
          }
          break;
        }
        const cx = current.pt.x;
        const cy = current.pt.y;
        const vIdx = firstPipeNear(sortedVPipes, cx);
        const hIdx = firstPipeNear(hPipesSorted, cy);
        const neighbors = [];
        if (vIdx > 0) {
          neighbors.push({ x: sortedVPipes[vIdx - 1].coord, y: cy });
        }
        if (vIdx >= 0 && vIdx < sortedVPipes.length - 1) {
          neighbors.push({ x: sortedVPipes[vIdx + 1].coord, y: cy });
        }
        if (hIdx > 0) {
          neighbors.push({ x: cx, y: hPipesSorted[hIdx - 1].coord });
        }
        if (hIdx >= 0 && hIdx < hPipesSorted.length - 1) {
          neighbors.push({ x: cx, y: hPipesSorted[hIdx + 1].coord });
        }
        for (const neighbor of neighbors) {
          const minX = Math.min(cx, neighbor.x);
          const maxX = Math.max(cx, neighbor.x);
          const minY = Math.min(cy, neighbor.y);
          const maxY = Math.max(cy, neighbor.y);
          const blocked = obstacleLines.blocksStep(
            cx,
            cy,
            [minX, maxX, minY, maxY],
            e.start,
            e.end
          );
          if (blocked) {
            continue;
          }
          const nKey = getKey(neighbor.x, neighbor.y);
          const dist = Math.abs(neighbor.x - cx) + Math.abs(neighbor.y - cy);
          const penalty = crossingPenalty(i, current.pt, neighbor);
          let dirPenalty = 0;
          const destDx = pDstAnchor.x - pSrcAnchor.x;
          const destDy = pDstAnchor.y - pSrcAnchor.y;
          const moveDx = neighbor.x - cx;
          const moveDy = neighbor.y - cy;
          if (destDy > 10 && moveDy < -5 || destDy < -10 && moveDy > 5) {
            dirPenalty = Math.abs(moveDy) * 100;
          }
          if (destDx > 10 && moveDx < -5 || destDx < -10 && moveDx > 5) {
            dirPenalty += Math.abs(moveDx) * 50;
          }
          let bendPenalty = 0;
          const currentDir = arrivalDir.get(current.key) ?? "n";
          const moveDir = Math.abs(moveDx) > EPS8 ? "h" : "v";
          if (currentDir !== "n" && currentDir !== moveDir) {
            bendPenalty = 50;
          }
          const stepCost = dist + penalty + dirPenalty + bendPenalty;
          const tentativeG = (gScore.get(current.key) ?? Infinity) + stepCost;
          const h = Math.abs(pDstAnchor.x - neighbor.x) + Math.abs(pDstAnchor.y - neighbor.y);
          if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
            cameFrom.set(nKey, current.pt);
            gScore.set(nKey, tentativeG);
            arrivalDir.set(nKey, moveDir);
            if (!openSet.has(nKey)) {
              openList.push({ key: nKey, f: tentativeG + h, pt: neighbor });
              openSet.add(nKey);
            } else {
              openList.setF(nKey, tentativeG + h);
            }
          }
        }
      }
    }
    if (foundPath.length === 0) {
      foundPath = [pSrcAnchor, { x: pSrcAnchor.x, y: pDstAnchor.y }, pDstAnchor];
    }
    if (foundPath.length > 4) {
      const start = foundPath[0];
      const end = foundPath[foundPath.length - 1];
      let minX = Math.min(start.x, end.x);
      let maxX = Math.max(start.x, end.x);
      let minY = Math.min(start.y, end.y);
      let maxY = Math.max(start.y, end.y);
      for (const pt2 of foundPath) {
        minX = Math.min(minX, pt2.x);
        maxX = Math.max(maxX, pt2.x);
        minY = Math.min(minY, pt2.y);
        maxY = Math.max(maxY, pt2.y);
      }
      const wentRight = maxX > Math.max(start.x, end.x);
      const wentLeft = minX < Math.min(start.x, end.x);
      if (isLR) {
        const margin = VERTICAL_PIPE_MARGIN;
        if (wentRight) {
          const pathX = Math.max(start.x, end.x);
          const pathMinY = Math.min(start.y, end.y);
          const pathMaxY = Math.max(start.y, end.y);
          const detourObstacles = obstacles.filter(
            (obs) => obs.minX < pathX && obs.maxX > pathX && // obstacle's x-range contains the path x
            obs.minY < pathMaxY && obs.maxY > pathMinY
            // obstacle's y-range overlaps with path y-range
          );
          if (detourObstacles.length > 0) {
            let visualMaxX = Math.max(start.x, end.x);
            for (const obs of detourObstacles) {
              const obsCenterX = (obs.minX + obs.maxX) / 2;
              if (isNaN(obs.visualXHalfExtent)) {
                continue;
              }
              const visualRight = obsCenterX + obs.visualXHalfExtent + margin;
              visualMaxX = Math.max(visualMaxX, visualRight);
            }
            if (!isNaN(visualMaxX)) {
              maxX = visualMaxX;
            }
          }
        }
        if (wentLeft) {
          const detourObstacles = obstacles.filter(
            (obs) => obs.minX < Math.min(start.x, end.x) + margin && // obstacle extends past the direct path
            obs.minY < Math.max(start.y, end.y) && obs.maxY > Math.min(start.y, end.y)
            // obstacle is in Y range
          );
          if (detourObstacles.length > 0) {
            let visualMinX = Math.min(start.x, end.x);
            for (const obs of detourObstacles) {
              const obsCenterX = (obs.minX + obs.maxX) / 2;
              const visualLeft = obsCenterX - obs.visualXHalfExtent - margin;
              visualMinX = Math.min(visualMinX, visualLeft);
            }
            minX = visualMinX;
          }
        }
      }
      const findBestReturnY = (detourX) => {
        const goingDown = end.y > start.y;
        const relevantObs = obstacles.filter((obs) => {
          const obsInXRange = Math.min(start.x, end.x) < obs.maxX && Math.max(start.x, end.x) > obs.minX;
          const obsInYRange = Math.min(start.y, end.y) < obs.maxY && Math.max(start.y, end.y) > obs.minY;
          return obsInXRange && obsInYRange;
        });
        let filteredObs = relevantObs;
        if (isLR && relevantObs.length > 0) {
          const obsAtDetourX = relevantObs.filter(
            (obs) => obs.minX < detourX && obs.maxX > detourX
          );
          if (obsAtDetourX.length > 0) {
            filteredObs = obsAtDetourX;
          }
        }
        if (filteredObs.length === 0) {
          return end.y;
        }
        const margin = HORIZONTAL_PIPE_MARGIN;
        if (goingDown) {
          const lowestObsBottom = Math.max(...filteredObs.map((obs) => obs.maxY));
          const bestY = lowestObsBottom + margin;
          if (bestY < end.y - EPS8) {
            return bestY;
          }
        } else {
          const highestObsTop = Math.min(...filteredObs.map((obs) => obs.minY));
          const bestY = highestObsTop - margin;
          if (bestY > end.y + EPS8) {
            return bestY;
          }
        }
        return end.y;
      };
      const trySimplifyWithDetourX = (detourX) => {
        const bestY = findBestReturnY(detourX);
        const corner1 = { x: detourX, y: start.y };
        const corner2 = { x: detourX, y: bestY };
        const corner3 = { x: end.x, y: bestY };
        const seg1Blocked = checkSegmentBlocked(start, corner1);
        const seg2Blocked = checkSegmentBlocked(corner1, corner2);
        const seg3Blocked = checkSegmentBlocked(corner2, corner3);
        const seg4Blocked = bestY !== end.y ? checkSegmentBlocked(corner3, end) : false;
        if (!seg1Blocked && !seg2Blocked && !seg3Blocked && !seg4Blocked) {
          if (Math.abs(bestY - end.y) < EPS8) {
            return [start, corner1, corner2, end];
          }
          return [start, corner1, corner2, corner3, end];
        }
        return null;
      };
      const simplified2 = wentRight && !wentLeft ? trySimplifyWithDetourX(maxX) : wentLeft && !wentRight ? trySimplifyWithDetourX(minX) : null;
      if (simplified2) {
        foundPath = simplified2;
      }
    }
    const fullPoints = [
      pSrcPort,
      ...srcHandleWaypoints,
      ...foundPath,
      ...dstHandleWaypoints.reverse(),
      // Reverse because they're stored anchor->waypoint->port
      pDstPort
    ];
    if (fullPoints.length >= 3) {
      const C = fullPoints[fullPoints.length - 1];
      const B = fullPoints[fullPoints.length - 2];
      const A = fullPoints[fullPoints.length - 3];
      const isHoriz = Math.abs(A.y - B.y) < EPS8 && Math.abs(B.y - C.y) < EPS8;
      const isVert = Math.abs(A.x - B.x) < EPS8 && Math.abs(B.x - C.x) < EPS8;
      if (isHoriz) {
        const signAB = Math.sign(B.x - A.x);
        const signAC = Math.sign(C.x - A.x);
        if (signAB !== 0 && signAB === signAC && Math.abs(B.x - A.x) > Math.abs(C.x - A.x)) {
          fullPoints.splice(-2, 1);
        }
      } else if (isVert) {
        const signAB = Math.sign(B.y - A.y);
        const signAC = Math.sign(C.y - A.y);
        if (signAB !== 0 && signAB === signAC && Math.abs(B.y - A.y) > Math.abs(C.y - A.y)) {
          fullPoints.splice(-2, 1);
        }
      }
    }
    const simplified = [fullPoints[0]];
    for (let k = 1; k < fullPoints.length - 1; k++) {
      if (k === 1) {
        simplified.push(fullPoints[k]);
        continue;
      }
      const prev = simplified[simplified.length - 1];
      const curr = fullPoints[k];
      const next = fullPoints[k + 1];
      if (Math.abs(prev.y - curr.y) < EPS8 && Math.abs(curr.y - next.y) < EPS8) {
        const dir1 = curr.x > prev.x;
        const dir2 = next.x > curr.x;
        if (dir1 !== dir2) {
          simplified.push(curr);
          continue;
        }
        continue;
      }
      if (Math.abs(prev.x - curr.x) < EPS8 && Math.abs(curr.x - next.x) < EPS8) {
        const dir1 = curr.y > prev.y;
        const dir2 = next.y > curr.y;
        if (dir1 !== dir2) {
          simplified.push(curr);
          continue;
        }
        continue;
      }
      simplified.push(curr);
    }
    simplified.push(fullPoints[fullPoints.length - 1]);
    for (let k = 0; k < simplified.length - 1; k++) {
      const p1 = simplified[k];
      const p2 = simplified[k + 1];
      const orientation = Math.abs(p1.x - p2.x) < EPS8 ? "vertical" : "horizontal";
      const coord = orientation === "vertical" ? p1.x : p1.y;
      const from = orientation === "vertical" ? Math.min(p1.y, p2.y) : Math.min(p1.x, p2.x);
      const to = orientation === "vertical" ? Math.max(p1.y, p2.y) : Math.max(p1.x, p2.x);
      const pipe = getOrAddPipe(orientation, coord, from, to);
      const rSeg = {
        edgeIndex: i,
        segmentIndex: k,
        orientation,
        pipe,
        trackIndex: 0,
        // Initial track
        from,
        to
      };
      edgeSegmentIndices[i].push(addRoutedSegment(rSeg) - 1);
      const track0 = pipe.tracks[0] ?? { index: 0, coord: pipe.coord, segments: [] };
      pipe.tracks[0] = track0;
      track0.segments.push({
        edgeIndex: i,
        segmentIndex: k,
        from,
        to
      });
    }
  }
  const segmentsOverlap = (s1, s2) => {
    return s1.from < s2.to && s2.from < s1.to;
  };
  const trySwapSegmentsAcrossTracks = (s1, s2, t1, t2) => {
    const canS1GoT2 = !t2.segments.some(
      (r) => (r.edgeIndex !== s2.edgeIndex || r.segmentIndex !== s2.segmentIndex) && segmentsOverlap(r, s1)
    );
    const canS2GoT1 = !t1.segments.some(
      (r) => (r.edgeIndex !== s1.edgeIndex || r.segmentIndex !== s1.segmentIndex) && segmentsOverlap(r, s2)
    );
    if (canS1GoT2 && canS2GoT1) {
      s1.trackIndex = t2.index;
      s2.trackIndex = t1.index;
      t1.segments = [
        ...t1.segments.filter(
          (r) => r.edgeIndex !== s1.edgeIndex || r.segmentIndex !== s1.segmentIndex
        ),
        {
          edgeIndex: s2.edgeIndex,
          segmentIndex: s2.segmentIndex,
          from: s2.from,
          to: s2.to
        }
      ];
      t2.segments = [
        ...t2.segments.filter(
          (r) => r.edgeIndex !== s2.edgeIndex || r.segmentIndex !== s2.segmentIndex
        ),
        {
          edgeIndex: s1.edgeIndex,
          segmentIndex: s1.segmentIndex,
          from: s1.from,
          to: s1.to
        }
      ];
      return true;
    }
    return false;
  };
  const createNewTrack = (pipe) => {
    const idx = pipe.tracks.length;
    pipe.tracks[idx] = { index: idx, coord: pipe.coord, segments: [] };
    return idx;
  };
  const moveSegmentToTrack = (seg, trackIdx) => {
    const oldTrack = seg.pipe.tracks[seg.trackIndex];
    oldTrack.segments = oldTrack.segments.filter(
      (r) => r.edgeIndex !== seg.edgeIndex || r.segmentIndex !== seg.segmentIndex
    );
    seg.trackIndex = trackIdx;
    const newTrack = seg.pipe.tracks[trackIdx];
    newTrack.segments.push({
      edgeIndex: seg.edgeIndex,
      segmentIndex: seg.segmentIndex,
      from: seg.from,
      to: seg.to
    });
  };
  const moveSegmentChainToTrack = (seg, trackIdx) => {
    const indices = edgeSegmentIndices[seg.edgeIndex];
    for (const idx of indices) {
      const s = allRoutedSegments[idx];
      if (s.pipe === seg.pipe) {
        moveSegmentToTrack(s, trackIdx);
      }
    }
  };
  const getAdjacentSegmentsAlongEdge = (seg) => {
    const indices = edgeSegmentIndices[seg.edgeIndex];
    const idxInList = indices.indexOf(allRoutedSegments.indexOf(seg));
    const adj = [];
    if (idxInList > 0) {
      adj.push(allRoutedSegments[indices[idxInList - 1]]);
    }
    if (idxInList < indices.length - 1) {
      adj.push(allRoutedSegments[indices[idxInList + 1]]);
    }
    return adj;
  };
  const haveAnyCrossing = (segA, segB) => {
    if (segA.orientation === segB.orientation) {
      return false;
    }
    const h = segA.orientation === "horizontal" ? segA : segB;
    const v = segA.orientation === "horizontal" ? segB : segA;
    return v.pipe.coord > h.from && v.pipe.coord < h.to && h.pipe.coord > v.from && h.pipe.coord < v.to;
  };
  const findAvailableTrack = (pipe, seg) => {
    for (const track of pipe.tracks) {
      const overlap2 = track.segments.some(
        (r) => (r.edgeIndex !== seg.edgeIndex || r.segmentIndex !== seg.segmentIndex) && segmentsOverlap(r, seg)
      );
      if (!overlap2) {
        return track.index;
      }
    }
    return -1;
  };
  const segmentsConflict = (s1, s2) => {
    if (s1.trackIndex === s2.trackIndex) {
      return segmentsOverlap(s1, s2);
    }
    const adj1 = getAdjacentSegmentsAlongEdge(s1);
    const adj2 = getAdjacentSegmentsAlongEdge(s2);
    return adj1.some((a1) => adj2.some((a2) => haveAnyCrossing(a1, a2)));
  };
  const resolveTrackConflict = (s1, s2, move) => {
    if (trySwapSegmentsAcrossTracks(
      s1,
      s2,
      s1.pipe.tracks[s1.trackIndex],
      s2.pipe.tracks[s2.trackIndex]
    )) {
      return;
    }
    const avail = findAvailableTrack(s1.pipe, s2);
    move(s2, avail !== -1 ? avail : createNewTrack(s1.pipe));
  };
  const resolveHandleConflicts = (handles) => {
    let crossings = 0;
    for (let i = 0; i < handles.length; i++) {
      for (let j = i + 1; j < handles.length; j++) {
        const h1 = handles[i];
        const h2 = handles[j];
        if (h1.pipe !== h2.pipe) {
          continue;
        }
        if (segmentsConflict(h1, h2)) {
          crossings++;
          resolveTrackConflict(h1, h2, moveSegmentChainToTrack);
        }
      }
    }
    return crossings;
  };
  const destInfoCache = /* @__PURE__ */ new Map();
  const getDestInfo = (edgeIdx) => {
    if (destInfoCache.has(edgeIdx)) {
      return destInfoCache.get(edgeIdx);
    }
    const indices = edgeSegmentIndices[edgeIdx];
    if (indices.length === 0) {
      const info2 = { dest: 0, deviation: 0, base: 0, delta: 0 };
      destInfoCache.set(edgeIdx, info2);
      return info2;
    }
    const firstSeg = allRoutedSegments[indices[0]];
    const base = firstSeg.pipe.coord;
    let dest = base;
    for (let idx = 1; idx < indices.length; idx++) {
      const seg = allRoutedSegments[indices[idx]];
      if (seg.orientation === "horizontal") {
        const candidateA = seg.from;
        const candidateB = seg.to;
        dest = Math.abs(candidateA - base) > Math.abs(candidateB - base) ? candidateA : candidateB;
        break;
      }
    }
    const deviation = Math.abs(dest - base);
    const info = { dest, deviation, base, delta: dest - base };
    destInfoCache.set(edgeIdx, info);
    return info;
  };
  const fixSourceHandleCrossings = () => {
    let crossings = 0;
    const edgesBySource = /* @__PURE__ */ new Map();
    for (const [i, e] of edges.entries()) {
      if (edgeSegmentIndices[i].length === 0) {
        continue;
      }
      if (!e.start) {
        continue;
      }
      if (!edgesBySource.has(e.start)) {
        edgesBySource.set(e.start, []);
      }
      edgesBySource.get(e.start).push(i);
    }
    const getEdgeDistance = (edgeIdx) => {
      const edge = edges[edgeIdx];
      if (!edge.start || !edge.end) {
        return 0;
      }
      const srcNode = nodeById.get(edge.start);
      const dstNode = nodeById.get(edge.end);
      if (!srcNode || !dstNode) {
        return 0;
      }
      const dx = (dstNode.x ?? 0) - (srcNode.x ?? 0);
      const dy = (dstNode.y ?? 0) - (srcNode.y ?? 0);
      return Math.abs(dx) + Math.abs(dy);
    };
    for (const grp of edgesBySource.values()) {
      grp.sort((a, b) => {
        const infoA = getDestInfo(a);
        const infoB = getDestInfo(b);
        if (Math.abs(infoA.deviation - infoB.deviation) > 1) {
          return infoA.deviation - infoB.deviation;
        }
        if (Math.abs(infoA.dest - infoB.dest) > 1) {
          return infoA.dest - infoB.dest;
        }
        const distA = getEdgeDistance(a);
        const distB = getEdgeDistance(b);
        if (Math.abs(distA - distB) > 1) {
          return distB - distA;
        }
        const lenA = edgeSegmentIndices[a].length;
        const lenB = edgeSegmentIndices[b].length;
        if (lenA !== lenB) {
          return lenA - lenB;
        }
        if (lenA === 1) {
          const idxA = edgeSegmentIndices[a][0];
          const idxB = edgeSegmentIndices[b][0];
          if (allRoutedSegments[idxA] && allRoutedSegments[idxB]) {
            const segA = allRoutedSegments[idxA];
            const segB = allRoutedSegments[idxB];
            const spanA = Math.abs(segA.to - segA.from);
            const spanB = Math.abs(segB.to - segB.from);
            if (Math.abs(spanA - spanB) > 1) {
              return spanA - spanB;
            }
          }
        }
        return 0;
      });
      const handles = grp.map((ei) => allRoutedSegments[edgeSegmentIndices[ei][0]]);
      crossings += resolveHandleConflicts(handles);
    }
    return crossings;
  };
  const fixTargetHandleCrossings = () => {
    let crossings = 0;
    const edgesByTarget = /* @__PURE__ */ new Map();
    for (const [i, e] of edges.entries()) {
      const indices = edgeSegmentIndices[i];
      if (indices.length === 0) {
        continue;
      }
      if (!e.end) {
        continue;
      }
      if (!edgesByTarget.has(e.end)) {
        edgesByTarget.set(e.end, []);
      }
      edgesByTarget.get(e.end).push(i);
    }
    for (const grp of edgesByTarget.values()) {
      grp.sort((a, b) => {
        const getDist = (edgeIdx) => {
          const indices = edgeSegmentIndices[edgeIdx];
          if (indices.length < 2) {
            return 0;
          }
          const prev = allRoutedSegments[indices[indices.length - 2]];
          return Math.abs(prev.to - prev.from);
        };
        const scoreA = getDist(a);
        const scoreB = getDist(b);
        if (Math.abs(scoreA - scoreB) > 0.1) {
          return scoreA - scoreB;
        }
        return a - b;
      });
      const handles = grp.map(
        (ei) => allRoutedSegments[edgeSegmentIndices[ei][edgeSegmentIndices[ei].length - 1]]
      );
      crossings += resolveHandleConflicts(handles);
    }
    return crossings;
  };
  const fixPipeCrossings = () => {
    let crossings = 0;
    for (const pipe of pipes) {
      const pipeSegments = [];
      for (const t of pipe.tracks) {
        for (const ref of t.segments) {
          const idx = edgeSegmentIndices[ref.edgeIndex].find(
            (ix) => allRoutedSegments[ix].segmentIndex === ref.segmentIndex
          );
          if (idx !== void 0) {
            pipeSegments.push(allRoutedSegments[idx]);
          }
        }
      }
      pipeSegments.sort((a, b) => a.edgeIndex - b.edgeIndex || a.segmentIndex - b.segmentIndex);
      for (let i = 0; i < pipeSegments.length; i++) {
        for (let j = i + 1; j < pipeSegments.length; j++) {
          const s1 = pipeSegments[i];
          const s2 = pipeSegments[j];
          if (segmentsConflict(s1, s2)) {
            crossings++;
            resolveTrackConflict(s1, s2, moveSegmentToTrack);
          }
        }
      }
    }
    return crossings;
  };
  let iterations = 0;
  const MAX_ITER = 10;
  while (iterations < MAX_ITER) {
    let changed = 0;
    changed += fixSourceHandleCrossings();
    changed += fixTargetHandleCrossings();
    changed += fixPipeCrossings();
    if (changed === 0) {
      break;
    }
    iterations++;
  }
  const segmentCoords = /* @__PURE__ */ new Map();
  for (const pipe of pipes) {
    const segments = [];
    pipe.tracks.forEach((t) => {
      t.segments.forEach((s) => {
        segments.push({
          edgeIndex: s.edgeIndex,
          segmentIndex: s.segmentIndex,
          trackIndex: t.index,
          from: s.from,
          to: s.to
        });
      });
    });
    segments.sort((a, b) => a.from - b.from);
    const clusters = [];
    if (segments.length > 0) {
      let currentCluster = [segments[0]];
      let clusterEnd = segments[0].to;
      for (let k = 1; k < segments.length; k++) {
        const s = segments[k];
        if (s.from < clusterEnd) {
          currentCluster.push(s);
          clusterEnd = Math.max(clusterEnd, s.to);
        } else {
          clusters.push(currentCluster);
          currentCluster = [s];
          clusterEnd = s.to;
        }
      }
      clusters.push(currentCluster);
    }
    const clearTrackCoord = (s, coord) => {
      const edge = edges[s.edgeIndex];
      const inside = (a, b) => obstacles.some(
        (o) => (o.nodeId === edge?.start || o.nodeId === edge?.end) && Math.max(a.x, b.x) > o.minX + NODE_PADDING + 1 && Math.min(a.x, b.x) < o.maxX - NODE_PADDING - 1 && Math.max(a.y, b.y) > o.minY + NODE_PADDING + 1 && Math.min(a.y, b.y) < o.maxY - NODE_PADDING - 1
      );
      const blocked = (c) => {
        const [a, b] = pipe.orientation === "vertical" ? [
          { x: c, y: s.from },
          { x: c, y: s.to }
        ] : [
          { x: s.from, y: c },
          { x: s.to, y: c }
        ];
        return isSegmentBlocked(a, b, edge?.start, edge?.end) || inside(a, b);
      };
      if (!blocked(coord)) return coord;
      const mirrored = 2 * pipe.coord - coord;
      return blocked(mirrored) ? pipe.coord : mirrored;
    };
    for (const cluster of clusters) {
      const usedTracks = /* @__PURE__ */ new Set();
      cluster.forEach((s) => usedTracks.add(s.trackIndex));
      const trackScores = /* @__PURE__ */ new Map();
      cluster.forEach((s) => {
        const info = getDestInfo(s.edgeIndex);
        trackScores.set(s.trackIndex, (trackScores.get(s.trackIndex) ?? 0) + info.delta);
      });
      const leftTracks = [...usedTracks].filter((t) => (trackScores.get(t) ?? 0) < -1);
      const rightTracks = [...usedTracks].filter((t) => (trackScores.get(t) ?? 0) > 1);
      const neutralTracks = [...usedTracks].filter((t) => Math.abs(trackScores.get(t) ?? 0) <= 1);
      leftTracks.sort((a, b) => (trackScores.get(b) ?? 0) - (trackScores.get(a) ?? 0));
      rightTracks.sort((a, b) => (trackScores.get(a) ?? 0) - (trackScores.get(b) ?? 0));
      const assignCoord = (trackIndex, coord) => {
        cluster.filter((s) => s.trackIndex === trackIndex).forEach((s) => {
          const effectiveCoord = straightIntraLaneEdges.has(s.edgeIndex) ? pipe.coord : clearTrackCoord(s, coord);
          segmentCoords.set(`${s.edgeIndex}-${s.segmentIndex}`, effectiveCoord);
        });
      };
      let leftCount = 0;
      for (const trackIndex of leftTracks) {
        leftCount++;
        assignCoord(trackIndex, pipe.coord - leftCount * TRACK_SPACING);
      }
      if (neutralTracks.length === 0 && usedTracks.size > 0) {
        const bestTrack = [...usedTracks].sort(
          (a, b) => Math.abs(trackScores.get(a) ?? 0) - Math.abs(trackScores.get(b) ?? 0)
        )[0];
        const leftIdx = leftTracks.indexOf(bestTrack);
        if (leftIdx !== -1) {
          leftTracks.splice(leftIdx, 1);
        }
        const rightIdx = rightTracks.indexOf(bestTrack);
        if (rightIdx !== -1) {
          rightTracks.splice(rightIdx, 1);
        }
        neutralTracks.push(bestTrack);
      }
      let neutralAssigned = 0;
      for (const trackIndex of neutralTracks) {
        if (neutralAssigned === 0) {
          assignCoord(trackIndex, pipe.coord);
        } else {
          const dir = neutralAssigned % 2 === 1 ? 1 : -1;
          const magnitude = Math.ceil(neutralAssigned / 2);
          assignCoord(trackIndex, pipe.coord + dir * magnitude * TRACK_SPACING * 0.5);
        }
        neutralAssigned++;
      }
      let rightCount = 0;
      for (const trackIndex of rightTracks) {
        rightCount++;
        assignCoord(trackIndex, pipe.coord + rightCount * TRACK_SPACING);
      }
    }
  }
  for (const [i, e] of edges.entries()) {
    const indices = edgeSegmentIndices[i] ?? [];
    if (indices.length === 0) {
      continue;
    }
    const newPoints = [];
    const src = nodeById.get(e.start);
    const dst = nodeById.get(e.end);
    const { pSrcPort, pDstPort } = portsForEdge(i, src, dst);
    const lines = indices.map((idx) => {
      const s = allRoutedSegments[idx];
      const coord = segmentCoords.get(`${s.edgeIndex}-${s.segmentIndex}`) ?? s.pipe.coord;
      return {
        orient: s.orientation,
        coord,
        from: s.from,
        to: s.to
      };
    });
    newPoints.push(pSrcPort);
    for (let k = 0; k < lines.length; k++) {
      const line = lines[k];
      const prevPt = newPoints[newPoints.length - 1];
      const prevAlong = line.orient === "vertical" ? prevPt.y : prevPt.x;
      const prevTrackCoord = line.orient === "vertical" ? prevPt.x : prevPt.y;
      const nextLine = lines[k + 1];
      const hasNextLine = k < lines.length - 1;
      if (Math.abs(prevTrackCoord - line.coord) > EPS8) {
        newPoints.push(pointOnLine(line, prevAlong));
      }
      if (hasNextLine && nextLine.orient === line.orient) {
        if (Math.abs(line.coord - nextLine.coord) > EPS8) {
          const junction = line.orient === "vertical" ? (prevAlong + nextLine.from) / 2 : sharedLineEndpointCoord(line, nextLine);
          newPoints.push(pointOnLine(line, junction), pointOnLine(nextLine, junction));
        } else if (k === 0 || k === lines.length - 2) {
          newPoints.push(pointOnLine(line, sharedLineEndpointCoord(line, nextLine)));
        }
      } else if (hasNextLine) {
        newPoints.push(pointOnLine(line, nextLine.coord));
      } else {
        const endAlong = Math.abs(line.from - prevAlong) < Math.abs(line.to - prevAlong) ? line.to : line.from;
        newPoints.push(pointOnLine(line, endAlong));
      }
    }
    const last = newPoints[newPoints.length - 1];
    if (Math.abs(last.x - pDstPort.x) > EPS8 || Math.abs(last.y - pDstPort.y) > EPS8) {
      newPoints.push(pDstPort);
    }
    const first = newPoints[0];
    if (first && (Math.abs(first.x - pSrcPort.x) > EPS8 || Math.abs(first.y - pSrcPort.y) > EPS8)) {
      newPoints.unshift(pSrcPort);
    }
    const filtered = [];
    if (newPoints.length > 0) {
      filtered.push(newPoints[0]);
    }
    for (let k = 1; k < newPoints.length; k++) {
      const p = newPoints[k];
      const prev = filtered[filtered.length - 1];
      if (Math.abs(p.x - prev.x) > EPS8 || Math.abs(p.y - prev.y) > EPS8) {
        filtered.push(p);
      }
    }
    e.points = filtered;
  }
  for (const re of edges) {
    const orig = re.__originalEdge;
    if (orig && re.points) {
      orig.points = re.points;
    }
  }
  data.edges = data.edges.filter((e) => !e.isLayoutOnly);
  const nodeBoundaryClamp = (p, node) => {
    const cx = node.x ?? 0;
    const cy = node.y ?? 0;
    const { w, h } = drawnSize(node, 0);
    if (w <= 0 || h <= 0) {
      return p;
    }
    const left = cx - w / 2;
    const right = cx + w / 2;
    const top = cy - h / 2;
    const bottom = cy + h / 2;
    if (p.x < left || p.x > right || p.y < top || p.y > bottom) {
      return p;
    }
    const dLeft = p.x - left;
    const dRight = right - p.x;
    const dTop = p.y - top;
    const dBottom = bottom - p.y;
    const minD = Math.min(dLeft, dRight, dTop, dBottom);
    if (minD === dLeft) {
      return { x: left, y: p.y };
    }
    if (minD === dRight) {
      return { x: right, y: p.y };
    }
    if (minD === dTop) {
      return { x: p.x, y: top };
    }
    return { x: p.x, y: bottom };
  };
  for (const edge of data.edges) {
    const pts = edge.points;
    if (!pts || pts.length < 2) {
      continue;
    }
    const srcId = edge.start;
    const dstId = edge.end;
    const src = srcId ? nodeById.get(srcId) : void 0;
    const dst = dstId ? nodeById.get(dstId) : void 0;
    if (src) {
      pts[0] = nodeBoundaryClamp(pts[0], src);
    }
    if (dst) {
      pts[pts.length - 1] = nodeBoundaryClamp(pts[pts.length - 1], dst);
    }
  }
  return data;
}

// core/src/layout/swimlane/turnedRouting.ts
function routeForDirection(data, direction) {
  if (direction !== "LR" && direction !== "RL") {
    routeEdgesOrthogonal(data, direction);
    return;
  }
  const stretch = flowAxisStretch(data.nodes.filter((n) => !n.isGroup));
  const saved = data.nodes.map((n) => [n, n.y, n.width, n.height]);
  for (const n of data.nodes) {
    if (n.y !== void 0) n.y *= stretch;
    if (n.width === void 0 || n.height === void 0) continue;
    [n.width, n.height] = [n.height, n.width];
  }
  try {
    routeEdgesOrthogonal(data, "TB");
  } finally {
    for (const [n, y, w, h] of saved) {
      n.y = y;
      n.width = w;
      n.height = h;
    }
    for (const e of data.edges) for (const p of e.points ?? []) p.y /= stretch;
  }
}

// core/src/layout/swimlane/nestedTitles.ts
var BESIDE = 10;
var ALONG = 4;
var FAR_INSET = 8;
var ABOVE = 1 / 3;
var EDGE = 0.01;
var AXIS_EPS = 0.5;
var overlap = (a, b) => a.lo < b.hi && b.lo < a.hi;
function cutTitle(r, isLane, axis, at, by) {
  if (!r) return void 0;
  const [lo, hi] = axis === "x" ? ["left", "right"] : ["top", "bottom"];
  const splits = r[lo] < at;
  if (r[hi] <= at || splits && !isLane && axis === "x") return r;
  return { ...r, [lo]: r[lo] + (splits && isLane ? 0 : by), [hi]: r[hi] + by };
}
function cut(ctx, axis, at, by) {
  const size = axis === "x" ? "width" : "height";
  for (const n of ctx.data.nodes) {
    const s = spanOf(n, axis);
    if (s.hi <= at) continue;
    const grow = s.lo < at ? by : 0;
    n[size] = s.hi - s.lo + grow;
    n[axis] = (s.lo + s.hi + grow) / 2 + by - grow;
    n.groupTitleRect = cutTitle(n.groupTitleRect, ctx.lanes.isLane(n.id), axis, at, by);
  }
  for (const e of ctx.data.edges) {
    for (const p of e.points ?? []) if (p[axis] >= at) p[axis] += by;
  }
  ctx.legs = void 0;
}
function cutLine(ctx, axis, from, sign) {
  const spans = ctx.boxes.map((n) => spanOf(n, axis));
  spans.sort((a, b) => sign > 0 ? a.lo - b.lo : b.hi - a.hi);
  let line = from;
  for (const s of spans) {
    if (sign > 0) {
      if (s.lo >= line) break;
      if (s.hi > line) line = s.hi + EDGE;
    } else {
      if (s.hi <= line) break;
      if (s.lo < line) line = s.lo - EDGE;
    }
  }
  return line;
}
function getLegs(ctx) {
  if (ctx.legs) return ctx.legs;
  const between = (a, b) => ({ lo: Math.min(a, b), hi: Math.max(a, b) });
  ctx.legs = ctx.data.edges.filter((e) => !e.isLayoutOnly).flatMap(
    ({ points = [], start, end }) => points.slice(1).map((b, i) => {
      const a = points[i];
      const x = between(a.x, b.x);
      const y = between(a.y, b.y);
      return { x, y, level: y.hi - y.lo < AXIS_EPS && x.hi - x.lo >= AXIS_EPS, start, end };
    })
  );
  return ctx.legs;
}
function blockers(ctx, group, t) {
  const band = { lo: t.top - ALONG, hi: t.bottom + ALONG };
  const inside = spanOf(group, "x");
  const routes2 = getLegs(ctx).map(({ x, y, level }) => ({ x: { lo: x.lo - BESIDE, hi: x.hi + BESIDE }, y, level })).filter(({ x, y }) => y.lo < band.hi && y.hi > band.lo && overlap(x, inside));
  const boxes = ctx.boxes.map((n) => ({ x: spanOf(n, "x"), y: spanOf(n, "y") })).filter(({ x, y }) => overlap(y, band) && overlap(x, inside));
  return {
    spans: [...routes2, ...boxes].map((b) => b.x).sort((a, b) => a.lo - b.lo),
    along: routes2.filter((leg) => leg.level).map((leg) => leg.y.hi)
  };
}
function firstFit(spans, room, width) {
  let x = room.lo;
  for (const s of spans) {
    if (s.lo >= x + width) break;
    x = Math.max(x, s.hi);
  }
  return x + width <= room.hi ? x : void 0;
}
function openAbove(ctx, group, t, along) {
  const members = spanOf(group, "y").lo + nestedTitleBand(group);
  const at = cutLine(ctx, "y", Math.max(...along) + EDGE, 1);
  if (at > members) return 0;
  const by = at + ALONG - t.top;
  cut(ctx, "y", at, by);
  return by;
}
function nestedChain(byId, group) {
  const chain = [];
  for (let g = group; g?.parentId !== void 0 && !chain.includes(g); g = byId.get(g.parentId))
    chain.push(g);
  return chain;
}
function inGroup(byId, root, id) {
  const seen = /* @__PURE__ */ new Set();
  for (let p = id; p !== void 0 && !seen.has(p); p = byId.get(p)?.parentId) {
    if (p === root) return true;
    seen.add(p);
  }
  return false;
}
var borderOf = (n, far) => {
  const s = spanOf(n, "x");
  return far ? s.hi : s.lo;
};
function grownGroups(chain, need, at, far) {
  const sign = far ? 1 : -1;
  const grown = [];
  let to = borderOf(chain[0], far) + sign * need;
  for (const group of chain) {
    const border = borderOf(group, far);
    if (grown.length > 0) to += sign * (group.paddingBox?.[far ? "right" : "left"] ?? 0);
    if (sign * (border - at) > 0 || sign * (border - to) >= 0) break;
    grown.push({ group, to });
  }
  return grown;
}
function routeBlocksStrip(ctx, strip, rows, band, outerId, grown) {
  return getLegs(ctx).some(({ x, y, level, start, end }) => {
    if (!overlap(x, strip) || !overlap(y, rows)) return false;
    if (!level) return true;
    if (!inGroup(ctx.byId, outerId, start) && !inGroup(ctx.byId, outerId, end)) return true;
    return overlap(y, band) && !grown.some((m) => m.group.id === start || m.group.id === end);
  });
}
function leavesLane(ctx, group, at, far) {
  const laneId = ctx.lanes.laneIdOf(group.id);
  const lane = laneId ? ctx.byId.get(laneId) : void 0;
  return Boolean(lane && isPlaced(lane) && (far ? 1 : -1) * (borderOf(lane, far) - at) <= 0);
}
function sideRoom(ctx, group, need, far, band) {
  if (need <= 0) return void 0;
  const sign = far ? 1 : -1;
  const border = borderOf(group, far);
  const start = border - sign * EDGE;
  const at = cutLine(ctx, "x", start, sign);
  if (at === start) return { at, by: need, grown: [], far };
  if (leavesLane(ctx, group, at, far)) return void 0;
  const chain = nestedChain(ctx.byId, group);
  const grown = grownGroups(chain, need, at, far);
  const outer = grown.at(-1);
  if (!outer) return void 0;
  const strip = { lo: Math.min(at, start), hi: Math.max(at, start) };
  const rows = spanOf(outer.group, "y");
  const nodeTaken = ctx.data.nodes.filter((n) => isPlaced(n) && !ctx.lanes.isLane(n.id) && !chain.includes(n)).filter((n) => sign * (borderOf(n, far) - border) > 0).some((n) => overlap(spanOf(n, "x"), strip) && overlap(spanOf(n, "y"), rows));
  if (nodeTaken || routeBlocksStrip(ctx, strip, rows, band, outer.group.id, grown))
    return void 0;
  return { at, by: Math.max(0, sign * (outer.to - at) + FAR_INSET), grown, far };
}
function openBeside(ctx, group, spans, room, w, band) {
  const last = Math.max(room.lo, ...spans.map((s) => s.hi));
  const first = Math.min(...spans.map((s) => s.lo));
  const blocked = room.lo + w > first;
  const farNeed = (blocked ? last : room.lo) + w - room.hi;
  const nearNeed = spans.length === 0 || blocked ? room.lo + w - Math.min(first, room.hi) : 0;
  const sides2 = [
    sideRoom(ctx, group, farNeed, true, band),
    sideRoom(ctx, group, nearNeed, false, band)
  ];
  const side = sides2.filter((s) => s !== void 0).reduce((a, b) => a && a.by <= b.by ? a : b, void 0);
  if (!side) return;
  if (side.by > 0) cut(ctx, "x", side.at, side.by);
  for (const { group: g, to } of side.grown) {
    const s = spanOf(g, "x");
    const [lo, hi, old, next] = side.far ? [s.lo, to, s.hi, to] : [to + side.by, s.hi, s.lo, to + side.by];
    g.x = (lo + hi) / 2;
    g.width = hi - lo;
    followBorder(ctx.data.edges, g, "x", old, next);
  }
  if (side.grown.length > 0) ctx.legs = void 0;
}
function placeTitle(ctx, g, { width, height }) {
  const at = (left, top) => {
    return { left, right: left + width, top, bottom: top + height };
  };
  const room = () => {
    const s = spanOf(g, "x");
    return { lo: s.lo + (g.paddingBox?.left ?? 0), hi: s.hi - FAR_INSET };
  };
  const look = (t) => {
    const found = blockers(ctx, g, t);
    return { ...found, x: firstFit(found.spans, room(), width) };
  };
  let title = at(room().lo, spanOf(g, "y").lo + (nestedTitleBand(g) - height) * ABOVE);
  let place = look(title);
  if (place.x === void 0 && place.along.length > 0) {
    title = at(title.left, title.top + openAbove(ctx, g, title, place.along));
    place = look(title);
  }
  if (place.x === void 0) {
    const band = { lo: title.top - ALONG, hi: title.bottom + ALONG };
    openBeside(ctx, g, place.spans, room(), width, band);
    place = look(title);
  }
  g.groupTitleRect = at(place.x ?? room().lo, title.top);
}
function placeNestedTitles(data) {
  const ctx = {
    data,
    byId: new Map(data.nodes.map((n) => [n.id, n])),
    lanes: buildLaneModel(data.nodes),
    boxes: data.nodes.filter((n) => !n.isGroup && isPlaced(n))
  };
  const groups = data.nodes.filter((g) => g.isGroup && g.parentId && (g.titleSize?.width ?? 0) > 0 && isPlaced(g)).map((g) => ({ g, depth: nestedChain(ctx.byId, g).length })).sort((a, b) => a.depth - b.depth);
  for (const { g } of groups) placeTitle(ctx, g, g.titleSize);
}

// core/src/layout/swimlane/terminalReattach.ts
var ON = 0.5;
var boxOf2 = (n) => {
  const [x, y, w, h] = [n.x ?? 0, n.y ?? 0, (n.width ?? 0) / 2, (n.height ?? 0) / 2];
  return { left: x - w, right: x + w, top: y - h, bottom: y + h };
};
var within2 = (v, lo, hi) => v >= lo - ON && v <= hi + ON;
function onBoundary(p, b) {
  const inX = within2(p.x, b.left, b.right);
  const inY = within2(p.y, b.top, b.bottom);
  const onX = Math.abs(p.x - b.left) <= ON || Math.abs(p.x - b.right) <= ON;
  const onY = Math.abs(p.y - b.top) <= ON || Math.abs(p.y - b.bottom) <= ON;
  return onX && inY || onY && inX;
}
var CORNER2 = 4;
var clamp = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
function reattach(route, b) {
  const p = route[0];
  const q = route.find((r) => r.x !== p.x || r.y !== p.y);
  const inX = within2(p.x, b.left, b.right);
  const inY = within2(p.y, b.top, b.bottom);
  if (inX && inY) return void 0;
  if (inX) {
    const above = p.y < b.top;
    const side2 = above ? b.top : b.bottom;
    const away = q !== void 0 && (above ? q.y <= p.y : q.y >= p.y);
    if (q && away && Math.abs(q.x - p.x) <= ON) return [{ x: p.x, y: side2 }, ...route.slice(1)];
    return [{ x: p.x, y: side2 }, ...route];
  }
  if (inY) {
    const before = p.x < b.left;
    const side2 = before ? b.left : b.right;
    const away = q !== void 0 && (before ? q.x <= p.x : q.x >= p.x);
    if (q && away && Math.abs(q.y - p.y) <= ON) return [{ x: side2, y: p.y }, ...route.slice(1)];
    return [{ x: side2, y: p.y }, ...route];
  }
  const x = clamp(p.x, b.left + CORNER2, b.right - CORNER2);
  const side = p.y < b.top ? b.top : b.bottom;
  return [{ x, y: side }, { x, y: p.y }, ...route];
}
function reattachTerminals(data) {
  const byId = new Map(data.nodes.map((n) => [n.id, n]));
  for (const e of data.edges) {
    const pts = e.points;
    const src = byId.get(e.start);
    const dst = byId.get(e.end);
    if (e.isLayoutOnly || !pts || pts.length < 2 || !src || !dst) continue;
    let route = pts;
    if (!onBoundary(route[0], boxOf2(src))) route = reattach(route, boxOf2(src)) ?? route;
    if (!onBoundary(route.at(-1), boxOf2(dst))) {
      const back = reattach([...route].reverse(), boxOf2(dst));
      if (back) route = back.reverse();
    }
    if (route !== pts) e.points = route;
  }
}

// core/src/layout/swimlane/layoutCore.ts
function runSwimlaneLayoutCore(data4Layout) {
  const g = toGraphView(data4Layout);
  const nodeGap = data4Layout.config.flowchart.nodeSpacing;
  const layerGap = data4Layout.config.flowchart.rankSpacing;
  const ignoreCrossLaneEdges = data4Layout.config.swimlane.ignoreCrossLaneEdges ?? true;
  const optimizeRanksByCrossings2 = data4Layout.config.swimlane.optimizeRanksByCrossings ?? true;
  const automaticLaneOrdering = data4Layout.config.swimlane.automaticLaneOrdering ?? false;
  const direction = data4Layout.direction;
  const columnsAcross = direction === "TB" || direction === "BT";
  const { ordered, coordinates, laneOrder } = sugiyamaLayout(g, {
    nodeGap,
    laneGap: (columnsAcross ? topLaneGap : sideLaneGap)(data4Layout.nodes, nodeGap),
    layerGap,
    ignoreCrossLaneEdges,
    optimizeRanksByCrossings: optimizeRanksByCrossings2,
    automaticLaneOrdering,
    direction,
    ...data4Layout.fixedRanks ? { fixedRanks: data4Layout.fixedRanks } : {}
  });
  writeBackToLayoutData(g, ordered, coordinates, { nodeGap, layerGap });
  const empty = new Set(
    data4Layout.nodes.filter((n) => n.isGroup && !isPlaced(n)).map((n) => n.id)
  );
  data4Layout.laneOrder = withEmptyLanesBesideDeclaredNeighbours(
    resolveTopLaneOrder(g, laneOrder),
    buildTopLaneOrder(g),
    empty
  );
  for (const edge of data4Layout.edges) {
    delete edge.points;
  }
  routeForDirection(data4Layout, direction);
  postProcessSwimlaneLayout(data4Layout, direction);
  reattachTerminals(data4Layout);
  fitLanesToRoutes(data4Layout);
  routeSelfLoops(data4Layout);
  fitLanesToRoutes(data4Layout);
  fitLanesToTitles(data4Layout);
  placeNestedTitles(data4Layout);
  return direction;
}

// core/src/layout/swimlane/swimlane.ts
function emptyNestedGroups(data) {
  const parents = new Set(data.nodes.map((n) => n.parentId));
  const empty = data.nodes.filter((n) => n.isGroup && n.parentId && !parents.has(n.id));
  for (const g of empty) {
    const pad = g.paddingBox ?? { top: 0, right: 0, bottom: 0, left: 0 };
    g.isGroup = false;
    g.width = pad.left + pad.right + (g.titleSize?.width ?? 0);
    g.height = Math.max(pad.top, g.titleSize?.height ?? 0) + pad.bottom;
  }
  return empty;
}
function runSwimlane(graph, tuning, fixedRanks) {
  const data = toLayoutData(graph, tuning);
  if (fixedRanks) data.fixedRanks = fixedRanks;
  const empty = emptyNestedGroups(data);
  prepareLayoutForSwimlanes(data);
  const withLabels = createEdgeLabelNodes(data);
  data.nodes = withLabels.nodes;
  data.edges = withLabels.edges;
  runSwimlaneLayoutCore(data);
  for (const g of empty) g.isGroup = true;
  return data;
}
function swimlaneLayout(graph, tuning, fixedRanks) {
  return toLayoutModel(graph, runSwimlane(graph, tuning, fixedRanks));
}

// core/src/layout/swimlane/index.ts
var swimlane = (graph, ctx) => swimlaneLayout(graph, ctx?.config?.swimlane);
var swimlaneInLayers = (graph, layers, ctx) => swimlaneLayout(graph, ctx?.config?.swimlane, layers);

export {
  swimlane,
  swimlaneInLayers
};
