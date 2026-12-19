import {
  checkStyle,
  labelSource,
  readLabel,
  styleCache
} from "./chunk-VWTZUDWZ.mjs";

// diagram-block/src/styles.ts
function blockStyles(model, warn) {
  const emptyStyle = checkStyle([]);
  const hasClassDefs = model.classDefs.length > 0;
  let cached;
  return (block) => {
    if (block.styles.length === 0 && (!hasClassDefs || block.classes.length === 0)) {
      return void 0;
    }
    if (!cached) {
      const defs = /* @__PURE__ */ new Map();
      for (const c of model.classDefs) defs.set(c.id, c.styles);
      cached = styleCache(defs, warn);
    }
    const style = cached(block.classes, block.styles);
    return style === emptyStyle ? void 0 : style;
  };
}

// diagram-block/src/labels.ts
var ignore = () => void 0;
var MD_OPT = Object.freeze({ markdown: true });
var PLAIN_OPT = Object.freeze({ markdown: false });
var hasWarn = (ctx) => ctx.warn !== void 0;
function blockLabelSource(item, ctx) {
  const options = item.markdown === true ? MD_OPT : PLAIN_OPT;
  if (!ctx) return labelSource(item.label, options);
  if (hasWarn(ctx)) return readLabel(item.label, options, ctx);
  const { config, inline } = ctx;
  return readLabel(
    item.label,
    options,
    inline ? { config, warn: ignore, inline } : { config, warn: ignore }
  );
}
function blockLabels(model) {
  const out = [];
  const stack = [...model.blocks].reverse();
  while (stack.length > 0) {
    const b = stack.pop();
    if (b.type !== "space" && b.label !== "") out.push(b.label);
    for (let i = b.children.length - 1; i >= 0; i--) stack.push(b.children[i]);
  }
  for (const e of model.edges) if (e.label !== "") out.push(e.label);
  return out;
}

