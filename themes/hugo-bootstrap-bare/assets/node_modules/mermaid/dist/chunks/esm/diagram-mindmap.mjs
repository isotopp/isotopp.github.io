import {
  TREE_BASE_KINDS,
  TREE_JISON_NAMES,
  TreeParser,
  holesIn,
  lexTree,
  treeGrammar,
  treeKinds
} from "./chunk-NQP2ZZSZ.mjs";
import {
  normalizeIconName,
  warnIconsNotRendered
} from "./chunk-62MV7DE2.mjs";
import {
  slotOutline,
  slotTint
} from "./chunk-XJ7FB7GG.mjs";
import {
  MINDMAP_METRICS,
  prepareMindmap,
  rootFontWeight
} from "./chunk-Q2GE2H6B.mjs";
import "./chunk-CPPGG7DI.mjs";
import {
  outlinePoints
} from "./chunk-5EXTERZR.mjs";
import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import "./chunk-IG4MSXUD.mjs";
import {
  routePath
} from "./chunk-AFUJHNO5.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  cls,
  cook,
  kindSet,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  CR,
  DEFAULT_LIMITS,
  LF,
  LIMIT_CODES,
  SPACE,
  TAB,
  cdnUrl,
  cellLayout,
  checkLimit,
  diagramStart,
  isSpace,
  layoutForUnits,
  preprocess,
  resolveLimits,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-mindmap/src/generated/config-defaults.ts
var mindmapConfigDefaults = {
  "useMaxWidth": true,
  "markdownAlwaysOn": true,
  "colorBy": "branch",
  "padding": 10,
  "maxNodeWidth": 200,
  "layoutAlgorithm": "cose-bilkent"
};

// diagram-mindmap/src/icons.ts
var mindmapIconName = normalizeIconName;
function mindmapIcons(model) {
  return model.nodes.flatMap((n) => {
    const name = n.icon && mindmapIconName(n.icon.text);
    return name ? [name] : [];
  });
}

// diagram-mindmap/src/layout/layout.ts
function layoutMindmap(model, ctx) {
  const prepared = prepareMindmap(model, ctx);
  return { ...ctx.layout(prepared.graph), mindmap: prepared };
}

// diagram-mindmap/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `mindmap` (case-insensitive, word-bounded), wherever a token starts in INITIAL. */
  Mindmap: F,
  ...TREE_BASE_KINDS,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, outside a shape. */
  Eof: F + 17
};
var JISON_NAMES = {
  ...TREE_JISON_NAMES,
  [T.Mindmap]: "MINDMAP",
  [T.Eof]: "EOF"
};

// diagram-mindmap/src/parser/lexer.ts
var KINDS = /* @__PURE__ */ treeKinds({ ...T, Keyword: T.Mindmap });
function lex(src, from, view, probe) {
  return lexTree(src, from, view, KINDS, "mindmap", probe).tokens;
}

// diagram-mindmap/src/model.ts
var MINDMAP_SECTIONS = 11;
function mindmapSections(nodes, colorBy) {
  const out = [];
  let branch = -1;
  for (const node of nodes) {
    if (node.parent === void 0) out.push(void 0);
    else if (colorBy === "depth") out.push((node.depth - 1) % MINDMAP_SECTIONS);
    else if (node.depth === 1) out.push(++branch % MINDMAP_SECTIONS);
    else out.push(out[node.parent]);
  }
  return out;
}

