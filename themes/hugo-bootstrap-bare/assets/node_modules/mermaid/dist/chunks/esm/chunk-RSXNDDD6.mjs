import {
  REFERENCES,
  parseGenericTypes
} from "./chunk-BERMKGDQ.mjs";
import {
  withPlacementKeys
} from "./chunk-CPPGG7DI.mjs";
import {
  groupTitlePositions,
  titleGroup
} from "./chunk-UQF5VCPY.mjs";
import {
  graphSpacing,
  groupPadding,
  labelledEdge
} from "./chunk-NFL4NRHO.mjs";
import {
  configLengths
} from "./chunk-KES5AG7G.mjs";
import {
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  layoutLabel,
  readLabel,
  styleCache
} from "./chunk-VWTZUDWZ.mjs";
import {
  fromPx,
  layered,
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-er/src/generated/config-defaults.ts
var erConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "markdownAlwaysOn": true,
  "titleTopMargin": 25,
  "diagramPadding": 20,
  "layoutDirection": "TB",
  "minEntityWidth": 100,
  "minEntityHeight": 75,
  "entityPadding": 15,
  "wrappingWidth": 120,
  "nodeSpacing": 140,
  "rankSpacing": 80,
  "stroke": "gray",
  "fill": "honeydew",
  "fontSize": 12
};

// diagram-er/src/layout/ends.ts
var PX_END = Object.freeze({
  /** Half the span of a bar and of a crow's foot at the outline. */
  half: 9,
  /** The first bar, from the outline; a second (only one) is `bar2` out. */
  bar: 9,
  bar2: 15,
  /** The bar behind a crow's foot. */
  barMany: 24,
  /** Where the crow's foot meets the line. */
  toe: 18,
  /** The zero circle's radius, and its centre behind a bar (zero or one). */
  circleR: 6,
  circleOne: 21,
  /**
   * The furthest built-in `erZeroOrMoreCircleOffset` (classic 30, neo 28). Layout room is
   * theme-independent (D154), so it is sized for this one, not the theme's.
   */
  circleManyMax: 30
});
var END_CELLS = 2;
function endSize(units) {
  if (units.grid !== void 0) return { reach: END_CELLS, span: units.grid };
  const e = PX_END;
  return {
    reach: Math.max(e.barMany, e.circleOne + e.circleR, e.circleManyMax + e.circleR),
    span: 2 * e.half
  };
}
function erMetrics(units) {
  const m = units.engine;
  if (units.grid !== void 0) return m;
  const end = endSize(units);
  return {
    ...m,
    loop: Math.max(m.loop, end.reach + m.loopGap),
    portPitch: Math.max(m.portPitch, end.span + m.minPitch)
  };
}

// diagram-er/src/layout/name-wrap.ts
function nameWrap(units, length) {
  const fallback = erConfigDefaults.wrappingWidth;
  const px = length("wrappingWidth") ?? fallback;
  if (units.grid === void 0) return px ?? Infinity;
  return px === void 0 || px === fallback ? units.builder.wrapWidth : fromPx(units, px, "x");
}

// diagram-er/src/layout/size-keys.ts
var V12_NODE_GAP = 40;
function sizeKey(units, length, key) {
  const px = length(key);
  const unset = px === void 0 || px === erConfigDefaults[key];
  if (units.grid !== void 0) return unset ? void 0 : px;
  return unset && key === "nodeSpacing" ? V12_NODE_GAP : px;
}

