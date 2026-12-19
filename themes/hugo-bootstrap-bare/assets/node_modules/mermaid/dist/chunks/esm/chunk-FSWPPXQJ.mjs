// core/src/layout/check.ts
function finite(v, what) {
  if (!Number.isFinite(v) || v < 0)
    throw new RangeError(`layout: ${what} must be a finite number >= 0, got ${v}`);
}
function checkNodeSpan(n) {
  if (n.span !== void 0) finite(n.span, `span of node '${n.id}'`);
  if (n.anchorY !== void 0) finite(n.anchorY, `anchorY of node '${n.id}'`);
}
function checkGroupTitle(g) {
  if (!g.title) return;
  finite(g.title.width, `title width of group '${g.id}'`);
  finite(g.title.height, `title height of group '${g.id}'`);
}
function checkLabelSizes(e) {
  for (const s of [e.label, e.startLabel, e.endLabel]) {
    if (!s) continue;
    finite(s.width, `label width of edge '${e.id}'`);
    finite(s.height, `label height of edge '${e.id}'`);
  }
}
function checkNodes(graph, claim, each) {
  for (const n of graph.nodes) {
    claim(n.id, "node");
    finite(n.width, `width of node '${n.id}'`);
    finite(n.height, `height of node '${n.id}'`);
    each?.(n);
  }
}
function checkGroups(graph, claim, each) {
  for (const g of graph.groups) {
    claim(g.id, "group");
    for (const v of [g.padding.top, g.padding.right, g.padding.bottom, g.padding.left])
      finite(v, `padding of group '${g.id}'`);
    each?.(g);
  }
}
function checkEdges(graph, ids, each) {
  const seen = /* @__PURE__ */ new Set();
  for (const e of graph.edges) {
    if (seen.has(e.id)) throw new Error(`layout: duplicate edge id '${e.id}'`);
    seen.add(e.id);
    if (!ids.has(e.source))
      throw new Error(`layout: edge '${e.id}' has unknown source '${e.source}'`);
    if (!ids.has(e.target))
      throw new Error(`layout: edge '${e.id}' has unknown target '${e.target}'`);
    each?.(e);
  }
}
function checkSpacing(graph, routed) {
  finite(graph.spacing.node, "spacing.node");
  finite(graph.spacing.rank, "spacing.rank");
  if (routed) finite(graph.spacing.edge, "spacing.edge");
  finite(graph.diagramPadding ?? 0, "diagramPadding");
  if (routed && graph.headRoom !== void 0) finite(graph.headRoom, "headRoom");
}
function checkGraph(graph, extra = {}) {
  const ids = /* @__PURE__ */ new Set();
  const claim = (id, what) => {
    if (ids.has(id)) throw new Error(`layout: duplicate ${what} id '${id}'`);
    ids.add(id);
  };
  checkNodes(graph, claim, extra.node);
  checkGroups(graph, claim, extra.group);
  checkEdges(graph, ids, extra.edge);
  checkSpacing(graph, extra.routed ?? false);
}

export {
  finite,
  checkNodeSpan,
  checkGroupTitle,
  checkLabelSizes,
  checkGraph
};