// diagram-mindmap/src/parser/parser.ts
var SKIPPED = kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.IconStart,
  T.IconEnd,
  T.ClassStart,
  T.ClassEnd,
  T.StringStart,
  T.StringEnd,
  T.MdStringStart,
  T.MdStringEnd
);
var PROBE_FOLLOWS = kindSet(T.SpaceList, T.SpaceLine, T.NodeDStart, T.NodeDescr, T.NodeDEnd);
var CLASS_WORD = /[^\t\n\f\r ]+/g;
var CLASS_BLANK = /[\t\n\f\r ]/;
var ONE_HEADER = "`mindmap` starts the diagram and comes only once";
var BRACE_HINT = "a hexagon is written `{{text}}`";
var GRAMMAR = /* @__PURE__ */ treeGrammar({
  lex: (src, from, view, probe) => ({ tokens: lex(src, from, view, probe) }),
  kinds: KINDS,
  skipped: SKIPPED,
  probeFollows: PROBE_FOLLOWS,
  header: ["`mindmap`"],
  headerHint: "a mindmap starts with `mindmap`",
  statement: ["a node such as `root` or `id[text]`", "a `::icon(\u2026)` or `:::class` line"],
  shapeText: ["the text of the node"],
  decorationHint: "an `::icon(\u2026)` or `:::class` goes on a line of its own, after its node",
  oneNodeHint: "each node goes on a line of its own",
  afterBlankHint: "remove a blank or comment line above it: a line may not follow two of them in a row, or one right after `mindmap`"
});
function parseMindmap(src, options = {}) {
  return new MindmapParser(src, options).parse();
}
var MindmapParser = class extends TreeParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
    this.maxNodes = options.maxNodes ?? DEFAULT_LIMITS.maxNodes;
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
  }
  children = [];
  nodes = [];
  /** The chain of open nodes: the root, …, the last node added. */
  open = [];
  /** The first node's indent; v12's `baseLevel`. */
  base = 0;
  /** The model node the next decoration applies to: the last node added. */
  last;
  /** The AST node of the last node statement, added or not. */
  lastAst;
  /** The end of the last statement read, where an open node's span ends. */
  lastEnd = 0;
  maxNodes;
  maxDepth;
  /** The node and depth limits were reported (each once per parse). */
  tooDeep = false;
  parse() {
    this.start();
    this.document();
    this.closeOpen(0, this.lastEnd);
    const colorBy = this.options.colorBy ?? "branch";
    const sections = mindmapSections(this.nodes, colorBy);
    this.nodes.forEach((n, k) => {
      const s = sections[k];
      if (s !== void 0) n.section = s;
    });
    const model = { nodes: this.nodes, colorBy };
    return this.finish(model, this.children, this.options);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's parser read it (removed spans cut, entities decoded). */
  raw(j = this.c.pos) {
    const t = this.c.tokens;
    return cook(this.src, t.start[j] ?? 0, t.end[j] ?? 0, this.view);
  }
  /**
   * Each word of a `:::` line: a class reference; the words rename together (D289). The words
   * of v12's text are paired in order with the words of the source (blank-separated, removed
   * spans skipped): a word whose source differs from it (an encoded entity such as `#35;`, or a
   * word cut by a directive) keeps the token's range, which the service drops, and the others
   * keep their own. When the counts differ (an entity read as a blank), every word keeps it.
   */
  classSymbols(text, j) {
    const r = this.range(j);
    const spots = this.sourceWords(r);
    const words = [...text.matchAll(CLASS_WORD)];
    const paired = spots.length === words.length;
    words.forEach((m, k) => {
      const name = m[0];
      const spot = paired ? spots[k] : void 0;
      const exact = spot !== void 0 && this.src.slice(spot.start, spot.end) === name;
      this.st.symbol(name, "class", exact ? spot : r, "ref");
    });
  }
  /**
   * The blank-separated words of the source in `r`, in order, with the removed spans skipped
   * (a word a removed span cuts in two is one, its range over the cut). Linear in `r`.
   */
  sourceWords(r) {
    const { src } = this;
    const holes = holesIn(this.view, r);
    const out = [];
    let h = 0;
    let start = -1;
    let end = -1;
    for (let i = r.start; i < r.end; ) {
      const hole = holes[h];
      if (hole && i >= hole.start) {
        i = Math.max(i, hole.end);
        h++;
        continue;
      }
      if (CLASS_BLANK.test(src.charAt(i))) {
        if (start >= 0) out.push({ start, end });
        start = -1;
      } else {
        if (start < 0) start = i;
        end = i + 1;
      }
      i++;
    }
    if (start >= 0) out.push({ start, end });
    return out;
  }
  hintFor(kind) {
    if (kind === T.Mindmap) return ONE_HEADER;
    return kind === Kind.Error ? BRACE_HINT : void 0;
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `node`: `nodeWithId` (an id, then an optional shape) or `nodeWithoutId` (a shape). */
  node(indent) {
    const { c } = this;
    const first = c.pos;
    const nodeId = this.nodeId(T.NodeDStart);
    const parts = {
      nodeId,
      label: nodeId ?? "",
      shape: "default",
      indent,
      range: this.range(first)
    };
    let failed = false;
    if (c.kind === T.NodeDStart) {
      try {
        this.shape(parts);
      } catch (error) {
        if (error !== STOP) throw error;
        failed = true;
      }
    }
    this.addNode(parts);
    if (failed) throw STOP;
  }
  /** `NODE_DSTART NODE_DESCR NODE_DEND`, into `parts` as far as it gets. */
  shape(parts) {
    parts.shape = shapeOf(this.raw(), "");
    const { opener, text } = this.shapeOpen(parts);
    parts.label = this.raw(text);
    if (this.c.tokens.kind[text - 1] === T.MdStringStart) parts.markdown = true;
    const close = this.shapeClose(parts, opener, text);
    parts.shape = shapeOf(opener, this.raw(close));
  }
  /** v12 `addNode`: the node's place in the tree, or the second-root error. */
  addNode(parts) {
    const { nodeId, label, shape, indent, range, markdown } = parts;
    const id = nodeId ?? label;
    const node = {
      id: this.st.ids.node(id.trim()),
      type: "Node",
      range,
      label,
      shape,
      indent,
      decorations: []
    };
    if (nodeId !== void 0) node.nodeId = nodeId;
    this.children.push(node);
    this.lastAst = node;
    const first = this.nodes.length === 0;
    if (first) this.base = indent;
    const level = first ? 0 : indent - this.base;
    if (!first && level <= 0) {
      this.last = void 0;
      this.st.diagnostics.error(
        "MINDMAP_SECOND_ROOT",
        `There can be only one root. No parent could be found for ("${label}"). Indent it deeper than the first node, the root.`,
        range
      );
      return;
    }
    const before = this.lastEnd;
    this.lastEnd = range.end;
    const { open } = this;
    let top = open.length;
    while (top > 0 && (open[top - 1]?.level ?? 0) >= level) top--;
    const parentOpen = open[top - 1];
    this.closeOpen(top, before);
    const index = this.nodes.length;
    const parent = parentOpen ? this.nodes[parentOpen.index] : void 0;
    const model = {
      ast: node.id,
      id,
      label,
      shape,
      level,
      depth: parent ? parent.depth + 1 : 0,
      children: [],
      classes: []
    };
    if (markdown) model.markdown = true;
    if (parent && parentOpen) {
      model.parent = parentOpen.index;
      parent.children.push(index);
    }
    this.nodes.push(model);
    this.last = model;
    const span = this.st.beginStatement("node", range.start);
    span.range.end = range.end;
    open.push({ index, level, span });
    this.checkLimits(model, range);
  }
  /** The integrator's node and depth caps (R-SEC-5): each reported once, at the first breach. */
  checkLimits(node, range) {
    const { maxNodes, maxDepth } = this;
    checkLimit(this.st.diagnostics, "maxNodes", this.nodes.length, maxNodes, "nodes", range);
    if (node.depth > maxDepth && !this.tooDeep) {
      this.tooDeep = true;
      this.st.diagnostics.error(
        LIMIT_CODES.maxDepth,
        `Nodes are nested ${node.depth} deep here, over the limit of ${maxDepth}. The limit is set by the page or app that renders the diagram.`,
        range
      );
    }
  }
  /**
   * End the spans of the open nodes from `from` on at `at`, innermost first, and drop them:
   * each also takes the comment lines right after `at` that are indented deeper than its node
   * (its subtree's trailing comments; blank lines between them stay out of the end), as a
   * timeline section keeps its trailing comment lines (D259). One scan of those lines for all.
   */
  closeOpen(from, at) {
    const { open } = this;
    if (from >= open.length) return;
    const comments = this.commentsAfter(at);
    let k = 0;
    let end = at;
    for (let i = open.length - 1; i >= from; i--) {
      const node = open[i];
      for (let c = comments[k]; c && c.level > node.level; c = comments[++k]) end = c.end;
      this.st.endStatement(node.span, end);
    }
    open.length = from;
  }
  /**
   * The `%%` comment lines after the line holding `at`, up to the first line that is neither
   * blank nor one: each with its indent less the root's and the end of its text.
   */
  commentsAfter(at) {
    const { src } = this;
    const n = src.length;
    const lineEnd = (i) => {
      let e = i;
      while (e < n && src.charCodeAt(e) !== LF && src.charCodeAt(e) !== CR) e++;
      return e;
    };
    const out = [];
    for (let i = lineEnd(at); i < n; ) {
      i += src.charCodeAt(i) === CR && src.charCodeAt(i + 1) === LF ? 2 : 1;
      let s = i;
      while (s < n && (src.charCodeAt(s) === SPACE || src.charCodeAt(s) === TAB)) s++;
      const e = lineEnd(s);
      if (s < e && src.startsWith("%%", s) && !src.startsWith("%%{", s)) {
        let t = e;
        while (t > s && isSpace(src.charCodeAt(t - 1))) t--;
        out.push({ level: s - i - this.base, end: t });
      } else if (s < e) break;
      i = e;
    }
    return out;
  }
  /** `ICON` or `CLASS`: v12 `decorateNode`, on the last node in source order. */
  decoration() {
    const { c } = this;
    const icon = c.kind === T.Icon;
    const j = c.next();
    const text = this.raw(j);
    const inner = this.range(j);
    const range = this.decorationRange(j);
    const { end } = range;
    if (!icon) this.classSymbols(text, j);
    const target = this.lastAst;
    if (!target) {
      this.st.diagnostics.error(
        "MINDMAP_DECORATION_BEFORE_NODE",
        `${icon ? "An `::icon(\u2026)`" : "A `:::class`"} line decorates the node before it, and there is none here. Write it on the line after its node.`,
        range
      );
      return;
    }
    const decoration = { type: icon ? "Icon" : "Class", text, range };
    target.decorations.push(decoration);
    const node = this.last;
    if (!node) return;
    this.st.statement(icon ? "icon" : "class", range);
    this.lastEnd = end;
    if (icon) node.icon = { text, range: inner };
    else node.classes = text.split(/[\t\n\f\r ]+/).filter((w) => w !== "");
  }
};
function shapeOf(open, close) {
  switch (open) {
    case "[":
      return "rect";
    case "(":
      return close === ")" ? "rounded" : "cloud";
    case "((":
      return "circle";
    case ")":
      return "cloud";
    case "))":
      return "bang";
    case "{{":
      return "hexagon";
    default:
      return "default";
  }
}

// diagram-mindmap/src/parser/detect.ts
function detectMindmap(src, pre = preprocess(src)) {
  return src.startsWith("mindmap", diagramStart(src, pre));
}

// diagram-mindmap/src/render/assets.ts
var ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
function drawIcon(w, ctx, reference, icon, at, paint) {
  const name = mindmapIconName(reference);
  const glyph = name === void 0 ? void 0 : ctx.icon?.(name, icon.glyph, { paint, pending: true });
  if (glyph === "pending") return false;
  if (glyph) {
    const half = icon.glyph / 2;
    w.open("g", { class: "mindmap-icon", transform: translate(at.x - half, at.y - half) });
    writeFragment(w, glyph);
    w.close();
    return false;
  }
  w.label(icon.text, at.x, at.y, { class: "mindmap-icon", fill: paint, "font-size": icon.size });
  return glyph !== null;
}
function iconsNotRendered(ctx, references) {
  warnIconsNotRendered(
    references,
    ICON_NOT_RENDERED,
    ctx,
    (list) => ctx.icon ? `Icons not rendered: ${list}. Mindmap ::icon() references no icons extension draws, or not written as pack:name or "<pack> <pack>-<name>", are shown as written.` : "Icons are not rendered without an icons extension: mindmap ::icon() references are shown as written."
  );
}

// diagram-mindmap/src/render/edges.ts
var across = (side) => side === "left" || side === "right";
function basis(p, pts) {
  const [a, b] = pts;
  p.moveTo(a.x, a.y).lineTo((5 * a.x + b.x) / 6, (5 * a.y + b.y) / 6);
  for (let i = 2; i <= pts.length; i++) {
    const p0 = pts[i - 2];
    const p1 = pts[i - 1];
    const p2 = pts[Math.min(i, pts.length - 1)];
    p.curveTo(
      (2 * p0.x + p1.x) / 3,
      (2 * p0.y + p1.y) / 3,
      (p0.x + 2 * p1.x) / 3,
      (p0.y + 2 * p1.y) / 3,
      (p0.x + 4 * p1.x + p2.x) / 6,
      (p0.y + 4 * p1.y + p2.y) / 6
    );
  }
  const last = pts[pts.length - 1];
  p.lineTo(last.x, last.y);
}
function edgePath(w, route) {
  const pts = route.points;
  if (route.curve) return routePath(w, pts, route.curve, 0, 0, route.radius).d;
  const p = w.path();
  if (pts.length > 2) {
    basis(p, pts);
    return p.done();
  }
  const a = pts[0];
  const b = pts[pts.length - 1];
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const [c1x, c1y] = across(route.ports.source) ? [mx, a.y] : [a.x, my];
  const [c2x, c2y] = across(route.ports.target) ? [mx, b.y] : [b.x, my];
  return p.moveTo(a.x, a.y).curveTo(c1x, c1y, c2x, c2y, b.x, b.y).done();
}
function drawEdge(w, route, attrs) {
  w.outline("edge", "path", { d: edgePath(w, route), fill: "none", ...attrs });
}

// diagram-mindmap/src/render/ends.ts
var STEPS = 48;
function rayHit(o, from, d) {
  const c = outlinePoints(o, STEPS);
  let best = Infinity;
  for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
    const [ex, ey] = [c[i] - c[j], c[i + 1] - c[j + 1]];
    const [ax, ay] = [c[j] - from.x, c[j + 1] - from.y];
    const den = d.x * ey - d.y * ex;
    if (den === 0) continue;
    const k = (ax * ey - ay * ex) / den;
    const u = (ax * d.y - ay * d.x) / den;
    if (k >= 0 && u >= 0 && u <= 1 && k < best) best = k;
  }
  return best === Infinity ? void 0 : { x: from.x + best * d.x, y: from.y + best * d.y };
}
function onOutline(p, next, view, at) {
  const length = Math.hypot(next.x - p.x, next.y - p.y);
  if (length === 0 || !view.outline) return p;
  const d = { x: (p.x - next.x) / length, y: (p.y - next.y) / length };
  const centre = { x: at.x + view.frame.dx, y: at.y + view.frame.dy };
  const hit = rayHit(view.outline, { x: p.x - centre.x, y: p.y - centre.y }, d);
  return hit ? { ...p, x: hit.x + centre.x, y: hit.y + centre.y } : p;
}
function endsOnOutlines(route, source, target) {
  const points = [...route.points];
  const last = points.length - 1;
  if (source) points[0] = onOutline(points[0], points[1], source.view, source.box);
  if (target) points[last] = onOutline(points[last], points[last - 1], target.view, target.box);
  return { ...route, points };
}

