import {
  fromPx
} from "./chunk-MY6BSTRB.mjs";

// shared/src/layout/bounds.ts
var RectUnion = class {
  x0 = Infinity;
  y0 = Infinity;
  x1 = -Infinity;
  y1 = -Infinity;
  add(r) {
    this.x0 = Math.min(this.x0, r.x);
    this.y0 = Math.min(this.y0, r.y);
    this.x1 = Math.max(this.x1, r.x + r.width);
    this.y1 = Math.max(this.y1, r.y + r.height);
  }
  rect() {
    return { x: this.x0, y: this.y0, width: this.x1 - this.x0, height: this.y1 - this.y0 };
  }
};
function unionRects(rects) {
  if (rects.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  const box = new RectUnion();
  for (const r of rects) box.add(r);
  return box.rect();
}

// shared/src/layout/graph.ts
var sideways = (d) => d === "LR" || d === "RL";
function graphSpacing(units, direction, px, minRank = 0) {
  const b = units.builder;
  const of = (key, axis) => {
    const v = px(`${key}Spacing`);
    return v === void 0 ? b.spacing[key] : fromPx(units, v, axis, b.minSpacing[key]);
  };
  const on = (rank, node) => {
    const n = of("node", node);
    const r = of("rank", rank);
    return { node: n, rank: minRank > 0 ? Math.max(r, minRank) : r, edge: b.spacing.edge };
  };
  const along = sideways(direction) ? "x" : "y";
  const spacing = on(along, along === "x" ? "y" : "x");
  const down = on("y", "x");
  return down.node !== spacing.node || down.rank !== spacing.rank ? { spacing, turnedSpacing: down } : { spacing };
}
function groupPadding(b, titled, titleRoom = 0) {
  return {
    top: titled ? b.titlePad + titleRoom : b.groupPad,
    right: b.groupPad,
    bottom: b.groupPad,
    left: b.groupPad
  };
}
function labelledEdge(b, id, source, target, label, minLen = 1) {
  const edge = { id, source, target, minLen };
  if (label && label.width > 0)
    edge.label = { width: label.width + b.labelPatch.x, height: label.height + b.labelPatch.y };
  return edge;
}

export {
  RectUnion,
  unionRects,
  sideways,
  graphSpacing,
  groupPadding,
  labelledEdge
};
