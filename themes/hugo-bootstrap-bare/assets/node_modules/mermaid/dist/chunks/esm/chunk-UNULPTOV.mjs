import {
  clipSegment
} from "./chunk-UY6UHXJS.mjs";
import {
  endsOnSymbols,
  rectPolygon
} from "./chunk-3JDT5ZO3.mjs";
import {
  withPlacementKeys
} from "./chunk-CPPGG7DI.mjs";
import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import {
  curveResolver,
  curveRouting
} from "./chunk-AFUJHNO5.mjs";
import {
  labelledEdge
} from "./chunk-NFL4NRHO.mjs";
import {
  numericValue
} from "./chunk-KES5AG7G.mjs";
import {
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  checkStyle,
  fontSizePx,
  labelSource,
  layoutLabel,
  readLabel,
  styleCache
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  layered,
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-usecase/src/layout/metrics.ts
var PX = Object.freeze({
  actor: Object.freeze({
    /** The glyph's box (`ACTOR_FIGURE_WIDTH`, `ACTOR_FIGURE_HEIGHT`). */
    glyphWidth: 56,
    glyphHeight: 72,
    /** Between the glyph and the first label under it (`ACTOR_LABEL_GAP`). */
    labelGap: 8,
    /** Between the stereotype and the name under it (`STEREOTYPE_LABEL_GAP`). */
    stereotypeGap: 2,
    /** Round the glyph and its labels, each side (`getData`'s actor `padding`). */
    pad: 10
  }),
  ellipse: Object.freeze({
    /**
     * Between the label block and the oval, each side, across and down: twice the shape's
     * `halfPadding`, half of `getData`'s use case `padding` 20 (`rx = w / 2 + 2 · pad`).
     */
    inset: 20,
    /** Between a business oval's stereotype and its label (`labelGap`). */
    stereotypeGap: 2
  }),
  note: Object.freeze({
    /** Round the label, each side (`getData`'s note `padding`). */
    pad: 10
  }),
  json: Object.freeze({
    /** Inside each cell, across and down (`CELL_PADDING_X`, `CELL_PADDING_Y`). */
    cellPadX: 8,
    cellPadY: 4,
    /** The outer border (`DEFAULT_BORDER_WIDTH`). */
    border: 1,
    /** Key and value cells wrap here: v12's `insertLabel` took `flowchart.wrappingWidth`'s 200. */
    cellWrap: 200
  }),
  boundary: Object.freeze({
    /** Between the frame and its content, each side (`getData`'s boundary `padding`). */
    pad: 20,
    /** A package tab is the title plus this high (`labelBBox.height + 10`). */
    tabPad: 10,
    /** A package tab is the title plus this wide (`labelBBox.width + 20`), and at least `tabMin`. */
    tabWidthPad: 20,
    tabMin: 80,
    /** Titles wrap here: v12's `createText` default width. */
    titleWrap: 200
  }),
  /** Edge labels, `«include»` and `«extend»` among them, are drawn 10px (`styles.ts` `.edgeLabel`). */
  edgeFontSize: 10
});

// diagram-usecase/src/layout/sizing.ts
var ANGLE_QUOTES = ["\xAB", "\xBB"];
var ASCII_QUOTES = ["<<", ">>"];
function pxSizing(config, units = pxProfile) {
  const b = units.builder;
  const oval = { x: PX.ellipse.inset, y: PX.ellipse.inset };
  const note = { x: PX.note.pad, y: PX.note.pad };
  return {
    units,
    quotes: ANGLE_QUOTES,
    wrap: config.wrappingWidth,
    minWidth: config.minNodeWidth,
    titleWrap: PX.boundary.titleWrap,
    cellWrap: PX.json.cellWrap,
    edgeWrap: b.edgeWrap,
    actor: PX.actor,
    ovalPad: oval,
    rectPad: b.nodePad,
    businessGap: PX.ellipse.stereotypeGap,
    minBlockHeight: 0,
    notePad: note,
    json: { ...PX.json, rule: 0 },
    tabs: true,
    ovalSpan: true,
    frame: { pad: PX.boundary.pad, titledTop: PX.boundary.pad }
  };
}
var textSizing;
function setTextSizing(sizing) {
  textSizing = sizing;
}
function sizingOf(config, ctx) {
  if (ctx.sizing) return ctx.sizing(config, ctx);
  const units = ctx.units ?? pxProfile;
  if (units.grid === void 0) return pxSizing(config, units);
  if (!textSizing)
    throw new Error("A usecase layout in cells needs @mermaid-js/diagram-usecase/ascii loaded.");
  return textSizing(config, ctx);
}

// diagram-usecase/src/codes.ts
var USECASE_CONFLICT = "USECASE_CONFLICT";
var USECASE_DUPLICATE_ID = "USECASE_DUPLICATE_ID";
var USECASE_UNRESOLVED = "USECASE_UNRESOLVED";
var USECASE_INVALID_METADATA = "USECASE_INVALID_METADATA";
var USECASE_INVALID_RELATION = "USECASE_INVALID_RELATION";
var USECASE_UNDECLARED_CLASS = "USECASE_UNDECLARED_CLASS";
var USECASE_INVALID_ELEMENT = "USECASE_INVALID_ELEMENT";
var USECASE_INVALID_NOTE = "USECASE_INVALID_NOTE";
var USECASE_INVALID_JSON = "USECASE_INVALID_JSON";
var USECASE_UNCLOSED_STEREOTYPE = "USECASE_UNCLOSED_STEREOTYPE";
var USECASE_UNCLOSED_MARKDOWN = "USECASE_UNCLOSED_MARKDOWN";
var USECASE_UNCLOSED_JSON = "USECASE_UNCLOSED_JSON";
var USECASE_UNCLOSED_BOUNDARY = "USECASE_UNCLOSED_BOUNDARY";
var USECASE_UNCLOSED_ACC_DESCR = "USECASE_UNCLOSED_ACC_DESCR";
var USECASE_CONFIG_IGNORED = "USECASE_CONFIG_IGNORED";
var USECASE_STYLE_IGNORED = "USECASE_STYLE_IGNORED";

// diagram-usecase/src/generated/config-defaults.ts
var usecaseConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "wrappingWidth": 120,
  "minNodeWidth": 120,
  "actorFontSize": 14,
  "actorFontWeight": "normal",
  "usecaseFontSize": 12,
  "usecaseFontWeight": "normal",
  "nodeSpacing": 50,
  "rankSpacing": 50,
  "diagramPadding": 20,
  "colorScheme": "role"
};

