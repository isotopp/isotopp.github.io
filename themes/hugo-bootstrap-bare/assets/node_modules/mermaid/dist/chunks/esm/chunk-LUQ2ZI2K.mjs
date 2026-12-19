import {
  grownBox
} from "./chunk-5OAFBSC5.mjs";
import {
  ELLIPSE_STOP,
  FLOW_STATE,
  FlowBuilderBase,
  FlowLexer,
  FlowParser,
  countChar,
  flowBuilderLimits,
  flowChars,
  flowKeywords,
  flowLabelType,
  flowTables,
  isNl,
  isValidShape,
  shapeDataLabel,
  unquoteLabel
} from "./chunk-OHM2SQQE.mjs";
import {
  collapsedGroup,
  diamond,
  framedRect,
  hexagon,
  leanRight,
  linedDocument,
  rounded
} from "./chunk-CH77GAVX.mjs";
import {
  WAVE,
  flat,
  themePads
} from "./chunk-5AISEJT7.mjs";
import {
  curveResolver,
  curveRouting
} from "./chunk-AFUJHNO5.mjs";
import {
  groupTitlePositions,
  titleGroup
} from "./chunk-UQF5VCPY.mjs";
import {
  graphSpacing,
  groupPadding,
  labelledEdge,
  sideways
} from "./chunk-NFL4NRHO.mjs";
import {
  configLengths
} from "./chunk-KES5AG7G.mjs";
import {
  layoutNode,
  readPin,
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  copyPlacement
} from "./chunk-BFAHZFWG.mjs";
import {
  textStyle
} from "./chunk-ZC4EEVUX.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  SourceOffsets,
  cut,
  eofNote,
  hasClass,
  inKindSet,
  layoutLabel,
  localOffset,
  markDroppedSemicolons,
  readLabel,
  sourceView,
  styleCache
} from "./chunk-VWTZUDWZ.mjs";
import {
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  GT,
  LBRACE,
  LF,
  LIMIT_CODES,
  LOWER_X,
  PERCENT,
  RPAREN,
  SEMI,
  SLASH,
  fromPx,
  isBlank,
  isSpace,
  isYamlMap,
  layered,
  parseYaml,
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-agentflow/src/layout/ends.ts
function firstHit(o, d, poly) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const den = d.x * ey - d.y * ex;
    if (den === 0) continue;
    const ax = a.x - o.x;
    const ay = a.y - o.y;
    const k = (ax * ey - ay * ex) / den;
    const s = (ax * d.y - ay * d.x) / den;
    if (k >= 0 && s >= 0 && s <= 1 && k < best) best = k;
  }
  return best === Infinity ? void 0 : { x: o.x + best * d.x, y: o.y + best * d.y };
}
function nearestOnSegment(p, a, b) {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const len = ex * ex + ey * ey;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len));
  return { x: a.x + t * ex, y: a.y + t * ey };
}
function nearestOnOutline(p, poly) {
  let best = p;
  let dist = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const q = nearestOnSegment(p, poly[i], poly[(i + 1) % poly.length]);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < dist) {
      dist = d;
      best = q;
    }
  }
  return best;
}
var frameOutline = (w, h) => [
  { x: -w / 2, y: -h / 2 },
  { x: w / 2, y: -h / 2 },
  { x: w / 2, y: h / 2 },
  { x: -w / 2, y: h / 2 }
];
function endOnOutline(p, next, { box, outline }, onSide) {
  const local = { x: p.x - box.x, y: p.y - box.y };
  const hw = box.width / 2;
  const hh = box.height / 2;
  let at;
  if (Math.abs(Math.abs(local.y) - hh) < onSide && Math.abs(local.x) <= hw + onSide) {
    const dy = local.y < 0 ? 1 : -1;
    at = firstHit({ x: local.x, y: -dy * (hh + onSide) }, { x: 0, y: dy }, outline);
  } else if (Math.abs(Math.abs(local.x) - hw) < onSide && Math.abs(local.y) <= hh + onSide) {
    const dx = local.x < 0 ? 1 : -1;
    at = firstHit({ x: -dx * (hw + onSide), y: local.y }, { x: dx, y: 0 }, outline);
  } else if (Math.abs(local.x) < hw && Math.abs(local.y) < hh) {
    const d = next ? { x: next.x - p.x, y: next.y - p.y } : { x: 0, y: 0 };
    const len = Math.hypot(d.x, d.y);
    if (len > 0) at = firstHit(local, { x: d.x / len, y: d.y / len }, outline);
  } else {
    return p;
  }
  at ??= nearestOnOutline(local, outline);
  return { ...p, x: at.x + box.x, y: at.y + box.y };
}
function within(inner, outer) {
  return Math.abs(inner.x - outer.x) + inner.width / 2 <= outer.width / 2 && Math.abs(inner.y - outer.y) + inner.height / 2 <= outer.height / 2;
}
function memberToFrame(member, frame, onSide) {
  const m = member.box;
  const gaps = [
    [m.y - m.height / 2 - (frame.y - frame.height / 2), { x: 0, y: -1 }],
    [frame.x + frame.width / 2 - (m.x + m.width / 2), { x: 1, y: 0 }],
    [frame.y + frame.height / 2 - (m.y + m.height / 2), { x: 0, y: 1 }],
    [m.x - m.width / 2 - (frame.x - frame.width / 2), { x: -1, y: 0 }]
  ];
  let [gap, d] = gaps[0];
  for (const [g, dir] of gaps) if (g < gap) [gap, d] = [g, dir];
  const axis = d.x === 0 ? "v" : "h";
  const side = { x: m.x + d.x * m.width / 2, y: m.y + d.y * m.height / 2, axis };
  const start = endOnOutline(side, void 0, member, onSide);
  const end = {
    x: d.x === 0 ? start.x : frame.x + d.x * frame.width / 2,
    y: d.y === 0 ? start.y : frame.y + d.y * frame.height / 2,
    axis
  };
  return [{ ...start, axis }, end];
}

// diagram-agentflow/src/parser/detect.ts
var AGENTFLOW_DETECT = /^\s*agentflow(?:-beta)?(?=\s|;|$)/;
var detectAgentflow = (text) => AGENTFLOW_DETECT.test(text);

// diagram-agentflow/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  AccTitle: F,
  AccTitleValue: F + 1,
  AccDescr: F + 2,
  AccDescrValue: F + 3,
  AccDescrMultilineValue: F + 4,
  ShapeData: F + 5,
  CallbackName: F + 6,
  CallbackArgs: F + 7,
  MdStr: F + 8,
  Str: F + 9,
  Style: F + 10,
  Default: F + 11,
  LinkStyle: F + 12,
  Interpolate: F + 13,
  ClassDef: F + 14,
  Class: F + 15,
  Href: F + 16,
  Click: F + 17,
  /** The `agentflow` header keyword, or its alias `agentflow-beta` (jison `GRAPH`). */
  Graph: F + 18,
  Flow: F + 19,
  Connector: F + 20,
  Global: F + 21,
  End: F + 22,
  LinkTarget: F + 23,
  NoDir: F + 24,
  Dir: F + 25,
  DirectionTB: F + 26,
  DirectionBT: F + 27,
  DirectionRL: F + 28,
  DirectionLR: F + 29,
  DirectionTD: F + 30,
  LinkId: F + 31,
  Num: F + 32,
  Brkt: F + 33,
  StyleSeparator: F + 34,
  Colon: F + 35,
  Amp: F + 36,
  Semi: F + 37,
  Comma: F + 38,
  Mult: F + 39,
  Link: F + 40,
  StartLink: F + 41,
  EdgeText: F + 42,
  EllipseEnd: F + 43,
  Text: F + 44,
  EllipseStart: F + 45,
  StadiumEnd: F + 46,
  StadiumStart: F + 47,
  SubroutineEnd: F + 48,
  SubroutineStart: F + 49,
  VertexWithPropsStart: F + 50,
  TagEnd: F + 51,
  CylinderEnd: F + 52,
  CylinderStart: F + 53,
  DoubleCircleEnd: F + 54,
  DoubleCircleStart: F + 55,
  TrapEnd: F + 56,
  InvTrapEnd: F + 57,
  TrapStart: F + 58,
  InvTrapStart: F + 59,
  TagStart: F + 60,
  Up: F + 61,
  Sep: F + 62,
  Down: F + 63,
  /**
   * A `%%` comment outside labels (jison `COMMENT`, `[ \t]*"%%"(?!\{)[^\n]*`), blanks before
   * it included. v12 kept comments in the text it lexed and its grammar reads them, so this
   * is a significant token, not `Kind.Comment` trivia. A `%%` comment inside a label, which
   * jison skips, is `Kind.Comment`.
   */
  Comment: F + 64,
  NodeString: F + 65,
  Minus: F + 66,
  UnicodeText: F + 67,
  Pipe: F + 68,
  PE: F + 69,
  PS: F + 70,
  SQE: F + 71,
  SQS: F + 72,
  DiamondStop: F + 73,
  DiamondStart: F + 74,
  /** One blank (jison `SPACE` is `\s`, one character a token); line breaks use `Kind.Newline`. */
  Space: F + 75,
  /** jison's `EOF` token: the end of the text, reached in the initial state. A separator. */
  Eof: F + 76,
  /** The `}` closing shape data (jison drops it). */
  ShapeDataEnd: F + 77,
  /**
   * The `click` keyword of a click statement (jison returns no token for it: its `CLICK` is
   * the node id after it). The parser skips it as trivia.
   */
  ClickKeyword: F + 78
};

