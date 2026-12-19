import {
  bodySourceView,
  parsePreamble,
  tokenCursor
} from "./chunk-STYQ76WO.mjs";
import {
  finishDocument,
  parseWarnings,
  tokenRange
} from "./chunk-JDRM4BCB.mjs";
import {
  SANKEY_CYCLE,
  SANKEY_INVALID_VALUE,
  SANKEY_VALUE_TRAILING_TEXT,
  sankeyConfigDefaults,
  sankeyLayoutConfig
} from "./chunk-7IBAF72O.mjs";
import "./chunk-KES5AG7G.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  QUOTE,
  STOP2 as STOP,
  SourceOffsets,
  TokenWriter,
  dropAt,
  firstHole,
  foundText,
  idEscaper,
  kindSet,
  layoutLabel,
  localOffset,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  COMMA,
  CR,
  DASH,
  DOT,
  DQUOTE,
  HASH,
  LF,
  LOWER_E,
  PLUS,
  SEMI,
  checkLimit,
  isDigit,
  isSpace,
  isWord,
  resolveLimits,
  styleText,
  translate
} from "./chunk-MY6BSTRB.mjs";

// diagram-sankey/src/layout/d3-sankey.ts
function sum(values, valueof) {
  let s = 0;
  for (const d of values) {
    const v = +valueof(d);
    if (v) s += v;
  }
  return s;
}
function min(values, valueof) {
  let m;
  for (const d of values) {
    const v = valueof(d);
    if (v >= v && (m === void 0 || m > v)) m = v;
  }
  return m;
}
function max(values, valueof) {
  let m;
  for (const d of values) {
    const v = valueof(d);
    if (v >= v && (m === void 0 || m < v)) m = v;
  }
  return m;
}
var value = (d) => d.value;
var ALIGN = {
  left: (node) => node.depth,
  right: (node, n) => n - 1 - node.height,
  justify: (node, n) => node.sourceLinks.length ? node.depth : n - 1,
  center: (node) => {
    if (node.targetLinks.length) return node.depth;
    if (node.sourceLinks.length) return min(node.sourceLinks, (l) => l.target.depth) - 1;
    return 0;
  }
};
function ascendingBreadth(a, b) {
  return a.y0 - b.y0;
}
function ascendingSourceBreadth(a, b) {
  return ascendingBreadth(a.source, b.source) || a.index - b.index;
}
function ascendingTargetBreadth(a, b) {
  return ascendingBreadth(a.target, b.target) || a.index - b.index;
}
function flowScale(flows) {
  let top = 0;
  for (const f of flows) if (f > top) top = f;
  if (!(top > 0) || !Number.isFinite(top)) return 1;
  const e = Math.min(1023, Math.max(-1022, Math.floor(Math.log2(top))));
  return 2 ** -e;
}
function buildGraph(nodeCount, links, scale) {
  const nodes = [];
  for (let i = 0; i < nodeCount; i++)
    nodes.push({
      index: i,
      sourceLinks: [],
      targetLinks: [],
      value: 0,
      depth: 0,
      height: 0,
      layer: 0,
      x0: 0,
      x1: 0,
      y0: 0,
      y1: 0
    });
  const out = links.map((l, index) => {
    const source = nodes[l.source];
    const target = nodes[l.target];
    const link = { index, source, target, value: l.flow * scale, width: 0, y0: 0, y1: 0 };
    source.sourceLinks.push(link);
    target.targetLinks.push(link);
    return link;
  });
  return { nodes, links: out };
}
function longestPaths(nodes, set, next) {
  const after = nodes.map(next);
  const waiting = nodes.map(() => 0);
  for (const targets of after) for (const t of targets) waiting[t.index]++;
  const x = nodes.map(() => 0);
  const queue = nodes.filter((n) => waiting[n.index] === 0);
  for (const node of queue) {
    for (const t of after[node.index]) {
      x[t.index] = Math.max(x[t.index], x[node.index] + 1);
      if (--waiting[t.index] === 0) queue.push(t);
    }
  }
  if (queue.length < nodes.length) throw new Error("circular link");
  for (const node of nodes) set(node, x[node.index]);
}
function computeNodeLayers(nodes, o) {
  const align = ALIGN[o.align];
  const layers = max(nodes, (d) => d.depth) + 1;
  const kx = layers > 1 ? (o.x1 - o.x0 - o.nodeWidth) / (layers - 1) : 0;
  const columns = Array.from({ length: layers }, () => []);
  for (const node of nodes) {
    const i = Math.max(0, Math.min(layers - 1, Math.floor(align(node, layers))));
    node.layer = i;
    node.x0 = o.x0 + i * kx;
    node.x1 = node.x0 + o.nodeWidth;
    columns[i].push(node);
  }
  return columns;
}
function reorderLinks(column) {
  for (const { sourceLinks, targetLinks } of column) {
    sourceLinks.sort(ascendingTargetBreadth);
    targetLinks.sort(ascendingSourceBreadth);
  }
}
function reorderNodeLinks({ sourceLinks, targetLinks }) {
  for (const link of targetLinks) link.source.sourceLinks.sort(ascendingTargetBreadth);
  for (const link of sourceLinks) link.target.targetLinks.sort(ascendingSourceBreadth);
}
function initializeNodeBreadths(columns, b) {
  const { py, y0, y1 } = b;
  const least = min(columns, (c) => (y1 - y0 - (c.length - 1) * py) / sum(c, value));
  const ky = least !== void 0 && least < Infinity ? least : 0;
  for (const column of columns) {
    let y = y0;
    for (const node of column) {
      node.y0 = y;
      node.y1 = y + node.value * ky;
      y = node.y1 + py;
      for (const link of node.sourceLinks) link.width = link.value * ky;
    }
    y = (y1 - y + py) / (column.length + 1);
    for (let i = 0; i < column.length; ++i) {
      const node = column[i];
      node.y0 += y * (i + 1);
      node.y1 += y * (i + 1);
    }
    reorderLinks(column);
  }
}
function targetTop(source, target, py) {
  let y = source.y0 - (source.sourceLinks.length - 1) * py / 2;
  for (const { target: node, width } of source.sourceLinks) {
    if (node === target) break;
    y += width + py;
  }
  for (const { source: node, width } of target.targetLinks) {
    if (node === source) break;
    y -= width;
  }
  return y;
}
function sourceTop(source, target, py) {
  let y = target.y0 - (target.targetLinks.length - 1) * py / 2;
  for (const { source: node, width } of target.targetLinks) {
    if (node === source) break;
    y += width + py;
  }
  for (const { target: node, width } of source.sourceLinks) {
    if (node === target) break;
    y -= width;
  }
  return y;
}
function topToBottom(column, top, from, alpha, b) {
  let y = top;
  for (let i = from; i < column.length; ++i) {
    const node = column[i];
    const d = (y - node.y0) * alpha;
    if (d > b.collision) {
      node.y0 += d;
      node.y1 += d;
    }
    y = node.y1 + b.py;
  }
}
function bottomToTop(column, bottom, from, alpha, b) {
  let y = bottom;
  for (let i = from; i >= 0; --i) {
    const node = column[i];
    const d = (node.y1 - y) * alpha;
    if (d > b.collision) {
      node.y0 -= d;
      node.y1 -= d;
    }
    y = node.y0 - b.py;
  }
}
function resolveCollisions(column, alpha, b) {
  column.sort(ascendingBreadth);
  const i = column.length >> 1;
  const subject = column[i];
  bottomToTop(column, subject.y0 - b.py, i - 1, alpha, b);
  topToBottom(column, subject.y1 + b.py, i + 1, alpha, b);
  bottomToTop(column, b.y1, column.length - 1, alpha, b);
  topToBottom(column, b.y0, 0, alpha, b);
}
function relax(node, y, w, alpha) {
  if (!(w > 0)) return;
  const d = (y / w - node.y0) * alpha;
  node.y0 += d;
  node.y1 += d;
  reorderNodeLinks(node);
}
function relaxLeftToRight(columns, alpha, beta, b) {
  for (let i = 1, n = columns.length; i < n; ++i) {
    const column = columns[i];
    for (const target of column) {
      let y = 0;
      let w = 0;
      for (const { source, value: flow } of target.targetLinks) {
        const v = flow * (target.layer - source.layer);
        y += targetTop(source, target, b.py) * v;
        w += v;
      }
      relax(target, y, w, alpha);
    }
    resolveCollisions(column, beta, b);
  }
}
function relaxRightToLeft(columns, alpha, beta, b) {
  for (let i = columns.length - 2; i >= 0; --i) {
    const column = columns[i];
    for (const source of column) {
      let y = 0;
      let w = 0;
      for (const { target, value: flow } of source.sourceLinks) {
        const v = flow * (target.layer - source.layer);
        y += sourceTop(source, target, b.py) * v;
        w += v;
      }
      relax(source, y, w, alpha);
    }
    resolveCollisions(column, beta, b);
  }
}
function computeLinkBreadths(nodes) {
  for (const node of nodes) {
    let ys = node.y0;
    let yt = ys;
    for (const link of node.sourceLinks) {
      link.y0 = ys + link.width / 2;
      ys += link.width;
    }
    for (const link of node.targetLinks) {
      link.y1 = yt + link.width / 2;
      yt += link.width;
    }
  }
}
function d3Sankey(nodeCount, links, options) {
  const scale = flowScale(links.map((l) => l.flow));
  const graph = buildGraph(nodeCount, links, scale);
  const { nodes } = graph;
  if (nodes.length === 0) return { ...graph, scale, padding: options.nodePadding };
  for (const node of nodes)
    node.value = Math.max(sum(node.sourceLinks, value), sum(node.targetLinks, value));
  longestPaths(
    nodes,
    (node, x) => node.depth = x,
    (node) => node.sourceLinks.map((l) => l.target)
  );
  longestPaths(
    nodes,
    (node, x) => node.height = x,
    (node) => node.targetLinks.map((l) => l.source)
  );
  const columns = computeNodeLayers(nodes, options);
  const { y0, y1, nodePadding: dy, iterations } = options;
  const py = Math.min(dy, (y1 - y0) / (max(columns, (c) => c.length) - 1));
  const b = { py: Number.isNaN(py) ? dy : py, y0, y1, collision: options.collision };
  initializeNodeBreadths(columns, b);
  for (let i = 0; i < iterations; ++i) {
    const alpha = Math.pow(options.decay, i);
    const beta = Math.max(1 - alpha, (i + 1) / iterations);
    relaxRightToLeft(columns, alpha, beta, b);
    relaxLeftToRight(columns, alpha, beta, b);
  }
  computeLinkBreadths(nodes);
  return { ...graph, scale, padding: b.py };
}