// diagram-er/src/layout/prepare.ts
var typeLabel = (input) => parseGenericTypes(input, REFERENCES);
var MARKDOWN_STRING = { markdown: true };
var ENDS_GAP = 2 * END_CELLS + 2;
function cellPad(units, length) {
  const px = units.grid === void 0 ? length("entityPadding") : void 0;
  if (px === void 0) return units.builder.nodePad;
  return { x: fromPx(units, px, "x"), y: fromPx(units, px, "y") };
}
function prepareEr(model, ctx) {
  const units = ctx.units ?? pxProfile;
  const { measurer, theme } = ctx;
  const font = {
    family: theme.value("fontFamily"),
    size: theme.number("fontSize"),
    weight: 400
  };
  const length = configLengths(
    "er",
    "ER_CONFIG_IGNORED",
    ctx.config.er ?? {},
    // In px an invalid `nodeSpacing` draws v12's gap, and the warning says so (D921).
    units.grid === void 0 ? { ...erConfigDefaults, nodeSpacing: V12_NODE_GAP } : erConfigDefaults,
    (w) => ctx.warn(w)
  );
  const m = {
    font,
    pad: cellPad(units, length),
    // This is the only place the builder looks at which profile it has.
    rule: units.id === "cell" ? 1 : 0,
    nameWrap: nameWrap(units, length),
    label: (text, f, max, bits = 0, how = {}) => {
      const source = how.markdown ? readLabel(text.slice(1, -1), MARKDOWN_STRING, ctx) : readLabel(text, void 0, ctx);
      return layoutLabel(source.text, f, max, measurer, {
        ...source,
        style: bits,
        inline: ctx.inline,
        keepWords: how.keepWords ?? false,
        role: how.role ?? "node"
      });
    },
    styleOf: styleCache(new Map(model.classes.map((c) => [c.name, c.styles])), (w) => ctx.warn(w))
  };
  const minWidth = sizeKey(units, length, "minEntityWidth");
  const nest = nesting(model);
  const entities = model.entities.map(
    (e, order) => entityView(
      e,
      order,
      nest.parentOf.get(e.id),
      m,
      minWidth === void 0 ? 0 : fromPx(units, minWidth, "x")
    )
  );
  const groups = model.subgraphs.map((sg) => {
    const style = m.styleOf(sg.classes, sg.styles);
    const [f, bits] = textStyle(style, m.font);
    const parent = nest.parentOf.get(sg.id);
    return {
      id: sg.id,
      subgraph: sg,
      label: m.label(sg.title, f, Infinity, bits, { markdown: sg.titleMarkdown, role: "group" }),
      style,
      ...parent !== void 0 ? { parent } : {},
      depth: nest.depthOf(sg.id)
    };
  });
  groups.sort((a, b) => a.depth - b.depth);
  const edgeWrap = units.builder.edgeWrap;
  const edges = [];
  for (const r of model.relationships) {
    const source = nest.endOf(r.from.name);
    const target = nest.endOf(r.to.name);
    if (source === void 0 || target === void 0) continue;
    edges.push({
      id: r.id,
      relationship: r,
      source,
      target,
      label: m.label(r.label, m.font, edgeWrap, 0, { markdown: r.labelMarkdown, role: "edge" })
    });
  }
  const subgraphName = new Map(model.subgraphs.map((sg) => [sg.id, sg.name]));
  const graph = withPlacementKeys(
    withConfigPins(
      layoutGraph(model, { entities, groups, edges }, ctx, length),
      ctx.config,
      (w) => ctx.warn(w),
      (id) => [`n:${id}`]
    ),
    ctx.config,
    // An entity's layout id is `n:<name>`, a subgraph's its AST id (`s:<id>`, `@2` when reopened);
    // `grid.placements` names both as written (v12).
    (id) => id.startsWith("n:") ? id.slice(2) : subgraphName.get(id)
  );
  return { graph, entities, edges, groups, pad: m.pad };
}
function nesting(model) {
  const entityId = /* @__PURE__ */ new Map();
  for (const e of model.entities) entityId.set(e.name, e.id);
  const subgraphIds = /* @__PURE__ */ new Map();
  for (const sg of model.subgraphs) {
    let ids = subgraphIds.get(sg.name);
    if (!ids) subgraphIds.set(sg.name, ids = []);
    ids.push(sg.id);
  }
  const parentOf = /* @__PURE__ */ new Map();
  const above = (id, of) => {
    const seen = /* @__PURE__ */ new Set();
    for (let p = of; p !== void 0 && !seen.has(p); p = parentOf.get(p)) {
      if (p === id) return true;
      seen.add(p);
    }
    return false;
  };
  for (const sg of model.subgraphs) {
    for (const member of sg.members) {
      const e = entityId.get(member);
      if (e !== void 0) {
        if (!parentOf.has(e)) parentOf.set(e, sg.id);
        continue;
      }
      for (const id of subgraphIds.get(member) ?? []) {
        if (!parentOf.has(id) && !above(id, sg.id)) parentOf.set(id, sg.id);
      }
    }
  }
  const depths = /* @__PURE__ */ new Map();
  const depthOf = (id) => {
    let d = depths.get(id);
    if (d === void 0) {
      const p = parentOf.get(id);
      d = p === void 0 ? 0 : depthOf(p) + 1;
      depths.set(id, d);
    }
    return d;
  };
  return {
    parentOf,
    depthOf,
    endOf: (name) => entityId.get(name) ?? subgraphIds.get(name)?.at(-1)
  };
}
function bands(sizes, start, rule) {
  const out = [];
  let at = start;
  for (const size of sizes) {
    if (size > 0) at += rule;
    out.push({ at, size });
    at += size;
  }
  return out;
}
function entityView(entity, order, parent, m, minWidth) {
  const classes = ["default", ...entity.classes];
  const style = m.styleOf(classes, entity.styles);
  const [f, bits] = textStyle(style, m.font);
  const wrap = entity.attributes.length === 0 ? m.nameWrap : Infinity;
  const label = entity.alias ? m.label(entity.alias, f, wrap, bits, { markdown: entity.aliasMarkdown, keepWords: true }) : m.label(entity.name, f, wrap, bits, { markdown: entity.nameMarkdown, keepWords: true });
  const { pad, rule } = m;
  const base = {
    id: entity.id,
    entity,
    label,
    style,
    classes,
    ...parent !== void 0 ? { parent } : {},
    order,
    rule
  };
  const headerHeight = label.height + 2 * pad.y;
  if (entity.attributes.length === 0) {
    return {
      ...base,
      width: Math.max(label.width + 2 * (pad.x + rule), minWidth),
      height: headerHeight + 2 * rule,
      header: { at: rule, size: headerHeight },
      columns: [],
      rows: []
    };
  }
  const cells = entity.attributes.map(
    (a) => [
      m.label(typeLabel(a.type), f, Infinity, bits),
      m.label(a.name, f, Infinity, bits),
      m.label(a.keys.join(","), f, Infinity, bits),
      m.label(a.comment, f, Infinity, bits, { markdown: a.commentMarkdown })
    ]
  );
  const widths = [0, 1, 2, 3].map((c) => {
    let w = 0;
    for (const row of cells) w = Math.max(w, row[c].width);
    return c < 2 || w > 0 ? w + 2 * pad.x : 0;
  });
  const used = widths.filter((w) => w > 0).length;
  const inner = widths.reduce((a, b) => a + b, 0) + (used - 1) * rule;
  const spare = label.width + 2 * pad.x - inner;
  if (spare > 0) {
    const share = rule > 0 ? Math.floor(spare / used) : spare / used;
    let left = spare;
    let last = 0;
    for (let c = 0; c < widths.length; c++) {
      if (widths[c] === 0) continue;
      widths[c] += share;
      left -= share;
      last = c;
    }
    widths[last] += left;
  }
  const width = widths.reduce((a, b) => a + b, 0) + (used + 1) * rule;
  const header = { at: rule, size: headerHeight };
  const columns = bands(widths, 0, rule);
  let y = header.at + header.size + rule;
  const rows = entity.attributes.map((attribute, i) => {
    const row = cells[i];
    let h = 0;
    for (const c of row) h = Math.max(h, c.height);
    const band = { at: y, size: h + 2 * pad.y };
    y += band.size;
    return { attribute, band, cells: row };
  });
  return { ...base, width, height: y + rule, header, columns, rows };
}
function layoutGraph(model, { entities, groups, edges }, ctx, length) {
  const units = ctx.units ?? pxProfile;
  const b = units.builder;
  const fromConfig = (px, fallback, axis, min) => {
    return px === void 0 ? fallback : fromPx(units, px, axis, min);
  };
  const endRoom = units.grid === void 0 ? 0 : ENDS_GAP;
  const spacing = graphSpacing(
    units,
    model.direction,
    (key) => sizeKey(units, length, key),
    endRoom
  );
  const titleAt = units.grid === void 0 ? groupTitlePositions(ctx.config, { type: "er", bottom: true }, (w) => ctx.warn(w)) : () => void 0;
  const graph = {
    direction: model.direction,
    nodes: entities.map((e) => {
      const node = { id: e.id, width: e.width, height: e.height, shape: "erBox" };
      if (e.parent !== void 0) node.parent = e.parent;
      return node;
    }),
    groups: groups.map((g) => {
      const padding = groupPadding(b, g.label.height > 0);
      const group = titleGroup({ id: g.id, padding }, g.label, titleAt);
      if (g.parent !== void 0) group.parent = g.parent;
      if (g.subgraph.direction) group.direction = g.subgraph.direction;
      return group;
    }),
    // A relationship has a cardinality marker at both ends, so its label stays midway (D682).
    edges: edges.map((e) => ({
      ...labelledEdge(b, e.id, e.source, e.target, e.label),
      heads: { source: true, target: true }
    })),
    ...spacing,
    // D116: er.diagramPadding (px) is the margin around the drawing. Text output trims the
    // empty margin, so in cells the profile's own applies (as the flowchart).
    diagramPadding: units.grid === void 0 ? fromConfig(length("diagramPadding"), b.diagramPadding, "x", 0) : b.diagramPadding,
    // v12's default ELK layout draws orthogonal routes; on the grid they are square anyway.
    routing: "stepped",
    // Room for the cardinality marker at the head (D154): theme-independent.
    headRoom: b.headRoom,
    // Self-loops and port pitch sized for the cardinality marks (`ends.ts`).
    metrics: erMetrics(units)
  };
  if (units.grid !== void 0) graph.grid = units.grid;
  return graph;
}

// diagram-er/src/layout/layout.ts
function layoutEr(model, ctx) {
  const prepared = prepareEr(model, ctx);
  const laid = (ctx.layout ?? layered)(prepared.graph);
  return { ...laid, er: prepared };
}

export {
  erConfigDefaults,
  PX_END,
  typeLabel,
  prepareEr,
  layoutEr
};