// diagram-agentflow/src/parser/tables.ts
var LAYOUT_DIRS = {
  TB: "TB",
  TD: "TB",
  BT: "BT",
  LR: "LR",
  RL: "RL"
};
var layoutDir = (dir) => dir !== void 0 && Object.hasOwn(LAYOUT_DIRS, dir) ? LAYOUT_DIRS[dir] : void 0;
var TABLES = /* @__PURE__ */ flowTables(T, {
  keywords: [T.Flow, T.Global, T.Connector],
  separators: [T.Comment],
  names: {
    separator: "a line break, `;` or a comment",
    header: "`agentflow` (or its alias `agentflow-beta`)",
    statement: "a statement such as `flow`, `connector`, `style` or `classDef`",
    data: "metadata"
  },
  hints: {
    [T.Connector]: "write it as `connector <id>`, `connector <id>[title]` or `connector <id>@{ \u2026 }`, on its own line"
  },
  linkHint: "agentflow links are written `-->`, `--x` or `-.-`"
});
var READ_PAST = TABLES.READ_PAST;
var { LINE_END } = TABLES;
var AFTER_FLOW_ID = [T.SQS, T.ShapeData, ...LINE_END];
var AFTER_TITLE = [T.ShapeData, ...LINE_END];
var CONNECTOR_SPACE = [T.Space];

// diagram-agentflow/src/parser/lexer.ts
var KEYWORDS = /* @__PURE__ */ flowKeywords([
  ["agentflow-beta", T.Graph, "graph"],
  ["connector", T.Connector],
  ["global", T.Global, "blanks"],
  ["end", T.End, "blanks"],
  ["style", T.Style],
  ["default", T.Default],
  ["linkStyle", T.LinkStyle],
  ["interpolate", T.Interpolate],
  ["flow", T.Flow]
]);
var DIALECT = {
  kinds: T,
  // v12's agentflow.jison kept 12.2.0's LINK_ID: brackets do not end a link id (D621).
  chars: /* @__PURE__ */ flowChars(true, false, KEYWORDS),
  keywords: KEYWORDS,
  charsPerToken: 3,
  trim: false
};
function lex(src, from, view, graphKeyword = true, probe) {
  return new AgentflowLexer(src, from, view, graphKeyword, DIALECT).run(probe);
}
var AgentflowLexer = class extends FlowLexer {
  // Memos that keep the scans below linear.
  tabFrom = -1;
  tabTo = -1;
  /** The last {@link links} result, kept for the character after the blanks it started at. */
  linkMemo = { from: -1, link: -1, startLink: -1, dotted: -1 };
  /** The dash run `[dashFrom, dashTo)` last scanned. */
  dashFrom = -1;
  dashTo = -1;
  /** As core's, for a dropped `;` only. */
  dropAt(b) {
    const e = super.dropAt(b);
    return e !== b && this.src.charCodeAt(b) === SEMI ? e : b;
  }
  /** The end of the line at `q`: its line break, or the end. */
  lineBreak(q) {
    let j = q;
    while (j < this.n && !isNl(this.text.charCodeAt(j))) j++;
    return j;
  }
  /** First character after any run of `[ \t]` starting at q. */
  skipTabs(q) {
    if (q >= this.tabFrom && q <= this.tabTo) return this.tabTo;
    let j = q;
    while (j < this.n && isBlank(this.text.charCodeAt(j))) j++;
    this.tabFrom = q;
    this.tabTo = j;
    return j;
  }
  /** `%%` not followed by `{` at q: the start of a comment. */
  isComment(q) {
    return this.text.charCodeAt(q) === PERCENT && this.text.charCodeAt(q + 1) === PERCENT && this.text.charCodeAt(q + 2) !== LBRACE;
  }
  /**
   * The ends of the links after the blanks at `q` (each -1 when it does not match):
   * `\s*--+[x>]\s*`, `\s*--\s*` and `\s*-.+-\s*`. Why a memo: the INITIAL rules and the edge
   * text run try them from every blank of a run and every dash of a dash run, and they differ
   * only after the blanks, so the result is kept for the character after them (and the end
   * of a dash run too). Each scan then runs once per run (linear, R-PARSE-7). The returned
   * object is the memo itself: read it before the next call.
   */
  links(q) {
    const m = this.linkMemo;
    const j = this.skipWs(q);
    if (j === m.from) return m;
    m.from = j;
    m.link = m.startLink = m.dotted = -1;
    const t = this.text;
    if (t.charCodeAt(j) !== DASH) return m;
    const d = t.charCodeAt(j + 1);
    if (d === DASH) {
      const e = this.dashRunEnd(j);
      const c = t.charCodeAt(e);
      m.startLink = this.skipWs(j + 2);
      if (c === LOWER_X || c === GT) m.link = this.skipWs(e + 1);
    } else if (d === DOT) {
      let e = j + 2;
      while (t.charCodeAt(e) === DOT) e++;
      if (t.charCodeAt(e) === DASH) m.dotted = this.skipWs(e + 1);
    }
    return m;
  }
  /** The end of the dash run at `j`; each run is scanned once. */
  dashRunEnd(j) {
    if (j < this.dashFrom || j >= this.dashTo) {
      let e = j;
      while (this.text.charCodeAt(e) === DASH) e++;
      this.dashFrom = j;
      this.dashTo = e;
    }
    return this.dashTo;
  }
  /** The INITIAL links at p: `--+[x>]`, then `--` (opening edge text), then `-.+-`. */
  link() {
    const p = this.p;
    const { link, startLink, dotted } = this.links(p);
    if (link >= 0) return this.token(T.Link, link - p);
    if (startLink >= 0) {
      this.pushState(FLOW_STATE.edgeText);
      return this.token(T.StartLink, startLink - p);
    }
    return dotted >= 0 && this.token(T.Link, dotted - p);
  }
  /** `[ \t]*"%%"(?!\{)[^\n]*` at p: a comment, to its line break. */
  comment() {
    const j = this.skipTabs(this.p);
    if (!this.isComment(j)) return false;
    this.emit(T.Comment, this.p, this.lineBreak(j));
    return true;
  }
  /** A label's `"%%"(?!\{)[^\n]*`, which jison skips: trivia. */
  labelComment() {
    if (!this.isComment(this.p)) return false;
    this.emit(Kind.Comment, this.p, this.lineBreak(this.p));
    return true;
  }
  /**
   * The header `agentflow`, when a blank, `;` or the end follows it (`agentflow-beta` is a
   * keyword of the table, tried by the family's rules). Only the first is the header: once it
   * has opened the direction state, `agentflow` is node text.
   */
  bareHeader() {
    const e = this.p + 9;
    if (!this.text.startsWith("agentflow", this.p)) return false;
    const c = this.text.charCodeAt(e);
    return (e >= this.n || isSpace(c) || c === SEMI) && this.graph(9);
  }
  /** A comment before the header keyword, whatever it holds (D691); then the family's rules. */
  initial(c) {
    if (this.firstGraph && (c === PERCENT || isBlank(c)) && this.comment()) return true;
    if (this.firstGraph && this.bareHeader()) return true;
    return super.initial(c);
  }
  /** A `%%` comment where an id may start. */
  word(c) {
    return c === PERCENT && this.comment() || super.word(c);
  }
  /** Blanks: a link that opens with them, a comment, line breaks, or one blank. */
  blankRule(c) {
    if (!isSpace(c)) return false;
    if (this.link()) return true;
    if (isBlank(c) && this.comment()) return true;
    const e = this.newlineEnd(this.p);
    if (e >= 0) {
      this.emit(Kind.Newline, this.p, e);
      return true;
    }
    return this.token(T.Space, 1);
  }
  /**
   * A `%%` comment inside a label: in a text or trapezoid label where `%%` stands (v13 reads
   * `%(?!%)` as jison's rule intends, D463), in an ellipse label where a comment starts.
   */
  labelToken(c) {
    switch (this.state) {
      case FLOW_STATE.text:
      case FLOW_STATE.trapText:
        if (c !== PERCENT || this.text.charCodeAt(this.p + 1) !== PERCENT) return void 0;
        return this.labelComment();
      case FLOW_STATE.ellipseText:
        return this.labelComment() ? true : void 0;
      default:
        return void 0;
    }
  }
  ellipseRun(q) {
    const { text, n, chars } = this;
    while (q < n) {
      const ch = text.charCodeAt(q);
      if (hasClass(chars, ch, ELLIPSE_STOP) || ch === DQUOTE && this.isQuote(q)) break;
      if ((ch === DASH || ch === SLASH) && text.charCodeAt(q + 1) === RPAREN) break;
      if (this.isComment(q)) break;
      q++;
    }
    return q;
  }
  /** Edge text after `--`, closed by `--+[x>]`. */
  edgeText(c) {
    const p = this.p;
    if (c === DQUOTE && this.isQuote(p)) {
      this.quote();
      return true;
    }
    const { link } = this.links(p);
    if (link >= 0) {
      this.popState();
      return this.token(T.Link, link - p);
    }
    if (c === DASH && this.text.charCodeAt(p + 1) === DASH) return false;
    let q = p + 1;
    while (q < this.n) {
      const ch = this.text.charCodeAt(q);
      if (ch === DQUOTE && this.isQuote(q)) break;
      if (ch === DASH) {
        if (this.text.charCodeAt(q + 1) === DASH) break;
      } else if (isSpace(ch)) {
        if (this.links(q).link >= 0) break;
        q = this.blankRunEnd(q);
      }
      q++;
    }
    this.emit(T.EdgeText, p, q);
    return true;
  }
};

