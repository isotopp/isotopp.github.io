// shared/src/layout/placement-key.ts
function withPlacementKeys(graph, config, keyOf) {
  if (config.layout !== "grid") return graph;
  const keyed = (item) => {
    const key = keyOf(item.id);
    return key === void 0 || key === item.id ? item : { ...item, placement: { ...item.placement, key } };
  };
  return { ...graph, nodes: graph.nodes.map(keyed), groups: graph.groups.map(keyed) };
}

export {
  withPlacementKeys
};
