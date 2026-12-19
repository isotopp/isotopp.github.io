import "./chunk-2Z77URQ4.mjs";
import {
  OffsetTokenParser,
  probeTested,
  tokenRange
} from "./chunk-JDRM4BCB.mjs";
import {
  clipSegment
} from "./chunk-UY6UHXJS.mjs";
import {
  isC4Beta,
  keysOf,
  styleColour,
  stylesByTarget
} from "./chunk-XWKCYYO4.mjs";
import {
  StateLexer
} from "./chunk-IG4MSXUD.mjs";
import {
  capRy,
  cylinderPath,
  cylinderRim,
  cylinderSize,
  personHead,
  personNeck,
  personSize,
  queuePath,
  queueRim,
  queueRx,
  segments
} from "./chunk-5AISEJT7.mjs";
import {
  graphSpacing,
  groupPadding,
  labelledEdge,
  unionRects
} from "./chunk-NFL4NRHO.mjs";
import {
  configNumber,
  fontWeightOf
} from "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  edgeLabel
} from "./chunk-ZC4EEVUX.mjs";
import {
  ExpectedTable,
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  Probe,
  ProbeCursor,
  QUOTE,
  STOP2 as STOP,
  Stop,
  TokenCursor,
  TokenWriter,
  checkStyle,
  codePointEnd,
  cook,
  eofNote,
  fontSizePx,
  foundText,
  idEscaper,
  inKindSet,
  isHex,
  isLineEnd,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel,
  significantTokens,
  skipTo,
  sourceView
} from "./chunk-VWTZUDWZ.mjs";
import {
  APOSTROPHE,
  BACKSLASH,
  COLON,
  COMMA,
  CR,
  DASH,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LF,
  LOWER_A,
  LOWER_D,
  LPAREN,
  LT,
  PERCENT,
  RBRACE,
  RPAREN,
  SEMI,
  SPACE,
  Style,
  V12_SPACING,
  checkCssColor,
  checkDepth,
  checkLimit,
  composite,
  contrastRatio,
  diagramStart,
  formatExpected,
  isBlank,
  isDigit,
  isSpace,
  isWord,
  layered,
  parseColor,
  preprocess,
  pxProfile,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-c4/src/beta/detect.ts
var C4_BETA_HEADER = /^c4-beta(?![\w-])/;
var HEADER_SPAN = "c4-beta".length + 1;
function detectC4Beta(src, pre = preprocess(src)) {
  const at = diagramStart(src, pre);
  return C4_BETA_HEADER.test(src.slice(at, at + HEADER_SPAN));
}

// diagram-c4/src/codes.ts
var C4_NAMED_ARGUMENT_MOVED = "C4_NAMED_ARGUMENT_MOVED";
var C4_NAME_RESERVED = "C4_NAME_RESERVED";
var C4_QUOTE_IN_ARGUMENT = "C4_QUOTE_IN_ARGUMENT";
var C4_OFFSET_INVALID = "C4_OFFSET_INVALID";
var C4_UNKNOWN_END = "C4_UNKNOWN_END";
var C4_STRUCTURE_KEPT = "C4_STRUCTURE_KEPT";
var C4_BOUNDARY_CYCLE = "C4_BOUNDARY_CYCLE";
var C4_COLOR_INVALID = "C4_COLOR_INVALID";
var C4_CONFIG_IGNORED = "C4_CONFIG_IGNORED";
var C4BETA_UNKNOWN_DIAGRAM_KIND = "C4BETA_UNKNOWN_DIAGRAM_KIND";
var C4BETA_UNKNOWN_ELEMENT_KIND = "C4BETA_UNKNOWN_ELEMENT_KIND";
var C4BETA_DUPLICATE_ID = "C4BETA_DUPLICATE_ID";
var C4BETA_TECHNOLOGY_DROPPED = "C4BETA_TECHNOLOGY_DROPPED";
var C4BETA_INSTANCES_DROPPED = "C4BETA_INSTANCES_DROPPED";
var C4BETA_STEP_IGNORED = "C4BETA_STEP_IGNORED";
var C4BETA_STYLE_IGNORED = "C4BETA_STYLE_IGNORED";
var C4BETA_LAYOUT_IGNORED = "C4BETA_LAYOUT_IGNORED";

// diagram-c4/src/generated/config-defaults.ts
var c4ConfigDefaults = {
  "useMaxWidth": true,
  "diagramMarginX": 50,
  "diagramMarginY": 10,
  "c4ShapeMargin": 50,
  "c4ShapePadding": 20,
  "width": 216,
  "height": 60,
  "boxMargin": 10,
  "c4ShapeInRow": 4,
  "nextLinePaddingX": 0,
  "c4BoundaryInRow": 2,
  "personFontSize": 14,
  "personFontWeight": "normal",
  "external_personFontSize": 14,
  "external_personFontWeight": "normal",
  "systemFontSize": 14,
  "systemFontWeight": "normal",
  "external_systemFontSize": 14,
  "external_systemFontWeight": "normal",
  "system_dbFontSize": 14,
  "system_dbFontWeight": "normal",
  "external_system_dbFontSize": 14,
  "external_system_dbFontWeight": "normal",
  "system_queueFontSize": 14,
  "system_queueFontWeight": "normal",
  "external_system_queueFontSize": 14,
  "external_system_queueFontWeight": "normal",
  "boundaryFontSize": 14,
  "boundaryFontWeight": "normal",
  "messageFontSize": 12,
  "messageFontWeight": "normal",
  "containerFontSize": 14,
  "containerFontWeight": "normal",
  "external_containerFontSize": 14,
  "external_containerFontWeight": "normal",
  "container_dbFontSize": 14,
  "container_dbFontWeight": "normal",
  "external_container_dbFontSize": 14,
  "external_container_dbFontWeight": "normal",
  "container_queueFontSize": 14,
  "container_queueFontWeight": "normal",
  "external_container_queueFontSize": 14,
  "external_container_queueFontWeight": "normal",
  "componentFontSize": 14,
  "componentFontWeight": "normal",
  "external_componentFontSize": 14,
  "external_componentFontWeight": "normal",
  "component_dbFontSize": 14,
  "component_dbFontWeight": "normal",
  "external_component_dbFontSize": 14,
  "external_component_dbFontWeight": "normal",
  "component_queueFontSize": 14,
  "component_queueFontWeight": "normal",
  "external_component_queueFontSize": 14,
  "external_component_queueFontWeight": "normal",
  "wrap": true,
  "wrapPadding": 10,
  "person_bg_color": "#08427B",
  "person_border_color": "#073B6F",
  "external_person_bg_color": "#686868",
  "external_person_border_color": "#8A8A8A",
  "system_bg_color": "#1168BD",
  "system_border_color": "#3C7FC0",
  "system_db_bg_color": "#1168BD",
  "system_db_border_color": "#3C7FC0",
  "system_queue_bg_color": "#1168BD",
  "system_queue_border_color": "#3C7FC0",
  "external_system_bg_color": "#999999",
  "external_system_border_color": "#8A8A8A",
  "external_system_db_bg_color": "#999999",
  "external_system_db_border_color": "#8A8A8A",
  "external_system_queue_bg_color": "#999999",
  "external_system_queue_border_color": "#8A8A8A",
  "container_bg_color": "#438DD5",
  "container_border_color": "#3C7FC0",
  "container_db_bg_color": "#438DD5",
  "container_db_border_color": "#3C7FC0",
  "container_queue_bg_color": "#438DD5",
  "container_queue_border_color": "#3C7FC0",
  "external_container_bg_color": "#B3B3B3",
  "external_container_border_color": "#A6A6A6",
  "external_container_db_bg_color": "#B3B3B3",
  "external_container_db_border_color": "#A6A6A6",
  "external_container_queue_bg_color": "#B3B3B3",
  "external_container_queue_border_color": "#A6A6A6",
  "component_bg_color": "#85BBF0",
  "component_border_color": "#78A8D8",
  "component_db_bg_color": "#85BBF0",
  "component_db_border_color": "#78A8D8",
  "component_queue_bg_color": "#85BBF0",
  "component_queue_border_color": "#78A8D8",
  "external_component_bg_color": "#CCCCCC",
  "external_component_border_color": "#BFBFBF",
  "external_component_db_bg_color": "#CCCCCC",
  "external_component_db_border_color": "#BFBFBF",
  "external_component_queue_bg_color": "#CCCCCC",
  "external_component_queue_border_color": "#BFBFBF"
};
var c4betaConfigDefaults = {
  "useMaxWidth": true,
  "diagramPadding": 10,
  "showStereotypes": true
};

// diagram-c4/src/layout/metrics.ts
var C4_METRICS = {
  /** v12 `c4LabelHelper.ts`: the gap between an element's name, type and description. */
  sectionGap: 3,
  /** v12 `c4LabelHelper.ts`: the least wrap width of an element's text. */
  minWrapWidth: 32,
  /** v12 `styles.js`: the type line's and the description's size, in em of the name's. */
  typeScale: 0.75,
  descrScale: 0.82,
  /** v12 `drawInsideBoundary`: the header lines' offsets from the frame's top. */
  boundaryLabelTop: 8,
  boundaryTypeGap: 5,
  boundaryDescrGap: 20,
  /** v12: a boundary's label is `boundaryFontSize + 2`, its description `− 2`, at least `minFontSize`. */
  boundaryLabelGrow: 2,
  boundaryDescrShrink: 2,
  minFontSize: 1,
  /**
   * Room each side of a header wider than the boundary's contents (the reference implementation's
   * `HEAD_LEFT`).
   */
  boundaryHeadPadX: 16,
  /** v12 `svgDraw.ts`: a boundary's corner radius. */
  boundaryRadius: 2.5,
  /** v12's title row (`extraVertForTitle`), and the title's size (the root's 16 px). */
  titleRow: 60,
  titleFontSize: 16,
  /** v12 `c4ShapeAdapter.ts`: `rx`/`ry` 12 on rounded and `fr-rect` elements. */
  shapeRadius: 12,
  /**
   * The person in the text output's cell layout, drawn as a box: v12 12.2.0's head of radius 13
   * centred 14 below the top, in a row 26 high over the body.
   */
  personHead: 26,
  personHeadRadius: 13,
  personHeadCentre: 14,
  /** `fr-rect`: the frame lines stand this far inside each side. */
  frameInset: 8,
  // The router (the reference implementation's `route.ts`).
  /** A self-loop's reach to the right, its label's gap past it, and its label room. */
  loop: 28,
  loopLabelGap: 4,
  loopRoom: 64,
  /** A self-loop's ends: up to this far above and below the middle, and this far clear of the side's ends. */
  loopSpread: 10,
  loopSpreadInset: 4,
  /** A detour lane's first distance from what it goes round, and the step for each lane after. */
  lane: 20,
  laneStep: 7,
  /** The radius of a bent line's corners. */
  corner: 8,
  /** A wide label on an upright lane leans this far out from it. */
  lean: 30,
  /** Label widths that fit the gap between two columns, and where there is room to spare. */
  narrow: 88,
  wide: 160,
  /**
   * Text output: the room across a relation label's text, in px (one cell). The text drawing
   * frames the label itself (`ascii/draw.ts`); the SVG's tag takes the `labelPatch` (D629).
   */
  textLabelPad: 8,
  /** Parallel stretches closer than this read as one line; a line this close to a frame, as part of it. */
  near: 6,
  frameNear: 3,
  /** The step between the places a line may leave or reach a side, and their least distance from its ends. */
  portStep: 12,
  portInset: 8,
  /**
   * How far a line moves sideways when another runs the opposite way (the reference
   * implementation's `PAIR_SHIFT`).
   */
  pairShift: 7,
  // Label placement (the reference implementation's `render.ts`).
  /** A label may cover this much of a shape's edge, where there is no text. */
  labelEdge: 8,
  /**
   * How far a tag keeps from a shape (SVG output, #955 review): a tag's border a pixel from a
   * shape's reads as touching it.
   */
  tagClear: 6,
  /**
   * D679: a pixel more than a tag needs at each end of its line, so that a tag that just fits
   * between two shapes is not pushed off its line by rounding.
   */
  tagSlack: 1,
  /**
   * D679: how far a tag's middle may lie off its own line and still sit on it, in px: float
   * rounding only. Farther, with the line through the tag, the tag straddles its line.
   */
  onLineTolerance: 1e-6,
  /**
   * v12's arrowhead marker (`M 0 0 L 10 5 L 0 10 z`): 10 long and 10 wide, the one size the
   * renderer draws (`C4_RENDER_METRICS`); labels keep off a square of this half side round its tip.
   */
  arrow: 10,
  /** The farthest an `UpdateRelStyle` offset moves a label. */
  maxOffset: 2e3,
  /** Places along a relation to try for its label, nearest the middle first. */
  slide: [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8],
  /** The same, half as far apart, for a label the steps of `slide` found no clear spot for. */
  fineSlide: [
    0.5,
    0.45,
    0.55,
    0.4,
    0.6,
    0.35,
    0.65,
    0.3,
    0.7,
    0.25,
    0.75,
    0.2,
    0.8
  ],
  /** A label beside a shifted line keeps this far from it. */
  besideGap: 2,
  /** A leaning label moves out by its half height less this. */
  leanSlack: 14,
  /** How far out beside its line a label is tried, in label depths, when the line has no room. */
  besideSteps: 8,
  /** Steps beside the line per label depth in the finer search (`fineSlide`). */
  fineSplit: 2,
  /** The same for a tag (SVG output), whose `tagClear` round each shape the coarser steps overshoot. */
  tagSplit: 4,
  /** What another relation's stretch through a label costs, as a share of the label's area. */
  lineCover: 0.5,
  /** What each step beside the line past the first costs, as a share of `lineCover`'s cost. */
  besideStepCost: 0.5,
  /**
   * R-SEC-5, D455: the box and stretch comparisons the router and label placement may make (also
   * capped by the integrator's `limits.maxLayoutWork`, D542); past it, the relations left go
   * straight and their labels sit at their middle.
   */
  careBudget: 2e6,
  /** The lane steps a detour tries for a free lane. */
  laneTries: 4,
  /** Places a side offers a line, and the steps tried to find them. */
  portCandidates: 4,
  portTries: 9,
  /** Lanes tried across a gap, and the least step between them as a share of the gap. */
  acrossTries: 9,
  laneSplit: 4,
  /** What crossing a line costs an elbow (against its length) and a detour (against its lane steps). */
  elbowCrossingCost: 1e6,
  detourCrossingCost: 8,
  /**
   * What a bend costs a path through the channels between shapes (`./channels.ts`, #774), against
   * its length: a bend fewer is worth about one gap between two columns more.
   */
  channelBend: 100,
  /** What crossing a line already routed costs that path: half a bend, so it mostly breaks ties. */
  channelCrossing: 50
};
var FONT_WEIGHT = { normal: 400, bold: 700 };

// diagram-c4/src/model.ts
var C4_BASE_KINDS = [
  "person",
  "system",
  "system_db",
  "system_queue",
  "container",
  "container_db",
  "container_queue",
  "component",
  "component_db",
  "component_queue"
];
var C4_ELEMENT_KINDS = C4_BASE_KINDS.flatMap((kind) => [
  kind,
  `external_${kind}`
]);
var C4_NODE_KINDS = ["node", "nodeL", "nodeR"];
var C4_RELATION_KINDS = [
  "rel",
  "birel",
  "rel_u",
  "rel_d",
  "rel_l",
  "rel_r",
  "rel_b"
];
var EXTERNAL = "external_";
var isExternal = (kind) => kind.startsWith(EXTERNAL);
var baseKind = (kind) => isExternal(kind) ? kind.slice(EXTERNAL.length) : kind;
function kindParts(kind) {
  const [family, store] = baseKind(kind).split("_");
  return store ? { family, store } : { family };
}
var RE_MARKDOWN_STRING = /^`[^`]*`$/;
var isMarkdownString = (value) => RE_MARKDOWN_STRING.test(value);

// diagram-c4/src/config.ts
function c4Default(key) {
  const value = c4ConfigDefaults[key];
  if (value === void 0) throw new Error(`The c4 config section has no default for ${key}`);
  return value;
}
var PALETTE_KEY = /_(?:bg|border)_color$/;
var C4_PLUGIN_CONFIG_DEFAULTS = Object.fromEntries(
  Object.entries(c4ConfigDefaults).filter(([key]) => !PALETTE_KEY.test(key))
);
var C4_CONFIG_DEFAULTS = {
  diagramMarginX: c4Default("diagramMarginX"),
  diagramMarginY: c4Default("diagramMarginY"),
  c4ShapeMargin: c4Default("c4ShapeMargin"),
  c4ShapePadding: c4Default("c4ShapePadding"),
  width: c4Default("width"),
  nextLinePaddingX: c4Default("nextLinePaddingX"),
  c4ShapeInRow: c4Default("c4ShapeInRow"),
  c4BoundaryInRow: c4Default("c4BoundaryInRow"),
  wrap: c4Default("wrap")
};
var LENGTHS = [
  "diagramMarginX",
  "diagramMarginY",
  "c4ShapeMargin",
  "c4ShapePadding",
  "width"
];
var LENGTH_MIN = 0;
function c4Section(config) {
  const section = config.c4;
  return section !== null && typeof section === "object" ? section : {};
}
function c4betaSection(config) {
  const section = config.c4beta;
  return section !== null && typeof section === "object" ? section : {};
}
function c4betaDiagramPadding(config) {
  const fallback = c4betaConfigDefaults.diagramPadding;
  if (fallback === void 0) throw new Error("The c4beta config section has no diagramPadding");
  return configNumber(c4betaSection(config).diagramPadding, 0) ?? fallback;
}
function c4betaStereotypeShown(config) {
  const { showStereotypes, hideStereotypes } = c4betaSection(config);
  const hidden = Array.isArray(hideStereotypes) ? hideStereotypes : [];
  return (kind) => showStereotypes !== false && !hidden.includes(kind);
}
function c4betaPersonWrappingWidth(config) {
  return configNumber(c4betaSection(config).personWrappingWidth, 0);
}
function c4LayoutConfig(config) {
  const given = c4Section(config);
  const out = { ...C4_CONFIG_DEFAULTS };
  for (const key of LENGTHS) {
    const n = configNumber(given[key]);
    if (n !== void 0 && n >= LENGTH_MIN) out[key] = n;
  }
  const nextLine = configNumber(given.nextLinePaddingX);
  if (nextLine !== void 0) out.nextLinePaddingX = nextLine;
  for (const key of ["c4ShapeInRow", "c4BoundaryInRow"]) {
    const n = configNumber(given[key]);
    if (n !== void 0 && Number.isInteger(n) && n >= 1) out[key] = n;
  }
  const root = config.wrap;
  const section = typeof given.wrap === "boolean" ? given.wrap : C4_CONFIG_DEFAULTS.wrap;
  const wrap = typeof root === "boolean" ? root : section;
  return {
    ...out,
    wrap,
    wrapAll: root === true
  };
}
function c4Fonts(config, family, warn) {
  const c42 = c4Section(config);
  const font = (prefix) => {
    const size = Number(c4Default(`${prefix}FontSize`));
    const key = `${prefix}FontFamily`;
    const f = c42[key];
    let safe;
    if (typeof f === "string" && f.trim() !== "") {
      safe = checkStyle(["font-family:" + f]).text["font-family"];
      if (safe === void 0)
        warn({
          code: "STYLE_VALUE_DROPPED",
          message: `Dropped c4.${key} ${JSON.stringify(f)}: it is not a font family Mermaid allows`,
          path: `c4.${key}`
        });
    }
    const s = fontSizePx(c42[`${prefix}FontSize`], size);
    return {
      family: safe ?? family,
      size: s !== void 0 && s > 0 ? s : size,
      weight: fontWeightOf(c42[`${prefix}FontWeight`], FONT_WEIGHT.bold, FONT_WEIGHT.normal)
    };
  };
  const elements = new Map(C4_ELEMENT_KINDS.map((k) => [k, font(k)]));
  return {
    element: (kind) => elements.get(kind) ?? elements.get("person"),
    boundary: font("boundary"),
    message: font("message")
  };
}

// diagram-c4/src/layout/cells.ts
var CELL_LEAST = {
  c4ShapePadding: { x: 2, y: 1 },
  c4ShapeMargin: { x: 2, y: 2 }
};
function cellPxMeasurer(cells, size) {
  const metrics = { ascent: size.y, descent: 0, lineHeight: size.y };
  return {
    id: `c4-cells-${cells.id}`,
    width: (text, font, style) => cells.width(text, font, style) * size.x,
    metrics: () => metrics
  };
}
function cellConfig(config, units, warn) {
  const size = units.pxPerUnit;
  const given = { c4ShapePadding: config.c4ShapePadding, c4ShapeMargin: config.c4ShapeMargin };
  const out = {
    ...config,
    c4ShapePadding: given.c4ShapePadding + units.builder.nodePad.y * size.y
  };
  for (const key of ["c4ShapePadding", "c4ShapeMargin"]) {
    const least = Math.max(CELL_LEAST[key].x * size.x, CELL_LEAST[key].y * size.y);
    if (out[key] >= least) continue;
    warn({
      code: C4_CONFIG_IGNORED,
      path: `c4.${key}`,
      message: `c4.${key} ${given[key]} leaves too little room in text output; ${least} is used.`
    });
    out[key] = least;
  }
  return out;
}
function cellRoom(room, size) {
  const x = 2 * CELL_LEAST.c4ShapePadding.x * size.x;
  const y = 2 * CELL_LEAST.c4ShapePadding.y * size.y;
  const least = (p) => ({ x: Math.max(p.x, x), y: Math.max(p.y, y) });
  return {
    ...room,
    // The text output draws a person as a box: sized with a head row, not as the figure.
    figure: false,
    cylinder: least(room.cylinder),
    queue: least(room.queue),
    subroutine: least(room.subroutine)
  };
}

// diagram-c4/src/layout/room.ts
function labelRoomOf(units) {
  const { builder, pxPerUnit } = units ?? pxProfile;
  return { x: builder.labelPatch.x * pxPerUnit.x, y: builder.labelPatch.y * pxPerUnit.y };
}
function classicLabelRoom(units) {
  return units?.id === "cell" ? { x: C4_METRICS.textLabelPad, y: 0 } : labelRoomOf(units);
}

// diagram-c4/src/layout/shapes.ts
var KEYWORDS = /* @__PURE__ */ new Map([
  ["person", "person"],
  ["box", "rounded"],
  ["rounded", "rounded"],
  ["cylinder", "cyl"],
  ["database", "cyl"],
  ["db", "cyl"],
  ["queue", "h-cyl"],
  ["pipe", "h-cyl"],
  ["component", "fr-rect"]
]);
var keyword = (value) => value === void 0 ? void 0 : KEYWORDS.get(value.toLowerCase());
function shapeOf(element2) {
  const explicit = keyword(element2.shape) ?? keyword(element2.sprite);
  if (explicit) return explicit;
  for (const tag of element2.tags?.split(",") ?? []) {
    const tagged = keyword(tag.trim());
    if (tagged) return tagged;
  }
  const { family, store } = kindParts(element2.kind);
  if (family === "person") return "person";
  if (store === "db") return "cyl";
  if (store === "queue") return "h-cyl";
  return "rounded";
}
function personParts({ x, y, width: w, height: h }, figure = true) {
  if (!figure) {
    return {
      head: { cx: x + w / 2, cy: y + C4_METRICS.personHeadCentre, r: C4_METRICS.personHeadRadius },
      body: { x, y: y + C4_METRICS.personHead, width: w, height: h - C4_METRICS.personHead }
    };
  }
  const r = personHead(w);
  const top = personNeck(r);
  return {
    head: { cx: x + w / 2, cy: y + r, r },
    body: { x, y: y + top, width: w, height: h - top }
  };
}
function labelBlockers(box) {
  if (box.form !== "person") return [box];
  const { head, body } = personParts(box);
  return [
    { x: head.cx - head.r, y: head.cy - head.r, width: 2 * head.r, height: 2 * head.r },
    body
  ];
}
function portBox(box) {
  if (box.form !== "person") return box;
  return { ...personParts(box).body, form: "rounded" };
}
function portMiddle(form, w, h) {
  const port = portBox({ x: 0, y: 0, width: w, height: h, form });
  return port.y + port.height / 2;
}
function shapeSize(shape, tw, th, { pad, least, figure, cylinder, queue, subroutine }) {
  const w = Math.max(least, tw + 2 * pad);
  const h = th + 2 * pad;
  switch (shape) {
    case "person": {
      if (!figure) return { w, h: h + C4_METRICS.personHead, dx: 0, dy: C4_METRICS.personHead / 2 };
      return { w, ...personSize(w, h), dx: 0 };
    }
    case "cyl":
      return { ...cylinderSize(tw, th, cylinder, 0, least), dx: 0 };
    case "h-cyl": {
      const qh = th + queue.y;
      const rx = queueRx(qh);
      return { w: Math.max(least, tw + queue.x + 2 * rx), h: qh, dx: -rx / 2, dy: 0 };
    }
    case "fr-rect":
      return {
        w: Math.max(least, tw + subroutine.x + 2 * C4_METRICS.frameInset),
        h: th + subroutine.y,
        dx: 0,
        dy: 0
      };
    case "rounded":
      return { w, h, dx: 0, dy: 0 };
  }
}
var rectPiece = (x0, y0, x1, y1) => ({
  kind: "rect",
  x0,
  y0,
  x1,
  y1
});
var ellipse = (cx2, cy2, rx, ry) => ({
  kind: "ellipse",
  cx: cx2,
  cy: cy2,
  rx,
  ry
});
function roundedPieces({ x, y, width: w, height: h }, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  if (!(r > 0)) return [rectPiece(x, y, x + w, y + h)];
  return [
    rectPiece(x + r, y, x + w - r, y + h),
    rectPiece(x, y + r, x + w, y + h - r),
    ellipse(x + r, y + r, r, r),
    ellipse(x + w - r, y + r, r, r),
    ellipse(x + r, y + h - r, r, r),
    ellipse(x + w - r, y + h - r, r, r)
  ];
}
var outlineForm = (shape, cell) => cell && shape === "person" ? "person-box" : shape;
function piecesOf(box) {
  const { x, y, width: w, height: h } = box;
  switch (box.form) {
    case "person":
    case "person-box": {
      const { head, body } = personParts(box, box.form === "person");
      return [...roundedPieces(body, C4_METRICS.shapeRadius), ellipse(head.cx, head.cy, head.r, head.r)];
    }
    case "cyl": {
      const ry = capRy(w);
      return [
        rectPiece(x, y + ry, x + w, y + h - ry),
        ellipse(x + w / 2, y + ry, w / 2, ry),
        ellipse(x + w / 2, y + h - ry, w / 2, ry)
      ];
    }
    case "h-cyl": {
      const rx = queueRx(h);
      return [
        rectPiece(x + rx, y, x + w - rx, y + h),
        ellipse(x + rx, y + h / 2, rx, h / 2),
        ellipse(x + w - rx, y + h / 2, rx, h / 2)
      ];
    }
    case "frame":
      return roundedPieces(box, C4_METRICS.boundaryRadius);
    case "header":
    case "fr-rect":
      return [rectPiece(x, y, x + w, y + h)];
    case "rounded":
      return roundedPieces(box, C4_METRICS.shapeRadius);
  }
}
var sidesOf = (r) => ({
  x0: r.x,
  y0: r.y,
  x1: r.x + r.width,
  y1: r.y + r.height
});
var hitRect = (box, p, d) => clipSegment(p, d, box)?.[0] ?? Infinity;
function hitEllipse(p, { x: px, y: py }, { x: dx, y: dy }) {
  const ux = dx / p.rx;
  const uy = dy / p.ry;
  const vx = (px - p.cx) / p.rx;
  const vy = (py - p.cy) / p.ry;
  const a = ux * ux + uy * uy;
  const b = 2 * (ux * vx + uy * vy);
  const c = vx * vx + vy * vy - 1;
  const disc = b * b - 4 * a * c;
  if (a === 0 || disc < 0) return Infinity;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (t >= 0 && t <= 1) return t;
  return c <= 0 ? 0 : Infinity;
}
function hit(box, p, q) {
  const d = { x: q.x - p.x, y: q.y - p.y };
  let t = Infinity;
  for (const piece of piecesOf(box)) {
    const at = piece.kind === "rect" ? hitRect(piece, p, d) : hitEllipse(piece, p, d);
    if (at < t) t = at;
  }
  return t;
}
function axisSpan(lo, hi, at, d) {
  if (d === 0) return at >= lo && at <= hi ? [-Infinity, Infinity] : void 0;
  const u = (lo - at) / d;
  const v = (hi - at) / d;
  return [Math.min(u, v), Math.max(u, v)];
}
function spanIn(piece, p, n) {
  if (piece.kind === "rect") {
    const x = axisSpan(piece.x0, piece.x1, p.x, n.x);
    const y = axisSpan(piece.y0, piece.y1, p.y, n.y);
    if (!x || !y) return void 0;
    const lo = Math.max(x[0], y[0]);
    const hi = Math.min(x[1], y[1]);
    return lo <= hi ? [lo, hi] : void 0;
  }
  const [ux, uy] = [n.x / piece.rx, n.y / piece.ry];
  const [vx, vy] = [(p.x - piece.cx) / piece.rx, (p.y - piece.cy) / piece.ry];
  const a = ux * ux + uy * uy;
  const b = 2 * (ux * vx + uy * vy);
  const disc = b * b - 4 * a * (vx * vx + vy * vy - 1);
  if (a === 0 || disc < 0) return void 0;
  return [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)];
}
function reach(spans) {
  let far = 0;
  for (let grown2 = true; grown2; ) {
    grown2 = false;
    for (const [lo, hi] of spans)
      if (lo <= far && hi > far) {
        far = hi;
        grown2 = true;
      }
  }
  return far;
}
function insideAlong(box, p, n) {
  const spans = piecesOf(box).flatMap((piece) => {
    const s = spanIn(piece, p, n);
    return s ? [s] : [];
  });
  return [reach(spans.map(([lo, hi]) => [-hi, -lo])), reach(spans)];
}

// diagram-c4/src/layout/grid.ts
function setDirections(order, top) {
  const byIndex = new Map(order.map((g) => [g.index, g]));
  for (const g of order) {
    const direction = g.boundary?.direction ?? (g.index < 0 ? top : byIndex.get(g.parent)?.direction);
    if (direction) g.direction = direction;
  }
}
function brokenCycles(model) {
  const n = model.boundaries.length;
  const parents = model.boundaries.map((b) => b.parent >= 0 && b.parent < n ? b.parent : -1);
  const state = new Array(n).fill(0);
  const moved2 = [];
  for (let start = 0; start < n; start++) {
    if (state[start] !== 0) continue;
    const walk2 = [];
    let at = start;
    while (at >= 0 && state[at] === 0) {
      state[at] = 1;
      walk2.push(at);
      at = parents[at];
    }
    if (at >= 0 && state[at] === 1) {
      const cycle = walk2.slice(walk2.indexOf(at));
      const first = Math.min(...cycle);
      parents[first] = -1;
      moved2.push(first);
    }
    for (const i of walk2) state[i] = 2;
  }
  return { parents, moved: moved2 };
}
var FLOWS = {
  TB: { columns: false, reversed: false },
  BT: { columns: false, reversed: true },
  LR: { columns: true, reversed: false },
  RL: { columns: true, reversed: true }
};
var flowOf = (group2) => FLOWS[group2.direction ?? "TB"];
function rows(boxes, layout, flow) {
  if (!flow.columns) return horizontal(boxes, layout, flow.reversed);
  const size = columns(boxes, layout);
  if (flow.reversed) mirror(boxes, size);
  return size;
}
var middleOf = (box) => box.portMiddle ?? box.h / 2;
function lineAt(boxes, from, to) {
  const members = boxes.slice(from, to);
  const aligned = members.some((b) => b.portMiddle !== void 0);
  const middle = aligned ? Math.max(...members.map(middleOf)) : void 0;
  const h = Math.max(
    0,
    ...members.map((b) => (middle === void 0 ? 0 : middle - middleOf(b)) + b.h)
  );
  return { from, to, middle, h };
}
function horizontal(boxes, { perRow, gapX, gapY, indent }, reversed = false) {
  const least = boxes.length > perRow ? Math.min(0, indent) : 0;
  const lines = [];
  let width = 0;
  for (let from = 0; from < boxes.length; from += perRow) {
    const to = Math.min(boxes.length, from + perRow);
    width = Math.max(width, placeAcross(boxes, from, to, (from === 0 ? 0 : indent) - least, gapX));
    lines.push(lineAt(boxes, from, to));
  }
  let y = 0;
  for (const line of reversed ? [...lines].reverse() : lines) {
    for (let i = line.from; i < line.to; i++) boxes[i].y = y + offsetIn(line, boxes[i], reversed);
    y += line.h + gapY;
  }
  return [width, boxes.length > 0 ? y - gapY : 0];
}
function placeAcross(boxes, from, to, x, gapX) {
  let at = x;
  for (let i = from; i < to; i++) {
    const box = boxes[i];
    box.x = at;
    at += box.w + (i + 1 < to ? Math.max(gapX, box.gapAfter ?? 0) : 0);
  }
  return at;
}
function offsetIn(line, box, reversed) {
  if (line.middle !== void 0) return line.middle - middleOf(box);
  return reversed ? line.h - box.h : 0;
}
function columns(boxes, layout) {
  const swapped = boxes.map((box) => ({ x: box.y, y: box.x, w: box.h, h: box.w }));
  const [height, width] = horizontal(swapped, {
    ...layout,
    gapX: layout.gapY,
    gapY: layout.gapX
  });
  boxes.forEach((box, i) => {
    box.x = swapped[i].y;
    box.y = swapped[i].x;
  });
  return [width, height];
}
function mirror(boxes, [width]) {
  for (const box of boxes) box.x = width - box.x - box.w;
}
function placeGrid(order, s, header2) {
  const offsets = /* @__PURE__ */ new Map();
  for (let i = order.length - 1; i >= 0; i--) sizeGroup(order[i], s, header2, offsets);
  for (const group2 of order) {
    const top = group2.index < 0;
    const left = group2.x + (top ? 0 : s.pad);
    const first = group2.y + (top ? 0 : group2.head + s.pad);
    const at = offsets.get(group2);
    for (const node of group2.nodes) {
      node.x += left + at.nodesX;
      node.y += first + at.nodesY;
    }
    for (const kid of group2.kids) {
      kid.x += left + at.kidsX;
      kid.y += first + at.kidsY;
      kid.depth = group2.depth + 1;
    }
  }
}
function sizeGroup(group2, s, header2, offsets) {
  const flow = flowOf(group2);
  const [gridW, gridH] = rows(
    group2.nodes,
    { perRow: s.shapeInRow, gapX: s.shapeGapX, gapY: s.shapeGapY, indent: s.nextLinePaddingX },
    flow
  );
  const [kidsW, kidsH] = rows(
    group2.kids,
    { perRow: s.boundaryInRow, gapX: s.groupGapX, gapY: s.groupGapY, indent: 0 },
    flow
  );
  const gap = flow.columns ? s.groupGapX : s.groupGapY;
  const nodesSize = flow.columns ? gridW : gridH;
  const kidsSize = flow.columns ? kidsW : kidsH;
  const between = nodesSize > 0 && kidsSize > 0 ? gap : 0;
  offsets.set(group2, partOffsets(flow, nodesSize + between, kidsSize + between));
  const contentW = flow.columns ? gridW + between + kidsW : Math.max(gridW, kidsW);
  if (group2.index < 0) {
    group2.w = contentW;
    group2.h = flow.columns ? Math.max(gridH, kidsH) : gridH + between + kidsH;
    return;
  }
  header2(group2, contentW);
  group2.w = Math.max(contentW + 2 * s.pad, group2.headW + 2 * s.headPadX);
  group2.h = flow.columns ? group2.head + s.pad + Math.max(gridH, kidsH) + s.pad : group2.head + s.pad + gridH + between + kidsH + s.pad;
}
function partOffsets(flow, afterNodes, afterKids) {
  const [nodes, kids] = flow.reversed ? [afterKids, 0] : [0, afterNodes];
  return flow.columns ? { nodesX: nodes, nodesY: 0, kidsX: kids, kidsY: 0 } : { nodesX: 0, nodesY: nodes, kidsX: 0, kidsY: kids };
}

// diagram-c4/src/layout/channels.ts
var WAYS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1]
];
var wayOf = (dx, dy) => WAYS.findIndex(([x, y]) => x === dx && y === dy);
function lanesOf(edges, ports) {
  const sorted = [...new Set(edges)].sort((p, q) => p - q);
  const out = new Set(ports);
  if (sorted.length) {
    out.add(sorted[0] - C4_METRICS.lane);
    out.add(sorted[sorted.length - 1] + C4_METRICS.lane);
  }
  for (let i = 1; i < sorted.length; i++) out.add((sorted[i - 1] + sorted[i]) / 2);
  return [...out].sort((p, q) => p - q);
}
function lowerBound(list, v, past = false) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (list[mid] < v || past && list[mid] === v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
var Heap = class {
  items = [];
  seq = 0;
  get size() {
    return this.items.length;
  }
  push(cost, state) {
    const items = this.items;
    items.push([cost, this.seq++, state]);
    let i = items.length - 1;
    while (i > 0) {
      const up = i - 1 >> 1;
      if (!before(items[i], items[up])) break;
      [items[i], items[up]] = [items[up], items[i]];
      i = up;
    }
  }
  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length) {
      items[0] = last;
      let i = 0;
      for (; ; ) {
        const l = 2 * i + 1;
        const r = l + 1;
        let least = i;
        if (l < items.length && before(items[l], items[least])) least = l;
        if (r < items.length && before(items[r], items[least])) least = r;
        if (least === i) break;
        [items[i], items[least]] = [items[least], items[i]];
        i = least;
      }
    }
    return [top[0], top[2]];
  }
};
var before = (p, q) => p[0] < q[0] || p[0] === q[0] && p[1] < q[1];
function mark(count, stretches, [along, other], index, work) {
  work.charge(stretches.length / 3);
  for (let k = 0; k < stretches.length; k += 3) {
    const j = lowerBound(other, stretches[k]) - 1;
    if (j < 0 || j + 1 >= other.length) continue;
    const i1 = lowerBound(along, stretches[k + 2]);
    for (let i = lowerBound(along, stretches[k + 1], true); i < i1; i++) count[index(i, j)]++;
  }
}
function gridOf({ starts, ends, blocks, taken }, work) {
  const ports = [...starts, ...ends];
  const xs = lanesOf(
    blocks.flatMap((b) => [b.x, b.x + b.width]),
    ports.map((p) => p.x)
  );
  const ys = lanesOf(
    blocks.flatMap((b) => [b.y, b.y + b.height]),
    ports.map((p) => p.y)
  );
  work.charge(xs.length * ys.length + blocks.length);
  if (work.done) return void 0;
  const blocked = new Uint8Array(xs.length * ys.length);
  for (const b of blocks) {
    const i1 = lowerBound(xs, b.x + b.width, true);
    const j0 = lowerBound(ys, b.y);
    const j1 = lowerBound(ys, b.y + b.height, true);
    for (let i = lowerBound(xs, b.x); i < i1; i++)
      for (let j = j0; j < j1; j++) blocked[i * ys.length + j] = 1;
  }
  for (const p of ports) blocked[lowerBound(xs, p.x) * ys.length + lowerBound(ys, p.y)] = 0;
  const ny = ys.length;
  const down = new Uint16Array(blocked.length);
  const across3 = new Uint16Array(blocked.length);
  mark(down, taken.level, [xs, ys], (i, j) => i * ny + j, work);
  mark(across3, taken.upright, [ys, xs], (j, i) => i * ny + j, work);
  return { xs, ys, blocked, down, across: across3 };
}
function walk(state, from) {
  const out = [];
  for (let s = state; s >= 0; s = from[s]) out.push(s >> 2);
  return out.reverse();
}
function cornersOf(nodes, { xs, ys }) {
  const at = nodes.map((n) => [xs[Math.floor(n / ys.length)], ys[n % ys.length]]);
  const out = [];
  at.forEach(([x, y], k) => {
    const prev = at[k - 1];
    const next = at[k + 1];
    if (prev && next && (prev[0] === x && x === next[0] || prev[1] === y && y === next[1]))
      return;
    out.push(x, y);
  });
  return out;
}
function relax({ grid, best, from, heap }, state, cost) {
  const { xs, ys, blocked, down, across: across3 } = grid;
  const ny = ys.length;
  const n = state >> 2;
  const way = state & 3;
  const i = Math.floor(n / ny);
  const j = n % ny;
  WAYS.forEach(([dx, dy], next) => {
    const ni = i + dx;
    const nj = j + dy;
    if (next === (way ^ 1) || ni < 0 || nj < 0 || ni >= xs.length || nj >= ny) return;
    const m = ni * ny + nj;
    if (blocked[m]) return;
    const bend = next === way ? 0 : C4_METRICS.channelBend;
    const cut = dx ? across3[Math.min(i, ni) * ny + j] : down[i * ny + Math.min(j, nj)];
    const total = cost + Math.abs(xs[ni] - xs[i]) + Math.abs(ys[nj] - ys[j]) + bend + cut * C4_METRICS.channelCrossing;
    const t = m * 4 + next;
    if (total < best[t]) {
      best[t] = total;
      from[t] = state;
      heap.push(total, t);
    }
  });
}
function channelPath(ground, work) {
  const { starts, ends } = ground;
  const grid = gridOf(ground, work);
  if (!grid) return void 0;
  const ny = grid.ys.length;
  const node = (p) => lowerBound(grid.xs, p.x) * ny + lowerBound(grid.ys, p.y);
  const best = new Float64Array(grid.xs.length * ny * 4).fill(Infinity);
  const search = {
    grid,
    best,
    from: new Int32Array(best.length).fill(-1),
    heap: new Heap()
  };
  for (const p of starts) {
    const s = node(p) * 4 + wayOf(p.dx, p.dy);
    best[s] = 0;
    search.heap.push(0, s);
  }
  const goal = /* @__PURE__ */ new Map();
  ends.forEach((p, k) => goal.set(node(p) * 4 + wayOf(-p.dx, -p.dy), k));
  while (search.heap.size) {
    work.charge(1);
    if (work.done) return void 0;
    const [cost, state] = search.heap.pop();
    if (cost > best[state]) continue;
    const end = goal.get(state);
    if (end === void 0) {
      relax(search, state, cost);
      continue;
    }
    const nodes = walk(state, search.from);
    const start = starts.findIndex((p) => node(p) === nodes[0]);
    return { points: cornersOf(nodes, grid), start, end };
  }
  return void 0;
}

// diagram-c4/src/layout/route.ts
function crosses(points, box) {
  for (let i = 2; i < points.length; i += 2) {
    const px = points[i - 2];
    const py = points[i - 1];
    if (hitRect(box, { x: px, y: py }, { x: points[i] - px, y: points[i + 1] - py }) <= 1)
      return true;
  }
  return false;
}
function lineOf(points, controls) {
  if (!controls || controls.length < 4) return [...points];
  return [points[0], points[1], ...controls, points[2], points[3]];
}
function contains(outer, inner) {
  return outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.width >= inner.x + inner.width && outer.y + outer.height >= inner.y + inner.height;
}
var cx = (b) => b.x + b.width / 2;
var cy = (b) => b.y + b.height / 2;
function nearestSide(outer, inner) {
  const left = inner.x - outer.x;
  const right = outer.x + outer.width - inner.x - inner.width;
  const top = inner.y - outer.y;
  const bottom = outer.y + outer.height - inner.y - inner.height;
  const least = Math.min(left, right, top, bottom);
  if (least === left || least === right)
    return [least === left ? outer.x : outer.x + outer.width, cy(inner)];
  return [cx(inner), least === bottom ? outer.y + outer.height : outer.y];
}
function unitNormal([px, py, qx, qy]) {
  const len = Math.hypot(qx - px, qy - py) || 1;
  return { x: -(qy - py) / len, y: (qx - px) / len };
}
function nestedLine(outer, inner, down, shift) {
  const [ox, oy] = nearestSide(outer, inner);
  const n = unitNormal([ox, oy, cx(inner), cy(inner)]);
  const s = down ? shift : -shift;
  const [sx, sy] = [ox + n.x * s, oy + n.y * s];
  const [ix, iy] = [cx(inner) + n.x * s, cy(inner) + n.y * s];
  const t = Math.min(hit(inner, { x: sx, y: sy }, { x: ix, y: iy }), 1);
  const mx = sx + (ix - sx) * t;
  const my = sy + (iy - sy) * t;
  return down ? [sx, sy, mx, my] : [mx, my, sx, sy];
}
function baseLine(outlineA, outlineB) {
  const a = portBox(outlineA);
  const b = portBox(outlineB);
  const x0 = Math.max(a.x, b.x);
  const x1 = Math.min(a.x + a.width, b.x + b.width);
  const y0 = Math.max(a.y, b.y);
  const y1 = Math.min(a.y + a.height, b.y + b.height);
  if (x0 < x1) return [(x0 + x1) / 2, cy(a), (x0 + x1) / 2, cy(b)];
  if (y0 < y1) return [cx(a), (y0 + y1) / 2, cx(b), (y0 + y1) / 2];
  return [cx(a), cy(a), cx(b), cy(b)];
}
function apartLine(a, b, shift) {
  let [px, py, qx, qy] = baseLine(a, b);
  const len = Math.hypot(qx - px, qy - py) || 1;
  const nx = -(qy - py) / len * shift;
  const ny = (qx - px) / len * shift;
  let ta = hit(a, { x: qx + nx, y: qy + ny }, { x: px + nx, y: py + ny });
  let tb = hit(b, { x: px + nx, y: py + ny }, { x: qx + nx, y: qy + ny });
  if (ta <= 1 && tb <= 1) {
    px += nx;
    py += ny;
    qx += nx;
    qy += ny;
  } else {
    [px, py, qx, qy] = [cx(a), cy(a), cx(b), cy(b)];
    ta = Math.min(hit(a, { x: qx, y: qy }, { x: px, y: py }), 1);
    tb = Math.min(hit(b, { x: px, y: py }, { x: qx, y: qy }), 1);
  }
  return [qx + (px - qx) * ta, qy + (py - qy) * ta, px + (qx - px) * tb, py + (qy - py) * tb];
}
function connect(a, b, shift) {
  const down = contains(a, b);
  if (down || contains(b, a)) return nestedLine(down ? a : b, down ? b : a, down, shift);
  return apartLine(a, b, shift);
}
function pairRoom(a, b) {
  const down = contains(a, b);
  if (down || contains(b, a)) {
    const inner = down ? b : a;
    const middle = { x: cx(inner), y: cy(inner) };
    const [ox, oy] = nearestSide(down ? a : b, inner);
    const n2 = unitNormal([ox, oy, middle.x, middle.y]);
    return Math.max(0, Math.min(...insideAlong(inner, middle, n2)) - C4_METRICS.portInset);
  }
  const line = baseLine(a, b);
  const n = unitNormal(line);
  const reach2 = Math.min(
    ...insideAlong(portBox(a), { x: line[0], y: line[1] }, n),
    ...insideAlong(portBox(b), { x: line[2], y: line[3] }, n)
  );
  return Math.max(0, reach2 - C4_METRICS.portInset);
}
var SIDE = { left: 0, right: 1, top: 2, bottom: 3 };
var Work = class {
  constructor(budget) {
    this.budget = budget;
  }
  spent = 0;
  charge(n) {
    this.spent += n;
  }
  get done() {
    return this.spent >= this.budget;
  }
};
var Lanes = class _Lanes {
  constructor(work) {
    this.work = work;
  }
  upright = [];
  level = [];
  frames = [[], []];
  taken = /* @__PURE__ */ new Map();
  /** How far the lanes are filled, and the claims on the two ends of the next route. */
  mark(ends) {
    return {
      upright: this.upright.length,
      level: this.level.length,
      claims: ends.map((box) => [box, this.taken.get(box)?.length ?? 0])
    };
  }
  /** A copy of the lanes as they stood at `mark`, to try another way for the same relation. */
  fork({ upright, level, claims }) {
    const out = new _Lanes(this.work);
    out.upright = this.upright.slice(0, upright);
    out.level = this.level.slice(0, level);
    out.frames = this.frames;
    out.taken = new Map(this.taken);
    for (const [box, length] of claims)
      out.taken.set(box, this.taken.get(box)?.slice(0, length) ?? []);
    this.work.charge((upright + level) / 3 + this.taken.size);
    return out;
  }
  /** Takes on what a fork of these lanes ended up with. */
  adopt(fork) {
    this.upright = fork.upright;
    this.level = fork.level;
    this.taken = fork.taken;
  }
  free(upright, at, a0, a1) {
    const lo = Math.min(a0, a1);
    const hi = Math.max(a0, a1);
    const near = (list, gap) => {
      this.work.charge(list.length / 3);
      for (let i = 0; i < list.length; i += 3)
        if (Math.abs(list[i] - at) < gap && list[i + 1] < hi && list[i + 2] > lo) return true;
      return false;
    };
    return !near(upright ? this.upright : this.level, C4_METRICS.near) && !near(this.frames[upright ? 0 : 1], C4_METRICS.frameNear);
  }
  /** Whether no upright or level stretch of a path takes another route's lane. */
  freePath(points) {
    for (let i = 2; i < points.length; i += 2) {
      const [px, py, qx, qy] = [points[i - 2], points[i - 1], points[i], points[i + 1]];
      const clear = px === qx ? this.free(true, px, py, qy) : py !== qy || this.free(false, py, px, qx);
      if (!clear) return false;
    }
    return true;
  }
  crossings(points) {
    let count = 0;
    for (let i = 2; i < points.length; i += 2) {
      const upright = points[i] === points[i - 2];
      const at = upright ? points[i] : points[i + 1];
      const lo = Math.min(
        upright ? points[i - 1] : points[i - 2],
        upright ? points[i + 1] : points[i]
      );
      const hi = Math.max(
        upright ? points[i - 1] : points[i - 2],
        upright ? points[i + 1] : points[i]
      );
      const list = upright ? this.level : this.upright;
      this.work.charge(list.length / 3);
      for (let j = 0; j < list.length; j += 3)
        if (list[j] > lo && list[j] < hi && list[j + 1] < at && list[j + 2] > at) count++;
    }
    return count;
  }
  frame(box) {
    const { x, y, width: w, height: h } = box;
    this.frames[0].push(x, y, y + h, x + w, y, y + h);
    this.frames[1].push(y, x, x + w, y + h, x, x + w);
  }
  take(points) {
    for (let i = 2; i < points.length; i += 2) {
      if (points[i] === points[i - 2])
        this.upright.push(
          points[i],
          Math.min(points[i - 1], points[i + 1]),
          Math.max(points[i - 1], points[i + 1])
        );
      else if (points[i + 1] === points[i - 1])
        this.level.push(
          points[i + 1],
          Math.min(points[i - 2], points[i]),
          Math.max(points[i - 2], points[i])
        );
    }
  }
  /**
   * Where on one side of a shape a line can leave or arrive, between lo and hi: the places clear
   * of the lines already there, nearest `want` first.
   */
  ports(box, side, want, [lo, hi]) {
    const used = this.taken.get(box) ?? [];
    const out = [];
    for (let k = 0; k < C4_METRICS.portTries && out.length < C4_METRICS.portCandidates; k++) {
      const at = want + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.portStep;
      if (at < lo || at > hi) continue;
      let clear = true;
      for (let i = 0; i < used.length; i += 2)
        if (used[i] === side && Math.abs(used[i + 1] - at) < C4_METRICS.portStep) clear = false;
      if (clear) out.push(at);
    }
    return out.length ? out : [want];
  }
  /** The stretches taken so far (`./channels.ts`'s `Taken`). */
  get stretches() {
    return { upright: this.upright, level: this.level };
  }
  claim(box, side, at) {
    const used = this.taken.get(box);
    if (used) used.push(side, at);
    else this.taken.set(box, [side, at]);
  }
};
function clearOf(points, others, [a, b], work) {
  work.charge(others.length);
  for (const o of others) if (o !== a && o !== b && crosses(points, sidesOf(o))) return false;
  return true;
}
function manhattan(points) {
  let length = 0;
  for (let i = 2; i < points.length; i += 2)
    length += Math.abs(points[i] - points[i - 2]) + Math.abs(points[i + 1] - points[i - 1]);
  return length;
}
function keepsApart(points, boxes, work) {
  work.charge(boxes.length);
  return boxes.every((box) => {
    const { x0, y0, x1, y1 } = sidesOf(box);
    for (let i = 2; i < points.length; i += 2) {
      const [px, py, qx, qy] = [points[i - 2], points[i - 1], points[i], points[i + 1]];
      const dx = Math.max(x0 - Math.max(px, qx), 0, Math.min(px, qx) - x1);
      const dy = Math.max(y0 - Math.max(py, qy), 0, Math.min(py, qy) - y1);
      if (Math.hypot(dx, dy) < C4_METRICS.near) return false;
    }
    return true;
  });
}
function bent(points, along, label) {
  const n = points.length;
  return {
    kind: "bent",
    points,
    sdx: -Math.sign(points[2] - points[0]),
    sdy: -Math.sign(points[3] - points[1]),
    edx: Math.sign(points[n - 2] - points[n - 4]),
    edy: Math.sign(points[n - 1] - points[n - 3]),
    x0: points[along],
    y0: points[along + 1],
    x1: points[along + 2],
    y1: points[along + 3],
    nx: 0,
    ny: 0,
    lean: 0,
    room: C4_METRICS.wide,
    ...label
  };
}
function across(lo, hi) {
  const out = [];
  const mid = (lo + hi) / 2;
  const step = Math.max(C4_METRICS.laneStep, (hi - lo) / C4_METRICS.laneSplit);
  for (let k = 0; k < C4_METRICS.acrossTries; k++) {
    const at = mid + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * step;
    if (at >= lo + C4_METRICS.near && at <= hi - C4_METRICS.near) out.push(at);
  }
  return out;
}
function portsOn(lanes, box, side, want) {
  const upright = side === SIDE.left || side === SIDE.right;
  const port = upright ? portBox(box) : box;
  const lo = upright ? port.y + C4_METRICS.portInset : port.x + C4_METRICS.portInset;
  const hi = upright ? port.y + port.height - C4_METRICS.portInset : port.x + port.width - C4_METRICS.portInset;
  return lanes.ports(box, side, Math.min(hi, Math.max(lo, want)), [lo, hi]);
}
function elbow(a, b, others, lanes) {
  const ax = cx(a);
  const ay = cy(a);
  const bx = cx(b);
  const by = cy(b);
  let best;
  const rest = others.filter((o) => o !== a && o !== b);
  let apart = true;
  const consider = (points2, upright2, sides2) => {
    if (lanes.work.done) return;
    if (!clearOf(points2, others, [a, b], lanes.work)) return;
    if (!lanes.freePath(points2) || apart && !keepsApart(points2, rest, lanes.work)) return;
    const cost = lanes.crossings(points2) * C4_METRICS.elbowCrossingCost + manhattan(points2);
    if (!best || cost < best.cost) best = { points: points2, cost, upright: upright2, sides: sides2 };
  };
  const search = (ports0, ports1, lanesAcross, tryLane) => {
    for (const p0 of ports0)
      for (const p1 of ports1) {
        const before2 = best;
        for (const lane of lanesAcross) {
          tryLane(p0, p1, lane);
          if (best !== before2) return;
        }
      }
  };
  const sideToSide = () => {
    const right = bx > ax;
    const down = Math.sign(by - ay);
    const sides2 = right ? [SIDE.right, SIDE.left] : [SIDE.left, SIDE.right];
    search(
      portsOn(lanes, a, sides2[0], ay + down * a.height / 4),
      portsOn(lanes, b, sides2[1], by - down * b.height / 4),
      across(right ? a.x + a.width : b.x + b.width, right ? b.x : a.x),
      (y0, y1, lane) => {
        const x0 = lane + (ax - lane) * Math.min(hit(a, { x: lane, y: y0 }, { x: ax, y: y0 }), 1);
        const x1 = lane + (bx - lane) * Math.min(hit(b, { x: lane, y: y1 }, { x: bx, y: y1 }), 1);
        consider([x0, y0, lane, y0, lane, y1, x1, y1], true, sides2);
      }
    );
  };
  const topToBottom = () => {
    const below = by > ay;
    const sideways = Math.sign(bx - ax);
    const sides2 = below ? [SIDE.bottom, SIDE.top] : [SIDE.top, SIDE.bottom];
    search(
      portsOn(lanes, a, sides2[0], ax + sideways * a.width / 4),
      portsOn(lanes, b, sides2[1], bx - sideways * b.width / 4),
      across(below ? a.y + a.height : b.y + b.height, below ? b.y : a.y),
      (x0, x1, lane) => {
        const y0 = lane + (ay - lane) * Math.min(hit(a, { x: x0, y: lane }, { x: x0, y: ay }), 1);
        const y1 = lane + (by - lane) * Math.min(hit(b, { x: x1, y: lane }, { x: x1, y: by }), 1);
        consider([x0, y0, x0, lane, x1, lane, x1, y1], false, sides2);
      }
    );
  };
  const sweep = () => {
    if (a.x + a.width <= b.x || b.x + b.width <= a.x) sideToSide();
    if (a.y + a.height <= b.y || b.y + b.height <= a.y) topToBottom();
  };
  sweep();
  if (!best) {
    apart = false;
    sweep();
  }
  if (!best) return void 0;
  const { points, upright, sides } = best;
  lanes.take(points);
  lanes.claim(a, sides[0], upright ? points[1] : points[0]);
  lanes.claim(b, sides[1], upright ? points[7] : points[6]);
  return bent(points, 2, { room: upright ? C4_METRICS.narrow : C4_METRICS.wide });
}
var ONE_LOOP = { nth: 0, count: 1 };
function loopStretch(a, count) {
  if (count === 1) return [cy(a), Math.max(0, a.height / 2 - C4_METRICS.loopSpreadInset)];
  const at = { x: a.x + a.width - C4_METRICS.shapeRadius, y: cy(a) };
  const [up, down] = insideAlong(a, at, { x: 0, y: 1 });
  return [cy(a) + (down - up) / 2, Math.max(0, (up + down) / 2 - C4_METRICS.loopSpreadInset)];
}
function loop(a, { nth, count }) {
  const [middle, half] = loopStretch(a, count);
  const spread = Math.min(half / (2 * count - 1), C4_METRICS.loopSpread);
  const x = a.x + a.width;
  const y = middle + (4 * nth - 2 * (count - 1)) * spread;
  const far = x + C4_METRICS.loop;
  const endAt2 = (yy) => far + (cx(a) - far) * Math.min(hit(a, { x: far, y: yy }, { x: cx(a), y: yy }), 1);
  const sx = endAt2(y - spread);
  const ex = endAt2(y + spread);
  const len = Math.hypot(C4_METRICS.loop, spread) || 1;
  const ux = C4_METRICS.loop / len;
  const uy = spread / len;
  return {
    kind: "loop",
    points: [sx, y - spread, ex, y + spread],
    controls: [far, y - spread * 2, far, y + spread * 2],
    sdx: -ux,
    sdy: uy,
    edx: -ux,
    edy: -uy,
    x0: far + C4_METRICS.loopLabelGap,
    y0: y,
    x1: far + C4_METRICS.loopLabelGap,
    y1: y,
    nx: 1,
    ny: 0,
    lean: 0,
    room: C4_METRICS.loopRoom
  };
}
function route(a, b, options) {
  const { shift, others, headers = [], lanes } = options;
  if (a === b) return loop(a, options.loop ?? ONE_LOOP);
  const along = (blocks, on) => {
    const line = connect(a, b, shift);
    return (blocks && around({ a, b, others: blocks, lanes: on, line, shift })) ?? straight(line, shift, on);
  };
  const mark2 = lanes.mark([a, b]);
  const plain = along(others, lanes);
  if (!others || lanes.work.done || clearOf(plain.points, headers, [a, b], lanes.work))
    return plain;
  const trial = lanes.fork(mark2);
  const steered = along([...others, ...headers], trial);
  if (!steersClear(steered, [a, b], [others, headers], lanes.work)) return plain;
  lanes.adopt(trial);
  return steered;
}
function steersClear({ kind, points }, ends, [others, headers], work) {
  if (!clearOf(points, headers, ends, work) || !clearOf(points, others, ends, work)) return false;
  const rest = others.filter((o) => !ends.includes(o));
  return kind === "line" || keepsApart(points, rest, work);
}
function pastHeaders({ a, b, others, lanes, shift }, inTheWay) {
  if (shift !== 0 || others.some((o) => o.form !== "header" && inTheWay(o))) return void 0;
  const room = pairRoom(a, b);
  const rest = others.filter((o) => o !== a && o !== b);
  for (let k = 1; !lanes.work.done && Math.ceil(k / 2) * C4_METRICS.laneStep <= room; k++) {
    const line = connect(a, b, (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.laneStep);
    lanes.work.charge(rest.length);
    if (rest.every((o) => !crosses(line, grown(o, C4_METRICS.near))) && lanes.freePath(line)) return line;
  }
  return void 0;
}
function grown(box, by) {
  const { x0, y0, x1, y1 } = sidesOf(box);
  return { x0: x0 - by, y0: y0 - by, x1: x1 + by, y1: y1 + by };
}
function around({ a, b, others, lanes, line, shift }) {
  const [sx, sy, ex, ey] = line;
  const inTheWay = (o) => o !== a && o !== b && hitRect(sidesOf(o), { x: sx, y: sy }, { x: ex - sx, y: ey - sy }) <= 1;
  lanes.work.charge(others.length);
  if (contains(a, b) || contains(b, a) || !others.some(inTheWay)) return void 0;
  const past = pastHeaders({ a, b, others, lanes, line, shift }, inTheWay);
  if (past) return straight(past, 0, lanes);
  const upright = sx === ex;
  if (upright || sy === ey) return detour({ a, b, others, lanes, upright, line, inTheWay });
  return elbow(a, b, others, lanes) ?? channel(a, b, others, lanes);
}
function straight(line, shift, lanes) {
  const [sx, sy, ex, ey] = line;
  const len = Math.hypot(ex - sx, ey - sy) || 1;
  const dx = (ex - sx) / len;
  const dy = (ey - sy) / len;
  if (sx === ex || sy === ey) lanes.take([sx, sy, ex, ey]);
  return {
    kind: "line",
    points: [sx, sy, ex, ey],
    sdx: -dx,
    sdy: -dy,
    edx: dx,
    edy: dy,
    x0: sx,
    y0: sy,
    x1: ex,
    y1: ey,
    nx: Math.sign(shift) * -dy,
    ny: Math.sign(shift) * dx,
    lean: 0,
    room: Math.abs(dx) > Math.abs(dy) ? C4_METRICS.narrow : C4_METRICS.wide
  };
}
function detourSide(upright, forward) {
  if (upright) return forward ? SIDE.right : SIDE.left;
  return forward ? SIDE.bottom : SIDE.top;
}
function detour({ a, b, others, lanes, upright, line, inTheWay }) {
  const [sx, sy, ex, ey] = line;
  const laneOn = (forward2) => {
    let lane = forward2 ? -Infinity : Infinity;
    const widen = (box) => {
      const edge = upright ? box.x : box.y;
      lane = forward2 ? Math.max(lane, edge + (upright ? box.width : box.height)) : Math.min(lane, edge);
    };
    widen(a);
    widen(b);
    lanes.work.charge(others.length);
    for (const o of others) if (inTheWay(o)) widen(o);
    return lane;
  };
  const lo = upright ? Math.min(a.y, b.y) : Math.min(a.x, b.x);
  const hi = upright ? Math.max(a.y + a.height, b.y + b.height) : Math.max(a.x + a.width, b.x + b.width);
  const outside = (forward2, lane) => {
    lanes.work.charge(others.length);
    for (const o of others) {
      if (o === a || o === b) continue;
      const near = upright ? o.y < hi && o.y + o.height > lo : o.x < hi && o.x + o.width > lo;
      const start = upright ? o.x : o.y;
      const end = start + (upright ? o.width : o.height);
      if (near && (forward2 ? end > lane : start < lane)) return false;
    }
    return true;
  };
  const ax = cx(a);
  const ay = cy(a);
  const bx = cx(b);
  const by = cy(b);
  const towards = upright ? Math.sign(by - ay) : Math.sign(bx - ax);
  const along = (forward2) => {
    const lane = laneOn(forward2);
    const sign2 = forward2 ? 1 : -1;
    const side2 = detourSide(upright, forward2);
    const p02 = upright ? portsOn(lanes, a, side2, ay + towards * a.height / 4)[0] : portsOn(lanes, a, side2, ax + towards * a.width / 4)[0];
    const p12 = upright ? portsOn(lanes, b, side2, by - towards * b.height / 4)[0] : portsOn(lanes, b, side2, bx - towards * b.width / 4)[0];
    const pointsAt = (at) => {
      if (upright) {
        const x0 = at + (ax - at) * Math.min(hit(a, { x: at, y: p02 }, { x: ax, y: p02 }), 1);
        const x1 = at + (bx - at) * Math.min(hit(b, { x: at, y: p12 }, { x: bx, y: p12 }), 1);
        return [x0, p02, at, p02, at, p12, x1, p12];
      }
      const y0 = at + (ay - at) * Math.min(hit(a, { x: p02, y: at }, { x: p02, y: ay }), 1);
      const y1 = at + (by - at) * Math.min(hit(b, { x: p12, y: at }, { x: p12, y: by }), 1);
      return [p02, y0, p02, at, p12, at, p12, y1];
    };
    let points2 = pointsAt(lane + sign2 * C4_METRICS.lane);
    for (let k = 0; k <= C4_METRICS.laneTries; k++) {
      const at = lane + sign2 * (C4_METRICS.lane + k * C4_METRICS.laneStep);
      const tried = pointsAt(at);
      if (!clearOf(tried, others, [a, b], lanes.work)) continue;
      points2 = tried;
      if (lanes.free(upright, at, p02, p12)) return { points: points2, side: side2, p0: p02, p1: p12, step: k };
    }
    return { points: points2, side: side2, p0: p02, p1: p12, step: C4_METRICS.laneTries + 1 };
  };
  const natural = upright ? ey > sy : ex < sx;
  const out = outside(natural, laneOn(natural));
  const back = outside(!natural, laneOn(!natural));
  const first = along(natural);
  const other = out === back ? along(!natural) : void 0;
  const cost = (way) => lanes.crossings(way.points) * C4_METRICS.detourCrossingCost + way.step;
  let forward = natural;
  if (back && !out) forward = !natural;
  else if (other && cost(other) < cost(first)) forward = !natural;
  const { points, side, p0, p1 } = forward === natural ? first : other ?? along(!natural);
  const sign = forward ? 1 : -1;
  lanes.take(points);
  lanes.claim(a, side, p0);
  lanes.claim(b, side, p1);
  return bent(points, 2, upright ? { nx: sign, lean: C4_METRICS.lean, room: C4_METRICS.narrow } : { room: C4_METRICS.wide });
}
function portToward(lanes, box, side, to) {
  const sideways = side === SIDE.left || side === SIDE.right;
  const want = sideways ? cy(box) + Math.sign(cy(to) - cy(box)) * box.height / 4 : cx(box) + Math.sign(cx(to) - cx(box)) * box.width / 4;
  const at = portsOn(lanes, box, side, want)[0];
  if (side === SIDE.left) return { x: box.x, y: at, dx: -1, dy: 0, at };
  if (side === SIDE.right) return { x: box.x + box.width, y: at, dx: 1, dy: 0, at };
  if (side === SIDE.top) return { x: at, y: box.y, dx: 0, dy: -1, at };
  return { x: at, y: box.y + box.height, dx: 0, dy: 1, at };
}
function settle(path, others, ends, lanes) {
  let points = path;
  for (let i = 2; i + 4 < points.length; i += 2) {
    const upright = points[i] === points[i + 2];
    const c = upright ? 0 : 1;
    const at = points[i + c];
    const [s0, s1] = [points[i + 1 - c], points[i + 3 - c]];
    if (lanes.free(upright, at, s0, s1)) continue;
    for (let k = 1; k <= 2 * C4_METRICS.laneTries; k++) {
      const moved2 = at + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.laneStep;
      const tried = [...points];
      tried[i + c] = moved2;
      tried[i + 2 + c] = moved2;
      if (clearOf(tried, others, ends, lanes.work) && lanes.free(upright, moved2, s0, s1)) {
        points = tried;
        break;
      }
    }
  }
  return points;
}
function onOutline(box, port, px, py) {
  const qx = port.dx ? cx(box) : px;
  const qy = port.dx ? py : cy(box);
  const t = Math.min(hit(box, { x: px, y: py }, { x: qx, y: qy }), 1);
  return [px + (qx - px) * t, py + (qy - py) * t];
}
function channel(a, b, others, lanes) {
  const sides = [SIDE.left, SIDE.right, SIDE.top, SIDE.bottom];
  const starts = sides.map((side) => portToward(lanes, a, side, b));
  const ends = sides.map((side) => portToward(lanes, b, side, a));
  const blocks = [...others, ...[a, b].filter((o) => !others.includes(o))];
  const found = channelPath({ starts, ends, blocks, taken: lanes.stretches }, lanes.work);
  if (!found) return void 0;
  const points = settle(found.points, others, [a, b], lanes);
  const n = points.length;
  const start = starts[found.start];
  const end = ends[found.end];
  [points[0], points[1]] = onOutline(a, start, points[2], points[3]);
  [points[n - 2], points[n - 1]] = onOutline(b, end, points[n - 4], points[n - 3]);
  if (!clearOf(points, others, [a, b], lanes.work)) return void 0;
  lanes.take(points);
  lanes.claim(a, sides[found.start], start.at);
  lanes.claim(b, sides[found.end], end.at);
  let along = n > 6 ? 2 : 0;
  const length = (i) => Math.abs(points[i + 2] - points[i]) + Math.abs(points[i + 3] - points[i + 1]);
  for (let i = along; i + (n > 6 ? 6 : 4) <= n; i += 2) if (length(i) > length(along)) along = i;
  return bent(points, along, { room: points[along] === points[along + 2] ? C4_METRICS.narrow : C4_METRICS.wide });
}
function pointsOf(flat) {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push({ x: flat[i], y: flat[i + 1] });
  return out;
}

// diagram-c4/src/layout/pairs.ts
function stackOf(count, room, tagStep) {
  const span = Math.max(0, count - 1) * tagStep;
  if (span <= 2 * room) return "column";
  return span / 2 <= 2 * room ? "stagger" : "squeezed";
}
function pairPlaces(drawn) {
  const groups = /* @__PURE__ */ new Map();
  const places = drawn.map(({ a, b, tagStep = 0 }) => {
    let g = groups.get(a)?.get(b) ?? groups.get(b)?.get(a);
    if (!g) {
      g = { a, b, count: 0, tagStep: 0 };
      let ends = groups.get(a);
      if (!ends) groups.set(a, ends = /* @__PURE__ */ new Map());
      ends.set(b, g);
    }
    g.tagStep = Math.max(g.tagStep, tagStep);
    return [g, g.count++];
  });
  return drawn.map(({ a }, k) => {
    const [g, nth] = places[k];
    if (g.a === g.b) return { shift: 0, loop: { nth, count: g.count } };
    if (g.count < 2) return { shift: 0 };
    return placeIn(g, nth, a);
  });
}
function placeIn(g, nth, a) {
  const tagged = g.tagStep > 0 && across2(g.a, g.b);
  g.step ??= Math.min(
    Math.max(2 * C4_METRICS.pairShift, tagged ? g.tagStep : 0),
    2 * pairRoom(g.a, g.b) / (g.count - 1)
  );
  const side = ((g.count - 1) / 2 - nth) * g.step;
  const shift = a === g.a ? side : -side;
  return tagged ? { shift, ...tagPlace(g, nth, a) } : { shift };
}
function tagPlace(g, nth, a) {
  const step = g.step;
  if (step < g.tagStep / 2) return { tagged: true };
  if (step >= g.tagStep) return { tagged: true, spaced: true };
  const atFirst = nth % 2 === 0;
  return { tagged: true, spaced: true, stagger: atFirst === (a === g.a) ? "start" : "end" };
}
var contains2 = (outer, inner) => outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.width >= inner.x + inner.width && outer.y + outer.height >= inner.y + inner.height;
function across2(a, b) {
  if (contains2(a, b) || contains2(b, a)) return false;
  const dx = b.x + b.width / 2 - (a.x + a.width / 2);
  const dy = b.y + b.height / 2 - (a.y + a.height / 2);
  return Math.abs(dx) > Math.abs(dy);
}

// diagram-c4/src/label-text.ts
function fieldText(item, field, value) {
  if (value === void 0) return void 0;
  return item.markdown?.includes(field) ? { text: value.slice(1, -1), markdown: true } : { text: value };
}
var joinTexts = (parts) => ({ line: parts });
var fixedText = (text) => ({ line: [text] });
var writtenText = (t) => "line" in t ? t.line.map((p) => typeof p === "string" ? p : p.text).join("") : t.text;
var RE_MARKDOWN_CHAR = /[*_`\\]/g;
var REFERENCE = {
  "*": "&#42;",
  _: "&#95;",
  "`": "&#96;",
  "\\": "&#92;"
};
var escaped = (text) => text.replace(RE_MARKDOWN_CHAR, (c) => REFERENCE[c] ?? c);
function readText(t, read) {
  const parts = "line" in t ? t.line : [t];
  const sources = parts.map((p) => typeof p === "string" ? p : read(p));
  const markdown = sources.some((s) => typeof s !== "string" && s.markup === "markdown");
  let text = "";
  for (const s of sources) {
    if (typeof s === "string") text += markdown ? escaped(s) : s;
    else text += markdown && s.markup !== "markdown" ? escaped(s.text) : s.text;
  }
  return { text, markup: markdown ? "markdown" : "plain" };
}