// diagram-usecase/src/config.ts
var FONT_WEIGHT = Object.freeze({ normal: 400, bold: 700 });
var DEFAULTS = usecaseConfigDefaults;
var MINIMUM = {
  wrappingWidth: 0,
  minNodeWidth: 0,
  nodeSpacing: 0,
  rankSpacing: 0,
  diagramPadding: 0,
  actorFontSize: 1,
  usecaseFontSize: 1
};
var MAX_LENGTH = 1e4;
var WEIGHT = /^(normal|bold|bolder|lighter|inherit|initial|revert|unset|[1-9][0-9]{0,3})$/;
function fontWeight(value) {
  if (value === "bold" || value === "bolder") return FONT_WEIGHT.bold;
  if (value === "normal" || value === "lighter") return FONT_WEIGHT.normal;
  const n = typeof value === "number" || typeof value === "string" ? Number(value) : Number.NaN;
  return Number.isInteger(n) && n > 0 ? n : void 0;
}
function usecaseLayoutConfig(section, warn) {
  const given = section ?? {};
  const set = /* @__PURE__ */ new Set();
  const ignored = (key, using) => warn?.({
    code: USECASE_CONFIG_IGNORED,
    message: `Ignored usecase.${key}: it is not a value the usecase layout can use; using ${using}`,
    path: `usecase.${key}`
  });
  const take = (key, fallback, using, read) => {
    const value = given[key];
    if (value === void 0) return fallback;
    const taken = read(value);
    if (taken === void 0) {
      ignored(key, using);
      return fallback;
    }
    if (taken !== fallback) set.add(key);
    return taken;
  };
  const length = (key) => take(key, DEFAULTS[key], String(DEFAULTS[key]), (value) => {
    const n = numericValue(value);
    return typeof n === "number" && Number.isFinite(n) && n >= MINIMUM[key] && n < MAX_LENGTH ? n : void 0;
  });
  const font = (prefix) => {
    const family = take(
      `${prefix}FontFamily`,
      void 0,
      "the theme's fontFamily",
      (f) => {
        if (typeof f !== "string" || f.trim() === "") return void 0;
        const safe = checkStyle([`font-family:${f}`]).text["font-family"];
        return typeof safe === "string" ? safe : void 0;
      }
    );
    const weightKey = `${prefix}FontWeight`;
    const normal = fontWeight(DEFAULTS[weightKey]) ?? FONT_WEIGHT.normal;
    const weight = take(weightKey, normal, DEFAULTS[weightKey], (w) => {
      const text = typeof w === "number" ? String(w) : w;
      return typeof text === "string" && WEIGHT.test(text) ? fontWeight(text) ?? normal : void 0;
    });
    return {
      ...family !== void 0 ? { family } : {},
      size: length(`${prefix}FontSize`),
      weight
    };
  };
  return {
    wrappingWidth: length("wrappingWidth"),
    minNodeWidth: length("minNodeWidth"),
    nodeSpacing: length("nodeSpacing"),
    rankSpacing: length("rankSpacing"),
    diagramPadding: length("diagramPadding"),
    actorFont: font("actor"),
    usecaseFont: font("usecase"),
    // v12's `colorScheme`: `role` or `rotate`; anything else is `role`, with a warning.
    colorScheme: take(
      "colorScheme",
      DEFAULTS.colorScheme,
      DEFAULTS.colorScheme,
      (v) => v === "role" || v === "rotate" ? v : void 0
    ),
    // Only `false` turns it off.
    useMaxWidth: take("useMaxWidth", DEFAULTS.useMaxWidth, "", (v) => v !== false),
    set
  };
}