// diagram-agentflow/src/parser/containment.ts
var FlowOpenings = class {
  first = /* @__PURE__ */ new Map();
  latest = /* @__PURE__ */ new Map();
  /** For each id a flow lists: that flow's opening, and the id's own opening inside it. */
  listed = /* @__PURE__ */ new Map();
  /** At its `end`: the opening `opening` of flow `id` lists `members` (first listed there). */
  closed(id, opening, members) {
    for (const n of members) {
      const inner = this.latest.get(n);
      const nested = inner && inner.at.start > opening.at.start ? { nested: inner } : {};
      this.listed.set(n, { container: opening.ast, ...nested });
    }
    this.latest.set(id, opening);
    if (!this.first.has(id)) this.first.set(id, opening);
  }
  /** Where the refused nesting of `id` in `container` is reported, and what it names. */
  cycle(container, id) {
    const m = this.listed.get(id);
    const inner = m?.nested ?? this.first.get(id);
    const outer = m?.container ?? this.first.get(container)?.ast;
    return {
      range: inner?.at ?? { start: 0, end: 0 },
      astIds: [inner?.ast, outer].filter((a) => a !== void 0)
    };
  }
};
function rootOf(links, id) {
  let r = id;
  while (links.has(r)) r = links.get(r);
  for (let x = id; x !== r; ) {
    const next = links.get(x);
    links.set(x, r);
    x = next;
  }
  return r;
}
function collapsedInto(flows, flowById) {
  const hidden = /* @__PURE__ */ new Map();
  const roots = /* @__PURE__ */ new Set();
  const redirect = /* @__PURE__ */ new Map();
  for (const flow of flows) {
    if (!flow.collapsed || hidden.has(flow.id)) continue;
    const root = flow.id;
    roots.add(root);
    const seen = /* @__PURE__ */ new Set();
    const stack = [root];
    while (stack.length > 0) {
      const at = stack.pop();
      if (seen.has(at)) continue;
      seen.add(at);
      if (at !== root && roots.has(at)) {
        redirect.set(at, root);
        continue;
      }
      const f = flowById.get(at);
      if (!f) continue;
      for (let k = f.nodes.length - 1; k >= 0; k--) {
        const child = f.nodes[k];
        if (child === root || seen.has(child)) continue;
        hidden.set(child, root);
        stack.push(child);
      }
    }
  }
  return (id) => {
    const h = hidden.get(id);
    return h === void 0 ? void 0 : rootOf(redirect, h);
  };
}
function containment(flows, into, onCycle) {
  const parent = /* @__PURE__ */ new Map();
  const up = /* @__PURE__ */ new Map();
  for (let i = flows.length - 1; i >= 0; i--) {
    const flow = flows[i];
    if (into(flow.id) !== void 0) continue;
    for (const id of flow.nodes) {
      const top = rootOf(up, flow.id);
      if (top === id) {
        onCycle(flow.id, id);
        continue;
      }
      parent.set(id, flow.id);
      up.set(id, top);
    }
  }
  return parent;
}

// diagram-agentflow/src/parser/shapes.ts
var SHAPE_ALIASES = /* @__PURE__ */ new Map([
  ["task", "roundedRect"],
  ["tool", "subroutine"],
  ["input", "lean-right"],
  ["lean_right", "lean-right"],
  ["decision", "diamond"],
  ["refdoc", "lin-doc"],
  ["action", "hexagon"],
  ["round", "rect"]
]);
var REMOVED_SHAPES = /* @__PURE__ */ new Set(
  "doc stadium terminal circle trapezoid inv_trapezoid inv-trapezoid doublecircle double-circle typeDeclaration procs lean_left lean-left in-out cylinder ellipse odd tag-rect tagged-rectangle delay half-rounded-rectangle lin-rect lined-rectangle win-pane window-pane curv-trap curved-trapezoid".split(" ")
);
var ALLOWED = /* @__PURE__ */ new Map([
  ["roundedRect", "rounded"],
  ["subroutine", "fr-rect"],
  ["subprocess", "fr-rect"],
  ["subproc", "fr-rect"],
  ["framed-rectangle", "fr-rect"],
  ["lean-right", "lean-r"],
  ["diamond", "diam"],
  ["lin-doc", "lin-doc"],
  ["lined-document", "lin-doc"],
  ["hexagon", "hex"],
  ["hex", "hex"]
]);
var KIND = {
  rounded: "task",
  "fr-rect": "tool",
  "lean-r": "input",
  diam: "decision",
  "lin-doc": "refdoc",
  hex: "action"
};
function resolveShape(shape) {
  return shape === void 0 ? void 0 : SHAPE_ALIASES.get(shape) ?? shape;
}
function vertexKind(type) {
  const resolved = resolveShape(type);
  return KIND[(resolved !== void 0 ? ALLOWED.get(resolved) : void 0) ?? "rounded"];
}
function drawnShape(type) {
  const resolved = resolveShape(type);
  const name = resolved === void 0 || resolved === "square" ? "squareRect" : resolved;
  if (name === "squareRect" || name === "rect") return { shape: "rounded", name };
  if (REMOVED_SHAPES.has(name)) return { shape: "rounded", name, problem: "removed" };
  const allowed = ALLOWED.get(name);
  return allowed === void 0 ? { shape: "rounded", name, problem: "unsupported" } : { shape: allowed, name };
}
var RESERVED_ID = "connectors";