// diagram-c4/src/layout/labels.ts
function relationLabelText(model, rel2, index) {
  const label = fieldText(rel2, "label", rel2.label) ?? { text: "" };
  return model.c4Type === "C4Dynamic" ? joinTexts([`${index + 1}: `, label]) : label;
}
function relationTechnText(rel2) {
  const techn = fieldText(rel2, "techn", rel2.techn);
  return techn?.text ? joinTexts(["[", techn, "]"]) : void 0;
}
var Taken = class {
  constructor(work) {
    this.work = work;
  }
  boxes = [];
  add(x0, y0, x1, y1) {
    this.boxes.push(x0, y0, x1, y1);
  }
  /** A square of half side `r` about (x, y). */
  around(x, y, r) {
    this.add(x - r, y - r, x + r, y + r);
  }
  /**
   * A boundary frame's border (D746): its four sides, each a strip `half` either side of the
   * dashed line, so that a label keeps off the border but may sit inside the frame or outside it.
   */
  border({ x, y, width, height }, half) {
    const [x1, y1] = [x + width, y + height];
    this.add(x - half, y - half, x1 + half, y + half);
    this.add(x - half, y1 - half, x1 + half, y1 + half);
    this.add(x - half, y + half, x + half, y1 - half);
    this.add(x1 - half, y + half, x1 + half, y1 - half);
  }
  /** The area of the box x0, y0, x1, y1 that is taken. */
  covered(x0, y0, x1, y1) {
    const t = this.boxes;
    this.work.charge(t.length / 4);
    let area = 0;
    for (let i = 0; i < t.length; i += 4) {
      const w = Math.min(x1, t[i + 2]) - Math.max(x0, t[i]);
      if (w <= 0) continue;
      const h = Math.min(y1, t[i + 3]) - Math.max(y0, t[i + 1]);
      if (h > 0) area += w * h;
    }
    return area;
  }
};
var Lines = class {
  constructor(work) {
    this.work = work;
  }
  runs = [];
  owners = [];
  /** The polyline (x, y pairs) of relation `owner`. */
  add(owner, line) {
    for (let i = 2; i < line.length; i += 2) {
      this.runs.push(line[i - 2], line[i - 1], line[i], line[i + 1]);
      this.owners.push(owner);
    }
  }
  /** How many stretches of relations other than `own` clip the box x0, y0, x1, y1 (Liang–Barsky). */
  through(own, x0, y0, x1, y1) {
    const t = this.runs;
    this.work.charge(this.owners.length);
    const box = { x0, y0, x1, y1 };
    let count = 0;
    for (let k = 0; k < this.owners.length; k++) {
      if (this.owners[k] === own) continue;
      const i = 4 * k;
      const p = { x: t[i], y: t[i + 1] };
      if (hitRect(box, p, { x: t[i + 2] - p.x, y: t[i + 3] - p.y }) <= 1) count++;
    }
    return count;
  }
};
var offset = (v) => v ? Math.max(-C4_METRICS.maxOffset, Math.min(C4_METRICS.maxOffset, v)) : 0;
function keepOff(keep, { x0, y0, x1, y1 }) {
  if (!keep) return;
  keep.taken.add(x0, y0, x1, y1);
  if (keep.tags) keep.blocked.add(x0, y0, x1, y1);
}
function forbidden(keep, box) {
  const [rest, border] = forbiddenParts(keep, box);
  return rest + border;
}
function forbiddenParts(keep, { x0, y0, x1, y1 }) {
  const border = keep.borders?.covered(x0, y0, x1, y1) ?? 0;
  let area = keep.blocked.covered(x0, y0, x1, y1);
  const h = keep.heads;
  keep.work.charge(h.length / 2);
  for (let i = 0; i < h.length; i += 2) {
    const w = Math.min(x1, h[i] + C4_METRICS.arrow) - Math.max(x0, h[i] - C4_METRICS.arrow);
    const t = Math.min(y1, h[i + 1] + C4_METRICS.arrow) - Math.max(y0, h[i + 1] - C4_METRICS.arrow);
    if (w > 0 && t > 0) area += w * t;
  }
  return [area, border];
}
var widthOf = (m) => m?.text.width ?? 0;
var heightOf = (m) => m?.text.height ?? 0;
function measureLabel({ model, config, fonts, measure, labelRoom }, rel2, index, room) {
  const wrap = config.wrapAll ? room : Infinity;
  const label = measure(relationLabelText(model, rel2, index), fonts.message, wrap, 0, "edge");
  const techn = measure(relationTechnText(rel2), fonts.message, wrap, Style.Italic, "edge");
  if (!label && !techn) return void 0;
  return {
    label,
    techn,
    lw: Math.max(widthOf(label), widthOf(techn)) + labelRoom.x,
    lh: heightOf(label) + heightOf(techn) + labelRoom.y
  };
}
function placeLabel({ rel: rel2, index, r, input, keep, place }) {
  const measured = measureLabel(input, rel2, index, r.room);
  if (!measured) return { cx: r.x0, top: r.y0, lw: 0, lh: 0 };
  const { label, techn, lw, lh } = measured;
  const { at, dx, dy, crowded } = spotOf({ rel: rel2, r, lw, lh, keep, place, tags: input.tags });
  const cx2 = r.x0 + (r.x1 - r.x0) * at + dx;
  const top = r.y0 + (r.y1 - r.y0) * at + dy - lh / 2;
  keepOff(keep, { x0: cx2 - lw / 2, y0: top, x1: cx2 + lw / 2, y1: top + lh });
  return {
    ...label ? { label } : {},
    ...techn ? { techn } : {},
    cx: cx2,
    top,
    lw,
    lh,
    ...crowded ? { crowded: true } : {}
  };
}
function spotOf({ rel: rel2, r, lw, lh, keep, place, tags }) {
  const beside = Math.abs(r.nx) * (lw / 2) + Math.abs(r.ny) * (lh / 2) + C4_METRICS.besideGap;
  const aside = r.lean ? Math.max(0, Math.min(r.lean, beside - C4_METRICS.leanSlack)) : beside;
  const online = [r.nx * aside, r.ny * aside];
  const given = [
    online[0] + offset(rel2.offsetX),
    online[1] + offset(rel2.offsetY)
  ];
  if (!keep) return { at: C4_METRICS.slide[0], dx: given[0], dy: given[1], crowded: false };
  const spot = staggeredSpot(r, lw, lh, keep, staggerEnd(rel2, place)) ?? acrossBorders({ r, lw, lh, given, online, keep });
  return crowdedAt(rel2, place, r, boxOf(r, spot, lw, lh), tags) ? { ...spot, crowded: true } : spot;
}
function acrossBorders(input) {
  const [spot, across3] = clearest(input);
  const reach2 = Math.min(input.lw, input.lh) / 2;
  const off = awayFromLine(input, spot);
  if (!across3 || !spot.crowded && off <= reach2) return spot;
  if (across3.crowded || sameSpot(spot, across3)) return spot;
  const farther = off > awayFromLine(input, across3) + reach2;
  return spot.crowded || farther ? { ...across3, crowded: true } : spot;
}
var sameSpot = (p, q) => p.at === q.at && p.dx === q.dx && p.dy === q.dy;
function awayFromLine({ r, lw, lh }, spot) {
  const box = boxOf(r, spot, lw, lh);
  return distanceToLine(r, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
}
var staggerEnd = (rel2, place) => movedByAuthor(rel2) ? void 0 : place?.stagger;
var offItsLine = (place, r, box) => place?.tagged === true && !onOwnLine(r, box);
var straddles = (r, box) => onOwnLine(r, box) && distanceToLine(r, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2) > C4_METRICS.onLineTolerance;
var movedByAuthor = (rel2) => Boolean(rel2.offsetX) || Boolean(rel2.offsetY);
var crowdedAt = (rel2, place, r, box, tags) => tags && !movedByAuthor(rel2) && (offItsLine(place, r, box) || straddles(r, box));
function distanceToLine(r, x, y) {
  const line = lineOf(r.points, r.controls);
  let least = Infinity;
  for (let i = 2; i < line.length; i += 2)
    least = Math.min(least, toSegment(x, y, line.slice(i - 2, i + 2)));
  return least;
}
function toSegment(x, y, [px, py, qx, qy]) {
  const [dx, dy] = [qx - px, qy - py];
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / len2)) : 0;
  return Math.hypot(x - (px + t * dx), y - (py + t * dy));
}
var tagEndClear = () => C4_METRICS.arrow + C4_METRICS.tagClear + C4_METRICS.tagSlack;
function tagStepOf({ measure, fonts, labelRoom }) {
  const line = measure(fixedText("X"), fonts.message, Infinity);
  return line ? line.text.height + labelRoom.y + 2 * C4_METRICS.besideGap : 0;
}
var stepFor = (base, measured) => Math.max(base, (measured?.lh ?? 0) + 2 * C4_METRICS.besideGap);
function staggeredSpot(r, lw, lh, keep, end) {
  if (!end) return void 0;
  const [dx, dy] = [r.x1 - r.x0, r.y1 - r.y0];
  const len = Math.hypot(dx, dy);
  const t = (tagEndClear() + (Math.abs(dx) * lw + Math.abs(dy) * lh) / len / 2) / len;
  if (!(t <= 1 / 2)) return void 0;
  const spot = { at: end === "start" ? t : 1 - t, dx: 0, dy: 0, crowded: false };
  return isClear(keep, boxOf(r, spot, lw, lh)) ? spot : void 0;
}
function boxOf(r, { at, dx, dy }, lw, lh) {
  const x = r.x0 + (r.x1 - r.x0) * at + dx;
  const y = r.y0 + (r.y1 - r.y0) * at + dy;
  return { x0: x - lw / 2, y0: y - lh / 2, x1: x + lw / 2, y1: y + lh / 2 };
}
function isClear(keep, box) {
  return forbidden(keep, box) === 0 && keep.taken.covered(box.x0, box.y0, box.x1, box.y1) === 0 && keep.lines.through(keep.own, box.x0, box.y0, box.x1, box.y1) === 0;
}
var onOwnLine = (r, box) => crosses(lineOf(r.points, r.controls), box);
function clearest(input) {
  const search = new SpotSearch(input);
  search.run();
  return search.results();
}
var sameOffset = (p, q) => p[0] === q[0] && p[1] === q[1];
function onLineOffsets(given, online, tags) {
  const ons = sameOffset(given, online) ? [given] : [given, online];
  if (tags && !ons.some((p) => sameOffset(p, [0, 0]))) ons.push([0, 0]);
  return ons;
}
function besideFrame({ r, lw, lh, given, online }) {
  const len = Math.hypot(r.x1 - r.x0, r.y1 - r.y0);
  const [nx, ny] = len > 0 ? [-(r.y1 - r.y0) / len, (r.x1 - r.x0) / len] : [0, 1];
  return {
    nx,
    ny,
    half: Math.abs(nx) * (lw / 2) + Math.abs(ny) * (lh / 2) + C4_METRICS.besideGap,
    depth: Math.abs(nx) * lw + Math.abs(ny) * lh,
    ax: given[0] - online[0],
    ay: given[1] - online[1]
  };
}
var Judge = class {
  constructor(borders, start) {
    this.borders = borders;
    this.best = start;
  }
  best;
  least = Infinity;
  worst = Infinity;
  crossed = 0;
  clear = false;
  open = true;
  get taking() {
    return this.open && !this.clear;
  }
  /** Whether a spot covering `bad` of what it must not cover is no better than the best. */
  worse(bad) {
    return bad > this.worst || bad === this.worst && bad > 0;
  }
  /** A spot tried: kept when it covers less than the best; the judge is done when it is clear. */
  offer(spot, bad, lines, cost) {
    if (bad < this.worst || cost < this.least) {
      [this.worst, this.least, this.crossed] = [bad, cost, lines];
      this.best = spot;
    }
    if (bad === 0 && cost === 0) this.clear = true;
  }
  /** Whether step `k` out is still worth a try: in reach, and cheaper than the best so far. */
  worthStepping(k, split, step) {
    return k < C4_METRICS.besideSteps * split && (this.worst > 0 || k * step < this.least);
  }
  result() {
    return { ...this.best, crowded: this.worst > 0 || this.crossed > 0 };
  }
};
var SpotSearch = class {
  constructor(input) {
    this.input = input;
    const { lw, lh, given, keep } = input;
    const start = { at: C4_METRICS.slide[0], dx: given[0], dy: given[1] };
    this.judges = keep.borders ? [new Judge(true, start), new Judge(false, start)] : [new Judge(true, start)];
    this.perLine = C4_METRICS.lineCover * lw * lh;
    this.ons = onLineOffsets(given, input.online, keep.tags);
    this.frame = besideFrame(input);
  }
  /** With the borders (when there are any), then, when there are, without them. */
  judges;
  /** What another relation's line through the label costs. */
  perLine;
  ons;
  frame;
  /**
   * The coarse pass, then, for each judge that found no clear spot and whose best one is crowded
   * or whose label is a tag, the finer one: a tag keeps `tagClear` from the shapes without
   * floating a depth out.
   */
  run() {
    const { tags } = this.input.keep;
    this.pass(C4_METRICS.slide, 1);
    for (const j of this.judges) j.open = j.worst > 0 || j.crossed > 0 || tags;
    if (this.judges.some((j) => j.taking)) this.pass(C4_METRICS.fineSlide, tags ? C4_METRICS.tagSplit : C4_METRICS.fineSplit);
  }
  results() {
    return [this.judges[0].result(), this.judges[1]?.result()];
  }
  /** Whether every judge has its spot: a clear one, or none more to take in this pass. */
  settled() {
    return !this.judges.some((j) => j.taking);
  }
  /**
   * One pass: `slides` along the line, then `split` steps beside it per label depth. A tag tries
   * the finer places on its line before any beside it (#955 review): one that fits between the
   * shapes stays on its line, where its bare text sat.
   */
  pass(slides, split) {
    const finer = this.input.keep.tags && slides !== C4_METRICS.fineSlide;
    if (this.onLine(slides) || finer && this.onLine(C4_METRICS.fineSlide)) return;
    this.beside(slides, split);
  }
  onLine(slides) {
    return this.ons.some(([px, py]) => this.tryAt(slides, px, py, 0));
  }
  /**
   * Beside the line on either side, a step further out each time. Each depth out past the first
   * costs a share of a line through the label: a label keeps by its own line rather than move
   * far from it to clear another's.
   */
  beside(slides, split) {
    const { nx, ny, half, depth, ax, ay } = this.frame;
    const step = C4_METRICS.besideStepCost * this.perLine / split;
    for (let k = 0; this.stepOut(k, split, step); k++)
      for (const side of [1, -1]) {
        const d = side * (half + k * depth / split);
        if (this.tryAt(slides, ax + nx * d, ay + ny * d, k / split)) return;
      }
  }
  /** Closes the judges for which step `k` out is not worth it; whether any still takes spots. */
  stepOut(k, split, step) {
    for (const j of this.judges) if (j.taking && !j.worthStepping(k, split, step)) j.open = false;
    return !this.settled();
  }
  /** Each place of `slides` along the line, (px, py) off it; true once every judge is settled. */
  tryAt(slides, px, py, away) {
    return slides.some((t) => this.tryOne(t, px, py, away));
  }
  /** One spot, offered to every judge still taking spots; true once every judge is settled. */
  tryOne(t, px, py, away) {
    const box = this.boxAt(t, px, py);
    const [rest, border] = forbiddenParts(this.input.keep, box);
    const bads = this.judges.map(
      (j) => j.taking && !j.worse(rest + (j.borders ? border : 0)) ? rest + (j.borders ? border : 0) : -1
    );
    if (bads.every((bad) => bad < 0)) return false;
    const [lines, cost] = bads.includes(0) ? this.costOf(box, away) : [0, Infinity];
    const spot = { at: t, dx: px, dy: py };
    for (const [i, bad] of bads.entries()) {
      if (bad > 0) this.judges[i].offer(spot, bad, 0, Infinity);
      else if (bad === 0) this.judges[i].offer(spot, 0, lines, cost);
    }
    return this.settled();
  }
  boxAt(t, px, py) {
    const { r, lw, lh } = this.input;
    const [x, y] = [r.x0 + (r.x1 - r.x0) * t + px, r.y0 + (r.y1 - r.y0) * t + py];
    return { x0: x - lw / 2, y0: y - lh / 2, x1: x + lw / 2, y1: y + lh / 2 };
  }
  /** A clear spot's cost: what it covers of `taken`, the lines through it, how far out it is. */
  costOf(box, away) {
    const { keep } = this.input;
    const lines = keep.lines.through(keep.own, box.x0, box.y0, box.x1, box.y1);
    const cover = keep.taken.covered(box.x0, box.y0, box.x1, box.y1);
    return [lines, cover + (lines + away * C4_METRICS.besideStepCost) * this.perLine];
  }
};