// diagram-mindmap/src/render/paint.ts
var SLOTS = 12;
var RULE_WIDTH = 3;
var EDGE_WIDTH = 3;
var LAST_DEPTH = SLOTS - 2;
function edgeWidth(outlined, depth) {
  if (depth > LAST_DEPTH) return EDGE_WIDTH;
  const w = outlined ? Math.max(10 - 2 * depth, 2) : 14 - 3 * depth;
  return w > 0 ? w : EDGE_WIDTH;
}
var slotOf = (section) => section === void 0 ? 0 : (section % (SLOTS - 1) + 1) % SLOTS;
function paints(theme2, sections = []) {
  const flag = (name) => theme2.value(name) === "true";
  const rounded = flag("mindmapRoundedNodes");
  const outlined = flag("mindmapOutlinedNodes");
  const borderEdges = outlined && flag("mindmapBorderEdges");
  const gradient = theme2.gradient() !== void 0;
  const mono = outlined && rounded && theme2.palette("borderColorArray").length === 0;
  const tinted = outlined && rounded && !mono && !gradient && flag("mindmapTintedNodes");
  const rootWeight = rootFontWeight(theme2) === MINDMAP_METRICS.fontWeight ? void 0 : theme2.font("mindmapRootFontWeight");
  const refs = /* @__PURE__ */ new Map();
  const named = (name) => {
    let ref = refs.get(name);
    if (ref === void 0) refs.set(name, ref = theme2.color(name));
    return ref;
  };
  const lists = /* @__PURE__ */ new Map();
  const slot = (name, k, fallback) => {
    let list = lists.get(name);
    if (list === void 0) lists.set(name, list = theme2.palette(name));
    return list.length > 0 ? list[k % list.length] : named(fallback);
  };
  const outline = outlined && gradient ? theme2.outline("nodeBorder") : void 0;
  const strokeWidth = outlined ? theme2.length("strokeWidth") : void 0;
  const filter = outlined && theme2.value("dropShadow") !== "none" ? theme2.filter("dropShadow") : void 0;
  const common = (k) => ({
    rule: gradient ? void 0 : slot("cScaleInv", k, "nodeBorder"),
    ruleWidth: RULE_WIDTH,
    fontWeight: k === 0 ? rootWeight : void 0
  });
  const scale2 = (k) => slot("cScale", k, "mainBkg");
  const label = (k) => slot("cScaleLabel", k, "nodeBorder");
  const filled = (k) => ({
    fill: k === 0 ? slot("git", 0, "mainBkg") : scale2(k),
    text: k === 0 ? slot("gitBranchLabel", 0, "nodeBorder") : label(k),
    ...common(k)
  });
  const tintedNode = (k) => ({
    fill: named(k === 0 ? "mainBkg" : `mindmapSectionFill${k}`),
    stroke: named(k === 0 ? "lineColor" : `mindmapSectionBorder${k}`),
    strokeWidth: k === 0 ? theme2.length("mindmapRootStrokeWidth") : strokeWidth,
    filter,
    text: named("textColor"),
    ...common(k)
  });
  const outlinedNode = (k) => {
    const plain = k === 0 ? rounded : mono;
    let fill;
    if (gradient || plain) fill = named("mainBkg");
    else fill = k === 0 ? slot("git", 0, "mainBkg") : scale2(k);
    return {
      fill,
      stroke: outline ?? (mono ? named("nodeBorder") : scale2(k)),
      strokeWidth,
      filter,
      text: plain ? named("nodeBorder") : label(k),
      ...common(k)
    };
  };
  const nodeOf = (k) => {
    if (!outlined) return filled(k);
    return tinted ? tintedNode(k) : outlinedNode(k);
  };
  const used = new Set(sections.map(slotOf));
  const nodes = Array.from(
    { length: SLOTS },
    (_, k) => !tinted || k === 0 || used.has(k) ? nodeOf(k) : void 0
  );
  const edgeOf = (k) => {
    if (tinted) return named("lineColor");
    return borderEdges ? named("nodeBorder") : slot("cScale", k, "mainBkg");
  };
  const edges = Array.from({ length: SLOTS }, (_, k) => edgeOf(k));
  return {
    node: (section) => nodes[slotOf(section)] ?? nodeOf(slotOf(section)),
    edge: (section, depth) => ({
      stroke: edges[slotOf(section)],
      width: edgeWidth(outlined, depth)
    }),
    radius: theme2.number("radius"),
    flat: outlined
  };
}

