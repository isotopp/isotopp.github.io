import "./chunk-2Z77URQ4.mjs";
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
  causeCount,
  ishikawaLabelSource,
  ishikawaLabels,
  plainLabel,
  plainTitle,
  sideOf
} from "./chunk-PYLC63LX.mjs";
import {
  StateLexer
} from "./chunk-IG4MSXUD.mjs";
import {
  configNumber,
  useMaxWidth
} from "./chunk-KES5AG7G.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  STOP2 as STOP,
  cook,
  kindSet,
  layoutLabel,
  openSvgRoot,
  syncTo
} from "./chunk-VWTZUDWZ.mjs";
import {
  LF,
  PERCENT,
  checkDepth,
  checkLimit,
  diagramStart,
  growRect,
  isSpace,
  isWord,
  preprocess,
  resolveLimits
} from "./chunk-MY6BSTRB.mjs";

// diagram-ishikawa/src/generated/config-defaults.ts
var ishikawaConfigDefaults = {
  "useMaxWidth": true,
  "diagramPadding": 20
};

// diagram-ishikawa/src/config.ts
var ISHIKAWA_CONFIG_DEFAULTS = ishikawaConfigDefaults;
function ishikawaLayoutConfig(section) {
  const padding = configNumber(section?.diagramPadding);
  return {
    diagramPadding: padding !== void 0 && padding >= 0 ? padding : ISHIKAWA_CONFIG_DEFAULTS.diagramPadding
  };
}
function ishikawaUseMaxWidth(section) {
  return useMaxWidth(section?.useMaxWidth, "boolean", ISHIKAWA_CONFIG_DEFAULTS.useMaxWidth);
}