// diagram-c4/src/layout/gaps.ts
function widenForLabels(groups, nodes, setup) {
  const between = tagsByPair(setup, nodes);
  for (const g of groups) {
    const row = g.nodes;
    for (let i = 0; i + 1 < row.length; i++) {
      const tags = between.get(row[i])?.get(row[i + 1]);
      if (tags) row[i].gapAfter = gapFor(tags, sharedRoom(row[i], row[i + 1]));
    }
  }
}
function sharedRoom(p, q) {
  const side = (n) => portBox({ x: 0, y: 0, width: n.w, height: n.h, form: n.form }).height;
  return Math.max(0, Math.min(side(p), side(q)) / 2 - C4_METRICS.portInset);
}
function gapFor(tags, room) {
  const widest = (parity) => Math.max(0, ...tags.filter((_, i) => i % 2 === parity).map((t) => t.w));
  const both = Math.max(widest(0), widest(1));
  if (both === 0) return 0;
  const step = Math.max(...tags.map((t) => t.step));
  const stagger = stackOf(tags.length, room, step) === "stagger";
  const across3 = stagger ? widest(0) + widest(1) + C4_METRICS.tagClear : both;
  return across3 + 2 * tagEndClear();
}
function tagsByPair(setup, nodes) {
  const first = firstByAlias(nodes);
  const out = /* @__PURE__ */ new Map();
  const mapOf = (p) => {
    let map = out.get(p);
    if (!map) out.set(p, map = /* @__PURE__ */ new Map());
    return map;
  };
  const listOf = (p, q) => {
    const known = out.get(p)?.get(q);
    if (known) return known;
    const list = [];
    mapOf(p).set(q, list);
    mapOf(q).set(p, list);
    return list;
  };
  const base = tagStepOf(setup);
  setup.model.relations.forEach((rel2, index) => {
    const a = first.get(rel2.from);
    const b = first.get(rel2.to);
    if (!a || !b || a === b) return;
    const measured = measureLabel(setup, rel2, index, C4_METRICS.narrow);
    listOf(a, b).push({ w: measured?.lw ?? 0, step: stepFor(base, measured) });
  });
  return out;
}
function firstByAlias(nodes) {
  const out = /* @__PURE__ */ new Map();
  for (const n of nodes) if (!out.has(n.element.alias)) out.set(n.element.alias, n);
  return out;
}

// diagram-c4/src/layout/layout.ts
var ignoreWarning = () => void 0;
var STEREOTYPES = {
  person: "Person",
  system: "Software System",
  container: "Container",
  component: "Component"
};
function stereotypeText(element2) {
  const name = STEREOTYPES[kindParts(element2.kind).family];
  const techn = fieldText(element2, "techn", element2.techn);
  return techn?.text ? joinTexts([`[${name}: `, techn, "]"]) : fixedText(`[${name}]`);
}
function boundaryTypeText(boundary) {
  const type = fieldText(boundary, "type", boundary.type);
  return type?.text ? joinTexts(["[", type, "]"]) : void 0;
}
var labelText = (item) => fieldText(item, "label", item.label);
var descrText = (item) => fieldText(item, "descr", item.descr);
function placed(m, x, y) {
  return {
    x,
    y,
    width: m.text.width,
    height: m.text.height,
    text: m.text,
    font: m.font,
    ...m.style & Style.Bold ? { bold: true } : {},
    ...m.style & Style.Italic ? { italic: true } : {}
  };
}
function textMeasure(measurer, ctx) {
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const read = (field) => readLabel(field.text, { markdown: field.markdown === true }, ctx);
  return (written, font, maxWidth, style = 0, role) => {
    if (written === void 0) return void 0;
    const source = readText(typeof written === "string" ? { text: written } : written, read);
    if (source.text.trim() === "") return void 0;
    return {
      text: layoutLabel(source.text, font, maxWidth, measurer, {
        ...inline,
        ...source,
        keepWords: true,
        style,
        ...role ? { role } : {}
      }),
      font,
      style
    };
  };
}
var outlineOf = (g, form) => ({
  x: g.x,
  y: g.y,
  width: g.w,
  height: g.h,
  form
});
function setupOf(ctx) {
  const warn = ctx.warn ?? ignoreWarning;
  const units = ctx.units?.id === "cell" ? ctx.units : void 0;
  const config = units ? cellConfig(c4LayoutConfig(ctx.config), units, warn) : c4LayoutConfig(ctx.config);
  const measurer = units ? cellPxMeasurer(ctx.measurer, units.pxPerUnit) : ctx.measurer;
  const family = ctx.theme.value("fontFamily");
  const room = units ? cellRoom(shapeRoom(config, ctx.theme), units.pxPerUnit) : shapeRoom(config, ctx.theme);
  return {
    warn,
    units,
    config,
    family,
    room,
    fonts: c4Fonts(ctx.config, family, warn),
    measure: textMeasure(measurer, { config: ctx.config, inline: ctx.inline, warn })
  };
}
function layoutC4(model, ctx) {
  const setup = setupOf(ctx);
  const { units, config, fonts, measure } = setup;
  const nodes = model.elements.map(
    (element2, index) => elementNode(element2, index, setup, setup.room)
  );
  const order = groupsOf(model, nodes, setup.warn);
  const spacing = gridSpacing(model, config);
  const labelRoom = classicLabelRoom(ctx.units);
  if (!units) widenForLabels(order, nodes, { ...setup, model, labelRoom, tags: true });
  placeGrid(
    order,
    spacing,
    (g, contentW) => header(g, contentW, { config, fonts, measure })
  );
  const { endOf, shapes, frames } = outlinesOf(nodes, order, units !== void 0);
  const relations = routeAll({
    model,
    budget: Math.min(C4_METRICS.careBudget, ctx.limits?.maxLayoutWork ?? Infinity),
    endOf,
    shapes,
    frames,
    order,
    config,
    fonts,
    measure,
    labelRoom,
    tags: units === void 0
  });
  const title = measure(
    model.title,
    { family: setup.family, size: C4_METRICS.titleFontSize, weight: FONT_WEIGHT.normal },
    Infinity
  );
  const cell = units ? { cell: units.pxPerUnit } : {};
  return assemble({ nodes, order, relations, ...title ? { title } : {}, config, ...cell });
}
function groupsOf(model, nodes, warn) {
  const { parents, moved: moved2 } = brokenCycles(model);
  for (const i of moved2) {
    const b = model.boundaries[i];
    warn({
      code: C4_BOUNDARY_CYCLE,
      message: `C4 boundary "${b.alias}" is inside itself; it is drawn at the top level`,
      astIds: [b.ast]
    });
  }
  const root = group(-1, void 0, -1);
  const groups = model.boundaries.map((b, i) => group(i, b, parents[i]));
  const groupOf = (i) => i >= 0 ? groups[i] : root;
  for (const g of groups) groupOf(g.parent).kids.push(g);
  for (const node of nodes)
    groupOf(node.element.parent < groups.length ? node.element.parent : -1).nodes.push(node);
  const order = [root];
  for (const g of order) for (const kid of g.kids) order.push(kid);
  setDirections(order, model.direction);
  return order;
}
function gridSpacing(model, config) {
  return {
    shapeGapX: 2 * config.c4ShapeMargin,
    shapeGapY: 2 * config.c4ShapeMargin,
    groupGapX: config.diagramMarginX,
    groupGapY: config.c4ShapeMargin + config.diagramMarginY,
    pad: config.c4ShapeMargin,
    nextLinePaddingX: config.nextLinePaddingX,
    headPadX: C4_METRICS.boundaryHeadPadX,
    shapeInRow: model.shapeInRow ?? config.c4ShapeInRow,
    boundaryInRow: model.boundaryInRow ?? config.c4BoundaryInRow
  };
}
function outlinesOf(nodes, order, cell) {
  const elementBoxes = /* @__PURE__ */ new Map();
  const shapes = [];
  for (const node of nodes) {
    const box = outlineOf(node, outlineForm(node.form, cell));
    shapes.push(box);
    if (!elementBoxes.has(node.element.alias)) elementBoxes.set(node.element.alias, box);
  }
  const frameBoxes = /* @__PURE__ */ new Map();
  const frames = [];
  for (const g of order) {
    if (g.index < 0) continue;
    const box = outlineOf(g, "frame");
    frames.push(box);
    if (!frameBoxes.has(g.boundary.alias)) frameBoxes.set(g.boundary.alias, box);
  }
  const endOf = (alias) => elementBoxes.get(alias) ?? frameBoxes.get(alias);
  return { endOf, shapes, frames };
}
function group(index, boundary, parent) {
  return {
    index,
    ...boundary ? { boundary } : {},
    parent,
    depth: -1,
    kids: [],
    nodes: [],
    head: 0,
    headW: 0,
    header: [],
    x: 0,
    y: 0,
    w: 0,
    h: 0
  };
}
function shapeRoom(config, theme2) {
  const total = 2 * config.c4ShapePadding;
  const pad = (name, base = total) => theme2.padding(name, base);
  return {
    pad: config.c4ShapePadding,
    least: config.width,
    figure: true,
    cylinder: { x: pad("cylinderPaddingX"), y: pad("cylinderPaddingY") },
    // The queue has no row of its own: it reads half the cylinder's token, as v12's tilted
    // cylinder padded half what its cylinder did in both looks. Under neo that is 12 (half of
    // 24); in the classic themes the base is doubled first, so the queue keeps `2·pad` as the
    // cylinder does. An author's `cylinderPadding*` override moves the queue too (half of it).
    queue: {
      x: pad("cylinderPaddingX", 2 * total) / 2,
      y: pad("cylinderPaddingY", 2 * total) / 2
    },
    subroutine: { x: pad("subroutinePaddingX"), y: pad("subroutinePaddingY") }
  };
}
function measureSections(texts2, { font, config, measure, wrapWidth }) {
  const wrapW = config.wrap ? Math.max(wrapWidth ?? config.width - 2 * config.c4ShapePadding, C4_METRICS.minWrapWidth) : Infinity;
  const sized = (scale) => ({ ...font, size: font.size * scale });
  return [
    measure(texts2.name, font, wrapW, Style.Bold, "node"),
    measure(texts2.type, sized(C4_METRICS.typeScale), wrapW, 0, "node"),
    measure(texts2.descr, sized(C4_METRICS.descrScale), wrapW, 0, "node")
  ];
}
function stackSections(sections, centreX, top) {
  let y = top;
  return sections.map((m) => {
    if (!m) return void 0;
    const out = placed(m, centreX - m.text.width / 2, y);
    y += m.text.height + C4_METRICS.sectionGap;
    return out;
  });
}
function elementNode(element2, index, { config, fonts, measure }, room) {
  const sections = measureSections(
    { name: labelText(element2), type: stereotypeText(element2), descr: descrText(element2) },
    { font: fonts.element(element2.kind), config, measure }
  );
  let tw = 0;
  let textH = 0;
  let count = 0;
  for (const s of sections) {
    if (!s) continue;
    tw = Math.max(tw, s.text.width);
    textH += s.text.height;
    count++;
  }
  textH += Math.max(0, count - 1) * C4_METRICS.sectionGap;
  const form = shapeOf(element2);
  const size = shapeSize(form, tw, textH, room);
  const port = room.figure && form === "person" ? portMiddle(form, size.w, size.h) : void 0;
  return {
    ...port === void 0 ? {} : { portMiddle: port },
    index,
    element: element2,
    form,
    sections,
    textH,
    dx: size.dx,
    dy: size.dy,
    x: 0,
    y: 0,
    w: size.w,
    h: size.h
  };
}
function header(g, contentW, { config, fonts, measure }) {
  const b = g.boundary;
  const f = fonts.boundary;
  const wrapW = config.wrapAll ? Math.max(contentW, config.width) : Infinity;
  const label = measure(
    labelText(b),
    { ...f, size: f.size + C4_METRICS.boundaryLabelGrow },
    wrapW,
    Style.Bold,
    "group"
  );
  const type = measure(boundaryTypeText(b), f, wrapW, 0, "group");
  const descr = measure(
    descrText(b),
    { ...f, size: Math.max(C4_METRICS.minFontSize, f.size - C4_METRICS.boundaryDescrShrink) },
    wrapW,
    0,
    "group"
  );
  let head = C4_METRICS.boundaryLabelTop + (label?.text.height ?? 0);
  if (type) head += C4_METRICS.boundaryTypeGap + type.text.height;
  if (descr) head += C4_METRICS.boundaryDescrGap + descr.text.height;
  g.header = [label, type, descr];
  g.head = head;
  g.headW = Math.max(label?.text.width ?? 0, type?.text.width ?? 0, descr?.text.width ?? 0);
}
function routeAll(input) {
  const { model, endOf, shapes, frames, order } = input;
  const base = input.tags ? tagStepOf(input) : 0;
  const drawn = [];
  model.relations.forEach((rel2, index) => {
    const a = endOf(rel2.from);
    const b = endOf(rel2.to);
    const tagStep = base && stepFor(base, measureLabel(input, rel2, index, C4_METRICS.narrow));
    if (a && b) drawn.push({ rel: rel2, index, a, b, tagStep });
  });
  const places = pairPlaces(drawn);
  const work = new Work(input.budget);
  let careful = true;
  const taken = new Taken(work);
  const blocked = new Taken(work);
  keepOffShapes(shapes, input.tags, taken, blocked);
  const headers = input.tags ? headerOutlines(order) : [];
  const borders = new Taken(work);
  for (const f of frames) borders.border(f, input.tags ? C4_METRICS.tagClear : C4_METRICS.besideGap);
  const lanes = new Lanes(work);
  for (const f of frames) lanes.frame(f);
  const routes = drawn.map((d, k) => {
    if (work.done) careful = false;
    const place = places[k] ?? { shift: 0 };
    const routed = route(d.a, d.b, {
      ...place,
      ...work.done ? {} : { others: shapes, headers },
      lanes
    });
    const r = place.spaced && routed.kind === "line" ? { ...routed, nx: 0, ny: 0 } : routed;
    return arrowsOf(d.rel, r, taken);
  });
  const lines = new Lines(work);
  routes.forEach(({ r }, k) => lines.add(k, lineOf(r.points, r.controls)));
  keepOffHeaders(order, taken, blocked);
  const list = drawn.map(({ rel: rel2, index }, k) => {
    const { r, startArrow, endArrow, heads } = routes[k];
    if (work.done) careful = false;
    const keep = work.done ? void 0 : { taken, blocked, borders, heads, lines, own: k, work, tags: input.tags };
    const placedLabel = placeLabel({ rel: rel2, index, r, input, keep, place: places[k] });
    return { rel: rel2, index, route: r, startArrow, endArrow, ...placedLabel };
  });
  return { list, careful };
}
function arrowsOf(rel2, r, taken) {
  const startArrow = rel2.kind === "birel" || rel2.kind === "rel_b";
  const endArrow = rel2.kind !== "rel_b";
  const p = r.points;
  const n = p.length;
  const heads = [];
  if (startArrow) heads.push(p[0], p[1]);
  if (endArrow) heads.push(p[n - 2], p[n - 1]);
  for (let i = 0; i < heads.length; i += 2) taken.around(heads[i], heads[i + 1], C4_METRICS.arrow);
  return { r, startArrow, endArrow, heads };
}
function keepOffShapes(shapes, tags, taken, blocked) {
  const parts = shapes.flatMap(labelBlockers);
  const clear = tags ? C4_METRICS.tagClear : 0;
  for (const s of parts)
    blocked.add(s.x - clear, s.y - clear, s.x + s.width + clear, s.y + s.height + clear);
  for (const s of parts)
    taken.add(
      s.x + C4_METRICS.labelEdge,
      s.y + C4_METRICS.labelEdge,
      s.x + s.width - C4_METRICS.labelEdge,
      s.y + s.height - C4_METRICS.labelEdge
    );
}
function keepOffHeaders(order, taken, blocked) {
  for (const g of order) {
    const box = headerBox(g);
    if (!box) continue;
    taken.add(box.x, box.y, box.x + box.width, box.y + box.height);
    blocked.add(box.x, box.y, box.x + box.width, box.y + box.height);
  }
}
function headerOutlines(order) {
  return order.flatMap((g) => {
    const box = headerBox(g);
    return box ? [{ ...box, form: "header" }] : [];
  });
}
function headerBox(g) {
  if (g.index < 0) return void 0;
  const [label, type, descr] = g.header;
  if (!label && !type && !descr) return void 0;
  const y = g.y + C4_METRICS.boundaryLabelTop;
  return { x: g.x + (g.w - g.headW) / 2, y, width: g.headW, height: g.y + g.head - y };
}
function extent(p) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const grow = (x, y, w = 0, h = 0) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + w);
    y1 = Math.max(y1, y + h);
  };
  for (const g of p.order) if (g.index >= 0) grow(g.x, g.y, g.w, g.h);
  for (const n of p.nodes) grow(n.x, n.y, n.w, n.h);
  for (const r of p.relations.list) {
    const pts = [...r.route.points, ...r.route.controls ?? []];
    for (let i = 0; i < pts.length; i += 2) grow(pts[i], pts[i + 1]);
    if (r.label || r.techn) grow(r.cx - r.lw / 2, r.top, r.lw, r.lh);
  }
  return x0 === Infinity ? [0, 0, 0, 0] : [x0, y0, x1, y1];
}
var boxAt = ({ ox, oy }, b) => ({
  x: b.x + ox,
  y: b.y + oy,
  width: b.w,
  height: b.h
});
function elementOut(n, s) {
  const centreX = n.x + s.ox + n.w / 2 + n.dx;
  const y = n.y + s.oy + n.h / 2 + n.dy - n.textH / 2;
  const [name, type, descr] = stackSections(n.sections, centreX, y);
  return {
    ast: n.element.ast,
    alias: n.element.alias,
    kind: n.element.kind,
    index: n.index,
    shape: n.form,
    box: boxAt(s, n),
    ...name ? { name } : {},
    type,
    ...descr ? { descr } : {}
  };
}
function boundaryOut(g, s) {
  const b = g.boundary;
  const centreX = g.x + s.ox + g.w / 2;
  let y = g.y + s.oy + C4_METRICS.boundaryLabelTop;
  const gaps = [0, C4_METRICS.boundaryTypeGap, C4_METRICS.boundaryDescrGap];
  const [label, type, descr] = g.header.map((m, k) => {
    if (!m) return void 0;
    y += gaps[k];
    const out = placed(m, centreX - m.text.width / 2, y);
    y += m.text.height;
    return out;
  });
  return {
    ast: b.ast,
    alias: b.alias,
    ...b.nodeKind ? { nodeKind: b.nodeKind } : {},
    index: g.index,
    parent: g.parent,
    depth: g.depth,
    box: boxAt(s, g),
    ...label ? { label } : {},
    ...type ? { type } : {},
    ...descr ? { descr } : {},
    head: g.head
  };
}
function labelOut(r, cx2, top) {
  const { label, techn, lw, lh } = r;
  if (!label && !techn) return {};
  const labelH = label?.text.height ?? 0;
  const textTop = top + (lh - labelH - (techn?.text.height ?? 0)) / 2;
  const at = (m, y) => placed(m, cx2 - m.text.width / 2, y);
  return {
    ...label ? { label: at(label, textTop) } : {},
    ...techn ? { techn: at(techn, textTop + labelH) } : {},
    labelBox: { x: cx2 - lw / 2, y: top, width: lw, height: lh }
  };
}
function relationOut(r, { ox, oy }) {
  const at = (q) => ({ x: q.x + ox, y: q.y + oy });
  const pts = pointsOf(r.route.points).map(at);
  const c = r.route.controls ? pointsOf(r.route.controls).map(at) : [];
  const first = pts[0];
  const last = pts[pts.length - 1];
  return {
    ast: r.rel.ast,
    index: r.index,
    kind: r.rel.kind,
    from: r.rel.from,
    to: r.rel.to,
    route: r.route.kind,
    points: pts,
    ...c.length === 2 ? { controls: [c[0], c[1]] } : {},
    start: { ...first, dx: r.route.sdx, dy: r.route.sdy },
    end: { ...last, dx: r.route.edx, dy: r.route.edy },
    startArrow: r.startArrow,
    endArrow: r.endArrow,
    ...labelOut(r, r.cx + ox, r.top + oy),
    ...r.crowded ? { crowded: true } : {}
  };
}
function assemble(p) {
  const [x0, y0, x1, y1] = extent(p);
  const { diagramMarginX: mx, diagramMarginY: my } = p.config;
  const contentW = Math.max(x1 - x0, p.title?.text.width ?? 0);
  const contentH = y1 - y0;
  const titleRow = p.title ? C4_METRICS.titleRow : 0;
  const shift = { ox: mx - x0 + (contentW - (x1 - x0)) / 2, oy: my + titleRow - y0 };
  const title = p.title && placed(
    p.title,
    mx + (contentW - p.title.text.width) / 2,
    my + (titleRow - p.title.text.height) / 2
  );
  const content = { x: mx, y: my + titleRow, width: contentW, height: contentH };
  return {
    width: contentW + 2 * mx,
    height: titleRow + contentH + 2 * my,
    ...title ? { title } : {},
    boundaries: p.order.filter((g) => g.index >= 0).map((g) => boundaryOut(g, shift)),
    elements: p.nodes.map((n) => elementOut(n, shift)),
    relations: p.relations.list.map((r) => relationOut(r, shift)),
    bounds: title ? unionRects([content, title]) : content,
    careful: p.relations.careful,
    ...p.config.wrapAll ? { labelsWrap: true } : {},
    ...p.cell ? { cell: p.cell } : {}
  };
}

// diagram-c4/src/beta/metrics.ts
var C4_BETA_METRICS = {
  /** The prototype's spacing: between elements in one rank, and between ranks. */
  nodeSpacing: 80,
  rankSpacing: 60,
  /** Between relations that run side by side: v12's. */
  edgeSpacing: V12_SPACING.edgeSpacing,
  /** Room kept past an arrowhead's length (`C4_METRICS.arrow`) before a label may start. */
  arrowGap: 2,
  /** Room between a boundary's header and what it holds. */
  headGap: 16,
  /** Room kept between a boundary's header and a relation that passes along it. */
  headClear: 4,
  /** The legend (v12's): the gap below the drawing, a swatch's side, and its gap to the text. */
  legendGap: 24,
  legendSwatch: 12,
  legendSwatchGap: 6,
  /** The space between legend rows (v12's row height of 18 less a 12 px swatch). */
  legendRowGap: 6,
  /** Text output, in cells: the rows above the drawing that hold the title. */
  cellTitleRows: 3
};

