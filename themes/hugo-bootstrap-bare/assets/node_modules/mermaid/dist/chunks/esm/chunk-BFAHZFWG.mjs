// shared/src/layout/placement.ts
var PLACEMENT_KEYS = ["row", "column", "horizontalAlign", "verticalAlign"];
function copyPlacement(item, data) {
  if (!data) return;
  for (const key of PLACEMENT_KEYS) if (key in data) (item.placement ??= {})[key] = data[key];
}

export {
  copyPlacement
};