// diagram-agentflow/src/parser/model.ts
function v12Text(value) {
  if (Array.isArray(value)) return value.map((v) => v === null ? "" : v12Text(v)).join(",");
  if (typeof value === "object" && value !== null) return "[object Object]";
  return typeof value === "string" ? value : JSON.stringify(value);
}
function semanticOf(type, stroke) {
  if (type === "arrow_point" && stroke === "normal") return "sequence";
  if (type === "arrow_cross" && stroke === "normal") return "failure";
  if (type === "arrow_open" && stroke === "dotted") return "reference";
  return void 0;
}
function destructLink(end, start) {
  const str = end.trim();
  let line = str.slice(0, -1);
  let type = "arrow_open";
  const last = str.slice(-1);
  if (last === "x") type = "arrow_cross";
  else if (last === ">") type = "arrow_point";
  else line = str;
  let stroke = "normal";
  let length = line.length - 1;
  const dots = countChar(".", line);
  if (dots > 0) {
    stroke = "dotted";
    length = dots;
  }
  if (start !== void 0 && start.trim().includes(".") !== (stroke === "dotted")) {
    return { type: "INVALID", stroke: "INVALID" };
  }
  const info = { type, stroke, length };
  const semantic = semanticOf(type, stroke);
  if (semantic !== void 0) info.semantic = semantic;
  return info;
}
var NO_RANGE = { start: 0, end: 0 };
var AgentflowBuilder = class extends FlowBuilderBase {
  flows = [];
  flowById = /* @__PURE__ */ new Map();
  /** Where each flow is opened and lists its members, for `CONTAINMENT_VIOLATION`. */
  openings = new FlowOpenings();
  connectorIds = [];
  globalNodes = /* @__PURE__ */ new Set();
  /** Ids some flow lists (v12's `makeUniq` scan, as a set). */
  members = /* @__PURE__ */ new Set();
  marks = /* @__PURE__ */ new Map();
  /** First mention of each vertex. */
  firstAt = /* @__PURE__ */ new Map();
  subCount = 0;
  reservedAt = [];
  replaced = [];
  findings = [];
  /** An edge has the meaning its link has (`destructLink`). */
  edgeOf(record, info) {
    const edge = record;
    if (info.semantic !== void 0) edge.semantic = info.semantic;
    return edge;
  }
  container(id) {
    return this.flowById.get(id);
  }
  /** v12 threw a TypeError for an index with no edge; v13 reports its bounds message (D461). */
  noEdgeAt(pos) {
    return `The index ${pos} for linkStyle is out of bounds. Valid indices for linkStyle are between 0 and ${this.edges.length - 1}. (Help: Ensure that the index is within the range of existing edges.)`;
  }
  /** Whether `id` is a connector. */
  isConnector(id) {
    return this.vertices.get(id)?.connector === true;
  }
  marksOf(id) {
    let m = this.marks.get(id);
    if (!m) this.marks.set(id, m = { data: [] });
    return m;
  }
  /** v12 `addVertex`: route `parts` to a flow, connector or edge, else to the vertex `id`. */
  addVertex(id, ast, at, parts = {}) {
    if (!id || id.trim().length === 0) return;
    const { label, type, styles, props, data } = parts;
    const mention = parts.mention ?? ast;
    let doc;
    let authored;
    if (data !== void 0 && data !== null) {
      doc = { ...data };
      authored = doc.shape;
      if (typeof authored === "string") {
        const resolved = resolveShape(authored);
        if (resolved !== void 0) doc.shape = resolved;
      }
    }
    if (this.routed(id, doc, { at, ast: mention })) return;
    let vertex = this.vertices.get(id);
    if (vertex === void 0) {
      if (this.atNodeLimit(at)) return;
      const own = /* @__PURE__ */ Object.create(null);
      vertex = {
        id,
        ast,
        text: id,
        labelType: "text",
        kind: "task",
        shape: "rounded",
        connector: false,
        styles: [],
        classes: [],
        props: own
      };
      this.vertices.set(id, vertex);
      this.firstAt.set(id, at);
    }
    if (label !== void 0) {
      vertex.labelType = label.type;
      vertex.text = unquoteLabel(label.text.trim());
    }
    if (type !== void 0) {
      vertex.type = type;
      this.marksOf(id).shape = { at: parts.shapeAt ?? at, ast: mention };
    }
    if (styles) vertex.styles.push(...styles);
    if (props) for (const [k, v] of Object.entries(props)) vertex.props[k] = v;
    if (doc === void 0) return;
    vertex.metadata = { ...vertex.metadata, ...doc };
    const marks = this.marksOf(id);
    const mark = { at, ast: mention };
    marks.data.push(mark);
    if ("view" in doc) marks.view = mark;
    if (doc.shape) this.dataShape(vertex, authored, doc.shape, mark);
    if (doc.label) this.dataLabel(vertex, doc, at);
    this.dataPin(vertex, doc, at);
  }
  /** `x` and `y` of one `@{ … }` block: a whole pin sets `vertex.pin`, a half one is reported. */
  dataPin(vertex, doc, at) {
    const { values, problem } = readPin(doc);
    if (values) vertex.pin = values;
    else if (problem)
      this.options.warn(
        "PIN_INVALID",
        `Node ${JSON.stringify(vertex.id)}: ${problem}; this block does not pin it.`,
        at
      );
  }
  /**
   * `label` and `labelType` from `@{ … }`, as v12 read them: a label that is not text becomes
   * its JavaScript text (`5`, `1,2`, `[object Object]`, as v12's sanitiser made it), a
   * `labelType` other than `text`, `string` or `markdown` becomes `markdown`. Each such value is
   * kept and reported (`NODE_DATA_COERCED`), as an edge's are (pitfall 10). With no `labelType`
   * the label is text unless it is a markdown string (#1368, #1432; v12 read it as markdown).
   */
  dataLabel(vertex, doc, at) {
    const { label, labelType: type } = doc;
    const warn = (key, value, read2) => this.options.warn(
      "NODE_DATA_COERCED",
      `Node ${JSON.stringify(vertex.id)}: ${key} ${JSON.stringify(value)} is read as ${read2} (as in v12); write it as ${key === "label" ? "a quoted string" : "`text`, `string` or `markdown`"}.`,
      at
    );
    const read = shapeDataLabel(v12Text(label), type);
    vertex.text = read.text;
    if (typeof label !== "string") warn("label", label, JSON.stringify(vertex.text));
    vertex.labelType = read.labelType;
    if (type !== void 0 && type !== vertex.labelType) warn("labelType", type, "`markdown`");
  }
  /** Whether a `connector connectors` or `flow connectors` takes the reserved id. */
  reservedClaimed() {
    return this.flowById.has(RESERVED_ID) || this.vertices.get(RESERVED_ID)?.connector === true;
  }
  /**
   * v12's routing of a mention, first match wins: metadata of a flow or a connector goes to it,
   * the reserved `connectors` id and an edge id make no vertex. Whether it was routed.
   */
  routed(id, doc, mark) {
    const flow = this.flowById.get(id);
    if (flow && doc) {
      flow.metadata = { ...flow.metadata, ...doc };
      flow.collapsed = flow.metadata.view === "collapsed";
      return true;
    }
    const existing = this.vertices.get(id);
    if (existing?.connector && doc) {
      existing.metadata = { ...existing.metadata, ...doc };
      return true;
    }
    if (id === RESERVED_ID) {
      this.reservedAt.push(mark);
      return true;
    }
    const edge = this.edgeNamed(id);
    if (!edge) return false;
    if (doc) this.edgeData(edge, doc, mark.at);
    return true;
  }
  /** v12's `@{ shape }` checks, which threw: unknown shapes are errors. */
  dataShape(vertex, authored, shape, mark) {
    const { options } = this;
    const { at } = mark;
    if (typeof authored !== "string") {
      options.error("UNKNOWN_SHAPE", `No such shape: ${String(authored)}.`, at);
      return;
    }
    if (authored !== authored.toLowerCase() || authored.includes("_")) {
      options.error(
        "UNKNOWN_SHAPE",
        `No such shape: ${authored}. Shape names should be lowercase.`,
        at
      );
      return;
    }
    const resolved = String(shape);
    if (!isValidShape(resolved)) {
      let end = authored.length;
      while (end > 0 && /[\s,]/.test(authored.charAt(end - 1))) end--;
      const bare = authored.slice(0, end);
      const comma = bare !== authored && isValidShape(resolveShape(bare) ?? bare) ? ` The comma is part of the name: remove it (\`shape: ${bare}\`), or quote the name (\`shape: "${bare}",\`).` : "";
      options.error("UNKNOWN_SHAPE", `No such shape: ${resolved}.${comma}`, at);
      return;
    }
    vertex.type = resolved;
    this.marksOf(vertex.id).shape = mark;
  }
  // An edge's `@{…}` keys: all kept as metadata; the presentation ones typed, anything else
  // in them dropped with a warning rather than reaching the model as the wrong type.
  edgeData(edge, doc, at) {
    edge.metadata = { ...edge.metadata, ...doc };
    super.edgeData(edge, doc, at);
  }
  /**
   * v12 `addSubGraph` for `flow`: `idText` is the id as written (none for an anonymous flow),
   * `titleText` the bracketed title. Returns the flow id.
   */
  addFlow(parts) {
    const { id: idText, list, title: titleText, opener, astFor } = parts;
    const { nodeList, dir } = this.listed(list);
    const id = idText?.text.trim() ?? "subGraph" + this.subCount;
    this.subCount++;
    const { members, globalNodes } = this;
    const nodes = nodeList.filter((n) => n !== id && !globalNodes.has(n) && !members.has(n));
    for (const n of nodes) members.add(n);
    const ast = astFor(id);
    this.openings.closed(id, { at: opener, ast }, nodes);
    const title = (titleText?.text ?? "").trim();
    const existing = this.flowById.get(id);
    if (existing) {
      existing.nodes.push(...nodes);
      if (title) existing.title = title;
      if (dir !== void 0) existing.dir = dir;
      return id;
    }
    const flow = {
      id,
      ast,
      title,
      labelType: flowLabelType(titleText?.type),
      nodes,
      classes: [],
      styles: [],
      collapsed: false
    };
    if (dir !== void 0) flow.dir = dir;
    this.flows.push(flow);
    this.flowById.set(id, flow);
    return id;
  }
  /** The flow with this id. */
  flow(id) {
    return this.flowById.get(id);
  }
  /**
   * v12 `addGlobal`: the ids written in the block belong to no flow, whichever flow lists them
   * before or after. v12 released them from the flows before it at once; here they leave those
   * flows in {@link finish} (once, not once per block), which reads the same.
   */
  addGlobal(list) {
    const { globalNodes } = this;
    for (const item of list.flat()) {
      if (typeof item !== "string") continue;
      const id = item.trim();
      if (id !== "") globalNodes.add(id);
    }
  }
  /**
   * v12 `addConnector`: a connector record, which replaces a vertex of the same id (in its
   * place); its title is the id unless one is given. Returns the id. Unlike v12, a title written
   * as a markdown string keeps its `labelType`, so it is read as markdown (#1368, #1396).
   */
  addConnector(name, title, ast, at) {
    const id = name.trim();
    if (!id) return "";
    const t = (title?.text ?? "").trim();
    const labelType = title && t.length > 0 ? title.type : "text";
    const existing = this.vertices.get(id);
    if (existing?.connector) {
      if (t.length > 0) {
        existing.text = t;
        existing.labelType = labelType;
      }
      return id;
    }
    if (existing) {
      this.replaced.push({ at, ast, id, first: this.firstAt.get(id) ?? at });
      this.marks.delete(id);
    }
    const connector = {
      id,
      ast,
      text: t.length > 0 ? t : id,
      labelType,
      kind: "connector",
      shape: "rounded",
      connector: true,
      styles: [],
      classes: [],
      props: /* @__PURE__ */ Object.create(null)
    };
    this.vertices.set(id, connector);
    this.firstAt.set(id, at);
    this.connectorIds.push(id);
    return id;
  }
  /** Where each D464 kind of silent drop happened, for {@link finish}. */
  dropWarnings() {
    const { options, flowById, vertices } = this;
    const dropped = [];
    const ignored = [];
    for (const [id, marks] of this.marks) {
      if (marks.data.length === 0) continue;
      if (flowById.has(id)) {
        for (const mark of marks.data) {
          dropped.push({ ...mark, message: `The metadata on \`${id}\` is lost.` });
        }
      } else if (marks.view !== void 0 && vertices.get(id)?.connector !== true) {
        ignored.push({ ...marks.view, message: `\`view\` on the node \`${id}\` is ignored.` });
      }
    }
    const once = (code, list, message) => {
      const [first, ...rest] = list;
      if (!first) return;
      const related = [];
      for (const o of list) {
        if (o.extra) related.push(o.extra);
      }
      for (const o of rest) {
        related.push({ message: o.message, range: o.at });
      }
      options.warn(code, message(first.message), first.at, {
        ...related.length ? { related } : {},
        astIds: list.map((o) => o.ast)
      });
    };
    dropped.sort((a, b) => a.at.start - b.at.start);
    once(
      "AGENTFLOW_METADATA_DROPPED",
      dropped,
      (m) => `${m.slice(0, -1)}: it is written before its \`flow\`, so it lands on a node that the flow replaces (as in v12). Write it on the \`flow\` line, or after the flow's \`end\`.`
    );
    once(
      "AGENTFLOW_VIEW_IGNORED",
      ignored,
      (m) => `${m.slice(0, -1)}: only a flow can be collapsed (as in v12). Put \`view: collapsed\` on a flow.`
    );
    if (!this.reservedClaimed()) {
      once(
        "AGENTFLOW_RESERVED_ID",
        this.reservedAt.map((mark) => ({ ...mark, message: "The node `connectors` is left out." })),
        () => "`connectors` is a reserved id: the node is left out of the diagram and its edges have no end there (as in v12). Use another id."
      );
    }
    once(
      "AGENTFLOW_CONNECTOR_REPLACED",
      this.replaced.map(({ at, ast, id, first }) => ({
        at,
        ast,
        message: `\`connector ${id}\` replaces the earlier node \`${id}\`.`,
        extra: { message: `Node \`${id}\` was written here.`, range: first }
      })),
      (m) => `${m.slice(0, -1)}: the node's label, shape and metadata are dropped (as in v12). Declare the connector before using its id, or use another id.`
    );
  }
  /**
   * v12's `getData` rules that the diagnostics need, run once at the end (D461): the collapsed
   * flows hide what they hold; each id gets the flow that lists it as its parent, except where
   * that closes a containment cycle (`CONTAINMENT_VIOLATION`, the assignment dropped); every
   * vertex drawn is checked for a removed or unsupported shape. v12 walked the parents of each
   * flow for every assignment and the members of each collapsed flow again for each collapsed
   * flow around it; here both are linear (union-find roots, and redirects between collapses).
   */
  finish() {
    const { flows, flowById, vertices, globalNodes } = this;
    if (globalNodes.size > 0) {
      for (const flow of flows) {
        if (flow.nodes.some((n) => globalNodes.has(n))) {
          flow.nodes = flow.nodes.filter((n) => !globalNodes.has(n));
        }
      }
    }
    for (const v of vertices.values()) {
      if (!v.connector) v.kind = vertexKind(v.type);
    }
    const into = collapsedInto(flows, flowById);
    const parent = containment(flows, into, (flow, id) => {
      const message = `Container "${flow}" cannot contain "${id}" because "${id}" already contains it. The nesting that would close the loop is dropped.`;
      const { range, astIds } = this.openings.cycle(flow, id);
      this.options.warn("CONTAINMENT_VIOLATION", message, range, { astIds });
      this.findings.push({
        id: "CONTAINMENT_VIOLATION",
        severity: "warning",
        message,
        nodeId: id,
        range
      });
    });
    for (const flow of flows) {
      const p = parent.get(flow.id);
      if (p !== void 0) flow.parent = p;
      const c = into(flow.id);
      if (c !== void 0) flow.collapsedInto = c;
    }
    for (const v of vertices.values()) {
      const p = parent.get(v.id);
      if (p !== void 0) v.parent = p;
      const c = into(v.id);
      if (c !== void 0) v.collapsedInto = c;
      const check = drawnShape(v.type);
      v.shape = check.shape;
      if (!check.problem || c !== void 0 || flowById.has(v.id)) continue;
      const removed = check.problem === "removed";
      const id = removed ? "SHAPE_REMOVED" : "SHAPE_UNSUPPORTED";
      const message = removed ? `shape "${check.name}" was removed in v0.8.1, using "roundedRect"` : `shape "${check.name}" is not supported, using "roundedRect"`;
      const shape = this.marks.get(v.id)?.shape;
      const range = shape?.at ?? this.firstAt.get(v.id) ?? NO_RANGE;
      this.options.warn(id, message, range, { astIds: [shape?.ast ?? v.ast] });
      this.findings.push({ id, severity: "warning", message, nodeId: v.id, range });
    }
    this.dropWarnings();
  }
  model(warnings, title) {
    const { flowById } = this;
    const vertices = [];
    for (const v of this.vertices.values()) {
      const flow = flowById.get(v.id);
      if (flow === void 0) {
        vertices.push(v);
        continue;
      }
      flow.styles = v.styles;
      flow.classes = v.classes;
    }
    const model = {
      direction: this.direction,
      vertices,
      edges: this.edges,
      flows: this.flows,
      connectors: this.connectorIds,
      globals: [...this.globalNodes],
      classes: [...this.classes.values()],
      tooltips: [...this.tooltips],
      links: this.links,
      callbacks: this.callbacks,
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      findings: this.findings,
      warnings
    };
    if (title) model.title = title;
    if (this.defaultInterpolate !== void 0) model.defaultInterpolate = this.defaultInterpolate;
    if (this.defaultStyle !== void 0) model.defaultStyle = this.defaultStyle;
    return model;
  }
};

