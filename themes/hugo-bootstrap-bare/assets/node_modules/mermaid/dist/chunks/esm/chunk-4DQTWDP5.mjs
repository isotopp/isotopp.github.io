import {
  copyPlacement
} from "./chunk-BFAHZFWG.mjs";

// shared/src/layout/pin.ts
var PIN_IS_CORNER = true;
function pinFor(values, size, corner = PIN_IS_CORNER) {
  return corner ? { x: values.x + size.width / 2, y: values.y + size.height / 2 } : { x: values.x, y: values.y };
}
function layoutNode(n, span, pin, metadata) {
  const node = { id: n.id, width: n.w, height: n.h, shape: n.shape };
  if (n.parent !== void 0) node.parent = n.parent;
  if (pin !== void 0) node.pin = pinFor(pin, node);
  if (span !== void 0) node.span = span;
  copyPlacement(node, metadata);
  return node;
}
var integer = (v) => Number.isInteger(v) && Math.abs(v) <= 1e9;
function readPin(data) {
  const d = Object(data);
  if (d.x === void 0 && d.y === void 0) return {};
  if (integer(d.x) && integer(d.y)) return { values: { x: d.x, y: d.y } };
  return {
    problem: "x and y must both be integers from -1e9 to 1e9"
  };
}
function withConfigPins(graph, config, warn, idsOf = (key) => [key]) {
  const pins = config.tala?.pins;
  if (pins === void 0 || graph.grid !== void 0) return graph;
  if (typeof pins !== "object" || pins === null || Array.isArray(pins)) {
    warn({ code: "PIN_INVALID", message: "tala.pins must be a map of { x, y }." });
    return graph;
  }
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const pinned = /* @__PURE__ */ new Map();
  for (const [id, entry] of Object.entries(pins)) {
    const node = idsOf(id).map((i) => byId.get(i)).find(Boolean);
    const { values } = readPin(entry);
    if (node === void 0) {
      warn({ code: "PIN_UNKNOWN_NODE", message: `tala.pins names "${id}", which is not a node.` });
    } else if (values === void 0) {
      warn({ code: "PIN_INVALID", message: `tala.pins "${id}" needs integer x and y.` });
    } else if (node.pin === void 0) pinned.set(node, pinFor(values, node));
  }
  return pinned.size === 0 ? graph : {
    ...graph,
    nodes: graph.nodes.map((n) => pinned.has(n) ? { ...n, pin: pinned.get(n) } : n)
  };
}

export {
  layoutNode,
  readPin,
  withConfigPins
};