// diagram-usecase/src/layout/curve.ts
var USECASE_CURVE = "curved";

// diagram-usecase/src/layout/prepare.ts
function isOval(view) {
  return view?.kind === "usecase" && view.shape === "ellipse";
}
var NO_MARKERS = { start: "none", end: "none" };
var ASSOCIATION = {
  point: { start: "none", end: "point" },
  reversedPoint: { start: "point", end: "none" },
  line: NO_MARKERS,
  circle: { start: "none", end: "circle" },
  cross: { start: "none", end: "cross" },
  reversedCircle: { start: "circle", end: "none" },
  reversedCross: { start: "cross", end: "none" }
};
function markersOf(r) {
  if (r.type === "generalization") return { start: "none", end: "extension" };
  if (r.type !== "association") return { start: "none", end: "point" };
  return ASSOCIATION[r.arrowType];
}
var noteEdgeId = (id) => `${id}-edge`;
var edgeAstId = (e) => e.kind === "relation" ? e.relationship.astId : e.note.astId;
var stereotypeText = (s, [open, close] = ANGLE_QUOTES) => `${open}${s}${close}`;
function relationText(r, quotes = ANGLE_QUOTES) {
  if (r.type === "include" || r.type === "extend") return stereotypeText(r.type, quotes);
  if (r.type === "association" && r.label) return r.label;
  return void 0;
}
var sideways = (d) => d === "LR" || d === "RL";
function fontOf(font, family) {
  return { family: font.family ?? family, size: font.size, weight: font.weight };
}
var styleBits = (style) => style.text["font-style"] === "italic" ? Style.Italic : 0;
var optionsOf = (type) => ({ markdown: type === "markdown" });
var usecaseLabelSource = (text, type, config) => labelSource(text, optionsOf(type), config);
var asWritten = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function measureFor(model, ctx) {
  const warned = /* @__PURE__ */ new Set();
  return {
    font(font, style) {
      const t = style.text;
      const weight = fontWeight(t["font-weight"]) ?? font.weight;
      const given = t["font-size"];
      if (given === void 0) return { ...font, weight };
      const size = fontSizePx(given, font.size);
      if (size !== void 0 && size > 0 && size < MAX_LENGTH) return { ...font, size, weight };
      const text = String(given);
      if (!warned.has(text)) {
        warned.add(text);
        ctx.warn({
          code: USECASE_STYLE_IGNORED,
          message: `Ignored font-size ${JSON.stringify(text)}: the usecase layout cannot measure it; using ${font.size}px`
        });
      }
      return { ...font, weight };
    },
    label(text, font, max, style, type, { role, minWidth } = {}) {
      const source = type ? readLabel(text, optionsOf(type), ctx) : { text: asWritten(text) };
      return layoutLabel(source.text, font, max, ctx.measurer, {
        ...source,
        style: styleBits(style),
        inline: ctx.inline,
        // v12's HTML labels kept a long word whole (#649); in cells it is split to fit its box.
        keepWords: ctx.units?.id !== "cell",
        ...role ? { role } : {},
        ...minWidth ? { minWidth } : {}
      });
    },
    styleOf: styleCache(new Map(model.classDefs.map((c) => [c.id, c.styles])), (w) => ctx.warn(w), [
      "default"
    ])
  };
}
function prepareUsecase(model, ctx) {
  const config = usecaseLayoutConfig(
    ctx.config.usecase,
    (w) => ctx.warn(w)
  );
  const curve = curveResolver(ctx.config.curve, USECASE_CURVE, (w) => ctx.warn(w))(
    ctx.config.usecase?.curve
  );
  const family = ctx.theme.value("fontFamily");
  const base = { family, size: ctx.theme.number("fontSize"), weight: FONT_WEIGHT.normal };
  const parts = {
    fonts: {
      actor: fontOf(config.actorFont, family),
      usecase: fontOf(config.usecaseFont, family),
      base,
      edge: { ...base, size: PX.edgeFontSize }
    },
    measure: measureFor(model, ctx),
    sizing: sizingOf(config, ctx)
  };
  const boundaryOf = /* @__PURE__ */ new Map();
  for (const b of model.boundaries) boundaryOf.set(b.id, b.astId);
  const parentOf = (id) => id === void 0 ? void 0 : boundaryOf.get(id);
  const nodes = /* @__PURE__ */ new Map();
  const layoutIds = /* @__PURE__ */ new Map();
  for (const a of model.actors) {
    const v = actorView(a, parentOf(a.parentId), parts);
    nodes.set(v.id, v);
    layoutIds.set(a.id, v.id);
  }
  for (const u of model.useCases) {
    const v = useCaseView(u, parentOf(u.parentId), parts);
    nodes.set(v.id, v);
    layoutIds.set(u.id, v.id);
  }
  const notes = [];
  for (const n of model.notes) {
    const target = layoutIds.get(n.target);
    if (target === void 0) continue;
    const v = noteView(n, target, parts);
    nodes.set(v.id, v);
    notes.push(v);
  }
  for (const t of model.jsonTables) {
    const v = jsonView(t, parts);
    nodes.set(v.id, v);
    layoutIds.set(t.id, v.id);
  }
  const boundaries = model.boundaries.map((b) => boundaryView(b, parts));
  const edges = [];
  for (const r of model.relationships) {
    const source = layoutIds.get(r.source);
    const target = layoutIds.get(r.target);
    if (source === void 0 || target === void 0) continue;
    edges.push(relationView(r, source, target, parts));
  }
  for (const n of notes) {
    edges.push({
      id: noteEdgeId(n.id),
      kind: "note",
      note: n.note,
      source: n.id,
      target: n.target,
      dotted: true,
      markers: NO_MARKERS,
      style: parts.measure.styleOf([])
    });
  }
  const authored = new Map([...layoutIds].map(([id, layoutId]) => [layoutId, id]));
  for (const b of model.boundaries) authored.set(b.astId, b.id);
  const graph = withPlacementKeys(
    withConfigPins(
      layoutGraph(
        { direction: model.direction, nodes, boundaries, edges },
        config,
        parts.sizing,
        curve
      ),
      ctx.config,
      (w) => ctx.warn(w),
      (id) => [layoutIds.get(id) ?? id]
    ),
    ctx.config,
    (id) => authored.get(id)
  );
  const text = model.title?.trim();
  const plain = parts.measure.styleOf([]);
  const title = text ? parts.measure.label(text, base, Infinity, plain) : void 0;
  return {
    graph,
    nodes,
    layoutIds,
    boundaries,
    edges,
    config,
    curve,
    ...title ? { title } : {}
  };
}
function withParent(view, parent) {
  return parent === void 0 ? view : { ...view, parent };
}
function actorView(actor, parent, parts) {
  const { measure, sizing } = parts;
  const actorPx = sizing.actor;
  const style = measure.styleOf(actor.classes, actor.styles);
  const font = measure.font(parts.fonts.actor, style);
  const label = measure.label(actor.label, font, sizing.wrap, style, actor.labelType, {
    role: "node"
  });
  const stereotype = stereotypeOf(actor.stereotype, font, style, parts);
  const glyphTop = actorPx.pad;
  const stereotypeTop = glyphTop + actorPx.glyphHeight + actorPx.labelGap;
  const labelTop = stereotypeTop + (stereotype ? stereotype.height + actorPx.stereotypeGap : 0);
  return withParent(
    {
      kind: "actor",
      id: actor.astId,
      actor,
      font,
      label,
      ...stereotype ? { stereotype } : {},
      style,
      width: Math.max(actorPx.glyphWidth, label.width, stereotype?.width ?? 0) + 2 * actorPx.pad,
      height: labelTop + label.height + actorPx.pad,
      glyphTop,
      stereotypeTop,
      labelTop
    },
    parent
  );
}
function stereotypeOf(text, font, style, { measure, sizing }) {
  if (text === void 0) return void 0;
  return measure.label(stereotypeText(text, sizing.quotes), font, sizing.wrap, style, void 0, {
    role: "node"
  });
}
function useCaseView(useCase, parent, parts) {
  const { measure, sizing } = parts;
  const style = measure.styleOf(useCase.classes, useCase.styles);
  const font = measure.font(parts.fonts.usecase, style);
  const { labelType } = useCase;
  const label = measure.label(useCase.label, font, sizing.wrap, style, labelType, {
    role: "node",
    minWidth: least(sizing)
  });
  const stereotype = stereotypeOf(useCase.stereotype, font, style, parts);
  const business = useCase.shape === "ellipse" && useCase.business;
  const stereotypeGap = stereotype && business ? sizing.businessGap : 0;
  const lines = label.height + (stereotype ? stereotype.height + stereotypeGap : 0);
  const block = {
    width: Math.max(label.width, stereotype?.width ?? 0, sizing.minWidth),
    height: Math.max(lines, sizing.minBlockHeight)
  };
  const pad = useCase.shape === "ellipse" ? sizing.ovalPad : sizing.rectPad;
  return withParent(
    {
      kind: "usecase",
      id: useCase.astId,
      useCase,
      shape: useCase.shape,
      font,
      label,
      ...stereotype ? { stereotype } : {},
      stereotypeGap,
      block,
      style,
      width: block.width + 2 * pad.x,
      height: block.height + 2 * pad.y
    },
    parent
  );
}
var least = (sizing) => sizing.minWidth > 0 ? sizing.minWidth : void 0;
function noteView(note, target, parts) {
  const { measure, sizing } = parts;
  const style = measure.styleOf([]);
  const font = measure.font(parts.fonts.base, style);
  const label = measure.label(note.label, font, sizing.wrap, style, note.labelType, {
    role: "node",
    minWidth: least(sizing)
  });
  const pad = sizing.notePad;
  return {
    kind: "note",
    id: note.astId,
    note,
    label,
    target,
    style,
    font,
    width: Math.max(label.width, sizing.minWidth) + 2 * pad.x,
    height: label.height + 2 * pad.y
  };
}
function jsonView(table, parts) {
  const { measure, sizing } = parts;
  const jsonPx = sizing.json;
  const style = measure.styleOf(table.classes, table.styles);
  const font = measure.font(parts.fonts.base, style);
  const title = measure.label(table.id, font, Infinity, style, void 0, { role: "node" });
  const cells = table.rows.map((row) => ({
    row,
    key: measure.label(row.key, font, sizing.cellWrap, style, void 0, { role: "node" }),
    value: measure.label(row.value, font, sizing.cellWrap, style, void 0, { role: "node" })
  }));
  const rule = cells.length > 0 ? jsonPx.rule : 0;
  let keys = 0;
  let values = 0;
  for (const c of cells) {
    keys = Math.max(keys, c.key.width);
    values = Math.max(values, c.value.width);
  }
  const keyWidth = keys + 2 * jsonPx.cellPadX;
  const titleWidth = Math.max(title.width, sizing.minWidth) + 2 * jsonPx.cellPadX;
  const inner = Math.max(titleWidth, keyWidth + jsonPx.rule + values + 2 * jsonPx.cellPadX);
  const titleHeight = title.height + 2 * jsonPx.cellPadY;
  let top = jsonPx.border + titleHeight + rule;
  const rows = cells.map((c) => {
    const height = Math.max(c.key.height, c.value.height) + 2 * jsonPx.cellPadY;
    const view = { ...c, top, height };
    top += height;
    return view;
  });
  return {
    kind: "json",
    id: table.astId,
    table,
    title,
    style,
    font,
    border: jsonPx.border,
    titleHeight,
    keyWidth,
    valueWidth: inner - keyWidth - jsonPx.rule,
    rows,
    width: inner + 2 * jsonPx.border,
    height: top + jsonPx.border
  };
}
function boundaryView(boundary, parts) {
  const boundaryPx = PX.boundary;
  const { measure, sizing } = parts;
  const style = measure.styleOf(boundary.classes, boundary.styles);
  const font = measure.font(parts.fonts.base, style);
  const label = measure.label(boundary.label, font, sizing.titleWrap, style, boundary.labelType, {
    role: "group"
  });
  const view = { id: boundary.astId, boundary, label, style, font };
  if (boundary.type !== "package" || !sizing.tabs) return view;
  return {
    ...view,
    tab: {
      width: Math.max(boundaryPx.tabMin, label.width + boundaryPx.tabWidthPad),
      height: label.height + boundaryPx.tabPad
    }
  };
}
function blank(label) {
  return label.lines.every((line) => line.every((r) => r.kind !== "box" && !r.text.trim()));
}
function relationView(r, source, target, parts) {
  const { measure, sizing } = parts;
  const text = relationText(r, sizing.quotes);
  const style = measure.styleOf(r.classes, r.styles);
  const font = measure.font(parts.fonts.edge, style);
  const type = r.type === "association" ? r.labelType ?? "text" : void 0;
  const label = text === void 0 ? void 0 : measure.label(text, font, sizing.edgeWrap, style, type, { role: "edge" });
  return {
    id: r.astId,
    kind: "relation",
    relationship: r,
    source,
    target,
    dotted: r.type === "include" || r.type === "extend",
    markers: markersOf(r),
    // A label of only whitespace draws no tag (D626), so it takes no room either.
    ...label && !blank(label) ? { label } : {},
    style,
    font
  };
}
function layoutGraph(views, config, sizing, curve) {
  const builder = sizing.units.builder;
  const across = sideways(views.direction);
  const graph = {
    direction: views.direction,
    nodes: [...views.nodes.values()].map((v) => {
      const node = { id: v.id, width: v.width, height: v.height, shape: v.kind };
      if (v.parent !== void 0) node.parent = v.parent;
      if (isOval(v) && sizing.ovalSpan) node.span = (across ? v.height : v.width) / 2;
      return node;
    }),
    groups: views.boundaries.map((g) => {
      const titled = g.tab !== void 0 || g.label.height > 0;
      const { pad, titledTop } = sizing.frame;
      const group = {
        id: g.id,
        padding: { top: titled ? titledTop : pad, right: pad, bottom: pad, left: pad }
      };
      if (g.tab) group.title = { ...g.tab };
      else if (titled) group.title = { width: g.label.width, height: g.label.height };
      return group;
    }),
    edges: views.edges.map(
      (e) => e.kind === "relation" ? labelledEdge(builder, e.id, e.source, e.target, e.label, e.relationship.minlen) : labelledEdge(builder, e.id, e.source, e.target, void 0)
    ),
    spacing: { node: config.nodeSpacing, rank: config.rankSpacing, edge: builder.spacing.edge },
    diagramPadding: config.diagramPadding,
    headRoom: builder.headRoom,
    metrics: sizing.units.engine,
    routing: sizing.units.grid === void 0 ? curveRouting(curve) : "stepped"
  };
  return sizing.finish ? sizing.finish(graph) : graph;
}