// diagram-agentflow/src/parser/source.ts
var NO_DIRECTIVES = [];
function agentflowSourceView(src, from, directives, maxTextSize = DEFAULT_LIMITS.maxSourceLength) {
  if (withCommentsLength(src, from, directives) > maxTextSize) {
    const core = sourceView(src, from, directives);
    return withDrops(src, from, core.holes, core.mask, true);
  }
  const { mask } = sourceView(src, from, NO_DIRECTIVES, { styleSemicolons: false });
  const holes = [];
  for (const d of directives) {
    if (d.start >= from) holes.push({ start: d.start, end: d.end, kind: "directive" });
  }
  for (const h of droppedSemicolons(src, from, holes)) holes.push(h);
  holes.sort((a, b) => a.start - b.start);
  return withDrops(src, from, holes, mask, false);
}
function withCommentsLength(src, from, directives) {
  let n = src.length - from;
  let d = 0;
  for (const r of directives) if (r.start >= from) n -= r.end - r.start;
  for (let i = src.indexOf("\r\n", from); i !== -1; i = src.indexOf("\r\n", i + 2)) {
    while (d < directives.length && (directives[d]?.end ?? 0) <= i) d++;
    const r = directives[d];
    if (!r || r.start > i) n--;
  }
  return n;
}
function withDrops(src, from, holes, mask, trim) {
  const t = holes.length > 0 ? cut(src, holes) : { text: src, runs: void 0 };
  const at = t.runs && new SourceOffsets(t.runs);
  const spans = braceBlanks(t.text, from);
  if (trim) {
    let e = from;
    while (e < t.text.length && isSpace(t.text.charCodeAt(e))) e++;
    if (e > from) spans.unshift([from, e]);
  }
  let last;
  const blanks = [];
  for (const [a, b] of spans) {
    for (let i = a; i < b; i++) {
      const s = at ? at.source(i) : i;
      if (last?.end === s) last.end++;
      else blanks.push(last = { start: s, end: s + 1, kind: "drop" });
    }
  }
  if (blanks.length === 0) return { mask, holes, text: t.text, runs: t.runs, braceNewline: false };
  const all = [...holes, ...blanks].sort((a, b) => a.start - b.start);
  return { mask, holes: all, ...cut(src, all), braceNewline: false };
}
function droppedSemicolons(src, from, directives) {
  if (!src.includes(";", from)) return [];
  const t = cut(src, directives);
  const at = t.runs && new SourceOffsets(t.runs);
  let drops;
  markDroppedSemicolons(
    t.text,
    from,
    (i) => at ? at.source(i) : i,
    (i, bit) => {
      drops ??= new Uint8Array(src.length);
      drops[i] = (drops[i] ?? 0) | bit;
    },
    () => drops
  );
  const out = [];
  if (drops) {
    for (let i = from; i < drops.length; i++)
      if (drops[i]) out.push({ start: i, end: i + 1, kind: "drop" });
  }
  return out;
}
function braceBlanks(t, from) {
  const out = [];
  let i = t.indexOf("}", from);
  while (i !== -1) {
    let j = i + 1;
    for (let c2 = t.charCodeAt(j); j < t.length && isSpace(c2) && c2 !== LF && c2 !== CR; ) {
      c2 = t.charCodeAt(++j);
    }
    const c = t.charCodeAt(j);
    if (j > i + 1 && (j === t.length || c === LF || c === CR)) out.push([i + 1, j]);
    i = t.indexOf("}", j);
  }
  return out;
}

// diagram-agentflow/src/parser/trailing-commas.ts
function scanLine(line, open) {
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (open.double) {
      if (ch === "\\") i++;
      else if (ch === '"') open.double = false;
    } else if (open.single) {
      if (ch === "'") open.single = false;
    } else if (ch === '"') open.double = true;
    else if (ch === "'") open.single = true;
    else if (ch === "#" && (i === 0 || line[i - 1] === " " || line[i - 1] === "	")) return i;
    else if (ch === "[" || ch === "{") open.flowDepth++;
    else if (ch === "]" || ch === "}") open.flowDepth = Math.max(0, open.flowDepth - 1);
  }
  return -1;
}
function stripLineTrailingCommas(body) {
  const open = { single: false, double: false, flowDepth: 0 };
  let blockScalarIndent;
  const out = [];
  for (const line of body.split("\n")) {
    if (blockScalarIndent !== void 0) {
      const indent = line.length - line.trimStart().length;
      if (line.trim() === "" || indent > blockScalarIndent) {
        out.push(line);
        continue;
      }
      blockScalarIndent = void 0;
    }
    const commentStart = scanLine(line, open);
    if (open.single || open.double || open.flowDepth > 0) {
      out.push(line);
      continue;
    }
    const code = commentStart >= 0 ? line.slice(0, commentStart) : line;
    const comment = commentStart >= 0 ? line.slice(commentStart) : "";
    if (/:\s*[>|][\d+-]*\s*$/.test(code)) {
      blockScalarIndent = line.length - line.trimStart().length;
      out.push(line);
      continue;
    }
    out.push(code.replace(/,([\t ]*)$/, "$1") + comment);
  }
  return out.join("\n");
}