// diagram-block/src/layout/grid.ts
function gridPosition(columns, position) {
  if (columns <= 0) return { px: position, py: 0 };
  if (columns === 1) return { px: 0, py: position };
  return { px: position % columns, py: Math.floor(position / columns) };
}
function gridAdvance(columns, position, span) {
  return position + (columns > 0 ? Math.min(span, columns - position % columns) : span);
}
function maxChildSize(node) {
  let mW = 0;
  let mH = 0;
  for (const child of node.children) {
    if (child.space) continue;
    const perColumn = child.w / child.span;
    if (perColumn > mW) mW = perColumn;
    if (child.h > mH) mH = child.h;
  }
  return { mW, mH };
}
function setCells(node, mW, mH, padding) {
  for (const child of node.children) {
    child.w = mW * child.span + padding * (child.span - 1);
    child.h = mH;
  }
}
var ZERO_SIBLING = Object.freeze({ mW: 0, mH: 0 });
function stretchWidth(kids, target, count, padding) {
  const cw = (target - count * padding - padding) / count;
  for (const child of kids) child.w = cw;
}
function stretchHeight(kids, target, rows, band, padding) {
  const ch = Math.max(0, (target - band - rows * padding - padding) / rows);
  for (const child of kids) child.h = ch;
}
function finish(node, max, sibling, padding) {
  const { mW, mH } = max;
  const { mW: sw, mH: sh } = sibling;
  const columns = node.columns ?? -1;
  const kids = node.children;
  let numItems = 0;
  for (const child of kids) numItems += child.span;
  const xSize = columns > 0 && columns < numItems ? columns : kids.length;
  const ySize = Math.ceil(numItems / xSize);
  let width = xSize * (mW + padding) + padding;
  let height = ySize * (mH + padding) + padding + node.band;
  if (width < sw) {
    width = sw;
    stretchWidth(kids, sw, xSize, padding);
  }
  if (height < sh) {
    height = sh;
    stretchHeight(kids, sh, ySize, node.band, padding);
  }
  const minW = node.w || 0;
  if (width < minW) {
    width = minW;
    const num = columns > 0 ? Math.min(kids.length, columns) : kids.length;
    stretchWidth(kids, width, num, padding);
  }
  node.w = width;
  node.h = height;
}
function sizeGrid(root, padding, maxSizings) {
  let sizings;
  const stack = [];
  const call = (node, sibling) => {
    const hasKids = node.children.length > 0;
    if (hasKids) {
      if (node !== root) {
        sizings ??= /* @__PURE__ */ new Map();
        const done = sizings.get(node) ?? 0;
        if (done >= maxSizings) return;
        sizings.set(node, done + 1);
      } else if (maxSizings <= 0) {
        return;
      }
    }
    if (!node.w) {
      node.w = sibling.mW;
      node.h = sibling.mH;
    }
    if (hasKids) {
      stack.push({ node, sibling, next: 0, second: false, max: ZERO_SIBLING });
    }
  };
  root.w = 0;
  call(root, ZERO_SIBLING);
  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    const kids = top.node.children;
    if (top.next < kids.length) {
      call(kids[top.next++], top.second ? top.max : ZERO_SIBLING);
    } else if (!top.second) {
      top.max = maxChildSize(top.node);
      setCells(top.node, top.max.mW, top.max.mH, padding);
      top.second = true;
      top.next = 0;
    } else {
      stack.pop();
      finish(top.node, top.max, top.sibling, padding);
    }
  }
}
function gridRow(columns, pos) {
  if (columns <= 0) return 0;
  return columns === 1 ? pos : Math.floor(pos / columns);
}
function computeRowLayout(kids, columns, padding) {
  const rowHeights = [];
  let pos = 0;
  for (const child of kids) {
    const py = gridRow(columns, pos);
    if (child.h > (rowHeights[py] ?? 0)) rowHeights[py] = child.h;
    pos = gridAdvance(columns, pos, child.span);
  }
  const rowOffsets = [];
  let offset = 0;
  for (let row = 0; row < rowHeights.length; row++) {
    if (rowHeights[row] === void 0) continue;
    rowOffsets[row] = offset;
    offset += rowHeights[row] + padding;
  }
  return { rowHeights, rowOffsets };
}
function placeContainer(node, padding) {
  const kids = node.children;
  const columns = node.columns ?? -1;
  const { rowHeights, rowOffsets } = computeRowLayout(kids, columns, padding);
  const leftX = node.x ? node.x + (-node.w / 2 || 0) : -padding;
  const topY = node.y - node.h / 2 + node.band;
  let startX = leftX;
  let rowPos = 0;
  let pos = 0;
  for (const child of kids) {
    const py = gridRow(columns, pos);
    if (py !== rowPos) {
      rowPos = py;
      startX = leftX;
    }
    child.x = startX + padding + child.w / 2;
    startX = child.x + child.w / 2;
    const rowHeight = rowHeights[py] ?? child.h;
    child.y = topY + (rowOffsets[py] ?? 0) + rowHeight / 2 + padding;
    pos = gridAdvance(columns, pos, child.span);
  }
}
function placeGrid(root, padding) {
  root.x = 0;
  root.y = 0;
  if (root.children.length === 0) return;
  const stack = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    placeContainer(node, padding);
    const kids = node.children;
    for (let i = kids.length - 1; i >= 0; i--) {
      const child = kids[i];
      if (child.children.length > 0) stack.push(child);
    }
  }
}

// diagram-block/src/model.ts
var isComposite = (block) => block.type === "composite";

