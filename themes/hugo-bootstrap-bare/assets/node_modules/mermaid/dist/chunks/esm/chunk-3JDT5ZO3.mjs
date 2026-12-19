import {
  towardCentre
} from "./chunk-5AISEJT7.mjs";

// shared/src/layout/symbol-end.ts
function endOnOutline(p, at, polygons) {
  const local = { x: p.x - at.x, y: p.y - at.y };
  const s = towardCentre(local, polygons);
  return { ...p, x: p.x - s * local.x, y: p.y - s * local.y };
}
var rectPolygon = (width, height) => [
  [-width / 2, -height / 2, width / 2, -height / 2, width / 2, height / 2, -width / 2, height / 2]
];
function endsOnSymbols(model, ends, symbolOf) {
  let changed = false;
  const edges = /* @__PURE__ */ new Map();
  const outline = (id) => {
    const at = model.nodes.get(id);
    const polygons = at && symbolOf(id, at);
    return at && polygons ? { at, polygons } : void 0;
  };
  for (const [id, placed] of model.edges) {
    const e = ends.get(id);
    const [from, to] = [e && outline(e.source), e && outline(e.target)];
    if (!from && !to) {
      edges.set(id, placed);
      continue;
    }
    changed = true;
    const points = [...placed.points];
    if (from) points[0] = endOnOutline(points[0], from.at, from.polygons);
    if (to) points[points.length - 1] = endOnOutline(points.at(-1), to.at, to.polygons);
    edges.set(id, { ...placed, points });
  }
  return changed ? { ...model, edges } : model;
}

export {
  rectPolygon,
  endsOnSymbols
};
