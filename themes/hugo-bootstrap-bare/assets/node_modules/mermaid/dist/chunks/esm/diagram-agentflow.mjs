import {
  nodePaint,
  plainLine
} from "./chunk-MKWH6XIO.mjs";
import {
  arrowheads,
  marker,
  markerTrim
} from "./chunk-XJRIPFE5.mjs";
import {
  AGENTFLOW_METRICS,
  agentflowConfigDefaults,
  cornerRadius,
  detectAgentflow,
  layoutAgentflow,
  parseAgentflow,
  sharedShape
} from "./chunk-LUQ2ZI2K.mjs";
import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import "./chunk-OHM2SQQE.mjs";
import "./chunk-CH77GAVX.mjs";
import "./chunk-IG4MSXUD.mjs";
import {
  RULE,
  WAVE,
  lines,
  wave
} from "./chunk-5AISEJT7.mjs";
import {
  drawEdgeRoute
} from "./chunk-AFUJHNO5.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel
} from "./chunk-ZC4EEVUX.mjs";
import {
  ANIMATED_DASH,
  animateEdge,
  checkLinkTarget,
  checkUrl,
  cls,
  openSvgRoot,
  paletteSlots,
  placeTitle,
  textElement,
  titledViewBox
} from "./chunk-VWTZUDWZ.mjs";
import {
  pxProfile,
  resolveLimits,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-agentflow/src/labels.ts
function agentflowLabels(model) {
  return [
    ...model.vertices.map((v) => v.text),
    ...model.edges.map((e) => e.text),
    ...model.flows.map((f) => f.title)
  ];
}

// diagram-agentflow/src/render/shapes.ts
var CARD_PAINT = {
  dash: "3, 3",
  lineWidth: 0.75,
  dotOpacity: 0.5
};
var shared = (shape) => (w, W, H, outline, line, g) => sharedShape(shape).draw(w, W, H, outline, line, g.pads);
function box(w, W, H, a, rx) {
  w.outline("node", "rect", {
    x: -W / 2,
    y: -H / 2,
    width: W,
    height: H,
    rx: rx > 0 ? rx : void 0,
    ...a
  });
}
var DRAW = {
  rounded: (w, W, H, outline, _line, g) => box(w, W, H, outline, cornerRadius("rounded", W, H, g)),
  "fr-rect": shared("fr-rect"),
  "lean-r": shared("lean-r"),
  diam: shared("diam"),
  // The shared wave is the outline's two quadratic halves: control points `control` off the base.
  "lin-doc": (w, W, H, outline, line) => {
    const x = W / 2;
    const base = H / 2 - WAVE.depth;
    const k = WAVE.control;
    wave(w, W, H, outline);
    const rx = -x + RULE;
    const t = x > 0 ? Math.max(0, x - RULE) / x : 0;
    lines(w, [rx, -H / 2, rx, base + 2 * k * t * (1 - t)], line);
  },
  hex: shared("hex"),
  // v12 collapsedGroup's `flow` style: a rounded card (its trimmings: `drawCardTrim`).
  collapsedGroup: (w, W, H, outline, _line, g) => w.outline("node", "rect", {
    class: "flow-collapsed",
    x: -W / 2,
    y: -H / 2,
    width: W,
    height: H,
    rx: cornerRadius("collapsedGroup", W, H, g),
    ...outline
  })
};
function drawCardTrim(w, W, H, separator, dots) {
  const m = AGENTFLOW_METRICS.card;
  const sy = H / 2 - m.pad - m.row;
  w.outline("divider", "line", {
    class: "collapsed-separator",
    x1: -W / 2 + m.inset,
    y1: sy,
    x2: W / 2 - m.inset,
    y2: sy,
    "stroke-width": CARD_PAINT.lineWidth,
    "stroke-dasharray": CARD_PAINT.dash,
    ...separator
  });
  for (let i = -1; i <= 1; i++)
    w.outline("mark", "circle", {
      class: "collapsed-indicator",
      cx: i * m.dotGap,
      cy: sy + m.row / 2,
      r: m.dot,
      opacity: CARD_PAINT.dotOpacity,
      ...dots
    });
}
var shapeDrawer = (shape) => DRAW[shape];
var usesPlain = (shape) => sharedShape(shape).plain === true;

// diagram-agentflow/src/render/paint.ts
function paints(theme2, prepared, titled) {
  const heads = arrowheads(theme2);
  const node = nodePaint(theme2, () => prepared.nodes.some((v) => usesPlain(v.shape)));
  const frame = prepared.groups.length > 0 ? { stroke: theme2.outline("nodeBorder"), text: theme2.color("titleColor") } : void 0;
  const card = prepared.nodes.some((v) => v.shape === "collapsedGroup") ? { separator: theme2.color("flowContainerStroke"), dots: theme2.color("nodeBorder") } : void 0;
  const border = theme2.palette("borderColorArray");
  const palette = border.length > 0 ? { size: border.length, slotOf: paletteSlots(theme2) } : void 0;
  const edgeLabel2 = prepared.edges.some((e) => e.label.width > 0) ? {
    fill: theme2.color("agentflowEdgeLabelBackground"),
    text: theme2.color("agentflowEdgeLabelColor")
  } : void 0;
  const title = titled ? theme2.color("textColor") : void 0;
  return { heads, node, frame, card, palette, edgeLabel: edgeLabel2, title };
}

// diagram-agentflow/src/render/slots.ts
var KIND_SLOT = {
  tool: 0,
  task: 1,
  decision: 2,
  input: 3,
  refdoc: 4,
  connector: 5,
  action: 6
};
var KIND_COUNT = 7;
var kindTint = (p, kind) => p.slotOf(KIND_SLOT[kind]);
var flowTint = (p, n) => p.slotOf((KIND_COUNT + n % Math.max(1, p.size - KIND_COUNT)) % p.size);
function flowOrder(model) {
  const children = /* @__PURE__ */ new Map();
  for (const f of model.flows) {
    if (f.parent === void 0) continue;
    let list = children.get(f.parent);
    if (!list) children.set(f.parent, list = []);
    list.push(f.id);
  }
  const order = /* @__PURE__ */ new Map();
  for (const f of model.flows) {
    if (f.parent !== void 0) continue;
    const stack = [f.id];
    while (stack.length > 0) {
      const id = stack.pop();
      if (order.has(id)) continue;
      order.set(id, order.size);
      const kids = children.get(id);
      if (kids) for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
    }
  }
  for (const f of model.flows) if (!order.has(f.id)) order.set(f.id, order.size);
  return order;
}

// diagram-agentflow/src/render/render.ts
var FRAME_WIDTH = 0.75;
var TITLE_SIZE = 18;
var DOTTED = "2";
function renderAgentflow(model, layout, ctx, w) {
  const prepared = layout.agentflow;
  const title = titleOf(model, layout, ctx);
  const scene = {
    w,
    layout,
    prepared,
    ctx,
    paint: paints(ctx.theme, prepared, title !== void 0),
    order: flowOrder(model)
  };
  openRoot(scene, model, title);
  const { frame, edgeLabel: labelPaint, title: ink } = scene.paint;
  if (frame) drawFrames(scene, frame);
  w.open("g", {
    class: "edgePaths",
    fill: "none",
    stroke: scene.paint.node.line,
    "stroke-width": scene.paint.node.strokeWidth,
    "stroke-linecap": "round"
  });
  for (const e of prepared.edges) drawEdge(scene, e);
  w.close();
  w.open("g", { class: "edgeLabels" });
  if (labelPaint) for (const e of prepared.edges) drawEdgeLabel(scene, e, labelPaint);
  w.close();
  const tips = new Map(model.tooltips);
  w.open("g", { class: "nodes", fill: scene.paint.node.text });
  for (const view of prepared.nodes) drawNode(scene, view, tips.get(view.id));
  w.close();
  if (title && ink) drawTitle(w, title, ink);
  w.close();
}
function titleOf(model, layout, ctx) {
  return placeTitle(model.title, layout.width, layout.agentflow.titleTopMargin, ctx, TITLE_SIZE);
}
function openRoot({ w, layout, ctx, paint }, model, title) {
  openSvgRoot(w, ctx, {
    name: "agentflow",
    viewBox: titledViewBox(layout, title, layout.agentflow.graph.diagramPadding ?? 0),
    maxWidth: ctx.config.agentflow?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": paint.node.font,
      "font-size": paint.node.fontSize
    }
  });
}
function flowSlot({ paint, order }, id) {
  const n = order.get(id);
  return paint.palette && n !== void 0 ? flowTint(paint.palette, n) : void 0;
}
function drawFrames(scene, frame) {
  const { w, layout, prepared, ctx, paint } = scene;
  const titlePad = (ctx.units ?? pxProfile).builder.titlePad;
  w.open("g", { class: "clusters" });
  for (const g of prepared.groups) {
    const box2 = layout.groups.get(g.id);
    if (!box2) continue;
    const slot = flowSlot(scene, g.id);
    const top = box2.y - box2.height / 2;
    w.open("g", {
      class: "cluster flow-cluster" + cls(g.classes),
      "data-id": g.id,
      "data-ast": g.ast,
      "data-color-id": slot?.id
    });
    w.outline("group", "rect", {
      x: box2.x - box2.width / 2,
      y: top,
      width: box2.width,
      height: box2.height,
      rx: AGENTFLOW_METRICS.flowRadius,
      fill: slot?.fill ?? "none",
      stroke: slot?.stroke ?? frame.stroke,
      "stroke-width": FRAME_WIDTH,
      filter: paint.node.shadow,
      ...g.style.shape
    });
    drawFrameTitle(scene, g, frame, box2.title.x, top + prepared.titleMargin.top + titlePad / 2);
    w.close();
  }
  w.close();
}
function drawFrameTitle({ w, ctx }, g, frame, x, top) {
  const fill = g.style.shape.fill;
  w.label(g.label, x, top + g.label.height / 2, {
    class: "cluster-label",
    fill: fill && ctx.theme.ink(fill) || frame.text,
    ...g.style.text
  });
}
function edgeClass(e, animated) {
  const edge = e.edge;
  const pattern = edge.stroke === "dotted" ? "dotted" : "solid";
  const animation = animated ? ` edge-animation-${edge.animation ?? "fast"}` : "";
  return `flowchart-link edge-thickness-normal edge-pattern-${pattern}${animation}${cls(edge.classes)}`;
}
function edgeLine(e, d, animated) {
  const dotted = e.edge.stroke === "dotted";
  return {
    class: edgeClass(e, animated),
    "data-id": e.edge.id,
    "data-ast": e.edge.ast,
    d,
    "stroke-dasharray": dotted ? DOTTED : void 0,
    // v12 drew dotted edges with butt caps; animated edges keep round ones.
    "stroke-linecap": dotted && !animated ? "butt" : void 0,
    ...e.style.shape,
    // The moving dashes replace the edge's own pattern and any `linkStyle` one, as in v12. The
    // offset is inherited from the group, so the line sets none.
    ...animated && { "stroke-dasharray": ANIMATED_DASH, "stroke-dashoffset": void 0 },
    fill: "none"
  };
}
function drawEdge({ w, layout, paint }, e) {
  const route = layout.edges.get(e.id);
  if (!route || route.points.length < 2) return;
  const edge = e.edge;
  const path = drawEdgeRoute(
    w,
    route,
    e,
    markerTrim(e.start, paint.heads),
    markerTrim(e.end, paint.heads)
  );
  const animated = edge.animate === true || edge.animation !== void 0;
  if (animated) {
    w.open("g");
    animateEdge(w, edge);
  }
  w.outline("edge", "path", edgeLine(e, path.d, animated));
  const headPaint = {
    fill: e.style.shape.stroke ?? paint.node.arrow,
    opacity: e.style.shape.opacity,
    "fill-opacity": e.style.shape["stroke-opacity"]
  };
  const start = { x: path.sx, y: path.sy, dx: path.sdx, dy: path.sdy };
  marker(w, e.start, start, headPaint, paint.heads, true);
  const end = { x: path.ex, y: path.ey, dx: path.edx, dy: path.edy };
  marker(w, e.end, end, headPaint, paint.heads, true);
  if (animated) w.close();
}
function drawEdgeLabel({ w, layout, ctx, paint: { node } }, e, paint) {
  const at = layout.edges.get(e.id)?.label;
  if (!at || e.label.width === 0) return;
  edgeLabel(w, e.label, at, e.edge.id, {
    fill: paint.fill,
    stroke: e.style.shape.stroke ?? node.line,
    text: { fill: paint.text, ...e.style.text },
    patch: (ctx.units ?? pxProfile).builder.labelPatch
  });
}
function nodeTint(scene, view) {
  if (view.shape === "collapsedGroup") return flowSlot(scene, view.id);
  const palette = scene.paint.palette;
  return palette && view.vertex ? kindTint(palette, view.vertex.kind) : void 0;
}
function linkOf(ctx, view) {
  const url = view.vertex?.link;
  if (url === void 0) return void 0;
  return checkUrl(url, {
    securityLevel: ctx.securityLevel,
    linkSchemes: ctx.linkSchemes,
    warn: (warning) => ctx.warn(warning)
  });
}
function outlinePaint({ paint }, view, slot) {
  return {
    fill: slot?.fill ?? paint.node.fill,
    stroke: slot?.stroke ?? paint.node.stroke,
    "stroke-width": paint.node.strokeWidth,
    filter: paint.node.shadow,
    ...view.style.shape
  };
}
function linePaint({ paint }, view, outline) {
  const line = { stroke: outline.stroke, "stroke-width": outline["stroke-width"] };
  return plainLine(paint.node, line, usesPlain(view.shape));
}
function drawNode(scene, view, tip) {
  const { w, layout, prepared, ctx, paint } = scene;
  const box2 = layout.nodes.get(view.id);
  if (!box2) return;
  const v = view.vertex;
  const isCard = view.shape === "collapsedGroup";
  const slot = nodeTint(scene, view);
  w.open("g", {
    class: (isCard ? "node" : `node default af-kind-${v?.kind ?? "task"}`) + cls(view.classes),
    "data-id": view.id,
    "data-ast": view.ast,
    "data-color-id": isCard ? slot?.id : void 0,
    transform: translate(box2.x, box2.y)
  });
  if (tip) textElement(w, "title", tip);
  const href = linkOf(ctx, view);
  if (href) {
    w.open("a", { href, target: checkLinkTarget(v?.linkTarget, (warning) => ctx.warn(warning)) });
  }
  const outline = outlinePaint(scene, view, slot);
  const line = linePaint(scene, view, outline);
  const drawn = grownBox({ width: view.w, height: view.h }, box2);
  shapeDrawer(view.shape)(w, drawn.width, drawn.height, outline, line, prepared.geometry);
  if (isCard && paint.card) {
    const separator = { stroke: paint.card.separator };
    const dots = { fill: paint.card.dots, filter: paint.node.shadow };
    drawCardTrim(w, drawn.width, drawn.height, separator, dots);
  }
  const fill = view.style.shape.fill;
  w.label(view.label, 0, view.dy, {
    fill: fill ? ctx.theme.ink(fill) : void 0,
    ...view.style.text
  });
  if (href) w.close();
  w.close();
}
function drawTitle(w, title, fill) {
  w.label(title.label, title.x, title.y, {
    class: "agentflowTitleText",
    fill,
    "font-size": TITLE_SIZE
  });
}