// diagram-sankey/src/layout/metrics.ts
var SANKEY_METRICS = {
  valuePadding: 15,
  labelGap: 6,
  fontSize: 14,
  labelShiftEm: 0.35,
  outlineWidth: 4,
  outlineJoin: "round",
  minLinkWidth: 1,
  linkOpacity: 0.5
};
var D3_SANKEY = {
  /** Relaxation passes (`iterations`, L64). */
  iterations: 6,
  /** Each pass moves a node `alpha = decay^i` of the way to its ideal place (L238). */
  decay: 0.99,
  /** A collision pushes a node only when it overlaps by more than this, in px (L305, L315). */
  collision: 1e-6
};
var NORMAL_WEIGHT = 400;
var TABLEAU10 = [
  "#4e79a7",
  "#f28e2c",
  "#e15759",
  "#76b7b2",
  "#59a14f",
  "#edc949",
  "#af7aa1",
  "#ff9da7",
  "#9c755f",
  "#bab0ab"
];

// diagram-sankey/src/layout/layout.ts
var ignoreWarning = () => void 0;
var ROUND = 100;
function valueText(value2, config) {
  if (!config.showValues) return "";
  return ` ${config.prefix}${Math.round(value2 * ROUND) / ROUND}${config.suffix}`;
}
var RE_MARKUP_CHAR = /[&<*_`\\~$]/g;
var asText = (text) => text.replace(RE_MARKUP_CHAR, (c) => `&#${c.charCodeAt(0)};`);
function nodeLabel(node, value2, font, ctx, reader) {
  const written = node.markdown ? node.id.slice(1, -1) : node.id;
  const source = readLabel(written, { markdown: node.markdown }, reader);
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  return layoutLabel(source.text + asText(value2), font, Infinity, ctx.measurer, {
    ...source,
    ...inline
  });
}
function oneLine(label) {
  const line = label.lines.length === 1 ? label.lines[0] : void 0;
  const run = line?.length === 1 ? line[0] : void 0;
  if (!run || run.kind || run.bold || run.italic || run.underline || run.strike || run.attrs)
    return void 0;
  return run.text;
}
function centralLayer(nodes) {
  let top = 0;
  let layer = 0;
  for (const node of nodes)
    if (node.value > top) {
      top = node.value;
      layer = node.layer;
    }
  return layer;
}
function union(boxes) {
  if (boxes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const b of boxes) {
    left = Math.min(left, b.x);
    top = Math.min(top, b.y);
    right = Math.max(right, b.x + b.width);
    bottom = Math.max(bottom, b.y + b.height);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}
function layoutSankey(model, ctx) {
  const config = sankeyLayoutConfig(ctx.config.sankey, ctx.warn);
  const m = SANKEY_METRICS;
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: m.fontSize,
    weight: NORMAL_WEIGHT
  };
  const indexOf = new Map(model.nodes.map((n, i) => [n.id, i]));
  const links = model.links.map((l) => ({
    source: indexOf.get(l.source),
    target: indexOf.get(l.target),
    flow: l.flow
  }));
  const padding = config.nodePadding + (config.showValues ? m.valuePadding : 0);
  const graph = d3Sankey(model.nodes.length, links, {
    nodeWidth: config.nodeWidth,
    nodePadding: padding,
    align: config.nodeAlignment,
    x0: 0,
    y0: 0,
    x1: config.width,
    y1: config.height,
    ...D3_SANKEY
  });
  const reader = {
    config: ctx.config,
    warn: ctx.warn ?? ignoreWarning,
    inline: ctx.inline
  };
  const texts = graph.nodes.map(
    (node, i) => nodeLabel(model.nodes[i], valueText(node.value / graph.scale, config), font, ctx, reader)
  );
  const { ascent, descent } = ctx.measurer.metrics(font);
  const central = centralLayer(graph.nodes);
  const dy = config.showValues ? 0 : m.labelShiftEm * m.fontSize;
  let slots = 0;
  const nodes = graph.nodes.map((node, i) => {
    const source = model.nodes[i];
    const named = config.nodeColors.get(source.id);
    const left = config.labelStyle === "outlined" ? node.layer < central : !(node.x0 < config.width / 2);
    const x = left ? node.x0 - m.labelGap : node.x1 + m.labelGap;
    const y = (node.y1 + node.y0) / 2;
    const text = texts[i];
    const { width } = text;
    const box = text.lines.length > 1 ? { y: y - text.height / 2, height: text.height } : { y: y + dy - ascent, height: ascent + descent };
    const line = oneLine(text);
    const label = {
      text,
      ...line === void 0 ? {} : { line },
      x,
      y,
      dy,
      anchor: left ? "end" : "start",
      box: { x: left ? x - width : x, width, ...box }
    };
    return {
      index: i,
      id: source.id,
      ast: source.ast,
      x0: node.x0,
      x1: node.x1,
      y0: node.y0,
      y1: node.y1,
      value: node.value / graph.scale,
      layer: node.layer,
      fill: named ?? TABLEAU10[slots++ % TABLEAU10.length],
      label
    };
  });
  const out = graph.links.map((link, i) => {
    const l = links[i];
    const x0 = link.source.x1;
    const x1 = link.target.x0;
    const mx = (x0 + x1) / 2;
    return {
      index: i,
      ast: model.links[i].ast,
      source: l.source,
      target: l.target,
      flow: l.flow,
      width: link.width,
      strokeWidth: Math.max(m.minLinkWidth, link.width),
      y0: link.y0,
      y1: link.y1,
      path: {
        from: { x: x0, y: link.y0 },
        c1: { x: mx, y: link.y0 },
        c2: { x: mx, y: link.y1 },
        to: { x: x1, y: link.y1 }
      },
      sourceFill: nodes[l.source].fill,
      targetFill: nodes[l.target].fill
    };
  });
  const halo = config.labelStyle === "outlined" ? m.outlineWidth / 2 : 0;
  const boxes = [];
  for (const n of nodes) {
    boxes.push({ x: n.x0, y: n.y0, width: n.x1 - n.x0, height: n.y1 - n.y0 });
    const b = n.label.box;
    boxes.push({
      x: b.x - halo,
      y: b.y - halo,
      width: b.width + 2 * halo,
      height: b.height + 2 * halo
    });
  }
  for (const l of out) {
    const { from, to } = l.path;
    const half = l.strokeWidth / 2;
    const top = Math.min(from.y, to.y) - half;
    boxes.push({
      x: Math.min(from.x, to.x),
      y: top,
      width: Math.abs(to.x - from.x),
      height: Math.max(from.y, to.y) + half - top
    });
  }
  return {
    width: config.width,
    height: config.height,
    padding: graph.padding,
    nodes,
    links: out,
    labelStyle: config.labelStyle,
    linkColor: config.linkColor,
    useMaxWidth: config.useMaxWidth,
    font,
    bounds: union(boxes)
  };
}

// diagram-sankey/src/parser/tokens.ts
var SankeyKind = {
  /**
   * `sankey-beta` or `sankey` (ASCII case-insensitive, word-bounded), wherever a token starts
   * before the first one: in INITIAL only.
   */
  Sankey: FIRST_DIAGRAM_KIND,
  /** `,` outside a quoted field. */
  Comma: FIRST_DIAGRAM_KIND + 1,
  /** The `"` opening a quoted field. */
  OpenQuote: FIRST_DIAGRAM_KIND + 2,
  /** The `"` closing a quoted field: one not followed by another `"`. */
  CloseQuote: FIRST_DIAGRAM_KIND + 3,
  /**
   * `[\x20-\x21\x23-\x2B\x2D-\x7E]+` (`{TEXTDATA}`): a field outside quotes, blanks included,
   * up to a `,`, `"`, line break, or a character outside printable ASCII.
   */
  Text: FIRST_DIAGRAM_KIND + 4,
  /**
   * The inside of a quoted field: `{TEXTDATA}`, `,`, line breaks and `""` pairs (kept as
   * written; v12's grammar action undoubled them). Zero-width when the text ends inside the
   * quotes, where jison returned one empty `ESCAPED_TEXT` before `$end`.
   */
  EscapedText: FIRST_DIAGRAM_KIND + 5,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, outside quotes. */
  Eof: FIRST_DIAGRAM_KIND + 6
};
var JISON_NAMES = {
  [SankeyKind.Sankey]: "SANKEY",
  [SankeyKind.Comma]: "COMMA",
  [SankeyKind.OpenQuote]: "DQUOTE",
  [SankeyKind.CloseQuote]: "DQUOTE",
  [SankeyKind.Text]: "NON_ESCAPED_TEXT",
  [SankeyKind.EscapedText]: "ESCAPED_TEXT",
  [SankeyKind.Eof]: "EOF",
  [Kind.Newline]: "NEWLINE",
  [Kind.Error]: "LEXICAL_ERROR"
};

// diagram-sankey/src/parser/lexer.ts
var STATE = { INITIAL: 0, CSV: 1, ESCAPED_TEXT: 2 };
var STATE_NAMES = Object.entries(STATE).sort((a, b) => a[1] - b[1]).map(([name]) => name);
var ENTITY = "\xB6";
var lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
var isTextData = (c) => c >= 32 && c <= 126 && c !== DQUOTE && c !== COMMA;
var isStall = (c) => (c < 32 || c > 126) && c !== LF;
function lex(src, from, view, probe) {
  return new SankeyLexer(src, from, view).run(probe);
}
function v12Text(from, view) {
  return prepare(rewrite(from, view));
}
function rewrite(from, view) {
  const raw = view.text;
  const begin = localOffset(view, from);
  const offsets = view.runs ? new SourceOffsets(view.runs, begin) : void 0;
  const at = (q) => offsets ? offsets.source(q) : q;
  const size = raw.length - begin;
  const start = new Uint32Array(size);
  const end = new Uint32Array(size);
  const parts = [];
  let copied = begin;
  let n = 0;
  const replace = (q, next, ch) => {
    parts.push(raw.slice(copied, q), ch);
    copied = next;
  };
  for (let q = begin; q < raw.length; q++) {
    const c = raw.charCodeAt(q);
    const a = at(q);
    start[n] = a;
    end[n] = a + 1;
    n++;
    if (c === CR) {
      const crlf = raw.charCodeAt(q + 1) === LF && at(q + 1) === a + 1;
      end[n - 1] = a + (crlf ? 2 : 1);
      replace(q, crlf ? q + 2 : q + 1, "\n");
      if (crlf) q++;
    } else if (c === DQUOTE && ((view.mask?.[a] ?? 0) & QUOTE) !== 0) {
      replace(q, q + 1, "'");
    } else if (c === HASH) {
      const entity = entityEnd(raw, q);
      if (entity === q) continue;
      end[n - 1] = at(entity) + 1;
      replace(q, entity + 1, ENTITY);
      q = entity;
    }
  }
  parts.push(raw.slice(copied));
  return { text: parts.join(""), start: start.subarray(0, n), end: end.subarray(0, n) };
}
function entityEnd(raw, q) {
  let j = q + 1;
  while (j < raw.length && isWord(raw.charCodeAt(j))) j++;
  return j > q + 1 && raw.charCodeAt(j) === SEMI ? j : q;
}
function prepare({ text, start, end }) {
  let lo = 0;
  let hi = text.length;
  while (lo < hi && isSpace(text.charCodeAt(lo))) lo++;
  while (hi > lo && isSpace(text.charCodeAt(hi - 1))) hi--;
  const parts = [];
  let copied = lo;
  let m = 0;
  for (let i = lo; i < hi; i++) {
    if (i > lo && text.charCodeAt(i) === LF && text.charCodeAt(i - 1) === LF) {
      end[m - 1] = end[i] ?? 0;
      if (copied < i) parts.push(text.slice(copied, i));
      copied = i + 1;
      continue;
    }
    start[m] = start[i] ?? 0;
    end[m] = end[i] ?? 0;
    m++;
  }
  parts.push(text.slice(copied, hi));
  return { text: parts.join(""), start: start.subarray(0, m), end: end.subarray(0, m) };
}
var SankeyLexer = class {
  constructor(src, from, view) {
    this.src = src;
    this.holes = view.holes;
    this.hole = firstHole(view, from);
    this.v12 = v12Text(from, view);
    this.text = this.v12.text;
    this.len = this.text.length;
    this.writer = new TokenWriter((this.len / 5 | 0) + 8);
  }
  v12;
  text;
  len;
  holes;
  /** The next removed span to write as trivia. */
  hole;
  /** The end of the last token's source range (dropped `;` before it belong to a token). */
  covered = 0;
  writer;
  /** The v12-text range of each token written; `-1` for trivia. */
  vStart = [];
  vEnd = [];
  stack = [];
  state = STATE.INITIAL;
  p = 0;
  run(probe) {
    if (probe !== void 0) this.probed(probe);
    while (this.p < this.len) this.step(this.text.charCodeAt(this.p));
    this.emit(
      this.state === STATE.ESCAPED_TEXT ? SankeyKind.EscapedText : SankeyKind.Eof,
      this.len,
      this.len
    );
    this.trivia(this.src.length + 1);
    const tokens = this.writer.finish(this.src);
    const { vStart, vEnd, text, src } = this;
    return {
      tokens,
      text: (j) => {
        const a = vStart[j] ?? -1;
        if (a >= 0 && tokens.kind[j] !== Kind.Error) return text.slice(a, vEnd[j]);
        return src.slice(tokens.start[j], tokens.end[j]);
      }
    };
  }
  /**
   * Lex up to the probe's offset, telling the probe each step's state, then stop: past the
   * offset the probe has its mode, and the plain loop lexes the rest.
   */
  probed(probe) {
    const o = probe.offset;
    while (this.p < this.len) {
      const before = this.source(this.p);
      const state = this.state;
      this.step(this.text.charCodeAt(this.p));
      const after = this.source(this.p);
      probe.lexed(before, after, STATE_NAMES[state] ?? "");
      if (before >= o || after > o) return;
    }
    probe.lexed(this.src.length, this.src.length, STATE_NAMES[this.state] ?? "");
  }
  // --- Offsets and output -------------------------------------------------------------------
  /** Write a trivia token (it has no v12 text). */
  push(kind, a, b) {
    this.writer.push(kind, a, b);
    this.vStart.push(-1);
    this.vEnd.push(-1);
  }
  /**
   * Write the removed spans that start before `at` (a source offset) as trivia. A dropped `;`
   * that no token's range took is a `Space` token of its own.
   */
  trivia(at) {
    const hs = this.holes;
    for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
      if (h.kind === "comment") this.push(Kind.Comment, h.start, h.end);
      else if (h.kind === "directive") this.push(Kind.Directive, h.start, h.end);
      else if (h.start >= this.covered) this.push(Kind.Space, h.start, h.end);
    }
  }
  /** The source offset of v12-text offset `s`; the end of the last character from `len` on. */
  source(s) {
    if (s < this.len) return this.v12.start[s] ?? 0;
    return this.len > 0 ? this.v12.end[this.len - 1] ?? 0 : this.src.length;
  }
  /** Write the token `text[s, end)` with its source range, and move to `end`. */
  emit(kind, s, end) {
    const a = this.source(s);
    let b = end > s ? this.v12.end[end - 1] ?? a : a;
    if (this.holes.length > 0) {
      this.trivia(a);
      if (b > a) b = dropAt(this.holes, this.hole, b);
    }
    this.writer.push(kind, a, b);
    this.vStart.push(s);
    this.vEnd.push(end);
    if (b > this.covered) this.covered = b;
    this.p = end;
  }
  // --- Scans --------------------------------------------------------------------------------
  /** Whether the case-insensitive literal `word` (lower case) is at `q`, then `\b`. */
  keyword(word, q) {
    const { text } = this;
    if (q + word.length > this.len) return false;
    for (let k = 0; k < word.length; k++) {
      if (lower(text.charCodeAt(q + k)) !== word.charCodeAt(k)) return false;
    }
    return !isWord(text.charCodeAt(q + word.length));
  }
  /** The end of the run from `q` of characters that `test` takes. */
  span(q, test) {
    let j = q;
    while (j < this.len && test(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** The end of `ESCAPED_TEXT` from `q`: `({TEXTDATA}|,|LF|"")*`. */
  escaped(q) {
    const { text } = this;
    let j = q;
    while (j < this.len) {
      const c = text.charCodeAt(j);
      if (c === DQUOTE) {
        if (text.charCodeAt(j + 1) !== DQUOTE) break;
        j += 2;
      } else if (isTextData(c) || c === COMMA || c === LF) j++;
      else break;
    }
    return j;
  }
  // --- States -------------------------------------------------------------------------------
  step(c) {
    const { p } = this;
    if (this.state === STATE.ESCAPED_TEXT) {
      if (c === DQUOTE && this.text.charCodeAt(p + 1) !== DQUOTE) {
        this.emit(SankeyKind.CloseQuote, p, p + 1);
        this.state = this.stack.pop() ?? STATE.INITIAL;
        return;
      }
      const e = this.escaped(p);
      if (e > p) this.emit(SankeyKind.EscapedText, p, e);
      else this.emit(Kind.Error, p, this.span(p, isStall));
      return;
    }
    if (this.state === STATE.INITIAL) {
      let word = this.keyword("sankey-beta", p) ? 11 : 0;
      if (word === 0 && this.keyword("sankey", p)) word = 6;
      if (word > 0) {
        this.emit(SankeyKind.Sankey, p, p + word);
        this.stack.push(this.state);
        this.state = STATE.CSV;
        return;
      }
    }
    if (c === LF) this.emit(Kind.Newline, p, p + 1);
    else if (c === COMMA) this.emit(SankeyKind.Comma, p, p + 1);
    else if (c === DQUOTE) {
      this.emit(SankeyKind.OpenQuote, p, p + 1);
      this.stack.push(this.state);
      this.state = STATE.ESCAPED_TEXT;
    } else {
      const e = this.span(p, isTextData);
      if (e > p) this.emit(SankeyKind.Text, p, e);
      else this.emit(Kind.Error, p, this.span(p, isStall));
    }
  }
};

// diagram-sankey/src/parser/cycles.ts
function adjacency(nodeCount, links) {
  const head = new Int32Array(nodeCount + 1);
  for (const l of links) head[l.from + 1] = (head[l.from + 1] ?? 0) + 1;
  for (let v = 0; v < nodeCount; v++) head[v + 1] = (head[v + 1] ?? 0) + (head[v] ?? 0);
  const out = new Int32Array(links.length);
  const fill = head.slice(0, nodeCount);
  links.forEach((l, k) => {
    const at = fill[l.from] ?? 0;
    out[at] = k;
    fill[l.from] = at + 1;
  });
  return { head, out };
}
function components(nodeCount, links) {
  const { head, out } = adjacency(nodeCount, links);
  const index = new Int32Array(nodeCount).fill(-1);
  const low = new Int32Array(nodeCount);
  const component = new Int32Array(nodeCount).fill(-1);
  const onStack = new Uint8Array(nodeCount);
  const stack = [];
  const path = [];
  const edge = [];
  let counter = 0;
  let count = 0;
  const visit = (v) => {
    index[v] = low[v] = counter++;
    stack.push(v);
    onStack[v] = 1;
    path.push(v);
    edge.push(head[v] ?? 0);
  };
  const finish = (v) => {
    const parent = path[path.length - 1];
    if (parent !== void 0) low[parent] = Math.min(low[parent] ?? 0, low[v] ?? 0);
    if (low[v] !== index[v]) return;
    let w;
    do {
      w = stack.pop() ?? v;
      onStack[w] = 0;
      component[w] = count;
    } while (w !== v);
    count++;
  };
  for (let root = 0; root < nodeCount; root++) {
    if (index[root] !== -1) continue;
    visit(root);
    while (path.length > 0) {
      const v = path[path.length - 1] ?? 0;
      const e = edge[edge.length - 1] ?? 0;
      if (e < (head[v + 1] ?? 0)) {
        edge[edge.length - 1] = e + 1;
        const w = links[out[e] ?? 0]?.to ?? 0;
        if (index[w] === -1) visit(w);
        else if (onStack[w]) low[v] = Math.min(low[v] ?? 0, index[w] ?? 0);
        continue;
      }
      path.pop();
      edge.pop();
      finish(v);
    }
  }
  return { component, count };
}
function cycleLinks(nodeCount, links) {
  const { component, count } = components(nodeCount, links);
  const first = new Int32Array(count).fill(-1);
  links.forEach((l, k) => {
    const c = component[l.from] ?? -1;
    if (c >= 0 && c === component[l.to] && first[c] === -1) first[c] = k;
  });
  return [...first].filter((k) => k >= 0).sort((a, b) => a - b);
}

// diagram-sankey/src/parser/ids.ts
var escapeName = /* @__PURE__ */ idEscaper();
var nodeAstId = (name) => `node:${escapeName(name)}`;
var LinkIds = class {
  /** Rows so far by source index, then target index. */
  seen = [];
  /**
   * `link:<source>-><target>`, then `@2`, `@3`, … Rows are counted by the nodes' indexes
   * (`from`, `to`), which name the nodes one to one, so no id string is hashed.
   */
  next(source, target, from, to) {
    const row = this.seen[from] ??= /* @__PURE__ */ new Map();
    const n = (row.get(to) ?? 0) + 1;
    row.set(to, n);
    const id = `link:${escapeName(source)}->${escapeName(target)}`;
    return n === 1 ? id : `${id}@${n}`;
  }
};

// diagram-sankey/src/parser/names.ts
function fieldName(raw) {
  const trimmed = raw.trim();
  return trimmed.includes('""') ? trimmed.replaceAll('""', '"') : trimmed;
}

// diagram-sankey/src/parser/values.ts
var UPPER_E = 69;
var isSign = (c) => c === PLUS || c === DASH;
function digitsEnd(s, i) {
  let j = i;
  while (isDigit(s.charCodeAt(j))) j++;
  return j;
}
function numberEnd(s) {
  const from = isSign(s.charCodeAt(0)) ? 1 : 0;
  if (s.startsWith("Infinity", from)) return from + 8;
  let i = digitsEnd(s, from);
  let digits = i - from;
  if (s.charCodeAt(i) === DOT) {
    const j = digitsEnd(s, i + 1);
    digits += j - i - 1;
    if (digits > 0) i = j;
  }
  if (digits === 0) return 0;
  const e = s.charCodeAt(i);
  if (e !== LOWER_E && e !== UPPER_E) return i;
  const at = isSign(s.charCodeAt(i + 1)) ? i + 2 : i + 1;
  const end = digitsEnd(s, at);
  return end > at ? end : i;
}
function readValue(text) {
  const value2 = parseFloat(text);
  const end = numberEnd(text);
  return end === 0 || end === text.length ? { value: value2 } : { value: value2, rest: text.slice(end).trimStart() };
}
var trailingTextMessage = (text, { value: value2, rest = "" }) => `Only the number at the start of the value "${text}" is read (${String(value2)}): the text "${rest}" after it is ignored.`;
var drawable = (value2) => value2 >= 0 && value2 !== Infinity;
function invalidity(value2) {
  if (Number.isNaN(value2)) return "is not a number";
  if (value2 === Infinity) return "is not a finite number";
  if (value2 < 0) return "is negative";
  return void 0;
}

// diagram-sankey/src/parser/parser.ts
var FIELD_START = [SankeyKind.Text, SankeyKind.OpenQuote];
var PROBE_FOLLOWS = kindSet(SankeyKind.Comma, SankeyKind.OpenQuote, SankeyKind.CloseQuote);
var NOT_IN_BODY = kindSet(
  Kind.Newline,
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  SankeyKind.Eof,
  Kind.EOF
);
var HEADER = ["`sankey`"];
var ROW = ["a row such as `Coal,Electricity,12.5`"];
var EXPECTED = {
  source: ROW,
  target: ["a target name"],
  value: ["a value such as `12.5`"]
};
var COMMA2 = ["a comma"];
var LINE_BREAK = ["a line break"];
var QUOTED_TEXT = ["the text of the quoted field"];
var CLOSE_QUOTE = ['the closing `"`'];
var HEADER_HINT = "a sankey diagram starts with `sankey` on a line of its own";
var ROWS_HINT = "rows such as `Coal,Electricity,12.5` follow `sankey`, one per line";
var HEADER_BLANKS_HINT = "remove the blanks after `sankey`";
var THREE_FIELDS_HINT = "a row has three fields: source, target and value";
var ONE_HEADER_HINT = "`sankey` comes only once, on the first line";
var NO_TITLE_HINT = "sankey has no `title`, `accTitle` or `accDescr` statements: set `title` in the front matter";
var BLANK_LINE_HINT = "a line of blanks may not come between rows: remove the blanks, or the line";
var AFTER_QUOTE_HINT = 'only a comma or a line break may follow the closing `"` of a quoted field';
var QUOTE_HINT = 'a `"` may only start a field; inside a quoted field write it as `""`';
var EMPTY_FIELD_HINT = "a field may not be empty";
var EMPTY_QUOTES_HINT = "a quoted field may not be empty";
var ASCII_HINT = "sankey text takes printable ASCII characters only";
var ENTITY_HINT = "sankey text takes printable ASCII characters only, and no `#\u2026;` entities";
var ENTITY2 = /^#\w+;/;
var TITLE_WORD = /^(?:title|acctitle|accdescr)\b/i;
var RE_IN_BACKTICKS = /^`[^`]*`$/;
var KEYWORD = /^sankey(?:-beta)?$/i;
function parseSankey(src, options = {}) {
  return new SankeyParser(src, options).parse();
}
var SankeyParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
    this.pre = pre;
    this.probe = probe;
    this.lexed = lex(src, pre.bodyStart, bodySourceView(src, pre), probe);
    this.c = tokenCursor(this.lexed.tokens, probe);
  }
  pre;
  lexed;
  st = new ParseState();
  c;
  probe;
  /** The body's span, from `sankey` to the end of its last row. */
  body;
  ids = new LinkIds();
  nodes = [];
  byName = /* @__PURE__ */ new Map();
  links = [];
  children = [];
  /** `sankey` was read; a missing one was reported once, so a later one is the header. */
  headerSeen = false;
  parse() {
    this.start();
    this.rows();
    this.endBody();
    this.cycles();
    this.values();
    const { st, pre, src } = this;
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const title = pre.frontMatter?.title;
    const model = {
      nodes: this.nodes,
      links: this.links.map(
        ({ source, target, value: value2, flow, ast, range }) => ({
          source,
          target,
          value: value2,
          flow,
          ast,
          range
        })
      ),
      ...title !== void 0 ? { title } : {},
      warnings: parseWarnings(st)
    };
    return finishDocument(
      st,
      model,
      { start: pre.bodyStart, end: src.length, children: this.children },
      this.c.tokens,
      this.options,
      this.probe
    );
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's lexer matched it (`Lexed.text`). */
  raw(j) {
    return this.lexed.text(j);
  }
  range(j) {
    return tokenRange(this.c.tokens, j);
  }
  /**
   * `[from, to)` of token `j`'s v12 text `text`, when the source there reads as `text`; else
   * the token's range (a comment or directive cut out of it, a CRLF, a collapsed run).
   */
  exact(j, text, from, to) {
    const r = this.range(j);
    if (this.src.slice(r.start, r.end) !== text) return r;
    return { start: r.start + from, end: r.start + to };
  }
  /** Whether the row ends at the cursor: a line break or the end of the text. */
  atRowEnd() {
    const k = this.c.kind;
    return k === Kind.Newline || k === SankeyKind.Eof || k === Kind.EOF;
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** How an error message names the token at the cursor. */
  found() {
    const { c } = this;
    const k = c.kind;
    if (k === Kind.EOF || k === SankeyKind.Eof) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    if (k === Kind.Error) return foundCharacters(this.src.slice(c.start, c.end));
    const raw = this.raw(c.pos);
    if (raw.trim() === "") return raw === "" ? "the end of the text" : "blanks";
    return foundText(k, raw);
  }
  /** The hint for the token at the cursor, else `fallback`. */
  hint(fallback) {
    const { c } = this;
    if (c.kind === Kind.Error) {
      return ENTITY2.test(this.src.slice(c.start, c.end)) ? ENTITY_HINT : ASCII_HINT;
    }
    if (c.kind === SankeyKind.OpenQuote) return QUOTE_HINT;
    return fallback;
  }
  /**
   * Report what was found where `names` were expected, then stop the row. The range and what
   * the message names are the token at the cursor, unless `at` is given with what it is.
   */
  fail(names, hint, at) {
    const { c } = this;
    const here = c.kind === Kind.EOF || c.kind === SankeyKind.Eof ? { start: c.start, end: c.start } : c.range;
    this.st.diagnostics.unexpected(
      "UNEXPECTED",
      at?.range ?? here,
      names,
      at?.found ?? this.found(),
      void 0,
      this.hint(hint)
    );
    throw STOP;
  }
  /** Skip to the next line after an error (R-PARSE-4), and past its line break. */
  recover() {
    const { c } = this;
    c.recovering();
    while (c.kind !== Kind.EOF && c.kind !== Kind.Newline) c.next();
    c.eat(Kind.Newline);
  }
  /** Run one rule; on failure, skip to the next line. */
  guarded(rule) {
    try {
      rule();
    } catch (error) {
      if (error !== STOP) throw error;
      this.recover();
    }
  }
  unclosed(open) {
    const at = this.range(open);
    this.st.diagnostics.error(
      "UNCLOSED_STRING",
      'Unclosed quote: the `"` has no closing `"`. Add `"` after the field\'s text.',
      at
    );
    throw STOP;
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `SANKEY NEWLINE`. Without it the rows are still read, and a later `sankey` is taken as it. */
  start() {
    this.guarded(() => {
      if (!this.c.at(SankeyKind.Sankey)) this.fail(HEADER, HEADER_HINT);
      this.header();
    });
  }
  header() {
    const { c } = this;
    this.headerSeen = true;
    this.body = this.st.beginStatement("sankey", c.start);
    c.next();
    if (c.eat(Kind.Newline)) return;
    const blanks = c.kind === SankeyKind.Text && this.raw(c.pos).trim() === "";
    this.fail(LINE_BREAK, blanks ? HEADER_BLANKS_HINT : ROWS_HINT);
  }
  /** `record { NEWLINE record } [ EOF ]`. */
  rows() {
    const { c } = this;
    while (c.kind !== Kind.EOF) {
      if (c.kind === SankeyKind.Eof && this.children.length > 0) {
        c.next();
        continue;
      }
      if (!this.headerSeen && c.kind === SankeyKind.Sankey) {
        this.guarded(() => this.header());
        continue;
      }
      this.guarded(this.line);
    }
    if (this.probe) this.probeEnd();
  }
  /**
   * After the last token, at the probed end of the text (v12 trimmed the blanks and line
   * breaks there): past a line break a row may start, and after a comma a field.
   */
  probeEnd() {
    const { c } = this;
    let j = c.pos - 1;
    while (j >= 0 && NOT_IN_BODY[c.tokens.kind[j] ?? 0] === 1) j--;
    const after = j >= 0 ? c.tokens.end[j] ?? 0 : 0;
    if (/[\n\r]/.test(this.src.slice(after, c.start))) c.tested(FIELD_START);
    else if (c.tokens.kind[j] === SankeyKind.Comma) c.tested(FIELD_START);
  }
  /** Close the body's span at the end of the last token of a row. */
  endBody() {
    const { body, c } = this;
    if (!body) return;
    const t = c.tokens;
    let j = t.length - 1;
    while (j >= 0 && NOT_IN_BODY[t.kind[j] ?? 0] === 1) j--;
    this.st.endStatement(body, Math.max(body.range.start, t.end[j] ?? 0));
  }
  /** A row and the line break after it (one closure per parse, not per row). */
  line = () => {
    const { c } = this;
    this.row();
    if (c.at(Kind.Newline)) c.next();
    else if (c.kind !== SankeyKind.Eof && c.kind !== Kind.EOF) {
      this.fail(LINE_BREAK, this.afterValueHint());
    }
  };
  /** `field COMMA field COMMA field`. */
  row() {
    const source = this.field("source");
    this.comma(source);
    const target = this.field("target");
    this.comma(target);
    const value2 = this.field("value");
    this.addLink(source, target, value2);
  }
  /** The `,` after a source or target field. */
  comma(after) {
    const { c } = this;
    if (c.eat(SankeyKind.Comma)) return;
    let hint;
    if (after.quoted && c.kind === SankeyKind.Text) hint = AFTER_QUOTE_HINT;
    else if (this.atRowEnd()) {
      if (!after.quoted && after.raw.trim() === "") {
        this.fail(ROW, BLANK_LINE_HINT, { range: after.whole, found: "a line of blanks" });
      }
      if (KEYWORD.test(after.text)) hint = ONE_HEADER_HINT;
      else if (TITLE_WORD.test(after.text)) hint = NO_TITLE_HINT;
      else hint = THREE_FIELDS_HINT;
    }
    this.fail(COMMA2, hint);
  }
  /** The hint after a complete row that does not end there. */
  afterValueHint() {
    const k = this.c.kind;
    if (k === SankeyKind.Comma) return THREE_FIELDS_HINT;
    if (k === SankeyKind.Text) return AFTER_QUOTE_HINT;
    return void 0;
  }
  /**
   * `DQUOTE ESCAPED_TEXT DQUOTE | NON_ESCAPED_TEXT`, read as v12's record action did: trimmed,
   * and for a name `""` as `"`.
   */
  field(role) {
    const { c } = this;
    if (c.at(SankeyKind.Text)) {
      const j2 = c.next();
      const raw = this.raw(j2);
      const from = raw.length - raw.trimStart().length;
      const range = this.exact(j2, raw, from, from + raw.trim().length);
      return this.read(role, j2, false, range, this.range(j2));
    }
    if (!c.at(SankeyKind.OpenQuote)) {
      let hint;
      if (c.kind === SankeyKind.Comma) hint = EMPTY_FIELD_HINT;
      else if (role !== "source" && this.atRowEnd()) hint = THREE_FIELDS_HINT;
      this.fail(EXPECTED[role], hint);
    }
    const open = c.next();
    if (c.at(SankeyKind.CloseQuote)) this.fail(QUOTED_TEXT, EMPTY_QUOTES_HINT);
    if (!c.at(SankeyKind.EscapedText)) this.fail(QUOTED_TEXT);
    const j = c.next();
    if (c.at(SankeyKind.CloseQuote)) {
      const whole = { start: this.range(open).start, end: this.range(c.next()).end };
      return this.read(role, j, true, whole, whole);
    }
    if (c.kind === SankeyKind.EscapedText || c.kind === Kind.EOF) this.unclosed(open);
    this.fail(CLOSE_QUOTE);
  }
  /** Field `j` as read: its text trimmed, and for a name `""` as `"`. */
  read(role, j, quoted, range, whole) {
    const raw = this.raw(j);
    const text = role === "value" ? raw.trim() : fieldName(raw);
    return { raw, text, quoted, range, whole };
  }
  // ---- model --------------------------------------------------------------------------
  /**
   * v12's `findOrCreateNode`: the node's index, added at its first occurrence. Each occurrence
   * is a `node` symbol (D398), the first its definition.
   */
  node(field2, into) {
    const name = field2.text;
    const known = this.byName.get(name);
    this.st.symbol(name, "node", field2.range, known === void 0 ? "def" : "ref");
    if (known !== void 0) return known;
    const ast = nodeAstId(name);
    this.byName.set(name, this.nodes.length);
    this.nodes.push({
      id: name,
      ast,
      range: field2.range,
      ...field2.quoted && RE_IN_BACKTICKS.test(name) ? { markdown: true } : {}
    });
    checkLimit(
      this.st.diagnostics,
      "maxNodes",
      this.nodes.length,
      this.options.maxNodes ?? Infinity,
      "nodes",
      field2.range
    );
    into.push({ id: ast, type: "Node", range: field2.range, name });
    return this.nodes.length - 1;
  }
  /** v12's record action: both nodes, then the link with `parseFloat` of the value. */
  addLink(source, target, value2) {
    const firsts = [];
    const from = this.node(source, firsts);
    const to = this.node(target, firsts);
    const read = readValue(value2.text);
    const number = read.value;
    const range = { start: source.range.start, end: value2.range.end };
    const ast = this.ids.next(source.text, target.text, from, to);
    this.links.push({
      source: source.text,
      target: target.text,
      value: number,
      flow: drawable(number) ? number : 0,
      ast,
      range,
      from,
      to,
      valueField: value2
    });
    checkLimit(
      this.st.diagnostics,
      "maxEdges",
      this.links.length,
      this.options.maxEdges ?? Infinity,
      "links",
      range
    );
    const link = {
      id: ast,
      type: "Link",
      range,
      source: field(source),
      target: field(target),
      value: field(value2)
    };
    if (firsts.length > 0) link.children = firsts;
    this.children.push(link);
    this.trailingText(value2, read);
  }
  /** `1;`, `1 2`: v12's `parseFloat` read the number and dropped the rest (D394). */
  trailingText(value2, read) {
    if (read.rest === void 0) return;
    this.st.diagnostics.warning(
      SANKEY_VALUE_TRAILING_TEXT,
      trailingTextMessage(value2.text, read),
      this.restRange(value2, read.rest)
    );
  }
  /** The source range of a value's last `rest.length` characters, else the whole field. */
  restRange(value2, rest) {
    const r = value2.range;
    const inSource = this.src.slice(r.start, r.end);
    const at = value2.quoted ? inSource.indexOf(value2.text) : 0;
    if (at < 0 || inSource.slice(at, at + value2.text.length) !== value2.text) return r;
    const end = r.start + at + value2.text.length;
    return { start: end - rest.length, end };
  }
  /** D393: one error per group of nodes on a cycle, at its first link in row order. */
  cycles() {
    for (const k of cycleLinks(this.nodes.length, this.links)) {
      const link = this.links[k];
      if (!link) continue;
      this.st.diagnostics.error(
        SANKEY_CYCLE,
        `Sankey diagrams cannot have circular links, and "${link.source}" is part of one.`,
        link.range
      );
    }
  }
  /**
   * D394: one warning for every value that is NaN, negative or infinite, at the first, listing
   * each row in `related` and, for the render warning, its link's AST id in `astIds`.
   */
  values() {
    const bad = this.links.filter((l) => !drawable(l.value));
    const first = bad[0];
    if (!first) return;
    const message = bad.length === 1 ? `${upper(describe(first))} ${invalidity(first.value) ?? ""}, so the link counts as 0.` : `${bad.length} links have a value that is not a finite number of 0 or more (the first is ${describe(first)}), so each counts as 0.`;
    const warning = {
      severity: "warning",
      code: SANKEY_INVALID_VALUE,
      message,
      range: first.valueField.range,
      related: bad.map((l) => ({
        message: `${upper(describe(l))} ${invalidity(l.value) ?? ""}: it counts as 0.`,
        range: l.valueField.range
      })),
      // Core's render `Warning` keeps `astIds`, not `related` (D394's "listing every such row").
      astIds: bad.map((l) => l.ast)
    };
    this.st.diagnostics.list.push(warning);
  }
};
var field = ({ text, quoted, range }) => ({ text, quoted, range });
var upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var describe = (l) => `the value "${l.valueField.text}" of the link from "${l.source}" to "${l.target}"`;
function foundCharacters(run) {
  const entity = ENTITY2.exec(run);
  if (entity) return `\`${entity[0]}\``;
  const ch = String.fromCodePoint(run.codePointAt(0) ?? 0);
  if (ch === "	") return "a tab";
  if (/\s/.test(ch)) return "a blank other than a space";
  if (/\p{Cc}|\p{Cf}/u.test(ch)) return "a control character";
  return `\`${ch}\``;
}