// diagram-usecase/src/layout/actor-ends.ts
function endsOnActors(model, prepared, ends) {
  const measured = new Map(prepared.graph.nodes.map((n) => [n.id, n]));
  return endsOnSymbols(model, ends, (id, box) => {
    const size = measured.get(id);
    if (prepared.nodes.get(id)?.kind !== "actor" || !size) return void 0;
    const frame = grownBox(size, box);
    return frame.dx === 0 && frame.dy === 0 ? void 0 : rectPolygon(size.width, size.height);
  });
}

// diagram-usecase/src/layout/clip.ts
function ovalOf(n) {
  return { cx: n.x, cy: n.y, rx: n.width / 2, ry: n.height / 2 };
}
function ovalLevel(o, p) {
  const u = (p.x - o.cx) / o.rx;
  const v = (p.y - o.cy) / o.ry;
  return u * u + v * v;
}
var axisOf = (from, to) => Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? "h" : "v";
var same = (a, b) => a.x === b.x && a.y === b.y;
var NO_STEP = 1e-9;
function cut(seq, o) {
  if (!(o.rx > 0 && o.ry > 0 && Number.isFinite(o.rx) && Number.isFinite(o.ry))) return void 0;
  let end = seq.length - 1;
  while (end > 0 && same(seq[end - 1], seq[end])) end--;
  let k = end - 1;
  while (k >= 0 && ovalLevel(o, seq[k]) < 1) k--;
  if (k < 0) return void 0;
  const a = seq[k];
  const b = seq[k + 1];
  const u = (a.x - o.cx) / o.rx;
  const v = (a.y - o.cy) / o.ry;
  const du = (b.x - a.x) / o.rx;
  const dv = (b.y - a.y) / o.ry;
  const qa = du * du + dv * dv;
  const qb = 2 * (u * du + v * dv);
  const qc = u * u + v * v - 1;
  const disc = qb * qb - 4 * qa * qc;
  if (disc >= 0) {
    const s = (-qb - Math.sqrt(disc)) / (2 * qa);
    if (s >= -NO_STEP) {
      if (s <= NO_STEP) return { keep: k + 1, stepped: false };
      return {
        keep: k + 1,
        hit: { x: a.x + s * (b.x - a.x), y: a.y + s * (b.y - a.y) },
        stepped: false
      };
    }
  }
  const r = Math.sqrt(ovalLevel(o, b));
  if (r === 0) return void 0;
  return {
    keep: k + 2,
    hit: { x: o.cx + (b.x - o.cx) / r, y: o.cy + (b.y - o.cy) / r },
    stepped: true
  };
}
function clipLast(points, o) {
  const c = cut(points, o);
  if (!c) return points;
  const kept = points.slice(0, c.keep);
  if (!c.hit) return kept;
  const from = kept[kept.length - 1];
  const axis = c.stepped ? axisOf(from, c.hit) : points[c.keep].axis;
  return [...kept, { ...c.hit, axis }];
}
function clipFirst(points, o) {
  const c = cut([...points].reverse(), o);
  if (!c) return points;
  const n = points.length;
  const kept = points.slice(n - c.keep);
  if (c.stepped) {
    const [b, ...rest] = kept;
    const axis2 = axisOf(c.hit, b);
    return [{ ...c.hit, axis: axis2 }, { ...b, axis: axis2 }, ...rest];
  }
  const first = n - c.keep;
  if (!c.hit) {
    const [a, ...rest] = kept;
    return [{ ...a, axis: rest[0]?.axis ?? a.axis }, ...rest];
  }
  const axis = first === 1 ? points[0].axis : kept[0].axis;
  return [{ ...c.hit, axis }, ...kept];
}
function clipEdge(edge, source, target) {
  let points = edge.points;
  if (target) points = clipLast(points, target);
  if (source) points = clipFirst(points, source);
  return points === edge.points ? edge : { ...edge, points: [...points] };
}
function clipToOvals(model, ends, isOval2) {
  const edges = /* @__PURE__ */ new Map();
  for (const [id, placed] of model.edges) {
    const e = ends.get(id);
    const s = e && isOval2(e.source) ? model.nodes.get(e.source) : void 0;
    const t = e && isOval2(e.target) ? model.nodes.get(e.target) : void 0;
    edges.set(id, clipEdge(placed, s && ovalOf(s), t && ovalOf(t)));
  }
  return { ...model, edges };
}