// diagram-mindmap/src/render/shapes.ts
var PLAIN_CORNER = 5;
function plainPath(w, x0, y0, x1, y1, flat) {
  const r = Math.max(0, Math.min(PLAIN_CORNER, (x1 - x0) / 2, (y1 - y0) / 2));
  const p = w.path().moveTo(x0, y1 - r).lineTo(x0, y0 + r).quadTo(x0, y0, x0 + r, y0).lineTo(x1 - r, y0).quadTo(x1, y0, x1, y0 + r);
  if (flat) p.lineTo(x1, y1).lineTo(x0, y1);
  else
    p.lineTo(x1, y1 - r).quadTo(x1, y1, x1 - r, y1).lineTo(x0 + r, y1).quadTo(x0, y1, x0, y1 - r);
  return p.close().done();
}
function arcPath(w, v, x, y) {
  const o = v.outline;
  const p = w.path().moveTo(x + o.start.x, y + o.start.y);
  for (const a of o.arcs) p.arcTo(a.rx, a.ry, a.rotation, a.large, a.sweep, x + a.x, y + a.y);
  return p.close().done();
}
function nodeOutline(w, v, x, y, paint, style) {
  const { width, height } = v.frame;
  const x0 = x - width / 2;
  const y0 = y - height / 2;
  switch (v.shape) {
    case "circle":
      w.outline("node", "circle", { cx: x, cy: y, r: width / 2, ...paint });
      return;
    case "rect":
      w.outline("node", "rect", { x: x0, y: y0, width, height, ...paint });
      return;
    case "rounded":
      w.outline("node", "rect", { x: x0, y: y0, width, height, rx: style.radius, ...paint });
      return;
    case "hexagon": {
      const m = v.point ?? 0;
      const x1 = x0 + width;
      const y1 = y0 + height;
      const points = [x0 + m, y0, x1 - m, y0, x1, y, x1 - m, y1, x0 + m, y1, x0, y];
      w.outline("node", "polygon", { points, ...paint });
      return;
    }
    case "cloud":
    case "bang":
      w.outline("node", "path", { d: arcPath(w, v, x, y), ...paint });
      return;
    case "default":
      w.outline("node", "path", {
        d: plainPath(w, x0, y0, x0 + width, y0 + height, style.flat),
        ...paint
      });
  }
}