// diagram-agentflow/src/parser/parser.ts
var { LINE_END: LINE_END2, LINE_END_SET } = TABLES;
var DIALECT2 = {
  kinds: T,
  tables: TABLES,
  view: (src, pre, options) => agentflowSourceView(
    src,
    pre.bodyStart,
    pre.directives.map((d) => d.range),
    options.maxTextSize
  ),
  lex,
  builder: (options, diagnostics) => new AgentflowBuilder({
    ...flowBuilderLimits(options),
    error: (code, message, range) => {
      diagnostics.error(code, message, range);
    },
    warn: (code, message, range, extra) => {
      const { related, astIds } = extra ?? {};
      const d = diagnostics.warning(code, message, range, related ? { related } : void 0);
      if (astIds) Object.assign(d, { astIds });
    }
  }),
  destructLink,
  // v12's agentflow.jison kept 12.2.0's rules: neither D621 nor mermaid-js/mermaid#8591.
  dataBlanks: false
};
function parseAgentflow(src, options = {}) {
  return new AgentflowParser(src, options).parse();
}
var AgentflowParser = class extends FlowParser {
  /** Text offsets to source offsets, for {@link keywordBefore}; made on first use. */
  offsets;
  /** Directive starts by their end, for ranges over the blanks around them. */
  directiveAt;
  constructor(src, options) {
    super(src, options, DIALECT2);
  }
  parse() {
    const { st, db } = this;
    this.header(
      "an agentflow starts with `agentflow` (or its alias `agentflow-beta`) and an optional direction"
    );
    this.document();
    db.finish();
    this.dropUnclaimedReserved();
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
    return this.result(db.model(warnings, this.pre.frontMatter?.title));
  }
  // ---- tokens -------------------------------------------------------------------------
  /**
   * The source start of `word`, then blanks (with `{` and more blanks when `brace`), that end
   * at `at` in the text v12 lexed (a directive may stand anywhere in them), if they are there.
   */
  keywordBefore(at, word, brace) {
    const { view } = this;
    const t = view.text;
    let b = localOffset(view, at);
    while (b > 0 && isSpace(t.charCodeAt(b - 1))) b--;
    if (brace) {
      if (t.charCodeAt(b - 1) !== LBRACE) return void 0;
      b--;
      while (b > 0 && isSpace(t.charCodeAt(b - 1))) b--;
    }
    const i = b - word.length;
    if (i < 0 || !t.startsWith(word, i)) return void 0;
    if (!view.runs) return i;
    this.offsets ??= new SourceOffsets(view.runs);
    return this.offsets.source(i);
  }
  /** The end of the text before the blanks (and directives) that end at `at`. */
  blanksAfter(from, at) {
    const { src } = this;
    let e = at;
    for (; ; ) {
      while (e > from && (src[e - 1] === " " || src[e - 1] === "	")) e--;
      const d = (this.directiveAt ??= new Map(
        this.pre.directives.map((x) => [x.range.end, x.range.start])
      )).get(e);
      if (d === void 0 || d < from) return e;
      e = d;
    }
  }
  tokEnd(j) {
    const k = this.kind(j);
    if (k === T.End || k === T.Global) return this.blanksAfter(this.start(j), this.end(j));
    return super.tokEnd(j);
  }
  found(j = this.i) {
    return this.kind(j) === T.Comment ? "a comment" : super.found(j);
  }
  // ---- metadata -----------------------------------------------------------------------
  /**
   * `@{ … }`, read as v12 read it: blocks back to back are one, a newline in a string is
   * `<br/>`, one line is read as `{ … }`, several as block YAML, retried once without the
   * commas that end a line when that fails (v12's trailing-comma retry, D464).
   */
  shapeData() {
    const block = this.dataBlock();
    const { built, whole } = block;
    let result = this.readData(block, block.opener.end - 1);
    let ranged = block.inPlace;
    const failed = (r) => r.diagnostics.some((d) => d.severity === "error");
    if (failed(result) && block.multiline) {
      const stripped = stripLineTrailingCommas(built);
      if (stripped !== built) {
        const retry = parseYaml(stripped + "\n");
        if (!failed(retry)) {
          result = retry;
          ranged = false;
        }
      }
    }
    this.reportData(result.diagnostics, ranged, whole);
    if (failed(result)) return { value: null, range: whole };
    const value = result.value;
    return { value: isYamlMap(value) ? value : {}, range: whole };
  }
  // ---- vertices -----------------------------------------------------------------------
  /** A flow's id and the reserved `connectors` id make no vertex. */
  creates(name) {
    return super.creates(name) && !this.db.flow(name) && name !== RESERVED_ID;
  }
  /** Every mention has its own AST id (D468), and a bracket shape the range it is written at. */
  mentionParts(node, parts, shapeFrom) {
    if (shapeFrom !== void 0 && parts.type !== void 0) parts.shapeAt = this.span(shapeFrom);
    return { ...parts, mention: node.id };
  }
  /**
   * Once the text is read: the mentions of the reserved `connectors` id leave the symbols when
   * no `connector connectors` or `flow connectors` takes it (also one written after them). v12
   * makes no node of it, so it is no symbol: renaming it would make one.
   */
  dropUnclaimedReserved() {
    const { symbols } = this.st;
    if (this.db.reservedClaimed() || !symbols.some((s) => s.name === RESERVED_ID)) return;
    const kept = symbols.filter(
      (s) => s.name !== RESERVED_ID || s.kind !== "node" && s.kind !== "subgraph"
    );
    symbols.length = 0;
    symbols.push(...kept);
  }
  // ---- connectors ---------------------------------------------------------------------
  ownStatement(t, out) {
    return t === T.Connector ? this.connectorStatement(out) : void 0;
  }
  /** `connector id`, `connector id[title]`, each with optional metadata: its id. */
  connectorStatement(out) {
    const { db, st } = this;
    const from = this.i;
    this.i++;
    this.tested(CONNECTOR_SPACE);
    this.expect(T.Space);
    const id = this.textNoTags();
    let title;
    this.tested(AFTER_FLOW_ID);
    if (this.kind() === T.SQS) {
      this.open("connector title", "`]`");
      title = this.text();
      this.closer(T.SQE);
    }
    this.tested(AFTER_TITLE);
    const data = this.kind() === T.ShapeData ? this.shapeData() : void 0;
    this.tested(LINE_END2);
    if (!inKindSet(LINE_END_SET, this.kind()))
      this.fail(data || title ? LINE_END2 : [...LINE_END2, T.SQS, T.ShapeData]);
    const name = id.text.trim();
    const nameRange = this.trimmed(id.range);
    const replacing = name !== "" && db.vertices.has(name) && !db.isConnector(name);
    const ast = this.ids.node(name);
    if (name !== "")
      st.symbol(name, "node", nameRange, db.vertices.has(name) && !replacing ? "ref" : "def");
    const sid = db.addConnector(name, title, ast, nameRange);
    if (data !== void 0 && sid !== "") db.addVertex(sid, ast, data.range, { data: data.value });
    const r = this.span(from);
    st.statement("connector", r);
    const node = { id: ast, type: "Connector", range: r, name, nameRange };
    if (title) node.title = title;
    if (data) node.dataRange = data.range;
    out.push(node);
    this.separator();
    return sid;
  }
  /** `range` without the blanks around its text. */
  trimmed(r) {
    const written = this.src.slice(r.start, r.end);
    const start = r.start + (written.length - written.trimStart().length);
    return { start, end: start + written.trim().length };
  }
  // ---- flows and globals --------------------------------------------------------------
  block(t) {
    if (t === T.Comment) this.i++;
    else if (t === T.Flow) {
      this.hint = "write a flow as `flow`, `flow id` or `flow id[title]`, with optional metadata `@{ \u2026 }`, on its own line";
      this.flowHeader();
    } else if (t === T.Global) {
      this.hint = "write `global` on its own line, and the nodes it holds on the lines after it";
      this.globalHeader();
    } else return false;
    return true;
  }
  /**
   * `flow`, `flow id`, `flow id[title]`, each of the named ones with optional metadata, then a
   * separator. A header error still opens the flow, so its `end` closes it (R-PARSE-4: one
   * error, one diagnostic) and the body stays inside it.
   */
  flowHeader() {
    const from = this.i;
    const opener = this.range(from);
    this.i++;
    let id;
    let title;
    let data;
    let failed = false;
    try {
      this.tested(TABLES.BLOCK_HEADER);
      if (!inKindSet(LINE_END_SET, this.kind())) {
        this.expect(T.Space, ...LINE_END2);
        id = this.textNoTags();
        this.tested(AFTER_FLOW_ID);
        if (this.kind() === T.SQS) {
          this.open("flow title", "`]`");
          title = this.text();
          this.closer(T.SQE);
        }
        this.tested(AFTER_TITLE);
        if (this.kind() === T.ShapeData) data = this.shapeData();
        this.tested(LINE_END2);
        if (!inKindSet(LINE_END_SET, this.kind()))
          this.fail(data || title ? LINE_END2 : [...LINE_END2, T.SQS, T.ShapeData]);
      }
      this.i++;
    } catch (e) {
      if (e !== STOP) throw e;
      failed = true;
    }
    this.openFrame("flow", from, opener, { id, title, data, failed });
    if (failed) throw STOP;
  }
  /** `global`, then a separator. */
  globalHeader() {
    const from = this.i;
    const opener = this.range(from);
    this.i++;
    let failed = false;
    try {
      this.separator();
    } catch (e) {
      if (e !== STOP) throw e;
      failed = true;
    }
    this.openFrame("global", from, opener, { failed });
    if (failed) throw STOP;
  }
  openFrame(kind, from, opener, head) {
    const { id, title, data, failed } = head;
    const { frames, maxDepth } = this;
    const start = this.start(from);
    const frame = {
      kind,
      failed,
      id,
      title,
      data,
      list: this.list,
      collect: this.collect,
      start,
      opener: { start: opener.start, end: this.i > from ? this.tokEnd(this.i - 1) : opener.end },
      span: this.st.beginStatement(kind, start),
      children: [],
      outer: this.body
    };
    if (kind === "flow") {
      const k = this.kind(this.i - 1);
      if (inKindSet(LINE_END_SET, k) && this.i - 1 > from)
        frame.opener.end = this.tokEnd(this.i - 2);
    } else frame.opener = opener;
    frames.push(frame);
    this.list = [];
    this.collect = true;
    this.body = frame.children;
    if (frames.length === maxDepth + 1) {
      this.st.diagnostics.error(
        LIMIT_CODES.maxDepth,
        `Flows are nested ${frames.length} deep here, over the limit of ${maxDepth}. The limit is set by the page or app that renders the diagram.`,
        frame.opener
      );
    }
  }
  closeFrame(frame, end) {
    const { db, st, ids } = this;
    st.endStatement(frame.span, end);
    let item;
    if (frame.kind === "global") {
      db.addGlobal(this.list);
      const node = {
        id: ids.statement("global"),
        type: "Global",
        range: { start: frame.start, end },
        children: frame.children
      };
      frame.outer.push(node);
    } else item = this.closeFlow(frame, end);
    this.body = frame.outer;
    this.list = frame.list;
    this.collect = frame.collect;
    if (this.collect && item !== void 0) this.list.push(item);
  }
  closeFlow(frame, end) {
    const { db, st, ids } = this;
    let opening;
    const title = frame.id === void 0 ? void 0 : frame.title ?? { text: "", type: "text", range: frame.opener };
    const fid = db.addFlow({
      id: frame.id,
      list: this.list,
      title,
      opener: frame.opener,
      astFor: (name) => opening = ids.subgraph(name)
    });
    if (frame.id) st.symbol(fid, "subgraph", this.trimmed(frame.id.range), "def");
    if (frame.data)
      db.addVertex(fid, opening ?? ids.subgraph(fid), frame.data.range, { data: frame.data.value });
    const flow = db.flow(fid);
    const node = {
      id: opening ?? flow?.ast ?? ids.subgraph(fid),
      type: "Flow",
      range: { start: frame.start, end },
      name: fid,
      openerRange: frame.opener,
      children: frame.children
    };
    if (frame.title) node.title = frame.title;
    if (frame.data) node.dataRange = frame.data.range;
    frame.outer.push(node);
    return fid;
  }
  closeOpenBlocks() {
    const { frames, st, src } = this;
    while (frames.length > 0) {
      const frame = frames[frames.length - 1];
      if (!frame.failed)
        st.diagnostics.error(
          "UNCLOSED_BLOCK",
          `Unclosed ${frame.kind}: this \`${frame.kind}\` has no \`end\`. Add \`end\` to close it.`,
          frame.opener,
          eofNote(src)
        );
      frames.pop();
      this.closeFrame(frame, src.length);
    }
  }
  /** `end`: closes the innermost flow or global block. */
  closeEnd() {
    const frame = this.frames.pop();
    if (frame !== void 0) {
      this.i++;
      this.closeFrame(frame, this.tokEnd(this.i - 1));
      return;
    }
    const at = this.start(this.i);
    this.st.diagnostics.error(
      "UNEXPECTED_END",
      "Unexpected `end`: there is no open `flow` or `global` to close. Remove it, or add a `flow` above.",
      { start: at, end: at + 3 }
    );
    this.i++;
    throw STOP;
  }
  /** v12's direction state has no comment rule: `agentflow %% …` is a lexical error. */
  notDirection(w) {
    if (!this.src.startsWith("%%", w)) return;
    this.st.diagnostics.error(
      "HEADER_COMMENT",
      "A comment cannot follow `agentflow` on its line unless a direction comes first: put the comment on its own line, or write `agentflow TB %% \u2026`.",
      { start: w, end: this.lineBreakAfter(w) },
      { expected: TABLES.EXPECTED.names([T.Dir, T.NoDir]) }
    );
    throw STOP;
  }
};