// diagram-usecase/src/layout/notes.ts
var SLACK = 0.5;
var rectOf = (b) => ({
  x0: b.x - b.width / 2,
  y0: b.y - b.height / 2,
  x1: b.x + b.width / 2,
  y1: b.y + b.height / 2
});
function crosses(a, b, r) {
  return clipSegment(
    a,
    { x: b.x - a.x, y: b.y - a.y },
    { x0: r.x0 + SLACK, y0: r.y0 + SLACK, x1: r.x1 - SLACK, y1: r.y1 - SLACK }
  ) !== void 0;
}
function noteProblems(layout, e) {
  const out = [];
  const id = e.note.astId;
  const other = e.source === id ? e.target : e.source;
  const note = layout.nodes.get(id);
  const target = layout.nodes.get(other);
  if (!note || !target) return out;
  const across = layout.direction === "LR" || layout.direction === "RL";
  const span = (r) => across ? [r.x0, r.x1] : [r.y0, r.y1];
  const [n0, n1] = span(rectOf(note));
  const [t0, t1] = span(rectOf(target));
  const gap = [Math.min(n1, t1), Math.max(n0, t0)];
  for (const [nodeId, n] of layout.nodes) {
    if (nodeId === id || nodeId === other) continue;
    const r = rectOf(n);
    const [lo, hi] = span(r);
    if (gap[0] < gap[1] && lo >= gap[0] - SLACK && hi <= gap[1] + SLACK)
      out.push(`note '${id}' is a rank or more from its target: '${nodeId}' lies between`);
    if (crosses(note, target, r))
      out.push(`note '${id}' has '${nodeId}' between it and its target`);
  }
  return out;
}
function away(prepared, layout) {
  const out = /* @__PURE__ */ new Set();
  for (const e of prepared.edges)
    if (e.kind === "note" && noteProblems(layout, e).length > 0) out.add(e.id);
  return out;
}
function turned(prepared, ids) {
  const turn = (e) => ids.has(e.id) ? { ...e, source: e.target, target: e.source } : e;
  return {
    ...prepared,
    edges: prepared.edges.map((e) => turn(e)),
    graph: { ...prepared.graph, edges: prepared.graph.edges.map(turn) }
  };
}
function placeNotes(prepared, engine) {
  const laid = engine(prepared.graph);
  const first = away(prepared, laid);
  if (first.size === 0) return { prepared, laid };
  const again = turned(prepared, first);
  const relaid = engine(again.graph);
  return away(again, relaid).size < first.size ? { prepared: again, laid: relaid } : { prepared, laid };
}