// diagram-c4/src/beta/cells.ts
function cellGraph(parts, units) {
  const { x: sx, y: sy } = units.pxPerUnit;
  const b = units.builder;
  const parents = new Map(parts.model.elements.map((e) => [e.id, e.parent]));
  const parentOf = (id) => {
    const parent = parents.get(id);
    return parent === void 0 ? {} : { parent };
  };
  const nodes = [...parts.leaves].map(
    ([id, leaf]) => ({
      id,
      ...parentOf(id),
      width: Math.round(leaf.w / sx),
      height: Math.round(leaf.h / sy)
    })
  );
  const groups = [...parts.frames].map(([id, frame]) => {
    const [label, ...below] = frame.header;
    const rows2 = below.reduce((n, m) => n + (m?.text.lines.length ?? 0), 0);
    const width = Math.max(0, ...frame.header.map((m) => m?.text.width ?? 0));
    return {
      id,
      ...parentOf(id),
      padding: groupPadding(b, true, rows2),
      title: { width: Math.round(width / sx), height: label ? 1 : 0 }
    };
  });
  const edges = parts.edges.map(({ id, from, to, block }) => {
    const size = block && {
      width: Math.round(block.width / sx),
      height: Math.round(block.height / sy)
    };
    return labelledEdge(b, id, from, to, size, 1);
  });
  const px = (key) => C4_BETA_METRICS[key];
  const available = parts.availableWidth;
  return {
    direction: parts.model.direction,
    nodes,
    groups,
    edges,
    ...graphSpacing(units, parts.model.direction, px),
    routing: "stepped",
    headRoom: b.headRoom,
    diagramPadding: b.diagramPadding,
    metrics: units.engine,
    ...units.grid !== void 0 ? { grid: units.grid } : {},
    ...available !== void 0 && Number.isFinite(available) && available > 0 ? { availableWidth: available } : {}
  };
}
function laidInPx(laid, size) {
  const { x: sx, y: sy } = size;
  const rect = (r) => ({
    ...r,
    x: (r.x + 0.5) * sx,
    y: (r.y + 0.5) * sy,
    width: r.width * sx,
    height: r.height * sy
  });
  const edge = (e) => ({
    ...e,
    points: e.points.map((q) => ({ ...q, x: q.x * sx, y: q.y * sy })),
    ...e.label ? { label: { x: (e.label.x + 0.5) * sx, y: (e.label.y + 0.5) * sy } } : {}
  });
  return {
    ...laid,
    width: laid.width * sx,
    height: laid.height * sy,
    nodes: new Map([...laid.nodes].map(([id, n]) => [id, rect(n)])),
    groups: new Map(
      [...laid.groups].map(([id, g]) => [
        id,
        { ...rect(g), title: { x: (g.title.x + 0.5) * sx, y: (g.title.y + 0.5) * sy } }
      ])
    ),
    edges: new Map([...laid.edges].map(([id, e]) => [id, edge(e)]))
  };
}

// diagram-c4/src/beta/legend.ts
var TITLE = "Legend";
function kindEntries(model, kindOf2, nameOf) {
  const rows2 = /* @__PURE__ */ new Map();
  for (const element2 of model.elements) {
    if (element2.boundary) continue;
    const kind = kindOf2(element2);
    const name = nameOf(element2.kind);
    const label = isExternal(kind) ? `External ${name}` : name;
    if (!rows2.has(label)) rows2.set(label, { label, kind, of: element2.kind });
  }
  return [...rows2.values()];
}
function drawable(tag) {
  const { fill, stroke, ...rest } = tag;
  return {
    ...rest,
    ...fill !== void 0 && styleColour(fill) ? { fill } : {},
    ...stroke !== void 0 && styleColour(stroke) ? { stroke } : {}
  };
}
function tagEntries(model) {
  const used = /* @__PURE__ */ new Set([
    ...model.elements.flatMap((e) => e.tags),
    ...model.relations.flatMap((r) => r.tags)
  ]);
  const merged = /* @__PURE__ */ new Map();
  for (const style of model.styles) {
    if (!used.has(style.target)) continue;
    const colours = merged.get(style.target) ?? { name: style.target, ast: style.ast };
    for (const { key, value } of style.entries) {
      if (key === "fill" || key === "stroke") colours[key] = value;
    }
    merged.set(style.target, colours);
  }
  return [...merged].map(([label, tag]) => [label, drawable(tag)]).filter(([, tag]) => tag.fill !== void 0 || tag.stroke !== void 0).map(([label, tag]) => ({ label, tag }));
}
function legendEntries(model, kindOf2, nameOf) {
  return model.legend ? [...kindEntries(model, kindOf2, nameOf), ...tagEntries(model)] : [];
}
var leftAligned = (m) => m && { ...m, text: { ...m.text, left: true } };
var rowHeight = (label) => Math.max(C4_BETA_METRICS.legendSwatch, label.text.height);
function measureLegend(entries, fonts, measure) {
  const title = leftAligned(measure(fixedText(TITLE), fonts.boundary, Infinity, Style.Bold));
  const rows2 = entries.flatMap((entry) => {
    const label = leftAligned(measure(fixedText(entry.label), fonts.message, Infinity));
    return label ? [{ entry, label }] : [];
  });
  if (!title || rows2.length === 0) return void 0;
  const labelWidth = Math.max(...rows2.map((r) => r.label.text.width));
  const height = rows2.reduce(
    (sum, r) => sum + C4_BETA_METRICS.legendRowGap + rowHeight(r.label),
    title.text.height
  );
  return {
    title,
    rows: rows2,
    width: Math.max(title.text.width, C4_BETA_METRICS.legendSwatch + C4_BETA_METRICS.legendSwatchGap + labelWidth),
    height
  };
}
function placeLegend(legend, x, y) {
  let top = y + legend.title.text.height;
  const rows2 = legend.rows.map(({ entry, label }) => {
    top += C4_BETA_METRICS.legendRowGap;
    const h = rowHeight(label);
    const row = {
      swatch: {
        x,
        y: top + (h - C4_BETA_METRICS.legendSwatch) / 2,
        width: C4_BETA_METRICS.legendSwatch,
        height: C4_BETA_METRICS.legendSwatch
      },
      label: placed(
        label,
        x + C4_BETA_METRICS.legendSwatch + C4_BETA_METRICS.legendSwatchGap,
        top + (h - label.text.height) / 2
      ),
      ...entry.kind ? { kind: entry.kind } : {},
      ...entry.of ? { of: entry.of } : {},
      ...entry.tag ? { tag: entry.tag } : {}
    };
    top += h;
    return row;
  });
  return {
    box: { x, y, width: legend.width, height: legend.height },
    title: placed(legend.title, x, y),
    rows: rows2
  };
}

// diagram-c4/src/beta/prepare.ts
var STEREOTYPES2 = {
  person: "Person",
  softwareSystem: "Software System",
  container: "Container",
  component: "Component",
  infrastructureNode: "Infrastructure Node",
  group: "Group",
  deploymentNode: "Deployment Node"
};
var kindName = (kind) => STEREOTYPES2[kind];
function legacyKind(element2) {
  const base = BASE_KINDS[element2.kind];
  return element2.tags.includes(EXTERNAL_TAG) ? `external_${base}` : base;
}
var EXTERNAL_TAG = "external";
var BASE_KINDS = {
  person: "person",
  softwareSystem: "system",
  container: "container",
  component: "component",
  infrastructureNode: "container",
  group: "container",
  deploymentNode: "container"
};
function stereotypeOf(element2, shown = true) {
  const name = shown ? STEREOTYPES2[element2.kind] : void 0;
  const techn = technologyOf(element2);
  if (name === void 0) return techn ? joinTexts(["[", techn, "]"]) : fixedText("");
  return techn ? joinTexts([`[${name}: `, techn, "]"]) : fixedText(`[${name}]`);
}
function technologyOf(item) {
  const techn = fieldText(item, "technology", item.technology);
  return techn?.text ? techn : void 0;
}
function headerType(element2) {
  const techn = technologyOf(element2);
  const instances = fieldText(element2, "instances", element2.instances);
  const parts = techn ? ["[", techn, "]"] : [];
  if (instances?.text) parts.push(...techn ? [" x"] : ["x"], instances);
  return parts.length > 0 ? joinTexts(parts) : void 0;
}
function shapeOfBeta(model, element2) {
  let form = element2.kind === "person" ? "person" : "rounded";
  for (const style of model.styles) {
    if (style.target !== element2.kind && !element2.tags.includes(style.target)) continue;
    for (const entry of style.entries)
      if (entry.key === "shape" && entry.value === "cylinder") form = "cyl";
  }
  return form;
}
function measureLeaf(model, element2, m) {
  const { config, fonts, measure } = m;
  const sections = measureSections(
    {
      name: fieldText(element2, "name", element2.name),
      type: stereotypeOf(element2, m.stereotypeShown(element2.kind)),
      descr: fieldText(element2, "description", element2.description)
    },
    {
      font: fonts.element(legacyKind(element2)),
      config,
      measure,
      ...element2.kind === "person" && m.personWrapWidth !== void 0 ? { wrapWidth: m.personWrapWidth } : {}
    }
  );
  const present = sections.filter((s) => s !== void 0);
  const tw = Math.max(0, ...present.map((s) => s.text.width));
  const textH = present.reduce((sum, s) => sum + s.text.height, 0) + Math.max(0, present.length - 1) * C4_METRICS.sectionGap;
  const form = shapeOfBeta(model, element2);
  const size = shapeSize(form, tw, textH, m.room);
  return { element: element2, form, sections, textH, dx: size.dx, dy: size.dy, w: size.w, h: size.h };
}
function measureFrame(element2, { config, fonts, measure }) {
  const f = fonts.boundary;
  const wrapW = config.wrapAll ? config.width : Infinity;
  const label = measure(
    fieldText(element2, "name", element2.name),
    { ...f, size: f.size + C4_METRICS.boundaryLabelGrow },
    wrapW,
    Style.Bold,
    "group"
  );
  const type = measure(headerType(element2), f, wrapW, 0, "group");
  const descr = measure(
    fieldText(element2, "description", element2.description),
    { ...f, size: Math.max(C4_METRICS.minFontSize, f.size - C4_METRICS.boundaryDescrShrink) },
    wrapW,
    0,
    "group"
  );
  let height = label?.text.height ?? 0;
  if (type) height += C4_METRICS.boundaryTypeGap + type.text.height;
  if (descr) height += C4_METRICS.boundaryDescrGap + descr.text.height;
  return { element: element2, header: [label, type, descr], head: C4_METRICS.boundaryLabelTop + height + C4_BETA_METRICS.headGap };
}
function edgeLabelText(relation) {
  const description = fieldText(relation, "description", relation.description) ?? { text: "" };
  return relation.step === void 0 ? description : joinTexts([`${relation.step}. `, description]);
}
function measureEdge(relation, index, m) {
  const { config, fonts, measure } = m;
  const wrapW = config.wrapAll ? C4_METRICS.wide : Infinity;
  const label = measure(edgeLabelText(relation), fonts.message, wrapW, Style.Bold, "edge");
  const technology = technologyOf(relation);
  const techn = measure(
    technology ? joinTexts(["[", technology, "]"]) : void 0,
    fonts.message,
    wrapW,
    Style.Italic,
    "edge"
  );
  return {
    index,
    id: `rel:${index}`,
    relation,
    ...label ? { label } : {},
    ...techn ? { techn } : {}
  };
}
var NO_ROOM = { x: 0, y: 0 };
function labelBlock(edge, room = NO_ROOM) {
  if (!edge.label && !edge.techn) return void 0;
  return {
    width: Math.max(edge.label?.text.width ?? 0, edge.techn?.text.width ?? 0) + room.x,
    height: (edge.label?.text.height ?? 0) + (edge.techn?.text.height ?? 0) + room.y
  };
}
var ignoreWarning2 = () => void 0;
function pxGraph(model, { leaves, frames, edges }, config, { diagramPadding, available }) {
  const nodes = [];
  const groups = [];
  const pad = config.c4ShapeMargin;
  for (const element2 of model.elements) {
    const parent = element2.parent === void 0 ? {} : { parent: element2.parent };
    const frame = frames.get(element2.id);
    const leaf = leaves.get(element2.id);
    if (frame) {
      groups.push({
        id: element2.id,
        ...parent,
        padding: { top: C4_METRICS.boundaryLabelTop, right: pad, bottom: pad, left: pad },
        title: {
          width: Math.max(0, ...frame.header.map((h) => h?.text.width ?? 0)),
          height: frame.head - C4_METRICS.boundaryLabelTop
        }
      });
    } else if (leaf) nodes.push({ id: element2.id, ...parent, width: leaf.w, height: leaf.h });
  }
  return {
    direction: model.direction,
    nodes,
    groups,
    edges: edges.map((e) => {
      const edge = labelledEdge(
        pxProfile.builder,
        e.id,
        e.relation.from,
        e.relation.to,
        labelBlock(e),
        1
      );
      const { start, end } = e.relation;
      if (start === "arrow" || end === "none")
        edge.heads = { source: start === "arrow", target: end === "arrow" };
      return edge;
    }),
    spacing: { node: C4_BETA_METRICS.nodeSpacing, rank: C4_BETA_METRICS.rankSpacing, edge: C4_BETA_METRICS.edgeSpacing },
    routing: "stepped",
    headRoom: C4_METRICS.arrow + C4_BETA_METRICS.arrowGap,
    diagramPadding,
    ...available !== void 0 && Number.isFinite(available) && available > 0 ? { availableWidth: available } : {}
  };
}
function setupOf2(ctx, units) {
  const size = units?.pxPerUnit;
  const warn = ctx.warn ?? ignoreWarning2;
  const config = units ? cellConfig(c4LayoutConfig(ctx.config), units, warn) : c4LayoutConfig(ctx.config);
  const family = ctx.theme.value("fontFamily");
  const fonts = c4Fonts(ctx.config, family, warn);
  const room = shapeRoom(config, ctx.theme);
  const measuring = {
    config,
    fonts,
    measure: textMeasure(size ? cellPxMeasurer(ctx.measurer, size) : ctx.measurer, {
      config: ctx.config,
      inline: ctx.inline,
      warn
    }),
    room: size ? cellRoom(room, size) : room,
    stereotypeShown: c4betaStereotypeShown(ctx.config),
    personWrapWidth: c4betaPersonWrappingWidth(ctx.config)
  };
  return { measuring, fonts, family };
}
function measureModel(model, m) {
  const leaves = /* @__PURE__ */ new Map();
  const frames = /* @__PURE__ */ new Map();
  for (const element2 of model.elements) {
    if (element2.boundary) frames.set(element2.id, measureFrame(element2, m));
    else leaves.set(element2.id, measureLeaf(model, element2, m));
  }
  const known = new Set(model.elements.map((e) => e.id));
  const edges = model.relations.flatMap(
    (relation, index) => known.has(relation.from) && known.has(relation.to) ? [measureEdge(relation, index, m)] : []
  );
  return { leaves, frames, edges };
}
function graphOf(model, measured, ctx, units, config) {
  if (units === void 0)
    return pxGraph(model, measured, config, {
      diagramPadding: c4betaDiagramPadding(ctx.config),
      available: ctx.availableWidth
    });
  const edges = measured.edges.map((e) => ({
    id: e.id,
    from: e.relation.from,
    to: e.relation.to,
    block: labelBlock(e)
  }));
  const { availableWidth } = ctx;
  return cellGraph(
    { model, ...measured, edges, ...availableWidth === void 0 ? {} : { availableWidth } },
    units
  );
}
function prepareC4Beta(model, ctx) {
  const units = ctx.units?.id === "cell" ? ctx.units : void 0;
  const { measuring, fonts, family } = setupOf2(ctx, units);
  const measured = measureModel(model, measuring);
  const graph = graphOf(model, measured, ctx, units, measuring.config);
  const title = measuring.measure(model.title, titleFont(family), Infinity);
  const entries = legendEntries(model, legacyKind, kindName);
  const legend = units ? void 0 : measureLegend(entries, fonts, measuring.measure);
  return {
    model,
    graph,
    ...measured,
    ...title ? { title } : {},
    ...legend ? { legend } : {},
    diagramPadding: graph.diagramPadding ?? c4betaDiagramPadding(ctx.config),
    config: measuring.config,
    labelRoom: labelRoomOf(units),
    ...units ? { cell: units.pxPerUnit } : {},
    ...units && entries.length > 0 ? { legendDropped: true } : {}
  };
}
var titleFont = (family) => ({
  family,
  size: C4_METRICS.titleFontSize,
  weight: FONT_WEIGHT.normal
});

// diagram-c4/src/beta/headers.ts
function segmentSpan(p, q, y0, y1) {
  if (p.y === q.y) {
    return p.y >= y0 && p.y <= y1 ? [Math.min(p.x, q.x), Math.max(p.x, q.x)] : void 0;
  }
  const tA = (y0 - p.y) / (q.y - p.y);
  const tB = (y1 - p.y) / (q.y - p.y);
  const lo = Math.max(0, Math.min(tA, tB));
  const hi = Math.min(1, Math.max(tA, tB));
  if (lo > hi) return void 0;
  const xa = p.x + (q.x - p.x) * lo;
  const xb = p.x + (q.x - p.x) * hi;
  return [Math.min(xa, xb), Math.max(xa, xb)];
}
function blockedStretches(lines, boxes, band) {
  const [y0, y1] = band;
  const out = [];
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const span = segmentSpan(line[i - 1], line[i], y0, y1);
      if (span) out.push(span);
    }
  for (const b of boxes) if (b.y < y1 && b.y + b.height > y0) out.push([b.x, b.x + b.width]);
  return out.map(([a, b]) => [a - C4_BETA_METRICS.headClear, b + C4_BETA_METRICS.headClear]);
}
function headerCentre(span, width, blocked, preferred) {
  const [lo, hi] = span;
  const sorted = [...blocked].sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let from = lo;
  for (const [a, b] of sorted) {
    if (a > from) gaps.push([from, Math.min(a, hi)]);
    from = Math.max(from, b);
  }
  if (from < hi) gaps.push([from, hi]);
  let best;
  for (const [a, b] of gaps) {
    if (b - a < width) continue;
    const centre = Math.min(Math.max(preferred, a + width / 2), b - width / 2);
    if (best === void 0 || Math.abs(centre - preferred) < Math.abs(best - preferred))
      best = centre;
  }
  return best ?? preferred;
}