// diagram-ishikawa/src/layout/geometry.ts
function pointsBox(points) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}
function boxUnion(boxes) {
  if (boxes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  return pointsBox(boxes.flatMap(corners));
}
var segmentBox = (s) => pointsBox(ends(s));
function quadBox(p0, c, p2) {
  const points = [p0, p2];
  for (const axis of ["x", "y"]) {
    const den = p0[axis] - 2 * c[axis] + p2[axis];
    if (den === 0) continue;
    const t = (p0[axis] - c[axis]) / den;
    if (t > 0 && t < 1) {
      const at = (a, b, d) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * d;
      points.push({ x: at(p0.x, c.x, p2.x), y: at(p0.y, c.y, p2.y) });
    }
  }
  return pointsBox(points);
}
var ends = (s) => [
  { x: s.x1, y: s.y1 },
  { x: s.x2, y: s.y2 }
];
var corners = (r) => [
  { x: r.x, y: r.y },
  { x: r.x + r.width, y: r.y + r.height }
];

// diagram-ishikawa/src/layout/metrics.ts
var ISHIKAWA_METRICS = {
  spineBase: 250,
  sidePool: 500,
  sideMin: 75,
  slotFactor: 2,
  leafFactor: 0.2,
  angle: 82 * Math.PI / 180,
  boneStub: 30,
  boneBase: 60,
  bonePerChild: 5,
  firstPairX: -20,
  labelOffset: 11,
  boxPadX: 20,
  boxPadY: 2,
  headMinWidth: 60,
  headMinHeight: 40,
  headPadX: 6,
  headPadY: 40,
  headLines: 2,
  headControl: 2.4,
  headTextNudge: 3,
  headFontSize: 14,
  headWeight: 600,
  labelWeight: 400,
  effectWrap: 110,
  subCauseWrap: 144,
  wrapReferenceSize: 16,
  arrowSize: 6,
  boneStroke: 2,
  subBoneStroke: 1,
  outlineStroke: 2
};

// diagram-ishikawa/src/layout/side.ts
var sign = (side) => side === "upper" ? -1 : 1;
var horizontal = (depth) => depth % 2 === 0;

// diagram-ishikawa/src/layout/layout.ts
var ignoreWarning = () => void 0;
var COS = Math.cos(ISHIKAWA_METRICS.angle);
var SIN = Math.sin(ISHIKAWA_METRICS.angle);
function layoutIshikawa(model, ctx) {
  return layout(model, ctx, true);
}
function layout(model, ctx, fix) {
  const { diagramPadding: padding } = ishikawaLayoutConfig(
    ctx.config.ishikawa
  );
  const family = ctx.theme.value("fontFamily");
  const fontSize = ctx.theme.number("fontSize");
  const fonts = {
    head: { family, size: ISHIKAWA_METRICS.headFontSize, weight: ISHIKAWA_METRICS.headWeight },
    label: { family, size: fontSize, weight: ISHIKAWA_METRICS.labelWeight }
  };
  const inline = ctx.inline ? { inline: ctx.inline } : {};
  const labels = { config: ctx.config, warn: ctx.warn ?? ignoreWarning, ...inline };
  const measure = (text, font, maxWidth) => {
    const source = ishikawaLabelSource(text, labels);
    return layoutLabel(source.text, font, maxWidth, ctx.measurer, {
      ...inline,
      ...source,
      keepWords: true,
      role: "node"
    });
  };
  const { effect, causes } = model;
  if (effect === void 0) {
    return {
      spineY: ISHIKAWA_METRICS.spineBase,
      pairs: [],
      sides: { upper: ISHIKAWA_METRICS.spineBase, lower: ISHIKAWA_METRICS.spineBase },
      fonts,
      padding,
      bounds: growRect(boxUnion([]), padding)
    };
  }
  const sides = sideLengths(causes, fontSize);
  const spineY = Math.max(sides.upper, ISHIKAWA_METRICS.spineBase);
  const headWrap = ISHIKAWA_METRICS.effectWrap * ISHIKAWA_METRICS.headFontSize / ISHIKAWA_METRICS.wrapReferenceSize;
  const head = placeHead(effect.ast, measure(effect.text, fonts.head, headWrap), spineY);
  const subLabels = {
    font: fonts.label,
    wrap: ISHIKAWA_METRICS.subCauseWrap * fontSize / ISHIKAWA_METRICS.wrapReferenceSize,
    measure
  };
  const pairs = [];
  let spineX = causes.length > 0 ? ISHIKAWA_METRICS.firstPairX : 0;
  for (let p = 0; p * 2 < causes.length; p++) {
    const members = [p * 2, p * 2 + 1].flatMap((index) => {
      const cause = causes[index];
      if (cause === void 0) return [];
      const side = sideOf(index);
      const text = measure(cause.text, fonts.label, Infinity);
      const start = { x: spineX, y: spineY };
      return [{ cause, index, side, ...causeBone(cause, side, sides[side], text, start, fix) }];
    });
    const over = fix ? overHead(members, head) : 0;
    const laid = members.map((member) => placeCause(shifted(member, -over), subLabels));
    spineX -= over;
    pairs.push({ x: spineX, causes: laid });
    let left = Infinity;
    for (const c of laid) {
      left = Math.min(left, c.label.x);
      for (const s of c.subCauses) left = Math.min(left, s.label.x);
    }
    spineX = left;
  }
  const spine = { x1: spineX, y1: spineY, x2: 0, y2: spineY, stroke: ISHIKAWA_METRICS.boneStroke };
  const drawing = { spine, head, pairs };
  return {
    spineY,
    ...drawing,
    sides,
    fonts,
    padding,
    bounds: growRect(boxUnion(drawnBoxes(drawing)), padding)
  };
}
function sideLengths(causes, fontSize) {
  const stats = { upper: { total: 0, max: 0 }, lower: { total: 0, max: 0 } };
  causes.forEach((cause, i) => {
    const side = stats[sideOf(i)];
    const n = causeCount(cause.causes);
    side.total += n;
    side.max = Math.max(side.max, n);
  });
  const total = stats.upper.total + stats.lower.total;
  const share = (n) => total > 0 ? Math.max(ISHIKAWA_METRICS.sideMin, ISHIKAWA_METRICS.sidePool * (n / total)) : ISHIKAWA_METRICS.spineBase;
  const slot = ISHIKAWA_METRICS.slotFactor * fontSize;
  return {
    upper: Math.max(share(stats.upper.total), stats.upper.max * slot),
    lower: Math.max(share(stats.lower.total), stats.lower.max * slot)
  };
}
function placeHead(ast, text, spineY) {
  const width = Math.max(ISHIKAWA_METRICS.headMinWidth, text.width + ISHIKAWA_METRICS.headPadX);
  const height = Math.max(ISHIKAWA_METRICS.headMinHeight, text.height * ISHIKAWA_METRICS.headLines + ISHIKAWA_METRICS.headPadY);
  return {
    ast,
    x: 0,
    y: spineY,
    width,
    height,
    top: { x: 0, y: spineY - height / 2 },
    bottom: { x: 0, y: spineY + height / 2 },
    control: { x: width * ISHIKAWA_METRICS.headControl, y: spineY },
    stroke: ISHIKAWA_METRICS.outlineStroke,
    label: {
      x: (width - text.width) / 2 + ISHIKAWA_METRICS.headTextNudge,
      y: spineY - text.height / 2,
      width: text.width,
      height: text.height,
      text,
      anchor: { x: width / 2 + ISHIKAWA_METRICS.headTextNudge, y: spineY }
    }
  };
}
function placeLabel(text, kind, anchor) {
  const { width, height } = text;
  const extra = Math.max(0, height - text.lineHeight) / 2;
  let x = anchor.x - width;
  let y = anchor.y - height / 2;
  if (kind === "cause") x = anchor.x - width / 2;
  else if (kind === "up") y = anchor.y - extra - text.baseline;
  else if (kind === "down") y = anchor.y - extra;
  return { x, y, width, height, text, anchor };
}
function arrowOf(s, stroke) {
  const tip = { x: s.x1, y: s.y1 };
  const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
  if (len === 0) return { tip, left: tip, right: tip };
  const size = ISHIKAWA_METRICS.arrowSize * stroke;
  const ux = (s.x2 - s.x1) / len;
  const uy = (s.y2 - s.y1) / len;
  const base = { x: tip.x + ux * size, y: tip.y + uy * size };
  const px = -uy * size / 2;
  const py = ux * size / 2;
  return {
    tip,
    left: { x: base.x + px, y: base.y + py },
    right: { x: base.x - px, y: base.y - py }
  };
}
function bone(s, depth, side, stroke) {
  return { ...s, depth, side, stroke, arrow: arrowOf(s, stroke) };
}
function causeBone(cause, side, length, text, start, fix) {
  const dir = sign(side);
  const v12Len = length * (cause.causes.length > 0 ? 1 : ISHIKAWA_METRICS.leafFactor);
  const clear = (text.height / 2 + ISHIKAWA_METRICS.boxPadY - ISHIKAWA_METRICS.labelOffset) / SIN;
  const lineLen = fix ? Math.max(v12Len, clear) : v12Len;
  const dy = SIN * lineLen * dir;
  const seg = { x1: start.x, y1: start.y, x2: start.x - COS * lineLen, y2: start.y + dy };
  const label2 = placeLabel(text, "cause", { x: seg.x2, y: seg.y2 + ISHIKAWA_METRICS.labelOffset * dir });
  const box = {
    x: label2.x - ISHIKAWA_METRICS.boxPadX,
    y: label2.y - ISHIKAWA_METRICS.boxPadY,
    width: label2.width + 2 * ISHIKAWA_METRICS.boxPadX,
    height: label2.height + 2 * ISHIKAWA_METRICS.boxPadY
  };
  return { seg, dy, label: label2, box };
}
function overHead(members, head) {
  let over = 0;
  for (const { box } of members) {
    if (box.y < head.bottom.y && box.y + box.height > head.top.y) {
      over = Math.max(over, box.x + box.width - head.x);
    }
  }
  return over;
}
function shifted(member, dx) {
  if (dx === 0) return member;
  const { seg, label: label2, box } = member;
  return {
    ...member,
    seg: { ...seg, x1: seg.x1 + dx, x2: seg.x2 + dx },
    label: { ...label2, x: label2.x + dx, anchor: { ...label2.anchor, x: label2.anchor.x + dx } },
    box: { ...box, x: box.x + dx }
  };
}
function flatten(cause, side) {
  const entries = [];
  const slots = [];
  let next = 0;
  const ordered = (nodes) => side === "upper" ? [...nodes].reverse() : nodes;
  const stack = [
    { nodes: ordered(cause.causes), at: 0, owner: void 0, ownerAst: cause.ast, depth: 2 }
  ];
  while (stack.length > 0) {
    const list = stack[stack.length - 1];
    const child = list.nodes[list.at++];
    if (child === void 0) {
      stack.pop();
      if (horizontal(list.depth) && list.owner !== void 0) slots[list.owner] = next++;
      continue;
    }
    const index = entries.length;
    entries.push({ cause: child, depth: list.depth, parent: list.owner, parentAst: list.ownerAst });
    const flat = horizontal(list.depth);
    if (flat) slots[index] = next++;
    if (child.causes.length > 0) {
      stack.push({
        nodes: ordered(child.causes),
        at: 0,
        owner: index,
        ownerAst: child.ast,
        depth: list.depth + 1
      });
    } else if (!flat) slots[index] = next++;
  }
  return { entries, slots };
}
function placeCause(member, labels) {
  const { cause, index, side, seg, dy, label: label2, box } = member;
  const dir = sign(side);
  const { entries, slots } = flatten(cause, side);
  const slotY = (slot) => seg.y1 + dy * ((slot + 1) / (entries.length + 1));
  const causeParent = { seg, childCount: cause.causes.length, placed: 0 };
  const parents = /* @__PURE__ */ new Map();
  const oddKind = side === "upper" ? "up" : "down";
  const subCauses = entries.map((entry, i) => {
    const slot = slots[i];
    const y = slotY(slot);
    const parent = entry.parent === void 0 ? causeParent : parents.get(entry.parent);
    const from = parent.seg;
    const childCount = entry.cause.causes.length;
    let sub;
    let kind;
    if (horizontal(entry.depth)) {
      const reachY = from.y2 - from.y1;
      const x0 = lerp(from.x1, from.x2, reachY !== 0 ? (y - from.y1) / reachY : 1 / 2);
      const len = childCount > 0 ? ISHIKAWA_METRICS.boneBase + childCount * ISHIKAWA_METRICS.bonePerChild : ISHIKAWA_METRICS.boneStub;
      sub = { x1: x0, y1: y, x2: x0 - len, y2: y };
      kind = "align";
    } else {
      const nth = parent.placed++;
      const x0 = lerp(from.x1, from.x2, (parent.childCount - nth) / (parent.childCount + 1));
      sub = { x1: x0, y1: from.y1, x2: x0 - COS * ((y - from.y1) / (SIN * dir)), y2: y };
      kind = oddKind;
    }
    if (childCount > 0) parents.set(i, { seg: sub, childCount, placed: 0 });
    const text = labels.measure(entry.cause.text, labels.font, labels.wrap);
    return {
      ast: entry.cause.ast,
      parent: entry.parentAst,
      depth: entry.depth,
      kind,
      slot,
      bone: bone(sub, entry.depth, side, ISHIKAWA_METRICS.subBoneStroke),
      label: placeLabel(text, kind, { x: sub.x2, y })
    };
  });
  return {
    ast: cause.ast,
    index,
    side,
    bone: bone(seg, 1, side, ISHIKAWA_METRICS.boneStroke),
    label: label2,
    box,
    boxStroke: ISHIKAWA_METRICS.outlineStroke,
    subCauses
  };
}
var lerp = (a, b, t) => a + (b - a) * t;
function drawnBoxes(drawing) {
  const { spine, head, pairs } = drawing;
  const out = [growRect(segmentBox(spine), spine.stroke / 2)];
  out.push(growRect(quadBox(head.bottom, head.control, head.top), head.stroke / 2), head.label);
  const boneBoxes = (b) => [
    growRect(segmentBox(b), b.stroke / 2),
    pointsBox([b.arrow.tip, b.arrow.left, b.arrow.right])
  ];
  for (const pair of pairs) {
    for (const c of pair.causes) {
      out.push(...boneBoxes(c.bone), growRect(c.box, c.boxStroke / 2), c.label);
      for (const s of c.subCauses) out.push(...boneBoxes(s.bone), s.label);
    }
  }
  return out;
}

// diagram-ishikawa/src/parser/keywords.ts
var KEYWORDS = ["ishikawa", "ishikawa-beta"];
var LONGEST_FIRST = [...KEYWORDS].sort((a, b) => b.length - a.length);
var lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
function keywordAt(text, at, end = text.length) {
  for (const word of LONGEST_FIRST) {
    const after = at + word.length;
    if (after > end || isWord(text.charCodeAt(after))) continue;
    let same = 0;
    while (same < word.length && lower(text.charCodeAt(at + same)) === word.charCodeAt(same))
      same++;
    if (same === word.length) return word.length;
  }
  return 0;
}
var KEYWORD_REWORD = "reword the line, as in `The ishikawa way`";

// diagram-ishikawa/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /**
   * `ishikawa-beta` or `ishikawa` (case-insensitive, ASCII letters only, then `\b`), wherever a
   * token starts: on the header line and at a line start inside the document alike.
   */
  Ishikawa: F,
  /**
   * `\s*%%.*`: a `%%` comment v12's comment removal left (one after other text on the header
   * line, a bare `%%` line), with the blanks and line breaks before it; `.` stops at a line end.
   */
  CommentLine: F + 1,
  /** `[\s]+[\n]`: a blank run through its last line break (a line break not first in it). */
  SpaceLine: F + 2,
  /** `[\s]+` with no line break: a line's indent, or the blanks after the keyword. */
  SpaceList: F + 3,
  /** `[^\n]+`: the rest of the line, inline `%%` and U+2028/U+2029 included. */
  Text: F + 4,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
  Eof: F + 5
};
var JISON_NAMES = {
  [T.Ishikawa]: "ISHIKAWA",
  [T.CommentLine]: "SPACELINE",
  [T.SpaceLine]: "SPACELINE",
  [T.SpaceList]: "SPACELIST",
  [T.Text]: "TEXT",
  [T.Eof]: "EOF",
  [Kind.Newline]: "NL"
};