// diagram-agentflow/src/layout/config-length.ts
var AGENTFLOW_CONFIG_INVALID = "AGENTFLOW_CONFIG_INVALID";
function configLengths2(section, defaults, path, warn) {
  const values = section !== null && typeof section === "object" ? section : {};
  const fallback = (key) => {
    const d = defaults[key];
    return typeof d === "number" ? d : 0;
  };
  const read = configLengths(path, AGENTFLOW_CONFIG_INVALID, values, defaults, warn);
  return Object.assign((key) => read(key) ?? fallback(key), { fallback });
}

// diagram-agentflow/src/generated/config-defaults.ts
var agentflowConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "titleTopMargin": 25,
  "diagramPadding": 8,
  "nodeSpacing": 50,
  "rankSpacing": 50,
  "wrappingWidth": 120,
  "minNodeWidth": 120
};

// diagram-agentflow/src/layout/curve.ts
var AGENTFLOW_CURVE = "rounded";

// diagram-agentflow/src/layout/metrics.ts
var FLOWCHART_LENGTH_DEFAULTS = Object.freeze({
  padding: 15
});
var TITLE_MARGIN_DEFAULTS = Object.freeze({
  top: 0,
  bottom: 0
});
var AGENTFLOW_METRICS = Object.freeze({
  flowRadius: 10,
  card: Object.freeze({
    pad: 8,
    row: 20,
    inset: 8,
    dot: 2.5,
    dotGap: 10
  }),
  curveSteps: 8,
  onSide: 0.5,
  slantSpan: 0.75
});

// diagram-agentflow/src/layout/shapes.ts
function roundedBox(W, H, r, steps) {
  const x = W / 2;
  const y = H / 2;
  if (r <= 0) {
    return [
      { x: -x, y: -y },
      { x, y: -y },
      { x, y },
      { x: -x, y }
    ];
  }
  const out = [];
  const corners = [
    [-x + r, -y + r, Math.PI],
    [x - r, -y + r, -Math.PI / 2],
    [x - r, y - r, 0],
    [-x + r, y - r, Math.PI / 2]
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = start + i / steps * (Math.PI / 2);
      out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
  }
  return out;
}
var polygon = (shape) => ({
  shape,
  outline: (W, H, { pads }) => {
    const flat2 = shape.outline?.(W, H, pads)[0] ?? shape.points(W, H, pads);
    const out = [];
    for (let i = 0; i + 1 < flat2.length; i += 2) out.push({ x: flat2[i], y: flat2[i + 1] });
    return out;
  }
});
var SHAPES = {
  // v12 roundedRect (task, connector, and every removed or unsupported shape).
  rounded: {
    shape: rounded,
    radius: (W, H, { pads: p }) => Math.min(p.r, W / 2, H / 2),
    outline: (W, H, g) => roundedBox(W, H, cornerRadius("rounded", W, H, g), AGENTFLOW_METRICS.curveSteps)
  },
  // v12 subroutine (tool): a square box.
  "fr-rect": { shape: framedRect, outline: (W, H) => roundedBox(W, H, 0, 0) },
  // v12 lean-right (input): the top left and bottom right corners cut in. Its slanted sides
  // spread ends too, an eighth of the side kept clear at each corner.
  "lean-r": {
    ...polygon(leanRight),
    span: (W, H, sideways2) => sideways2 ? H * AGENTFLOW_METRICS.slantSpan : leanRight.span?.(W, H, false) ?? 0
  },
  // v12 question (decision): a square rhombus.
  diam: polygon(diamond),
  // v12 lined document (refdoc): a box whose bottom is a wave. Ends spread as on a box; one on
  // the bottom lands on the wave.
  "lin-doc": {
    shape: linedDocument,
    span: flat,
    outline: (W, H) => {
      const x = W / 2;
      const base = H / 2 - WAVE.depth;
      const k = 2 * WAVE.control;
      const n = 2 * AGENTFLOW_METRICS.curveSteps;
      const out = [
        { x: -x, y: -H / 2 },
        { x, y: -H / 2 }
      ];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        out.push({ x: x * (1 - t), y: base - k * t * (1 - t) });
      }
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        out.push({ x: -x * t, y: base + k * t * (1 - t) });
      }
      return out;
    }
  },
  // v12 hexagon (action).
  hex: polygon(hexagon),
  // v12 collapsedGroup: a rounded card, the label above an indicator row, v12's fixed padding.
  collapsedGroup: {
    shape: collapsedGroup,
    radius: (W, H) => Math.min(AGENTFLOW_METRICS.flowRadius, W / 2, H / 2),
    outline: (W, H, g) => roundedBox(W, H, cornerRadius("collapsedGroup", W, H, g), AGENTFLOW_METRICS.curveSteps)
  }
};
var sharedShape = (shape) => SHAPES[shape].shape;
var shapeSize = (shape, tw, th, g) => SHAPES[shape].shape.size(tw, th, g.pads);
var shapeSpan = (shape, W, H, sideways2) => Math.max(0, (SHAPES[shape].span ?? SHAPES[shape].shape.span)?.(W, H, sideways2) ?? 0);
var cornerRadius = (shape, W, H, g) => SHAPES[shape].radius?.(W, H, g) ?? 0;
var shapeOutline = (shape, W, H, g) => SHAPES[shape].outline(W, H, g);