// diagram-c4/src/beta/scene.ts
var titleHeight = (p) => p.cell ? C4_BETA_METRICS.cellTitleRows * p.cell.y : C4_METRICS.titleRow;
var rectOf = (c) => ({
  x: c.x - c.width / 2,
  y: c.y - c.height / 2,
  width: c.width,
  height: c.height
});
var moved = (r, { ox, oy }) => ({ ...r, x: r.x + ox, y: r.y + oy });
function extent2(p, laid) {
  const boxes = [...laid.groups.values(), ...laid.nodes.values()].map(rectOf);
  const points = [];
  for (const edge of p.edges) {
    const e = laid.edges.get(edge.id);
    if (!e) continue;
    points.push(...e.points);
    const block = labelBlock(edge, p.labelRoom);
    if (e.label && block) boxes.push(rectOf({ ...e.label, ...block }));
  }
  if (boxes.length + points.length === 0) return [0, 0, 0, 0];
  const xs = [...boxes.flatMap((b) => [b.x, b.x + b.width]), ...points.map((q) => q.x)];
  const ys = [...boxes.flatMap((b) => [b.y, b.y + b.height]), ...points.map((q) => q.y)];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function leafOut(p, laid, s) {
  return p.model.elements.flatMap((element2, index) => {
    const leaf = p.leaves.get(element2.id);
    const node = laid.nodes.get(element2.id);
    if (!leaf || !node) return [];
    const box = moved(rectOf(node), s);
    const centreX = box.x + box.width / 2 + leaf.dx;
    const top = box.y + box.height / 2 + leaf.dy - leaf.textH / 2;
    const [name, type, descr] = stackSections(leaf.sections, centreX, top);
    return [
      {
        ast: element2.ast,
        alias: element2.id,
        kind: legacyKind(element2),
        index,
        shape: leaf.form,
        box,
        ...name ? { name } : {},
        ...type ? { type } : {},
        ...descr ? { descr } : {}
      }
    ];
  });
}
function boundaryOut2(p, laid, s, relations) {
  const lines = relations.map((r) => r.points);
  const labels = relations.flatMap((r) => r.labelBox ? [r.labelBox] : []);
  const order = p.model.elements.filter((e) => e.boundary);
  const index = new Map(order.map((e, i) => [e.id, i]));
  const depth = /* @__PURE__ */ new Map();
  return order.flatMap((element2, i) => {
    const frame = p.frames.get(element2.id);
    const group2 = laid.groups.get(element2.id);
    if (!frame || !group2) return [];
    const parent = element2.parent === void 0 ? -1 : index.get(element2.parent) ?? -1;
    const level = parent < 0 ? 0 : depth.get(order[parent].id) + 1;
    depth.set(element2.id, level);
    const box = moved(rectOf(group2), s);
    const top = box.y + C4_METRICS.boundaryLabelTop;
    const width = Math.max(0, ...frame.header.map((m) => m?.text.width ?? 0));
    const centre = headerCentre(
      [box.x + C4_METRICS.boundaryHeadPadX, box.x + box.width - C4_METRICS.boundaryHeadPadX],
      width,
      blockedStretches(lines, labels, [top, box.y + frame.head - C4_BETA_METRICS.headGap]),
      box.x + box.width / 2
    );
    let y = top;
    const gaps = [0, C4_METRICS.boundaryTypeGap, C4_METRICS.boundaryDescrGap];
    const [label, type, descr] = frame.header.map((m, k) => {
      if (!m) return void 0;
      y += gaps[k];
      const out = placed(m, centre - m.text.width / 2, y);
      y += m.text.height;
      return out;
    });
    return [
      {
        ast: element2.ast,
        alias: element2.id,
        index: i,
        parent,
        depth: level,
        box,
        ...label ? { label } : {},
        ...type ? { type } : {},
        ...descr ? { descr } : {},
        head: frame.head
      }
    ];
  });
}
function corners(points) {
  return points.filter((q, i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    if (!a || !b) return true;
    return (q.x - a.x) * (b.y - q.y) - (q.y - a.y) * (b.x - q.x) !== 0;
  });
}
function unit(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return d === 0 ? { x: 0, y: 0 } : { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
}
var endAt = (at, from) => {
  const d = unit(from, at);
  return { x: at.x, y: at.y, dx: d.x, dy: d.y };
};
function relationKind(startArrow, endArrow) {
  if (!startArrow) return "rel";
  return endArrow ? "birel" : "rel_b";
}
function relationOut2(edge, laid, s, room) {
  const e = laid.edges.get(edge.id);
  if (!e || e.points.length < 2) return void 0;
  const pts = corners(e.points.map((q) => ({ x: q.x + s.ox, y: q.y + s.oy })));
  const n = pts.length;
  const { relation } = edge;
  const startArrow = relation.start === "arrow";
  const endArrow = relation.end === "arrow";
  const block = labelBlock(edge, room);
  const stack = () => {
    const box = moved(rectOf({ ...e.label, ...block }), s);
    const at = (m, y) => m && placed(m, box.x + (box.width - m.text.width) / 2, y);
    const top = box.y + room.y / 2;
    const label = at(edge.label, top);
    const techn = at(edge.techn, top + (edge.label?.text.height ?? 0));
    return { ...label ? { label } : {}, ...techn ? { techn } : {}, labelBox: box };
  };
  return {
    ast: relation.ast,
    index: edge.index,
    kind: relationKind(startArrow, endArrow),
    from: relation.from,
    to: relation.to,
    route: n === 2 ? "line" : "bent",
    points: pts,
    start: endAt(pts[0], pts[1]),
    end: endAt(pts[n - 1], pts[n - 2]),
    startArrow,
    endArrow,
    ...e.label && block ? stack() : {}
  };
}
function placeC4Beta(p, laid) {
  const [x0, y0, x1, y1] = extent2(p, laid);
  const margin = p.diagramPadding;
  const contentW = Math.max(x1 - x0, p.title?.text.width ?? 0, p.legend?.width ?? 0);
  const titleRow = p.title ? titleHeight(p) : 0;
  const shift = { ox: margin - x0 + (contentW - (x1 - x0)) / 2, oy: margin + titleRow - y0 };
  const title = p.title && placed(
    p.title,
    margin + (contentW - p.title.text.width) / 2,
    margin + (titleRow - p.title.text.height) / 2
  );
  const content = { x: margin, y: margin + titleRow, width: contentW, height: y1 - y0 };
  const legend = p.legend && placeLegend(p.legend, margin, content.y + content.height + C4_BETA_METRICS.legendGap);
  const legendRow = legend ? C4_BETA_METRICS.legendGap + legend.box.height : 0;
  const drawn = unionRects([content, ...[title, legend?.box].filter((box) => box !== void 0)]);
  const relations = p.edges.flatMap((edge) => relationOut2(edge, laid, shift, p.labelRoom) ?? []);
  return {
    width: contentW + 2 * margin,
    height: titleRow + (y1 - y0) + legendRow + 2 * margin,
    ...title ? { title } : {},
    boundaries: boundaryOut2(p, laid, shift, relations),
    elements: leafOut(p, laid, shift),
    relations,
    ...legend ? { legend } : {},
    bounds: drawn,
    careful: true,
    ...p.config.wrapAll ? { labelsWrap: true } : {},
    ...p.cell ? { cell: p.cell } : {},
    ...p.legendDropped ? { legendDropped: true } : {}
  };
}

// diagram-c4/src/beta/layout.ts
function layoutC4BetaFull(model, ctx) {
  warnLayoutIgnored(ctx);
  const prepared = prepareC4Beta(model, ctx);
  const laid = layered(prepared.graph);
  const placedIn = prepared.cell ? laidInPx(laid, prepared.cell) : laid;
  return { prepared, laid, scene: placeC4Beta(prepared, placedIn) };
}
var OWN_ENGINES = /* @__PURE__ */ new Set([void 0, "layered", "dagre"]);
function warnLayoutIgnored({ config, warn }) {
  const name = config.layout;
  if (OWN_ENGINES.has(name)) return;
  warn?.({
    code: C4BETA_LAYOUT_IGNORED,
    message: `c4-beta is laid out with "layered"; layout "${String(name)}" is ignored.`,
    path: "layout"
  });
}
var layoutC4Beta = (...args) => layoutC4BetaFull(...args).scene;

// diagram-c4/src/parser/mention-ids.ts
var MentionIds = class {
  seen = /* @__PURE__ */ new Map();
  /** `base`, then `base@2`, `base@3`, … for later mentions. */
  next(base) {
    const n = (this.seen.get(base) ?? 0) + 1;
    this.seen.set(base, n);
    return n === 1 ? base : `${base}@${n}`;
  }
};

// diagram-c4/src/beta/build.ts
var STYLE_KEYS = {
  fill: void 0,
  stroke: void 0,
  color: void 0,
  line: ["solid", "dashed", "dotted"],
  shape: ["cylinder"]
};
var COLOUR_FORMS = "a colour is a CSS colour name, `currentColor`, `#` and 3, 4, 6 or 8 hex digits, or `rgb(\u2026)`, `rgba(\u2026)`, `hsl(\u2026)` or `hsla(\u2026)`";
var listed = (words, last) => {
  const quoted = words.map((w) => `\`${w}\``);
  return quoted.length < 2 ? quoted.join("") : `${quoted.slice(0, -1).join(", ")} ${last} ${quoted.at(-1)}`;
};
function styleKeysText() {
  const keys = Object.entries(STYLE_KEYS);
  const colours = keys.filter(([, values]) => !values).map(([key]) => key);
  const fixed = keys.flatMap(
    ([key, values]) => values ? [`\`${key}\` takes ${listed(values, "or")}`] : []
  );
  return [`${listed(colours, "and")} take a colour`, ...fixed].join("; ");
}
var NO_TECHNOLOGY = /* @__PURE__ */ new Set(["person", "softwareSystem"]);
function buildModel(doc, diagnostics, unreadable = []) {
  return new Builder(doc, diagnostics, unreadable).build();
}
var Builder = class {
  constructor(doc, diagnostics, unreadable) {
    this.doc = doc;
    this.diagnostics = diagnostics;
    this.unreadable = unreadable;
  }
  kind = "context";
  direction = "TB";
  legend = true;
  title;
  accTitle = "";
  accDescr = "";
  elements = [];
  byId = /* @__PURE__ */ new Map();
  styles = [];
  dropped = {
    technology: [],
    instances: [],
    step: [],
    style: []
  };
  build() {
    const relations = [];
    const elements = [];
    for (const node of this.doc.children) {
      if (node.type === "Element") elements.push(node);
      else if (node.type === "Relation") relations.push(node);
      else this.statement(node);
    }
    this.addElements(elements);
    const model = relations.flatMap((r) => this.relation(r));
    this.warn(
      C4BETA_TECHNOLOGY_DROPPED,
      "A person and a software system have no technology; it is not drawn",
      this.dropped.technology
    );
    this.warn(
      C4BETA_INSTANCES_DROPPED,
      "`instances` belongs to a deployment node; it is not drawn",
      this.dropped.instances
    );
    this.warn(
      C4BETA_STEP_IGNORED,
      "A step number counts in a `dynamic` diagram; it is not drawn",
      this.dropped.step
    );
    this.warn(
      C4BETA_STYLE_IGNORED,
      `These style entries are ignored (${styleKeysText()})`,
      this.dropped.style
    );
    this.warn(
      C4_COLOR_INVALID,
      `These style lines are not drawn, as a value is not a colour (${COLOUR_FORMS})`,
      this.unreadable
    );
    return {
      kind: this.kind,
      direction: this.direction,
      legend: this.legend,
      ...this.title === void 0 ? {} : { title: this.title },
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      elements: this.elements,
      relations: model,
      styles: this.styles
    };
  }
  /** The statements that are neither elements nor relations; the last of each kind wins. */
  statement(node) {
    if (node.type === "Header" && node.kind) this.kind = node.kind;
    else if (node.type === "Title") this.title = node.text;
    else if (node.type === "AccTitle") this.accTitle = node.text;
    else if (node.type === "AccDescr") this.accDescr = node.text;
    else if (node.type === "Direction") this.direction = node.direction;
    else if (node.type === "Legend") this.legend = node.on;
    else if (node.type === "Style") this.style(node);
  }
  style(node) {
    const entries = node.entries.filter((e) => {
      const values = STYLE_KEYS[e.key];
      const ok = Object.hasOwn(STYLE_KEYS, e.key) && (!values || values.includes(e.value));
      if (!ok) this.dropped.style.push({ range: e.range, what: `\`${e.key}:${e.value}\`` });
      return ok;
    });
    const kept = entries.map(({ key, value }) => ({ key, value }));
    this.styles.push({ target: node.target, entries: kept, ast: node.id });
  }
  /** The elements in statement order, a parent before its children, on a stack. */
  addElements(top) {
    const work = top.map((node) => ({ node, parent: void 0 })).reverse();
    for (let item = work.pop(); item; item = work.pop()) {
      const { node } = item;
      const first = this.byId.get(node.name);
      if (first) this.duplicate(node, first.node);
      else this.add(node, item.parent);
      const parent = first?.element.id ?? node.name;
      for (let k = node.children.length - 1; k >= 0; k--) {
        const child = node.children[k];
        if (child) work.push({ node: child, parent });
      }
    }
  }
  duplicate(node, first) {
    this.diagnostics.error(
      C4BETA_DUPLICATE_ID,
      `The id \`${node.name}\` is already declared. Every element needs its own id.`,
      node.idRange,
      { related: [{ message: "First declared here.", range: first.idRange }] }
    );
  }
  add(node, parent) {
    const technology = node.technology ?? "";
    if (technology && NO_TECHNOLOGY.has(node.kind)) {
      this.dropped.technology.push({ range: node.range, what: `\`${node.name}\`` });
    }
    const keepsInstances = node.kind === "deploymentNode";
    if (node.instances !== void 0 && !keepsInstances) {
      this.dropped.instances.push({ range: node.range, what: `\`${node.name}\`` });
    }
    const element2 = {
      id: node.name,
      kind: node.kind,
      name: node.label,
      description: node.description ?? "",
      technology: NO_TECHNOLOGY.has(node.kind) ? "" : technology,
      ...keepsInstances && node.instances !== void 0 ? { instances: node.instances } : {},
      ...node.markdown ? { markdown: node.markdown.map((f) => f === "label" ? "name" : f) } : {},
      tags: node.tags,
      ...parent === void 0 ? {} : { parent },
      boundary: node.children.length > 0 || node.kind === "group" || keepsInstances,
      ast: node.id
    };
    this.elements.push(element2);
    this.byId.set(node.name, { element: element2, node });
  }
  /** The relation, or nothing when an end names no element. */
  relation(node) {
    const ends = [
      [node.from, node.fromRange],
      [node.to, node.toRange]
    ];
    const missing = ends.filter(([id]) => !this.byId.has(id));
    for (const [id, range] of missing) {
      this.diagnostics.error(
        C4_UNKNOWN_END,
        `The relation \`${node.from} --> ${node.to}\` names \`${id}\`, which is no element. Declare it with a statement such as \`person ${id} "Name"\`.`,
        range
      );
    }
    if (missing.length > 0) return [];
    const inDynamic = this.kind === "dynamic";
    if (node.step !== void 0 && !inDynamic) {
      this.dropped.step.push({ range: node.range, what: `\`${node.step}:\`` });
    }
    return [
      {
        from: node.from,
        to: node.to,
        start: node.start,
        end: node.end,
        description: node.description ?? "",
        technology: node.technology ?? "",
        ...node.step !== void 0 && inDynamic ? { step: node.step } : {},
        ...node.markdown ? { markdown: [...node.markdown] } : {},
        tags: node.tags,
        ast: node.id
      }
    ];
  }
  /** One warning for every place `what` happened, at the first, with the rest in `related`. */
  warn(code, text, places) {
    const [first, ...rest] = places;
    if (!first) return;
    const named2 = places.map((p) => p.what);
    const related = rest.map((p) => ({
      message: `Also here: ${p.what}.`,
      range: p.range
    }));
    this.diagnostics.warning(
      code,
      `${text}: ${named2.join(", ")}.`,
      first.range,
      related.length > 0 ? { related } : void 0
    );
  }
};

// diagram-c4/src/beta/tokens.ts
var FIRST_BETA_KIND = FIRST_DIAGRAM_KIND + 80;
var F = FIRST_BETA_KIND;
var BETA = {
  /** `c4-beta`. */
  Header: F,
  Context: F + 1,
  Container: F + 2,
  Component: F + 3,
  Dynamic: F + 4,
  Deployment: F + 5,
  Person: F + 6,
  SoftwareSystem: F + 7,
  Group: F + 8,
  DeploymentNode: F + 9,
  InfrastructureNode: F + 10,
  Instances: F + 11,
  On: F + 12,
  Off: F + 13,
  Tb: F + 14,
  Bt: F + 15,
  Lr: F + 16,
  Rl: F + 17,
  Direction: F + 18,
  Legend: F + 19,
  Style: F + 20,
  /** `title` and the rest of the line, up to a `%%`. */
  Title: F + 21,
  /** `accTitle:` and the rest of the line, up to a `%%`. */
  AccTitle: F + 22,
  /** `accDescr:` and the rest of the line, or `accDescr { … }`. */
  AccDescr: F + 23,
  ArrowRight: F + 24,
  ArrowLeft: F + 25,
  ArrowBoth: F + 26,
  ArrowUndirected: F + 27,
  /** `:::name`, the colons included. */
  Tag: F + 28,
  Colon: F + 29,
  Comma: F + 30,
  Lbrace: F + 31,
  Rbrace: F + 32,
  /** The digits of `2:` at the start of a line. */
  Step: F + 33,
  /** `#` and 3, 4, 6 or 8 hex digits. */
  Hex: F + 34,
  /** `"…"` or `'…'`, the quotes included. */
  String: F + 35,
  Id: F + 36,
  /** `rgb(…)`, `rgba(…)`, `hsl(…)` or `hsla(…)`, on one line, with no `(` inside. */
  ColorFunction: F + 37
};
var C4BETA_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space);
var BETA_KEYWORDS = /* @__PURE__ */ new Map([
  ["c4-beta", BETA.Header],
  ["context", BETA.Context],
  ["container", BETA.Container],
  ["component", BETA.Component],
  ["dynamic", BETA.Dynamic],
  ["deployment", BETA.Deployment],
  ["person", BETA.Person],
  ["softwareSystem", BETA.SoftwareSystem],
  ["group", BETA.Group],
  ["deploymentNode", BETA.DeploymentNode],
  ["infrastructureNode", BETA.InfrastructureNode],
  ["instances", BETA.Instances],
  ["on", BETA.On],
  ["off", BETA.Off],
  ["TB", BETA.Tb],
  ["BT", BETA.Bt],
  ["LR", BETA.Lr],
  ["RL", BETA.Rl],
  ["direction", BETA.Direction],
  ["legend", BETA.Legend],
  ["style", BETA.Style]
]);
var ID_KINDS = /* @__PURE__ */ kindSet(
  BETA.Id,
  BETA.Header,
  BETA.Context,
  BETA.Container,
  BETA.Component,
  BETA.Dynamic,
  BETA.Deployment,
  BETA.Person,
  BETA.SoftwareSystem,
  BETA.Group,
  BETA.DeploymentNode,
  BETA.InfrastructureNode,
  BETA.Instances,
  BETA.On,
  BETA.Off,
  BETA.Tb,
  BETA.Bt,
  BETA.Lr,
  BETA.Rl
);
var ELEMENT_KINDS = /* @__PURE__ */ kindSet(
  BETA.Person,
  BETA.SoftwareSystem,
  BETA.Container,
  BETA.Component,
  BETA.Group,
  BETA.DeploymentNode,
  BETA.InfrastructureNode
);
var DIAGRAM_KINDS = /* @__PURE__ */ kindSet(
  BETA.Context,
  BETA.Container,
  BETA.Component,
  BETA.Dynamic,
  BETA.Deployment
);

// diagram-c4/src/beta/lexer.ts
var ARROWS = [
  ["<-->", BETA.ArrowBoth],
  ["-->", BETA.ArrowRight],
  ["<--", BETA.ArrowLeft]
];
var UNDIRECTED = "---";
var SINGLES = /* @__PURE__ */ new Map([
  [COMMA, BETA.Comma],
  [LBRACE, BETA.Lbrace],
  [RBRACE, BETA.Rbrace]
]);
var SCANS = /* @__PURE__ */ new Map([
  [DQUOTE, "string"],
  [APOSTROPHE, "string"],
  [COLON, "colon"],
  [HASH, "hex"],
  [DASH, "arrow"],
  [LT, "arrow"],
  [PERCENT, "percent"],
  [COMMA, "single"],
  [LBRACE, "single"],
  [RBRACE, "single"]
]);
var ACC_TITLE = "accTitle";
var ACC_DESCR = "accDescr";
var HEX_DIGITS = /* @__PURE__ */ new Set([3, 4, 6, 8]);
var COLOR_FUNCTIONS = /* @__PURE__ */ new Set(["rgb", "rgba", "hsl", "hsla"]);
function lex(src, from, directives) {
  return new C4BetaLexer(src, from, directives).run();
}
var C4BetaLexer = class {
  constructor(src, from, directives) {
    this.src = src;
    this.directives = directives;
    this.p = from;
    this.w = new TokenWriter(Math.max(16, src.length >> 2));
  }
  w;
  p;
  /** Only blanks, comments or directives since the last line break: where a step may start. */
  lineStart = true;
  nextDirective = 0;
  /** From this offset on there is no `}`: an unclosed `accDescr {` need not look again. */
  noBraceFrom = Infinity;
  /**
   * Before the first token: there any whitespace regex `\s` matches is a blank (a byte-order
   * mark, a no-break space), as the detector's `^\s*c4-beta` reads it. After it, only `[\t ]`.
   */
  leading = true;
  run() {
    const { src } = this;
    while (this.p < src.length) {
      const c = src.charCodeAt(this.p);
      if (this.blank(c)) this.p++;
      else if (this.directive()) continue;
      else if (c === LF || c === CR) this.newline(c);
      else this.token(c);
    }
    return this.w.finish(src);
  }
  /** A blank: a tab or space, and before the first token any `\s` but a line break. */
  blank(c) {
    return isBlank(c) || this.leading && isSpace(c) && c !== LF && c !== CR;
  }
  emit(kind, end) {
    this.w.push(kind, this.p, end);
    this.p = end;
    this.lineStart = false;
    this.leading = false;
  }
  /** A directive at the offset: its own trivia token; the line start stays. */
  directive() {
    const { directives } = this;
    while ((directives[this.nextDirective]?.start ?? this.p) < this.p) this.nextDirective++;
    const d = directives[this.nextDirective];
    if (!d || d.start !== this.p) return false;
    this.w.push(Kind.Directive, d.start, d.end);
    this.p = d.end;
    this.nextDirective++;
    return true;
  }
  newline(c) {
    const crlf = c === CR && this.src.charCodeAt(this.p + 1) === LF;
    this.w.push(Kind.Newline, this.p, this.p + (crlf ? 2 : 1));
    this.p += crlf ? 2 : 1;
    this.lineStart = true;
  }
  token(c) {
    const scan = SCANS.get(c);
    if (scan) this[scan](c);
    else if (isWord(c)) this.word();
    else this.emit(Kind.Error, codePointEnd(this.src, this.p));
  }
  /** `,`, `{` and `}`. */
  single(c) {
    this.emit(SINGLES.get(c) ?? Kind.Error, this.p + 1);
  }
  /** `%%` starts a comment; a lone `%` is an error. */
  percent() {
    if (this.src.charCodeAt(this.p + 1) === PERCENT) this.comment();
    else this.emit(Kind.Error, this.p + 1);
  }
  /** `:::name` is a tag, any other `:` a colon. */
  colon() {
    const tag = this.tagAt();
    this.emit(tag > 0 ? BETA.Tag : BETA.Colon, tag > 0 ? tag : this.p + 1);
  }
  comment() {
    const end = this.lineEnd(this.p);
    this.w.push(Kind.Comment, this.p, end);
    this.p = end;
  }
  /** The offset of the next line break, or the text's end. */
  lineEnd(at) {
    let i = at;
    while (i < this.src.length) {
      const c = this.src.charCodeAt(i);
      if (c === LF || c === CR) break;
      i++;
    }
    return i;
  }
  /** The end of text that runs to the line end or to a `%%`, whichever comes first. */
  textEnd(at) {
    const { src } = this;
    let i = at;
    while (i < src.length) {
      const c = src.charCodeAt(i);
      if (c === LF || c === CR || c === PERCENT && src.charCodeAt(i + 1) === PERCENT) break;
      i++;
    }
    return i;
  }
  /** `"…"` or `'…'`, `\` escaping the next character; unclosed, an error to the line end. */
  string(quote) {
    const { src } = this;
    let i = this.p + 1;
    for (; i < src.length; i++) {
      const c = src.charCodeAt(i);
      if (c === quote || c === LF || c === CR) break;
      if (c === BACKSLASH && isLineEnd(src.charCodeAt(i + 1))) break;
      if (c === BACKSLASH) i++;
    }
    if (src.charCodeAt(i) === quote) this.emit(BETA.String, i + 1);
    else this.emit(Kind.Error, i);
  }
  /** The end of `:::name` at the colon, or 0 when it is a plain `:`. */
  tagAt() {
    const { src, p } = this;
    if (src.charCodeAt(p + 1) !== COLON || src.charCodeAt(p + 2) !== COLON) return 0;
    return isWord(src.charCodeAt(p + 3)) ? this.wordEnd(p + 3) : 0;
  }
  /** `#` and 3, 4, 6 or 8 hex digits that no word character follows. */
  hex() {
    const { src, p } = this;
    let i = p + 1;
    while (isHex(src.charCodeAt(i))) i++;
    const ok = HEX_DIGITS.has(i - p - 1) && !isWord(src.charCodeAt(i));
    this.emit(ok ? BETA.Hex : Kind.Error, ok ? i : p + 1);
  }
  /**
   * The end of `rgb(…)`, `rgba(…)`, `hsl(…)` or `hsla(…)` whose name ends at `nameEnd`: its `)`
   * on the same line, with no `(`, `)` or `%%` before it; 0 when it is not one.
   */
  colorFunctionEnd(nameEnd) {
    const { src } = this;
    if (src.charCodeAt(nameEnd) !== LPAREN) return 0;
    for (let i = nameEnd + 1; i < src.length; i++) {
      const c = src.charCodeAt(i);
      if (c === RPAREN) return i + 1;
      if (c === LPAREN || c === LF || c === CR) return 0;
      if (c === PERCENT && src.charCodeAt(i + 1) === PERCENT) return 0;
    }
    return 0;
  }
  /** `-->`, `<--`, `<-->` and `---`; any other `-` or `<` is an error. */
  arrow() {
    const { src, p } = this;
    const after = src.charCodeAt(p + UNDIRECTED.length);
    const hit2 = src.startsWith(UNDIRECTED, p) && after !== DASH && after !== GT ? [UNDIRECTED, BETA.ArrowUndirected] : ARROWS.find(([text]) => src.startsWith(text, p));
    this.emit(hit2 ? hit2[1] : Kind.Error, this.p + (hit2 ? hit2[0].length : 1));
  }
  /** The end of an id's words: letters, digits and `_` joined by single `-`. */
  wordEnd(at) {
    const { src } = this;
    let i = at;
    for (; ; ) {
      while (isWord(src.charCodeAt(i))) i++;
      if (src.charCodeAt(i) === DASH && isWord(src.charCodeAt(i + 1))) i++;
      else return i;
    }
  }
  word() {
    const { src, p } = this;
    if (this.lineStart && isDigit(src.charCodeAt(p)) && this.step()) return;
    const end = this.wordEnd(p);
    const text = src.slice(p, end);
    const keyword2 = BETA_KEYWORDS.get(text);
    const call = COLOR_FUNCTIONS.has(text) ? this.colorFunctionEnd(end) : 0;
    if (call > 0) this.emit(BETA.ColorFunction, call);
    else if (text === "title") this.emit(BETA.Title, this.textEnd(end));
    else if (text === ACC_TITLE) this.accTitle(end);
    else if (text === ACC_DESCR) this.accDescr(end);
    else this.emit(keyword2 ?? BETA.Id, end);
  }
  /** `2` before a `:`: the step of a relation. */
  step() {
    const { src, p } = this;
    let i = p;
    while (isDigit(src.charCodeAt(i))) i++;
    let j = i;
    while (isBlank(src.charCodeAt(j))) j++;
    if (src.charCodeAt(j) !== COLON) return false;
    this.emit(BETA.Step, i);
    return true;
  }
  blanksEnd(at, space) {
    let i = at;
    while (i < this.src.length && space(this.src.charCodeAt(i))) i++;
    return i;
  }
  /** `accTitle` and its `:`; without the `:` the word is an error. */
  accTitle(wordEnd) {
    const colon = this.blanksEnd(wordEnd, isBlank);
    if (this.src.charCodeAt(colon) === COLON) this.emit(BETA.AccTitle, this.textEnd(colon + 1));
    else this.emit(Kind.Error, wordEnd);
  }
  /** `accDescr:` and the line, or `accDescr {` to its `}`; else an error. */
  accDescr(wordEnd) {
    const { src } = this;
    const colon = this.blanksEnd(wordEnd, isBlank);
    if (src.charCodeAt(colon) === COLON) {
      this.emit(BETA.AccDescr, this.textEnd(colon + 1));
      return;
    }
    const brace = this.blanksEnd(wordEnd, isSpace);
    if (src.charCodeAt(brace) !== LBRACE) this.emit(Kind.Error, wordEnd);
    else {
      const close = brace >= this.noBraceFrom ? -1 : src.indexOf("}", brace);
      if (close < 0) this.noBraceFrom = Math.min(this.noBraceFrom, brace);
      this.emit(
        close < 0 ? Kind.Error : BETA.AccDescr,
        close < 0 ? this.lineEnd(brace) : close + 1
      );
    }
  }
};

// diagram-c4/src/beta/probe.ts
var END = [Kind.Newline, Kind.EOF];
var ELEMENT_LIST = [
  BETA.Person,
  BETA.SoftwareSystem,
  BETA.Container,
  BETA.Component,
  BETA.Group,
  BETA.DeploymentNode,
  BETA.InfrastructureNode
];
var ID_LIST = [BETA.Id];
var HEADER_LIST = [BETA.Header];
var KIND_LIST = [
  BETA.Context,
  BETA.Container,
  BETA.Component,
  BETA.Dynamic,
  BETA.Deployment,
  ...END
];
var TOP_LIST = [
  ...ELEMENT_LIST,
  BETA.Title,
  BETA.AccTitle,
  BETA.AccDescr,
  BETA.Direction,
  BETA.Legend,
  BETA.Style,
  BETA.Id,
  BETA.Step
];
var BODY_LIST = [...ELEMENT_LIST, BETA.Rbrace];
var AFTER_NAME_LIST = [BETA.String, BETA.Instances, BETA.Tag, BETA.Lbrace, ...END];
var AFTER_TECHNOLOGY_LIST = [BETA.Instances, BETA.Tag, BETA.Lbrace, ...END];
var AFTER_TAG_LIST = [BETA.Tag, BETA.Lbrace, ...END];
var ARROW_LIST = [BETA.ArrowRight, BETA.ArrowLeft, BETA.ArrowBoth, BETA.ArrowUndirected];
var AFTER_END_LIST = [BETA.Colon, BETA.Tag, ...END];
var AFTER_LABEL_LIST = [BETA.String, BETA.Tag, ...END];
var AFTER_RELATION_LIST = [BETA.Tag, ...END];
var DIRECTION_LIST = [BETA.Tb, BETA.Bt, BETA.Lr, BETA.Rl];
var LEGEND_LIST = [BETA.On, BETA.Off];
var VALUE_LIST = [BETA.Hex, BETA.ColorFunction, BETA.Id];
var AFTER_ENTRY_LIST = [BETA.Comma, ...END];
var PROBE_FOLLOWS = /* @__PURE__ */ kindSet(
  BETA.Colon,
  BETA.Comma,
  BETA.Lbrace,
  BETA.Rbrace,
  BETA.String,
  ...ARROW_LIST
);
var VALUE_WORDS = {
  [BETA.Title]: "title",
  [BETA.AccTitle]: "accTitle",
  [BETA.AccDescr]: "accDescr"
};
function valueMode(src, kind, start, end, o) {
  const word = VALUE_WORDS[kind];
  if (word === void 0) return void 0;
  const blanks = /^[\t ]*/.exec(src.slice(start, end))?.[0].length ?? 0;
  const keywordEnd = start + blanks + word.length;
  const block = kind === BETA.AccDescr && /^\s*\{/.test(src.slice(keywordEnd, end));
  return o > keywordEnd && (o < end || !block) ? word : void 0;
}
function probeMode(src, tokens, o) {
  let j = -1;
  for (let k = 0; k < tokens.length && (tokens.start[k] ?? 0) < o; k++) j = k;
  const start = tokens.start[j] ?? 0;
  const end = tokens.end[j] ?? 0;
  if (j < 0 || end < o) return "INITIAL";
  const kind = tokens.kind[j] ?? Kind.EOF;
  const quote = src.charCodeAt(start);
  if (kind === BETA.String && o < end) return "string";
  if (kind === Kind.Error && (quote === DQUOTE || quote === APOSTROPHE)) return "string";
  return valueMode(src, kind, start, end, o) ?? "INITIAL";
}

// diagram-c4/src/beta/parser.ts
var KIND_NAMES = /* @__PURE__ */ new Map([
  [BETA.Context, "context"],
  [BETA.Container, "container"],
  [BETA.Component, "component"],
  [BETA.Dynamic, "dynamic"],
  [BETA.Deployment, "deployment"]
]);
var ELEMENT_NAMES = /* @__PURE__ */ new Map([
  [BETA.Person, "person"],
  [BETA.SoftwareSystem, "softwareSystem"],
  [BETA.Container, "container"],
  [BETA.Component, "component"],
  [BETA.Group, "group"],
  [BETA.DeploymentNode, "deploymentNode"],
  [BETA.InfrastructureNode, "infrastructureNode"]
]);
var DIRECTIONS = /* @__PURE__ */ new Map([
  [BETA.Tb, "TB"],
  [BETA.Bt, "BT"],
  [BETA.Lr, "LR"],
  [BETA.Rl, "RL"]
]);
var TEXT_TYPES = /* @__PURE__ */ new Map([
  [BETA.Title, "Title"],
  [BETA.AccTitle, "AccTitle"],
  [BETA.AccDescr, "AccDescr"]
]);
var RESERVED = kindSet(
  BETA.Title,
  BETA.AccTitle,
  BETA.AccDescr,
  BETA.Direction,
  BETA.Legend,
  BETA.Style
);
var ARROWS2 = kindSet(BETA.ArrowRight, BETA.ArrowLeft, BETA.ArrowBoth, BETA.ArrowUndirected);
var BOUNDARY = kindSet(Kind.Newline, Kind.EOF);
var EXPECTED = new ExpectedTable([
  ["`c4-beta`", [BETA.Header]],
  ["an element such as `person`", [BETA.Person, BETA.SoftwareSystem]],
  ["an id", [BETA.Id]],
  ['a name in quotes, as in `"Payments"`', [BETA.String]],
  [
    "an arrow such as `-->`",
    [BETA.ArrowRight, BETA.ArrowLeft, BETA.ArrowBoth, BETA.ArrowUndirected]
  ],
  ["`:` and a label", [BETA.Colon]],
  ["`:` after a step number", [BETA.Step]],
  ["a direction such as `LR`", [BETA.Tb, BETA.Bt, BETA.Lr, BETA.Rl]],
  ["`on` or `off`", [BETA.On, BETA.Off]],
  [
    "`title`, `direction`, `legend` or `style`",
    [BETA.Title, BETA.Direction, BETA.Legend, BETA.Style]
  ],
  ["`}`", [BETA.Rbrace]],
  ["a line break", [Kind.Newline]],
  ["the end of the text", [Kind.EOF]]
]);
var STATEMENT_START = [
  BETA.Person,
  BETA.Title,
  BETA.Direction,
  BETA.Legend,
  BETA.Style,
  BETA.Id,
  BETA.Step,
  Kind.EOF
];
var IN_BODY = [BETA.Person, BETA.Rbrace];
var ELEMENT_SHAPE = 'an element is `kind id "name" "description" "technology" instances "n" :::tag`';
var ONE_PER_LINE = "put each statement on a line of its own";
var DROP = new Stop();
var QUOTED_VALUE = 24;
function parseC4Beta(src, options = {}) {
  return new C4BetaParser(src, options).parse();
}
var C4BetaParser = class extends OffsetTokenParser {
  constructor(src, options) {
    super(src);
    this.options = options;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    if (!options.preprocessed) this.state.diagnostics.list.push(...pre.diagnostics);
    this.full = lex(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    this.tokens = this.t = significantTokens(this.full, C4BETA_TRIVIA);
    if (options.probe !== void 0) {
      const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      else probe.trivia(this.full);
      probe.lexed(probe.offset, probe.offset, probeMode(src, this.full, probe.offset));
    }
  }
  pre;
  full;
  tokens;
  t;
  state = new ParseState();
  children = [];
  /** The bodies being read, innermost last. */
  open = [];
  ids = new MentionIds();
  /** Probe mode only (R-LANG-7). */
  probe;
  depths = [];
  elementCount = 0;
  relationCount = 0;
  styleCount = 0;
  /** The `style` lines dropped for a value the lexer cannot read (`C4_COLOR_INVALID`). */
  unreadable = [];
  parse() {
    const { state, src } = this;
    this.statement(() => this.header());
    this.document();
    this.unclosed();
    checkDepth(state.diagnostics, this.depths, this.options.maxDepth);
    const ast = {
      id: "doc",
      type: "Document",
      range: { start: this.pre.bodyStart, end: src.length },
      children: this.children
    };
    const built = buildModel(ast, state.diagnostics, this.unreadable);
    state.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const warnings = state.diagnostics.list.filter((d) => d.severity === "warning");
    return state.result({ ...built, warnings }, ast, this.full, this.options, this.probe);
  }
  // ---- tokens -------------------------------------------------------------------------
  range(j = this.i) {
    return tokenRange(this.t, j);
  }
  raw(j = this.i) {
    return this.src.slice(this.start(j), this.end(j));
  }
  /**
   * Probe hook: the parser tests token `j` for `kinds` (a constant list), or would accept them
   * there. Records them when it is the probed token.
   */
  tested(kinds, j = this.i) {
    probeTested(this.probe, this.t, j, kinds, this.pre.bodyStart);
  }
  // ---- errors and recovery ------------------------------------------------------------
  found() {
    return foundText(this.kind(), this.raw());
  }
  /** Report what was found where one of `want` was expected, then stop the statement. */
  fail(want, hint) {
    this.tested(want);
    if (this.kind() === Kind.Error) {
      this.badCharacters(this.i);
      throw STOP;
    }
    const d = this.state.diagnostics.unexpected(
      "UNEXPECTED",
      this.range(),
      EXPECTED.names(want),
      this.found()
    );
    if (hint) d.message = `${d.message.slice(0, -1)}; ${hint}.`;
    throw STOP;
  }
  /** Report `message` at the current token with `code`, then stop the statement. */
  reject(code, message) {
    this.state.diagnostics.error(code, message, this.range());
    throw STOP;
  }
  /** The error token `j`: an unclosed string or `accDescr {`, or stray characters. */
  badCharacters(j) {
    const where = this.range(j);
    const text = this.raw(j);
    const { diagnostics } = this.state;
    const quote = text.charAt(0);
    if (quote === '"' || quote === "'") {
      diagnostics.error(
        "UNCLOSED_STRING",
        `Unclosed text: the \`${quote}\` has no closing \`${quote}\`. Add \`${quote}\` after the text.`,
        where,
        { expected: [`\`${quote}\``] }
      );
    } else if (text.startsWith("accDescr")) {
      diagnostics.error(
        "UNCLOSED_ACC_DESCR",
        "Unclosed accessible description: `accDescr` needs a `:` and a line, or a `{` and a closing `}`.",
        where
      );
    } else if (text.startsWith("accTitle")) {
      diagnostics.error("UNEXPECTED_CHARACTER", "Expected `:` after `accTitle`.", where);
    } else {
      const arrow = /^[-<]/.test(text) ? "; an arrow is `-->`, `<--` or `<-->`" : "";
      diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${text}\`${arrow}.`, where);
    }
  }
  /**
   * Skip to the next line break after an error, reporting each lexer error in the skipped text
   * (the token that failed is reported already). A failed line that ends in `{` opens a body
   * that no element owns, so its `}` has an opener.
   */
  recover(depth) {
    const end = skipTo(this.t, this.i, BOUNDARY);
    this.freezeProbe(end);
    let reported = this.kind() === Kind.Error ? this.t.end[this.i] : -1;
    for (let j = this.i + 1; j < end; j++) {
      if (this.kind(j) !== Kind.Error) continue;
      if (this.t.start[j] !== reported) this.badCharacters(j);
      reported = this.t.end[j];
    }
    if (this.open.length === depth && end > this.i && this.kind(end - 1) === BETA.Lbrace) {
      this.open.push({ list: this.open[this.open.length - 1]?.list ?? this.children });
    }
    this.i = end;
  }
  /**
   * Recovery skips the tokens from here to the boundary `end` of the failed line, the boundary
   * included: a cursor in them is on the failed line, where the parser accepts nothing.
   */
  freezeProbe(end) {
    const probe = this.probe;
    if (!probe) return;
    probe.freeze();
    for (let j = this.i; j <= end; j++) {
      if (probe.isAt(this.t, j, this.pre.bodyStart)) probe.freeze(true);
    }
  }
  /** Run one statement rule; on failure, recover. */
  statement(rule) {
    const depth = this.open.length;
    try {
      rule();
    } catch (error) {
      if (error !== STOP && error !== DROP) throw error;
      if (error === DROP) this.skipLine();
      else this.recover(depth);
    }
  }
  /** Skip a dropped line to its line break, which reports nothing more. */
  skipLine() {
    const end = skipTo(this.t, this.i, BOUNDARY);
    this.freezeProbe(end);
    this.i = end;
  }
  // ---- rules --------------------------------------------------------------------------
  expect(kind, hint) {
    this.tested([kind]);
    if (this.kind() !== kind) this.fail([kind], hint);
    return this.i++;
  }
  /** An id: any word but the six that open a statement. */
  idToken() {
    this.tested(ID_LIST);
    if (ID_KINDS[this.kind()] === 1) return this.i++;
    const word = RESERVED[this.kind()] === 1 ? `\`${this.raw().split(/[\s:]/, 1)[0]}\`` : "";
    return this.fail(
      [BETA.Id],
      word ? `${word} starts a statement, so it cannot be an id` : void 0
    );
  }
  /** The end of a statement: a line break or the end of the text. */
  eol(hint = ONE_PER_LINE) {
    const k = this.kind();
    if (k === Kind.EOF) return;
    if (k !== Kind.Newline) this.fail([Kind.Newline, Kind.EOF], hint);
    this.i++;
  }
  /**
   * The text inside the quotes of a string token, `\` escapes resolved: `\n` is a line break
   * (#1368: a written `\n` breaks every label), any other character stands for itself.
   */
  unquote(j) {
    return this.raw(j).slice(1, -1).replace(/\\(.)/g, (_, c) => c === "n" ? "\n" : c);
  }
  quoted(hint) {
    return this.unquote(this.expect(BETA.String, hint));
  }
  place(node) {
    const frame = this.open[this.open.length - 1];
    (frame ? frame.list : this.children).push(node);
  }
  /** `NEWLINE* "c4-beta" kind?` */
  header() {
    while (this.kind() === Kind.Newline) this.i++;
    this.tested(HEADER_LIST);
    if (this.kind() !== BETA.Header) this.fail(HEADER_LIST);
    const start = this.range(this.i++);
    this.tested(KIND_LIST);
    const word = this.kind();
    const kind = KIND_NAMES.get(word);
    if (DIAGRAM_KINDS[word] !== 1 && ID_KINDS[word] === 1) {
      this.reject(
        C4BETA_UNKNOWN_DIAGRAM_KIND,
        `Unknown diagram kind \`${this.raw()}\`: use \`context\`, \`container\`, \`component\`, \`dynamic\` or \`deployment\`.`
      );
    }
    const range = { start: start.start, end: kind ? this.range(this.i++).end : start.end };
    this.children.push({ id: "header", type: "Header", range, ...kind ? { kind } : {} });
    this.state.statement("header", range);
    this.eol();
  }
  /** `(statement? NEWLINE)* EOF` */
  document() {
    for (; ; ) {
      const k = this.kind();
      this.testedAtLineStart(k);
      if (k === Kind.EOF) return;
      if (k === Kind.Newline) this.i++;
      else this.statement(() => this.open.length > 0 ? this.inBody(k) : this.top(k));
    }
  }
  /**
   * Probe hook for what may start a statement: at every line start, a blank line and the last
   * line included. The end of the text after a statement with no line break is mid-line.
   */
  testedAtLineStart(k) {
    if (k === Kind.EOF && this.kind(this.i - 1) !== Kind.Newline) return;
    this.tested(this.open.length > 0 ? BODY_LIST : TOP_LIST);
  }
  /** The statement at the top level. */
  top(k) {
    if (ID_KINDS[k] === 1 && ARROWS2[this.kind(this.i + 1)] === 1) this.relation();
    else if (k === BETA.Step) this.relation();
    else if (ELEMENT_KINDS[k] === 1) this.element();
    else if (TEXT_TYPES.has(k)) this.text(k);
    else this.topOther(k);
  }
  topOther(k) {
    if (k === BETA.Direction) this.direction();
    else if (k === BETA.Legend) this.legend();
    else if (k === BETA.Style) this.style();
    else if (k === BETA.Rbrace) this.fail([], "no `{` is open to close");
    else if (k === BETA.Lbrace)
      this.fail(STATEMENT_START, "a body starts with `{` at the end of its element line");
    else if (ID_KINDS[k] === 1 && ID_KINDS[this.kind(this.i + 1)] === 1) {
      this.reject(
        C4BETA_UNKNOWN_ELEMENT_KIND,
        `Unknown element kind \`${this.raw()}\`: use \`person\`, \`softwareSystem\`, \`container\`, \`component\`, \`group\`, \`deploymentNode\` or \`infrastructureNode\`.`
      );
    } else if (ID_KINDS[k] === 1) {
      this.i++;
      this.fail(ARROW_LIST, "a relation is `a --> b`");
    } else this.fail(STATEMENT_START);
  }
  /** The statement inside a body: an element, or the `}` that ends it. */
  inBody(k) {
    if (k === BETA.Rbrace) this.close();
    else if (ELEMENT_KINDS[k] === 1 && ARROWS2[this.kind(this.i + 1)] !== 1) this.element();
    else
      this.fail(IN_BODY, "a body holds elements only; relations, styles and the rest go outside");
  }
  /** `}` ends the innermost body. */
  close() {
    const frame = this.open.pop();
    if (frame?.node) frame.node.range.end = this.range().end;
    if (frame?.span) this.state.endStatement(frame.span, this.range().end);
    this.i++;
    this.eol("put the `}` on a line of its own, with nothing after it");
  }
  unclosed() {
    for (const { node } of this.open) {
      if (!node) continue;
      this.state.diagnostics.error(
        "UNCLOSED_BLOCK",
        `Unclosed body: the \`{\` of \`${node.name}\` has no closing \`}\`.`,
        node.idRange,
        eofNote(this.src)
      );
    }
  }
  /** `elemKind id STRING (STRING STRING?)? ("instances" STRING)? TAG* body?` */
  element() {
    const kind = ELEMENT_NAMES.get(this.kind()) ?? "person";
    const first = this.range(this.i++);
    const idAt = this.idToken();
    const name = this.raw(idAt);
    const label = this.quoted(`an element has a name in quotes, as in \`${kind} ${name} "Name"\``);
    const node = {
      id: this.ids.next(`element:${name}`),
      type: "Element",
      range: { ...first },
      kind,
      name,
      idRange: this.range(idAt),
      label,
      tags: [],
      children: []
    };
    marked(node, "label", label);
    this.fields(node);
    node.range.end = this.range(this.i - 1).end;
    this.counted(node);
    this.body(node);
  }
  /** `(STRING STRING?)? ("instances" STRING)? TAG*` after an element's name. */
  fields(node) {
    this.tested(AFTER_NAME_LIST);
    if (this.kind() === BETA.String) {
      node.description = marked(node, "description", this.unquote(this.i++));
      this.tested(AFTER_NAME_LIST);
    }
    if (node.description !== void 0 && this.kind() === BETA.String) {
      node.technology = marked(node, "technology", this.unquote(this.i++));
      this.tested(AFTER_TECHNOLOGY_LIST);
    }
    if (this.kind() === BETA.Instances) {
      this.i++;
      node.instances = marked(
        node,
        "instances",
        this.quoted('`instances` takes a number in quotes, as in `instances "3"`')
      );
      this.tested(AFTER_TAG_LIST);
    }
    while (this.kind() === BETA.Tag) {
      node.tags.push(this.raw(this.i++).slice(3));
      this.tested(AFTER_TAG_LIST);
    }
  }
  counted(node) {
    const { diagnostics } = this.state;
    this.place(node);
    this.state.symbol(node.name, "element", node.idRange, "def");
    checkLimit(
      diagnostics,
      "maxNodes",
      ++this.elementCount,
      this.options.maxNodes,
      "elements",
      node.range
    );
    if (this.open.length > 0) this.depths.push({ depth: this.open.length, range: node.idRange });
  }
  /** The `{` of an element, then its line break, or `}` at once; else the end of the line. */
  body(node) {
    if (this.kind() !== BETA.Lbrace) {
      this.state.statement("element", node.range);
      return this.eol(ELEMENT_SHAPE);
    }
    this.i++;
    if (this.kind() === BETA.Rbrace) {
      node.range.end = this.range(this.i++).end;
      this.state.statement("element", node.range);
      return this.eol();
    }
    if (this.kind() !== Kind.EOF) this.expect(Kind.Newline, "start the body on the next line");
    const span = this.state.beginStatement("element", node.range.start);
    this.open.push({ list: node.children, node, span });
  }
  /** `(STEP ":")? id arrow id (":" STRING STRING?)? TAG*` */
  relation() {
    const first = this.range();
    let step;
    if (this.kind() === BETA.Step) {
      step = Number(this.raw(this.i++));
      this.expect(BETA.Colon);
    }
    const left = this.idToken();
    const arrow = this.kind();
    if (ARROWS2[arrow] !== 1) this.fail(ARROW_LIST, "a relation is `a --> b`");
    this.tested(ARROW_LIST);
    this.i++;
    const right = this.idToken();
    this.tested(AFTER_END_LIST);
    const [from, to] = arrow === BETA.ArrowLeft ? [right, left] : [left, right];
    const node = {
      id: this.ids.next(`rel:${this.raw(from)}->${this.raw(to)}`),
      type: "Relation",
      range: { ...first },
      from: this.raw(from),
      fromRange: this.range(from),
      to: this.raw(to),
      toRange: this.range(to),
      start: arrow === BETA.ArrowBoth ? "arrow" : "none",
      end: arrow === BETA.ArrowUndirected ? "none" : "arrow",
      tags: [],
      ...step === void 0 ? {} : { step }
    };
    this.labels(node);
    node.range.end = this.range(this.i - 1).end;
    this.place(node);
    this.state.symbol(node.from, "element", node.fromRange, "ref");
    this.state.symbol(node.to, "element", node.toRange, "ref");
    this.state.statement("relation", node.range);
    checkLimit(
      this.state.diagnostics,
      "maxEdges",
      ++this.relationCount,
      this.options.maxEdges,
      "relations",
      node.range
    );
    this.eol();
  }
  /** `(":" STRING STRING?)? TAG*` */
  labels(node) {
    if (this.kind() === BETA.Colon) {
      this.i++;
      node.description = marked(
        node,
        "description",
        this.quoted('a relation label is quoted, as in `a --> b : "Uses"`')
      );
      this.tested(AFTER_LABEL_LIST);
      if (this.kind() === BETA.String) {
        node.technology = marked(node, "technology", this.unquote(this.i++));
        this.tested(AFTER_RELATION_LIST);
      }
    }
    while (this.kind() === BETA.Tag) {
      node.tags.push(this.raw(this.i++).slice(3));
      this.tested(AFTER_RELATION_LIST);
    }
  }
  /** `title …`, `accTitle: …` and `accDescr …`: the value is what follows the keyword. */
  text(k) {
    const j = this.i++;
    const type = TEXT_TYPES.get(k) ?? "Title";
    const range = this.range(j);
    const text = textValue(type, this.raw(j));
    const word = type.charAt(0).toLowerCase() + type.slice(1);
    this.children.push({ id: this.ids.next(word), type, range, text });
    this.state.statement(word, range);
    this.eol();
  }
  direction() {
    const start = this.range(this.i++);
    this.tested(DIRECTION_LIST);
    const direction = DIRECTIONS.get(this.kind());
    if (!direction) this.fail([BETA.Tb], "write `direction TB`, `BT`, `LR` or `RL`");
    const range = { start: start.start, end: this.range(this.i++).end };
    this.children.push({ id: this.ids.next("direction"), type: "Direction", range, direction });
    this.state.statement("direction", range);
    this.eol();
  }
  legend() {
    const start = this.range(this.i++);
    this.tested(LEGEND_LIST);
    if (this.kind() !== BETA.On && this.kind() !== BETA.Off)
      this.fail([BETA.On], "write `legend on` or `legend off`");
    const on = this.kind() === BETA.On;
    const range = { start: start.start, end: this.range(this.i++).end };
    this.children.push({ id: this.ids.next("legend"), type: "Legend", range, on });
    this.state.statement("legend", range);
    this.eol();
  }
  /** `style id entry ("," entry)*` */
  style() {
    const start = this.range(this.i++);
    const target = this.raw(this.idToken());
    const entries = [this.entry()];
    while (this.kind() === BETA.Comma) {
      this.i++;
      entries.push(this.entry());
    }
    const range = { start: start.start, end: this.range(this.i - 1).end };
    this.children.push({ id: `style:${++this.styleCount}`, type: "Style", range, target, entries });
    this.state.statement("style", range);
    this.eol();
  }
  /** `id ":" (HEX | COLOR_FUNCTION | id)` */
  entry() {
    const key = this.idToken();
    this.expect(BETA.Colon, "a style entry is `key:value`, as in `fill:#1f2937`");
    this.tested(VALUE_LIST);
    const k = this.kind();
    if (this.unreadableValue()) this.dropStyle(key);
    const value = k === BETA.Hex || k === BETA.ColorFunction ? this.i++ : this.idToken();
    this.tested(AFTER_ENTRY_LIST);
    return {
      key: this.raw(key),
      value: this.raw(value),
      range: { start: this.range(key).start, end: this.range(value).end }
    };
  }
  /**
   * A style value the lexer cannot read: stray characters (`#12`, `(`), or a word they follow
   * with no blank between (`rgb(1, 2` with no `)`). An unclosed text is an error as elsewhere.
   */
  unreadableValue() {
    const glued = ID_KINDS[this.kind()] === 1 && this.t.start[this.i + 1] === this.t.end[this.i];
    return this.strayAt(this.i) || glued && this.strayAt(this.i + 1);
  }
  /** Token `j` is stray characters, not an unclosed text. */
  strayAt(j) {
    const c = this.src.charCodeAt(this.t.start[j] ?? 0);
    return this.kind(j) === Kind.Error && c !== DQUOTE && c !== APOSTROPHE;
  }
  /** Drop the `style` line whose entry `key` has an unreadable value: one warning names it. */
  dropStyle(key) {
    const start = this.range(key).start;
    const end = this.valueEnd(this.range().start);
    const text = this.src.slice(start, end);
    const quoted = text.length > QUOTED_VALUE ? `${text.slice(0, QUOTED_VALUE)}\u2026` : text;
    this.unreadable.push({ range: { start, end }, what: `\`${quoted}\`` });
    throw DROP;
  }
  /** The end of a style value from `at`: a blank or `,` outside parentheses, `%%` or the line end. */
  valueEnd(at) {
    const { src } = this;
    let depth = 0;
    let i = at;
    for (; i < src.length; i++) {
      const c = src.charCodeAt(i);
      if (c === LF || c === CR || c === PERCENT && src.charCodeAt(i + 1) === PERCENT) break;
      if (c === LPAREN) depth++;
      else if (c === RPAREN) depth--;
      else if (depth <= 0 && (isBlank(c) || c === COMMA)) break;
    }
    return i;
  }
};
function marked(node, field, value) {
  if (isMarkdownString(value)) (node.markdown ??= []).push(field);
  return value;
}
function textValue(type, raw) {
  if (type === "Title") return raw.slice("title".length).trim();
  const rest = raw.slice(raw.search(/[:{]/));
  if (!rest.startsWith("{")) return rest.slice(1).trim();
  return rest.slice(1, -1).split(/\r\n|\r|\n/).map((line) => line.trim()).join("\n").trim();
}

// diagram-c4/src/render/metrics.ts
var C4_RENDER_METRICS = {
  /** v12 `styles.js`: an element's outline is 2px. */
  elementStroke: 2,
  /** v12 `svgDraw.ts`: a boundary's frame and a relation's line are 1px. */
  boundaryStroke: 1,
  relationStroke: 1,
  /** v12 `svgDraw.ts`: a boundary's dash (a deployment node's frame is solid). */
  boundaryDash: "7 7",
  /** v12's `edge-pattern-dashed` and `edge-pattern-dotted` dashes, which a c4-beta `line:` key names. */
  relationDashed: "3",
  relationDotted: "2",
  /** v12's arrowhead marker: the layout's size (`C4_METRICS.arrow`), the room labels keep off. */
  arrowLength: C4_METRICS.arrow,
  arrowWidth: C4_METRICS.arrow
};

// diagram-c4/src/render/paint.ts
var PART_VARIABLE = { bg: "BgColor", border: "BorderColor" };
function paletteVariable(kind, part) {
  const group2 = kind.replace(/_(?:db|queue)$/, "").split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
  return `c4${group2}${PART_VARIABLE[part]}`;
}
var Colours = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  dropped = [];
  read = /* @__PURE__ */ new Map();
  /** The theme variable `name` as paint, read once. */
  theme(name) {
    let paint = this.read.get(name);
    if (paint === void 0) this.read.set(name, paint = this.ctx.theme.color(name));
    return paint;
  }
  /** The theme variable `name` as a colour, for measuring; undefined if it is not one. */
  themeRgba(name) {
    return parseColor(this.ctx.theme.value(name));
  }
  /**
   * `value` if the colour check allows it; else undefined, and `where` noted when one was given.
   * An empty value is not given: v12 reads an empty positional slot (`UpdateElementStyle(a,,,…)`)
   * as "the default", so it draws the default with no warning (#774).
   */
  checked(value, where, ast) {
    if (value === void 0 || value === "") return void 0;
    const colour = typeof value === "string" ? checkCssColor(value) : void 0;
    const given = JSON.stringify(value);
    if (colour === void 0 && !this.dropped.some((d) => d.where === where && d.value === given))
      this.dropped.push({ where, value: given, ...ast ? { ast } : {} });
    return colour;
  }
};
var TEXT_CONTRAST = 4.5;
function textOn(colours, fill, name) {
  const ink = inkOn(colours, fill);
  if (ink === void 0 || ink(name) >= TEXT_CONTRAST) return colours.theme(name);
  return colours.theme(ink("background") >= ink("textColor") ? "background" : "textColor");
}
function inkOn(colours, fill) {
  const given = fill === void 0 ? void 0 : parseColor(String(fill));
  const page = given && given[3] < 1 ? colours.themeRgba("background") : void 0;
  const on = given && page ? composite(given, page) : given;
  if (on === void 0) return void 0;
  return (name) => {
    const c = colours.themeRgba(name);
    return c ? contrastRatio(c, on) : Infinity;
  };
}
function elementText(colours, chosen) {
  const ink = inkOn(colours, chosen);
  const own = "c4ElementTextColor";
  const alt = "c4ElementAltTextColor";
  if (ink === void 0 || ink(own) >= TEXT_CONTRAST || ink(own) >= ink(alt))
    return colours.theme(own);
  return colours.theme(alt);
}
var named = (name, owner) => `$${name} of ${owner}`;
function paints(model, layout, ctx) {
  const colours = new Colours(ctx);
  const boundaries = boundaryPaints(model, layout, colours);
  const elements = elementPaints(model, layout, ctx, colours);
  const relations = relationPaints(model, layout, colours);
  const title = layout.title ? colours.theme("c4TitleColor") : void 0;
  if (colours.dropped.length > 0) ctx.warn(colourWarning(colours.dropped));
  return { elements, boundaries, relations, ...title ? { title } : {} };
}
function boundaryPaints(model, layout, colours) {
  const out = /* @__PURE__ */ new Map();
  for (const b of layout.boundaries) {
    const { alias, ast, bgColor, borderColor } = model.boundaries[b.index];
    const bg = colours.checked(bgColor, named("bgColor", alias), ast);
    const fill = bg ?? "none";
    const stroke = colours.checked(borderColor, named("borderColor", alias), ast) ?? colours.theme("c4BoundaryColor");
    const header2 = b.label ?? b.type ?? b.descr;
    out.set(b.index, {
      fill,
      stroke,
      ...header2 ? { text: textOn(colours, bg, "c4BoundaryColor") } : {}
    });
  }
  return out;
}
function kindPalette(ctx, colours) {
  const section = c4Section(ctx.config);
  const palette = /* @__PURE__ */ new Map();
  return (kind) => {
    let got = palette.get(kind);
    if (!got) {
      const set = (part) => colours.checked(section[`${kind}_${part}_color`], `c4.${kind}_${part}_color`);
      const chosenBg = set("bg");
      got = {
        bg: chosenBg ?? colours.theme(paletteVariable(kind, "bg")),
        border: set("border") ?? colours.theme(paletteVariable(kind, "border")),
        ...chosenBg ? { chosenBg } : {}
      };
      palette.set(kind, got);
    }
    return got;
  };
}
function elementPaints(model, layout, ctx, colours) {
  const kindPaint = kindPalette(ctx, colours);
  const out = /* @__PURE__ */ new Map();
  for (const e of layout.elements) {
    const { alias, ast, bgColor, borderColor, fontColor } = model.elements[e.index];
    const { bg, border, chosenBg } = kindPaint(e.kind);
    const styled = colours.checked(bgColor, named("bgColor", alias), ast);
    out.set(e.index, {
      fill: styled ?? bg,
      stroke: colours.checked(borderColor, named("borderColor", alias), ast) ?? border,
      text: colours.checked(fontColor, named("fontColor", alias), ast) ?? elementText(colours, styled ?? chosenBg)
    });
  }
  return out;
}
function relationPaints(model, layout, colours) {
  const out = /* @__PURE__ */ new Map();
  for (const r of layout.relations) {
    const { from, to, ast, lineColor, textColor } = model.relations[r.index];
    const owner = `${from} -> ${to}`;
    const stroke = colours.checked(lineColor, named("lineColor", owner), ast) ?? colours.theme("c4RelationColor");
    const given = colours.checked(textColor, named("textColor", owner), ast);
    const text = r.label || r.techn ? given ?? colours.theme("c4EdgeLabelColor") : void 0;
    const head = colours.theme("textColor");
    out.set(r.index, {
      stroke,
      head,
      ...text ? { text, labelBkg: colours.theme("c4EdgeLabelBackground") } : {}
    });
  }
  return out;
}
function colourWarning(dropped) {
  const astIds = [...new Set(dropped.flatMap((d) => d.ast ? [d.ast] : []))];
  const config = dropped.find((d) => d.ast === void 0);
  return {
    code: C4_COLOR_INVALID,
    message: `Not a colour, so the default is drawn instead: ${dropped.map((d) => `${d.where} ${d.value}`).join(", ")}`,
    ...config ? { path: config.where } : {},
    ...astIds.length > 0 ? { astIds } : {}
  };
}

// diagram-c4/src/layout/path.ts
function c4RelationPath(rel2, startTrim = 0, endTrim = 0) {
  const p = rel2.points;
  const first = p[0];
  const last = p[p.length - 1];
  const from = { x: first.x - rel2.start.dx * startTrim, y: first.y - rel2.start.dy * startTrim };
  const to = { x: last.x - rel2.end.dx * endTrim, y: last.y - rel2.end.dy * endTrim };
  if (rel2.route === "loop" && rel2.controls) {
    const [c1, c2] = rel2.controls;
    return [
      { op: "M", ...from },
      { op: "C", x1: c1.x, y1: c1.y, x2: c2.x, y2: c2.y, ...to }
    ];
  }
  const out = [{ op: "M", ...from }];
  for (let i = 1; i < p.length - 1; i++) {
    const prev = p[i - 1];
    const at = p[i];
    const next = p[i + 1];
    const ix = Math.sign(at.x - prev.x);
    const iy = Math.sign(at.y - prev.y);
    const ox = Math.sign(next.x - at.x);
    const oy = Math.sign(next.y - at.y);
    const r = Math.min(
      C4_METRICS.corner,
      Math.abs(at.x - prev.x + at.y - prev.y) / 2,
      Math.abs(next.x - at.x + next.y - at.y) / 2
    );
    out.push({ op: "L", x: at.x - ix * r, y: at.y - iy * r });
    out.push({ op: "Q", x1: at.x, y1: at.y, x: at.x + ox * r, y: at.y + oy * r });
  }
  out.push({ op: "L", ...to });
  return out;
}

// diagram-c4/src/render/text.ts
function fontAttrs(scene, label) {
  const { font } = label;
  const family = font.family === scene.family ? void 0 : checkStyle(["font-family:" + font.family]).text["font-family"];
  let weight;
  if (font.weight >= FONT_WEIGHT.bold) weight = "bold";
  else if (font.weight !== FONT_WEIGHT.normal) weight = String(font.weight);
  return { "font-family": family, "font-size": font.size, "font-weight": weight };
}
function drawText(scene, { label, cls, fill, dataId }) {
  scene.w.label(label.text, label.x + label.width / 2, label.y + label.height / 2, {
    class: cls,
    "data-id": dataId,
    fill,
    ...fontAttrs(scene, label)
  });
}

// diagram-c4/src/render/relations.ts
var RELATION_KINDS = new Set(C4_RELATION_KINDS);
var kindOf = (kind) => RELATION_KINDS.has(kind) ? kind : "rel";
function drawRelation(scene, rel2) {
  const { w, view, paint } = scene;
  const colours = paint.relations.get(rel2.index);
  const dataId = `${rel2.from}->${rel2.to}`;
  w.open("g", { class: "c4-relation", "data-id": dataId });
  const descr = view.relationTitle(rel2.index);
  if (descr) {
    w.open("title");
    w.text(descr);
    w.close();
  }
  w.plainEdge({
    class: `c4-rel c4-rel-${kindOf(rel2.kind)}`,
    "data-id": dataId,
    "data-ast": rel2.ast,
    d: linePath(w, rel2),
    fill: "none",
    stroke: colours.stroke,
    "stroke-width": C4_RENDER_METRICS.relationStroke,
    "stroke-dasharray": colours.dash
  });
  if (rel2.startArrow) arrowhead(w, rel2.start, colours.head);
  if (rel2.endArrow) arrowhead(w, rel2.end, colours.head);
  const lines = [rel2.label, rel2.techn].filter((l) => l !== void 0);
  const box = rel2.labelBox;
  if (colours.text && colours.labelBkg && box && lines.length > 0)
    edgeLabel(w, stacked(lines), { x: box.x + box.width / 2, y: box.y + box.height / 2 }, dataId, {
      fill: colours.labelBkg,
      stroke: colours.stroke,
      text: { fill: colours.text, ...fontAttrs(scene, lines[0]) },
      patch: labelRoomOf(scene.ctx.units)
    });
  w.close();
}
function stacked(parts) {
  const first = parts[0].text;
  const baselines = [];
  let top = 0;
  for (const { text } of parts) {
    text.lines.forEach(
      (_, i) => baselines.push(top + (text.baselines?.[i] ?? i * text.lineHeight + text.baseline))
    );
    top += text.height;
  }
  return {
    lines: parts.flatMap((p) => p.text.lines),
    lineHeight: first.lineHeight,
    baseline: first.baseline,
    height: top,
    width: Math.max(...parts.map((p) => p.text.width)),
    ...parts.some((p) => p.text.baselines) ? { baselines } : {}
  };
}
function linePath(w, rel2) {
  const path = w.path();
  const trim = (arrow) => arrow ? C4_RENDER_METRICS.arrowLength : 0;
  for (const c of c4RelationPath(rel2, trim(rel2.startArrow), trim(rel2.endArrow))) {
    if (c.op === "Q") path.quadTo(c.x1, c.y1, c.x, c.y);
    else if (c.op === "C") path.curveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
    else if (c.op === "M") path.moveTo(c.x, c.y);
    else path.lineTo(c.x, c.y);
  }
  return path.done();
}
function arrowhead(w, end, fill) {
  const half = C4_RENDER_METRICS.arrowWidth / 2;
  const bx = end.x - end.dx * C4_RENDER_METRICS.arrowLength;
  const by = end.y - end.dy * C4_RENDER_METRICS.arrowLength;
  const d = w.path().moveTo(end.x, end.y).lineTo(bx - end.dy * half, by + end.dx * half).lineTo(bx + end.dy * half, by - end.dx * half).close().done();
  w.leaf("path", { class: "marker", d, fill, stroke: "none" });
}

// diagram-c4/src/render/shapes.ts
var CONTAINER = "label-container";
function drawShape(w, { shape, box, paint, line }) {
  const { x, y, width: W, height: H } = box;
  const outline = { class: CONTAINER, ...paint };
  const inner = { ...line, fill: "none" };
  switch (shape) {
    case "rounded":
      w.outline("node", "rect", { ...outline, x, y, width: W, height: H, rx: C4_METRICS.shapeRadius });
      return;
    case "person": {
      const { head, body } = personParts(box);
      w.outline("node", "rect", { ...outline, ...body, rx: C4_METRICS.shapeRadius });
      w.outline("node", "circle", { ...outline, cx: head.cx, cy: head.cy, r: head.r });
      return;
    }
    case "cyl": {
      const rx = W / 2;
      const ry = Math.min(capRy(W), H / 2);
      const barrel = { left: x, right: x + W, top: y + ry, bottom: y + H - ry, rx, ry };
      w.outline("node", "path", { ...outline, d: cylinderPath(w, barrel) });
      w.outline("divider", "path", { ...inner, d: cylinderRim(w, barrel) });
      return;
    }
    case "h-cyl": {
      const ry = H / 2;
      const rx = Math.min(queueRx(H), W / 2);
      const barrel = { left: x + rx, right: x + W - rx, top: y, bottom: y + H, rx, ry };
      w.outline("node", "path", { ...outline, d: queuePath(w, barrel) });
      w.outline("divider", "path", { ...inner, d: queueRim(w, barrel) });
      return;
    }
    case "fr-rect": {
      w.outline("node", "rect", { ...outline, x, y, width: W, height: H });
      const left = x + C4_METRICS.frameInset;
      const right = x + W - C4_METRICS.frameInset;
      const d = segments(w, [left, y, left, y + H, right, y, right, y + H]);
      w.outline("divider", "path", { ...inner, d });
    }
  }
}

// diagram-c4/src/render/render.ts
function renderC4(model, layout, ctx, w) {
  const view = {
    name: "c4",
    maxWidth: c4Section(ctx.config).useMaxWidth,
    accTitle: model.accTitle.trim(),
    accDescr: model.accDescr.trim(),
    relationTitle: (index) => model.relations[index].descr?.trim()
  };
  drawScene(view, layout, paints(model, layout, ctx), ctx, w);
}
function drawScene(view, layout, paint, ctx, w) {
  const scene = { w, ctx, view, layout, paint, family: ctx.theme.value("fontFamily") };
  openRoot(scene);
  if (layout.title && scene.paint.title)
    drawText(scene, { label: layout.title, cls: "c4-title", fill: scene.paint.title });
  if (layout.boundaries.length > 0) {
    w.open("g", { class: "c4-boundaries" });
    for (const b of layout.boundaries) drawBoundary(scene, b);
    w.close();
  }
  if (layout.elements.length > 0) {
    w.open("g", { class: "c4-elements" });
    for (const e of layout.elements) drawElement(scene, e);
    w.close();
  }
  if (layout.relations.length > 0) {
    w.open("g", { class: "c4-relations" });
    for (const r of layout.relations) drawRelation(scene, r);
    w.close();
  }
  drawLegend(scene);
  w.close();
}
function drawLegend(scene) {
  const { w, layout, paint } = scene;
  if (!layout.legend || !paint.legend) return;
  const { text, rows: rows2 } = paint.legend;
  w.open("g", { class: "c4-legend" });
  drawText(scene, { label: layout.legend.title, cls: "c4-legend-title", fill: text });
  layout.legend.rows.forEach((row, i) => {
    const { fill, stroke } = rows2[i];
    const { x, y, width, height } = row.swatch;
    w.leaf("rect", {
      class: "c4-legend-swatch",
      x,
      y,
      width,
      height,
      fill,
      stroke,
      "stroke-width": C4_RENDER_METRICS.elementStroke
    });
    drawText(scene, { label: row.label, cls: "c4-legend-label", fill: text });
  });
  w.close();
}
function openRoot({ w, ctx, view, layout }) {
  const font = ctx.theme.font();
  openSvgRoot(w, ctx, {
    name: view.name,
    viewBox: { width: layout.width, height: layout.height },
    maxWidth: view.maxWidth !== false,
    title: view.accTitle,
    desc: view.accDescr,
    attrs: { "font-family": font }
  });
}
function drawBoundary(scene, b) {
  const { w, paint } = scene;
  const colours = paint.boundaries.get(b.index);
  const frame = b.nodeKind ? { cls: "c4-boundary c4-deployment-node", dash: void 0 } : { cls: "c4-boundary", dash: C4_RENDER_METRICS.boundaryDash };
  w.open("g", { class: frame.cls, "data-id": b.alias, "data-ast": b.ast });
  w.leaf("rect", {
    x: b.box.x,
    y: b.box.y,
    width: b.box.width,
    height: b.box.height,
    rx: C4_METRICS.boundaryRadius,
    fill: colours.fill,
    stroke: colours.stroke,
    "stroke-width": C4_RENDER_METRICS.boundaryStroke,
    "stroke-dasharray": frame.dash
  });
  const fill = colours.text;
  if (fill) {
    const dataId = b.alias;
    if (b.label) drawText(scene, { label: b.label, cls: "c4-boundary-label", fill, dataId });
    if (b.type) drawText(scene, { label: b.type, cls: "c4-boundary-type", fill, dataId });
    if (b.descr) drawText(scene, { label: b.descr, cls: "c4-boundary-descr", fill, dataId });
  }
  w.close();
}
var elementClass = (kind) => `node c4-shape c4-${kind}${isExternal(kind) ? " c4-external" : ""}`;
function drawElement(scene, e) {
  const { w, paint } = scene;
  const colours = paint.elements.get(e.index);
  w.open("g", { class: elementClass(e.kind), "data-id": e.alias, "data-ast": e.ast });
  const line = { stroke: colours.stroke, "stroke-width": C4_RENDER_METRICS.elementStroke };
  drawShape(w, { shape: e.shape, box: e.box, paint: { ...line, fill: colours.fill }, line });
  w.open("g", { class: "label", "data-id": e.alias });
  const fill = colours.text;
  if (e.name) drawText(scene, { label: e.name, cls: "c4-name", fill });
  if (e.type) drawText(scene, { label: e.type, cls: "c4-type", fill });
  if (e.descr) drawText(scene, { label: e.descr, cls: "c4-descr", fill });
  w.close();
  w.close();
}

// diagram-c4/src/beta/paint.ts
var DASH2 = {
  dashed: C4_RENDER_METRICS.relationDashed,
  dotted: C4_RENDER_METRICS.relationDotted
};
var StyleColours = class {
  dropped = [];
  check(said) {
    if (!said) return void 0;
    const paint = styleColour(said.value);
    const seen = (d) => d.ast === said.ast && d.key === said.key && d.value === said.value;
    if (paint === void 0 && !this.dropped.some(seen)) this.dropped.push(said);
    return paint;
  }
};
function styleColourWarning(dropped) {
  const named2 = dropped.map((d) => `\`${d.key}:${d.value}\` in \`style ${d.target}\``);
  return {
    code: C4_COLOR_INVALID,
    message: `Not a colour, so the theme colour is drawn instead (${COLOUR_FORMS}): ${named2.join(", ")}.`,
    astIds: [...new Set(dropped.map((d) => d.ast))]
  };
}
function coloursOf(keys, checker) {
  const check = (key) => checker.check(keys[key]);
  const fill = check("fill");
  const stroke = check("stroke") ?? fill;
  const color = check("color");
  return { ...fill ? { fill } : {}, ...stroke ? { stroke } : {}, ...color ? { color } : {} };
}
var PERSON = { color: "c4PersonColor", border: "c4PersonBorder" };
var SYSTEM = { color: "c4SoftwareSystemColor", border: "c4SoftwareSystemBorder" };
var CONTAINER2 = { color: "c4ContainerColor", border: "c4ContainerBorder" };
var COMPONENT = { color: "c4ComponentColor", border: "c4ComponentBorder" };
var INFRASTRUCTURE = {
  color: "c4InfrastructureNodeColor",
  border: "c4InfrastructureNodeBorder"
};
var EXTERNAL2 = { color: "c4ExternalColor", border: "c4ExternalBorder" };
var ROWS = {
  person: PERSON,
  softwareSystem: SYSTEM,
  container: CONTAINER2,
  component: COMPONENT,
  infrastructureNode: INFRASTRUCTURE,
  group: CONTAINER2,
  deploymentNode: CONTAINER2
};
function themed(colours, kind, external) {
  const rows2 = external ? EXTERNAL2 : ROWS[kind];
  return { color: rows2.color, text: colours.theme(rows2.color), stroke: colours.theme(rows2.border) };
}
function elementStyle(st, ast) {
  const element2 = st.elementAt.get(ast);
  return coloursOf(keysOf(st.styles, element2 ? [element2.kind, ...element2.tags] : []), st.checker);
}
function boundaryPaint(st, b) {
  const s = elementStyle(st, b.ast);
  const frame = st.colours.theme("c4BoundaryColor");
  const header2 = b.label ?? b.type ?? b.descr;
  return {
    fill: s.fill ?? "none",
    stroke: s.stroke ?? frame,
    ...header2 ? { text: s.color ?? textOn(st.colours, s.fill, "c4BoundaryColor") } : {}
  };
}
function boundaryPaints2(st, layout) {
  return new Map(layout.boundaries.map((b) => [b.index, boundaryPaint(st, b)]));
}
function elementPaints2(st, layout) {
  return new Map(
    layout.elements.map((e) => {
      const element2 = st.elementAt.get(e.ast);
      const base = themed(st.colours, element2.kind, isExternal(legacyKind(element2)));
      const s = elementStyle(st, e.ast);
      return [
        e.index,
        {
          fill: s.fill ?? st.colours.theme("background"),
          stroke: s.stroke ?? base.stroke,
          text: s.color ?? textOn(st.colours, s.fill, base.color)
        }
      ];
    })
  );
}
function dashOf(keys) {
  const dash = DASH2[keys.line?.value ?? ""];
  return dash ? { dash } : {};
}
function labelOf(colours, r, color) {
  if (!r.label && !r.techn) return {};
  return {
    text: color ?? colours.theme("c4EdgeLabelColor"),
    labelBkg: colours.theme("c4EdgeLabelBackground")
  };
}
function relationPaint(st, r) {
  const { colours } = st;
  const line = colours.theme("c4RelationColor");
  const keys = keysOf(st.styles, st.relationAt.get(r.ast)?.tags ?? []);
  const s = coloursOf(keys, st.checker);
  return {
    stroke: s.stroke ?? line,
    head: s.stroke ?? colours.theme("textColor"),
    ...labelOf(colours, r, s.color),
    ...dashOf(keys)
  };
}
function relationPaints2(st, layout) {
  return new Map(layout.relations.map((r) => [r.index, relationPaint(st, r)]));
}
function betaPaints(model, layout, ctx) {
  const colours = new Colours(ctx);
  const st = {
    elementAt: new Map(model.elements.map((e) => [e.ast, e])),
    relationAt: new Map(model.relations.map((r) => [r.ast, r])),
    styles: stylesByTarget(model),
    colours,
    checker: new StyleColours()
  };
  const boundaries = boundaryPaints2(st, layout);
  const elements = elementPaints2(st, layout);
  const relations = relationPaints2(st, layout);
  const title = layout.title ? colours.theme("c4TitleColor") : void 0;
  const legend = layout.legend && legendPaints(layout.legend, st);
  if (st.checker.dropped.length > 0) ctx.warn(styleColourWarning(st.checker.dropped));
  return {
    elements,
    boundaries,
    relations,
    ...title ? { title } : {},
    ...legend ? { legend } : {}
  };
}
function kindSwatch(row, st) {
  const kind = row.of;
  const base = themed(st.colours, kind, isExternal(row.kind));
  const s = coloursOf(keysOf(st.styles, [kind]), st.checker);
  return { fill: s.fill ?? st.colours.theme("background"), stroke: s.stroke ?? base.stroke };
}
function tagSaid(st, tag, key) {
  const value = tag[key];
  if (value === void 0) return void 0;
  const from = keysOf(st.styles, [tag.name])[key];
  const ast = from?.ast ?? tag.ast;
  return { key, value, target: tag.name, ast };
}
function tagSwatch(tag, st, text) {
  const fill = st.checker.check(tagSaid(st, tag, "fill"));
  const stroke = st.checker.check(tagSaid(st, tag, "stroke"));
  return { fill: fill ?? "none", stroke: stroke ?? fill ?? text };
}
function legendPaints(legend, st) {
  const text = st.colours.theme("textColor");
  const rows2 = legend.rows.map(
    (row) => row.kind ? kindSwatch(row, st) : tagSwatch(row.tag, st, text)
  );
  return { text, rows: rows2 };
}

// diagram-c4/src/beta/render.ts
function renderC4Beta(model, layout, ctx, w) {
  const view = {
    name: "c4beta",
    maxWidth: c4betaSection(ctx.config).useMaxWidth,
    accTitle: model.accTitle.trim(),
    accDescr: model.accDescr.trim(),
    relationTitle: () => void 0
  };
  drawScene(view, layout, betaPaints(model, layout, ctx), ctx, w);
}

// diagram-c4/src/parser/tokens.ts
var F2 = FIRST_DIAGRAM_KIND;
var T = {
  /**
   * `direction[ \t]+TB\b`, tried first in INITIAL: a token that starts with `direction`, through
   * the value (#730; 12.2.0's `.*direction\s+TB[^\n]*` took the rest of the line, from wherever
   * in it the token started).
   */
  DirectionTB: F2,
  /** `direction[ \t]+BT\b`. */
  DirectionBT: F2 + 1,
  /** `direction[ \t]+RL\b`. */
  DirectionRL: F2 + 2,
  /** `direction[ \t]+LR\b`. */
  DirectionLR: F2 + 3,
  /** `title\s[^\n;]+` (the `\s` is not a line break, #683 the `#`), or `title` right before one (D452). */
  Title: F2 + 4,
  /** `accDescription\s[^\n;]+` (#683: v12's stopped at a `#`). */
  AccDescription: F2 + 5,
  /** `accTitle\s*:\s*` (the blanks may span line breaks). */
  AccTitle: F2 + 6,
  /** `[^\n]*` after `accTitle:`: the rest of the line, maybe empty. */
  AccTitleValue: F2 + 7,
  /** `accDescr\s*:\s*`. */
  AccDescr: F2 + 8,
  /** `[^\n]*` after `accDescr:`. */
  AccDescrValue: F2 + 9,
  /** `accDescr\s*\{\s*` (jison returns no token for it). */
  AccDescrBlockStart: F2 + 10,
  /** `[^\}]*` inside `accDescr {`, line breaks included; also its empty match at the end. */
  AccDescrBlockValue: F2 + 11,
  /** The `}` closing `accDescr {` (jison returns no token for it). */
  AccDescrBlockEnd: F2 + 12,
  /** `C4Context` (word-bounded, as every keyword below). */
  C4Context: F2 + 13,
  C4Container: F2 + 14,
  C4Component: F2 + 15,
  C4Dynamic: F2 + 16,
  C4Deployment: F2 + 17,
  PersonExt: F2 + 18,
  Person: F2 + 19,
  SystemQueueExt: F2 + 20,
  SystemDbExt: F2 + 21,
  SystemExt: F2 + 22,
  SystemQueue: F2 + 23,
  SystemDb: F2 + 24,
  System: F2 + 25,
  Boundary: F2 + 26,
  EnterpriseBoundary: F2 + 27,
  SystemBoundary: F2 + 28,
  ContainerQueueExt: F2 + 29,
  ContainerDbExt: F2 + 30,
  ContainerExt: F2 + 31,
  ContainerQueue: F2 + 32,
  ContainerDb: F2 + 33,
  Container: F2 + 34,
  ContainerBoundary: F2 + 35,
  ComponentQueueExt: F2 + 36,
  ComponentDbExt: F2 + 37,
  ComponentExt: F2 + 38,
  ComponentQueue: F2 + 39,
  ComponentDb: F2 + 40,
  Component: F2 + 41,
  /** `Deployment_Node` or `Node`. */
  Node: F2 + 42,
  NodeL: F2 + 43,
  NodeR: F2 + 44,
  Rel: F2 + 45,
  BiRel: F2 + 46,
  /** `Rel_Up` or `Rel_U`. */
  RelU: F2 + 47,
  /** `Rel_Down` or `Rel_D`. */
  RelD: F2 + 48,
  /** `Rel_Left` or `Rel_L`. */
  RelL: F2 + 49,
  /** `Rel_Right` or `Rel_R`. */
  RelR: F2 + 50,
  RelB: F2 + 51,
  RelIndex: F2 + 52,
  UpdateElementStyle: F2 + 53,
  UpdateRelStyle: F2 + 54,
  UpdateLayoutConfig: F2 + 55,
  /**
   * `<<EOF>>` right after a macro keyword: never reached, as in v12 (the line break v12 appended
   * is an error first).
   */
  EofInStruct: F2 + 56,
  /**
   * An empty argument: `(`, blanks and `,` opening the arguments; `,,`; or blanks and `""`
   * (each covers the characters it matched).
   */
  AttributeEmpty: F2 + 57,
  /**
   * An argument's text: inside quotes (`[^"]*`, line breaks included), or unquoted
   * (`[^,)\n]+`, with its leading blanks; D452: v12's `[^,]+` ran over `)` and line breaks).
   * Also the empty match of a quoted argument left open at the end of the text.
   */
  Str: F2 + 58,
  /** `[^=]*` after `$`: a named argument's name, up to the next `=` (maybe empty). */
  StrKey: F2 + 59,
  /** `[^"]+` inside `$name="…"`. */
  StrValue: F2 + 60,
  /** `{` in INITIAL. */
  LBrace: F2 + 61,
  /** `}` in INITIAL. */
  RBrace: F2 + 62,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, in INITIAL only. */
  Eof: F2 + 63,
  /** `(` opening the arguments (jison returns no token for it). */
  ArgsOpen: F2 + 64,
  /** `)` closing a macro (jison returns no token for it). */
  ArgsClose: F2 + 65,
  /** `,` between arguments (jison returns no token for it). */
  Comma: F2 + 66,
  /** Blanks and the `"` opening a quoted argument (jison returns no token for it). */
  QuoteOpen: F2 + 67,
  /** The `"` closing a quoted argument (jison returns no token for it). */
  QuoteClose: F2 + 68,
  /** Blanks and the `$` starting a named argument (jison returns no token for it). */
  KeyStart: F2 + 69,
  /** `=`, blanks and `"` after a named argument's name (jison returns no token for it). */
  KeyEquals: F2 + 70,
  /** The `"` closing a named argument's value (jison returns no token for it). */
  ValueClose: F2 + 71
};
var KEYWORDS2 = /* @__PURE__ */ new Map([
  ["C4Context", T.C4Context],
  ["C4Container", T.C4Container],
  ["C4Component", T.C4Component],
  ["C4Dynamic", T.C4Dynamic],
  ["C4Deployment", T.C4Deployment],
  ["Person_Ext", T.PersonExt],
  ["Person", T.Person],
  ["SystemQueue_Ext", T.SystemQueueExt],
  ["SystemDb_Ext", T.SystemDbExt],
  ["System_Ext", T.SystemExt],
  ["SystemQueue", T.SystemQueue],
  ["SystemDb", T.SystemDb],
  ["System", T.System],
  ["Boundary", T.Boundary],
  ["Enterprise_Boundary", T.EnterpriseBoundary],
  ["System_Boundary", T.SystemBoundary],
  ["ContainerQueue_Ext", T.ContainerQueueExt],
  ["ContainerDb_Ext", T.ContainerDbExt],
  ["Container_Ext", T.ContainerExt],
  ["ContainerQueue", T.ContainerQueue],
  ["ContainerDb", T.ContainerDb],
  ["Container", T.Container],
  ["Container_Boundary", T.ContainerBoundary],
  ["ComponentQueue_Ext", T.ComponentQueueExt],
  ["ComponentDb_Ext", T.ComponentDbExt],
  ["Component_Ext", T.ComponentExt],
  ["ComponentQueue", T.ComponentQueue],
  ["ComponentDb", T.ComponentDb],
  ["Component", T.Component],
  ["Deployment_Node", T.Node],
  ["Node", T.Node],
  ["Node_L", T.NodeL],
  ["Node_R", T.NodeR],
  ["Rel", T.Rel],
  ["BiRel", T.BiRel],
  ["Rel_Up", T.RelU],
  ["Rel_U", T.RelU],
  ["Rel_Down", T.RelD],
  ["Rel_D", T.RelD],
  ["Rel_Left", T.RelL],
  ["Rel_L", T.RelL],
  ["Rel_Right", T.RelR],
  ["Rel_R", T.RelR],
  ["Rel_Back", T.RelB],
  ["RelIndex", T.RelIndex],
  ["UpdateElementStyle", T.UpdateElementStyle],
  ["UpdateRelStyle", T.UpdateRelStyle],
  ["UpdateLayoutConfig", T.UpdateLayoutConfig]
]);
var HEADERS = /* @__PURE__ */ new Set([
  T.C4Context,
  T.C4Container,
  T.C4Component,
  T.C4Dynamic,
  T.C4Deployment
]);
var KEYWORD_MAX = Math.max(...[...KEYWORDS2.keys()].map((k) => k.length));
var JISON_NAMES = {
  [T.DirectionTB]: "direction_tb",
  [T.DirectionBT]: "direction_bt",
  [T.DirectionRL]: "direction_rl",
  [T.DirectionLR]: "direction_lr",
  [T.Title]: "title",
  [T.AccDescription]: "accDescription",
  [T.AccTitle]: "acc_title",
  [T.AccTitleValue]: "acc_title_value",
  [T.AccDescr]: "acc_descr",
  [T.AccDescrValue]: "acc_descr_value",
  [T.AccDescrBlockValue]: "acc_descr_multiline_value",
  [T.C4Context]: "C4_CONTEXT",
  [T.C4Container]: "C4_CONTAINER",
  [T.C4Component]: "C4_COMPONENT",
  [T.C4Dynamic]: "C4_DYNAMIC",
  [T.C4Deployment]: "C4_DEPLOYMENT",
  [T.PersonExt]: "PERSON_EXT",
  [T.Person]: "PERSON",
  [T.SystemQueueExt]: "SYSTEM_EXT_QUEUE",
  [T.SystemDbExt]: "SYSTEM_EXT_DB",
  [T.SystemExt]: "SYSTEM_EXT",
  [T.SystemQueue]: "SYSTEM_QUEUE",
  [T.SystemDb]: "SYSTEM_DB",
  [T.System]: "SYSTEM",
  [T.Boundary]: "BOUNDARY",
  [T.EnterpriseBoundary]: "ENTERPRISE_BOUNDARY",
  [T.SystemBoundary]: "SYSTEM_BOUNDARY",
  [T.ContainerQueueExt]: "CONTAINER_EXT_QUEUE",
  [T.ContainerDbExt]: "CONTAINER_EXT_DB",
  [T.ContainerExt]: "CONTAINER_EXT",
  [T.ContainerQueue]: "CONTAINER_QUEUE",
  [T.ContainerDb]: "CONTAINER_DB",
  [T.Container]: "CONTAINER",
  [T.ContainerBoundary]: "CONTAINER_BOUNDARY",
  [T.ComponentQueueExt]: "COMPONENT_EXT_QUEUE",
  [T.ComponentDbExt]: "COMPONENT_EXT_DB",
  [T.ComponentExt]: "COMPONENT_EXT",
  [T.ComponentQueue]: "COMPONENT_QUEUE",
  [T.ComponentDb]: "COMPONENT_DB",
  [T.Component]: "COMPONENT",
  [T.Node]: "NODE",
  [T.NodeL]: "NODE_L",
  [T.NodeR]: "NODE_R",
  [T.Rel]: "REL",
  [T.BiRel]: "BIREL",
  [T.RelU]: "REL_U",
  [T.RelD]: "REL_D",
  [T.RelL]: "REL_L",
  [T.RelR]: "REL_R",
  [T.RelB]: "REL_B",
  [T.RelIndex]: "REL_INDEX",
  [T.UpdateElementStyle]: "UPDATE_EL_STYLE",
  [T.UpdateRelStyle]: "UPDATE_REL_STYLE",
  [T.UpdateLayoutConfig]: "UPDATE_LAYOUT_CONFIG",
  [T.EofInStruct]: "EOF_IN_STRUCT",
  [T.AttributeEmpty]: "ATTRIBUTE_EMPTY",
  [T.Str]: "STR",
  [T.StrKey]: "STR_KEY",
  [T.StrValue]: "STR_VALUE",
  [T.LBrace]: "LBRACE",
  [T.RBrace]: "RBRACE",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-c4/src/parser/lexer.ts
var DOLLAR = 36;
var S = {
  INITIAL: 0,
  MACRO: 1,
  ATTRIBUTE: 2,
  STRING: 3,
  STRING_KV: 4,
  STRING_KV_KEY: 5,
  STRING_KV_VALUE: 6,
  ACC_TITLE: 7,
  ACC_DESCR: 8,
  ACC_DESCR_MULTILINE: 9
};
var S_NAMES = (() => {
  const out = [];
  for (const [key, n] of Object.entries(S)) out[n] = key === "INITIAL" ? key : key.toLowerCase();
  return out;
})();
var DIRECTIONS2 = [
  ["TB", T.DirectionTB],
  ["BT", T.DirectionBT],
  ["RL", T.DirectionRL],
  ["LR", T.DirectionLR]
];
var DIRECTION = "direction";
var TITLES = [
  ["title", T.Title],
  ["accDescription", T.AccDescription]
];
var LOWER_T = 116;
var ACC_TITLE2 = "accTitle";
var ACC_DESCR2 = "accDescr";
var END_KINDS = {
  [S.INITIAL]: T.Eof,
  [S.MACRO]: T.EofInStruct,
  [S.STRING]: T.Str,
  [S.ACC_TITLE]: T.AccTitleValue,
  [S.ACC_DESCR]: T.AccDescrValue,
  [S.ACC_DESCR_MULTILINE]: T.AccDescrBlockValue
};
var ENTITY = "\uFB02";
var ENTITY_END = "\xB6";
var OPTIONS = { charsPerToken: 5, crlf: "fold", dropSpace: true };
function lex2(src, from, view, probe) {
  return new C4Lexer(src, from, view, OPTIONS).run(probe);
}
function rewritten(view, offsets) {
  const { text, mask } = view;
  let out = text.includes("#") ? text.replace(/#(\w+);/g, (_m, name) => `${ENTITY}${name}${ENTITY_END}`) : text;
  if (mask && out.includes('"')) {
    out = out.replace(
      /"/g,
      (q, i) => ((mask[offsets ? offsets.source(i) : i] ?? 0) & QUOTE) !== 0 ? "'" : q
    );
  }
  return out;
}
var C4Lexer = class extends StateLexer {
  viewText(view) {
    return rewritten(view, this.offsets);
  }
  run(probe) {
    const start = this.p;
    this.trim();
    if (this.p > start) this.emit(Kind.Space, start, this.p);
    if (probe) probe.lexed(this.source(start), this.source(this.p), S_NAMES[S.INITIAL] ?? "");
    this.loop(probe, S_NAMES);
    this.end();
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  /**
   * At the end jison tries the current state's rules once more on the empty text; the ones
   * that match it give one zero-width token, then jison ends with `$end`.
   */
  end() {
    const kind = END_KINDS[this.state];
    if (kind !== void 0) this.emit(kind, this.len, this.len);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The end of the run of U+0020 (`[ ]*`) from `q`. */
  spaceRun(q) {
    let j = q;
    while (this.text.charCodeAt(j) === SPACE) j++;
    return j;
  }
  /**
   * #681: the end of the text a quoted value takes, `[^"]*` from `q` (`end`, the next quote or
   * the end of the text), unless a line in it starts a statement: that is where an unclosed
   * string stops, at the line break before it. v12 read on to the next quote, so a quote left
   * open swallowed the statements after it, up to the quote of one of them.
   */
  stringEnd(q, end) {
    for (let l = this.text.indexOf("\n", q); l !== -1 && l < end; l = this.text.indexOf("\n", l + 1)) {
      if (this.startsMacro(l + 1)) return l;
    }
    return end;
  }
  /** Whether a macro's name and its `(` follow the blanks at `q`. */
  startsMacro(q) {
    const { text } = this;
    const s = this.blanks(q);
    let e = s;
    while (e <= s + KEYWORD_MAX && isWord(text.charCodeAt(e))) e++;
    const kind = KEYWORDS2.get(text.slice(s, e));
    return kind !== void 0 && !HEADERS.has(kind) && text.charCodeAt(e) === LPAREN;
  }
  /** The first `c` at or after `q`, or the end of the text. */
  find(c, q) {
    const e = this.text.indexOf(c, q);
    return e === -1 ? this.n : e;
  }
  /**
   * `direction[ \t]+(TB|BT|RL|LR)\b` at `p` (its first character `c`): emits the token and says so.
   * Only a token that starts with the word is one, so a label that holds it stays text (#730).
   */
  directionToken(c, p) {
    if (c !== LOWER_D || !this.startsWith(DIRECTION, p)) return false;
    const value = this.blanks(p + DIRECTION.length);
    if (value === p + DIRECTION.length || isWord(this.text.charCodeAt(value + 2))) return false;
    const word = this.text.slice(value, value + 2);
    const rule = DIRECTIONS2.find(([name]) => name === word);
    if (!rule) return false;
    this.emit(rule[1], p, value + 2);
    return true;
  }
  /** Whether `word` is at `q`. */
  startsWith(word, q) {
    return this.text.startsWith(word, q);
  }
  /** The end of `[^\n;]+` from `q` (`q` when it matches nothing). */
  titleText(q) {
    let j = q;
    for (let c = this.text.charCodeAt(j); j < this.n; c = this.text.charCodeAt(++j)) {
      if (c === LF || c === SEMI) break;
    }
    return j;
  }
  // --- States -------------------------------------------------------------------------------
  step(c) {
    switch (this.state) {
      case S.INITIAL:
        this.initial(c);
        return;
      case S.MACRO:
        this.macro(c);
        return;
      case S.ATTRIBUTE:
        this.attribute(c);
        return;
      case S.STRING:
        this.string(c);
        return;
      case S.STRING_KV:
        this.begin(T.StrKey, this.find("=", this.p), S.STRING_KV_KEY);
        return;
      case S.STRING_KV_KEY:
        this.stringKvKey(c);
        return;
      case S.STRING_KV_VALUE:
        this.stringKvValue(c);
        return;
      case S.ACC_TITLE:
        this.pop(T.AccTitleValue, this.lineEnd(this.p));
        return;
      case S.ACC_DESCR:
        this.pop(T.AccDescrValue, this.lineEnd(this.p));
        return;
      default:
        this.accDescrMultiline(c);
    }
  }
  initial(c) {
    const { text, p } = this;
    if (this.directionToken(c, p)) return;
    if ((c === LOWER_T || c === LOWER_A) && this.title(p)) return;
    if (this.startsWith("acc", p) && this.accessibility(p)) return;
    if (c === PERCENT && text.charCodeAt(p + 1) === PERCENT) {
      this.emit(Kind.Comment, p, this.lineEnd(p + 2));
      return;
    }
    if (isSpace(c)) {
      const b = this.spaces(p);
      let l = b - 1;
      while (l >= p && text.charCodeAt(l) !== LF) l--;
      if (l >= p) this.emit(Kind.Newline, p, l + 1);
      else this.emit(Kind.Space, p, b);
      return;
    }
    if (isWord(c)) {
      let e = p + 1;
      while (e < this.n && e <= p + KEYWORD_MAX && isWord(text.charCodeAt(e))) e++;
      const kind = KEYWORDS2.get(text.slice(p, e));
      if (kind !== void 0) {
        if (HEADERS.has(kind)) this.emit(kind, p, e);
        else this.begin(kind, e, S.MACRO);
        return;
      }
    }
    if (c === LBRACE) this.emit(T.LBrace, p, p + 1);
    else if (c === RBRACE) this.emit(T.RBrace, p, p + 1);
    else this.emit(Kind.Error, p, p + 1);
  }
  /**
   * The `title` and `accDescription` rules at `p`; whether one matched. D452: a `title` right
   * before a line break is a title of its own, with no text (v12's `\s` took the line break and
   * the next line as the title).
   */
  title(p) {
    for (const [word, kind] of TITLES) {
      const q = p + word.length;
      if (kind === T.Title && this.text.charCodeAt(q) === LF && this.startsWith(word, p)) {
        this.emit(kind, p, q);
        return true;
      }
      if (this.startsWith(word, p) && isSpace(this.text.charCodeAt(q))) {
        const e = this.titleText(q + 1);
        if (e > q + 1) {
          this.emit(kind, p, e);
          return true;
        }
      }
    }
    return false;
  }
  /** The `accTitle` and `accDescr` rules at `p` (after `acc`); whether one matched. */
  accessibility(p) {
    const { text } = this;
    const title = this.startsWith(ACC_TITLE2, p);
    if (!title && !this.startsWith(ACC_DESCR2, p)) return false;
    const b = this.spaces(p + ACC_TITLE2.length);
    const c = text.charCodeAt(b);
    if (c === COLON) {
      if (title) this.begin(T.AccTitle, this.spaces(b + 1), S.ACC_TITLE);
      else this.begin(T.AccDescr, this.spaces(b + 1), S.ACC_DESCR);
      return true;
    }
    if (c === LBRACE && !title) {
      this.begin(T.AccDescrBlockStart, this.spaces(b + 1), S.ACC_DESCR_MULTILINE);
      return true;
    }
    return false;
  }
  /** `(` (with blanks and `,`: an empty first argument) opens the arguments; `)` closes. */
  macro(c) {
    const { p } = this;
    if (c === LPAREN) {
      const e = this.spaceRun(p + 1);
      if (this.text.charCodeAt(e) === COMMA) this.begin(T.AttributeEmpty, e + 1, S.ATTRIBUTE);
      else this.begin(T.ArgsOpen, p + 1, S.ATTRIBUTE);
      return;
    }
    if (c === RPAREN) this.close();
    else this.error(c);
  }
  /**
   * No rule matches at `p`: a one-character error, lexing on in the same state. At a line break
   * the error is zero-width and the macro's states are left, so the line break lexes as one and
   * the parser goes on at the next line (jison had stopped at the error).
   */
  error(c) {
    const { p } = this;
    if (c !== LF) {
      this.emit(Kind.Error, p, p + 1);
      return;
    }
    this.emit(Kind.Error, p, p);
    this.stack.length = 0;
    this.state = S.INITIAL;
  }
  /** `)` in a macro state or the arguments: jison pops two states. */
  close() {
    this.pop(T.ArgsClose, this.p + 1);
    this.popState();
  }
  attribute(c) {
    const { text, p } = this;
    if (c === RPAREN) {
      this.close();
      return;
    }
    if (c === COMMA) {
      if (text.charCodeAt(p + 1) === COMMA) this.emit(T.AttributeEmpty, p, p + 2);
      else this.emit(T.Comma, p, p + 1);
      return;
    }
    const q = this.blanks(p);
    if (text.charCodeAt(q) === DQUOTE) {
      if (text.charCodeAt(q + 1) === DQUOTE) this.emit(T.AttributeEmpty, p, q + 2);
      else this.begin(T.QuoteOpen, q + 1, S.STRING);
      return;
    }
    const e = this.spaceRun(p);
    if (text.charCodeAt(e) === DOLLAR) {
      this.begin(T.KeyStart, e + 1, S.STRING_KV);
      return;
    }
    if (c === LF) {
      this.leaveArguments();
      return;
    }
    this.emit(T.Str, p, this.unquoted(p));
  }
  /** The end of `[^,)\n]+` from `p` (at least one past `p`). */
  unquoted(p) {
    const { text } = this;
    let j = p + 1;
    for (let c = text.charCodeAt(j); j < this.n; c = text.charCodeAt(++j)) {
      if (c === COMMA || c === RPAREN || c === LF) break;
    }
    return j;
  }
  /**
   * `"` closes; `[^"]*` is the text, line breaks included, up to the line break before a line
   * that starts a statement (#681); the arguments end there, open.
   */
  string(c) {
    if (c === DQUOTE) {
      this.pop(T.QuoteClose, this.p + 1);
      return;
    }
    const end = this.stringEnd(this.p, this.find('"', this.p));
    if (end > this.p) this.emit(T.Str, this.p, end);
    if (this.text.charCodeAt(end) === LF) this.leaveArguments();
  }
  /** A line break ended the arguments: the macro stays open, for the parser to report. */
  leaveArguments() {
    this.stack.length = 0;
    this.state = S.INITIAL;
  }
  /** `=[ ]*"` opens the value (jison pops `string_kv_key` and begins `string_kv_value`). */
  stringKvKey(c) {
    const { p } = this;
    const e = c === EQUALS ? this.spaceRun(p + 1) : p;
    if (c === EQUALS && this.text.charCodeAt(e) === DQUOTE) {
      this.emit(T.KeyEquals, p, e + 1);
      this.state = S.STRING_KV_VALUE;
      return;
    }
    this.error(c);
  }
  /** `[^"]+` is the value; `"` closes it and the named argument (two pops). */
  stringKvValue(c) {
    if (c === DQUOTE) {
      this.pop(T.ValueClose, this.p + 1);
      this.popState();
    } else {
      const end = this.stringEnd(this.p, this.find('"', this.p));
      if (end > this.p) this.emit(T.StrValue, this.p, end);
      if (this.text.charCodeAt(end) === LF) this.leaveArguments();
    }
  }
  /** `}` closes; `[^\}]*` is the text, line breaks included. */
  accDescrMultiline(c) {
    if (c === RBRACE) this.pop(T.AccDescrBlockEnd, this.p + 1);
    else this.emit(T.AccDescrBlockValue, this.p, this.find("}", this.p));
  }
};

// diagram-c4/src/parser/limits.ts
function opening(s) {
  const { start } = s.range;
  return { start, end: s.args[s.args.length - 1]?.range.end ?? start + s.macro.length };
}
function checkLimits(statements, model, limits, diagnostics) {
  const made = new Set([...model.elements, ...model.boundaries].map((n) => n.ast));
  const relations = new Set(model.relations.map((r) => r.ast));
  const rows2 = [];
  let nodes = 0;
  let edges = 0;
  const open = [
    { list: statements, next: 0 }
  ];
  for (let top = open[0]; top; top = open[open.length - 1]) {
    const s = top.list[top.next++];
    if (!s) {
      open.pop();
      continue;
    }
    const range = s.type === "Boundary" ? opening(s) : s.range;
    if (made.has(s.id)) {
      rows2.push({ depth: open.length - 1, range });
      checkLimit(
        diagnostics,
        "maxNodes",
        ++nodes,
        limits.maxNodes,
        "elements and boundaries",
        range
      );
    } else if (relations.has(s.id)) {
      checkLimit(diagnostics, "maxEdges", ++edges, limits.maxEdges, "relations", s.range);
    }
    if (s.type === "Boundary") open.push({ list: s.children, next: 0 });
  }
  checkDepth(diagnostics, rows2, limits.maxDepth);
}

// diagram-c4/src/parser/slots.ts
var ELEMENT_FIELDS = /* @__PURE__ */ new Set([
  "label",
  "descr",
  "techn",
  "type",
  "sprite",
  "tags",
  "link",
  "bgColor",
  "fontColor",
  "borderColor",
  "shadowing",
  "shape",
  "legendText",
  "legendSprite"
]);
var RELATION_FIELDS = /* @__PURE__ */ new Set([
  "label",
  "descr",
  "techn",
  "sprite",
  "tags",
  "link",
  "textColor",
  "lineColor"
]);
var OFFSETS = /* @__PURE__ */ new Set(["offsetX", "offsetY"]);
var STRUCTURAL = {
  element: /* @__PURE__ */ new Set(["alias", "parentBoundary", "typeC4Shape", "wrap"]),
  boundary: /* @__PURE__ */ new Set(["alias", "parentBoundary", "nodeType", "wrap"]),
  relation: /* @__PURE__ */ new Set(["type", "from", "to", "wrap"])
};
function nameRoute(item, name, setAfter) {
  if (item === "relation" && OFFSETS.has(name)) return "offset";
  if (STRUCTURAL[item].has(name)) return setAfter.has(name) ? "again" : "structure";
  return (item === "relation" ? RELATION_FIELDS : ELEMENT_FIELDS).has(name) ? "field" : "extra";
}
var slot = (name, role = "text") => ({ name, role });
var blank = (name) => ({ name, role: "text", blank: true });
var ALIAS = slot("alias", "alias");
var LABEL = slot("label");
var FROM = slot("from", "reference");
var TO = slot("to", "reference");
var TAIL = [slot("sprite"), slot("tags"), slot("link")];
var NO_NAMES = /* @__PURE__ */ new Set();
var ELEMENT_LAST = /* @__PURE__ */ new Set(["typeC4Shape", "parentBoundary", "wrap"]);
var BOUNDARY_LAST = /* @__PURE__ */ new Set(["parentBoundary", "wrap"]);
var NODE_LAST = /* @__PURE__ */ new Set(["parentBoundary", "wrap", "nodeType"]);
var RELATION_LAST = /* @__PURE__ */ new Set(["wrap"]);
var table = (names, slots, required, setAfter = NO_NAMES) => ({ slots, required, setAfter, names });
var ELEMENT = table("element", [ALIAS, LABEL, blank("descr"), ...TAIL], 2, ELEMENT_LAST);
var TECHN_ELEMENT = table(
  "element",
  [ALIAS, LABEL, blank("techn"), blank("descr"), ...TAIL],
  2,
  ELEMENT_LAST
);
var BOUNDARY2 = table(
  "boundary",
  [ALIAS, LABEL, slot("type"), slot("tags"), slot("link")],
  2,
  BOUNDARY_LAST
);
var TYPED_BOUNDARY = table(
  "boundary",
  BOUNDARY2.slots.filter((s) => s.name !== "type"),
  2,
  BOUNDARY_LAST
);
var NODE = table(
  "boundary",
  [
    ALIAS,
    LABEL,
    slot("type"),
    blank("descr"),
    { ...slot("sprite"), dropped: true },
    ...TAIL.slice(1)
  ],
  2,
  NODE_LAST
);
var REL = table(
  "relation",
  [FROM, TO, LABEL, blank("techn"), blank("descr"), ...TAIL],
  3,
  RELATION_LAST
);
var REL_INDEX = table("relation", [slot("index"), ...REL.slots], 4, RELATION_LAST);
var ELEMENT_STYLE = table(
  "styled",
  [
    slot("elementName", "reference"),
    slot("bgColor"),
    slot("fontColor"),
    slot("borderColor"),
    slot("shadowing"),
    slot("shape"),
    slot("sprite"),
    slot("techn"),
    slot("legendText"),
    slot("legendSprite")
  ],
  1
);
var REL_STYLE = table(
  "relation",
  [FROM, TO, slot("textColor"), slot("lineColor"), slot("offsetX"), slot("offsetY")],
  2
);
var LAYOUT = table("none", [slot("c4ShapeInRow"), slot("c4BoundaryInRow")], 0);
var SLOT_TABLES = /* @__PURE__ */ new Map([
  [T.Person, ELEMENT],
  [T.PersonExt, ELEMENT],
  [T.System, ELEMENT],
  [T.SystemDb, ELEMENT],
  [T.SystemQueue, ELEMENT],
  [T.SystemExt, ELEMENT],
  [T.SystemDbExt, ELEMENT],
  [T.SystemQueueExt, ELEMENT],
  [T.Container, TECHN_ELEMENT],
  [T.ContainerDb, TECHN_ELEMENT],
  [T.ContainerQueue, TECHN_ELEMENT],
  [T.ContainerExt, TECHN_ELEMENT],
  [T.ContainerDbExt, TECHN_ELEMENT],
  [T.ContainerQueueExt, TECHN_ELEMENT],
  [T.Component, TECHN_ELEMENT],
  [T.ComponentDb, TECHN_ELEMENT],
  [T.ComponentQueue, TECHN_ELEMENT],
  [T.ComponentExt, TECHN_ELEMENT],
  [T.ComponentDbExt, TECHN_ELEMENT],
  [T.ComponentQueueExt, TECHN_ELEMENT],
  [T.Boundary, BOUNDARY2],
  [T.EnterpriseBoundary, TYPED_BOUNDARY],
  [T.SystemBoundary, TYPED_BOUNDARY],
  [T.ContainerBoundary, TYPED_BOUNDARY],
  [T.Node, NODE],
  [T.NodeL, NODE],
  [T.NodeR, NODE],
  [T.Rel, REL],
  [T.BiRel, REL],
  [T.RelU, REL],
  [T.RelD, REL],
  [T.RelL, REL],
  [T.RelR, REL],
  [T.RelB, REL],
  [T.RelIndex, REL_INDEX],
  [T.UpdateElementStyle, ELEMENT_STYLE],
  [T.UpdateRelStyle, REL_STYLE],
  [T.UpdateLayoutConfig, LAYOUT]
]);

// diagram-c4/src/parser/build.ts
var ELEMENT_KINDS2 = new Set(C4_ELEMENT_KINDS);
var NODE_KINDS = new Set(C4_NODE_KINDS);
var toInt = (text) => parseInt(text);
var esc = /* @__PURE__ */ idEscaper();
var C4Builder = class {
  constructor(src, st) {
    this.src = src;
    this.st = st;
  }
  /** D458's AST ids. */
  ids = new MentionIds();
  styles = 0;
  elements = [];
  boundaries = [];
  relations = [];
  shapeInRow;
  boundaryInRow;
  topDirection;
  /** Each relation's statement, for the unknown-end check. */
  relationAt = [];
  elementIndex = /* @__PURE__ */ new Map();
  boundaryIndex = /* @__PURE__ */ new Map();
  /** The relations between each pair of ends, by statement order (a pair can have several). */
  relationIndex = /* @__PURE__ */ new Map();
  /** Relation ends and style targets, resolved to a namespace at the end. */
  refs = [];
  /** Each item's `extra` names, by name: where in `extra` each is. */
  extraIndex = /* @__PURE__ */ new Map();
  /** How many items each boundary holds (elements and boundaries with it as parent). */
  held = [];
  // ---- fields -------------------------------------------------------------------------
  /** Set named value `s.name`: structure, a known field, else `extra`. */
  set(s) {
    const { item, name, value } = s;
    if (name === "__proto__") {
      this.st.diagnostics.warning(
        C4_NAME_RESERVED,
        "`$__proto__` sets no field; it is kept as an unknown name (mermaid@12 failed on it).",
        s.at
      );
    }
    const route2 = nameRoute(item.type, name, s.last);
    if (route2 === "again") return;
    if (route2 === "structure") return this.structure(s);
    if (route2 === "field") {
      item.bag[name] = value;
      this.mark(item.bag, name, s.arg);
      return;
    }
    const extra = item.bag.extra;
    let names = this.extraIndex.get(item.bag);
    if (!names) this.extraIndex.set(item.bag, names = /* @__PURE__ */ new Map());
    const i = names.get(name);
    if (i === void 0) {
      names.set(name, extra.length);
      extra.push({ name, value });
    } else extra[i] = { name, value };
  }
  /**
   * A name for the structure, as v12 took it (`bag[key] = value`). Where v12's value would break
   * the model, the structure is kept with a warning.
   */
  structure(s) {
    const { item, name, value } = s;
    if (name === "wrap") {
      this.kept(s, "changes nothing", "wrapping follows the `c4.wrap` config");
    } else if (item.type === "relation") {
      if (name === "type") item.bag.kind = value;
      else {
        this.namedRef(s, "end");
        this.relationEnds(
          item.index,
          name === "from" ? value : item.bag.from,
          name === "to" ? value : item.bag.to
        );
      }
    } else if (name === "alias") {
      const index = item.type === "element" ? this.elementIndex : this.boundaryIndex;
      const owner = index.get(value);
      this.namedRef(s, item.type, owner === void 0 ? "def" : "ref");
      this.rename(item, value, s);
    } else if (name === "parentBoundary") {
      if (value !== "global") this.namedRef(s, "boundary");
      const parent = this.boundaryIndex.get(value) ?? (value === "global" ? -1 : void 0);
      if (parent === void 0)
        this.kept(s, "changes nothing", `no boundary has the alias \`${value}\``);
      else this.setParent(item.bag, parent);
    } else if (item.type === "element") {
      if (ELEMENT_KINDS2.has(value)) item.bag.kind = value;
      else this.kept(s, "changes nothing", `\`${value}\` is not an element kind`);
    } else if (NODE_KINDS.has(value)) item.bag.nodeKind = value;
    else
      this.kept(
        s,
        "changes nothing",
        `\`${value}\` is not a deployment node kind (\`node\`, \`nodeL\`, \`nodeR\`)`
      );
  }
  /** The structure is kept where v12 broke it: one warning, saying what happens instead. */
  kept(s, what, why) {
    this.st.diagnostics.warning(
      C4_STRUCTURE_KEPT,
      `\`$${s.name}="${s.value}"\` ${what}: ${why}.`,
      s.at
    );
  }
  /** `$alias`: the item takes the new alias, and statements after it find it by that one. */
  rename(item, alias, s) {
    const index = item.type === "element" ? this.elementIndex : this.boundaryIndex;
    if (index.get(item.bag.alias) === item.index) index.delete(item.bag.alias);
    const other = index.get(alias);
    if (other === void 0 || other > item.index) index.set(alias, item.index);
    item.bag.alias = alias;
    if (item.type === "boundary" && (s.last !== NO_NAMES || (this.held[item.index] ?? 0) > 0)) {
      this.kept(
        s,
        "renames the boundary, and its statements stay in it",
        "mermaid@12 left them outside the diagram"
      );
    }
  }
  setParent(bag, parent) {
    if (bag.parent >= 0) this.held[bag.parent] = (this.held[bag.parent] ?? 1) - 1;
    if (parent >= 0) this.held[parent] = (this.held[parent] ?? 0) + 1;
    bag.parent = parent;
  }
  /** The relations between `from` and `to` written so far, in statement order. */
  between(from, to) {
    let ends = this.relationIndex.get(from);
    if (!ends) this.relationIndex.set(from, ends = /* @__PURE__ */ new Map());
    let list = ends.get(to);
    if (!list) ends.set(to, list = []);
    return list;
  }
  /** A relation's ends, re-indexed: it is found by the new pair from now on. */
  relationEnds(i, from, to) {
    const r = this.relations[i];
    const old = this.between(r.from, r.to);
    const was = old.indexOf(i);
    if (was !== -1) old.splice(was, 1);
    r.from = from;
    r.to = to;
    const next = this.between(from, to);
    const at = next.findIndex((other) => other > i);
    next.splice(at === -1 ? next.length : at, 0, i);
  }
  /** A named argument: on a relation an offset is a number; any other name sets its field. */
  named(item, arg, last) {
    const name = arg.name ?? "";
    if (nameRoute(item.type, name, last) === "offset" && item.type === "relation") {
      this.offset(item.bag, name, arg.value, arg.range);
    } else this.set({ item, name, value: arg.value, at: arg.range, arg, last });
  }
  /** D457: an offset as v12's renderer read it, 0 when it is not a number. */
  offset(r, field, text, at) {
    const n = toInt(text);
    if (Number.isNaN(n)) {
      this.st.diagnostics.warning(
        C4_OFFSET_INVALID,
        `\`${field}\` takes a whole number of pixels; \`${text}\` counts as 0.`,
        at
      );
    }
    r[field === "offsetX" ? "offsetX" : "offsetY"] = Number.isNaN(n) ? 0 : n;
  }
  /** D452: a named argument where an alias, a relation end or a label belongs. */
  moved(arg, slot2) {
    const name = arg.name ?? "";
    this.st.diagnostics.warning(
      C4_NAMED_ARGUMENT_MOVED,
      `\`$${name}\` is written where the ${slot2} belongs: it sets \`${name}\`, and the ${slot2} is empty.`,
      arg.range
    );
  }
  /** The label slot: positional text, empty when left out, a named argument moved (D452). */
  label(item, arg, last) {
    item.bag.label = "";
    this.mark(item.bag, "label", void 0);
    if (arg === void 0) return;
    if (arg.name === void 0) {
      item.bag.label = arg.value;
      this.mark(item.bag, "label", arg);
      return;
    }
    this.moved(arg, "label");
    this.named(item, arg, last);
  }
  /** A text slot with v12's empty default (`descr`, `techn`): kept when left out. */
  text(item, field, arg, last) {
    if (arg === void 0) item.bag[field] ??= "";
    else this.slot(item, field, arg, last);
  }
  /** Any other slot: positional text sets its field, a named argument the field it names. */
  slot(item, field, arg, last) {
    if (arg === void 0) return;
    if (arg.name === void 0) {
      item.bag[field] = arg.value;
      this.mark(item.bag, field, arg);
    } else this.named(item, arg, last);
  }
  /**
   * Field `field` of `bag` was just set from `arg` (none: from no argument): listed in the bag's
   * `markdown` when `arg` is a quoted markdown string, else no longer (spec #1368).
   */
  mark(bag, field, arg) {
    const was = bag.markdown;
    if (was === void 0 && !arg?.markdown) return;
    const next = (was ?? []).filter((f) => f !== field);
    if (arg?.markdown) next.push(field);
    if (next.length > 0) bag.markdown = next;
    else delete bag.markdown;
  }
  /** An alias as written, or undefined for a named argument there (moved, D452). */
  alias(arg, slot2) {
    if (arg === void 0) return "";
    if (arg.name === void 0) return arg.value;
    this.moved(arg, slot2);
    return void 0;
  }
  // ---- symbols ------------------------------------------------------------------------
  // Each alias written as an argument is an occurrence at the argument's range: bare, or with
  // its quotes (the service reads the text between them, D191). Where the source does not
  // write it as it is (an entity, a directive or blanks inside its quotes) the range does not
  // read as the name: the service drops the occurrence and refuses to rename the symbol, which
  // it could not rename everywhere.
  definition(name, arg, kind, first) {
    if (arg === void 0 || arg.name !== void 0 || name === "") return;
    this.st.symbol(name, kind, arg.range, first ? "def" : "ref");
  }
  ref(name, arg) {
    if (arg === void 0 || arg.name !== void 0 || name === "") return;
    this.refs.push({ name, range: arg.range });
  }
  /**
   * The range of a named argument's value, when the source writes it as `value` between the
   * quotes of `$name="…"` (blanks around it aside); else the whole argument, which the service
   * drops.
   */
  valueRange(arg) {
    const { start, end } = arg.range;
    const text = this.src.slice(start, end);
    const open = text.indexOf('"');
    if (open < 0 || !text.endsWith('"')) return arg.range;
    let from = start + open + 1;
    let to = end - 1;
    while (from < to && /\s/.test(this.src.charAt(from))) from++;
    while (to > from && /\s/.test(this.src.charAt(to - 1))) to--;
    return this.src.slice(from, to) === arg.value ? { start: from, end: to } : arg.range;
  }
  /** An alias a named argument gives: an occurrence at its value. */
  namedRef(s, kind, role = "ref") {
    if (s.value === "" || s.arg === void 0) return;
    const range = this.valueRange(s.arg);
    if (kind === "end") this.refs.push({ name: s.value, range });
    else this.st.symbol(s.value, kind, range, role);
  }
  /** Whether the statement's `$alias` renames its item (to another alias). */
  renames(args, alias) {
    return args.some((a) => a.name === "alias" && a.value !== alias);
  }
  /**
   * Slots `from` to `to` of `table` (to its end when omitted), each read into its field:
   * `blank` ones keep v12's empty default, `dropped` ones are read and ignored.
   */
  rest(item, args, { table: table3, from, to }) {
    const { slots, setAfter } = table3;
    for (let k = from; k < (to ?? slots.length); k++) {
      const s = slots[k];
      if (!s || s.dropped) continue;
      if (s.blank) this.text(item, s.name, args[k], setAfter);
      else this.slot(item, s.name, args[k], setAfter);
    }
  }
  // ---- statements ---------------------------------------------------------------------
  /** `Person(alias, label, descr?, sprite?, tags?, link?)`; containers take `techn` first. */
  element(parts) {
    const { kind, args } = parts;
    const written = this.alias(args[0], "alias");
    const alias = written ?? "";
    let i = written === void 0 ? void 0 : this.elementIndex.get(alias);
    const first = i === void 0;
    if (i === void 0) {
      i = this.elements.length;
      this.elements.push({ ast: "", alias, kind, label: "", parent: -1, extra: [] });
      if (written !== void 0) this.elementIndex.set(alias, i);
    }
    const item = { type: "element", bag: this.elements[i], index: i };
    const ast = this.ids.next(`element:${esc(alias)}`);
    if (first) item.bag.ast = ast;
    const { table: table3 } = parts;
    if (written === void 0 && args[0]) this.named(item, args[0], table3.setAfter);
    if (!(first && this.renames(args, alias))) this.definition(alias, args[0], "element", first);
    this.label(item, args[1], table3.setAfter);
    this.rest(item, args, { table: table3, from: 2 });
    item.bag.kind = kind;
    this.setParent(item.bag, parts.parent);
    return { ast, alias };
  }
  /**
   * A boundary or deployment node: `Boundary(alias, label, type?, tags?, link?)`;
   * `Enterprise_Boundary`, `System_Boundary` and `Container_Boundary` splice their type in as the
   * third argument (an author's third shifts to `tags`); nodes take `type?, descr?, sprite?`
   * (the sprite dropped, as v12 did), `tags?, link?`. Returns the boundary's index too: the
   * parent of the statements in its braces.
   */
  boundary(parts) {
    const { macro } = parts;
    const args = [...parts.args];
    if (macro.splice !== void 0) {
      args.splice(2, 0, { value: macro.splice, range: { start: parts.end, end: parts.end } });
    }
    const table3 = macro.nodeKind === void 0 ? BOUNDARY2 : NODE;
    const last = table3.setAfter;
    const name = this.alias(args[0], "alias");
    const alias = name ?? "";
    let i = name === void 0 ? void 0 : this.boundaryIndex.get(alias);
    const first = i === void 0;
    if (i === void 0) {
      i = this.boundaries.length;
      this.boundaries.push({ ast: "", alias, label: "", parent: -1, extra: [] });
      if (name !== void 0) this.boundaryIndex.set(alias, i);
    }
    const item = { type: "boundary", bag: this.boundaries[i], index: i };
    const ast = this.ids.next(`boundary:${esc(alias)}`);
    if (first) item.bag.ast = ast;
    if (name === void 0 && args[0]) this.named(item, args[0], last);
    if (!(first && this.renames(args, alias))) this.definition(alias, args[0], "boundary", first);
    this.label(item, args[1], last);
    if (args[2] === void 0) {
      item.bag.type = macro.type;
      this.mark(item.bag, "type", void 0);
    }
    this.rest(item, args, { table: table3, from: 2 });
    if (macro.nodeKind !== void 0) item.bag.nodeKind = macro.nodeKind;
    this.setParent(item.bag, parts.parent);
    return { ast, alias: item.bag.alias, index: i };
  }
  /**
   * `Rel(from, to, label, techn?, descr?, sprite?, tags?, link?)`. Undefined when v12 dropped
   * it: without its three first arguments.
   */
  relation(parts) {
    const { args } = parts;
    if (args[0] === void 0 || args[1] === void 0 || args[2] === void 0) return void 0;
    const fromWritten = this.alias(args[0], "start of the relation");
    const toWritten = this.alias(args[1], "end of the relation");
    const from = fromWritten ?? "";
    const to = toWritten ?? "";
    const known = fromWritten !== void 0 && toWritten !== void 0;
    const i = this.relations.length;
    const ast = this.ids.next(`rel:${esc(from)}->${esc(to)}`);
    this.relations.push({ ast, kind: parts.kind, from, to, label: "", extra: [] });
    this.relationAt.push(parts.at);
    if (known) this.between(from, to).push(i);
    const item = { type: "relation", bag: this.relations[i], index: i };
    if (fromWritten === void 0) this.named(item, args[0], REL.setAfter);
    if (toWritten === void 0) this.named(item, args[1], REL.setAfter);
    this.ref(from, args[0]);
    this.ref(to, args[1]);
    this.label(item, args[2], REL.setAfter);
    this.rest(item, args, { table: REL, from: 3 });
    return { ast, alias: from, from, to };
  }
  /** The next `style:<n>` AST id. */
  styleId() {
    return `style:${++this.styles}`;
  }
  /**
   * `UpdateElementStyle`: `name`, then `bgColor?`, `fontColor?`, `borderColor?`, `shadowing?`,
   * `shape?`, `sprite?`, `techn?`, `legendText?`, `legendSprite?`; on the element with that
   * alias, else the boundary; nothing when there is none yet (as v12).
   */
  elementStyle(args) {
    const target = args[0];
    if (!target || target.name !== void 0) return;
    this.ref(target.value, target);
    const i = this.elementIndex.get(target.value);
    const j = i === void 0 ? this.boundaryIndex.get(target.value) : void 0;
    let item;
    if (i !== void 0) item = { type: "element", bag: this.elements[i], index: i };
    else if (j !== void 0) {
      item = { type: "boundary", bag: this.boundaries[j], index: j };
    }
    if (!item) return;
    this.rest(item, args, { table: ELEMENT_STYLE, from: 1 });
  }
  /**
   * `UpdateRelStyle(from, to, textColor?, lineColor?, offsetX?, offsetY?)`: on every relation
   * between them, nothing when there is none yet (as v12). A positional offset slot reads a
   * number; a named argument sets the field it names in any slot (D808).
   */
  relStyle(args) {
    const [from, to] = args;
    if (!from || !to || from.name !== void 0 || to.name !== void 0) return;
    this.ref(from.value, from);
    this.ref(to.value, to);
    for (const i of [...this.relationIndex.get(from.value)?.get(to.value) ?? []]) {
      const item = { type: "relation", bag: this.relations[i], index: i };
      this.rest(item, args, { table: REL_STYLE, from: 2, to: 4 });
      this.relStyleOffsets(item, args);
    }
  }
  /** The offset slots of `UpdateRelStyle` on `item`. */
  relStyleOffsets(item, args) {
    for (let k = 4; k < REL_STYLE.slots.length; k++) {
      const arg = args[k];
      if (arg === void 0) continue;
      if (arg.name !== void 0 && !OFFSETS.has(arg.name))
        this.named(item, arg, REL_STYLE.setAfter);
      else this.offset(item.bag, arg.name ?? REL_STYLE.slots[k]?.name ?? "", arg.value, arg.range);
    }
  }
  /**
   * `UpdateLayoutConfig(c4ShapeInRow?, c4BoundaryInRow?)`: by position, a name changes nothing
   * (as v12); a value is kept when its integer prefix is at least 1.
   */
  layout(args) {
    const value = (a) => a === void 0 || a.name === "__proto__" ? NaN : toInt(a.value);
    const shapes = value(args[0]);
    const bounds = value(args[1]);
    if (shapes >= 1) this.shapeInRow = shapes;
    if (bounds >= 1) this.boundaryInRow = bounds;
  }
  // ---- end of the text ----------------------------------------------------------------
  /**
   * D457: a relation whose end names no element or boundary, v12's render error, here a
   * diagnostic. `excused` aliases (a statement that failed may have defined them) are not
   * reported: one error, one diagnostic. Then the references, each in its namespace.
   */
  finish(excused) {
    const known = (alias) => this.elementIndex.has(alias) || this.boundaryIndex.has(alias) || excused(alias);
    this.relations.forEach((r, i) => {
      if (known(r.from) && known(r.to)) return;
      this.st.diagnostics.error(
        C4_UNKNOWN_END,
        `C4 rel "${r.from}" -> "${r.to}" references an unknown shape or boundary`,
        this.relationAt[i] ?? { start: 0, end: 0 }
      );
    });
    for (const { name, range } of this.refs) {
      const shape = this.elementIndex.has(name) || !this.boundaryIndex.has(name);
      this.st.symbol(name, shape ? "element" : "boundary", range, "ref");
    }
  }
  /** A `direction` statement: boundary `index`'s (-1: the top level's, none when it failed). */
  direction(index, direction) {
    if (index === -1) this.topDirection = direction;
    else if (this.boundaries[index]) this.boundaries[index].direction = direction;
  }
  /** The model's items, row counts and top-level direction. */
  model() {
    return {
      elements: this.elements,
      boundaries: this.boundaries,
      relations: this.relations,
      ...this.shapeInRow !== void 0 && { shapeInRow: this.shapeInRow },
      ...this.boundaryInRow !== void 0 && { boundaryInRow: this.boundaryInRow },
      ...this.topDirection !== void 0 && { direction: this.topDirection }
    };
  }
};

// diagram-c4/src/parser/parser.ts
var markdownString = (value) => isMarkdownString(value) ? { markdown: true } : {};
function parseC4(src, options = {}) {
  return new C4Parser(src, options).parse();
}
var SKIPPED = kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Comma,
  T.AccDescrBlockStart,
  T.AccDescrBlockEnd
);
var element = (keyword2, kind) => {
  const table3 = SLOT_TABLES.get(keyword2);
  if (!table3) throw new Error(`no slot table for the element keyword ${keyword2}`);
  return [keyword2, { role: "element", kind, table: table3 }];
};
var rel = (kind) => ({ role: "relation", kind });
var deployment = (nodeKind) => ({
  role: "boundary",
  boundary: { type: "node", nodeKind }
});
var MACROS = new Map([
  element(T.Person, "person"),
  element(T.PersonExt, "external_person"),
  element(T.System, "system"),
  element(T.SystemDb, "system_db"),
  element(T.SystemQueue, "system_queue"),
  element(T.SystemExt, "external_system"),
  element(T.SystemDbExt, "external_system_db"),
  element(T.SystemQueueExt, "external_system_queue"),
  element(T.Container, "container"),
  element(T.ContainerDb, "container_db"),
  element(T.ContainerQueue, "container_queue"),
  element(T.ContainerExt, "external_container"),
  element(T.ContainerDbExt, "external_container_db"),
  element(T.ContainerQueueExt, "external_container_queue"),
  element(T.Component, "component"),
  element(T.ComponentDb, "component_db"),
  element(T.ComponentQueue, "component_queue"),
  element(T.ComponentExt, "external_component"),
  element(T.ComponentDbExt, "external_component_db"),
  element(T.ComponentQueueExt, "external_component_queue"),
  [T.Boundary, { role: "boundary", boundary: { type: "system" } }],
  [T.EnterpriseBoundary, { role: "boundary", boundary: { type: "system", splice: "ENTERPRISE" } }],
  [T.SystemBoundary, { role: "boundary", boundary: { type: "system", splice: "SYSTEM" } }],
  [T.ContainerBoundary, { role: "boundary", boundary: { type: "container", splice: "CONTAINER" } }],
  [T.Node, deployment("node")],
  [T.NodeL, deployment("nodeL")],
  [T.NodeR, deployment("nodeR")],
  [T.Rel, rel("rel")],
  [T.BiRel, rel("birel")],
  [T.RelU, rel("rel_u")],
  [T.RelD, rel("rel_d")],
  [T.RelL, rel("rel_l")],
  [T.RelR, rel("rel_r")],
  [T.RelB, rel("rel_b")],
  [T.RelIndex, { role: "relation", kind: "rel", index: true }],
  [T.UpdateElementStyle, { role: "elementStyle" }],
  [T.UpdateRelStyle, { role: "relStyle" }],
  [T.UpdateLayoutConfig, { role: "layout" }]
]);
var OTHER = kindSet(T.Title, T.AccDescription, T.AccTitle, T.AccDescr, T.AccDescrBlockValue);
var DIRECTIONS_LIST = [T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR];
var DIRECTIONS3 = kindSet(...DIRECTIONS_LIST);
var DIRECTION_OF = /* @__PURE__ */ new Map([
  [T.DirectionTB, "TB"],
  [T.DirectionBT, "BT"],
  [T.DirectionRL, "RL"],
  [T.DirectionLR, "LR"]
]);
var ENDS = kindSet(T.Eof, Kind.EOF);
var HEADER_KINDS = [...HEADERS];
var STATEMENT_KINDS = [
  ...MACROS.keys(),
  ...DIRECTIONS_LIST,
  T.Title,
  T.AccDescription,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrBlockStart
];
var BOUNDARY_STATEMENT_KINDS = [...STATEMENT_KINDS, T.RBrace];
var BOUNDARY_FIRST_KINDS = [...MACROS.keys(), ...DIRECTIONS_LIST, T.RBrace];
var ARGUMENT_KINDS = [T.ArgsClose, T.Str, T.AttributeEmpty, T.QuoteOpen, T.KeyStart];
var PROBE_FOLLOWS2 = kindSet(
  T.ArgsOpen,
  T.ArgsClose,
  T.Comma,
  T.AttributeEmpty,
  T.QuoteOpen,
  T.QuoteClose,
  T.KeyStart,
  T.KeyEquals,
  T.ValueClose,
  T.LBrace,
  T.RBrace,
  T.AccTitle,
  T.AccDescr,
  T.AccDescrBlockStart,
  T.AccDescrBlockEnd
);
var DIAGRAM_STATEMENT = 0;
var OTHER_STATEMENT = 1;
var OPENED = 2;
var HEADER = ["`C4Context`, `C4Container`, `C4Component`, `C4Dynamic` or `C4Deployment`"];
var STATEMENT = [
  'an element such as `Person(alias, "Label")`',
  'a relation such as `Rel(from, to, "Label")`',
  'a boundary such as `Boundary(alias, "Label") {`',
  "a `title`, `accTitle:` or `accDescr` line"
];
var LINE_BREAK = ["a line break"];
var ONE_LINE_HINT = "each statement goes on a line of its own";
var NO_SEMICOLON_HINT = "C4 has no `;`: each statement goes on a line of its own";
var DIRECTION_HINT = "write `direction TB`, `BT`, `LR` or `RL`, alone on a line";
var BLANK_BEFORE_PAREN_HINT = "write the `(` right after the macro name, with no blank";
var NAMED_HINT = 'a named argument is written `$name="value"`';
var accText = (text) => text.replace(/\n\s+/g, "\n");
var C4Parser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const pre = this.pre = options.preprocessed ?? preprocess(src);
    if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
    this.view = sourceView(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range)
    );
    if (options.probe === void 0) {
      this.cursor = new TokenCursor(lex2(src, pre.bodyStart, this.view), SKIPPED);
    } else {
      const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS2);
      if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
      this.cursor = new ProbeCursor(lex2(src, pre.bodyStart, this.view, probe), probe, SKIPPED);
    }
    this.builder = new C4Builder(src, this.st);
    this.doc = {
      id: "doc",
      type: "Document",
      range: { start: pre.bodyStart, end: src.length },
      children: []
    };
  }
  pre;
  view;
  st = new ParseState();
  cursor;
  /** Probe mode only (R-LANG-7). */
  probe;
  builder;
  doc;
  c4Type;
  title;
  accTitle = "";
  accDescr = "";
  frames = [];
  /** The source of each statement that failed: an alias in one is not reported unknown. */
  failed = [];
  parse() {
    this.guarded(() => this.header());
    this.body();
    this.endChecks();
    const { st } = this;
    const built = this.builder.model();
    checkLimits(this.doc.children, built, this.options, st.diagnostics);
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const title = this.title ?? this.pre.frontMatter?.title;
    const model = {
      ...this.c4Type !== void 0 && { c4Type: this.c4Type },
      ...built,
      ...title !== void 0 && { title },
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
    };
    return st.result(model, this.doc, this.cursor.tokens, this.options, this.probe);
  }
  // ---- tokens -------------------------------------------------------------------------
  range(j) {
    const t = this.cursor.tokens;
    return { start: t.start[j] ?? 0, end: t.end[j] ?? 0 };
  }
  /** Token `j`'s text as v12's parser read it (entities as `&…;`, CRLF as LF). */
  text(j) {
    const r = this.range(j);
    return cook(this.src, r.start, r.end, this.view);
  }
  /** The kind of the next stream token after `j` that is not a comment or directive. */
  rawNext(j) {
    const t = this.cursor.tokens;
    for (let i = j + 1; i < t.length; i++) {
      const k = t.kind[i] ?? Kind.EOF;
      if (k !== Kind.Comment && k !== Kind.Directive) return k;
    }
    return Kind.EOF;
  }
  /** `r` without the blanks at its ends (by the source). */
  trimmed(r) {
    let { start, end } = r;
    while (start < end && /\s/.test(this.src.charAt(start))) start++;
    while (end > start && /\s/.test(this.src.charAt(end - 1))) end--;
    return { start, end };
  }
  /**
   * A line break, and one after a `%%` comment right after it: the comment keeps its line break
   * (D452), where v12's ate it. Two line breaks with anything else between them (an empty
   * `accDescr {}`, which is no statement) stay two, as in v12.
   */
  lineBreaks() {
    const { cursor: c } = this;
    if (c.kind !== Kind.Newline) return false;
    let from = c.next();
    while (c.at(Kind.Newline) && this.commentBetween(from, c.pos)) from = c.next();
    return true;
  }
  /** Whether only trivia, a `%%` comment among it, lies between tokens `a` and `b`. */
  commentBetween(a, b) {
    const t = this.cursor.tokens;
    let comment = false;
    for (let i = a + 1; i < b; i++) {
      const k = t.kind[i];
      if (k === Kind.Comment) comment = true;
      else if (k !== Kind.Space && k !== Kind.Directive) return false;
    }
    return comment;
  }
  /** What the message says was found at the cursor. */
  found() {
    const { cursor: c } = this;
    if (inKindSet(ENDS, c.kind)) return "the end of the text";
    if (c.kind === Kind.Newline || c.start === c.end) return "a line break";
    const text = this.src.slice(c.start, c.end).split("\n")[0] ?? "";
    return `\`${text.length > 40 ? `${text.slice(0, 40)}\u2026` : text}\``;
  }
  // ---- diagnostics and recovery ---------------------------------------------------------
  /** Report what was found where `names` were expected, then stop the statement. */
  fail(names, hint) {
    const { cursor: c } = this;
    const why = hint === void 0 ? "" : `; ${hint}`;
    const message = `Expected ${formatExpected(names)}, got ${this.found()}${why}.`;
    this.st.diagnostics.error("UNEXPECTED", message, c.range, { expected: names });
    throw STOP;
  }
  /** The hint for an unexpected character at the cursor. */
  hint() {
    const { cursor: c } = this;
    if (c.kind !== Kind.Error) return void 0;
    const ch = this.src.charAt(c.start);
    if (ch === ";") return NO_SEMICOLON_HINT;
    if (c.start === c.end) return "write the `(` on the line of the macro name";
    if (/\s/.test(ch)) return BLANK_BEFORE_PAREN_HINT;
    if (this.src.startsWith("direction", c.start)) return DIRECTION_HINT;
    return void 0;
  }
  unclosed(code, what, open, close) {
    this.st.diagnostics.error(
      code,
      `Unclosed ${what}: this ${what} has no closing \`${close}\`. Add \`${close}\` after it.`,
      open
    );
    throw STOP;
  }
  /**
   * Skip to the next line after an error (R-PARSE-4), and past its line break. A `{` skipped over
   * opens a boundary (its `}` then closes it: one error, one diagnostic), a `}` closes one. `from`
   * is where the failed statement started: a boundary's that opened no frame still opens at a `{`
   * ending its line or starting the next; a macro name alone on its line takes the next line's
   * `(…)` with it.
   */
  recover(from) {
    const { cursor: c } = this;
    c.recovering();
    const role = MACROS.get(c.tokens.kind[from.pos] ?? 0)?.role;
    let boundary = role === "boundary" && this.frames.length === from.frames;
    const parenLine = role !== void 0 && this.zeroWidthAfter(from.pos);
    while (!inKindSet(ENDS, c.kind) && c.kind !== Kind.Newline) {
      if (c.kind === T.LBrace) {
        this.openFrame(-1, void 0, c.range);
        boundary = false;
      } else if (c.kind === T.RBrace && this.frames.length > 0) this.closeFrame(c.range);
      c.next();
    }
    if (boundary && /\{\s*$/.test(this.src.slice(from.start, c.start))) {
      this.openFrame(-1, void 0, { start: c.start, end: c.start });
      boundary = false;
    }
    this.lineBreaks();
    if (parenLine && c.kind === Kind.Error && this.src.charAt(c.start) === "(") {
      while (!inKindSet(ENDS, c.kind) && !c.at(Kind.Newline)) c.next();
      this.lineBreaks();
    }
    if (boundary && c.kind === T.LBrace) {
      this.openFrame(-1, void 0, c.range);
      c.next();
      this.lineBreaks();
    }
  }
  /** Whether the significant token after token `j` is a zero-width error (a line break). */
  zeroWidthAfter(j) {
    const t = this.cursor.tokens;
    for (let i = j + 1; i < t.length; i++) {
      const k = t.kind[i] ?? Kind.EOF;
      if (inKindSet(SKIPPED, k)) continue;
      return k === Kind.Error && t.start[i] === t.end[i];
    }
    return false;
  }
  /** Run one rule; on failure, skip to the next line. Whether it ran through. */
  guarded(rule) {
    const { cursor: c } = this;
    const from = { pos: c.pos, start: c.start, frames: this.frames.length };
    try {
      rule();
      return true;
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover(from);
      return false;
    }
  }
  // ---- grammar --------------------------------------------------------------------------
  /**
   * `{ NEWLINE } header NEWLINE`. A line break comes before the header only after an empty `%%`
   * comment: v12 cut every other comment line and the leading blank lines before lexing, and its
   * comment rule ate the line breaks after this one, which D452 leaves in place (#1697).
   */
  header() {
    const { cursor: c } = this;
    c.tested(HEADER_KINDS);
    while (c.kind === Kind.Newline) {
      c.next();
      c.tested(HEADER_KINDS);
    }
    const k = c.kind;
    if (HEADERS.has(k)) {
      this.c4Type = this.text(c.pos);
      this.st.statement("header", c.range);
      c.next();
      if (!this.lineBreaks()) this.fail(LINE_BREAK, ONE_LINE_HINT);
      return;
    }
    this.fail(HEADER);
  }
  /** The statements after the header, to the end: at least one. */
  body() {
    const { cursor: c } = this;
    if (inKindSet(ENDS, c.kind) && !this.st.diagnostics.hasErrors) {
      this.st.diagnostics.unexpected("UNEXPECTED", c.range, STATEMENT, this.found());
    }
    while (!inKindSet(ENDS, c.kind)) {
      const start = c.start;
      if (!this.guarded(() => this.separator(this.statement()))) {
        this.failed.push({ start, end: c.start });
      }
    }
    if (this.c4Type !== void 0) c.tested(this.statementKinds());
    if (c.kind === Kind.EOF && !this.st.diagnostics.hasErrors) {
      this.st.diagnostics.unexpected("UNEXPECTED", c.range, LINE_BREAK, this.found());
    }
  }
  /**
   * After a statement: a line break, a `}` closing the boundary, the end, or (after an other
   * statement) a diagram statement on the same line, as v12's grammar allows. A boundary's
   * opening took its line break already.
   */
  separator(after) {
    const { cursor: c } = this;
    const k = c.kind;
    if (after === OPENED || this.lineBreaks()) return;
    if (inKindSet(ENDS, k) || k === T.RBrace && this.frames.length > 0) return;
    if (after === OTHER_STATEMENT && MACROS.has(k)) return;
    this.fail(LINE_BREAK, MACROS.has(k) || inKindSet(OTHER, k) ? ONE_LINE_HINT : this.hint());
  }
  /** What may start a statement here. */
  statementKinds() {
    const frame = this.frames[this.frames.length - 1];
    if (!frame) return STATEMENT_KINDS;
    return frame.count === 0 ? BOUNDARY_FIRST_KINDS : BOUNDARY_STATEMENT_KINDS;
  }
  /** One statement; what may come after it. */
  statement() {
    const { cursor: c } = this;
    c.tested(this.statementKinds());
    const k = c.kind;
    const frame = this.frames[this.frames.length - 1];
    if (k === T.RBrace && frame) {
      if (frame.count === 0) {
        this.st.diagnostics.error(
          "UNEXPECTED",
          "Empty boundary: a boundary holds at least one element, relation or style.",
          c.range
        );
      }
      this.closeFrame(c.range);
      c.next();
      return DIAGRAM_STATEMENT;
    }
    if (inKindSet(DIRECTIONS3, k)) return this.direction();
    if (frame) frame.count++;
    if (inKindSet(OTHER, k)) {
      if (frame?.count === 1) {
        this.st.diagnostics.error(
          "UNEXPECTED",
          "A boundary starts with an element, a relation or a style; move this line below one.",
          c.range
        );
      }
      this.other();
      return OTHER_STATEMENT;
    }
    const macro = MACROS.get(k);
    if (macro) return this.macro(macro);
    if (HEADERS.has(k)) this.fail(STATEMENT, "the `C4\u2026` header comes once, on the first line");
    if (k === T.LBrace) {
      const at = c.range;
      this.st.diagnostics.unexpected("UNEXPECTED", at, STATEMENT, this.found());
      this.openFrame(-1, void 0, at);
      c.next();
      return this.lineBreaks() ? OPENED : DIAGRAM_STATEMENT;
    }
    this.fail(STATEMENT, k === T.RBrace ? "this `}` closes no boundary" : this.hint());
  }
  /**
   * `direction TB|BT|RL|LR` (#730): the fill order of the boundary whose braces hold it, else of
   * the top level. It is no statement of the boundary (a boundary still needs an element, a
   * relation or a style) and has no AST node. A boundary that failed to parse takes none.
   */
  direction() {
    const { cursor: c } = this;
    const frame = this.frames[this.frames.length - 1];
    if (!frame || frame.boundary >= 0)
      this.builder.direction(frame ? frame.boundary : -1, DIRECTION_OF.get(c.kind) ?? "TB");
    this.st.statement("direction", c.range);
    c.next();
    return DIAGRAM_STATEMENT;
  }
  /** `title`, `accDescription`, `accTitle:`, `accDescr:` or `accDescr { … }`. */
  other() {
    const { cursor: c } = this;
    const j = c.pos;
    const k = c.kind;
    const start = c.start;
    if (k === T.Title) {
      this.title = this.text(j).substring(6).trim();
      this.st.statement("title", c.range);
      c.next();
      return;
    }
    if (k === T.AccDescription) {
      this.accDescr = accText(this.text(j).substring(15));
      this.st.statement("accDescr", c.range);
      c.next();
      return;
    }
    if (k === T.AccDescrBlockValue) {
      const open = this.blockStart(j);
      if (this.rawNext(j) !== T.AccDescrBlockEnd) {
        this.unclosed("UNCLOSED_ACC_DESCR", "`accDescr {`", open, "}");
      }
      this.accDescr = accText(this.text(j).trim());
      this.st.statement("accDescr", { start: open.start, end: c.end + 1 });
      c.next();
      return;
    }
    c.next();
    const value = k === T.AccTitle ? T.AccTitleValue : T.AccDescrValue;
    if (c.kind !== value || this.rawNext(c.pos) === Kind.EOF) this.fail(["the text of the line"]);
    const text = this.text(c.pos).trim();
    if (k === T.AccTitle) this.accTitle = text;
    else this.accDescr = accText(text);
    this.st.statement(k === T.AccTitle ? "accTitle" : "accDescr", { start, end: c.end });
    c.next();
  }
  /** The range of the `accDescr {` before the block value at `j`. */
  blockStart(j) {
    const t = this.cursor.tokens;
    for (let i = j - 1; i >= 0; i--) {
      if (t.kind[i] === T.AccDescrBlockStart) return this.range(i);
    }
    return this.range(j);
  }
  // ---- macros ---------------------------------------------------------------------------
  /** A macro statement: its arguments, then what it adds to the model. */
  macro(macro) {
    const { cursor: c, builder: b } = this;
    const name = this.src.slice(c.start, c.end);
    const start = c.start;
    c.next();
    const args = this.args(name);
    const at = { start, end: this.lastEnd() };
    const written = [...args];
    switch (macro.role) {
      case "element": {
        const { kind, table: table3 } = macro;
        const { ast, alias } = b.element({ kind, table: table3, args, parent: this.current() });
        this.place({ id: ast, type: "Element", range: at, macro: name, alias, args: written });
        this.st.statement("element", at);
        return DIAGRAM_STATEMENT;
      }
      case "boundary":
        this.boundary({ macro: macro.boundary, name, args, at });
        return OPENED;
      case "relation":
        this.relation({ kind: macro.kind, index: macro.index === true, name, args, at });
        return DIAGRAM_STATEMENT;
      case "elementStyle":
      case "relStyle":
      case "layout": {
        const node = {
          id: b.styleId(),
          type: "Style",
          range: at,
          macro: name,
          args: written
        };
        this.place(node);
        this.st.statement("style", at);
        if (macro.role === "elementStyle") b.elementStyle(args);
        else if (macro.role === "relStyle") b.relStyle(args);
        else b.layout(args);
        return DIAGRAM_STATEMENT;
      }
    }
  }
  /** The end of the last significant token read. */
  lastEnd() {
    const t = this.cursor.tokens;
    for (let i = this.cursor.pos - 1; i >= 0; i--) {
      if (!inKindSet(SKIPPED, t.kind[i] ?? 0)) return t.end[i] ?? 0;
    }
    return 0;
  }
  /** `arguments`: `(`, at least one argument, `)`. */
  args(name) {
    const { cursor: c } = this;
    const out = [];
    const open = c.range;
    if (c.kind === T.AttributeEmpty) {
      out.push({ value: "", range: { start: c.end - 1, end: c.end - 1 } });
      c.next();
    } else if (c.kind === T.ArgsOpen) c.next();
    else this.fail(["`(`"], this.hint() ?? `\`${name}\` takes its arguments in \`( )\``);
    for (; ; ) {
      c.tested(ARGUMENT_KINDS);
      const k = c.kind;
      if (k === T.ArgsClose) {
        if (out.length === 0) this.fail(["an argument"], `\`${name}()\` needs at least an alias`);
        c.next();
        return out;
      }
      if (k === T.Str) {
        out.push(this.unquoted());
        c.next();
      } else if (k === T.AttributeEmpty) {
        out.push({ value: "", range: this.trimmed(c.range) });
        c.next();
      } else if (k === T.QuoteOpen) out.push(this.quoted());
      else if (k === T.KeyStart) out.push(this.named());
      else if (k === Kind.Newline || inKindSet(ENDS, k)) {
        this.unclosed("UNCLOSED_ARGUMENTS", `\`${name}(\``, open, ")");
      } else this.fail(["an argument", "`)`"], this.hint());
    }
  }
  /** An unquoted argument (the current token); a `"` in it is warned about (#681). */
  unquoted() {
    const { cursor: c } = this;
    const arg = { value: this.text(c.pos).trim(), range: this.trimmed(c.range) };
    if (arg.value.includes('"')) this.quoteInArgument(arg.range);
    return arg;
  }
  /** #681: a `"` inside an unquoted argument, which C4 text does not escape. */
  quoteInArgument(at) {
    this.st.diagnostics.warning(
      C4_QUOTE_IN_ARGUMENT,
      'This argument holds a `"`, which does not escape a quote: a quoted text ends at the next `"`. Write `\'` or `#quot;` for a quote inside the text.',
      at
    );
  }
  /** `"text"`: no escapes, line breaks included. */
  quoted() {
    const { cursor: c } = this;
    const open = c.range;
    const start = c.end - 1;
    c.next();
    let value = "";
    if (c.kind === T.Str) {
      value = this.text(c.pos).trim();
      c.next();
    }
    if (c.kind !== T.QuoteClose) this.unclosed("UNCLOSED_STRING", "string", open, '"');
    const end = c.end;
    c.next();
    return { value, range: { start, end }, ...markdownString(value) };
  }
  /** `$name="value"`. */
  named() {
    const { cursor: c } = this;
    const open = c.range;
    const start = c.end - 1;
    c.next();
    if (c.kind !== T.StrKey) this.fail(["a name"], NAMED_HINT);
    const name = this.text(c.pos).trim();
    c.next();
    if (c.kind !== T.KeyEquals) this.fail(['`="`'], NAMED_HINT);
    c.next();
    if (c.kind === T.ValueClose) {
      this.fail(["a value"], "a named argument takes a value that is not empty");
    }
    if (c.kind !== T.StrValue) this.unclosed("UNCLOSED_STRING", "named argument", open, '"');
    const value = this.text(c.pos).trim();
    c.next();
    if (c.kind !== T.ValueClose) this.unclosed("UNCLOSED_STRING", "named argument", open, '"');
    const end = c.end;
    c.next();
    return { name, value, range: { start, end }, ...markdownString(value) };
  }
  /** The boundary statements are in now (-1: the top level). */
  current() {
    return this.frames[this.frames.length - 1]?.current ?? -1;
  }
  /** Add `node` to the open boundary's children (a failed boundary's go to the one around it). */
  place(node) {
    (this.frames[this.frames.length - 1]?.children ?? this.doc.children).push(node);
  }
  /** A boundary's statement and its `{`: `{` NEWLINE, or NEWLINE `{` [NEWLINE]. */
  boundary(parts) {
    const { cursor: c } = this;
    const { macro, name, args, at } = parts;
    const parent = this.current();
    const { ast, alias, index } = this.builder.boundary({ macro, args, end: at.end, parent });
    const node = {
      id: ast,
      type: "Boundary",
      range: { ...at },
      macro: name,
      alias,
      args: [...args],
      children: []
    };
    this.place(node);
    if (c.kind === T.LBrace) {
      const brace = c.range;
      c.next();
      this.openFrame(index, node, brace, at.start);
      if (!this.lineBreaks()) {
        this.fail(
          LINE_BREAK,
          "a boundary's `{` ends its line; its statements go on the lines after it"
        );
      }
      return;
    }
    if (c.kind === Kind.Newline && c.peek() === T.LBrace) {
      c.next();
      const brace = c.range;
      c.next();
      this.openFrame(index, node, brace, at.start);
      this.lineBreaks();
      return;
    }
    this.fail(["`{`"], "a boundary's statements go between `{` and `}`");
  }
  openFrame(boundary, node, open, start = open.start) {
    const span = this.st.beginStatement("boundary", start);
    const around2 = this.frames[this.frames.length - 1]?.children ?? this.doc.children;
    const children = node?.children ?? around2;
    const current = boundary >= 0 ? boundary : this.current();
    this.frames.push({ boundary, current, node, children, span, open, count: 0 });
  }
  closeFrame(close) {
    const frame = this.frames.pop();
    if (!frame) return;
    this.st.endStatement(frame.span, close.end);
    if (frame.node) frame.node.range = { start: frame.node.range.start, end: close.end };
  }
  /** A relation statement; `RelIndex` drops its first argument (v12's `splice(0, 1)`). */
  relation(parts) {
    const { name, args, at } = parts;
    this.st.statement("relation", at);
    const added = this.builder.relation({
      kind: parts.kind,
      args: parts.index ? args.slice(1) : args,
      at
    });
    if (!added) return;
    const node = {
      id: added.ast,
      type: "Relation",
      range: at,
      macro: name,
      from: added.from,
      to: added.to,
      args: [...args]
    };
    this.place(node);
  }
  // ---- end of the text ------------------------------------------------------------------
  endChecks() {
    for (let k = this.frames.length - 1; k >= 0; k--) {
      const frame = this.frames[k];
      if (!frame) continue;
      this.st.diagnostics.error(
        "UNCLOSED_BLOCK",
        "Unclosed boundary: the `{` has no closing `}`. Add `}` on a line after its statements.",
        frame.open,
        eofNote(this.src)
      );
    }
    while (this.frames.length > 0)
      this.closeFrame({ start: this.src.length, end: this.src.length });
    const words = /* @__PURE__ */ new Set();
    for (const r of this.failed) {
      for (const w of this.src.slice(r.start, r.end).split(/[\s,()"{}$=]+/)) words.add(w);
    }
    this.builder.finish((alias) => alias !== "" && words.has(alias));
  }
};

// diagram-c4/src/parser/detect.ts
var C4_HEADER = /^C4(?:Context|Container|Component|Dynamic|Deployment)\b/;
function detectC4(src, pre = preprocess(src)) {
  const at = diagramStart(src, pre);
  return C4_HEADER.test(src.slice(at, at + 13));
}

// diagram-c4/src/theme/generated/variables.ts
function table2(text) {
  const rows2 = text.split(" ");
  const out = {};
  for (let i = 0; i < rows2.length; i += 4) {
    const alias = rows2[i + 1];
    const kind = rows2[i + 2];
    const nested = rows2[i + 3];
    out[rows2[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table2("c4RelationColor c4r color - c4BoundaryColor c4b color - c4TitleColor c4t color - c4EdgeLabelBackground c4elb color - c4EdgeLabelColor c4elc color - c4PersonColor c4pec color - c4PersonBorder c4peb color - c4SoftwareSystemColor c4ssc color - c4SoftwareSystemBorder c4ssb color - c4ContainerColor c4coc color - c4ContainerBorder c4cob color - c4ComponentColor c4cmc color - c4ComponentBorder c4cmb color - c4InfrastructureNodeColor c4inc color - c4InfrastructureNodeBorder c4inb color - c4ExternalColor c4exc color - c4ExternalBorder c4exb color - c4PersonBgColor c4pbg color - c4PersonBorderColor c4pbd color - c4ExternalPersonBgColor c4xpbg color - c4ExternalPersonBorderColor c4xpbd color - c4SystemBgColor c4sbg color - c4SystemBorderColor c4sbd color - c4ExternalSystemBgColor c4xsbg color - c4ExternalSystemBorderColor c4xsbd color - c4ContainerBgColor c4cbg color - c4ContainerBorderColor c4cbd color - c4ExternalContainerBgColor c4xcbg color - c4ExternalContainerBorderColor c4xcbd color - c4ComponentBgColor c4mbg color - c4ComponentBorderColor c4mbd color - c4ExternalComponentBgColor c4xmbg color - c4ExternalComponentBorderColor c4xmbd color - c4ElementTextColor c4etx color - c4ElementAltTextColor c4eta color -");

// diagram-c4/src/theme/table.ts
var ELEMENT_LIGHT = {
  c4PersonColor: "#08427b",
  c4PersonBorder: "#073b6f",
  c4SoftwareSystemColor: "#1168bd",
  c4SoftwareSystemBorder: "#3c7fc0",
  c4ContainerColor: "#296eb8",
  c4ContainerBorder: "#3c7fc0",
  c4ComponentColor: "#216ec8",
  c4ComponentBorder: "#5591ce",
  c4InfrastructureNodeColor: "#6b6b6b",
  c4InfrastructureNodeBorder: "#5a5a5a",
  c4ExternalColor: "#6c6c6c",
  c4ExternalBorder: "#8a8a8a"
};
var ELEMENT_DARK = {
  c4PersonColor: "#449ff4",
  c4PersonBorder: "#0a7fe5",
  c4SoftwareSystemColor: "#51a0ec",
  c4SoftwareSystemBorder: "#3d84c7",
  c4ContainerColor: "#60a0dc",
  c4ContainerBorder: "#62a3e0",
  c4ComponentColor: "#6eaeed",
  c4ComponentBorder: "#96c7f7",
  c4InfrastructureNodeColor: "#9e9e9e",
  c4InfrastructureNodeBorder: "#8d8d8d",
  c4ExternalColor: "#bfbfbf",
  c4ExternalBorder: "#b0b0b0"
};
var LEGACY_ELEMENTS = {
  c4PersonBgColor: "#08427B",
  c4PersonBorderColor: "#073B6F",
  c4ExternalPersonBgColor: "#686868",
  c4ExternalPersonBorderColor: "#8A8A8A",
  c4SystemBgColor: "#1168BD",
  c4SystemBorderColor: "#3C7FC0",
  c4ExternalSystemBgColor: "#999999",
  c4ExternalSystemBorderColor: "#8A8A8A",
  c4ContainerBgColor: "#438DD5",
  c4ContainerBorderColor: "#3C7FC0",
  c4ExternalContainerBgColor: "#B3B3B3",
  c4ExternalContainerBorderColor: "#A6A6A6",
  c4ComponentBgColor: "#85BBF0",
  c4ComponentBorderColor: "#78A8D8",
  c4ExternalComponentBgColor: "#CCCCCC",
  c4ExternalComponentBorderColor: "#BFBFBF",
  // v12's element text (`c4ShapeAdapter.ts`), on every fill.
  c4ElementTextColor: "#FFFFFF",
  c4ElementAltTextColor: "#FFFFFF"
};
var OWN = ["Person", "System", "Container", "Component"];
var forGroups = (external, part, rule) => Object.fromEntries(OWN.map((g) => [`c4${external ? "External" : ""}${g}${part}`, rule]));
var NUANCE = { Person: 24, System: 12, Container: 0, Component: -1 };
var nuances = (external, fill, border) => Object.fromEntries(
  OWN.map((g) => {
    const part = NUANCE[g];
    const rule = part < 0 ? `mix(${fill}, background, 50%)` : `mix(${fill}, ${border}, ${part}%)`;
    return [`c4${external ? "External" : ""}${g}BgColor`, part === 0 ? fill : rule];
  })
);
var INDIGO = {
  ...nuances(false, "mainBkg", "nodeBorder"),
  ...forGroups(false, "BorderColor", "nodeBorder"),
  ...nuances(true, "#f5f5f7", "#8b8d9c"),
  ...forGroups(true, "BorderColor", "#8b8d9c"),
  c4ElementTextColor: "textColor",
  c4ElementAltTextColor: "background",
  c4BoundaryColor: "#5b5e78"
};
var INDIGO_DARK = {
  ...nuances(true, "#1d1e2b", "#7d7f92"),
  ...forGroups(true, "BorderColor", "#7d7f92"),
  c4BoundaryColor: "#b9bbd0"
};
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      c4RelationColor: "textColor",
      c4BoundaryColor: "#444444",
      c4TitleColor: "textColor",
      // A relation label's tag (#1351, D713, D714, D715): filled with the shared
      // edgeLabelBackground unless C4 sets its own, inked with textColor where it reads there,
      // else black or white.
      c4EdgeLabelBackground: "edgeLabelBackground",
      c4EdgeLabelColor: "contrast(c4EdgeLabelBackground, textColor, contrast(c4EdgeLabelBackground, #000000, #ffffff))",
      ...ELEMENT_LIGHT,
      ...LEGACY_ELEMENTS
    },
    dark: {
      c4BoundaryColor: "nodeBorder",
      c4TitleColor: "textColor",
      ...ELEMENT_DARK
    }
  },
  families: {
    indigo: { rules: INDIGO, dark: { rules: INDIGO_DARK } }
  }
};

// diagram-c4/src/plugin.ts
function c4Labels(model) {
  const out = [];
  for (const e of model.elements) out.push(labelText(e), stereotypeText(e), descrText(e));
  for (const b of model.boundaries) out.push(labelText(b), boundaryTypeText(b), descrText(b));
  model.relations.forEach((r, i) => out.push(relationLabelText(model, r, i), relationTechnText(r)));
  out.push(model.title);
  return texts(out);
}
function c4BetaLabels(model) {
  const out = [];
  for (const e of model.elements) {
    out.push(fieldText(e, "name", e.name), fieldText(e, "description", e.description));
    out.push(stereotypeOf(e), fieldText(e, "instances", e.instances));
  }
  for (const r of model.relations) {
    out.push(edgeLabelText(r), fieldText(r, "technology", r.technology));
  }
  out.push(model.title);
  return texts(out);
}
var texts = (all) => all.map((t) => typeof t === "string" || t === void 0 ? t : writtenText(t)).filter((t) => t !== void 0 && t.trim() !== "");
var c4 = {
  id: "c4",
  aliases: ["c4beta"],
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  theme,
  configDefaults: C4_PLUGIN_CONFIG_DEFAULTS,
  // D451: one of the five headers, word-bounded, where the diagram starts; or `c4-beta`.
  detector: (text) => detectC4(text) || detectC4Beta(text),
  parse: (text, ctx) => {
    const { maxNodes, maxEdges, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
    const options = { preprocessed: ctx.preprocessed, maxNodes, maxEdges, maxDepth };
    return detectC4Beta(text, ctx.preprocessed) ? parseC4Beta(text, options) : parseC4(text, options);
  },
  labels: (model) => isC4Beta(model) ? c4BetaLabels(model) : c4Labels(model),
  layout: (model, ctx) => {
    return isC4Beta(model) ? layoutC4Beta(model, ctx) : layoutC4(model, ctx);
  },
  render: (model, layout, ctx, w) => isC4Beta(model) ? renderC4Beta(model, layout, ctx, w) : renderC4(model, layout, ctx, w)
};
export {
  c4,
  c4 as default
};
