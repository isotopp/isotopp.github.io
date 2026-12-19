import {
  withPlacementKeys
} from "./chunk-CPPGG7DI.mjs";
import {
  curveKind,
  curveResolver,
  curveRouting
} from "./chunk-AFUJHNO5.mjs";
import {
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  checkStyle,
  layoutLabel,
  readLabel,
  tagsOnly
} from "./chunk-VWTZUDWZ.mjs";
import {
  LimitError,
  Style,
  layered,
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-requirement/src/limits.ts
function checkStyleCopies(model) {
  const over = model.styleCopies;
  if (!over) return;
  throw new LimitError(
    "maxLayoutWork",
    over.max,
    over.found,
    `The requirement diagram's \`style\`, \`class\` and \`classDef\` statements copy more than ${over.max} styles and classes onto its boxes (${over.found} when it stopped): each name in a \`class\` or \`style\` list copies every style of every class named. Shorten the repeated name lists, or the \`classDef\` style lists they apply.`
  );
}

// diagram-requirement/src/layout/curve.ts
var REQUIREMENT_CURVE = "rounded";

// diagram-requirement/src/layout/metrics.ts
var REQUIREMENT_METRICS = Object.freeze({
  /**
   * Added to the widest line for the box's width, half on each side, and to the text's height
   * for its height (v12 `bbox + padding`).
   */
  padding: 20,
  /** Between the name and the first body line; the divider sits in it. */
  gap: 20,
  /** Body lines start this far in from the box's left side (v12 `x + padding / 2`). */
  bodyInset: 10,
  /** The divider's stroke width (v12 `.divider { stroke-width: 1 }`). */
  divider: 1,
  /**
   * How far the divider's right end is lifted under the gradient, so its box has a height and
   * an objectBoundingBox gradient paints it (D185; v12 neo drew a 0.001-tall polygon, the
   * writer rounds to 0.01, as class's).
   */
  dividerLift: 0.01,
  /** The box outline's stroke width. */
  stroke: 1.3,
  /** The dash of every relation but `contains`. */
  dash: Object.freeze([10, 7]),
  /** The classic open chevron at the target: tip on the outline, `length` back, `width` across. */
  chevron: Object.freeze({ length: 20, width: 20 }),
  /** The classic `contains` circle at the source: its centre `cx` out from the outline. */
  circle: Object.freeze({ cx: 10, r: 9 }),
  /** The classic marker strokes' width (butt caps, as v12's paths). */
  markerStroke: 1,
  /**
   * The most a theme's marker stroke (`relationStrokeWidth`) and chevron scale
   * (`relationArrowScale`) are taken at, so the room they give stays bounded.
   */
  maxMarkerStroke: 8,
  maxArrowScale: 2,
  /** Between boxes in a rank, and between ranks (requirement has no spacing keys). */
  spacing: Object.freeze({ node: 50, rank: 50 }),
  /** Above the front-matter title (`state.titleTopMargin ?? 25`). */
  titleMargin: 25,
  /** Around the drawing (`setupViewPortForSVG(svg, 8, …)`). */
  viewBoxPadding: 8,
  /** A font size a style sets is taken below this, in px (ER's cap). */
  maxFontSize: 1e3
});
var M = REQUIREMENT_METRICS;
var REQUIREMENT_CELL_METRICS = Object.freeze({
  /** A body line's value is cut to this many cells, the last an ellipsis (D438). */
  value: 40,
  /**
   * Cells the `contains` mark takes across a vertical line (`(+)` in the `ascii` charset), so
   * ends along one side stay that far apart plus a free cell.
   */
  containsWidth: 3,
  /**
   * The least rank gap: the `contains` mark along a horizontal line (3), a line cell, the
   * arrowhead and a line cell between them and the label (as ER's six).
   */
  rank: 6
});
var CLASSIC_MARKERS = Object.freeze({
  stroke: M.markerStroke,
  arrowScale: 1
});
var within = (v, max, fallback) => Number.isFinite(v) && v >= 0 ? Math.min(v, max) : fallback;
function markerGeometry(theme) {
  const scale = theme.number("relationArrowScale");
  return {
    stroke: within(theme.number("relationStrokeWidth"), M.maxMarkerStroke, M.markerStroke),
    arrowScale: scale > 0 ? within(scale, M.maxArrowScale, 1) : 1
  };
}
function markerExtent(marker, g) {
  if (marker === "contains") {
    const r = M.circle.r + g.stroke / 2;
    return { length: M.circle.cx + r, width: 2 * r };
  }
  const k = g.arrowScale;
  const length = M.chevron.length * k;
  const width = M.chevron.width * k;
  const stroke = g.stroke * k;
  const leg = Math.hypot(length, width / 2);
  return {
    length: length + stroke / 2 * (width / 2) / leg,
    width: width + stroke * length / leg
  };
}
function markerRoom(g) {
  const a = markerExtent("arrow", g);
  const c = markerExtent("contains", g);
  const up = (v) => Math.ceil(Math.round(v * 1e9) / 1e9);
  return { length: up(Math.max(a.length, c.length)), width: up(Math.max(a.width, c.width)) };
}

// diagram-requirement/src/layout/prepare.ts
var requirementCurve = curveKind;
var angled = (text) => `&lt;&lt;${text}&gt;&gt;`;
function linesOf(of) {
  const [kind, fields] = of.is === "requirement" ? [
    of.box.kind,
    [
      ["id", "ID", of.box.requirementId, "requirementId"],
      ["text", "Text", of.box.text, "text"],
      ["risk", "Risk", of.box.risk],
      ["verification", "Verification", of.box.verifyMethod]
    ]
  ] : [
    "Element",
    [
      ["type", "Type", of.box.type, "type"],
      ["docRef", "Doc Ref", of.box.docRef, "docRef"]
    ]
  ];
  const marked = of.box.markdown ?? [];
  const written = (text, field) => field !== void 0 && marked.includes(field) ? [text.slice(1, -1), true] : [text, false];
  const body = fields.filter(([, , v]) => v !== "").map(([part, key, v, field]) => {
    const [text, markdown] = written(v, field);
    return [part, `${key}: ${text}`, markdown];
  });
  return { kind: angled(kind), name: written(of.box.name, "name"), body };
}
function boxView(of, { font, measure, styleOf }) {
  const { box } = of;
  const style = styleOf(box.styles);
  const [f, bits] = textStyle(style, font);
  const content = linesOf(of);
  const head = [
    ["kind", measure(content.kind, f, bits)],
    ["name", measure(content.name[0], f, bits | Style.Bold, content.name[1])]
  ];
  const body = content.body.map(([part, text, markdown]) => [
    part,
    measure(text, f, bits, markdown)
  ]);
  let widest = 0;
  for (const [, l] of [...head, ...body]) widest = Math.max(widest, l.width);
  const width = widest + REQUIREMENT_METRICS.padding;
  const top = Math.max(0, REQUIREMENT_METRICS.padding - head[0][1].height / 2);
  const lines = [];
  let y = top;
  for (const [part, label] of head) {
    lines.push({ part, label, x: (width - label.width) / 2, y, align: "center" });
    y += label.height;
  }
  const nameBottom = y;
  if (body.length > 0) y += REQUIREMENT_METRICS.gap;
  for (const [part, label] of body) {
    lines.push({ part, label, x: REQUIREMENT_METRICS.bodyInset, y, align: "start" });
    y += label.height;
  }
  return {
    ...of,
    id: box.ast,
    style,
    classes: box.classes,
    slot: box.slot,
    width,
    height: y - top + REQUIREMENT_METRICS.padding,
    lines,
    ...body.length > 0 ? { divider: nameBottom + REQUIREMENT_METRICS.gap - top } : {}
  };
}
function cellBoxView(of, { font, measure, styleOf }, units) {
  const { box } = of;
  const pad = units.builder.nodePad;
  const style = styleOf(box.styles);
  const content = linesOf(of);
  const head = [
    ["kind", measure(content.kind, font, 0)],
    ["name", measure(content.name[0], font, 0, content.name[1])]
  ];
  const body = content.body.map(([part, text, markdown]) => {
    const label = measure(text, font, 0, markdown);
    const key = text.indexOf(": ") + ": ".length;
    return [part, label, label.lines.map((_, i) => (i === 0 ? key : 0) + REQUIREMENT_CELL_METRICS.value)];
  });
  let widest = 0;
  for (const [, l] of head) widest = Math.max(widest, l.width);
  for (const [, l, cuts] of body)
    cuts.forEach((c, i) => widest = Math.max(widest, Math.min(l.widths[i] ?? 0, c)));
  const border = 1;
  const width = widest + 2 * (pad.x + border);
  const lines = [];
  let y = border + pad.y;
  for (const [part, label] of head) {
    const x = border + pad.x + Math.floor((widest - label.width) / 2);
    lines.push({ part, label, x, y, align: "center" });
    y += label.lines.length;
  }
  y += pad.y;
  const divider = y;
  if (body.length > 0) y += border + pad.y;
  for (const [part, label, cuts] of body) {
    lines.push({ part, label, x: border + pad.x, y, align: "start", cuts });
    y += label.lines.length;
  }
  if (body.length > 0) y += pad.y;
  return {
    ...of,
    id: box.ast,
    style,
    classes: box.classes,
    slot: box.slot,
    width,
    height: y + border,
    lines,
    ...body.length > 0 ? { divider } : {}
  };
}
function requirementMetrics(room) {
  const m = pxProfile.engine;
  return {
    ...m,
    loop: Math.max(m.loop, room.length + m.loopGap),
    portPitch: Math.max(m.portPitch, room.width + m.minPitch)
  };
}
function nodesAndEdges(boxes, relations, patch, room) {
  const marker = (e) => {
    if (room === void 0) return {};
    return e.markerAt === "source" ? { startMarker: { ...room } } : { endMarker: { ...room } };
  };
  return {
    nodes: boxes.map(
      (v) => ({ id: v.id, width: v.width, height: v.height, shape: "requirementBox" })
    ),
    edges: relations.map(
      (e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        minLen: 1,
        label: { width: e.label.width + patch.x, height: e.label.height + patch.y },
        ...marker(e),
        // A `contains` marker sits at the source; the label moves away from it (D682).
        ...e.markerAt === "source" ? { heads: { source: true, target: false } } : {}
      })
    )
  };
}
function pxGraph(model, boxes, relations, curve, room) {
  const b = pxProfile.builder;
  return {
    direction: model.direction,
    ...nodesAndEdges(boxes, relations, b.labelPatch, room),
    groups: [],
    spacing: { node: REQUIREMENT_METRICS.spacing.node, rank: REQUIREMENT_METRICS.spacing.rank, edge: b.spacing.edge },
    diagramPadding: REQUIREMENT_METRICS.viewBoxPadding,
    routing: curveRouting(curve),
    headRoom: room.length,
    metrics: requirementMetrics(room)
  };
}
function cellGraph(model, boxes, relations, units) {
  const b = units.builder;
  const m = units.engine;
  const across = model.direction === "LR" || model.direction === "RL";
  return {
    direction: model.direction,
    ...nodesAndEdges(boxes, relations, b.labelPatch),
    groups: [],
    spacing: { node: b.spacing.node, rank: Math.max(b.spacing.rank, REQUIREMENT_CELL_METRICS.rank), edge: b.spacing.edge },
    diagramPadding: b.diagramPadding,
    routing: "stepped",
    headRoom: b.headRoom,
    metrics: {
      ...m,
      // A self-loop leaves its side straight for the `contains` mark along it before it turns.
      loop: Math.max(m.loop, REQUIREMENT_CELL_METRICS.containsWidth + m.loopGap),
      // Lines leave the top and bottom sides only when the ranks run down.
      ...across ? {} : { portPitch: Math.max(m.portPitch, REQUIREMENT_CELL_METRICS.containsWidth + m.minPitch) }
    },
    grid: units.grid
  };
}
function prepareRequirement(model, ctx) {
  const { measurer, theme } = ctx;
  const font = {
    family: theme.value("fontFamily"),
    size: theme.number("fontSize"),
    weight: 400
  };
  const measure = (text, f, bits, written, role = "node") => {
    const source = written === void 0 ? { text, markup: "plain" } : readLabel(text, { markdown: written }, ctx);
    return layoutLabel(source.text, f, Infinity, measurer, {
      ...source,
      style: bits,
      inline: ctx.inline,
      role
    });
  };
  const styles = /* @__PURE__ */ new Map();
  const styleOf = (decls) => {
    const key = decls.join(";");
    let style = styles.get(key);
    if (!style) styles.set(key, style = checkStyle(decls, (w) => ctx.warn(w)));
    return style;
  };
  const env = { font, measure, styleOf };
  const cells = ctx.units?.grid === void 0 ? void 0 : ctx.units;
  const view = (of) => cells ? cellBoxView(of, env, cells) : boxView(of, env);
  const boxes = [
    ...model.requirements.map((box) => view({ is: "requirement", box })),
    ...model.elements.map((box) => view({ is: "element", box }))
  ];
  const relations = [];
  model.relations.forEach((r, n) => {
    if (r.from === void 0 || r.to === void 0) return;
    const contains = r.kind === "contains";
    relations.push({
      id: r.ast,
      dataId: `${r.src}-${r.dst}-${n}`,
      relation: r,
      source: r.from,
      target: r.to,
      label: measure(angled(r.kind), font, 0, void 0, "edge"),
      marker: contains ? "contains" : "arrow",
      markerAt: contains ? "source" : "target",
      dashed: !contains
    });
  });
  const curve = curveResolver(ctx.config.curve, REQUIREMENT_CURVE, (w) => ctx.warn(w))(
    ctx.config.requirement?.curve
  );
  let graph;
  let markers;
  if (cells) graph = cellGraph(model, boxes, relations, cells);
  else {
    markers = markerGeometry(theme);
    graph = pxGraph(model, boxes, relations, curve, markerRoom(markers));
  }
  const title = model.title?.trim();
  const inline = cells ? void 0 : tagsOnly(ctx.inline);
  return {
    graph: withPlacementKeys(
      withConfigPins(
        graph,
        ctx.config,
        (w) => ctx.warn(w),
        (id) => [`requirement:${id}`, `element:${id}`]
      ),
      ctx.config,
      // `requirement:<name>` and `element:<name>`: the map names the box by its name (v12).
      (id) => id.slice(id.indexOf(":") + 1)
    ),
    boxes,
    relations,
    curve,
    ...markers ? { markers } : {},
    ...title ? { title: layoutLabel(title, font, Infinity, measurer, { inline }) } : {}
  };
}

// diagram-requirement/src/layout/layout.ts
function layoutRequirement(model, ctx) {
  checkStyleCopies(model);
  const prepared = prepareRequirement(model, ctx);
  const laid = (ctx.layout ?? layered)(prepared.graph);
  return { ...laid, requirement: prepared };
}

export {
  REQUIREMENT_METRICS,
  requirementCurve,
  angled,
  linesOf,
  prepareRequirement,
  layoutRequirement
};