// diagram-agentflow/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("flowContainerStroke afc color - agentflowEdgeLabelBackground aeb color - agentflowEdgeLabelColor ael color -");

// diagram-agentflow/src/theme/table.ts
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      flowContainerStroke: "secondaryBorderColor",
      // An edge label's tag: filled with the shared edgeLabelBackground (D628) unless agentflow
      // sets its own (D715), and inked with textColor where it reads there, else black or white,
      // whichever reads better (D713, #1348). An edge's own text colour still wins as written.
      agentflowEdgeLabelBackground: "edgeLabelBackground",
      agentflowEdgeLabelColor: "contrast(agentflowEdgeLabelBackground, textColor, contrast(agentflowEdgeLabelBackground, #000000, #ffffff))"
    }
  }
};

// diagram-agentflow/src/plugin.ts
var limits = (ctx) => ctx.limits ?? resolveLimits(ctx.config);
var agentflow = {
  id: "agentflow",
  formats: ["svg", "ascii"],
  layoutKind: "graph",
  configDefaults: agentflowConfigDefaults,
  theme,
  detector: detectAgentflow,
  parse: (text, ctx) => {
    const caps = limits(ctx);
    const maxTextSize = ctx.config.maxTextSize;
    return parseAgentflow(text, {
      preprocessed: ctx.preprocessed,
      maxEdges: caps.maxEdges,
      maxNodes: caps.maxNodes,
      maxDepth: caps.maxDepth,
      inheritDir: ctx.config.flowchart?.inheritDir === true,
      ...typeof maxTextSize === "number" ? { maxTextSize } : {},
      claims: ctx.claims
    });
  },
  labels: agentflowLabels,
  layout: (model, ctx) => layoutAgentflow(model, ctx),
  render: (model, layout, ctx, w) => renderAgentflow(model, layout, ctx, w)
};
export {
  agentflow,
  agentflow as default
};