// diagram-block/src/shapes/block-arrow.ts
var DIRECTION_ORDER = ["right", "left", "up", "down"];
var POINT_KEY = "point";
var arrowSides = (directions) => {
  const uniqueDirections = /* @__PURE__ */ new Set();
  for (const direction of directions) {
    switch (direction) {
      case "x":
        uniqueDirections.add("right");
        uniqueDirections.add("left");
        break;
      case "y":
        uniqueDirections.add("up");
        uniqueDirections.add("down");
        break;
      case "right":
      case "left":
      case "up":
      case "down":
        uniqueDirections.add(direction);
        break;
      // v12 added any other text too, which then matched no factory (the point fallback).
      default:
        break;
    }
  }
  return uniqueDirections;
};
var getDirectionKey = (directions) => DIRECTION_ORDER.filter((direction) => directions.has(direction)).join("|") || POINT_KEY;
var arrowPointFactories = /* @__PURE__ */ new Map([
  [
    "right|left|up|down",
    ({ height, midpoint, padding, width }) => [
      { x: 0, y: 0 },
      { x: midpoint, y: 0 },
      { x: width / 2, y: 2 * padding },
      { x: width - midpoint, y: 0 },
      { x: width, y: 0 },
      { x: width, y: -height / 3 },
      { x: width + 2 * padding, y: -height / 2 },
      { x: width, y: -2 * height / 3 },
      { x: width, y: -height },
      { x: width - midpoint, y: -height },
      { x: width / 2, y: -height - 2 * padding },
      { x: midpoint, y: -height },
      { x: 0, y: -height },
      { x: 0, y: -2 * height / 3 },
      { x: -2 * padding, y: -height / 2 },
      { x: 0, y: -height / 3 }
    ]
  ],
  [
    "right|left|up",
    ({ height, midpoint, width }) => [
      { x: midpoint, y: 0 },
      { x: width - midpoint, y: 0 },
      { x: width, y: -height / 2 },
      { x: width - midpoint, y: -height },
      { x: midpoint, y: -height },
      { x: 0, y: -height / 2 }
    ]
  ],
  [
    "right|left|down",
    ({ height, midpoint, width }) => [
      { x: 0, y: 0 },
      { x: midpoint, y: -height },
      { x: width - midpoint, y: -height },
      { x: width, y: 0 }
    ]
  ],
  [
    "right|up|down",
    ({ height, midpoint, width }) => [
      { x: 0, y: 0 },
      { x: width, y: -midpoint },
      { x: width, y: -height + midpoint },
      { x: 0, y: -height }
    ]
  ],
  [
    "left|up|down",
    ({ height, midpoint, width }) => [
      { x: width, y: 0 },
      { x: 0, y: -midpoint },
      { x: 0, y: -height + midpoint },
      { x: width, y: -height }
    ]
  ],
  [
    "right|left",
    ({ height, midpoint, padding, width }) => [
      { x: midpoint, y: 0 },
      { x: midpoint, y: -padding },
      { x: width - midpoint, y: -padding },
      { x: width - midpoint, y: 0 },
      { x: width, y: -height / 2 },
      { x: width - midpoint, y: -height },
      { x: width - midpoint, y: -height + padding },
      { x: midpoint, y: -height + padding },
      { x: midpoint, y: -height },
      { x: 0, y: -height / 2 }
    ]
  ],
  [
    "up|down",
    ({ height, midpoint, padding, width }) => [
      { x: width / 2, y: 0 },
      { x: 0, y: -padding },
      { x: midpoint, y: -padding },
      { x: midpoint, y: -height + padding },
      { x: 0, y: -height + padding },
      { x: width / 2, y: -height },
      { x: width, y: -height + padding },
      { x: width - midpoint, y: -height + padding },
      { x: width - midpoint, y: -padding },
      { x: width, y: -padding }
    ]
  ],
  [
    "right|up",
    ({ height, midpoint, width }) => [
      { x: 0, y: 0 },
      { x: width, y: -midpoint },
      { x: 0, y: -height }
    ]
  ],
  [
    "right|down",
    ({ height, width }) => [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: 0, y: -height }
    ]
  ],
  [
    "left|up",
    ({ height, midpoint, width }) => [
      { x: width, y: 0 },
      { x: 0, y: -midpoint },
      { x: width, y: -height }
    ]
  ],
  [
    "left|down",
    ({ height, width }) => [
      { x: width, y: 0 },
      { x: 0, y: 0 },
      { x: width, y: -height }
    ]
  ],
  [
    "right",
    ({ height, midpoint, padding, width }) => [
      { x: midpoint, y: -padding },
      { x: midpoint, y: -padding },
      { x: width - midpoint, y: -padding },
      { x: width - midpoint, y: 0 },
      { x: width, y: -height / 2 },
      { x: width - midpoint, y: -height },
      { x: width - midpoint, y: -height + padding },
      { x: midpoint, y: -height + padding },
      { x: midpoint, y: -height + padding }
    ]
  ],
  [
    "left",
    ({ height, midpoint, padding, width }) => [
      { x: midpoint, y: 0 },
      { x: midpoint, y: -padding },
      { x: width - midpoint, y: -padding },
      { x: width - midpoint, y: -height + padding },
      { x: midpoint, y: -height + padding },
      { x: midpoint, y: -height },
      { x: 0, y: -height / 2 }
    ]
  ],
  [
    "up",
    ({ height, midpoint, padding, width }) => [
      { x: midpoint, y: -padding },
      { x: midpoint, y: -height + padding },
      { x: 0, y: -height + padding },
      { x: width / 2, y: -height },
      { x: width, y: -height + padding },
      { x: width - midpoint, y: -height + padding },
      { x: width - midpoint, y: -padding }
    ]
  ],
  [
    "down",
    ({ height, midpoint, padding, width }) => [
      { x: width / 2, y: 0 },
      { x: 0, y: -padding },
      { x: midpoint, y: -padding },
      { x: midpoint, y: -height + padding },
      { x: width - midpoint, y: -height + padding },
      { x: width - midpoint, y: -padding },
      { x: width, y: -padding }
    ]
  ],
  [POINT_KEY, () => [{ x: 0, y: 0 }]]
]);
function arrowMetrics(bbox, nodePadding, totalWidth) {
  const padding = nodePadding / 2;
  const height = bbox.height + 4 * padding;
  const midpoint = height / 2;
  return {
    height,
    midpoint,
    padding,
    width: totalWidth ?? bbox.width + 2 * midpoint + 2 * padding
  };
}
var getArrowPoints = (duplicatedDirections, bbox, node, totalWidth) => {
  const key = getDirectionKey(arrowSides(duplicatedDirections));
  const pointFactory = arrowPointFactories.get(key) ?? arrowPointFactories.get(POINT_KEY);
  return pointFactory(arrowMetrics(bbox, node.padding ?? 0, totalWidth));
};
var ZERO_REACH = Object.freeze({ x: 0, y: 0 });
function isFourWay(directions) {
  let right = false;
  let left = false;
  let up = false;
  let down = false;
  for (const direction of directions) {
    switch (direction) {
      case "x":
        right = true;
        left = true;
        break;
      case "y":
        up = true;
        down = true;
        break;
      case "right":
        right = true;
        break;
      case "left":
        left = true;
        break;
      case "up":
        up = true;
        break;
      case "down":
        down = true;
        break;
      default:
        break;
    }
  }
  return right && left && up && down;
}
function blockArrowReach(directions, _label, padding) {
  if (!isFourWay(directions) || !(padding > 0)) return ZERO_REACH;
  return { x: padding, y: padding };
}
function blockArrowSize(label, padding, directions) {
  const { width, height } = arrowMetrics(label, padding);
  const reach = blockArrowReach(directions, label, padding);
  return { w: width + 2 * reach.x, h: height + 2 * reach.y };
}
function blockArrowPolygon({ directions, label, padding, width }) {
  const { height } = arrowMetrics(label, padding, width);
  return getArrowPoints(directions, label, { padding }, width).map((p) => ({
    x: p.x - width / 2,
    y: p.y + height / 2
  }));
}

export {
  blockStyles,
  blockLabelSource,
  blockLabels,
  gridPosition,
  gridAdvance,
  sizeGrid,
  placeGrid,
  isComposite,
  arrowSides,
  blockArrowReach,
  blockArrowSize,
  blockArrowPolygon
};