// diagram-ishikawa/src/parser/lexer.ts
var OPTIONS = { charsPerToken: 8, crlf: "fold", dropSpace: true };
function lex(src, from, view) {
  const tokens = new IshikawaLexer(src, from, view, OPTIONS).run();
  return {
    tokens,
    text: (j) => cook(src, tokens.start[j] ?? 0, tokens.end[j] ?? 0, view)
  };
}
var IshikawaLexer = class extends StateLexer {
  /** The next LF at or after the last {@link lineEnd} lookup (-2: not looked up). */
  nextLf = -2;
  run() {
    const { text, n } = this;
    const textEnd = this.len;
    this.trim();
    while (this.p < n) this.step(text.charCodeAt(this.p));
    this.emit(T.Eof, textEnd, textEnd);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
  // --- Scans --------------------------------------------------------------------------------
  /** The first LF at or after `q` (the appended one at the latest), as {@link dotEnd} keeps it. */
  lineEnd(q) {
    if (this.nextLf < q) this.nextLf = this.text.indexOf("\n", q);
    return this.nextLf;
  }
  // --- Rules --------------------------------------------------------------------------------
  /** The first rule of `ishikawa.jison` that matches at `p`, written as its token. */
  step(c) {
    const { text: input, p } = this;
    const blankEnd = isSpace(c) ? this.spaces(p) : p;
    if (input.charCodeAt(blankEnd) === PERCENT && input.charCodeAt(blankEnd + 1) === PERCENT) {
      this.emit(T.CommentLine, p, this.dotEnd(blankEnd + 2));
      return;
    }
    const keywordLength = lower(c) === 105 ? keywordAt(input, p, this.n) : 0;
    if (keywordLength > 0) {
      this.emit(T.Ishikawa, p, p + keywordLength);
      return;
    }
    if (blankEnd > p) {
      let lastLf = blankEnd - 1;
      while (lastLf > p && input.charCodeAt(lastLf) !== LF) lastLf--;
      if (lastLf > p) {
        this.emit(T.SpaceLine, p, lastLf + 1);
        return;
      }
      if (c === LF) {
        this.emit(Kind.Newline, p, p + 1);
        return;
      }
      this.emit(T.SpaceList, p, blankEnd);
      return;
    }
    this.emit(T.Text, p, this.lineEnd(p));
  }
};

// diagram-ishikawa/src/codes.ts
var ISHIKAWA_EMPTY = "ISHIKAWA_EMPTY";
var ISHIKAWA_INDENT_CLAMPED = "ISHIKAWA_INDENT_CLAMPED";

// diagram-ishikawa/src/parser/ast-ids.ts
var EFFECT_ID = "effect";
var CAUSE = "cause:";
var causeId = (parent, n) => parent === EFFECT_ID ? `${CAUSE}${n}` : `${parent}.${n}`;

// diagram-ishikawa/src/parser/parser.ts
var BLANK_LINE_KINDS = [T.SpaceLine, T.CommentLine];
var BLANK_LINES = kindSet(...BLANK_LINE_KINDS);
var STATEMENT_KINDS = [T.SpaceList, T.Text, ...BLANK_LINE_KINDS];
var STOP_KINDS = [Kind.Newline, T.Eof, ...BLANK_LINE_KINDS];
var STOPS = kindSet(...STOP_KINDS);
var AFTER_INDENT = kindSet(T.Text, T.Ishikawa);
var PROBE_FOLLOWS = kindSet(T.SpaceList, T.SpaceLine);
var HEADER = KEYWORDS.map((k) => `\`${k}\``);
var LINE = ["a line of text: the effect or a cause"];
var LINE_BREAK = ["a line break"];
var HEADER_HINT = "an Ishikawa diagram starts with `ishikawa` or `ishikawa-beta`";
var KEYWORD_HINT = `a line may not start with the keyword: \`ishikawa\` starts the diagram and comes only once; ${KEYWORD_REWORD}`;
var EMPTY_HEADER_HINT = "end the header line with a line break, then write the effect";
var PAIRS_HINT = "remove a blank or comment line above it, or add one: mermaid@12 reads the blank and comment lines between two lines in pairs (blank lines in a row count as one), and rejects a line here";
var SEPARATOR_HINT = "a comment ends at a line separator (U+2028 or U+2029), and the text after it may not follow on that line; start it on a line of its own";
var CLAMP_NAMED = 10;
var quote = (text) => text.length > 24 ? `\`${text.slice(0, 24)}\u2026\`` : `\`${text}\``;
function parseIshikawa(src, options = {}) {
  return new IshikawaParser(src, options).parse();
}
var IshikawaParser = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
    this.pre = pre;
    this.probe = probe;
    probe?.lexed(probe.offset, probe.offset, "INITIAL");
    this.lexed = lex(src, pre.bodyStart, bodySourceView(src, pre));
    this.c = tokenCursor(this.lexed.tokens, probe);
  }
  pre;
  lexed;
  st = new ParseState();
  c;
  /** Probe mode only (R-LANG-7). */
  probe;
  children = [];
  headerRange;
  effect;
  causes = [];
  /** v12's stack; the effect at the bottom once read. */
  stack = [];
  /** v12's `baseLevel`: the first cause's indent. */
  baseline;
  /** Causes indented less than the baseline (`ISHIKAWA_INDENT_CLAMPED`). */
  clamped = [];
  /** Each cause's depth in the tree (1 for a top-level one), for the depth cap (R-SEC-5). */
  depths = [];
  /** The end of the last line of text read, where the open causes' spans end. */
  lastEnd = 0;
  parse() {
    this.start();
    this.document();
    const open = this.stack[1];
    if (open?.span) this.st.endStatement(open.span, this.lastEnd);
    this.warnings();
    const { st, pre, src } = this;
    checkDepth(st.diagnostics, this.depths, this.options.maxDepth);
    st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const title = pre.frontMatter?.title;
    const model = {
      ...this.effect ? { effect: this.effect } : {},
      causes: this.causes,
      ...title ? { title } : {},
      warnings: parseWarnings(st)
    };
    return finishDocument(
      st,
      model,
      { start: pre.bodyStart, end: src.length, children: this.children },
      this.lexed.tokens,
      this.options,
      this.probe
    );
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's parser read it (`Lexed.text`). */
  raw(j = this.c.pos) {
    return this.lexed.text(j);
  }
  /** The source range of token `j` without the blanks at either end. */
  trimmed(j) {
    let { start, end } = tokenRange(this.c.tokens, j);
    const { src } = this;
    while (start < end && /\s/.test(src.charAt(start))) start++;
    while (end > start && /\s/.test(src.charAt(end - 1))) end--;
    return { start, end };
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** The kind of the token an error message names: the current one, or the one after blanks. */
  namedKind() {
    const { c } = this;
    return c.kind === T.SpaceList && AFTER_INDENT[c.peek()] ? c.peek() : c.kind;
  }
  /**
   * Where an error is and how its message names it: the current token, or the text or keyword
   * after blanks (past any trivia between, as the cursor skips it). The cursor stays.
   */
  named() {
    const { c } = this;
    const at = c.pos;
    if (c.kind === T.SpaceList && AFTER_INDENT[c.peek()]) c.next();
    const named = { range: c.range, found: this.found(c.pos) };
    c.pos = at;
    return named;
  }
  /** How an error message names token `j`. */
  found(j) {
    const k = this.c.tokens.kind[j] ?? Kind.EOF;
    const r = tokenRange(this.c.tokens, j);
    if (k === Kind.EOF || k === T.Eof || r.start === r.end) return "the end of the text";
    if (k === Kind.Newline) return "a line break";
    if (k === T.CommentLine) return "a comment";
    if (k === T.SpaceLine) return "a blank line";
    const text = this.raw(j).trim();
    return text === "" ? "blanks" : quote(text);
  }
  /** Report what was found where `names` were expected, with a hint. */
  report(names, hint) {
    const { range, found } = this.named();
    this.st.diagnostics.unexpected("UNEXPECTED", range, names, found, void 0, hint);
  }
  /** Report, then stop the statement. */
  fail(names, hint) {
    this.report(names, hint);
    throw STOP;
  }
  /** Skip to the next statement after an error (R-PARSE-4): the next line break, and past it. */
  recover() {
    syncTo(this.c, STOPS);
    this.separator();
  }
  // ---- grammar ------------------------------------------------------------------------
  /** `start`: blank and comment lines, then the keyword and an optional line break. */
  start() {
    const { c } = this;
    c.tested(BLANK_LINE_KINDS);
    if (BLANK_LINES[c.kind]) {
      c.next();
      while (BLANK_LINES[c.kind] || c.kind === Kind.Newline) c.next();
    }
    if (!c.at(T.Ishikawa)) {
      this.report(HEADER, HEADER_HINT);
      while (c.kind === Kind.Newline || c.kind === T.Eof) c.next();
      return;
    }
    this.headerRange = c.range;
    this.st.statement("header", c.range);
    c.next();
    c.eat(Kind.Newline);
  }
  /** `document`: statements, each followed by a separator, to the end; at least one. */
  document() {
    const { c } = this;
    let first = this.headerRange !== void 0;
    while (first || c.kind !== Kind.EOF) {
      first = false;
      try {
        this.stop(this.statement());
      } catch (error) {
        if (error !== STOP) throw error;
        this.recover();
      }
    }
  }
  /** `statement`: an indent and an optional line of text, a line of text, or a blank line. */
  statement() {
    const { c } = this;
    c.tested(STATEMENT_KINDS);
    const k = c.kind;
    if (k === T.SpaceList) {
      const indent = this.raw(c.next()).length;
      if (!c.at(T.Text)) return "indent";
      this.line(indent);
      return "line";
    }
    if (k === T.Text) {
      this.line(0);
      return "line";
    }
    if (BLANK_LINES[k]) {
      c.next();
      return k === T.CommentLine ? "comment" : "blank";
    }
    if (k === T.Ishikawa) this.fail(LINE, KEYWORD_HINT);
    this.fail(LINE, this.headerRange ? EMPTY_HEADER_HINT : void 0);
  }
  /**
   * `stop` after a statement that read `read`: a line break, the end, or a blank or comment
   * line; then line breaks.
   */
  stop(read) {
    const { c } = this;
    c.tested(STOP_KINDS);
    if (STOPS[c.kind]) {
      this.separator();
      return;
    }
    if (this.namedKind() === T.Ishikawa) this.fail(LINE, KEYWORD_HINT);
    if (read === "blank" || read === "comment") {
      this.report(LINE_BREAK, read === "comment" ? SEPARATOR_HINT : PAIRS_HINT);
      this.probe?.freeze();
      return;
    }
    this.fail(LINE_BREAK);
  }
  /** The separator at the cursor (one of `stop`'s), then line breaks and the end. */
  separator() {
    const { c } = this;
    if (c.kind === Kind.EOF) return;
    c.next();
    while (c.kind === Kind.Newline || c.kind === T.Eof) c.next();
  }
  // ---- model --------------------------------------------------------------------------
  /** The line of text at the cursor, indented `indent`: v12's `addNode(indent, text.trim())`. */
  line(indent) {
    const j = this.c.next();
    const text = this.raw(j).trim();
    const range = this.trimmed(j);
    const before = this.lastEnd;
    this.lastEnd = range.end;
    if (!this.effect) {
      this.effect = { ast: EFFECT_ID, text, range };
      this.children.push({ id: EFFECT_ID, type: "Effect", range, text, indent });
      this.st.statement("effect", range);
      this.stack.push({ level: 0, causes: this.causes, ast: EFFECT_ID, span: void 0 });
      return;
    }
    this.baseline ??= indent;
    const level = Math.max(1, indent - this.baseline + 1);
    const { stack, st } = this;
    for (let top = stack[stack.length - 1]; stack.length > 1 && top && top.level >= level; ) {
      stack.pop();
      if (top.span) st.endStatement(top.span, before);
      top = stack[stack.length - 1];
    }
    const parent = stack[stack.length - 1];
    const ast = causeId(parent.ast, parent.causes.length + 1);
    const cause = { ast, text, level, range, causes: [] };
    parent.causes.push(cause);
    if (indent < this.baseline) this.clamped.push(cause);
    this.children.push({ id: ast, type: "Cause", range, text, indent, level });
    this.depths.push({ depth: stack.length, range });
    checkLimit(
      st.diagnostics,
      "maxNodes",
      this.depths.length,
      this.options.maxNodes,
      "causes",
      range
    );
    st.symbol(text, "cause", range, "def");
    const span = st.beginStatement("cause", range.start);
    stack.push({ level, causes: cause.causes, ast, span });
  }
  /** The D496 warnings. */
  warnings() {
    const d = this.st.diagnostics;
    const header = this.headerRange;
    if (!this.effect && !d.hasErrors) {
      const at = header ?? { start: this.pre.bodyStart, end: this.pre.bodyStart };
      const keyword = header ? this.src.slice(header.start, header.end) : "ishikawa-beta";
      d.warning(
        ISHIKAWA_EMPTY,
        `The diagram has no effect, so nothing is drawn. Write the effect on the line after \`${keyword}\`.`,
        at
      );
    }
    const { clamped } = this;
    const first = clamped[0];
    const baseline = this.causes[0];
    if (!first || !baseline) return;
    const shown = (c) => quote(c.text);
    const baselineRelated = {
      message: `First cause (${shown(baseline)}) sets the baseline indentation.`,
      range: baseline.range
    };
    if (this.options.clampPerCause) {
      for (const c of clamped) {
        d.add(
          "info",
          ISHIKAWA_INDENT_CLAMPED,
          `Indented less than the first cause (${shown(baseline)}), so read as a top-level cause. Indent it at least as deep as the first cause to nest it.`,
          c.range,
          { related: [baselineRelated] }
        );
      }
      return;
    }
    const named = clamped.slice(0, CLAMP_NAMED).map(shown);
    const more = clamped.length - named.length;
    const list = named.join(", ") + (more > 0 ? `, and ${more} more` : "");
    const message = clamped.length === 1 ? `A cause is indented less than the first cause (${shown(baseline)}), so it is read as a top-level cause: ${list}. Indent it at least as deep as the first cause to nest it.` : `${clamped.length} causes are indented less than the first cause (${shown(baseline)}), so they are read as top-level causes: ${list}. Indent them at least as deep as the first cause to nest them.`;
    const related = [
      ...clamped.map((c) => ({
        message: `${shown(c)} is indented less than the first cause, so it is a top-level cause.`,
        range: c.range
      })),
      baselineRelated
    ];
    d.warning(ISHIKAWA_INDENT_CLAMPED, message, first.range, { related });
  }
};

// diagram-ishikawa/src/parser/detect.ts
var HEADER2 = /^ishikawa(?:-beta)?\b/i;
var HEADER_SPAN = "ishikawa-beta".length + 1;
function detectIshikawa(src, pre = preprocess(src)) {
  const at = diagramStart(src, pre);
  return HEADER2.test(src.slice(at, at + HEADER_SPAN));
}

// diagram-ishikawa/src/render/render.ts
function renderIshikawa(model, layout2, ctx, w) {
  const paint = paints(ctx.theme);
  const scene = { w, layout: layout2, paint };
  openRoot(model, scene, ctx);
  if (layout2.head) {
    w.open("g", { class: "ishikawa" });
    if (layout2.spine) drawSpine(scene, layout2.spine, layout2.head);
    drawHead(scene, layout2.head);
    for (const pair of layout2.pairs) drawPair(scene, pair);
    w.close();
  }
  w.close();
}
function paints(theme) {
  return {
    line: theme.color("lineColor"),
    fill: theme.color("mainBkg"),
    text: theme.color("textColor")
  };
}
function drawSpine(scene, spine, head) {
  drawLine(scene, spine, "ishikawa-spine", head.ast);
}
function drawLine({ w, paint }, line, cls, id) {
  w.outline("edge", "line", {
    class: cls,
    "data-id": id,
    x1: line.x1,
    y1: line.y1,
    x2: line.x2,
    y2: line.y2,
    fill: "none",
    stroke: paint.line,
    "stroke-width": line.stroke
  });
}
function drawHead({ w, layout: layout2, paint }, head) {
  w.open("g", { class: "ishikawa-head-group", "data-ast": head.ast });
  const { top, bottom, control } = head;
  w.outline("node", "path", {
    class: "ishikawa-head",
    d: w.path().moveTo(top.x, top.y).lineTo(bottom.x, bottom.y).quadTo(control.x, control.y, top.x, top.y).close().done(),
    fill: paint.fill,
    stroke: paint.line,
    "stroke-width": head.stroke
  });
  label(w, head.label, {
    class: "ishikawa-head-label",
    "data-id": head.ast,
    fill: paint.text,
    "font-size": layout2.fonts.head.size,
    "font-weight": String(layout2.fonts.head.weight)
  });
  w.close();
}
function drawPair(scene, pair) {
  scene.w.open("g", { class: "ishikawa-pair" });
  for (const cause of pair.causes) drawCause(scene, cause);
  scene.w.close();
}
function drawCause(scene, cause) {
  const { w, layout: layout2, paint } = scene;
  drawBone(scene, cause.bone, "ishikawa-branch", cause.ast);
  w.open("g", { class: "ishikawa-label-group", "data-ast": cause.ast });
  w.outline("node", "rect", {
    class: "ishikawa-label-box",
    x: cause.box.x,
    y: cause.box.y,
    width: cause.box.width,
    height: cause.box.height,
    fill: paint.fill,
    stroke: paint.line,
    "stroke-width": cause.boxStroke
  });
  label(w, cause.label, {
    class: "ishikawa-label cause",
    "data-id": cause.ast,
    fill: paint.text,
    "font-size": layout2.fonts.label.size
  });
  w.close();
  for (const sub of cause.subCauses) drawSubCause(scene, sub);
}
function drawSubCause(scene, sub) {
  const { w, layout: layout2, paint } = scene;
  w.open("g", { class: "ishikawa-sub-group", "data-ast": sub.ast });
  drawBone(scene, sub.bone, "ishikawa-sub-branch", sub.ast);
  label(
    w,
    sub.label,
    {
      class: `ishikawa-label ${sub.kind}`,
      "data-id": sub.ast,
      fill: paint.text,
      "font-size": layout2.fonts.label.size
    },
    endAligned(sub.label.text)
  );
  w.close();
}
function drawBone(scene, bone2, cls, ast) {
  const { w, paint } = scene;
  drawLine(scene, bone2, cls, ast);
  const { tip, left, right } = bone2.arrow;
  if (tip.x === left.x && tip.y === left.y) return;
  w.leaf("path", {
    class: "ishikawa-arrow",
    "data-id": ast,
    d: w.path().moveTo(tip.x, tip.y).lineTo(left.x, left.y).lineTo(right.x, right.y).close().done(),
    fill: paint.line
  });
}
function endAligned(text) {
  return {
    ...text,
    left: true,
    indents: text.widths.map((width, i) => (text.indents[i] ?? 0) + text.width - width)
  };
}
function label(w, p, attrs, box = p.text) {
  w.label(box, p.x + p.width / 2, p.y + p.height / 2, attrs);
}
function openRoot(model, { w, layout: layout2 }, ctx) {
  const { theme, config } = ctx;
  const maxWidth = ishikawaUseMaxWidth(
    config.ishikawa
  );
  const title = plainTitle(model.title) ?? (layout2.head && plainLabel(layout2.head.label.text.lines));
  const font = theme.font();
  openSvgRoot(w, ctx, {
    name: "ishikawa",
    viewBox: layout2.bounds,
    maxWidth,
    title,
    attrs: { "font-family": font }
  });
}

// diagram-ishikawa/src/plugin.ts
var ishikawa = {
  id: "ishikawa",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: ishikawaConfigDefaults,
  detector: (text) => detectIshikawa(text),
  parse: (text, ctx) => {
    const { maxNodes, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
    return parseIshikawa(text, { preprocessed: ctx.preprocessed, maxNodes, maxDepth });
  },
  labels: ishikawaLabels,
  layout: (model, ctx) => layoutIshikawa(model, ctx),
  render: (model, layout2, ctx, w) => renderIshikawa(model, layout2, ctx, w)
};
export {
  ishikawa as default,
  ishikawa
};