// diagram-agentflow/src/layout/prepare.ts
var arrowsOf = (type) => type === "arrow_open" ? ["none", "none"] : ["none", type === "arrow_cross" ? "arrow_cross" : "arrow_point"];
function prepareAgentflow(model, ctx) {
  const { theme, measurer, inline } = ctx;
  const units = ctx.units ?? pxProfile;
  const warn = (w) => ctx.warn(w);
  const agentflowLength = configLengths2(
    ctx.config.agentflow,
    agentflowConfigDefaults,
    "agentflow",
    warn
  );
  const flowchart = ctx.config.flowchart;
  const flowchartLength = configLengths2(flowchart, FLOWCHART_LENGTH_DEFAULTS, "flowchart", warn);
  const titleMarginLength = configLengths2(
    flowchart?.subGraphTitleMargin,
    TITLE_MARGIN_DEFAULTS,
    "flowchart.subGraphTitleMargin",
    warn
  );
  const font = {
    family: theme.value("fontFamily"),
    size: theme.number("fontSize"),
    weight: 400
  };
  const curveOf = curveResolver(ctx.config.curve, AGENTFLOW_CURVE, (w) => ctx.warn(w));
  const curve = curveOf(model.defaultInterpolate, ctx.config.agentflow?.curve);
  const m = {
    ctx,
    units,
    agentflowLength,
    // This is the only place the builder looks at which profile it has (flowchart's rule).
    cells: units.id === "cell",
    font,
    geometry: { pads: themePads(theme, flowchartLength("padding")) },
    curve,
    curveOf,
    wrap: fromPx(units, agentflowLength("wrappingWidth"), "x") || units.builder.wrapWidth,
    minWidth: fromPx(units, agentflowLength("minNodeWidth"), "x"),
    edgeWrap: units.builder.edgeWrap,
    // Read by core's label handler (#1368, #1396), which gives the render its one warning for
    // markdown outside a markdown string. v12's HTML labels kept a long word whole (#649); in
    // cells it is split to fit.
    label: (text, markdown, f, max, bits = 0, { role = "node", minWidth } = {}) => {
      const source = readLabel(text, { markdown }, ctx);
      return layoutLabel(source.text, f, max, measurer, {
        ...source,
        style: bits,
        inline,
        keepWords: units.id !== "cell",
        role,
        minWidth
      });
    },
    styleOf: styleCache(new Map(model.classes.map((c) => [c.id, c.styles])), (w) => ctx.warn(w))
  };
  const rootDir = layoutDir(model.direction) ?? "TB";
  const { views, groups, nodes, flowDir } = nodeViews(model, rootDir, m);
  const edges = edgeViews(model, views, groups, m);
  const titleMargin = { top: titleMarginLength("top"), bottom: titleMarginLength("bottom") };
  const graph = withConfigPins(
    layoutGraph(model, rootDir, { groups, nodes, edges, flowDir, titleMargin }, m),
    ctx.config,
    (w) => ctx.warn(w)
  );
  const titleTopMargin = model.title?.trim() ? agentflowLength("titleTopMargin") : agentflowLength.fallback("titleTopMargin");
  return { graph, groups, nodes, edges, views, geometry: m.geometry, titleMargin, titleTopMargin };
}
function nodeViews(model, rootDir, m) {
  const views = /* @__PURE__ */ new Map();
  const groupById = /* @__PURE__ */ new Map();
  const nodes = [];
  const empty = m.label("", false, m.font, 0);
  for (const flow of model.flows) {
    if (flow.collapsedInto !== void 0) continue;
    const style = m.styleOf(flow.classes, flow.styles);
    if (flow.collapsed) {
      const view = {
        id: flow.id,
        ast: flow.ast,
        shape: "collapsedGroup",
        label: empty,
        w: 0,
        h: 0,
        dy: 0,
        style,
        classes: flow.classes,
        flow
      };
      views.set(flow.id, view);
      nodes.push(view);
    } else {
      groupById.set(flow.id, {
        id: flow.id,
        ast: flow.ast,
        flow,
        label: empty,
        style,
        classes: flow.classes,
        depth: 0
      });
    }
  }
  for (const v of model.vertices) {
    if (v.collapsedInto !== void 0 || views.has(v.id) || groupById.has(v.id)) continue;
    const view = {
      id: v.id,
      ast: v.ast,
      shape: v.shape,
      label: empty,
      w: 0,
      h: 0,
      dy: 0,
      style: m.styleOf(["default", "node", ...v.classes], v.styles),
      classes: v.classes,
      vertex: v
    };
    views.set(v.id, view);
    nodes.push(view);
  }
  const parentOf = (p) => p !== void 0 && groupById.has(p) ? p : void 0;
  for (const view of nodes) {
    const parent = parentOf(view.flow?.parent ?? view.vertex?.parent);
    if (parent !== void 0) view.parent = parent;
  }
  for (const g of groupById.values()) {
    const parent = parentOf(g.flow.parent);
    if (parent !== void 0) g.parent = parent;
  }
  const upward = (base, step) => {
    const memo = /* @__PURE__ */ new Map();
    return (id) => {
      const chain = [];
      let value = base;
      for (let at = id; at !== void 0; at = chain[chain.length - 1].parent) {
        const seen = memo.get(at);
        if (seen !== void 0) {
          value = seen;
          break;
        }
        chain.push(groupById.get(at));
      }
      for (let i = chain.length - 1; i >= 0; i--) {
        value = step(chain[i], value);
        memo.set(chain[i].id, value);
      }
      return value;
    };
  };
  const flowDir = upward(rootDir, (g, above) => layoutDir(g.flow.dir) ?? above);
  const depthOf = upward(0, (_g, above) => above + 1);
  for (const view of nodes) measureNode(view, m);
  const groups = [...groupById.values()];
  for (const g of groups) {
    g.depth = depthOf(g.id) - 1;
    const [f, bits] = textStyle(g.style, m.font);
    g.label = m.label(g.flow.title, g.flow.labelType === "markdown", f, Infinity, bits, {
      role: "group"
    });
  }
  groups.sort((a, b) => a.depth - b.depth);
  return { views, groups, nodes, flowDir };
}
function measureNode(view, m) {
  const [f, bits] = textStyle(view.style, m.font);
  const text = view.vertex?.text ?? view.flow?.title ?? "";
  const markdown = (view.vertex?.labelType ?? view.flow?.labelType) === "markdown";
  const keep = view.shape === "collapsedGroup";
  const least = m.cells || keep || m.minWidth <= 0 ? void 0 : m.minWidth;
  view.label = m.label(text, markdown, f, m.wrap, bits, { minWidth: least });
  const lw = view.label.width;
  if (m.cells) {
    const pad = m.units.builder.nodePad;
    view.w = lw + 2 * (pad.x + 1);
    view.h = Math.max(view.label.lines.length, 1) + 2 * (pad.y + 1);
    view.dy = 0;
    return;
  }
  const s = shapeSize(
    view.shape,
    lw > 0 && !keep ? Math.max(lw, m.minWidth) : lw,
    view.label.height,
    m.geometry
  );
  view.w = s.w;
  view.h = s.h;
  view.dy = s.dy;
}
function edgeViews(model, views, groups, m) {
  const into = /* @__PURE__ */ new Map();
  for (const v of model.vertices)
    if (v.collapsedInto !== void 0) into.set(v.id, v.collapsedInto);
  for (const f of model.flows) if (f.collapsedInto !== void 0) into.set(f.id, f.collapsedInto);
  const drawn = /* @__PURE__ */ new Set([...views.keys(), ...groups.map((g) => g.id)]);
  const edges = [];
  const ids = /* @__PURE__ */ new Set();
  for (const e of model.edges) {
    const source = into.get(e.start) ?? e.start;
    const target = into.get(e.end) ?? e.end;
    if (!drawn.has(source) || !drawn.has(target)) continue;
    if (source === target && e.start !== e.end) continue;
    let id = e.id;
    for (let n = 2; ids.has(id); n++) id = `${e.id}#${n}`;
    ids.add(id);
    const [start, end] = arrowsOf(e.type);
    const style = m.styleOf(e.classes, [...model.defaultStyle ?? [], ...e.style ?? []]);
    const [f, bits] = textStyle(style, m.font);
    edges.push({
      edge: e,
      id,
      source,
      target,
      label: m.label(e.text, e.labelType === "markdown", f, m.edgeWrap, bits, { role: "edge" }),
      style,
      start,
      end,
      curve: e.interpolate !== void 0 ? m.curveOf(e.interpolate) : m.curve
    });
  }
  return edges;
}
function layoutGraph(model, rootDir, {
  groups,
  nodes,
  edges,
  flowDir,
  titleMargin
}, m) {
  const { units, agentflowLength } = m;
  const b = units.builder;
  const spacing = graphSpacing(units, rootDir, agentflowLength);
  const titleAt = m.cells ? () => void 0 : groupTitlePositions(m.ctx.config, { type: "agentflow", bottom: false }, (w) => m.ctx.warn(w));
  const titleRoom = m.cells ? 0 : fromPx(units, titleMargin.top + titleMargin.bottom, "y");
  const graph = {
    direction: rootDir,
    nodes: nodes.map(
      (n) => layoutNode(
        n,
        // A text-form box leaves the span to the engine's `corner` metric.
        m.cells ? void 0 : shapeSpan(n.shape, n.w, n.h, sideways(flowDir(n.parent))),
        m.cells ? void 0 : n.vertex?.pin,
        n.vertex?.metadata
      )
    ),
    groups: groups.map((g) => {
      const padding = groupPadding(b, g.label.height > 0, titleRoom);
      const group = titleGroup({ id: g.id, padding }, g.label, titleAt);
      if (g.parent !== void 0) group.parent = g.parent;
      copyPlacement(group, g.flow.metadata);
      const d = layoutDir(g.flow.dir);
      if (d) group.direction = d;
      const algorithm = g.flow.metadata?.algorithm;
      if (typeof algorithm === "string") group.algorithm = algorithm;
      return group;
    }),
    edges: edges.map((e) => labelledEdge(b, e.id, e.source, e.target, e.label, e.edge.length ?? 1)),
    ...spacing,
    // Text output trims the empty margin, so in cells a margin would only eat into
    // `ascii.maxWidth` (D84): the profile's own (0) applies.
    diagramPadding: m.cells ? b.diagramPadding : fromPx(units, agentflowLength("diagramPadding"), "x", 0),
    routing: units.grid === void 0 ? curveRouting(m.curve) : "stepped",
    headRoom: b.headRoom,
    metrics: units.engine
  };
  if (units.grid !== void 0) graph.grid = units.grid;
  return graph;
}

// diagram-agentflow/src/layout/layout.ts
function layoutAgentflow(model, ctx) {
  const prepared = prepareAgentflow(model, ctx);
  const laid = (ctx.layout ?? layered)(prepared.graph);
  if (prepared.graph.grid !== void 0) return { ...laid, agentflow: prepared };
  return { ...laid, edges: endsOnOutlines(prepared, laid), agentflow: prepared };
}
function nextDistinctPoint(points, from, step) {
  const p = points[from];
  for (let i = from + step; i >= 0 && i < points.length; i += step) {
    const q = points[i];
    if (q.x !== p.x || q.y !== p.y) return q;
  }
  return void 0;
}
function endsOnOutlines(prepared, laid) {
  const ends = /* @__PURE__ */ new Map();
  const endOf = (id) => {
    if (ends.has(id)) return ends.get(id);
    const view = prepared.views.get(id);
    const node = laid.nodes.get(id);
    const group = laid.groups.get(id);
    let end;
    if (view && node) {
      const drawn = grownBox({ width: view.w, height: view.h }, node);
      end = {
        box: node,
        outline: shapeOutline(view.shape, drawn.width, drawn.height, prepared.geometry),
        frame: false
      };
    } else if (group) {
      end = { box: group, outline: frameOutline(group.width, group.height), frame: true };
    }
    ends.set(id, end);
    return end;
  };
  const onSide = AGENTFLOW_METRICS.onSide;
  const edges = /* @__PURE__ */ new Map();
  for (const e of prepared.edges) {
    const route = laid.edges.get(e.id);
    if (!route) continue;
    const source = endOf(e.source);
    const target = endOf(e.target);
    if (route.points.length < 2 || !source || !target) {
      edges.set(e.id, route);
      continue;
    }
    let points;
    if (e.source !== e.target && target.frame && within(source.box, target.box)) {
      points = memberToFrame(source, target.box, onSide);
    } else if (e.source !== e.target && source.frame && within(target.box, source.box)) {
      points = memberToFrame(target, source.box, onSide).reverse();
    } else {
      points = [...route.points];
      const last = points.length - 1;
      points[0] = endOnOutline(points[0], nextDistinctPoint(points, 0, 1), source, onSide);
      points[last] = endOnOutline(
        points[last],
        nextDistinctPoint(points, last, -1),
        target,
        onSide
      );
    }
    edges.set(e.id, { ...route, points });
  }
  for (const [id, route] of laid.edges) if (!edges.has(id)) edges.set(id, route);
  return edges;
}

export {
  detectAgentflow,
  parseAgentflow,
  agentflowConfigDefaults,
  TITLE_MARGIN_DEFAULTS,
  AGENTFLOW_METRICS,
  sharedShape,
  cornerRadius,
  layoutAgentflow
};