// diagram-usecase/src/layout/layout.ts
function layoutUsecase(model, ctx) {
  const engine = (g) => ctx.layout ? ctx.layout(g) : layered(g);
  const { prepared, laid } = placeNotes(prepareUsecase(model, ctx), engine);
  if (prepared.graph.grid !== void 0) return { ...laid, usecase: prepared };
  const ends = new Map(prepared.edges.map((e) => [e.id, e]));
  const oval = (id) => isOval(prepared.nodes.get(id));
  return { ...endsOnActors(clipToOvals(laid, ends, oval), prepared, ends), usecase: prepared };
}

export {
  USECASE_CONFLICT,
  USECASE_DUPLICATE_ID,
  USECASE_UNRESOLVED,
  USECASE_INVALID_METADATA,
  USECASE_INVALID_RELATION,
  USECASE_UNDECLARED_CLASS,
  USECASE_INVALID_ELEMENT,
  USECASE_INVALID_NOTE,
  USECASE_INVALID_JSON,
  USECASE_UNCLOSED_STEREOTYPE,
  USECASE_UNCLOSED_MARKDOWN,
  USECASE_UNCLOSED_JSON,
  USECASE_UNCLOSED_BOUNDARY,
  USECASE_UNCLOSED_ACC_DESCR,
  usecaseConfigDefaults,
  FONT_WEIGHT,
  PX,
  ANGLE_QUOTES,
  ASCII_QUOTES,
  setTextSizing,
  noteEdgeId,
  edgeAstId,
  stereotypeText,
  relationText,
  usecaseLabelSource,
  prepareUsecase,
  layoutUsecase
};