// diagram-mindmap/src/render/render.ts
function renderMindmap(model, layout, ctx, w) {
  const scene = {
    w,
    model,
    layout,
    ctx,
    paint: paints(
      ctx.theme,
      model.nodes.map((n) => n.section)
    )
  };
  openRoot(scene);
  drawEdges(scene);
  drawNodes(scene);
  w.close();
}
function openRoot({ w, layout, ctx }) {
  const { theme: theme2, config } = ctx;
  const font = theme2.font();
  const fontSize = theme2.length("fontSize");
  openSvgRoot(w, ctx, {
    name: "mindmap",
    viewBox: { width: layout.width, height: layout.height },
    maxWidth: config.mindmap?.useMaxWidth !== false,
    attrs: {
      "font-family": font,
      "font-size": fontSize
    }
  });
}
function grownOutlines(layout) {
  const out = /* @__PURE__ */ new Map();
  for (const v of layout.mindmap.nodes) {
    const box = layout.nodes.get(v.id);
    const view = box && v.outline ? grown(v, box) : void 0;
    if (box && view && view !== v) out.set(v.id, { view, box });
  }
  return out;
}
function drawEdges({ w, model, layout, paint }) {
  const { edges } = layout.mindmap;
  if (edges.length === 0) return;
  const clouds = grownOutlines(layout);
  w.open("g", { class: "mindmap-edges" });
  for (const e of edges) {
    const placed = layout.edges.get(e.id);
    if (!placed || placed.points.length < 2) continue;
    const route = clouds.size === 0 ? placed : endsOnOutlines(placed, clouds.get(e.source), clouds.get(e.target));
    const child = model.nodes[e.child];
    const section = child.section ?? 0;
    const depth = model.nodes[child.parent].level + 1;
    const { stroke, width } = paint.edge(section, depth);
    drawEdge(w, route, {
      class: `edge section-edge-${section} edge-depth-${depth}`,
      "data-id": e.id,
      stroke,
      "stroke-width": width
    });
  }
  w.close();
}
function grown(v, box) {
  const size = grownBox({ width: v.width, height: v.height }, box);
  if (size.width === v.width && size.height === v.height) return v;
  const [sx, sy] = [size.width / v.width, size.height / v.height];
  const turned = v.outline?.arcs.some((a) => a.rotation !== 0) ?? false;
  const [ax, ay] = turned ? [Math.min(sx, sy), Math.min(sx, sy)] : [sx, sy];
  return {
    ...v,
    width: size.width,
    height: size.height,
    frame: {
      dx: v.frame.dx * sx,
      dy: v.frame.dy * sy,
      width: v.frame.width * sx,
      height: v.frame.height * sy
    },
    ...v.outline && {
      outline: {
        start: { x: v.outline.start.x * ax, y: v.outline.start.y * ay },
        arcs: v.outline.arcs.map((a) => ({
          ...a,
          rx: a.rx * ax,
          ry: a.ry * ay,
          x: a.x * ax,
          y: a.y * ay
        }))
      }
    }
  };
}
function drawNodes(scene) {
  const { w, layout } = scene;
  const asWritten = [];
  w.open("g", { class: "mindmap-nodes" });
  for (const v of layout.mindmap.nodes) {
    const at = layout.nodes.get(v.id);
    if (!at) continue;
    const view = grown(v, at);
    const shown = drawNode(scene, view, at.x + view.frame.dx, at.y + view.frame.dy);
    if (shown !== void 0) asWritten.push(shown);
  }
  w.close();
  if (asWritten.length > 0) iconsNotRendered(scene.ctx, asWritten);
}
function drawNode(scene, v, x, y) {
  const { w, model, paint, ctx } = scene;
  const node = model.nodes[v.index];
  const n = node.section ?? -1;
  const p = paint.node(node.section);
  w.open("g", {
    class: `mindmap-node ${node.section === void 0 ? "section-root " : ""}section-${n}${cls(node.classes)}`,
    "data-id": v.id,
    "data-ast": node.ast
  });
  const outline = {
    class: `node-bkg node-${v.shape}`,
    fill: p.fill,
    stroke: p.stroke,
    "stroke-width": p.strokeWidth,
    filter: p.filter
  };
  nodeOutline(w, v, x, y, outline, paint);
  if (v.shape === "default" && p.rule) {
    const bottom = y + v.frame.height / 2;
    w.outline("divider", "line", {
      class: `node-line-${n}`,
      x1: x - v.frame.width / 2,
      y1: bottom,
      x2: x + v.frame.width / 2,
      y2: bottom,
      stroke: p.rule,
      "stroke-width": p.ruleWidth
    });
  }
  let asWritten;
  if (v.icon && node.icon) {
    const at = { x: x + v.icon.at.x, y: y + v.icon.at.y };
    if (drawIcon(w, ctx, node.icon.text, v.icon, at, p.text)) asWritten = node.icon.text;
  }
  w.label(v.label, x + v.labelAt.x, y + v.labelAt.y, {
    class: "mindmap-node-label",
    fill: p.text,
    "font-weight": p.fontWeight
  });
  w.close();
  return asWritten;
}