// diagram-sankey/src/render/paint.ts
function paints(theme, labelStyle) {
  return {
    text: theme.color("textColor"),
    ...labelStyle === "outlined" ? { halo: theme.color("mainBkg") } : {}
  };
}

// diagram-sankey/src/render/render.ts
var BLEND = styleText({ "mix-blend-mode": "multiply" });
function renderSankey(model, layout, ctx, w) {
  const scene = { w, layout, paint: paints(ctx.theme, layout.labelStyle) };
  openRoot(model, scene, ctx);
  drawNodes(scene);
  drawLabels(scene);
  drawLinks(scene);
  w.close();
}
function openRoot(model, { w, layout }, ctx) {
  const { theme } = ctx;
  const font = theme.font();
  openSvgRoot(w, ctx, {
    name: "sankey",
    viewBox: layout.bounds,
    maxWidth: layout.useMaxWidth,
    title: model.title,
    attrs: { "font-family": font }
  });
}
function drawNodes({ w, layout }) {
  w.open("g", { class: "nodes" });
  for (const n of layout.nodes) {
    w.open("g", {
      class: "node",
      "data-id": n.ast,
      "data-ast": n.ast,
      transform: translate(n.x0, n.y0)
    });
    w.leaf("rect", { width: n.x1 - n.x0, height: n.y1 - n.y0, fill: n.fill });
    w.close();
  }
  w.close();
}
function drawLabels({ w, layout, paint }) {
  const metrics = SANKEY_METRICS;
  w.open("g", { class: "node-labels", "font-size": layout.font.size, fill: paint.text });
  if (paint.halo) {
    const halo = {
      class: "sankey-label-bg",
      stroke: paint.halo,
      "stroke-width": metrics.outlineWidth,
      "stroke-linejoin": metrics.outlineJoin
    };
    for (const n of layout.nodes) drawLabel(w, n.ast, n.label, halo);
    for (const n of layout.nodes) drawLabel(w, n.ast, n.label, { class: "sankey-label-fg" });
  } else for (const n of layout.nodes) drawLabel(w, n.ast, n.label, {});
  w.close();
}
function drawLabel(w, ast, label, attrs) {
  if (label.line === void 0) {
    const { box, text } = label;
    w.label({ ...text, left: true }, box.x + box.width / 2, box.y + text.height / 2, {
      ...attrs,
      "data-id": ast
    });
    return;
  }
  w.open("text", {
    ...attrs,
    "data-id": ast,
    x: label.x,
    y: label.y,
    dy: label.dy,
    "text-anchor": label.anchor
  });
  w.text(label.line);
  w.close();
}
function drawLinks(scene) {
  const { w, layout } = scene;
  w.open("g", { class: "links", fill: "none", "stroke-opacity": SANKEY_METRICS.linkOpacity });
  for (const link of layout.links) {
    w.open("g", { class: "link", "data-id": link.ast, "data-ast": link.ast, style: BLEND });
    const { from, c1, c2, to } = link.path;
    w.leaf("path", {
      d: w.path().moveTo(from.x, from.y).curveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y).done(),
      stroke: linkStroke(scene, link),
      "stroke-width": link.strokeWidth
    });
    w.close();
  }
  w.close();
}
function linkStroke({ w, layout }, link) {
  const from = link.sourceFill;
  const to = link.targetFill;
  switch (layout.linkColor) {
    case "source":
      return from;
    case "target":
      return to;
    case "gradient":
      return w.linearGradient({ x1: link.path.from.x, x2: link.path.to.x, from, to });
    default:
      return layout.linkColor;
  }
}

// diagram-sankey/src/plugin.ts
var DETECT = /^\s*sankey/;
var sankey = {
  id: "sankey",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: sankeyConfigDefaults,
  detector: (text) => DETECT.test(text),
  parse: (text, ctx) => {
    const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
    return parseSankey(text, { preprocessed: ctx.preprocessed, maxNodes, maxEdges });
  },
  layout: (model, ctx) => layoutSankey(model, ctx),
  render: (model, layout, ctx, w) => renderSankey(model, layout, ctx, w)
};
export {
  sankey as default,
  sankey
};