// diagram-mindmap/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("mindmapRoundedNodes mmr flag - mindmapOutlinedNodes mmo flag - mindmapBorderEdges mme flag - mindmapTintedNodes mmt flag - mindmapRootStrokeWidth mmw length - mindmapRootFontWeight mmg weight - mindmapSectionFill1 mmf1 color - mindmapSectionFill2 mmf2 color - mindmapSectionFill3 mmf3 color - mindmapSectionFill4 mmf4 color - mindmapSectionFill5 mmf5 color - mindmapSectionFill6 mmf6 color - mindmapSectionFill7 mmf7 color - mindmapSectionFill8 mmf8 color - mindmapSectionFill9 mmf9 color - mindmapSectionFill10 mmf10 color - mindmapSectionFill11 mmf11 color - mindmapSectionBorder1 mmb1 color - mindmapSectionBorder2 mmb2 color - mindmapSectionBorder3 mmb3 color - mindmapSectionBorder4 mmb4 color - mindmapSectionBorder5 mmb5 color - mindmapSectionBorder6 mmb6 color - mindmapSectionBorder7 mmb7 color - mindmapSectionBorder8 mmb8 color - mindmapSectionBorder9 mmb9 color - mindmapSectionBorder10 mmb10 color - mindmapSectionBorder11 mmb11 color -");

// diagram-mindmap/src/theme/table.ts
var SECTION_SLOTS = Array.from({ length: 11 }, (_, i) => i + 1);
var perSlot = (fill, border) => Object.fromEntries(
  SECTION_SLOTS.flatMap((k) => [
    [`mindmapSectionFill${k}`, fill(k)],
    [`mindmapSectionBorder${k}`, border(k)]
  ])
);
var scale = (k) => `cScale${k}`;
var TINTS = perSlot(
  (k) => `ifSet(cScale${k}, ${slotTint(k)})`,
  (k) => `ifSet(cScale${k}, ${slotOutline(k)})`
);
var PLAIN = { mindmapTintedNodes: false, mindmapRootFontWeight: 400 };
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: { light: perSlot(scale, scale) },
  families: {
    // v12 classic: plain nodes with four rounded corners and a rule, no outline, `cScale` edges.
    classic: {
      tokens: {
        mindmapRoundedNodes: false,
        mindmapOutlinedNodes: false,
        mindmapBorderEdges: false,
        ...PLAIN,
        // Read only with the tint: elsewhere the root's outline, if any, is `strokeWidth` wide.
        mindmapRootStrokeWidth: 1
      }
    },
    // v12's redux themes (`mindmapDb.ts` and `styles.ts` for a redux theme name): plain
    // nodes rounded, v12 neo's outlined nodes, edges in `nodeBorder`.
    redux: {
      tokens: {
        mindmapRoundedNodes: true,
        mindmapOutlinedNodes: true,
        mindmapBorderEdges: true,
        ...PLAIN,
        mindmapRootStrokeWidth: 2
      }
    },
    // D909: the redux shapes with section nodes as "tint and outline", text in `textColor`,
    // edges in `lineColor`, and the root a `mainBkg` disc with a 3 px `lineColor` ring and a
    // semibold label.
    indigo: {
      fallback: "redux",
      tokens: { mindmapTintedNodes: true, mindmapRootStrokeWidth: 3, mindmapRootFontWeight: 600 },
      rules: TINTS
    },
    // v12's neo theme (`look: neo`): outlined nodes, plain ones flat-bottomed, `cScale` edges;
    // the family's dark theme draws its edges in `nodeBorder`, as the redux themes do (v12
    // `styles.ts`).
    neo: {
      tokens: {
        mindmapRoundedNodes: false,
        mindmapOutlinedNodes: true,
        mindmapBorderEdges: false,
        ...PLAIN,
        mindmapRootStrokeWidth: 2
      },
      dark: { tokens: { mindmapBorderEdges: true } }
    }
  }
};

// diagram-mindmap/src/plugin.ts
var mindmap = {
  id: "mindmap",
  formats: ["svg", "ascii"],
  layoutKind: "graph",
  [cellLayout]: () => import(cdnUrl("chunks/esm/diagram-mindmap-ascii.mjs")).then((entry) => entry.layoutCells),
  layoutEngine: { default: "tree", aliases: { "cose-bilkent": "tree" } },
  configDefaults: mindmapConfigDefaults,
  detector: (text) => detectMindmap(text),
  parse: (text, ctx) => {
    const caps = ctx.limits ?? resolveLimits(ctx.config);
    return parseMindmap(text, {
      preprocessed: ctx.preprocessed,
      colorBy: ctx.config.mindmap?.colorBy === "depth" ? "depth" : "branch",
      maxNodes: caps.maxNodes,
      maxDepth: caps.maxDepth
    });
  },
  labels: (model) => model.nodes.map((n) => n.label),
  icons: mindmapIcons,
  layout: (model, ctx) => layoutForUnits(model, ctx, layoutMindmap),
  render: (model, layout, ctx, w) => renderMindmap(model, layout, ctx, w),
  theme
};
export {
  mindmap as default,
  mindmap
};
