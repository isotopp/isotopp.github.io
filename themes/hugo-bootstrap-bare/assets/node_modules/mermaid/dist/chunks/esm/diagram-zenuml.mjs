import {
  parsePreamble,
  tokenCursor
} from "./chunk-STYQ76WO.mjs";
import {
  accDescrValue,
  accTitleValue
} from "./chunk-DVTCHOR2.mjs";
import {
  mentionId,
  parseWarnings
} from "./chunk-JDRM4BCB.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import {
  configNumber
} from "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  ParseState,
  STOP,
  TokenWriter,
  centreX,
  centreY,
  checkStyle,
  codePointEnd,
  foundText,
  idEscaper,
  isHex,
  isUnicodeLetter,
  kindSet,
  layoutLabel,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  AT,
  BACKSLASH,
  BANG,
  COLON,
  COMMA,
  CR,
  DASH,
  DEFAULT_LIMITS,
  DOT,
  DQUOTE,
  EQUALS,
  GT,
  HASH,
  LBRACE,
  LF,
  LIMIT_CODES,
  LPAREN,
  LT,
  LimitError,
  PERCENT,
  PLUS,
  RBRACE,
  RPAREN,
  SEMI,
  SLASH,
  SPACE,
  STAR,
  Style,
  TAB,
  UNDERSCORE,
  checkColor,
  checkCssColor,
  checkFilter,
  checkLimit,
  composite,
  contrastRatio,
  diagramStart,
  firstPartyDetects,
  fromPx,
  isBlank,
  isDigit,
  isLetter,
  lineEnd,
  newlineAt,
  parseColor,
  pathBuilder,
  preprocess,
  resolveLimits,
  rotate,
  scale,
  scanWhile,
  transforms,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-zenuml/src/codes.ts
var ZENUML_INVALID_GROUP_COLOR = "ZENUML_INVALID_GROUP_COLOR";
var ZENUML_PARSE = "ZENUML_PARSE";
var ZENUML_UNCLOSED_BLOCK = "ZENUML_UNCLOSED_BLOCK";
var ZENUML_INCOMPLETE = "ZENUML_INCOMPLETE";
var ZENUML_UNEXPECTED_CLOSER = "ZENUML_UNEXPECTED_CLOSER";
var ZENUML_DUPLICATE_STARTER = "ZENUML_DUPLICATE_STARTER";
var ZENUML_INVALID_WIDTH = "ZENUML_INVALID_WIDTH";

// diagram-zenuml/src/labels.ts
function pushIfPresent(out, value) {
  if (value !== void 0 && value !== "") out.push(value);
}
function collectStatement(out, stmt) {
  pushIfPresent(out, stmt.comment);
  if (stmt.kind === "sync" || stmt.kind === "create") {
    pushIfPresent(out, stmt.assigneeType);
    pushIfPresent(out, stmt.assignee);
    if (stmt.kind === "sync") pushIfPresent(out, stmt.method);
    pushIfPresent(out, stmt.args);
    collectStatements(out, stmt.statements);
    return;
  }
  if (stmt.kind === "fragment") {
    pushIfPresent(out, stmt.label);
    for (const section of stmt.sections) {
      pushIfPresent(out, section.label);
      collectStatements(out, section.statements);
    }
    return;
  }
  pushIfPresent(out, stmt.label);
}
function collectStatements(out, statements) {
  for (const stmt of statements) collectStatement(out, stmt);
}
function zenumlLabels(model) {
  const out = [];
  pushIfPresent(out, model.title);
  for (const p of model.participants) {
    pushIfPresent(out, p.label);
    pushIfPresent(out, p.stereotype);
  }
  for (const g of model.groups) {
    pushIfPresent(out, g.label);
  }
  collectStatements(out, model.statements);
  return out;
}

// diagram-zenuml/src/emoji.ts
var EMOJI = {
  check: "\u2705",
  x: "\u274C",
  warning: "\u26A0\uFE0F",
  exclamation: "\u2757",
  question: "\u2753",
  bulb: "\u{1F4A1}",
  eyes: "\u{1F440}",
  rocket: "\u{1F680}",
  fire: "\u{1F525}",
  zap: "\u26A1",
  boom: "\u{1F4A5}",
  sparkles: "\u2728",
  tada: "\u{1F389}",
  confetti_ball: "\u{1F38A}",
  lock: "\u{1F512}",
  unlock: "\u{1F513}",
  key: "\u{1F511}",
  gear: "\u2699\uFE0F",
  hammer: "\u{1F528}",
  wrench: "\u{1F527}",
  package: "\u{1F4E6}",
  email: "\u{1F4E7}",
  link: "\u{1F517}",
  clipboard: "\u{1F4CB}",
  bookmark: "\u{1F516}",
  speech_balloon: "\u{1F4AC}",
  thought_balloon: "\u{1F4AD}",
  bell: "\u{1F514}",
  megaphone: "\u{1F4E3}",
  cloud: "\u2601\uFE0F",
  sun: "\u2600\uFE0F",
  star: "\u2B50",
  globe: "\u{1F310}",
  arrow_right: "\u27A1\uFE0F",
  arrow_left: "\u2B05\uFE0F",
  arrow_up: "\u2B06\uFE0F",
  arrow_down: "\u2B07\uFE0F",
  wave: "\u{1F44B}",
  thumbsup: "\u{1F44D}",
  thumbsdown: "\u{1F44E}",
  computer: "\u{1F4BB}",
  iphone: "\u{1F4F1}",
  robot: "\u{1F916}",
  bug: "\u{1F41B}",
  database: "\u{1F5C4}\uFE0F",
  server: "\u{1F5A5}\uFE0F",
  api: "\u{1F50C}",
  gateway: "\u{1F6AA}",
  queue: "\u{1F4EC}",
  cache: "\u26A1",
  service: "\u2699\uFE0F",
  processor: "\u{1F504}",
  store: "\u{1F3EA}",
  worker: "\u{1F477}",
  container: "\u{1F4E6}",
  network: "\u{1F310}",
  chart: "\u{1F4CA}",
  chart_with_upwards_trend: "\u{1F4C8}",
  chart_with_downwards_trend: "\u{1F4C9}",
  inbox_tray: "\u{1F4E5}",
  outbox_tray: "\u{1F4E4}",
  file_folder: "\u{1F4C1}",
  hourglass: "\u23F3",
  clock: "\u{1F550}",
  stopwatch: "\u23F1\uFE0F",
  heavy_check_mark: "\u2714\uFE0F",
  heavy_multiplication_x: "\u2716\uFE0F",
  red: "\u{1F534}",
  red_circle: "\u{1F534}",
  green_circle: "\u{1F7E2}",
  blue_circle: "\u{1F535}",
  white_circle: "\u26AA",
  black_circle: "\u26AB",
  heart: "\u2764\uFE0F",
  shield: "\u{1F6E1}\uFE0F",
  coffee: "\u2615",
  pizza: "\u{1F355}",
  car: "\u{1F697}",
  bus: "\u{1F68C}",
  airplane: "\u2708\uFE0F",
  ship: "\u{1F6A2}",
  floppy_disk: "\u{1F4BE}",
  cd: "\u{1F4BF}",
  satellite: "\u{1F6F0}\uFE0F",
  factory: "\u{1F3ED}",
  hospital: "\u{1F3E5}",
  bank: "\u{1F3E6}",
  construction: "\u{1F6A7}",
  recycle: "\u267B\uFE0F",
  receipt: "\u{1F9FE}",
  cart: "\u{1F6D2}",
  cylinder: "\u{1FAA8}",
  dollar: "\u{1F4B5}"
};
function emojiGlyph(name) {
  return Object.hasOwn(EMOJI, name) ? EMOJI[name] : name;
}
function resolveEmoji(text) {
  if (!text.includes("[")) return text;
  return text.replace(/\[([^[\]\n]+)\]/g, (whole, inner) => {
    const glyphs = [];
    for (const value of inner.split(",").map((name) => name.trim())) {
      const colon = /^:(.+):$/.exec(value);
      if (colon) glyphs.push(emojiGlyph(colon[1]));
      else if (value !== "red" && Object.hasOwn(EMOJI, value)) glyphs.push(EMOJI[value]);
    }
    return glyphs.length > 0 ? glyphs.join("") : whole;
  });
}

// diagram-zenuml/src/model.ts
var IMPLICIT_STARTER = "_STARTER_";
var ZENUML_PARTICIPANT_KINDS = [
  "participant",
  "actor",
  "boundary",
  "control",
  "entity",
  "database",
  "collections",
  "queue",
  "starter",
  "cloud"
];

// diagram-zenuml/src/parser/builder.ts
var esc = /* @__PURE__ */ idEscaper();
var ANNOTATOR_KINDS = {
  actor: "actor",
  boundary: "boundary",
  control: "control",
  entity: "entity",
  database: "database",
  collections: "collections",
  queue: "queue",
  starter: "starter",
  cloud: "cloud"
};
function annotatorKind(name) {
  return ANNOTATOR_KINDS[name.toLowerCase()] ?? "participant";
}
function isReturnAnnotator(raw) {
  const lower = raw.toLowerCase();
  return lower === "@return" || lower === "@reply";
}
function isStarterAnnotator(raw) {
  return raw.toLowerCase() === "@starter";
}
var STRING_ESCAPES = {
  n: "\n",
  t: "	",
  r: "\r"
};
function hasOddTrailingBackslashes(raw) {
  let slashes = 0;
  for (let i = raw.length - 2; i >= 1 && raw[i] === "\\"; i--) slashes++;
  return slashes % 2 === 1;
}
function unescapeStringBody(body) {
  let out = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    const next = body[i + 1];
    if (ch === "\\" && next !== void 0) {
      out += STRING_ESCAPES[next] ?? next;
      i++;
    } else if (ch === '"' && next === '"') {
      out += '"';
      i++;
    } else {
      out += ch;
    }
  }
  return out;
}
function decodeString(raw) {
  if (raw.length < 2 || !raw.endsWith('"') || hasOddTrailingBackslashes(raw)) {
    return { value: raw.slice(1), unclosed: true };
  }
  const body = raw.slice(1, -1);
  const needsUnescape = body.includes("\\") || body.includes('"');
  return { value: needsUnescape ? unescapeStringBody(body) : body, unclosed: false };
}
function decodeComment(raw) {
  const body = raw.startsWith("//") ? raw.slice(2) : raw;
  return body.startsWith(" ") ? body.slice(1) : body;
}
function decodeDivider(raw) {
  let text = raw.trim();
  if (text.startsWith("==")) text = text.slice(2);
  if (text.endsWith("==")) text = text.slice(0, -2);
  return text.trim();
}
var ZenumlBuilder = class {
  constructor(st, maxNodes, maxEdges) {
    this.st = st;
    this.maxNodes = maxNodes;
    this.maxEdges = maxEdges;
  }
  title;
  accTitle;
  accDescr;
  starter;
  hasImplicitStarter = false;
  lateAliases = [];
  creationLabels = /* @__PURE__ */ new Map();
  participantBeforeDeclaration(id) {
    const previous = this.byId.get(id);
    const emoji = this.emojiById.get(id);
    return previous && { ...previous, ...emoji === void 0 ? {} : { emoji } };
  }
  participantList = [];
  byId = /* @__PURE__ */ new Map();
  emojiById = /* @__PURE__ */ new Map();
  groupList = [];
  participantMentions = /* @__PURE__ */ new Map();
  edgeCounts = /* @__PURE__ */ new Map();
  fragmentCounts = /* @__PURE__ */ new Map();
  groupCount = 0;
  refCount = 0;
  dividerCount = 0;
  stmtCount = 0;
  totalEdges = 0;
  /** Resolve the active caller for a top-level implicit-caller statement. */
  topLevelCaller() {
    if (this.starter !== void 0) return this.starter;
    this.hasImplicitStarter = true;
    return IMPLICIT_STARTER;
  }
  /** Semantic AST id for a participant occurrence (`p:A`, `p:A@2`, …). */
  participantAstId(id) {
    return mentionId(this.participantMentions, `p:${esc(id)}`);
  }
  /** Semantic AST id for a message (`m:A>B`, `m:A>B#2`, …) and edge-limit check. */
  messageAstId(from, to, range) {
    this.totalEdges++;
    checkLimit(this.st.diagnostics, "maxEdges", this.totalEdges, this.maxEdges, "messages", range);
    const key = `m:${esc(from)}>${esc(to)}`;
    const n = (this.edgeCounts.get(key) ?? 0) + 1;
    this.edgeCounts.set(key, n);
    return n === 1 ? key : `${key}#${n}`;
  }
  fragmentAstId(kind) {
    const n = (this.fragmentCounts.get(kind) ?? 0) + 1;
    this.fragmentCounts.set(kind, n);
    return `f:${kind}#${n}`;
  }
  groupAstId() {
    return `g:${++this.groupCount}`;
  }
  refAstId() {
    return `ref:${++this.refCount}`;
  }
  dividerAstId() {
    return `div:${++this.dividerCount}`;
  }
  stmtAstId() {
    return `st:${++this.stmtCount}`;
  }
  /** Report an unclosed string literal at `range`. */
  reportUnclosedString(range) {
    this.st.diagnostics.error(
      ZENUML_PARSE,
      'Unclosed string literal; add a closing `"` before the end of the line.',
      range
    );
  }
  /**
   * Reference a participant inside a message or `ref`. Adds it implicitly if not yet seen and
   * records a symbol occurrence (never for {@link IMPLICIT_STARTER}).
   */
  refParticipant(id, range) {
    const ast = this.participantAstId(id);
    const existing = this.byId.get(id);
    if (!existing) {
      const p = {
        id,
        label: id,
        kind: "participant",
        explicit: false,
        ast
      };
      this.byId.set(id, p);
      this.participantList.push(p);
      checkLimit(
        this.st.diagnostics,
        "maxNodes",
        this.participantList.length,
        this.maxNodes,
        "participants",
        range
      );
      this.st.symbol(id, "participant", range, "def");
    } else {
      this.st.symbol(id, "participant", range, "ref");
    }
    return ast;
  }
  /** Record the `[emoji]` written before a participant name; the first one wins. */
  noteEmoji(id, emoji) {
    if (!this.emojiById.has(id)) this.emojiById.set(id, emoji);
  }
  /** Declare or enrich a participant explicitly. */
  declareParticipant(info) {
    const ast = this.participantAstId(info.id);
    let p = this.byId.get(info.id);
    const isNew = p === void 0;
    if (!p) {
      p = {
        id: info.id,
        label: info.label ?? info.id,
        kind: info.kind ?? "participant",
        explicit: true,
        ast
      };
      this.byId.set(info.id, p);
      this.participantList.push(p);
      checkLimit(
        this.st.diagnostics,
        "maxNodes",
        this.participantList.length,
        this.maxNodes,
        "participants",
        info.nameRange
      );
    } else {
      p.explicit = true;
      if (info.label !== void 0) p.label = info.label;
      if (info.kind !== void 0 && info.kind !== "participant") p.kind = info.kind;
    }
    this.applyDeclFields(p, info);
    this.st.symbol(info.id, "participant", info.nameRange, isNew ? "def" : "ref");
    return { ast, label: p.label };
  }
  applyDeclFields(p, info) {
    if (info.annotator !== void 0) p.annotator = info.annotator;
    if (info.stereotype !== void 0) p.stereotype = info.stereotype;
    if (info.color !== void 0) p.color = info.color;
    if (info.width !== void 0) p.width = info.width;
    if (info.groupId !== void 0) p.groupId = info.groupId;
    if (info.isStarter) this.markStarter(p, info.nameRange);
  }
  /** Mark `id` as the diagram's explicit `@Starter`. */
  setStarter(id, nameRange) {
    const { ast } = this.declareParticipant({
      id,
      kind: "starter",
      isStarter: true,
      nameRange
    });
    return ast;
  }
  markStarter(p, range) {
    if (this.starter !== void 0 && this.starter !== p.id) {
      this.st.diagnostics.warning(
        ZENUML_DUPLICATE_STARTER,
        `Starter \`${this.starter}\` was already declared; \`${p.id}\` replaces it.`,
        range
      );
    }
    p.isStarter = true;
    this.starter = p.id;
  }
  /** Record `createdBy` on a participant instantiated by `new Target()`. */
  markCreated(id, createAst) {
    const p = this.byId.get(id);
    if (p && p.createdBy === void 0) p.createdBy = createAst;
  }
  /** Add a `group` definition. */
  addGroup(group) {
    this.groupList.push(group);
  }
  /** Total number of message edges parsed (for `ParseResult.edgeCount`). */
  get edgeCount() {
    return this.totalEdges;
  }
  /** Assemble the final serialisable {@link ZenumlModel}. */
  build(statements, frontMatterTitle) {
    const participants = this.participantList.map((p) => ({
      id: p.id,
      label: p.label,
      kind: p.kind,
      ...p.annotator !== void 0 ? { annotator: p.annotator } : {},
      ...p.stereotype !== void 0 ? { stereotype: p.stereotype } : {},
      ...p.color !== void 0 ? { color: p.color } : {},
      ...this.emojiById.has(p.id) ? { emoji: this.emojiById.get(p.id) } : {},
      ...p.width !== void 0 ? { width: p.width } : {},
      ...p.groupId !== void 0 ? { groupId: p.groupId } : {},
      ...p.isStarter !== void 0 ? { isStarter: p.isStarter } : {},
      explicit: p.explicit,
      ...p.createdBy !== void 0 ? { createdBy: p.createdBy } : {},
      ast: p.ast
    }));
    const title = this.title ?? frontMatterTitle;
    return {
      ...title !== void 0 ? { title } : {},
      ...this.starter !== void 0 ? { starter: this.starter } : {},
      hasImplicitStarter: this.hasImplicitStarter,
      ...this.lateAliases.length || this.creationLabels.size ? {
        coreRecovery: {
          lateAliases: this.lateAliases,
          creationLabels: Object.fromEntries(this.creationLabels)
        }
      } : {},
      participants,
      groups: this.groupList,
      statements,
      ...this.accTitle !== void 0 ? { accTitle: this.accTitle } : {},
      ...this.accDescr !== void 0 ? { accDescr: this.accDescr } : {},
      warnings: parseWarnings(this.st)
    };
  }
};

// diagram-zenuml/src/layout/metrics.ts
var FRAGMENT_TAB_HEIGHT = 25;
var FRAME_TAB_CUT = 10;
var REF_BODY_PADDING = 8;
var COMMENT_CODE_PADDING = 2;
var COMMENT_LINE_HEIGHT = 20;
var COMMENT_FONT_ASCENT = 15;
var LIFELINE_STROKE = 1;
var FRAME_STROKE = 1;
var PARTICIPANT_BOX_PADDING = 16;
var PARTICIPANT_ICON_ROW_WIDTH = 28;
var PARTICIPANT_EMOJI_WIDTH = 22;
var STEREOTYPE_BOX_OVERHEAD = 8;
var MIN_PARTICIPANT_WIDTH = 80;
var PARTICIPANT_MAX_WIDTH = 250;
var RETURN_STROKE_OFFSET = 1;
var FRAGMENT_PADDING = 10;
var LABEL_PADDING = 10;
var CORE_STATEMENT_MARGIN = 16;
var CORE_OCCURRENCE_BORDER_BOTTOM = 2;
var CORE_FRAGMENT_GUARD = 28;
var FRAGMENT_PAD_BOTTOM = 10;
var CORE_FRAGMENT_HEADER = FRAGMENT_TAB_HEIGHT + FRAME_STROKE;
var CORE_FRAGMENT_SECTION_SEPARATOR = 9;
var CORE_TRY_SECTION_LABEL = 20;
var CORE_FRAGMENT_BOTTOM = FRAGMENT_PAD_BOTTOM + FRAME_STROKE;
var MESSAGE_STROKE = 1;
var HEAD_LENGTH = 5.15;
var HEAD_HALF_WIDTH = 3.25;
var DIVIDER_PADDING_X = 8;
var DIVIDER_BOX_HEIGHT = 28;
var GROUP_BORDER_HALF = 0.5;
var MAX_CONFIG = 1e4;
var CORE_FRAME_HEADER = 34;
var CORE_PARTICIPANT_INSET_TOP = 28;
var CORE_REF_HEIGHT = 74;
var CORE_SELF_CALL = {
  // The activation starts at row top + 29px. Its top stroke is inset 0.5px.
  sync: { height: 31, labelBaseline: 13, arrowTop: 15 },
  async: { height: 44, labelBaseline: 15, arrowTop: 20 }
};
var PX = {
  defaultActorMargin: 20,
  minActorMargin: 10,
  participantMinWidth: 80,
  participantMinHeight: 40,
  participantPadX: 8,
  participantPadY: 2,
  participantLineGap: 4,
  starterWidth: 80,
  starterRadius: 5,
  glyphClassicHeight: 24,
  glyphLabelGap: 6,
  groupPadX: 10,
  groupPadTop: 12,
  groupPadBottom: 16,
  groupLabelGap: 8,
  firstRowGap: 4,
  messageRowGap: 16.5,
  messageLabelGap: 0.5,
  messageLabelPadX: 25,
  selfLoopReach: 29,
  selfLoopDrop: 13,
  selfLoopAfterGap: 14,
  activationWidth: 15,
  activationStepX: 7,
  activationMinHeight: 24,
  activationPadBottom: 12,
  commentPadX: 12,
  commentPadY: 8,
  commentGapY: 14,
  commentMaxWidth: 260,
  fragmentPadX: 10,
  fragmentPadTop: 10,
  fragmentPadBottom: 14,
  fragmentNestStepX: 12,
  fragmentTabPadX: 10,
  fragmentTabHeight: 22,
  fragmentGuardGapX: 10,
  fragmentSectionGapY: 12,
  fragmentSectionHeaderH: 22,
  fragmentAfterGap: 14,
  refHeight: 54,
  refPadX: 16,
  refGapY: 16,
  dividerPadX: 14,
  dividerPadY: 6,
  dividerGapY: 18,
  titleGapY: 18,
  diagramMarginX: 21,
  diagramMarginY: 12,
  footerGapY: 16,
  numberRadius: 9,
  numberOffsetX: 14,
  arrowGap: 0,
  emptyWidth: 200,
  emptyHeight: 80
};
var CELL = {
  defaultActorMargin: 6,
  minActorMargin: 4,
  participantMinWidth: 5,
  participantMinHeight: 3,
  participantPadX: 2,
  participantPadY: 1,
  participantLineGap: 0,
  starterWidth: 5,
  starterRadius: 1,
  glyphClassicHeight: 0,
  glyphLabelGap: 0,
  groupPadX: 2,
  groupPadTop: 2,
  groupPadBottom: 1,
  groupLabelGap: 1,
  firstRowGap: 2,
  messageRowGap: 2,
  messageLabelGap: 1,
  messageLabelPadX: 4,
  selfLoopReach: 4,
  selfLoopDrop: 2,
  selfLoopAfterGap: 1,
  activationWidth: 2,
  activationStepX: 1,
  activationMinHeight: 2,
  activationPadBottom: 1,
  commentPadX: 2,
  commentPadY: 1,
  commentGapY: 1,
  commentMaxWidth: 40,
  fragmentPadX: 2,
  fragmentPadTop: 1,
  fragmentPadBottom: 1,
  fragmentNestStepX: 2,
  fragmentTabPadX: 1,
  fragmentTabHeight: 1,
  fragmentGuardGapX: 2,
  fragmentSectionGapY: 1,
  fragmentSectionHeaderH: 2,
  fragmentAfterGap: 1,
  refHeight: 3,
  refPadX: 2,
  refGapY: 1,
  dividerPadX: 2,
  dividerPadY: 0,
  dividerGapY: 2,
  titleGapY: 1,
  diagramMarginX: 1,
  diagramMarginY: 1,
  footerGapY: 2,
  numberRadius: 0,
  numberOffsetX: 0,
  arrowGap: 0,
  emptyWidth: 12,
  emptyHeight: 4
};
function readThemeLength(theme2, name) {
  if (!theme2) return 0;
  const v = theme2.number(name);
  return Number.isFinite(v) && v > 0 ? Math.min(v, MAX_CONFIG) : 0;
}
function zenumlMetrics(units, config, theme2) {
  const cells = units.id === "cell";
  const base = cells ? CELL : PX;
  const cfg = config;
  const marginPx = configNumber(cfg?.actorMargin, 0, MAX_CONFIG, true);
  const actorMargin = marginPx === void 0 ? base.defaultActorMargin : fromPx(units, marginPx, "x", base.minActorMargin);
  const actorRadius = cells ? 0 : readThemeLength(theme2, "zenumlActorRadius");
  const glyphBand = cells ? 0 : readThemeLength(theme2, "zenumlGlyphBand");
  const { defaultActorMargin: _d, minActorMargin: _m, ...rest } = base;
  return {
    ...rest,
    cells,
    actorMargin,
    mirrorActors: config?.mirrorActors === true,
    showSequenceNumbers: config?.showSequenceNumbers === true,
    actorRadius,
    glyphBand
  };
}

// diagram-zenuml/src/layout/measure.ts
var WEIGHT_NORMAL = 400;
var WEIGHT_BOLD = 700;
function zenumlFonts(ctx) {
  const family = ctx.theme.value("zenumlFontFamily");
  const baseSize = ctx.units.id === "cell" ? 1 : ctx.theme.number("fontSize");
  const size = Number.isFinite(baseSize) && baseSize > 0 ? baseSize : 14;
  const smallSize = ctx.units.id === "cell" ? 1 : Math.max(11, Math.round(size * 0.85));
  const titleSize = ctx.units.id === "cell" ? 1 : size;
  return {
    main: { family, size: ctx.units.id === "cell" ? size : size + 1, weight: WEIGHT_NORMAL },
    small: { family, size: smallSize, weight: WEIGHT_NORMAL },
    bold: { family, size, weight: ctx.units.id === "cell" ? WEIGHT_BOLD : WEIGHT_NORMAL },
    title: { family, size: titleSize, weight: WEIGHT_NORMAL }
  };
}
function measureText(text, font, ctx, maxWidth = Infinity, role, emoji = true) {
  const source = readLabel(emoji ? resolveEmoji(text) : text, void 0, ctx);
  return layoutLabel(source.text, font, maxWidth, ctx.measurer, {
    ...source,
    inline: ctx.inline,
    role
  });
}
function literalCommentRun(run) {
  const { attrs, ...contents } = run;
  const { "font-family": _, ...rest } = attrs ?? {};
  return {
    ...contents,
    ...Object.keys(rest).length ? { attrs: rest } : {},
    style: run.style & ~Style.Mono
  };
}
function measureCoreComment(text, font, ctx) {
  const source = readLabel(text, { markdown: true }, ctx);
  const box = layoutLabel(source.text, font, Infinity, ctx.measurer, source);
  if (box.lines.some((line) => line.some((run) => run.kind === "box"))) return box;
  if (!box.lines.some((line) => line.some((run) => run.style & Style.Mono))) return box;
  const codeBoxes = [];
  const widths = [];
  const lines = box.lines.map((line, index) => {
    const runs = [];
    const backgrounds = [];
    let x = box.indents[index] ?? 0;
    let pending = 0;
    for (const run of line) {
      if (!run.text && run.kind !== "box") continue;
      if (!(run.style & Style.Mono)) {
        runs.push(pending ? { ...run, dx: pending } : run);
        x += run.width;
        pending = 0;
        continue;
      }
      const literal = literalCommentRun(run);
      const width = ctx.measurer.width(literal.text, font, literal.style);
      const start = x;
      runs.push({ ...literal, width, isolated: true, dx: pending + COMMENT_CODE_PADDING });
      x += 2 * COMMENT_CODE_PADDING + width;
      pending = COMMENT_CODE_PADDING;
      backgrounds.push({ x: start, width: x - start });
    }
    codeBoxes.push(backgrounds);
    widths.push(x);
    return runs;
  });
  return { ...box, lines, codeBoxes, widths, width: Math.max(0, ...widths) };
}
function coreTextWidth(text, font, ctx, purpose) {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  const width = ctx.measurer.width(trimmed, font, 0);
  return purpose === "column-gap" ? Math.round(width) : width;
}
function measureFragmentText(label, font, ctx, smallCaps = true) {
  const text = smallCaps ? label.toUpperCase() : label;
  const fontSize = smallCaps ? Math.round(font.size * 70) / 100 : font.size;
  return { text, fontSize, width: coreTextWidth(text, { ...font, size: fontSize }, ctx, "svg") };
}
function formatCoreText(text) {
  return text.replace(/\s+/g, " ").replace(/ ?([,;.]) ?/g, "$1").replace(/ ?(\() ?| ?(\))/g, "$1$2").trimEnd();
}
function formatSyncLabel(stmt, cells = true) {
  if (stmt.args === void 0) return stmt.method;
  const label = `${stmt.method}(${stmt.args})`;
  return cells ? label : formatCoreText(label);
}
function formatCreateLabel(stmt, cells = true) {
  const args = stmt.args ?? "";
  if (!cells) {
    const label = formatCoreText(`(${args})`).slice(1, -1);
    return `\xAB${label || "create"}\xBB`;
  }
  const type = stmt.assignee === void 0 ? stmt.to : stmt.to.slice(stmt.assignee.length + 1);
  return `new ${type}(${args})`;
}
function assignmentReturn(stmt) {
  return stmt.assignee !== void 0 && stmt.from !== stmt.to ? stmt.assignee : void 0;
}
function snap(value, cells) {
  return cells ? Math.ceil(value) : value;
}
function half(value, cells) {
  return cells ? Math.floor(value / 2) : value / 2;
}

// diagram-zenuml/src/layout/frame-tab.ts
function measureFragmentTabLabel(heading, fonts, ctx) {
  const { tabLabel, customTitle } = heading;
  const label = !customTitle && tabLabel === "tcf" ? "try" : tabLabel;
  return measureFragmentText(label, fonts.bold, ctx, !customTitle);
}
function fragmentNumberInset(number2, numberWidth = 0) {
  return number2 === void 0 ? 0 : numberWidth + 14;
}
function fragmentTabRect(origin, labelWidth, number2, numberWidth) {
  return {
    ...origin,
    width: 26 + fragmentNumberInset(number2, numberWidth) + labelWidth + 4 + FRAME_TAB_CUT,
    height: FRAGMENT_TAB_HEIGHT
  };
}
function diagramTitleTab(title, fonts, ctx) {
  const width = coreTextWidth(resolveEmoji(title.replace(/\s+/gu, " ")), fonts.title, ctx, "svg");
  return { x: 1, y: 1, width: width + 8 + FRAME_TAB_CUT, height: CORE_FRAME_HEADER - 1 };
}
function sectionTabTitle(label) {
  const text = /^"(?:[^"\\]|\\.|"")*"$/u.test(label) ? decodeString(label).value : label;
  return resolveEmoji(text);
}
function refBodyOffset(leftInset) {
  return (leftInset - REF_BODY_PADDING) / 2;
}

// diagram-zenuml/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** The `zenuml` header. */
  Header: F,
  /** `title` starting a diagram title line. */
  Title: F + 1,
  /** The text following `title` to the end of the line. */
  TitleText: F + 2,
  /** `accTitle: …` to the end of the line or a `%%` comment. */
  AccTitle: F + 3,
  /** `accDescr: …` or `accDescr { … }`. */
  AccDescr: F + 4,
  /** `// …` ZenUML comment (attached to statements, ignored on participant declarations). */
  ZenComment: F + 5,
  /** `== …` divider line. */
  Divider: F + 6,
  /** `<<…>>` stereotype annotation on a participant. */
  Stereotype: F + 7,
  /** Ignored PlantUML wrapper (`@startuml`, `@enduml`, `@startzenuml`, `@endzenuml`). */
  Wrapper: F + 8,
  /** `@Actor`, `@Database`, `@Starter`, `@return`, `@reply`, `@EC2`, … */
  Annotator: F + 9,
  /** `#HEX` or `#name` colour on a participant or group. */
  Color: F + 10,
  /** `as` keyword in participant alias declarations. */
  As: F + 11,
  /** `group` keyword. */
  Group: F + 12,
  /** `new` keyword in creation messages. */
  New: F + 13,
  /** `return` keyword in reply messages. */
  Return: F + 14,
  /** `if` keyword. */
  If: F + 15,
  /** `else` keyword. */
  Else: F + 16,
  /** `while` keyword. */
  While: F + 17,
  /** `for` keyword. */
  For: F + 18,
  /** `forEach` or `foreach` keyword. */
  ForEach: F + 19,
  /** `loop` keyword. */
  Loop: F + 20,
  /** `opt` keyword. */
  Opt: F + 21,
  /** `par` keyword. */
  Par: F + 22,
  /** `try` keyword. */
  Try: F + 23,
  /** `catch` keyword. */
  Catch: F + 24,
  /** `finally` keyword. */
  Finally: F + 25,
  /** `critical` keyword. */
  Critical: F + 26,
  /** `section` or `frame` keyword. */
  Section: F + 27,
  /** `ref` keyword. */
  Ref: F + 28,
  /** `const`, `readonly`, `static`, `await`. */
  Modifier: F + 29,
  /** `true`, `false`, `null`, `nil`. */
  Literal: F + 30,
  /** `-->` dashed return arrow. */
  ReturnArrow: F + 31,
  /** `->` async or explicit-sender arrow. */
  Arrow: F + 32,
  /** Expression operator (`==`, `!=`, `<=`, `>=`, `&&`, `||`, `<`, `>`, `!`, `+`, `-`, `*`, `/`, `%`). */
  Op: F + 33,
  /** `=` assignment operator. */
  Equals: F + 34,
  /** `{`. */
  LBrace: F + 35,
  /** `}`. */
  RBrace: F + 36,
  /** `(`. */
  LParen: F + 37,
  /** `)`. */
  RParen: F + 38,
  /** `.`. */
  Dot: F + 39,
  /** `,`. */
  Comma: F + 40,
  /** `:`. */
  Colon: F + 41,
  /** `;`. */
  Semi: F + 42,
  /** Async message text after `:` to the end of the line. */
  AsyncText: F + 43,
  /** `"…"` quoted string. */
  String: F + 44,
  /** Numeric literal. */
  Number: F + 45,
  /** Identifier (participant, method, variable, type). */
  Ident: F + 46,
  /** `[rocket]` emoji shortcode before a name (skipped as trivia; the parser looks it up). */
  Emoji: F + 47
};
var ZENUML_TRIVIA = /* @__PURE__ */ kindSet(
  Kind.Comment,
  Kind.Directive,
  Kind.Space,
  T.Emoji
);
var ROOT_BOUNDARIES = /* @__PURE__ */ kindSet(T.Catch, T.Finally, T.RBrace);
function unmatchedClosingBraces(tokens, start) {
  const closers = [];
  let depth = 0, parens = 0;
  for (let index = start; index < tokens.length; index++) {
    const kind = tokens.kind[index];
    if (kind === T.LParen) parens++;
    if (parens > 0) {
      if (kind === T.RParen) parens--;
      continue;
    }
    if (depth === 0 && ROOT_BOUNDARIES[kind] === 1) {
      closers.push(index);
      continue;
    }
    if (kind === T.LBrace) depth++;
    if (kind === T.RBrace) depth--;
  }
  return closers;
}

// diagram-zenuml/src/parser/lexer.ts
var DOLLAR = 36;
var LBRACKET = 91;
var RBRACKET = 93;
function emojiEnd(src, pos) {
  let i = pos + 1;
  for (; i < src.length; i++) {
    const c2 = src.charCodeAt(i);
    if (c2 === RBRACKET) break;
    if (c2 === LBRACKET || c2 === LF || c2 === CR) return -1;
  }
  if (i >= src.length || i === pos + 1) return -1;
  const end = i + 1;
  let next = end;
  while (src.charCodeAt(next) === SPACE || src.charCodeAt(next) === TAB) next++;
  const c = src.charCodeAt(next);
  return isIdentStart(c) || c === DQUOTE ? end : -1;
}
var KEYWORDS = {
  zenuml: T.Header,
  as: T.As,
  group: T.Group,
  new: T.New,
  return: T.Return,
  if: T.If,
  else: T.Else,
  while: T.While,
  for: T.For,
  forEach: T.ForEach,
  foreach: T.ForEach,
  loop: T.Loop,
  opt: T.Opt,
  par: T.Par,
  try: T.Try,
  catch: T.Catch,
  finally: T.Finally,
  critical: T.Critical,
  section: T.Section,
  frame: T.Section,
  ref: T.Ref,
  const: T.Modifier,
  readonly: T.Modifier,
  static: T.Modifier,
  await: T.Modifier,
  true: T.Literal,
  false: T.Literal,
  null: T.Literal,
  nil: T.Literal
};
var WRAPPERS = /* @__PURE__ */ new Set([
  "@startuml",
  "@enduml",
  "@startzenuml",
  "@endzenuml"
]);
var isIdentStart = (c) => isLetter(c) || c === UNDERSCORE || c === DOLLAR || isUnicodeLetter(c);
var isIdentPart = (c) => isIdentStart(c) || isDigit(c);
var isAnnotatorPart = (c) => isLetter(c) || isDigit(c) || c === UNDERSCORE || c === DASH;
function commentOrLineEnd(src, i) {
  const stop = lineEnd(src, i);
  const commentAt = src.indexOf("%%", i);
  return commentAt >= 0 && commentAt < stop ? commentAt : stop;
}
function accessibilityEnd(src, i, isDescr) {
  const j = scanWhile(src, i, isBlank);
  const c = src.charCodeAt(j);
  if (c === COLON) return commentOrLineEnd(src, j + 1);
  if (!isDescr || c !== LBRACE) return -1;
  const close = src.indexOf("}", j + 1);
  return close < 0 ? src.length : close + 1;
}
function scanStringEnd(src, open) {
  const limit = lineEnd(src, open);
  for (let pos = open + 1; pos < limit; pos++) {
    const ch = src.charCodeAt(pos);
    if (ch === BACKSLASH) {
      pos++;
    } else if (ch === DQUOTE) {
      if (pos > open + 1 && src.charCodeAt(pos + 1) === DQUOTE) pos++;
      else return pos + 1;
    }
  }
  return limit;
}
function blockCommentEnd(src, i) {
  const close = src.indexOf("*/", i + 2);
  return close < 0 ? src.length : close + 2;
}
function identEnd(src, i) {
  let j = i;
  while (j < src.length) {
    const c = src.charCodeAt(j);
    if (isIdentPart(c)) {
      j++;
    } else if (c === DASH && isIdentPart(src.charCodeAt(j + 1))) {
      j++;
    } else {
      break;
    }
  }
  return j;
}
function colorEnd(src, i) {
  const hexEnd = scanWhile(src, i + 1, isHex);
  const hexLen = hexEnd - (i + 1);
  if (hexLen >= 3 && hexLen <= 8 && !isIdentPart(src.charCodeAt(hexEnd))) {
    return hexEnd;
  }
  const nameEnd = scanWhile(src, i + 1, isLetter);
  if (nameEnd > i + 1 && !isIdentPart(src.charCodeAt(nameEnd))) {
    return nameEnd;
  }
  return -1;
}
function numberOrDigitIdent(src, i) {
  const digitsEnd = scanWhile(src, i, isDigit);
  if (isIdentStart(src.charCodeAt(digitsEnd))) {
    return { kind: T.Ident, end: identEnd(src, digitsEnd) };
  }
  if (src.charCodeAt(digitsEnd) === DOT && isDigit(src.charCodeAt(digitsEnd + 1))) {
    return { kind: T.Number, end: scanWhile(src, digitsEnd + 1, isDigit) };
  }
  return { kind: T.Number, end: digitsEnd };
}
var NON_TITLE_NEXT = /* @__PURE__ */ new Set([EQUALS, DOT, LPAREN, COLON]);
function isTitleLine(src, end) {
  const next = scanWhile(src, end, isBlank);
  if (next >= src.length) return true;
  const c = src.charCodeAt(next);
  if (c === LF || c === CR) return true;
  if (next === end) return false;
  if (NON_TITLE_NEXT.has(c)) return false;
  if (c !== DASH) return true;
  const afterDash = src.charCodeAt(next + 1);
  return afterDash !== GT && afterDash !== DASH;
}
var TWO_CHAR_OPS = /* @__PURE__ */ new Set(["==", "!=", "<=", ">=", "&&", "||"]);
var SIMPLE_PUNCTUATION = {
  [DOT]: T.Dot,
  [COMMA]: T.Comma,
  [SEMI]: T.Semi,
  [EQUALS]: T.Equals,
  [LT]: T.Op,
  [GT]: T.Op,
  [BANG]: T.Op,
  [PLUS]: T.Op,
  [DASH]: T.Op,
  [STAR]: T.Op,
  [SLASH]: T.Op,
  [PERCENT]: T.Op
};
var PROBE_MODES = /* @__PURE__ */ new Map([
  [T.String, "string"],
  [T.TitleText, "titleText"],
  [T.AsyncText, "asyncMsg"],
  [T.ZenComment, "comment"],
  [T.AccTitle, "accessibility"],
  [T.AccDescr, "accessibility"]
]);
function asyncTextEnd(src, i, braceDepth) {
  const stop = lineEnd(src, i);
  if (braceDepth === 0) return stop;
  let j = i;
  let inner = 0;
  while (j < stop) {
    const c = src.charCodeAt(j);
    if (c === LBRACE) {
      inner++;
    } else if (c === RBRACE) {
      if (inner === 0) break;
      inner--;
    }
    j++;
  }
  while (j > i && isBlank(src.charCodeAt(j - 1))) j--;
  return j;
}
var ZenumlLexer = class {
  constructor(src, directives, probe) {
    this.src = src;
    this.probe = probe;
    this.directiveEnd = new Map(directives.map((d) => [d.start, d.end]));
  }
  parenDepth = 0;
  braceDepth = 0;
  lineMode;
  atLineStart = true;
  stepMode = "INITIAL";
  directiveEnd;
  writer = new TokenWriter();
  currentMode() {
    if (this.lineMode !== void 0) return this.lineMode;
    return this.parenDepth > 0 ? "paren" : "INITIAL";
  }
  emit(start, end, kind) {
    if (kind !== void 0) this.writer.push(kind, start, end);
    if (this.probe) {
      const mode = kind !== void 0 ? PROBE_MODES.get(kind) ?? this.stepMode : this.stepMode;
      this.probe.lexed(start, end, mode);
    }
    return end;
  }
  run(from) {
    let pos = from;
    while (pos < this.src.length) {
      this.stepMode = this.currentMode();
      pos = this.step(pos);
    }
    this.probe?.lexed(pos, pos, this.currentMode());
    return this.writer.finish(this.src);
  }
  step(pos) {
    const ch = this.src.charCodeAt(pos);
    if (this.lineMode !== void 0) return this.stepLineMode(pos, ch);
    const spaceEnd = this.stepWhitespace(pos, ch);
    if (spaceEnd >= 0) return spaceEnd;
    const lineStart = this.atLineStart;
    this.atLineStart = false;
    return this.stepCode(pos, ch, lineStart);
  }
  stepWhitespace(pos, ch) {
    if (isBlank(ch)) return this.emit(pos, scanWhile(this.src, pos, isBlank));
    const nl = newlineAt(this.src, pos);
    if (nl === 0) return -1;
    this.atLineStart = true;
    return this.emit(pos, pos + nl, Kind.Newline);
  }
  stepLineMode(pos, ch) {
    const { src } = this;
    const nl = newlineAt(src, pos);
    if (nl > 0) {
      this.lineMode = void 0;
      this.atLineStart = true;
      return this.emit(pos, pos + nl, Kind.Newline);
    }
    if (isBlank(ch)) return this.emit(pos, scanWhile(src, pos, isBlank));
    if (this.lineMode === "asyncMsg" && ch === RBRACE && this.braceDepth > 0) {
      this.lineMode = void 0;
      this.braceDepth--;
      return this.emit(pos, pos + 1, T.RBrace);
    }
    const mode = this.lineMode;
    this.lineMode = void 0;
    return mode === "titleText" ? this.emit(pos, lineEnd(src, pos), T.TitleText) : this.emit(pos, asyncTextEnd(src, pos, this.braceDepth), T.AsyncText);
  }
  stepCode(pos, ch, lineStart) {
    const special = this.scanCommentsOrDirectives(pos, ch) ?? this.scanSpecialPrefixes(pos, ch, lineStart) ?? this.scanPunctuationOrOps(pos, ch);
    if (special !== void 0) return special;
    if (ch === DQUOTE) return this.emit(pos, scanStringEnd(this.src, pos), T.String);
    if (isDigit(ch)) {
      const tok = numberOrDigitIdent(this.src, pos);
      return this.emit(pos, tok.end, tok.kind);
    }
    if (isIdentStart(ch)) return this.scanWord(pos, lineStart);
    return this.emit(pos, codePointEnd(this.src, pos), Kind.Error);
  }
  scanCommentsOrDirectives(pos, ch) {
    const { src } = this;
    if (ch === PERCENT && src.charCodeAt(pos + 1) === PERCENT) {
      const dir = this.directiveEnd.get(pos);
      return this.emit(
        pos,
        dir ?? lineEnd(src, pos),
        dir === void 0 ? Kind.Comment : Kind.Directive
      );
    }
    if (ch !== SLASH) return void 0;
    const next = src.charCodeAt(pos + 1);
    if (next === SLASH) return this.emit(pos, lineEnd(src, pos), T.ZenComment);
    if (next === STAR) return this.emit(pos, blockCommentEnd(src, pos), Kind.Comment);
    return void 0;
  }
  scanSpecialPrefixes(pos, ch, lineStart) {
    if (ch === EQUALS) return this.scanDivider(pos, lineStart);
    if (ch === LT) return this.scanStereotype(pos);
    if (ch === AT) return this.scanAnnotator(pos);
    if (ch === HASH) return this.scanColor(pos);
    if (ch === LBRACKET) return this.scanEmoji(pos);
    return void 0;
  }
  scanDivider(pos, lineStart) {
    if (!lineStart || this.parenDepth > 0 || this.src.charCodeAt(pos + 1) !== EQUALS) {
      return void 0;
    }
    return this.emit(pos, lineEnd(this.src, pos), T.Divider);
  }
  stereotypeLineEnd = -1;
  stereotypeClose = -1;
  scanStereotype(pos) {
    if (this.src.charCodeAt(pos + 1) !== LT) return void 0;
    const open = pos + 2;
    if (pos >= this.stereotypeLineEnd) {
      this.stereotypeLineEnd = lineEnd(this.src, pos);
      this.stereotypeClose = pos;
    }
    if (this.stereotypeClose < open) {
      let at = open;
      while (at < this.stereotypeLineEnd && !(this.src.charCodeAt(at) === GT && this.src.charCodeAt(at + 1) === GT))
        at++;
      this.stereotypeClose = at;
    }
    if (this.stereotypeClose < this.stereotypeLineEnd && this.stereotypeClose > open)
      return this.emit(pos, this.stereotypeClose + 2, T.Stereotype);
    let next = open;
    while (next < this.stereotypeLineEnd && /\s/.test(this.src.charAt(next))) next++;
    return next === this.stereotypeLineEnd ? this.emit(pos, open, T.Stereotype) : void 0;
  }
  scanAnnotator(pos) {
    const next = this.src.charCodeAt(pos + 1);
    if (!isLetter(next) && next !== UNDERSCORE) return void 0;
    const end = scanWhile(this.src, pos + 1, isAnnotatorPart);
    const word = this.src.slice(pos, end).toLowerCase();
    return this.emit(pos, end, WRAPPERS.has(word) ? T.Wrapper : T.Annotator);
  }
  scanEmoji(pos) {
    const end = emojiEnd(this.src, pos);
    return end > 0 ? this.emit(pos, end, T.Emoji) : void 0;
  }
  scanColor(pos) {
    const end = colorEnd(this.src, pos);
    return end > 0 ? this.emit(pos, end, T.Color) : void 0;
  }
  scanPunctuationOrOps(pos, ch) {
    const { src } = this;
    const next = src.charCodeAt(pos + 1);
    if (ch === DASH && next === DASH && src.charCodeAt(pos + 2) === GT) {
      return this.emit(pos, pos + 3, T.ReturnArrow);
    }
    if (ch === DASH && next === GT) return this.emit(pos, pos + 2, T.Arrow);
    if (TWO_CHAR_OPS.has(src.slice(pos, pos + 2))) return this.emit(pos, pos + 2, T.Op);
    return this.scanSinglePunctuation(pos, ch);
  }
  scanSinglePunctuation(pos, ch) {
    const simple = SIMPLE_PUNCTUATION[ch];
    if (simple !== void 0) return this.emit(pos, pos + 1, simple);
    if (ch === LBRACE || ch === RBRACE) return this.emitBrace(pos, ch === LBRACE);
    if (ch === LPAREN || ch === RPAREN) return this.emitParen(pos, ch === LPAREN);
    if (ch === COLON) {
      if (this.parenDepth === 0) this.lineMode = "asyncMsg";
      return this.emit(pos, pos + 1, T.Colon);
    }
    return void 0;
  }
  emitBrace(pos, open) {
    if (open) this.braceDepth++;
    else if (this.braceDepth > 0) this.braceDepth--;
    return this.emit(pos, pos + 1, open ? T.LBrace : T.RBrace);
  }
  emitParen(pos, open) {
    if (open) this.parenDepth++;
    else if (this.parenDepth > 0) this.parenDepth--;
    return this.emit(pos, pos + 1, open ? T.LParen : T.RParen);
  }
  scanWord(pos, lineStart) {
    const end = identEnd(this.src, pos);
    const word = this.src.slice(pos, end);
    if (this.parenDepth === 0) {
      const special = this.scanLineWord(pos, end, word, lineStart);
      if (special !== void 0) return special;
    }
    return this.emit(pos, end, KEYWORDS[word] ?? T.Ident);
  }
  scanLineWord(pos, end, word, lineStart) {
    if (word === "accTitle" || word === "accDescr") {
      const stop = accessibilityEnd(this.src, end, word === "accDescr");
      return stop > 0 ? this.emit(pos, stop, word === "accTitle" ? T.AccTitle : T.AccDescr) : void 0;
    }
    if (lineStart && word === "title" && isTitleLine(this.src, end)) {
      this.lineMode = "titleText";
      return this.emit(pos, end, T.Title);
    }
    return void 0;
  }
};
function lex(src, from, directives, probe) {
  return new ZenumlLexer(src, directives, probe).run(from);
}

// diagram-zenuml/src/layout/core-compatibility.ts
var NUMERIC_INDEX = /^([\p{L}_][\p{L}\p{N}_]*)\s*\[\s*[0-9]+\s*\](?:\s*,\s*(\[[a-z_][a-z0-9_-]*\]\s*)?([\p{L}_][\p{L}\p{N}_]*))?$/iu;
function numericIndex(stmt) {
  if (stmt.assignee || stmt.hasBlock || stmt.from === stmt.to || !stmt.args || !stmt.method) {
    return null;
  }
  const match = NUMERIC_INDEX.exec(stmt.args);
  if (!match) return null;
  for (const name of [match[1], match[3]]) {
    if (name !== void 0 && lex(name, 0, []).kind[0] !== T.Ident) return null;
  }
  return match;
}
function checkProjectedLimit(name, limit, actual) {
  if (actual <= limit) return;
  const item = name === "maxEdges" ? "message" : "participant";
  throw new LimitError(name, limit, actual, `Core compatibility exceeds the ${item} limit.`);
}
function projectCoreCompatibility(model, limits) {
  const source = /* @__PURE__ */ new Map();
  const emptyAfter = /* @__PURE__ */ new Map();
  const removed = /* @__PURE__ */ new Set();
  const used = /* @__PURE__ */ new Set();
  const priorDeclarations = /* @__PURE__ */ new Map();
  const aliasesByPosition = /* @__PURE__ */ new Map();
  let hasImplicitStarter = model.hasImplicitStarter;
  let edges = 0;
  for (const alias of model.coreRecovery?.lateAliases ?? []) {
    const aliases = aliasesByPosition.get(alias.after) ?? [];
    aliases.push(alias);
    aliasesByPosition.set(alias.after, aliases);
    if (!priorDeclarations.has(alias.name)) priorDeclarations.set(alias.name, alias.previous);
  }
  function selfCall(ast, method, owner) {
    const from = owner ?? model.starter ?? IMPLICIT_STARTER;
    if (from === IMPLICIT_STARTER) hasImplicitStarter = true;
    edges++;
    return {
      kind: "sync",
      ast,
      from,
      to: from,
      method,
      statements: [],
      ...!owner && model.starter !== void 0 ? { targetsVirtualStarter: true } : {}
    };
  }
  function splitNumericIndex(original, match, owner) {
    const { args: _, ...target } = original;
    const [, variable, shortcode, trailing] = match;
    const method = original.ast + ":core-method";
    const name = original.ast + ":core-index-name";
    source.set(method, original.ast);
    source.set(name, original.ast);
    emptyAfter.set(name, 3);
    const result = [
      { ...target, method: "" },
      selfCall(method, original.method + "(", owner),
      selfCall(name, variable, owner)
    ];
    if (trailing !== void 0) {
      const tail = original.ast + ":core-index-tail";
      source.set(tail, original.ast);
      const prefix = shortcode ? shortcode.trimEnd() + " " : "";
      result.push(selfCall(tail, prefix + trailing, owner));
    }
    return result;
  }
  function projectStatement(stmt, owner) {
    const recoveredCreation = model.coreRecovery?.creationLabels[stmt.ast];
    if (stmt.kind === "create" && recoveredCreation !== void 0) {
      removed.add(stmt.to);
      return [
        {
          ...selfCall(stmt.ast, recoveredCreation, owner),
          ...stmt.args === void 0 ? {} : { args: stmt.args },
          ...stmt.comment === void 0 ? {} : { comment: stmt.comment }
        }
      ];
    }
    if ("from" in stmt) {
      used.add(stmt.from);
      used.add(stmt.to);
      edges++;
    }
    const index = stmt.kind === "sync" ? numericIndex(stmt) : null;
    if (stmt.kind === "sync" && index) return splitNumericIndex(stmt, index, owner);
    if (stmt.kind === "sync" || stmt.kind === "create") {
      return [{ ...stmt, statements: project(stmt.statements, stmt.to) }];
    }
    if (stmt.kind === "fragment") {
      return [
        {
          ...stmt,
          sections: stmt.sections.map((section) => ({
            ...section,
            statements: project(section.statements, owner)
          }))
        }
      ];
    }
    if (stmt.kind === "ref") stmt.participants.forEach((id) => used.add(id));
    return [stmt];
  }
  function project(statements2, owner) {
    return statements2.flatMap((stmt) => {
      const out = projectStatement(stmt, owner);
      for (const alias of aliasesByPosition.get(stmt.ast) ?? []) {
        const name = alias.ast + ":core-name";
        const label = alias.ast + ":core-alias";
        source.set(name, alias.ast);
        source.set(label, alias.ast);
        out.push(selfCall(name, alias.name, owner), selfCall(label, alias.label, owner));
      }
      return out;
    });
  }
  const statements = project(model.statements);
  checkProjectedLimit("maxEdges", limits.maxEdges, edges);
  const participants = model.participants.flatMap((p) => {
    if (priorDeclarations.has(p.id)) {
      const prior = priorDeclarations.get(p.id);
      if (prior) return [prior];
      if (!used.has(p.id)) return [];
      return [{ id: p.id, ast: p.ast, label: p.id, kind: "participant", explicit: false }];
    }
    if (removed.has(p.id) && !p.explicit && !used.has(p.id)) return [];
    if (p.createdBy && model.coreRecovery?.creationLabels[p.createdBy] !== void 0) {
      const { createdBy: _, ...retained } = p;
      return [retained];
    }
    return [p];
  });
  checkProjectedLimit("maxNodes", limits.maxNodes, participants.length);
  return { model: { ...model, statements, participants, hasImplicitStarter }, source, emptyAfter };
}

// diagram-zenuml/src/layout/core-right-edge.ts
function bottom(fragment) {
  return fragment.rect.y + fragment.rect.height;
}
function containY(outer, inner) {
  return outer.rect.y <= inner.rect.y && bottom(outer) >= bottom(inner);
}
function fragmentMinimumWidth(f, fonts, ctx) {
  let width = Math.ceil(f.tabRect.width) + 22;
  const guardWidth = (condition, keywordWidth) => Math.ceil(
    10 + coreTextWidth(resolveEmoji(condition), fonts.bold, ctx, "svg") + keywordWidth + (keywordWidth && condition ? 4 : 0)
  );
  if (f.guardCondition) {
    width = Math.max(width, guardWidth(f.guardCondition, f.guardHeading?.width ?? 0));
  }
  for (const sec of f.sections)
    if (sec.kind === "catch" || sec.kind === "finally")
      width = Math.max(width, (sec.keyword?.width ?? 0) + (sec.conditionWidth ?? 0) + 18);
  if (f.fragment === "alt") {
    for (const sec of f.sections) {
      width = Math.max(width, guardWidth(sec.condition ?? "", sec.keyword?.width ?? 0));
    }
  }
  return width;
}
function coreContextWidth(statements, cols, fonts, ctx) {
  const last = cols.columns.at(-1);
  if (!last) return 0;
  const right = last.centerX + (last.slotWidth ?? last.width) / 2;
  let extra = 0;
  function measureSelf(stmt, creationOwner) {
    if (!("from" in stmt)) return;
    const constructorReturn = stmt.kind === "return" && !stmt.explicitArrow && stmt.from === creationOwner;
    if (stmt.from !== stmt.to && !constructorReturn) return;
    if (stmt.kind === "sync" && stmt.targetsVirtualStarter) return;
    const col = cols.byId.get(stmt.from);
    if (!col) return;
    const label = selfSignature(stmt);
    const creationPadding = stmt.kind === "create" ? (col.slotWidth ?? col.width) / 2 : 0;
    const width = coreTextWidth(label, fonts.main, ctx, "column-gap") + creationPadding;
    extra = Math.max(extra, width - (right - col.centerX));
  }
  function visit(rows, creationOwner) {
    for (const stmt of rows) {
      if (stmt.kind === "fragment") {
        for (const section of stmt.sections) visit(section.statements, creationOwner);
      }
      if ("statements" in stmt) {
        visit(stmt.statements, stmt.kind === "create" ? stmt.to : void 0);
      }
      measureSelf(stmt, creationOwner);
    }
  }
  visit(statements);
  return Math.max(100, right) + extra;
}
function selfSignature(stmt) {
  if (!("statements" in stmt)) return stmt.label;
  const label = stmt.kind === "create" ? formatCreateLabel(stmt, false) : formatSyncLabel(stmt, false);
  return stmt.assignee === void 0 ? label : `${[stmt.assignee, stmt.assigneeType].filter(Boolean).join(":")} = ${label}`;
}
function fitMessageLabels(messages, initialRight) {
  let right = initialRight;
  for (const m of messages) {
    if (m.selfLoop) continue;
    right = Math.max(right, m.labelX + m.labelBox.width / 2 + LABEL_PADDING);
  }
  return right;
}
function fitSelfCalls(messages, spans, fonts, ctx) {
  let right = 0;
  for (const m of messages) {
    if (!m.selfLoop) continue;
    const signatureX = m.selfAssignment?.signatureX ?? m.fromX + 6;
    const width = coreTextWidth(resolveEmoji(m.label), fonts.main, ctx, "svg");
    const contentRight = Math.round(Math.max(m.fromX + 29.5, signatureX + width)) + LABEL_PADDING;
    right = Math.max(right, contentRight);
    let owner;
    const top = m.coreSelfTop ?? m.y;
    ctx.spend?.(spans.length);
    for (const span of spans) {
      const frame = span.fragment;
      if (top >= frame.rect.y && m.selfLoop.bottom <= bottom(frame) && (!owner || frame.rect.height < owner.fragment.rect.height)) {
        owner = span;
      }
    }
    if (owner) owner.right = Math.max(owner.right, contentRight);
  }
  return right;
}
function countContainingSpans(spans) {
  for (const inner of spans) {
    for (const outer of spans) {
      if (outer !== inner && containY(outer.fragment, inner.fragment) && outer.fragment.rect.x <= inner.fragment.rect.x && outer.right >= inner.right) {
        inner.depth++;
      }
    }
  }
}
function measureCoreRightEdge(rows, initialRight, frameBorderRight, fonts, ctx) {
  let right = initialRight;
  const spans = rows.fragments.map((fragment) => ({
    fragment,
    right: fragment.rect.x + fragment.rect.width,
    depth: 0
  }));
  right = fitMessageLabels(rows.messages, right);
  ctx.spend?.(2 * spans.length * spans.length);
  countContainingSpans(spans);
  for (const entry of spans) {
    const target = right + frameBorderRight - entry.depth * FRAGMENT_PADDING;
    if (entry.right >= target - 20 && entry.right < target) entry.right = target;
  }
  right = Math.max(right, fitSelfCalls(rows.messages, spans, fonts, ctx) - frameBorderRight);
  for (const inner of [...spans].sort((a, b) => a.fragment.rect.height - b.fragment.rect.height)) {
    const { fragment: f } = inner;
    inner.right = Math.max(
      inner.right,
      f.rect.x + fragmentMinimumWidth(f, fonts, ctx),
      f.tabRect.x + f.tabRect.width
    );
    for (const outer of spans) {
      const { fragment: parent } = outer;
      if (parent.rect.y < f.rect.y && parent.rect.x <= f.rect.x && containY(parent, f)) {
        outer.right = Math.max(outer.right, inner.right + FRAGMENT_PADDING);
      }
    }
    right = Math.max(right, inner.right - frameBorderRight);
  }
  return {
    right,
    fragments: spans.map(({ fragment, right: fragmentRight }) => ({
      ...fragment,
      rect: { ...fragment.rect, width: fragmentRight - fragment.rect.x }
    }))
  };
}

// diagram-zenuml/src/layout/core-group.ts
function coreGroupGeometry(members, diagramBottom) {
  let minLeft = Infinity;
  let maxRight = -Infinity;
  let minY = Infinity;
  for (const member of members) {
    minLeft = Math.min(minLeft, member.x);
    maxRight = Math.max(maxRight, member.x + member.width);
    minY = Math.min(minY, member.topY);
  }
  const outlineMargin = -2;
  const x = minLeft + outlineMargin;
  const y = minY - 20 + 1.5;
  const width = maxRight - minLeft - 2 * outlineMargin;
  const height = Math.max(0, diagramBottom - y);
  return { x, y, width, height };
}

// diagram-zenuml/src/render/icons/reserved.ts
var RESERVED_ICON_NAMES = /* @__PURE__ */ new Set([
  "amazonapigatewayendpoint",
  "amazonathenadatasource",
  "amazonblockchain",
  "amazonbraketchandelier",
  "amazonbraketchip",
  "amazonbraketmanagedsimulator",
  "amazonbraketnoisesimulator",
  "amazonbraketqpu",
  "amazonbraketsimulator",
  "amazonbraketsimulator1",
  "amazonbraketsimulator2",
  "amazonbraketsimulator3",
  "amazonbraketsimulator4",
  "amazonbraketstatevector",
  "amazonbrakettensornetwork",
  "amazoncloudfrontdistribution",
  "amazoncloudfrontedgelocation",
  "amazoncloudfrontfunctions",
  "amazoncloudfrontstreaming",
  "amazoncloudsearchsearchdocuments",
  "amazoncloudwatchalarm",
  "amazoncloudwatchdataprotection",
  "amazoncloudwatcheventevent",
  "amazoncloudwatcheventtime",
  "amazoncloudwatchevidently",
  "amazoncloudwatchlogs",
  "amazoncloudwatchmetricsinsights",
  "amazoncloudwatchobservability",
  "amazoncloudwatchrule",
  "amazoncloudwatchrum",
  "amazoncloudwatchsynthetics",
  "amazondatzonebusinessdatacatalog",
  "amazondatzonedataportal",
  "amazondatzonedataprojects",
  "amazondax",
  "amazondevopsguruinsights",
  "amazondocdbelasticclusters",
  "amazondynamodbaccesstable",
  "amazondynamodbattribute",
  "amazondynamodbattributes",
  "amazondynamodbglobal",
  "amazondynamodbitem",
  "amazondynamodbitems",
  "amazondynamodbstream",
  "amazondynamodbtable",
  "amazondynamodbtblclass",
  "amazoneaelasticnetworkadapter",
  "amazoneaelasticnetworkinterface",
  "amazonebsdatalifecycle",
  "amazonebssnapshot",
  "amazonebsvolume",
  "amazonebsvolumes",
  "amazonec2ami",
  "amazonec2autoscaling",
  "amazonec2dbinstance",
  "amazonec2elasticip",
  "amazonec2extractor",
  "amazonec2gp3",
  "amazonec2instance",
  "amazonec2instancecloudwatch",
  "amazonec2instances",
  "amazonec2rescue",
  "amazonec2spotinstance",
  "amazonecrimage",
  "amazonecrregistry",
  "amazonecscontainer1",
  "amazonecscontainer2",
  "amazonecscontainer3",
  "amazonecscopilotcli",
  "amazonecsservice",
  "amazonecsserviceconnect",
  "amazonecstask",
  "amazonefselasticthroughput",
  "amazonefsfilesys",
  "amazonefsinfrequent",
  "amazonefsintelligenttiering",
  "amazonefsonezone",
  "amazonefsonezoneia",
  "amazonefsstandard",
  "amazonehrhdfscluster",
  "amazoneksoutposts",
  "amazonelasticache4memcached",
  "amazonelasticache4redis",
  "amazonelasticachecachenode",
  "amazonemailservice",
  "amazonemrcluster",
  "amazonemrengine",
  "amazoneventbridgecustomeventbus",
  "amazoneventbridgedefaultbus",
  "amazoneventbridgeevent",
  "amazoneventbridgepipes",
  "amazoneventbridgerule",
  "amazoneventbridgesaas",
  "amazoneventbridgescheduler",
  "amazoneventbridgeschema",
  "amazoneventbridgeschemaregistry",
  "amazonfilecache",
  "amazonfilecachehybridnfs",
  "amazonfilecaches3",
  "amazoninspectoragent",
  "amazonlocationgeofence",
  "amazonlocationmap",
  "amazonlocationplace",
  "amazonlocationroutes",
  "amazonlocationtrack",
  "amazonmqbroker",
  "amazonmskconnect",
  "amazonnshttpnotification",
  "amazonopensearchadminnode",
  "amazonopensearchdashboards",
  "amazonopensearchdatanode",
  "amazonopensearchindex",
  "amazonopensearchingestion",
  "amazonopensearchobservability",
  "amazonopensearchtraces",
  "amazonopensearchultrawarm",
  "amazonpinpointjourney",
  "amazonquicksightreports",
  "amazonrdsauroraalternate",
  "amazonrdsauroradbinstance",
  "amazonrdsauroradbinstancealternate",
  "amazonrdsaurorainstance",
  "amazonrdsauroramysql",
  "amazonrdsauroramysqlalternative",
  "amazonrdsaurorapgsql",
  "amazonrdsaurorapgsqlalt",
  "amazonrdsaurorasql",
  "amazonrdsaurorasqlalt",
  "amazonrdsbluegreendeploy",
  "amazonrdsinstance",
  "amazonrdsinstancealternate",
  "amazonrdsmultiaz",
  "amazonrdsmultiazcluster",
  "amazonrdsoptimizedwrites",
  "amazonrdsoracle",
  "amazonrdsoraclealternate",
  "amazonrdspiops",
  "amazonrdsproxy",
  "amazonrdsproxyalternate",
  "amazonrdstrustedextpgsql",
  "amazonrdstrustedpgsql",
  "amazonredshiftautocopy",
  "amazonredshiftdatasharing",
  "amazonredshiftdensecompute",
  "amazonredshiftdensestorage",
  "amazonredshiftml",
  "amazonredshiftqueryeditor",
  "amazonredshiftra3",
  "amazonredshiftstreaming",
  "amazonrekognitionimage",
  "amazonrekognitionvideo",
  "amazonroute53arc",
  "amazonroute53hostedzone",
  "amazonroute53readiness",
  "amazonroute53resolver",
  "amazonroute53resolverdnsfirewall",
  "amazonroute53resolverlogging",
  "amazonroute53routetable",
  "amazonroute53routingcontrols",
  "amazons3batch",
  "amazons3bucket",
  "amazons3bucketobject",
  "amazons3generalaccess",
  "amazons3glacier",
  "amazons3glacierdeep",
  "amazons3glacierflex",
  "amazons3glacierinstant",
  "amazons3lambda",
  "amazons3lambdaobject",
  "amazons3lens",
  "amazons3multiregion",
  "amazons3object",
  "amazons3objectlock",
  "amazons3onezone",
  "amazons3outposts",
  "amazons3replication",
  "amazons3replicationtime",
  "amazons3select",
  "amazons3standard",
  "amazons3standardia",
  "amazons3tiering",
  "amazons3vault",
  "amazonsagemakeranalyzelending",
  "amazonsagemakercanvas",
  "amazonsagemakergeospatialml",
  "amazonsagemakermodel",
  "amazonsagemakernotebook",
  "amazonsagemakershadowtesting",
  "amazonsagemakertrain",
  "amazonsnsnotification",
  "amazonsnstopic",
  "amazonsqsmessage",
  "amazonsqsqueue",
  "amazonvpccarriergateway",
  "amazonvpccustomer",
  "amazonvpcendpoints",
  "amazonvpcflowlogs",
  "amazonvpcigw",
  "amazonvpclogs",
  "amazonvpcnatgateway",
  "amazonvpcnetworkaccessanalyzer",
  "amazonvpcnetworkacl",
  "amazonvpcpeering",
  "amazonvpcreachabilityanalyzer",
  "amazonvpcrouter",
  "amazonvpctrafficmirroring",
  "amazonvpcvpc",
  "amazonvpcvpnconnection",
  "amazonvpcvpngateway",
  "amazonworkspaces",
  "amazonworkspacescore",
  "amazonworkspacesweb",
  "apachekafka",
  "api",
  "application",
  "auth0",
  "authenticationservice",
  "awsamplifystudio",
  "awsappmeshmesh",
  "awsappmeshvirtualgateway",
  "awsappmeshvirtualnode",
  "awsappmeshvirtualrouter",
  "awsappmeshvirtualservice",
  "awsbackupauditmanager",
  "awsbackupawsbackupfors3",
  "awsbackupcache",
  "awsbackupcloudformation",
  "awsbackupcompliance",
  "awsbackupcompute",
  "awsbackupdatabase",
  "awsbackupfsx",
  "awsbackupgateway",
  "awsbackuplegalhold",
  "awsbackupplan",
  "awsbackuprestore",
  "awsbackuprpo",
  "awsbackuprto",
  "awsbackupstorage",
  "awsbackuptapegateway",
  "awsbackupvault",
  "awsbackupvaultlock",
  "awsbackupvirtualmachine",
  "awsbackupvirtualtape",
  "awsbackupvmmonitor",
  "awsbackupvmware",
  "awscertmgrca",
  "awscloud9",
  "awscloudformationchangeset",
  "awscloudformationstack",
  "awscloudformationtemplate",
  "awscloudinterface",
  "awscloudmapnamespace",
  "awscloudmapresource",
  "awscloudmapservice",
  "awscloudtrailcloudtraillake",
  "awscloudwancorenetworkedge",
  "awscloudwanrouteattachment",
  "awscloudwansegmentnetwork",
  "awsdataexchangeapi",
  "awsdatasyndiscovery",
  "awsdatasyngagent",
  "awsdbmigrationserviceworkflow",
  "awsdirectconnectgateway",
  "awsdirserviceadconnector",
  "awsdirservicemanagedmsad",
  "awsdirservicesimplead",
  "awsdiscoveryagent",
  "awsdiscoveryagentlesscollector",
  "awsdiscoverymigrationevaluator",
  "awselasticbeanstalkapp",
  "awselasticbeanstalkdeployment",
  "awsfilegateway",
  "awsfsxfile",
  "awsgluecrawler",
  "awsgluedatacatalog",
  "awsgluedataquality",
  "awsglueray",
  "awsidentityaccessaddon",
  "awsidentityaccessanalyzer",
  "awsidentityaccessdataencryption",
  "awsidentityaccessdataencryptionkey",
  "awsidentityaccesslongtermcredential",
  "awsidentityaccessmfatoken",
  "awsidentityaccesspermissions",
  "awsidentityaccessrole",
  "awsidentityaccessrolesanywhere",
  "awsidentityaccesssts",
  "awsidentityaccessstsalt",
  "awsidentityaccesstempcredential",
  "awsiotaction",
  "awsiotactuator",
  "awsiotalexaenabled",
  "awsiotalexaskill",
  "awsiotalexavoice",
  "awsiotanalyticschannel",
  "awsiotanalyticsdataset",
  "awsiotanalyticsdatastore",
  "awsiotanalyticsnotebook",
  "awsiotanalyticspipeline",
  "awsiotcertificate",
  "awsiotcoredeviceadvisor",
  "awsiotcoredevicelocation",
  "awsiotdesiredstate",
  "awsiotdevicedefenderjobs",
  "awsiotdevicegateway",
  "awsiotdevicemanagementfleethub",
  "awsiotdevicetester",
  "awsiotecho",
  "awsiotfiretv",
  "awsiotfiretvstick",
  "awsiotgreengrassartifact",
  "awsiotgreengrasscomponent",
  "awsiotgreengrasscomponentnucleus",
  "awsiotgreengrasscomponentprivate",
  "awsiotgreengrasscomponentpublic",
  "awsiotgreengrassconnector",
  "awsiotgreengrassipc",
  "awsiotgreengrassmachinelearning",
  "awsiotgreengrassprotocol",
  "awsiotgreengrassrecipe",
  "awsiotgreengrassstreammanager",
  "awsiothardwareboard",
  "awsiothttp2protocol",
  "awsiothttpprotocol",
  "awsiotlambda",
  "awsiotlora",
  "awsiotmqttprotocol",
  "awsiotoverairupdate",
  "awsiotpolicy",
  "awsiotreportedstate",
  "awsiotrule",
  "awsiotsailboat",
  "awsiotsensor",
  "awsiotservo",
  "awsiotshadow",
  "awsiotsimulator",
  "awsiotsitewiseasset",
  "awsiotsitewiseassethierarchy",
  "awsiotsitewiseassetmodel",
  "awsiotsitewiseassetproperties",
  "awsiotsitewisedatastreams",
  "awsiotthingbank",
  "awsiotthingbicycle",
  "awsiotthingcamera",
  "awsiotthingcar",
  "awsiotthingcart",
  "awsiotthingcoffeepot",
  "awsiotthingdoorlock",
  "awsiotthingfactory",
  "awsiotthingfreertos",
  "awsiotthinggeneric",
  "awsiotthinghouse",
  "awsiotthinghumiditysensor",
  "awsiotthingindustrialpc",
  "awsiotthinglightbulb",
  "awsiotthingmedicalemergency",
  "awsiotthingplc",
  "awsiotthingpoliceemergency",
  "awsiotthingrelay",
  "awsiotthingstacklight",
  "awsiotthingtemphumiditysensor",
  "awsiotthingtempsensor",
  "awsiotthingtempvibrationsensor",
  "awsiotthingthermostat",
  "awsiotthingtravel",
  "awsiotthingutility",
  "awsiotthingvibrationsensor",
  "awsiotthingwindfarm",
  "awsiottopic",
  "awskeymanagementexternalkeystore",
  "awslakeformationdatalake",
  "awslambdafunction",
  "awslicensemanagerapplicationdiscovery",
  "awslicensemanagerlicenseblending",
  "awsmainframemodanalyzer",
  "awsmainframemodcompiler",
  "awsmainframemodconverter",
  "awsmainframemoddeveloper",
  "awsmainframemodruntime",
  "awsmediaconnectgateway",
  "awsmigrationhubrefactor",
  "awsmigrationhubrefactorapp",
  "awsmigrationhubrefactorservice",
  "awsnetworkfirewallendpoints",
  "awsopsworksapps",
  "awsopsworksdeployments",
  "awsopsworksinstances",
  "awsopsworkslayers",
  "awsopsworksmonitoring",
  "awsopsworkspermissions",
  "awsopsworksresources",
  "awsopsworksstack2",
  "awsorgsaccount",
  "awsorgsmanagementaccount",
  "awsorgsorganizationalunit",
  "awsrobomakercloudextensions",
  "awsrobomakerdevenv",
  "awsrobomakerfleetmanagement",
  "awsrobomakersimulation",
  "awssecurityhubfinding",
  "awsshieldadvanced",
  "awssmmincidentmanager",
  "awssnowballimportexport",
  "awsssmapplicationmanager",
  "awsssmautomation",
  "awsssmchangecalendar",
  "awsssmchangemanager",
  "awsssmcompliance",
  "awsssmdistributor",
  "awsssmdocuments",
  "awsssminventory",
  "awsssmmaintenancewindows",
  "awsssmopscenter",
  "awsssmparameterstore",
  "awsssmpatchmanager",
  "awsssmruncommand",
  "awsssmsessionmanager",
  "awsssmstatemanager",
  "awsstoragegateaway",
  "awsstoragegateawayfile",
  "awsstoragegateawayvolume",
  "awstransferfamilyas2",
  "awstransferfamilyftp",
  "awstransferfamilyftps",
  "awstransferfamilysftp",
  "awstransitgatewayattachment",
  "awstrustedadvisorcheckcost",
  "awstrustedadvisorcheckfault",
  "awstrustedadvisorchecklist",
  "awstrustedadvisorcheckperformance",
  "awstrustedadvisorchecksecurity",
  "awswafbadbot",
  "awswafbot",
  "awswafbotcontrol",
  "awswaffilteringrule",
  "awswaflabels",
  "awswafmanagedrule",
  "awswafrule",
  "azureactivedirectory",
  "azurebackup",
  "azurecdn",
  "azuredatafactory",
  "azuredevops",
  "azurefunction",
  "azuresql",
  "bigquery",
  "bigtable",
  "browser",
  "cache",
  "client",
  "cloudcdn",
  "clouddns",
  "cloudfront",
  "cloudinterconnect",
  "cloudloadbalancing",
  "cloudsql",
  "cloudstorage",
  "cloudwatch",
  "cognito",
  "controller",
  "cosmosdb",
  "datalab",
  "dataproc",
  "docker",
  "dynamodb",
  "ebs",
  "ec2",
  "ecs",
  "efs",
  "elasticache",
  "elasticbeantalk",
  "elasticfilesystem",
  "elasticlbapp",
  "elasticlbclassic",
  "elasticlbgateway",
  "elasticlbnetwork",
  "elasticsearch",
  "externalsystem",
  "gateway",
  "github",
  "gitlab",
  "glacier",
  "googleiam",
  "googlesecurity",
  "googlevpc",
  "iam",
  "jenkins",
  "kinesis",
  "kubernetes",
  "lambda",
  "lightsail",
  "loadbalancer",
  "logicapps",
  "mailserver",
  "messagequeue",
  "mobile",
  "mongodb",
  "network",
  "postgresql",
  "pubsub",
  "rds",
  "redis",
  "redshift",
  "s3",
  "s3glacier",
  "sagemaker",
  "scheduler",
  "securityscanner",
  "server",
  "service",
  "sns",
  "sqs",
  "stackdriver",
  "ui",
  "virtualmachine",
  "visionapi",
  "vpc",
  "webserver"
]);
function reservesCoreIconSlot(annotator) {
  return annotator !== void 0 && RESERVED_ICON_NAMES.has(annotator.toLowerCase());
}

// diagram-zenuml/src/layout/core-participant.ts
function coreParticipantWidth(m) {
  const iconWidth = m.icon ? PARTICIPANT_ICON_ROW_WIDTH : 0;
  const emojiWidth = m.emoji ? PARTICIPANT_EMOJI_WIDTH : 0;
  const stereotypeBoxWidth = m.stereotypeWidth === void 0 ? 0 : m.stereotypeWidth + STEREOTYPE_BOX_OVERHEAD;
  return Math.min(
    Math.max(
      m.textWidth + PARTICIPANT_BOX_PADDING + iconWidth + emojiWidth,
      stereotypeBoxWidth,
      MIN_PARTICIPANT_WIDTH
    ),
    PARTICIPANT_MAX_WIDTH
  );
}
function coreParticipantSlot(m, margin) {
  const iconWidth = m.icon ? 40 : 0;
  const emojiWidth = m.emoji ? 24 : 0;
  const labelWidth = Math.round(m.textWidth);
  const stereotypeWidth = Math.round(m.stereotypeWidth ?? 0);
  return Math.max(labelWidth + iconWidth + emojiWidth, stereotypeWidth, MIN_PARTICIPANT_WIDTH) + margin;
}

// diagram-zenuml/src/layout/span-positions.ts
function pathAt(gaps, incoming) {
  const path = [{ position: 0, velocity: 0 }];
  let nextChange = Infinity;
  for (let to = 1; to < incoming.length; to++) {
    const before = path[to - 1];
    const gap = gaps[to - 1];
    let best = {
      position: before.position + gap.position,
      velocity: before.velocity + gap.velocity
    };
    for (const edge of incoming[to]) {
      const entry = path[edge.from];
      const candidate = {
        position: entry.position + edge.length,
        velocity: entry.velocity,
        predecessor: edge.from
      };
      const difference = best.position - candidate.position;
      if (difference < -EPSILON || Math.abs(difference) <= EPSILON && best.velocity < candidate.velocity) {
        if (best.velocity > candidate.velocity) {
          nextChange = Math.min(nextChange, -difference / (best.velocity - candidate.velocity));
        }
        best = candidate;
      } else if (candidate.velocity > best.velocity) {
        nextChange = Math.min(nextChange, difference / (candidate.velocity - best.velocity));
      }
    }
    path.push(best);
  }
  return { path, nextChange };
}
var EPSILON = Math.sqrt(Number.EPSILON);
function freezeCriticalGaps(path, gaps) {
  for (let at = path.length - 1; at > 0; ) {
    const preceding = path[at].predecessor;
    if (preceding !== void 0) {
      at = preceding;
    } else {
      gaps[--at].velocity = 0;
    }
  }
}
function advanceGaps(gaps, nextChange) {
  let advanced = false;
  for (const gap of gaps) {
    const next = gap.position + gap.velocity * nextChange;
    if (next > gap.position) {
      advanced = true;
      gap.position = next;
    }
  }
  return advanced;
}
function solveSpanPositions(count, constraints, spend) {
  if (count === 0) return [];
  const gaps = Array.from({ length: count - 1 }, () => ({ position: 0, velocity: 1 }));
  const incoming = Array.from({ length: count }, () => []);
  for (const edge of constraints) incoming[edge.to].push(edge);
  for (const edges of incoming) edges.sort((a, b) => a.from - b.from);
  for (; ; ) {
    spend?.(count + constraints.length);
    const { path, nextChange } = pathAt(gaps, incoming);
    if (!Number.isFinite(nextChange)) return path.map((entry) => entry.position);
    if (path.at(-1).velocity > 0) {
      freezeCriticalGaps(path, gaps);
    } else {
      if (!advanceGaps(gaps, nextChange)) return path.map((entry) => entry.position);
    }
  }
}

// diagram-zenuml/src/layout/columns.ts
var GLYPH_KINDS = /* @__PURE__ */ new Set([
  "actor",
  "boundary",
  "control",
  "entity",
  "database"
]);
function badgeTextOf(p, reservedIcon = false) {
  if (reservedIcon) return void 0;
  if (p.kind === "cloud") return `@${p.annotator ?? "Cloud"}`;
  if (p.annotator !== void 0 && p.kind === "participant") return `@${p.annotator}`;
  return void 0;
}
function measureImplicitStarter(fonts, m, ctx) {
  const labelBox = measureText("", fonts.main, ctx);
  const height = Math.max(m.participantMinHeight, m.starterRadius * 2 + m.participantPadY * 2);
  return {
    id: IMPLICIT_STARTER,
    ast: "starter",
    label: "",
    kind: "starter",
    isImplicitStarter: true,
    labelBox,
    width: m.starterWidth,
    ...!m.cells ? { slotWidth: m.starterWidth + m.actorMargin } : {},
    height: snap(height, m.cells),
    x: 0,
    centerX: 0
  };
}
function stereotypeTextOf(p, cells) {
  if (!p.stereotype) return void 0;
  return cells ? `<<${p.stereotype}>>` : `\xAB${p.stereotype}\xBB`;
}
function participantMetadata(p) {
  return {
    ...p.isStarter !== void 0 ? { isStarter: p.isStarter } : {},
    ...p.annotator !== void 0 ? { annotator: p.annotator } : {},
    ...p.stereotype !== void 0 ? { stereotype: p.stereotype } : {},
    ...p.color !== void 0 ? { color: p.color } : {},
    ...p.groupId !== void 0 ? { groupId: p.groupId } : {},
    ...p.createdBy !== void 0 ? { createdBy: p.createdBy } : {}
  };
}
function optionalBox(text, font, ctx) {
  return text ? measureText(text, font, ctx) : void 0;
}
function separateEmojiRow(p, m, reservedIcon) {
  if (m.cells || p.stereotype || badgeTextOf(p, reservedIcon)) return false;
  if (p.kind === "participant" || p.kind === "starter") return true;
  return GLYPH_KINDS.has(p.kind) && (m.glyphBand || m.glyphClassicHeight) === 24;
}
function measureParticipantLabels(p, fonts, m, ctx, reservedIcon) {
  const separateEmoji = separateEmojiRow(p, m, reservedIcon);
  const text = separateEmoji || p.emoji === void 0 ? p.label : `${emojiGlyph(p.emoji)} ${p.label}`;
  const labelBox = measureText(text, fonts.bold, ctx, Infinity, "node", false);
  const stereotypeBox = optionalBox(stereotypeTextOf(p, m.cells), fonts.small, ctx);
  const badgeBox = optionalBox(
    m.cells && p.annotator ? `@${p.annotator}` : badgeTextOf(p, reservedIcon),
    fonts.small,
    ctx
  );
  const boxes = [labelBox, stereotypeBox, badgeBox].filter(
    (b) => b !== void 0
  );
  const maxTextWidth = Math.max(...boxes.map((b) => b.width));
  const textStackH = boxes.reduce((sum, b) => sum + b.height, 0) + (boxes.length - 1) * m.participantLineGap;
  return {
    labelBox,
    ...stereotypeBox ? { stereotypeBox } : {},
    ...badgeBox ? { badgeBox } : {},
    maxTextWidth,
    textStackH
  };
}
function participantWidth(p, textWidth, m, units) {
  const explicitW = p.width !== void 0 ? fromPx(units, p.width, "x", m.participantMinWidth) : 0;
  let width = Math.max(m.participantMinWidth, textWidth + 2 * m.participantPadX, explicitW);
  if (m.cells && width % 2 === 0) width += 1;
  return snap(width, m.cells);
}
function participantHeight(p, labels, m, coreShape) {
  const glyphBand = GLYPH_KINDS.has(p.kind) && m.glyphBand > 0 ? m.glyphBand : void 0;
  if (coreShape && labels.labelBox.lines.length === 1) {
    return { height: m.participantMinHeight, glyphBand };
  }
  const { textStackH } = labels;
  if (m.cells || !GLYPH_KINDS.has(p.kind)) {
    const height2 = Math.max(m.participantMinHeight, textStackH + 2 * m.participantPadY);
    return { height: snap(height2, m.cells) };
  }
  const glyphHeight = glyphBand ?? m.glyphClassicHeight;
  const height = Math.max(
    m.participantMinHeight,
    Math.max(glyphHeight, textStackH) + 2 * m.participantPadY
  );
  return {
    height: snap(height, m.cells),
    ...glyphBand !== void 0 ? { glyphBand } : {}
  };
}
function visualParticipant(p, cells) {
  if (cells || p.kind !== "starter" || p.annotator === void 0) return p;
  const type = p.annotator.toLowerCase();
  const kind = [...GLYPH_KINDS].find((key) => key === type);
  return kind === void 0 ? p : { ...p, kind };
}
function measuredParticipantFields(p, labels, m, labelWidth, optional) {
  const { emoji, reservedIcon, glyphBand } = optional;
  return {
    id: p.id,
    ast: p.ast,
    label: p.label,
    kind: p.kind,
    isImplicitStarter: false,
    ...participantMetadata(p),
    labelBox: labels.labelBox,
    ...!m.cells ? { labelWidth } : {},
    ...emoji ? { emoji } : {},
    ...reservedIcon ? { reservedIcon: true } : {},
    ...labels.stereotypeBox ? { stereotypeBox: labels.stereotypeBox } : {},
    ...labels.badgeBox ? { badgeBox: labels.badgeBox } : {},
    ...glyphBand !== void 0 ? { glyphBand } : {}
  };
}
function participantSlotWidth(m, measurement, width, coreShape) {
  if (m.cells) return {};
  return {
    slotWidth: coreShape ? coreParticipantSlot(measurement, m.actorMargin) : width + m.actorMargin
  };
}
function measureParticipant(source, fonts, m, units, ctx) {
  const p = visualParticipant(source, m.cells);
  const reservedIcon = !m.cells && reservesCoreIconSlot(p.annotator);
  const labels = measureParticipantLabels(p, fonts, m, ctx, reservedIcon);
  const iconWidth = !m.cells && (GLYPH_KINDS.has(p.kind) || reservedIcon) ? (m.glyphBand || m.glyphClassicHeight) + 4 : 0;
  const emoji = separateEmojiRow(p, m, reservedIcon) && p.emoji !== void 0 ? emojiGlyph(p.emoji) : void 0;
  const labelWidth = Math.max(
    coreTextWidth(resolveEmoji(p.label), fonts.bold, ctx, "svg"),
    labels.labelBox.width
  );
  const defaultGlyphBand = m.glyphBand === 0 || m.glyphBand === m.glyphClassicHeight;
  const coreShape = !m.cells && p.width === void 0 && defaultGlyphBand && !labels.badgeBox;
  const measurement = {
    textWidth: labelWidth,
    icon: iconWidth > 0,
    emoji: emoji !== void 0,
    ...labels.stereotypeBox ? { stereotypeWidth: coreTextWidth(`\xAB${p.stereotype}\xBB`, fonts.bold, ctx, "svg") } : {}
  };
  const width = coreShape ? coreParticipantWidth(measurement) : participantWidth(p, labels.maxTextWidth + iconWidth + (emoji ? 20 : 0), m, units);
  const { height, glyphBand } = participantHeight(p, labels, m, coreShape);
  return {
    ...measuredParticipantFields(p, labels, m, labelWidth, { emoji, reservedIcon, glyphBand }),
    width,
    ...participantSlotWidth(m, measurement, width, coreShape),
    height,
    x: 0,
    centerX: 0
  };
}
function messageDemandWidth(label, fonts, ctx) {
  return ctx.units.id === "cell" ? measureText(label, fonts.main, ctx).width : coreTextWidth(label, fonts.main, ctx, "column-gap");
}
function pushCallDemands(stmt, label, fonts, ctx, out) {
  out.push({
    from: stmt.from,
    to: stmt.to,
    labelWidth: messageDemandWidth(label, fonts, ctx),
    ...stmt.kind === "create" ? { creation: true } : {}
  });
  collectMessageDemands(stmt.statements, fonts, ctx, out);
  const ret = assignmentReturn(stmt);
  if (ret !== void 0) {
    out.push({
      from: stmt.to,
      to: stmt.from,
      labelWidth: messageDemandWidth(ret, fonts, ctx)
    });
  }
}
function collectStatementDemands(stmt, fonts, ctx, out) {
  if (stmt.kind === "sync") {
    pushCallDemands(stmt, formatSyncLabel(stmt, ctx.units.id === "cell"), fonts, ctx, out);
    return;
  }
  if (stmt.kind === "create") {
    pushCallDemands(stmt, formatCreateLabel(stmt, ctx.units.id === "cell"), fonts, ctx, out);
    return;
  }
  if (stmt.kind === "async" || stmt.kind === "return") {
    out.push({
      from: stmt.from,
      to: stmt.to,
      labelWidth: messageDemandWidth(stmt.label, fonts, ctx)
    });
    return;
  }
  if (stmt.kind === "fragment") {
    for (const sec of stmt.sections) collectMessageDemands(sec.statements, fonts, ctx, out);
  }
}
function collectMessageDemands(statements, fonts, ctx, out) {
  for (const stmt of statements) {
    collectStatementDemands(stmt, fonts, ctx, out);
  }
}
function placePositions(columns, gaps, cells) {
  let cursor = 0;
  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    col.x = cursor;
    col.centerX = cursor + half(col.width, cells);
    cursor += col.width + (gaps[i] ?? 0);
  }
}
function expandSelfGap(columns, gaps, idx, labelWidth, m) {
  if (idx >= gaps.length) return;
  const selfNeed = Math.max(m.selfLoopReach, labelWidth) + m.messageLabelPadX;
  const current = half(columns[idx].width, m.cells) + gaps[idx] + half(columns[idx + 1].width, m.cells);
  if (current < selfNeed) gaps[idx] = gaps[idx] + snap(selfNeed - current, m.cells);
}
function expandSpanGaps(columns, gaps, lo, hi, needed, cells) {
  let span = half(columns[lo].width, cells) + half(columns[hi].width, cells);
  for (let i = lo; i < hi; i++) span += gaps[i];
  for (let i = lo + 1; i < hi; i++) span += columns[i].width;
  if (span >= needed) return;
  const share = snap((needed - span) / (hi - lo), cells);
  for (let i = lo; i < hi; i++) gaps[i] = gaps[i] + share;
}
function expandGapsForMessages(columns, indexOf, gaps, demands, m) {
  const numExtra = m.cells && m.showSequenceNumbers ? m.numberRadius * 2 + m.numberOffsetX : 0;
  for (const d of demands) {
    const fi = indexOf.get(d.from);
    const ti = indexOf.get(d.to);
    if (fi === void 0 || ti === void 0) continue;
    if (fi === ti) {
      expandSelfGap(columns, gaps, fi, d.labelWidth, m);
      continue;
    }
    const needed = d.labelWidth + m.messageLabelPadX + numExtra;
    expandSpanGaps(columns, gaps, Math.min(fi, ti), Math.max(fi, ti), needed, m.cells);
  }
}
function placeSpanPositions(columns, indexOf, demands, m, spend) {
  const slots = columns.map((column) => column.slotWidth ?? column.width + m.actorMargin);
  const constraints = slots.slice(1).map((slot, i) => ({
    from: i,
    to: i + 1,
    length: (slots[i] + slot) / 2
  }));
  for (const demand of demands) {
    const from = indexOf.get(demand.from);
    const to = indexOf.get(demand.to);
    if (from === void 0 || to === void 0 || from === to) continue;
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const creationWidth = demand.creation ? slots[to] / 2 : 0;
    constraints.push({
      from: lo,
      to: hi,
      length: demand.labelWidth + creationWidth + m.messageLabelPadX
    });
  }
  const positions = solveSpanPositions(columns.length, constraints, spend);
  const origin = (slots[0] ?? 0) / 2;
  for (const [i, column] of columns.entries()) {
    column.centerX = origin + positions[i];
    column.x = column.centerX - column.width / 2;
  }
}
function expandSingleGroup(columns, indexOf, gaps, g, m) {
  if (!g.labelBox || g.participants.length === 0) return;
  const indices = g.participants.map((id) => indexOf.get(id)).filter((idx) => idx !== void 0);
  if (indices.length === 0) return;
  const lo = Math.min(...indices);
  const hi = Math.max(...indices);
  let span = columns[lo].width;
  for (let i = lo; i < hi; i++) span += gaps[i] + columns[i + 1].width;
  const needed = g.labelBox.width + 2 * m.groupPadX;
  if (span >= needed) return;
  const deficit = snap(needed - span, m.cells);
  if (lo === hi) {
    columns[lo].width += deficit;
    return;
  }
  const share = snap(deficit / (hi - lo), m.cells);
  for (let i = lo; i < hi; i++) gaps[i] = gaps[i] + share;
}
function expandForGroups(columns, indexOf, gaps, groups, m) {
  for (const g of groups) {
    expandSingleGroup(columns, indexOf, gaps, g, m);
  }
}
function measureGroups(model, fonts, ctx) {
  return model.groups.map((g) => ({
    id: g.id,
    ast: g.ast,
    ...g.label !== void 0 ? { label: g.label } : {},
    ...g.label !== void 0 ? { labelBox: measureText(g.label, fonts.bold, ctx, Infinity, "group") } : {},
    ...g.color !== void 0 ? { color: g.color } : {},
    participants: g.participants
  }));
}
function initialGaps(columns, m) {
  const gaps = [];
  for (let i = 0; i + 1 < columns.length; i++) {
    const left = columns[i];
    const right = columns[i + 1];
    let gap = m.actorMargin;
    if (left.groupId !== right.groupId) {
      gap += (left.groupId !== void 0 ? m.groupPadX : 0) + (right.groupId !== void 0 ? m.groupPadX : 0);
    }
    gaps.push(gap);
  }
  return gaps;
}
function computeGroupHeaderHeight(groups, m) {
  if (groups.length === 0) return 0;
  const maxLabelH = groups.reduce((acc, g) => Math.max(acc, g.labelBox?.height ?? 0), 0);
  return snap(m.groupPadTop + (maxLabelH > 0 ? maxLabelH + m.groupLabelGap : 0), m.cells);
}
function layoutColumns(model, fonts, m, ctx) {
  const columns = [];
  if (model.hasImplicitStarter || !m.cells && model.participants.length === 0) {
    columns.push(measureImplicitStarter(fonts, m, ctx));
  }
  for (const p of model.participants) {
    columns.push(measureParticipant(p, fonts, m, ctx.units, ctx));
  }
  const byId = /* @__PURE__ */ new Map();
  const indexOf = /* @__PURE__ */ new Map();
  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    byId.set(col.id, col);
    indexOf.set(col.id, i);
  }
  const groups = measureGroups(model, fonts, ctx);
  const budget = m.cells ? ctx.config.ascii?.maxWidth : void 0;
  const naturalWidth = columns.reduce((n, c) => n + c.width, 0) + m.actorMargin * Math.max(0, columns.length - 1);
  const gaps = initialGaps(
    columns,
    typeof budget === "number" && naturalWidth > budget ? { ...m, actorMargin: 1 } : m
  );
  const demands = [];
  collectMessageDemands(model.statements, fonts, ctx, demands);
  if (m.cells) {
    expandGapsForMessages(columns, indexOf, gaps, demands, m);
    expandForGroups(columns, indexOf, gaps, groups, m);
    placePositions(columns, gaps, true);
  } else {
    placeSpanPositions(columns, indexOf, demands, m, ctx.spend);
  }
  const topCols = columns.filter((c) => c.createdBy === void 0);
  const heightSource = topCols.length > 0 ? topCols : columns;
  const headerHeight = heightSource.length > 0 ? Math.max(...heightSource.map((c) => c.height)) : 0;
  for (const col of topCols) col.height = headerHeight;
  const groupHeaderHeight = computeGroupHeaderHeight(groups, m);
  return { columns, byId, indexOf, groups, headerHeight, groupHeaderHeight };
}

// diagram-zenuml/src/layout/fragment-labels.ts
function formatGuardLabel(kind, written, isFirst) {
  const label = written === void 0 ? void 0 : resolveEmoji(written);
  if (isFirst) return label ? `[${label}]` : void 0;
  if (label) return `[${kind} ${label}]`;
  return `[${kind}]`;
}
function fragmentGuardText(stmt) {
  const written = stmt.sections[0]?.label ?? stmt.label;
  if (!written) return {};
  const guardCondition = resolveEmoji(written);
  if (stmt.fragment === "alt" || stmt.fragment === "opt")
    return { guardCondition, guardKeyword: "if" };
  if (stmt.fragment === "loop")
    return { guardCondition, guardKeyword: stmt.sections[0]?.kind ?? "loop" };
  return { guardCondition };
}
function measureFragmentGuard(stmt, fonts, ctx, m) {
  const firstSection = stmt.sections[0];
  const guardLabel = formatGuardLabel(
    firstSection?.kind ?? stmt.fragment,
    firstSection?.label ?? stmt.label,
    true
  );
  if (!guardLabel) return { guardH: 0 };
  const guardBox = measureText(guardLabel, fonts.small, ctx, Infinity, void 0, false);
  const guardH = guardBox.height + (m.cells ? 1 : 6);
  return { guardLabel, guardBox, guardH };
}
function positionFragmentSections(sections, x1, m) {
  return sections.map(
    (s) => s.labelBox ? {
      ...s,
      labelX: x1 + m.fragmentTabPadX + s.labelBox.width / 2,
      labelY: s.y + m.fragmentSectionHeaderH / 2
    } : s
  );
}
function buildFragmentGuardFields(guardLabel, guardBox, tabRect, topY, m) {
  if (!guardLabel || !guardBox) return {};
  return {
    guardLabel,
    guardBox,
    guardX: tabRect.x + (m.cells ? tabRect.width + m.fragmentGuardGapX : 4) + guardBox.width / 2,
    guardY: m.cells ? topY + tabRect.height / 2 : tabRect.y + tabRect.height + 19 - guardBox.baseline + guardBox.height / 2
  };
}

// diagram-zenuml/src/layout/core-frame.ts
function collectFrame(statements, index, frames, origin) {
  let left = Infinity;
  let right = -Infinity;
  const touch = (id) => {
    const v = index.get(id);
    if (v === void 0) return;
    left = Math.min(left, v);
    right = Math.max(right, v);
  };
  for (const stmt of statements) {
    if ("from" in stmt) {
      touch(stmt.from);
      if (stmt.kind !== "return" || stmt.explicitArrow) touch(stmt.to);
    }
    if ("statements" in stmt) {
      const child = collectFrame(stmt.statements, index, frames, stmt.to);
      left = Math.min(left, child.left);
      right = Math.max(right, child.right);
      continue;
    }
    if (stmt.kind !== "fragment" && stmt.kind !== "ref") continue;
    const frame = childFrame(stmt, index, origin);
    frames.push(frame);
    left = Math.min(left, frame.left);
    right = Math.max(right, frame.right);
  }
  return { left, right, frames };
}
function childFrame(stmt, index, origin) {
  const children = [];
  const own = stmt.kind === "ref" ? stmt.participants.reduce(
    (r, id) => {
      const i = index.get(id);
      return i === void 0 ? r : { left: Math.min(i, r.left), right: Math.max(i, r.right) };
    },
    { left: Infinity, right: -Infinity }
  ) : collectFrame(
    stmt.sections.flatMap((s) => s.statements),
    index,
    children,
    origin
  );
  const hasRefSpan = stmt.kind === "ref" && own.left < own.right;
  const originIndex = hasRefSpan ? void 0 : index.get(origin);
  const frameLeft = Math.min(originIndex ?? Infinity, own.left);
  const frameRight = Math.max(originIndex ?? -Infinity, own.right);
  return { ast: stmt.ast, left: frameLeft, right: frameRight, children };
}
function longestPath(frame, edge, spend) {
  spend?.(frame.children.length + 1);
  let depth = 0;
  for (const child of frame.children) {
    if (child[edge] === frame[edge]) depth = Math.max(depth, longestPath(child, edge, spend));
  }
  return depth + 1;
}
function measureCoreFrames(statements, cols, spend) {
  const roots = collectFrame(statements, cols.indexOf, [], IMPLICIT_STARTER).frames;
  const frames = /* @__PURE__ */ new Map();
  let left = 0;
  let right = 0;
  const rootSet = new Set(roots);
  const pending = [...roots];
  while (pending.length) {
    const frame = pending.pop();
    const l = cols.columns[frame.left];
    const r = cols.columns[frame.right];
    const borderLeft = longestPath(frame, "left", spend) * FRAGMENT_PADDING;
    const borderRight = longestPath(frame, "right", spend) * FRAGMENT_PADDING;
    if (l && r) {
      const spanLeft = l.centerX - (l.slotWidth ?? l.width) / 2;
      const spanRight = r.centerX + (r.slotWidth ?? r.width) / 2;
      frames.set(frame.ast, {
        x1: spanLeft - borderLeft,
        contentInsetLeft: borderLeft + (l.slotWidth ?? l.width) / 2,
        x2: Math.max(spanRight, spanLeft + 100) + borderRight
      });
    } else {
      const last = cols.columns.at(-1);
      const width = last ? last.centerX + (last.slotWidth ?? last.width) / 2 : 0;
      frames.set(frame.ast, {
        x1: -borderLeft,
        x2: Math.max(200, width) - borderLeft,
        contentInsetLeft: borderLeft
      });
    }
    if (rootSet.has(frame)) {
      left = Math.max(left, borderLeft);
      right = Math.max(right, borderRight);
    }
    pending.push(...frame.children);
  }
  return { frames, left, right };
}

// diagram-zenuml/src/layout/core-vertical.ts
function isCollapsedCoreReturn(row) {
  return row?.kind === "return" && row.height - row.commentHeight === (row.isSelf ? 4 : 0);
}
function coreMessageHeight(kind, isSelf) {
  if (!isSelf) return 16;
  return CORE_SELF_CALL[kind].height;
}
function layoutBlock(statements, block, layout) {
  if (!statements.length) return block.top;
  let cursor = block.top + CORE_STATEMENT_MARGIN;
  const prefix = block.prefix ? block.prefix + "." : "";
  let skipped = 0;
  for (const [index, stmt] of statements.entries()) {
    if (block.parallel && index !== 0) cursor += 1;
    const number2 = prefix + ((block.offset ?? 0) + index + skipped + 1);
    const insertion = layout.rows.length;
    const row = measureRow(
      stmt,
      { ...block, top: cursor },
      layout,
      number2,
      index === 0,
      index === statements.length - 1
    );
    layout.rows[insertion] = row;
    layout.byAst.set(stmt.ast, row);
    const empty = layout.emptyAfter?.get(stmt.ast) ?? 0;
    skipped += empty;
    cursor += row.height + CORE_STATEMENT_MARGIN + empty * (CORE_STATEMENT_MARGIN + (block.parallel ? 1 : 0));
  }
  return cursor;
}
function measureRow(stmt, block, layout, number2, first, last) {
  const isSelf = "from" in stmt && stmt.from === stmt.to && !(stmt.kind === "sync" && stmt.targetsVirtualStarter);
  const hasBlock = "statements" in stmt && (stmt.statements.length > 0 || stmt.kind !== "create" && stmt.hasBlock === true);
  const commentHeight = layout.measureComment(stmt);
  const height = measureStatement(
    stmt,
    {
      ...block,
      top: block.top,
      prefix: number2
    },
    layout,
    { commentHeight, isSelf, hasBlock, isLast: last }
  );
  return {
    key: stmt.ast,
    kind: stmt.kind,
    depth: block.depth,
    top: block.top,
    height,
    commentHeight,
    number: number2,
    isSelf,
    hasBlock,
    assignment: "assignee" in stmt && !!stmt.assignee,
    ...block.parentBlockKind ? { parentBlockKind: block.parentBlockKind } : {},
    ...block.sectionReset && first ? { sectionReset: true } : {}
  };
}
function measureCall(stmt, block, layout, commentHeight, isSelf, hasBlock) {
  if (stmt.kind === "create") layout.creationTops.set(stmt.to, block.top + commentHeight);
  const height = stmt.kind === "create" ? 40 : coreMessageHeight("sync", isSelf);
  const start = block.top + commentHeight + height;
  const body = hasBlock ? layoutBlock(
    stmt.statements,
    {
      top: start,
      depth: block.depth + 1,
      prefix: block.prefix,
      insideOccurrence: true,
      parentBlockKind: stmt.kind
    },
    layout
  ) - start + 2 : 22;
  const assignment = stmt.assignee && (stmt.kind === "create" || !isSelf);
  const returnHeight = stmt.kind === "create" && hasBlock ? 16 : 12;
  return commentHeight + height + body + (assignment ? returnHeight : 0);
}
function measureFragment(stmt, block, layout, commentHeight) {
  let cursor = block.top + FRAME_STROKE + FRAGMENT_TAB_HEIGHT + commentHeight;
  let offset = 0;
  for (const [index, section] of stmt.sections.entries()) {
    if (stmt.fragment === "alt") cursor += CORE_FRAGMENT_GUARD;
    else if (stmt.fragment === "try" && index > 0) cursor += 20;
    else if (stmt.fragment !== "try" && stmt.fragment !== "section" && section.label) {
      cursor += CORE_FRAGMENT_GUARD;
    }
    if (index > 0) cursor += 8 + 1;
    cursor = layoutBlock(
      section.statements,
      {
        top: cursor,
        depth: block.depth + 1,
        prefix: block.prefix,
        offset,
        insideOccurrence: block.insideOccurrence,
        sectionReset: index > 0,
        parallel: stmt.fragment === "par"
      },
      layout
    );
    offset += section.statements.length;
    for (const stat of section.statements) offset += layout.emptyAfter?.get(stat.ast) ?? 0;
  }
  return cursor - block.top + FRAGMENT_PAD_BOTTOM + FRAME_STROKE;
}
function measureStatement(stmt, block, layout, {
  commentHeight,
  isSelf,
  hasBlock,
  isLast
}) {
  layout.rows.length++;
  switch (stmt.kind) {
    case "sync":
    case "create":
      return measureCall(stmt, block, layout, commentHeight, isSelf, hasBlock);
    case "async":
      return commentHeight + coreMessageHeight("async", isSelf);
    case "return":
      if (isSelf) return commentHeight + (isLast && block.insideOccurrence ? 4 : 20);
      return commentHeight + (isLast && block.insideOccurrence ? 0 : 16);
    case "divider":
      return commentHeight + 40;
    case "ref":
      return commentHeight + layout.measureRef(stmt);
    case "fragment":
      return measureFragment(stmt, block, layout, commentHeight);
  }
}
function layoutCoreVertical(statements, measureComment, measureRef, emptyAfter) {
  const layout = {
    rows: [],
    byAst: /* @__PURE__ */ new Map(),
    creationTops: /* @__PURE__ */ new Map(),
    measureComment,
    measureRef,
    emptyAfter
  };
  const totalHeight = layoutBlock(
    statements,
    { top: 56, depth: 0, prefix: "", insideOccurrence: false },
    layout
  );
  return { ...layout, totalHeight };
}

// diagram-zenuml/src/layout/core-return-debt.ts
function computeReturnDebt(statements, returnHeight, spend) {
  const result = /* @__PURE__ */ new Map();
  const debtByDepth = [0];
  const directDebtByDepth = [0];
  let maxDepth = 0;
  const blockOwnerKeys = [null];
  const blockOwnerKinds = [null];
  const nbAssignShift = [0];
  const blockHasAssignment = [false];
  function closeBlock() {
    const closedDebt = debtByDepth.pop() ?? 0;
    const directDebt = directDebtByDepth.pop() ?? 0;
    const ownerKey = blockOwnerKeys.pop();
    const ownerKind = blockOwnerKinds.pop();
    const hasAssign = blockHasAssignment.pop();
    nbAssignShift.pop();
    maxDepth--;
    const innerDebt = closedDebt - directDebt + Math.max(directDebt - returnHeight, 0);
    if (ownerKey && innerDebt > 0) result.set(`inner:${ownerKey}`, innerDebt);
    if (ownerKey && ownerKind === "sync") {
      debtByDepth[maxDepth] = (debtByDepth[maxDepth] ?? 0) + innerDebt;
      if (hasAssign) debtByDepth[maxDepth] = (debtByDepth[maxDepth] ?? 0) + 4;
    }
  }
  function descendTo(depth) {
    while (maxDepth < depth) {
      maxDepth++;
      debtByDepth.push(0);
      directDebtByDepth.push(0);
      blockOwnerKeys.push(null);
      blockOwnerKinds.push(null);
      blockHasAssignment.push(false);
      nbAssignShift.push(0);
    }
  }
  function addReturnDebt(info, totalDebt) {
    if (info.kind !== "return" || info.isSelf || info.height > 0) return;
    const { depth } = info;
    const directDebt = directDebtByDepth[depth] ?? 0;
    debtByDepth[depth] = (debtByDepth[depth] ?? 0) + returnHeight;
    directDebtByDepth[depth] = directDebt + returnHeight;
    if (directDebt === 0 && totalDebt !== 0 && info.parentBlockKind === "sync") {
      nbAssignShift[depth] = (nbAssignShift[depth] ?? 0) + 1;
    }
  }
  function recordBlockOwner(info) {
    if (info.kind !== "sync" && info.kind !== "create" || !info.hasBlock) return;
    const depth = info.depth + 1;
    const hasAssign = info.kind === "sync" && info.assignment && !info.isSelf;
    if (depth > maxDepth) maxDepth = depth;
    debtByDepth[depth] = 0;
    directDebtByDepth[depth] = 0;
    blockOwnerKeys[depth] = info.key;
    blockOwnerKinds[depth] = info.kind;
    blockHasAssignment[depth] = hasAssign;
  }
  for (const info of statements) {
    const { depth } = info;
    while (maxDepth > depth) closeBlock();
    descendTo(depth);
    if (info.sectionReset && depth < debtByDepth.length) {
      debtByDepth[depth] = 0;
      directDebtByDepth[depth] = 0;
    }
    let totalDebt = 0;
    spend?.(depth + 1);
    for (let d = 0; d <= depth; d++) {
      totalDebt += (debtByDepth[d] ?? 0) + (nbAssignShift[d] ?? 0);
    }
    result.set(info.key, totalDebt);
    addReturnDebt(info, totalDebt);
    recordBlockOwner(info);
  }
  while (maxDepth > 0) closeBlock();
  return result;
}

// diagram-zenuml/src/layout/core-comment.ts
function coreCommentPosition(input) {
  const commentXOffset = input.insideOccurrence ? input.occurrenceSide + 1 : 1;
  return {
    x: input.anchorX + commentXOffset,
    baseline: input.top + COMMENT_FONT_ASCENT,
    height: input.lineCount * COMMENT_LINE_HEIGHT,
    lineHeight: COMMENT_LINE_HEIGHT
  };
}

// diagram-zenuml/src/layout/core-return.ts
function centerOfRightWall(anchor, side) {
  return anchor.layers <= 1 ? anchor.position : anchor.position + side * (anchor.layers - 1);
}
function rightEdgeOfRightWall(anchor, side) {
  return anchor.position + side * anchor.layers;
}
function leftEdgeOfRightWall(anchor, side) {
  return anchor.layers === 0 ? anchor.position : centerOfRightWall(anchor, side) - side;
}
function coreReturnEndpoints(from, to, side) {
  const isReverse = to.position < from.position;
  return {
    fromX: isReverse ? leftEdgeOfRightWall(from, side) : rightEdgeOfRightWall(from, side) + RETURN_STROKE_OFFSET,
    toX: isReverse ? rightEdgeOfRightWall(to, side) + LIFELINE_STROKE : leftEdgeOfRightWall(to, side)
  };
}

// diagram-zenuml/src/layout/message-rows.ts
var MessageRows = class {
  constructor(cols, fonts, m, ctx, statements, placement) {
    this.cols = cols;
    this.fonts = fonts;
    this.m = m;
    this.ctx = ctx;
    this.y = placement.startY;
    this.core = m.cells ? void 0 : layoutCoreVertical(
      statements,
      (stmt) => stmt.comment ? Math.max(1, measureCoreComment(stmt.comment, fonts.bold, ctx).lines.length) * COMMENT_LINE_HEIGHT : 0,
      (stmt) => Math.max(CORE_REF_HEIGHT, 54 + measureText(stmt.label, fonts.title, ctx).height),
      placement.emptyAfter
    );
    this.debt = this.core ? computeReturnDebt(this.core.rows, 16, ctx.spend) : /* @__PURE__ */ new Map();
    this.coreFrames = this.core ? measureCoreFrames(statements, cols, ctx.spend) : void 0;
  }
  messages = [];
  activations = [];
  comments = [];
  fragments = [];
  refs = [];
  dividers = [];
  createdY = /* @__PURE__ */ new Map();
  y;
  row;
  core;
  debt;
  coreFrames;
  seqNo = 0;
  sequencePath = "";
  actStacks = /* @__PURE__ */ new Map();
  openFrames = [];
  get endY() {
    return this.y;
  }
  get coreHeight() {
    return this.core?.totalHeight;
  }
  rowTop(row) {
    return CORE_FRAME_HEADER + row.top + (this.debt.get(row.key) ?? 0);
  }
  walk(statements, offset = 0, parallel = false) {
    const parent = this.sequencePath;
    const prefix = parent ? parent + "." : "";
    for (const [index, stmt] of statements.entries()) {
      this.sequencePath = this.core?.byAst.get(stmt.ast)?.number ?? prefix + (offset + index + 1);
      if (!this.core && parallel && index > 0) this.y += 1;
      this.walkOne(stmt);
    }
    this.sequencePath = parent;
  }
  walkOne(stmt) {
    const enclosing = this.row;
    const row = this.core?.byAst.get(stmt.ast);
    this.row = row;
    if (row) this.y = this.rowTop(row);
    if (stmt.comment && !(row && stmt.kind === "fragment")) {
      this.placeComment(stmt);
    }
    this.dispatchStatement(stmt);
    if (row) this.y = this.rowTop(row) + row.height + CORE_STATEMENT_MARGIN;
    this.row = enclosing;
  }
  dispatchStatement(stmt) {
    switch (stmt.kind) {
      case "sync":
        this.placeSync(stmt);
        break;
      case "create":
        this.placeCreate(stmt);
        break;
      case "async":
        this.placeAsync(stmt);
        break;
      case "return":
        this.placeReturn(stmt);
        break;
      case "fragment":
        this.placeFragment(stmt);
        break;
      case "ref":
        this.placeRef(stmt);
        break;
      case "divider":
        this.placeDivider(stmt);
        break;
    }
  }
  expandFrames(x1, x2) {
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    for (const frame of this.openFrames) {
      frame.minX = Math.min(frame.minX, lo);
      frame.maxX = Math.max(frame.maxX, hi);
      frame.hasContent = true;
    }
  }
  activeDepth(participant) {
    return this.actStacks.get(participant)?.length ?? 0;
  }
  anchorX(participant, side) {
    const col = this.cols.byId.get(participant);
    if (!col) return 0;
    const stack = this.actStacks.get(participant);
    if (!stack || stack.length === 0) return col.centerX;
    const top = stack[stack.length - 1];
    if (side === "left") return top.x;
    if (side === "right") return top.x + this.m.activationWidth;
    return top.x + half(this.m.activationWidth, this.m.cells);
  }
  pushActivation(participant, ast, startY, virtualStarter = false) {
    const col = this.cols.byId.get(participant);
    if (!col && !virtualStarter) return void 0;
    const stack = this.actStacks.get(participant) ?? [];
    const depth = stack.length;
    const center = virtualStarter ? 0 : col.centerX;
    const x = center - Math.floor(this.m.activationWidth / 2) + depth * this.m.activationStepX;
    const bar = {
      participant,
      depth,
      ast,
      x,
      startY,
      ...virtualStarter ? { virtualStarter: true } : {}
    };
    stack.push(bar);
    this.actStacks.set(participant, stack);
    this.expandFrames(x, x + this.m.activationWidth);
    return bar;
  }
  popActivation(bar, endY) {
    if (!bar) return;
    const stack = this.actStacks.get(bar.participant);
    if (stack && stack.length > 0) stack.pop();
    const height = Math.max(this.m.activationMinHeight, endY - bar.startY);
    const rect = {
      x: bar.x,
      y: bar.startY,
      width: this.m.activationWidth,
      height: snap(height, this.m.cells)
    };
    this.activations.push({
      participant: bar.participant,
      depth: bar.depth,
      rect,
      ast: bar.ast,
      ...bar.virtualStarter ? { virtualStarter: true } : {}
    });
    this.expandFrames(rect.x, rect.x + rect.width);
  }
  commentAnchorColumn(stmt) {
    if (stmt.kind === "ref") {
      return stmt.participants.length > 0 ? this.cols.byId.get(stmt.participants[0]) : this.cols.columns[0];
    }
    if (stmt.kind === "fragment" || stmt.kind === "divider") {
      return this.cols.columns[0];
    }
    return this.cols.byId.get(stmt.to) ?? this.cols.byId.get(stmt.from);
  }
  placeComment(stmt) {
    const text = stmt.comment ?? "";
    if (!this.m.cells) {
      this.placeCoreComment(stmt, text);
      return;
    }
    const labelBox = measureText(text, this.fonts.small, this.ctx, this.m.commentMaxWidth);
    const width = snap(labelBox.width + 2 * this.m.commentPadX, this.m.cells);
    const height = snap(labelBox.height + 2 * this.m.commentPadY, this.m.cells);
    const anchor = this.commentAnchorColumn(stmt);
    const cx = anchor ? anchor.centerX : half(width, this.m.cells);
    const x = Math.max(0, snap(cx - half(width, this.m.cells), this.m.cells));
    const rect = { x, y: this.y, width, height };
    this.comments.push({
      ast: stmt.ast,
      rect,
      labelBox,
      text,
      ...anchor ? { participant: anchor.id } : {}
    });
    this.expandFrames(rect.x, rect.x + rect.width);
    this.y += height + this.m.commentGapY;
  }
  placeCoreComment(stmt, text) {
    const from = "from" in stmt ? this.cols.byId.get(stmt.from) : this.commentAnchorColumn(stmt);
    const to = "to" in stmt ? this.cols.byId.get(stmt.to) : void 0;
    const anchor = stmt.kind === "create" && from && to && from.centerX > to.centerX ? to : from;
    const labelBox = measureCoreComment(text, this.fonts.bold, this.ctx);
    const anchorBottom = CORE_FRAME_HEADER + CORE_PARTICIPANT_INSET_TOP + this.cols.headerHeight;
    const top = Math.max(this.y, anchorBottom);
    const placement = coreCommentPosition({
      top,
      anchorX: anchor?.centerX ?? 10,
      insideOccurrence: "from" in stmt && this.activeDepth(stmt.from) > 0,
      occurrenceSide: Math.floor(this.m.activationWidth / 2),
      lineCount: Math.max(1, labelBox.lines.length)
    });
    const rect = { x: placement.x, y: top, width: labelBox.width, height: placement.height };
    this.comments.push({
      ast: stmt.ast,
      rect,
      labelBox,
      text,
      baseline: placement.baseline,
      lineHeight: placement.lineHeight,
      ...anchor ? { participant: anchor.id } : {}
    });
    this.expandFrames(rect.x, rect.x + rect.width);
    this.y += rect.height;
  }
  nextSequenceNumber(implicitReturn) {
    return this.m.showSequenceNumbers && !implicitReturn ? ++this.seqNo : void 0;
  }
  resolveTargetX(to, toCol, ltr, kind, toBoxEdge) {
    if (toBoxEdge && toCol) return ltr ? toCol.x : toCol.x + toCol.width;
    if (!this.m.cells && toCol && (kind === "sync" || kind === "async")) {
      const side = Math.floor(this.m.activationWidth / 2);
      const depth = this.activeDepth(to);
      const direction = ltr ? -1 : 1;
      return toCol.centerX + (kind === "sync" ? direction * side + depth * side : direction * depth * side);
    }
    return this.anchorX(to, ltr ? "left" : "right");
  }
  resolveMessageEndpoints(opts, fromCol, toCol) {
    if (!this.m.cells && opts.kind === "return" && fromCol && toCol) {
      return coreReturnEndpoints(
        { position: fromCol.centerX, layers: this.activeDepth(opts.from) },
        { position: toCol.centerX, layers: this.activeDepth(opts.to) },
        Math.floor(this.m.activationWidth / 2)
      );
    }
    const ltr = (fromCol?.centerX ?? 0) <= (toCol?.centerX ?? 0);
    const depth = this.activeDepth(opts.from);
    const fromX = !this.m.cells && fromCol && depth > 0 && opts.kind !== "return" ? fromCol.centerX + (depth - (ltr ? 0 : 2)) * this.m.activationStepX : this.anchorX(opts.from, ltr ? "right" : "left");
    const toX = this.resolveTargetX(opts.to, toCol, ltr, opts.kind, opts.toBoxEdge);
    return { fromX, toX };
  }
  recordMessage(opts, coords, labelBox, sequenceNumber) {
    const sequenceBadge = this.measureSequenceBadge(
      coords,
      labelBox.width,
      opts.kind,
      opts.returnOrdinal
    );
    const coreReturnBottomPad = opts.kind === "return" && !opts.implicitReturn && isCollapsedCoreReturn(this.row) ? 45.5 : void 0;
    const msg = {
      kind: opts.kind,
      ast: opts.ast,
      from: opts.from,
      to: opts.to,
      fromX: coords.fromX,
      toX: coords.toX,
      y: coords.y,
      ...coords.coreSelfTop === void 0 ? {} : { coreSelfTop: coords.coreSelfTop },
      ...coreReturnBottomPad === void 0 ? {} : { coreReturnBottomPad },
      ...coords.selfLoop ? { selfLoop: coords.selfLoop } : {},
      label: opts.label,
      ...coords.returnType === void 0 ? {} : { returnType: coords.returnType },
      ...coords.selfAssignment === void 0 ? {} : { selfAssignment: coords.selfAssignment },
      labelBox,
      labelX: coords.labelX,
      labelY: coords.labelY,
      dashed: opts.dashed,
      arrowHead: opts.arrowHead,
      ...sequenceNumber !== void 0 ? { sequenceNumber } : {},
      ...sequenceBadge !== void 0 ? { sequenceBadge } : {},
      ...opts.implicitReturn ? { implicitReturn: true } : {}
    };
    this.messages.push(msg);
    return msg;
  }
  measureSequenceBadge(coords, labelWidth, kind, returnOrdinal) {
    if (this.m.cells || !this.m.showSequenceNumbers) return void 0;
    const ref = returnOrdinal === void 0 ? this.sequencePath : this.sequencePath + "." + returnOrdinal;
    const width = this.ctx.measurer.width(ref, this.fonts.small, 0) + 8;
    const straight = !coords.selfLoop && kind !== "return";
    const edge = Math.min(coords.fromX, coords.toX) - 4 + (straight || coords.selfLoop ? 1 : 0);
    const right = Math.min(edge, coords.labelX - labelWidth / 2 - 3);
    let baseline = coords.y - 3.5;
    if (coords.coreSelfTop !== void 0) baseline = coords.coreSelfTop + 12;
    else if (kind === "return") baseline = Math.floor(coords.y) - 3;
    else if (kind === "create") baseline = coords.y - 3;
    return { text: ref, rect: { x: right - width, y: baseline - 12, width, height: 16 } };
  }
  emitMessage(opts) {
    const sequenceNumber = this.nextSequenceNumber(opts.implicitReturn);
    const text = this.m.cells && sequenceNumber !== void 0 ? `${sequenceNumber}. ${opts.label}` : opts.label;
    const labelBox = measureText(text, this.fonts.main, this.ctx, Infinity, "edge");
    const selfReturn = !this.m.cells && opts.kind === "return" && opts.from === opts.to;
    if (opts.from === opts.to && !selfReturn && !opts.virtualStarter) {
      return this.emitSelfMessage(opts, labelBox, sequenceNumber);
    }
    const fromCol = this.cols.byId.get(opts.from);
    const toCol = this.cols.byId.get(opts.to);
    const endpoint = this.resolveMessageEndpoints(opts, fromCol, toCol);
    const fromX = opts.virtualStarter ? this.anchorX(opts.from, "left") : endpoint.fromX;
    const toX = opts.virtualStarter ? Math.floor(this.m.activationWidth / 2) : endpoint.toX;
    const msgY = this.messageY(opts.kind, opts.implicitReturn, labelBox);
    const direction = Math.sign(toX - fromX);
    const labelX = selfReturn ? fromX + 20 + labelBox.width / 2 : (fromX + toX) / 2 + (this.m.cells ? 0 : (opts.kind === "return" ? 0 : 0.5) - direction * 3.5);
    const labelY = this.m.cells ? msgY - this.m.messageLabelGap - labelBox.height / 2 : Math.min(msgY - 2.5 + labelBox.height / 2 - labelBox.baseline, msgY - labelBox.height / 2);
    const msg = this.recordMessage(
      opts,
      { fromX, toX, y: msgY, labelX, labelY },
      labelBox,
      sequenceNumber
    );
    const halfLabel = labelBox.width / 2;
    this.expandFrames(
      Math.min(fromX, toX, labelX - halfLabel),
      Math.max(fromX, toX, labelX + halfLabel)
    );
    this.y = msgY + this.m.messageRowGap;
    return msg;
  }
  messageY(kind, implicitReturn, labelBox) {
    const labelHeight = this.m.cells ? labelBox.height : 15 * labelBox.lines.length;
    const row = this.row;
    const standardCall = row && (kind === "sync" || kind === "async");
    const keywordReturn = row && kind === "return" && !implicitReturn;
    if (standardCall)
      return this.rowTop(row) + row.commentHeight + coreMessageHeight(kind, false) - 0.5;
    if (keywordReturn) {
      const commentOffset = row.commentHeight;
      return this.rowTop(row) + commentOffset + (isCollapsedCoreReturn(row) ? 16.5 : 15.5);
    }
    return snap(this.y + labelHeight + this.m.messageLabelGap, this.m.cells);
  }
  emitSelfMessage(opts, labelBox, sequenceNumber) {
    const row = this.row;
    const column = this.cols.byId.get(opts.from);
    const startX = row && column ? column.centerX + this.activeDepth(opts.from) * Math.floor(this.m.activationWidth / 2) : this.anchorX(opts.from, "right");
    const coreTop = row ? CORE_FRAME_HEADER + row.top + row.commentHeight : void 0;
    const { msgY, right, bottom: bottom2 } = this.selfLoopGeometry(startX, coreTop, opts.kind, labelBox);
    const labelX = coreTop === void 0 ? startX + Math.max(this.m.selfLoopReach / 2, labelBox.width / 2) : startX + 6 + labelBox.width / 2;
    const { labelBaseline } = CORE_SELF_CALL[opts.kind === "async" ? "async" : "sync"];
    const labelY = coreTop === void 0 ? msgY - this.m.messageLabelGap - labelBox.height / 2 : Math.min(
      msgY - labelBox.height / 2,
      coreTop + labelBaseline - labelBox.baseline + labelBox.height / 2
    );
    const selfAssignment = this.selfAssignment(opts.assignee, startX);
    const measuredLabel = selfAssignment ? { ...labelBox, width: selfAssignment.signatureX - startX - 6 + labelBox.width } : labelBox;
    const msg = this.recordMessage(
      opts,
      {
        fromX: startX,
        toX: startX,
        y: msgY,
        labelX,
        labelY,
        selfLoop: { right, bottom: bottom2 },
        ...selfAssignment ? { selfAssignment } : {},
        ...coreTop === void 0 ? {} : { coreSelfTop: coreTop }
      },
      measuredLabel,
      sequenceNumber
    );
    const labelRight = labelX + measuredLabel.width / 2;
    this.expandFrames(startX, Math.max(right, labelRight));
    this.y = bottom2 + this.m.selfLoopAfterGap;
    return msg;
  }
  selfAssignment(name, fromX) {
    if (name === void 0) return void 0;
    const width = (text) => coreTextWidth(text, this.fonts.main, this.ctx, "svg");
    const equalsX = fromX + 6 + width(name) + 4;
    return { name, equalsX, signatureX: equalsX + width("=") + 4 };
  }
  selfLoopGeometry(startX, coreTop, kind, labelBox) {
    const { arrowTop } = CORE_SELF_CALL[kind === "async" ? "async" : "sync"];
    const msgY = coreTop === void 0 ? snap(this.y + labelBox.height + this.m.messageLabelGap, this.m.cells) : coreTop + arrowTop + 2;
    const right = snap(startX + this.m.selfLoopReach, this.m.cells);
    const coreDrop = arrowTop + 15;
    const bottom2 = snap(
      (coreTop ?? msgY) + (coreTop === void 0 ? this.m.selfLoopDrop : coreDrop),
      this.m.cells
    );
    return { msgY, right, bottom: bottom2 };
  }
  finishCallActivation(stmt, bar, barStart, alwaysPadBottom) {
    const assigned = assignmentReturn(stmt);
    if (assigned !== void 0) {
      const retMsg = this.emitMessage({
        kind: "return",
        ast: stmt.ast,
        from: stmt.to,
        to: stmt.from,
        label: assigned,
        dashed: true,
        arrowHead: "open",
        implicitReturn: true,
        returnOrdinal: stmt.statements.length + 1
      });
      this.popActivation(bar, retMsg.selfLoop ? retMsg.selfLoop.bottom : retMsg.y);
      return;
    }
    if (!bar && !alwaysPadBottom) return;
    const barEnd = Math.max(
      barStart + this.m.activationMinHeight,
      this.y - this.m.messageRowGap / 2
    );
    this.popActivation(bar, barEnd);
    this.y = Math.max(this.y, barEnd + this.m.activationPadBottom);
  }
  runCallBody(stmt, barStart, alwaysActivate) {
    if (this.row) {
      this.runCoreCallBody(stmt, barStart, this.row);
      return;
    }
    const hasNested = stmt.statements.length > 0;
    const needsBar = alwaysActivate || hasNested || stmt.assignee !== void 0;
    const top = !this.m.cells && stmt.kind === "sync" ? barStart - 1.5 : barStart;
    const bar = needsBar ? this.pushActivation(stmt.to, stmt.ast, top) : void 0;
    if (!this.m.cells && stmt.kind === "sync" && stmt.from !== stmt.to && !stmt.assignee) {
      if (hasNested) {
        this.walk(stmt.statements);
        const end = this.y + CORE_OCCURRENCE_BORDER_BOTTOM;
        this.popActivation(bar, end);
        this.y = end + CORE_STATEMENT_MARGIN;
      } else {
        this.popActivation(bar, top + this.m.activationMinHeight);
        this.y += this.m.activationMinHeight - CORE_OCCURRENCE_BORDER_BOTTOM;
      }
      return;
    }
    if (hasNested) {
      this.walk(stmt.statements);
    } else if (alwaysActivate || bar) {
      this.y = Math.max(this.y, barStart + this.m.activationMinHeight);
    }
    this.finishCallActivation(stmt, bar, barStart, alwaysActivate);
  }
  runCoreCallBody(stmt, barStart, row) {
    const isSync = stmt.kind === "sync";
    const top = barStart - (isSync ? 1.5 : 2);
    const virtualStarter = stmt.kind === "sync" && stmt.targetsVirtualStarter === true;
    const bar = this.pushActivation(
      virtualStarter ? IMPLICIT_STARTER : stmt.to,
      stmt.ast,
      top,
      virtualStarter
    );
    this.walk(stmt.statements);
    const messageHeight = isSync ? coreMessageHeight("sync", row.isSelf) : 40;
    const innerDebt = this.debt.get("inner:" + stmt.ast) ?? 0;
    const assignment = assignmentReturn(stmt);
    const height = isSync ? row.height - messageHeight - row.commentHeight + 2 + innerDebt + (assignment && row.hasBlock ? 4 : 0) : Math.max(this.rowTop(row) + row.height - top, 24);
    this.popActivation(bar, top + height);
    if (!assignment) return;
    this.emitCoreAssignmentReturn(stmt, assignment, top + height - 2, bar?.depth ?? 0);
  }
  // Core places the synthetic return at the bottom of the occurrence.
  assignmentReturnEndpoints(stmt, barDepth) {
    const from = this.cols.byId.get(stmt.to)?.centerX ?? 0;
    const to = this.cols.byId.get(stmt.from)?.centerX ?? 0;
    const side = Math.floor(this.m.activationWidth / 2);
    const ltr = to < from;
    const fromX = from + (ltr ? -side : side) + 1 + barDepth * side;
    const senderDepth = this.activeDepth(stmt.from);
    const toX = to + this.assignmentReturnTargetShift(stmt.kind === "sync", senderDepth, ltr, side);
    return { fromX, toX };
  }
  assignmentReturnTargetShift(sync, senderDepth, ltr, side) {
    if (!sync)
      return senderDepth ? Math.max(senderDepth - 1, 0) * side + (ltr ? side + 2 : -side) : 0;
    if (senderDepth === 0) return ltr ? 2 : 1;
    return ltr ? senderDepth * side + 2 : (senderDepth - 2) * side;
  }
  emitCoreAssignmentReturn(stmt, assignment, y, barDepth) {
    const { fromX, toX } = this.assignmentReturnEndpoints(stmt, barDepth);
    const labelBox = measureText(assignment, this.fonts.main, this.ctx, Infinity, "edge");
    const opts = {
      kind: "return",
      ast: stmt.ast,
      from: stmt.to,
      to: stmt.from,
      label: assignment,
      dashed: true,
      arrowHead: "open",
      implicitReturn: true,
      returnOrdinal: stmt.statements.length + 1
    };
    const returnType = stmt.assigneeType;
    const direction = fromX > toX ? 1 : -1;
    const labelX = (fromX + toX) / 2 + direction * 3.5;
    const width = (text) => coreTextWidth(text, this.fonts.main, this.ctx, "svg");
    const typedWidth = returnType ? width(assignment) + width(":") + width(returnType) : 0;
    const wide = returnType !== void 0 && typedWidth + 16 > Math.abs(toX - fromX) - 7;
    this.recordMessage(
      opts,
      {
        fromX,
        toX,
        y,
        labelX: wide ? Math.min(fromX, toX) + (direction > 0 ? 7 : 0) + (typedWidth + 16) / 2 : labelX,
        ...returnType === void 0 ? {} : { returnType },
        labelY: Math.min(y - labelBox.height / 2, y - 3 + labelBox.height / 2 - labelBox.baseline)
      },
      returnType ? { ...labelBox, width: typedWidth + 8 } : labelBox,
      void 0
    );
  }
  placeSync(stmt) {
    const showAssignment = !this.m.cells && stmt.assignee;
    const msg = this.emitMessage({
      kind: "sync",
      ...showAssignment ? { assignee: [stmt.assignee, stmt.assigneeType].filter(Boolean).join(":") } : {},
      virtualStarter: !this.m.cells && stmt.targetsVirtualStarter,
      ast: stmt.ast,
      from: stmt.from,
      to: stmt.to,
      label: formatSyncLabel(stmt, this.m.cells),
      dashed: false,
      arrowHead: "filled"
    });
    const barStart = msg.coreSelfTop !== void 0 && this.row ? this.rowTop(this.row) + this.row.commentHeight + coreMessageHeight("sync", true) - 0.5 : msg.selfLoop?.bottom ?? msg.y;
    this.runCallBody(stmt, barStart, true);
  }
};

// diagram-zenuml/src/layout/rows.ts
var RowWalker = class extends MessageRows {
  placeCreatedBox(stmt, toCol) {
    if (this.row && this.core) {
      const top = Math.max(
        CORE_FRAME_HEADER + 28,
        CORE_FRAME_HEADER + (this.core.creationTops.get(stmt.to) ?? this.row.top)
      );
      this.createdY.set(stmt.to, top);
      const label2 = formatCreateLabel(stmt, false);
      const labelBox2 = measureText(label2, this.fonts.main, this.ctx, Infinity, "edge");
      const from = this.cols.byId.get(stmt.from)?.centerX ?? 0;
      const ltr = from <= toCol.centerX;
      const depth = this.activeDepth(stmt.from);
      const fromX = from + (ltr ? 1 : -1) * depth * Math.floor(this.m.activationWidth / 2);
      const toX = ltr ? toCol.x : toCol.x + toCol.width;
      const y = top + toCol.height / 2;
      const labelX = (fromX + toX) / 2 + (ltr ? -2.5 : 3.5);
      this.recordMessage(
        {
          kind: "create",
          ast: stmt.ast,
          from: stmt.from,
          to: stmt.to,
          label: label2,
          dashed: true,
          arrowHead: "open"
        },
        {
          fromX,
          toX,
          y,
          labelX,
          labelY: Math.min(
            y - labelBox2.height / 2,
            y - 3 + labelBox2.height / 2 - labelBox2.baseline
          )
        },
        labelBox2,
        this.nextSequenceNumber()
      );
      this.expandFrames(toCol.x, toCol.x + toCol.width);
      return top + toCol.height;
    }
    const label = formatCreateLabel(stmt, this.m.cells);
    const labelBox = measureText(label, this.fonts.main, this.ctx, Infinity, "edge");
    const boxTopY = snap(this.y, this.m.cells);
    this.createdY.set(stmt.to, boxTopY);
    const midY = snap(boxTopY + half(toCol.height, this.m.cells), this.m.cells);
    this.y = Math.max(this.y, midY - labelBox.height - this.m.messageLabelGap);
    const msg = this.emitMessage({
      kind: "create",
      ast: stmt.ast,
      from: stmt.from,
      to: stmt.to,
      label,
      dashed: false,
      arrowHead: "filled",
      toBoxEdge: true
    });
    const alignedTopY = snap(msg.y - half(toCol.height, this.m.cells), this.m.cells);
    const finalTopY = Math.max(boxTopY, alignedTopY);
    this.createdY.set(stmt.to, finalTopY);
    this.expandFrames(toCol.x, toCol.x + toCol.width);
    const barStart = finalTopY + toCol.height;
    this.y = Math.max(this.y, barStart + this.m.messageRowGap / 2);
    return barStart;
  }
  canCreateParticipantBox(stmt, toCol) {
    return toCol !== void 0 && toCol.createdBy === stmt.ast && stmt.from !== stmt.to && !this.createdY.has(stmt.to);
  }
  placeCreate(stmt) {
    const toCol = this.cols.byId.get(stmt.to);
    let barStart;
    if (this.canCreateParticipantBox(stmt, toCol)) {
      barStart = this.placeCreatedBox(stmt, toCol);
    } else {
      const msg = this.emitMessage({
        kind: "create",
        ast: stmt.ast,
        from: stmt.from,
        to: stmt.to,
        label: formatCreateLabel(stmt, this.m.cells),
        dashed: false,
        arrowHead: "filled"
      });
      barStart = msg.selfLoop ? msg.selfLoop.bottom : msg.y;
    }
    this.runCallBody(stmt, barStart, false);
  }
  placeAsync(stmt) {
    this.emitMessage({
      kind: "async",
      ast: stmt.ast,
      from: stmt.from,
      to: stmt.to,
      label: stmt.label,
      dashed: false,
      arrowHead: "open"
    });
  }
  placeReturn(stmt) {
    this.emitMessage({
      kind: "return",
      ast: stmt.ast,
      from: stmt.from,
      to: stmt.to,
      label: stmt.label,
      dashed: true,
      arrowHead: "open"
    });
  }
  fragmentHorizontalSpan(frame, depth, tabW, guardW, sections) {
    const padX = this.m.fragmentPadX + depth * this.m.fragmentNestStepX;
    let x1;
    let x2;
    if (frame.hasContent) {
      x1 = snap(frame.minX - padX, this.m.cells);
      x2 = snap(frame.maxX + padX, this.m.cells);
    } else {
      const firstCol = this.cols.columns[0];
      const lastCol = this.cols.columns[this.cols.columns.length - 1];
      x1 = firstCol ? firstCol.x : 0;
      x2 = lastCol ? lastCol.x + lastCol.width : mFallbackWidth(this.m);
    }
    const headerMinW = tabW + (guardW > 0 ? this.m.fragmentGuardGapX + guardW + this.m.fragmentTabPadX : 0) + this.m.fragmentTabPadX;
    const sectionMinW = sections.reduce(
      (acc, s) => Math.max(acc, (s.labelBox?.width ?? 0) + 2 * this.m.fragmentTabPadX),
      0
    );
    const minW = Math.max(headerMinW, sectionMinW);
    if (x2 - x1 < minW) x2 = snap(x1 + minW, this.m.cells);
    return [x1, x2];
  }
  placeFragmentDivider(sec, kind, previousY) {
    if (!this.m.cells) this.y += CORE_FRAGMENT_SECTION_SEPARATOR;
    const first = sec.statements[0];
    const row = first && this.core?.byAst.get(first.ast);
    const fallbackY = this.m.cells ? snap(this.y, true) : previousY;
    const guardHeight = kind === "try" ? CORE_TRY_SECTION_LABEL : CORE_FRAGMENT_GUARD;
    const divY = row ? CORE_FRAME_HEADER + row.top - guardHeight - 17 : fallbackY;
    const secText = formatGuardLabel(sec.kind, sec.label, false);
    const secBox = secText ? measureText(secText, this.fonts.small, this.ctx, Infinity, void 0, false) : void 0;
    const cellHeight = Math.max(
      this.m.fragmentSectionHeaderH,
      (secBox?.height ?? 0) + this.m.fragmentSectionGapY
    );
    this.y = divY + (this.m.cells ? cellHeight : guardHeight);
    return this.fragmentDividerLabel(sec, kind, divY, secText, secBox);
  }
  fragmentDividerLabel(sec, kind, divY, secText, secBox) {
    const condition = resolveEmoji(sec.label ?? "");
    const sectionFont = kind === "try" ? this.fonts.bold : this.fonts.small;
    const keyword = this.m.cells ? void 0 : measureFragmentText(sec.kind, sectionFont, this.ctx);
    const conditionWidth = kind === "try" && keyword ? coreTextWidth(condition, this.fonts.bold, this.ctx, "svg") : void 0;
    return {
      ...sec.ast !== void 0 ? { ast: sec.ast } : {},
      kind: sec.kind,
      y: divY,
      ...keyword === void 0 ? {} : { keyword, condition },
      ...conditionWidth === void 0 ? {} : { conditionWidth },
      ...secText !== void 0 ? { label: secText } : {},
      ...secBox !== void 0 ? { labelBox: secBox } : {}
    };
  }
  walkFragmentSections(stmt, topY) {
    const sections = [];
    let offset = 0;
    for (let i = 0; i < stmt.sections.length; i++) {
      const sec = stmt.sections[i];
      if (i > 0) {
        sections.push(this.placeFragmentDivider(sec, stmt.fragment, sections.at(-1)?.y ?? topY));
      }
      if (!this.m.cells && sec.statements.length > 0) this.y += CORE_STATEMENT_MARGIN;
      this.walk(sec.statements, offset, !this.m.cells && stmt.fragment === "par");
      offset += sec.statements.length;
    }
    return sections;
  }
  measureTab(label) {
    const tabBox = measureText(label, this.fonts.bold, this.ctx);
    const tabW = snap(tabBox.width + 2 * this.m.fragmentTabPadX, this.m.cells);
    const tabPadY = this.m.cells ? 0 : 6;
    const tabH = snap(Math.max(this.m.fragmentTabHeight, tabBox.height + tabPadY), this.m.cells);
    return { tabBox, tabW, tabH };
  }
  addCoreParallelSeparators(stmt, sections, contentInsetLeft) {
    if (stmt.fragment !== "par" || !this.core) return;
    for (const statement of stmt.sections[0]?.statements.slice(1) ?? []) {
      const row = this.core.byAst.get(statement.ast);
      if (row) sections.push({ kind: "par", y: CORE_FRAME_HEADER + row.top - 1, contentInsetLeft });
    }
  }
  placeCoreFragmentComment(stmt, left, top, height) {
    if (!stmt.comment || !height) return;
    const labelBox = measureCoreComment(stmt.comment, this.fonts.bold, this.ctx);
    this.comments.push({
      ast: stmt.ast,
      text: stmt.comment,
      rect: { x: left + 1, y: top + 1, width: labelBox.width, height },
      labelBox,
      baseline: top + 16,
      lineHeight: 20
    });
  }
  fragmentHeading(stmt) {
    const customTitle = !this.m.cells && stmt.fragment === "section" && stmt.label ? sectionTabTitle(stmt.label) : void 0;
    if (customTitle) {
      const guard = {};
      return {
        title: { tabLabel: customTitle, customTitle: true },
        ...this.measureTab(customTitle),
        guardH: 0,
        guardLabel: void 0,
        guardBox: void 0,
        guard
      };
    }
    return {
      title: { tabLabel: stmt.fragment },
      ...this.measureTab(stmt.fragment),
      ...measureFragmentGuard(stmt, this.fonts, this.ctx, this.m),
      guard: fragmentGuardText(stmt)
    };
  }
  placeFragment(stmt) {
    const depth = this.openFrames.length;
    const topY = snap(this.y, this.m.cells);
    const commentHeight = this.row?.commentHeight ?? 0;
    const { title, tabBox, tabW, tabH, guardLabel, guardBox, guardH, guard } = this.fragmentHeading(stmt);
    const frame = { depth, minX: Infinity, maxX: -Infinity, hasContent: false };
    this.openFrames.push(frame);
    const headerH = Math.max(tabH, guardH);
    const primaryGuard = stmt.fragment === "alt" || Boolean(guardLabel);
    this.y = topY + (this.m.cells ? headerH + this.m.fragmentPadTop : CORE_FRAGMENT_HEADER + commentHeight + (primaryGuard ? CORE_FRAGMENT_GUARD : 0));
    const sections = this.walkFragmentSections(stmt, topY);
    this.openFrames.pop();
    const [fallbackX1, fallbackX2] = this.fragmentHorizontalSpan(
      frame,
      depth,
      tabW,
      guardBox?.width ?? 0,
      sections
    );
    const coreFrame = this.coreFrames?.frames.get(stmt.ast);
    if (sections.length === 0 && coreFrame) {
      this.addCoreParallelSeparators(stmt, sections, coreFrame.contentInsetLeft);
    }
    const x1 = coreFrame?.x1 ?? fallbackX1;
    const x2 = coreFrame?.x2 ?? fallbackX2;
    const minBottomY = topY + headerH + this.m.fragmentPadTop + this.m.fragmentPadBottom;
    const coreBottomY = this.row ? this.rowTop(this.row) + this.row.height : this.y + CORE_FRAGMENT_BOTTOM;
    const bottomY = this.m.cells ? snap(Math.max(this.y + this.m.fragmentPadBottom, minBottomY), true) : coreBottomY;
    const rect = { x: x1, y: topY, width: x2 - x1, height: bottomY - topY };
    const tabRect = { x: x1, y: topY, width: tabW, height: tabH };
    this.placeCoreFragmentComment(stmt, x1, topY, commentHeight);
    this.recordFragment(stmt, {
      depth,
      rect,
      tabRect,
      topY,
      commentHeight,
      title,
      tabBox,
      guardLabel,
      guardBox,
      guard,
      sections
    });
    this.expandFrames(rect.x, rect.x + rect.width);
    this.y = bottomY + (this.m.cells ? this.m.fragmentAfterGap : CORE_STATEMENT_MARGIN);
  }
  recordFragment(stmt, placement) {
    const {
      depth,
      rect,
      tabRect,
      topY,
      commentHeight,
      title,
      tabBox,
      guardLabel,
      guardBox,
      guard,
      sections
    } = placement;
    const number2 = this.m.showSequenceNumbers ? this.sequencePath : void 0;
    const numberWidth = number2 === void 0 ? 0 : Math.ceil(this.ctx.measurer.width(number2, this.fonts.small, 0) * 64) / 64;
    const guardHeading = !this.m.cells && guard.guardKeyword ? measureFragmentText(guard.guardKeyword, this.fonts.small, this.ctx) : void 0;
    const numbering = number2 === void 0 ? {} : { number: number2, numberWidth };
    const svgTabLabel = this.m.cells ? void 0 : measureFragmentTabLabel(title, this.fonts, this.ctx);
    const svgTab = svgTabLabel ? fragmentTabRect(
      { x: rect.x + 1, y: topY + 1 + commentHeight },
      svgTabLabel.width,
      number2,
      numberWidth
    ) : void 0;
    this.fragments.push({
      ast: stmt.ast,
      ...numbering,
      fragment: stmt.fragment,
      depth,
      rect,
      tabRect: svgTab ?? tabRect,
      ...svgTab && svgTabLabel ? { headerY: svgTab.y, svgTabLabel } : {},
      ...title,
      tabBox,
      ...buildFragmentGuardFields(
        guardLabel,
        guardBox,
        this.m.cells ? tabRect : svgTab,
        topY,
        this.m
      ),
      ...guard.guardCondition === void 0 ? {} : { guardCondition: guard.guardCondition },
      ...guardHeading === void 0 ? {} : { guardHeading },
      sections: positionFragmentSections(sections, rect.x, this.m)
    });
  }
  refSpan(stmt) {
    const coreFrame = this.coreFrames?.frames.get(stmt.ast);
    if (coreFrame) return { x1: coreFrame.x1, x2: coreFrame.x2 };
    const targets = stmt.participants.map((id) => this.cols.byId.get(id)).filter((c) => c !== void 0);
    const columns = targets.length > 0 ? targets : this.cols.columns;
    if (columns.length === 0) return { x1: 0, x2: mFallbackWidth(this.m) };
    return {
      x1: Math.min(...columns.map((c) => c.x)),
      x2: Math.max(...columns.map((c) => c.x + c.width))
    };
  }
  fitRefSpan(stmt, minWidth) {
    const { x1, x2 } = this.refSpan(stmt);
    const width = x2 - x1;
    if (width >= minWidth) return { x1, x2 };
    if (!this.m.cells) return { x1, x2: x1 + minWidth };
    const extra = snap((minWidth - width) / 2, this.m.cells);
    return { x1: x1 - extra, x2: x2 + extra };
  }
  placeRef(stmt) {
    const { tabBox, tabW, tabH } = this.measureTab("ref");
    const labelBox = measureText(
      stmt.label,
      this.m.cells ? this.fonts.main : this.fonts.title,
      this.ctx,
      Infinity,
      void 0,
      false
    );
    const number2 = !this.m.cells && this.m.showSequenceNumbers ? this.sequencePath : void 0;
    const numberWidth = number2 === void 0 ? 0 : Math.ceil(coreTextWidth(number2, this.fonts.small, this.ctx, "svg") * 64) / 64;
    const heading = { tabLabel: "ref", ...number2 === void 0 ? {} : { number: number2, numberWidth } };
    const svgTabLabel = measureFragmentTabLabel(heading, this.fonts, this.ctx);
    const svgTab = fragmentTabRect({ x: 0, y: 0 }, svgTabLabel.width, number2, numberWidth);
    const inset = this.coreFrames?.frames.get(stmt.ast)?.contentInsetLeft ?? 0;
    const bodyPadding = this.m.cells ? 2 * this.m.refPadX : 2 * (Math.abs(refBodyOffset(inset)) + REF_BODY_PADDING);
    const minW = Math.max(
      this.m.cells ? tabW + this.m.refPadX : Math.ceil(svgTab.width) + 22,
      labelBox.width + bodyPadding
    );
    const { x1, x2 } = this.fitRefSpan(stmt, minW);
    const height = this.row ? this.row.height - this.row.commentHeight : snap(Math.max(this.m.refHeight, tabH + labelBox.height + this.m.refGapY), this.m.cells);
    const topY = snap(this.y, this.m.cells);
    const rect = { x: x1, y: topY, width: x2 - x1, height };
    const tabRect = this.m.cells ? { x: x1, y: topY, width: tabW, height: tabH } : { ...svgTab, x: x1 + 1, y: topY + 1 };
    if (!this.m.cells) {
      this.fragments.push({
        ast: stmt.ast,
        fragment: "ref",
        depth: this.openFrames.length,
        rect,
        tabRect,
        tabBox,
        ...heading,
        svgTabLabel,
        refTitle: labelBox,
        refContentInset: inset,
        sections: []
      });
    }
    this.refs.push({
      ast: stmt.ast,
      participants: stmt.participants,
      rect,
      tabRect,
      tabBox,
      labelBox,
      label: stmt.label
    });
    this.expandFrames(rect.x, rect.x + rect.width);
    this.y = topY + height + this.m.refGapY;
  }
  placeDivider(stmt) {
    const labelBox = measureText(stmt.label, this.fonts.bold, this.ctx);
    if (this.row) {
      const first = this.cols.columns[0];
      const last = this.cols.columns.at(-1);
      const x12 = first.centerX - (first.slotWidth ?? first.width) / 2;
      const right = last.centerX + (last.slotWidth ?? last.width) / 2;
      const x22 = Math.max(x12 + 200, right);
      const y = this.y + (this.row.height - this.row.commentHeight) / 2;
      const label = resolveEmoji(stmt.label);
      const width = coreTextWidth(label, this.fonts.bold, this.ctx, "svg");
      const boxWidth = width + 2 * (DIVIDER_PADDING_X + FRAME_STROKE);
      this.dividers.push({
        ast: stmt.ast,
        label,
        x1: x12,
        x2: x22,
        y,
        labelBox: { ...labelBox, width },
        labelRect: {
          x: (x12 + x22 - boxWidth) / 2,
          y: y - DIVIDER_BOX_HEIGHT / 2,
          width: boxWidth,
          height: DIVIDER_BOX_HEIGHT
        }
      });
      return;
    }
    const boxW = snap(labelBox.width + 2 * this.m.dividerPadX, this.m.cells);
    const boxH = snap(labelBox.height + 2 * this.m.dividerPadY, this.m.cells);
    const firstCol = this.cols.columns[0];
    const lastCol = this.cols.columns[this.cols.columns.length - 1];
    const baseX1 = firstCol ? firstCol.x : 0;
    const baseX2 = lastCol ? lastCol.x + lastCol.width : Math.max(boxW, mFallbackWidth(this.m));
    const cx = (baseX1 + baseX2) / 2;
    const x1 = Math.min(baseX1, cx - boxW / 2 - this.m.dividerPadX);
    const x2 = Math.max(baseX2, cx + boxW / 2 + this.m.dividerPadX);
    const topY = snap(this.y, this.m.cells);
    const midY = topY + half(boxH, this.m.cells);
    const labelRect = {
      x: cx - boxW / 2,
      y: topY,
      width: boxW,
      height: boxH
    };
    this.dividers.push({
      ast: stmt.ast,
      y: midY,
      x1,
      x2,
      labelRect,
      labelBox,
      label: stmt.label
    });
    this.expandFrames(x1, x2);
    this.y = topY + boxH + this.m.dividerGapY;
  }
};
function mFallbackWidth(m) {
  return Math.max(m.participantMinWidth, m.emptyWidth);
}
function layoutRows(statements, cols, fonts, m, ctx, placement) {
  const walker = new RowWalker(cols, fonts, m, ctx, statements, placement);
  walker.walk(statements);
  return {
    messages: walker.messages,
    activations: walker.activations,
    comments: walker.comments,
    fragments: walker.fragments,
    refs: walker.refs,
    dividers: walker.dividers,
    createdY: walker.createdY,
    endY: walker.endY,
    ...walker.coreFrames ? { coreBorders: walker.coreFrames } : {},
    ...walker.coreHeight !== void 0 ? { coreHeight: walker.coreHeight } : {}
  };
}

// diagram-zenuml/src/layout/layout.ts
function participantMetaFields(col) {
  return {
    ...col.isStarter !== void 0 ? { isStarter: col.isStarter } : {},
    ...col.annotator !== void 0 ? { annotator: col.annotator } : {},
    ...col.stereotype !== void 0 ? { stereotype: col.stereotype } : {},
    ...col.color !== void 0 ? { color: col.color } : {},
    ...col.groupId !== void 0 ? { groupId: col.groupId } : {}
  };
}
function participantExtraBoxes(col) {
  return {
    ...col.emoji !== void 0 ? { emoji: col.emoji } : {},
    ...col.labelWidth !== void 0 ? { labelWidth: col.labelWidth } : {},
    ...col.glyphBand !== void 0 ? { glyphBand: col.glyphBand } : {},
    ...col.reservedIcon ? { reservedIcon: true } : {},
    ...col.stereotypeBox !== void 0 ? { stereotypeBox: col.stereotypeBox } : {},
    ...col.badgeBox !== void 0 ? { badgeBox: col.badgeBox } : {}
  };
}
function buildParticipant(col, created, headerTopY, bottomY) {
  const topY = created ?? headerTopY;
  const lifelineTopY = topY + col.height;
  return {
    id: col.id,
    ast: col.ast,
    label: col.label,
    kind: col.kind,
    isImplicitStarter: col.isImplicitStarter,
    ...participantMetaFields(col),
    x: col.x,
    centerX: col.centerX,
    width: col.width,
    height: col.height,
    topY,
    bottomY: Math.max(bottomY, lifelineTopY),
    lifelineTopY,
    ...created !== void 0 ? { createdY: created } : {},
    labelBox: col.labelBox,
    ...participantExtraBoxes(col)
  };
}
function buildParticipants(columns, createdY, headerTopY, bottomY) {
  return columns.map((col) => buildParticipant(col, createdY.get(col.id), headerTopY, bottomY));
}
function buildGroups(cols, participants, groupTopY, groupBottomY, m) {
  const byId = new Map(participants.map((p) => [p.id, p]));
  const out = [];
  for (const g of cols.groups) {
    const members = g.participants.map((id) => byId.get(id)).filter((p) => p !== void 0);
    if (members.length === 0) continue;
    const minX = Math.min(...members.map((p) => p.x)) - m.groupPadX;
    const maxX = Math.max(...members.map((p) => p.x + p.width)) + m.groupPadX;
    const rect = !m.cells ? coreGroupGeometry(members, groupBottomY) : {
      x: minX,
      y: groupTopY,
      width: maxX - minX,
      height: groupBottomY - groupTopY
    };
    out.push({
      id: g.id,
      ast: g.ast,
      rect,
      ...g.label !== void 0 ? { label: g.label } : {},
      ...g.labelBox !== void 0 ? { labelBox: g.labelBox } : {},
      ...g.color !== void 0 ? { color: g.color } : {},
      participants: g.participants
    });
  }
  return out;
}
function stretchDividers(dividers, x1, x2) {
  return dividers.map((d) => {
    const left = Math.min(d.x1, x1);
    const right = Math.max(d.x2, x2);
    const cx = (left + right) / 2;
    return {
      ...d,
      x1: left,
      x2: right,
      labelRect: {
        ...d.labelRect,
        x: cx - d.labelRect.width / 2
      }
    };
  });
}
function rectFromBounds(x1, y1, x2, y2) {
  return { x: x1, y: y1, width: Math.max(0, x2 - x1), height: Math.max(0, y2 - y1) };
}
function addParticipantExtents(box, participants, mirrorActors) {
  for (const p of participants) {
    box.add(rectFromBounds(p.x, p.topY, p.x + p.width, p.bottomY));
    if (mirrorActors && !p.isImplicitStarter) {
      box.add({ x: p.x, y: p.bottomY, width: p.width, height: p.height });
    }
  }
}
function addMessageExtents(box, messages) {
  for (const msg of messages) {
    if (msg.sequenceBadge) box.add(msg.sequenceBadge.rect);
    const right = Math.max(msg.fromX, msg.toX, msg.selfLoop?.right ?? -Infinity);
    const left = Math.min(msg.fromX, msg.toX);
    const bottom2 = msg.selfLoop?.bottom ?? msg.y;
    box.add(rectFromBounds(left, msg.y, right, bottom2));
    box.add({
      x: msg.labelX - msg.labelBox.width / 2,
      y: msg.labelY - msg.labelBox.height / 2,
      width: msg.labelBox.width,
      height: msg.labelBox.height
    });
  }
}
function addRowBlockExtents(box, rows) {
  for (const a of rows.activations) box.add(a.rect);
  for (const c of rows.comments) box.add(c.rect);
  for (const f of rows.fragments) {
    box.add(f.rect);
    box.add(f.tabRect);
  }
  for (const r of rows.refs) box.add(r.rect);
  for (const d of rows.dividers) {
    box.add(rectFromBounds(d.x1, d.labelRect.y, d.x2, d.labelRect.y + d.labelRect.height));
  }
}
function computeContentExtent(participants, groups, rows, mirrorActors) {
  const box = new RectUnion();
  addParticipantExtents(box, participants, mirrorActors);
  for (const g of groups) box.add(g.rect);
  addRowBlockExtents(box, rows);
  addMessageExtents(box, rows.messages);
  return box;
}
function finiteRect(box, fallbackW, fallbackH) {
  const r = box.rect();
  if (!Number.isFinite(r.x) || !Number.isFinite(r.y)) {
    return { x: 0, y: 0, width: fallbackW, height: fallbackH };
  }
  return r;
}
function placeRows(model, cols, fonts, m, ctx, placement) {
  const measuredRows = layoutRows(model.statements, cols, fonts, m, ctx, placement);
  const coreRightEdge = !m.cells && cols.columns.length > 0 ? measureCoreRightEdge(
    measuredRows,
    coreContextWidth(model.statements, cols, fonts, ctx),
    measuredRows.coreBorders?.right ?? 0,
    fonts,
    ctx
  ) : void 0;
  const rows = coreRightEdge ? { ...measuredRows, fragments: coreRightEdge.fragments } : measuredRows;
  return { rows, coreRightEdge };
}
function withWorkLimit(input) {
  const limit = input.limits?.maxLayoutWork ?? DEFAULT_LIMITS.maxLayoutWork;
  let work = 0;
  return {
    ...input,
    spend(steps) {
      work += steps;
      if (work > limit)
        throw new LimitError(
          "maxLayoutWork",
          limit,
          work,
          "ZenUML layout exceeded its work limit. Reduce the number of calls or nested fragments."
        );
    }
  };
}
function layoutZenuml(parsed, input) {
  const ctx = withWorkLimit(input);
  const m = zenumlMetrics(ctx.units, ctx.config.zenuml, ctx.theme);
  const compatibility = m.cells ? void 0 : projectCoreCompatibility(parsed, ctx.limits ?? DEFAULT_LIMITS);
  const model = compatibility?.model ?? parsed;
  const fonts = zenumlFonts(ctx);
  const units = ctx.units.id === "cell" ? "cell" : "px";
  const titleText = model.title?.trim();
  const titleBox = titleText ? measureText(titleText, fonts.title, ctx) : void 0;
  const titleTab = titleText && !m.cells ? diagramTitleTab(titleText, fonts, ctx) : void 0;
  const titleBand = titleBox ? snap(titleBox.height + m.titleGapY, m.cells) : 0;
  const cols = layoutColumns(model, fonts, m, ctx);
  const headerTopY = m.cells ? titleBand + cols.groupHeaderHeight : CORE_FRAME_HEADER + CORE_PARTICIPANT_INSET_TOP;
  const groupTopY = m.cells ? titleBand : headerTopY - cols.groupHeaderHeight;
  const rowsStartY = headerTopY + cols.headerHeight + m.firstRowGap;
  const { rows, coreRightEdge } = placeRows(model, cols, fonts, m, ctx, {
    startY: rowsStartY,
    emptyAfter: compatibility?.emptyAfter
  });
  const { coreHeight, participants, groups } = placeLifelines();
  const rawExtent = computeContentExtent(participants, groups, rows, m.mirrorActors);
  const contentRect = finiteRect(rawExtent, m.emptyWidth, m.emptyHeight);
  const dividers = m.cells ? stretchDividers(rows.dividers, contentRect.x, contentRect.x + contentRect.width) : rows.dividers;
  const title = placeTitle();
  for (const d of dividers) {
    rawExtent.add(rectFromBounds(d.x1, d.labelRect.y, d.x2, d.labelRect.y + d.labelRect.height));
  }
  const finalRect = finiteRect(rawExtent, m.emptyWidth, m.emptyHeight);
  const bounds = placeBounds();
  function restoreSource(record2) {
    const ast = compatibility?.source.get(record2.ast);
    return ast === void 0 ? record2 : { ...record2, ast };
  }
  const refDrawings = new Map(
    rows.fragments.filter((f) => f.fragment === "ref").map((f) => [f.ast, f])
  );
  return {
    units,
    participants,
    groups,
    messages: rows.messages.map(restoreSource),
    activations: rows.activations.map(restoreSource),
    comments: rows.comments,
    fragments: rows.fragments.filter((f) => f.fragment !== "ref"),
    refs: rows.refs.map((ref) => {
      const coreFragment = refDrawings.get(ref.ast);
      return coreFragment ? { ...ref, rect: coreFragment.rect, coreFragment } : ref;
    }),
    dividers,
    ...title !== void 0 ? { title } : {},
    mirrorActors: m.mirrorActors,
    bounds
  };
  function placeLifelines() {
    const hasContent = cols.columns.length > 0 || model.statements.length > 0;
    const measuredHeight = rows.coreHeight === void 0 || !hasContent ? void 0 : coreDiagramHeight(rows);
    let lifelineEnd = rows.endY;
    if (measuredHeight !== void 0) lifelineEnd = measuredHeight + 46;
    else if (!m.cells && model.statements.length > 0) lifelineEnd += 39.5;
    const lifelineBottomY = hasContent ? snap(Math.max(lifelineEnd, headerTopY + cols.headerHeight + m.footerGapY), m.cells) : m.emptyHeight;
    const positionedParticipants = buildParticipants(
      cols.columns,
      rows.createdY,
      headerTopY,
      lifelineBottomY
    );
    const maxFooterH = m.mirrorActors ? positionedParticipants.reduce(
      (acc, p) => p.isImplicitStarter ? acc : Math.max(acc, p.height),
      0
    ) : 0;
    const groupBottomY = measuredHeight === void 0 ? lifelineBottomY + maxFooterH + m.groupPadBottom : measuredHeight + 47;
    const positionedGroups = buildGroups(cols, positionedParticipants, groupTopY, groupBottomY, m);
    return {
      coreHeight: measuredHeight,
      participants: positionedParticipants,
      groups: positionedGroups
    };
  }
  function placeTitle() {
    let placedTitle;
    if (titleText && titleBox) {
      const cx = m.cells ? contentRect.x + contentRect.width / 2 : contentRect.x + titleBox.width / 2 - m.diagramMarginX + 5;
      const cy = m.cells ? titleBox.height / 2 : (CORE_FRAME_HEADER - 0.5) / 2;
      placedTitle = {
        text: titleText,
        box: titleBox,
        x: cx,
        y: cy,
        ...titleTab ? { tabRect: titleTab } : {}
      };
      if (m.cells)
        rawExtent.add({
          x: cx - titleBox.width / 2,
          y: cy - titleBox.height / 2,
          width: titleBox.width,
          height: titleBox.height
        });
    }
    return placedTitle;
  }
  function placeBounds() {
    let frameBounds = {
      x: Math.floor(finalRect.x - m.diagramMarginX),
      y: m.cells ? Math.floor(finalRect.y - m.diagramMarginY) : 0,
      width: Math.max(
        1,
        Math.ceil(Math.max(finalRect.width, 1, (titleBox?.width ?? 0) + 10) + 2 * m.diagramMarginX)
      ),
      height: Math.max(
        1,
        Math.ceil(
          m.cells ? finalRect.height + 2 * m.diagramMarginY : finalRect.y + finalRect.height + 1
        )
      )
    };
    if (coreHeight !== void 0 && cols.columns.length && !m.mirrorActors) {
      frameBounds = coreFrameBounds(cols, rows, coreHeight, frameBounds, coreRightEdge?.right);
    }
    return titleTab ? { ...frameBounds, width: Math.max(frameBounds.width, Math.ceil(titleTab.width) + 2) } : frameBounds;
  }
}
function coreDiagramHeight(rows) {
  let occurrenceBottom = 0;
  let otherBottom = 0;
  let returnBottom = 0;
  for (const act of rows.activations)
    occurrenceBottom = Math.max(occurrenceBottom, act.rect.y + act.rect.height - 34);
  for (const msg of rows.messages) {
    if (msg.kind === "return")
      returnBottom = Math.max(
        returnBottom,
        msg.y - 34 + (msg.coreReturnBottomPad ?? (msg.implicitReturn ? 46 : 44.5))
      );
    else if (msg.kind === "create") otherBottom = Math.max(otherBottom, msg.y + 40 - 34);
    else otherBottom = Math.max(otherBottom, (msg.selfLoop?.bottom ?? msg.y) - 34);
  }
  for (const f of [...rows.fragments, ...rows.refs])
    otherBottom = Math.max(otherBottom, f.rect.y + f.rect.height - 34);
  for (const d of rows.dividers) otherBottom = Math.max(otherBottom, d.y - 34);
  return Math.max(
    (rows.coreHeight ?? 0) + 28,
    occurrenceBottom + 13,
    otherBottom + 13,
    returnBottom
  );
}
function coreFrameBounds(cols, rows, height, fallback, coreRight) {
  const last = cols.columns.at(-1);
  const borders = rows.coreBorders ?? { left: 0, right: 0 };
  let left = 11 + borders.left;
  let numberLeft = 0;
  for (const msg of rows.messages) {
    if (msg.sequenceBadge) numberLeft = Math.min(numberLeft, msg.sequenceBadge.rect.x);
  }
  let extent = 0;
  function include(rect) {
    numberLeft = Math.min(numberLeft, rect.x);
    extent = Math.max(extent, rect.x + rect.width);
  }
  for (const d of rows.dividers) include(d.labelRect);
  for (const c of rows.comments) include(c.rect);
  for (const m of rows.messages)
    if (!m.selfLoop) numberLeft = Math.min(numberLeft, m.labelX - m.labelBox.width / 2);
  left += Math.max(0, 10 - left - numberLeft);
  let width = coreRight ?? last.centerX + (last.slotWidth ?? last.width) / 2;
  for (const ref of rows.refs) {
    width = Math.max(width, ref.rect.x + ref.rect.width - borders.right);
  }
  return {
    ...fallback,
    x: -left,
    width: Math.max(width, extent) + left + 11 + borders.right,
    height: height + 47
  };
}

// diagram-zenuml/src/parser/parser-base.ts
var MAX_PARTICIPANT_WIDTH = 2e3;
var HEAD_START = [T.Header, Kind.Newline];
var STMT_START = [
  T.Title,
  T.AccTitle,
  T.AccDescr,
  T.Divider,
  T.Group,
  T.If,
  T.While,
  T.For,
  T.ForEach,
  T.Loop,
  T.Opt,
  T.Par,
  T.Try,
  T.Critical,
  T.Section,
  T.LBrace,
  T.Ref,
  T.Return,
  T.New,
  T.Annotator,
  T.Stereotype,
  T.Modifier,
  T.Ident,
  T.String
];
var PROBE_FOLLOWS = /* @__PURE__ */ kindSet(
  T.LBrace,
  T.RBrace,
  T.LParen,
  T.RParen,
  T.Dot,
  T.Comma,
  T.Colon,
  T.Semi,
  T.Equals,
  T.Arrow,
  T.ReturnArrow
);
var PARTICIPANT_START = /* @__PURE__ */ kindSet(T.Ident, T.String, T.Annotator, T.Stereotype);
var STMT_END = /* @__PURE__ */ kindSet(
  Kind.Newline,
  T.Semi,
  T.RBrace,
  Kind.EOF,
  T.ZenComment
);
var METHOD_NAME_ALLOWED = /* @__PURE__ */ kindSet(
  T.Ident,
  T.String,
  T.As,
  T.Group,
  T.New,
  T.Return,
  T.If,
  T.Else,
  T.While,
  T.For,
  T.ForEach,
  T.Loop,
  T.Opt,
  T.Par,
  T.Try,
  T.Catch,
  T.Finally,
  T.Critical,
  T.Section,
  T.Ref,
  T.Modifier,
  T.Literal,
  T.Header
);
var FOUND_LABELS = {
  [Kind.EOF]: "the end of the text",
  [Kind.Newline]: "a line break",
  [T.LBrace]: "`{`",
  [T.RBrace]: "`}`",
  [T.LParen]: "`(`",
  [T.RParen]: "`)`",
  [T.Dot]: "`.`",
  [T.Comma]: "`,`",
  [T.Colon]: "`:`",
  [T.Semi]: "`;`",
  [T.Equals]: "`=`",
  [T.Arrow]: "`->`",
  [T.ReturnArrow]: "`-->`"
};
function applyAnnotator(out, raw) {
  const mapped = annotatorKind(raw);
  if (mapped === "starter") {
    out.isStarter = true;
    if (out.kind === "participant") out.kind = "starter";
  } else {
    out.kind = mapped;
    out.annotator = raw;
  }
}
var ZenumlParserBase = class {
  constructor(src, options) {
    this.src = src;
    this.options = options;
    const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
    this.pre = pre;
    this.probe = probe;
    const tokens = lex(
      src,
      pre.bodyStart,
      pre.directives.map((d) => d.range),
      probe
    );
    this.c = tokenCursor(tokens, probe, ZENUML_TRIVIA);
    this.builder = new ZenumlBuilder(this.st, options.maxNodes, options.maxEdges);
    this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
  }
  pre;
  st = new ParseState();
  c;
  probe;
  builder;
  maxDepth;
  topAst = [];
  topStmts = [];
  depthReported = false;
  pendingComments = [];
  found() {
    const k = this.c.kind;
    return FOUND_LABELS[k] ?? foundText(k, this.c.text);
  }
  error(message, range = this.c.range, code = ZENUML_PARSE) {
    this.st.diagnostics.error(code, message, range);
  }
  /** Whether the current statement reaches the end, allowing trailing blank lines. */
  atEditableEnd(pos = this.c.pos) {
    const { tokens } = this.c;
    for (let i = pos; i < tokens.length; i++) {
      const kind = tokens.kind[i] ?? Kind.EOF;
      if (kind === Kind.EOF) return true;
      if (kind !== Kind.Newline && ZENUML_TRIVIA[kind] !== 1) return false;
    }
    return true;
  }
  fail(message, range = this.c.range, code = ZENUML_PARSE) {
    this.error(message, range, code);
    throw STOP;
  }
  takeComment() {
    if (this.pendingComments.length === 0) return void 0;
    const joined = this.pendingComments.join("\n");
    this.pendingComments = [];
    return joined;
  }
  clearComments() {
    this.pendingComments = [];
  }
  peekKind(offset) {
    const { tokens } = this.c;
    let idx = this.c.pos;
    let remaining = offset;
    while (remaining > 0 && idx < tokens.length - 1) {
      idx++;
      while (idx < tokens.length - 1 && ZENUML_TRIVIA[tokens.kind[idx] ?? 0] === 1) idx++;
      remaining--;
    }
    return tokens.kind[idx] ?? Kind.EOF;
  }
  skipSeparators(collectComments, expected) {
    const { c } = this;
    for (; ; ) {
      if (expected) c.tested(expected);
      if (c.at(Kind.Newline) || c.at(T.Semi)) {
        c.next();
      } else if (c.at(T.ZenComment)) {
        if (collectComments) this.pendingComments.push(decodeComment(c.text));
        c.next();
      } else if (c.at(T.Wrapper)) {
        c.next();
      } else {
        break;
      }
    }
  }
  skipNewlines() {
    const { c } = this;
    while (c.at(Kind.Newline) || c.at(T.Wrapper)) c.next();
  }
  recoverStatement() {
    const { c } = this;
    c.recovering();
    while (!c.at(Kind.Newline) && !c.at(T.Semi) && !c.at(T.RBrace) && !c.at(Kind.EOF)) {
      c.next();
    }
    if (c.at(Kind.Newline) || c.at(T.Semi)) c.next();
  }
  readStringToken() {
    const { c } = this;
    const range = c.range;
    const decoded = decodeString(c.text);
    if (decoded.unclosed) this.builder.reportUnclosedString(range);
    c.next();
    return { name: decoded.value, range };
  }
  /** The `[emoji]` token right before the current token (spaces allowed between), as written. */
  emojiBefore() {
    const { tokens, pos } = this.c;
    let idx = pos - 1;
    while (idx >= 0 && tokens.kind[idx] === Kind.Space) idx--;
    if (idx < 0 || tokens.kind[idx] !== T.Emoji) return void 0;
    return tokens.source.slice(tokens.start[idx] ?? 0, tokens.end[idx] ?? 0);
  }
  /** Preserves source shortcodes skipped as trivia without adding skipped comments to a label. */
  leadingLabelEmoji() {
    const { tokens, pos } = this.c;
    const glyphs = [];
    for (let i = pos - 1; i >= 0 && ZENUML_TRIVIA[tokens.kind[i]] === 1; i--) {
      if (tokens.kind[i] === T.Emoji) {
        glyphs.push(this.src.slice(tokens.start[i], tokens.end[i]));
      }
    }
    return glyphs.reverse().join(" ");
  }
  /** Reads a name; a `[emoji]` before it is recorded for a participant unless `participant` is false. */
  readName(what, participant = true) {
    const { c } = this;
    const emoji = this.emojiBefore();
    let read;
    if (c.at(T.Ident)) {
      read = { name: c.text, range: c.range };
      c.next();
    } else if (c.at(T.String)) {
      read = this.readStringToken();
    } else {
      return this.fail(`Expected ${what}, got ${this.found()}.`);
    }
    if (participant && emoji !== void 0)
      this.builder.noteEmoji(read.name, emoji.slice(1, -1).trim());
    return read;
  }
  readMethodName() {
    const { c } = this;
    if (METHOD_NAME_ALLOWED[c.kind] !== 1) {
      this.fail(`Expected a method name after \`.\`, got ${this.found()}.`);
    }
    const emoji = this.emojiBefore() ?? "";
    if (c.at(T.String)) return emoji + this.readStringToken().name;
    const name = c.text;
    c.next();
    return emoji + name;
  }
  matchedParens;
  hasClosingParen(open) {
    if (!this.matchedParens) {
      const stack = [];
      this.matchedParens = /* @__PURE__ */ new Set();
      const { tokens } = this.c;
      for (let i = open; i < tokens.length; i++) {
        if (tokens.kind[i] === T.LParen) stack.push(i);
        if (tokens.kind[i] === T.RParen && stack.length) this.matchedParens.add(stack.pop());
      }
    }
    return this.matchedParens.has(open);
  }
  readParenText(what, rejectOpenAtEof = false) {
    const { c } = this;
    if (!c.at(T.LParen)) this.fail(`Expected \`(\` for ${what}, got ${this.found()}.`);
    const matched = this.hasClosingParen(c.pos);
    const openEnd = c.end;
    const openRange = c.range;
    c.next();
    let depth = 1;
    let firstLineBreak;
    while (!c.at(Kind.EOF) && depth > 0) {
      if (c.at(Kind.Newline) && !matched) {
        firstLineBreak = c.pos;
        break;
      }
      if (c.at(T.RParen) && depth === 1) {
        const closeStart = c.start;
        const closeEnd = c.end;
        c.next();
        return { text: this.src.slice(openEnd, closeStart).trim(), end: closeEnd };
      }
      depth += this.argumentParenDelta();
      c.next();
    }
    if (firstLineBreak !== void 0) c.pos = firstLineBreak;
    const message = `Unclosed \`(\` in ${what}; expected \`)\`.`;
    if (rejectOpenAtEof && firstLineBreak === void 0) {
      this.error(message, openRange);
    } else {
      this.st.diagnostics.warning(ZENUML_INCOMPLETE, message, openRange);
    }
    return { text: this.src.slice(openEnd, c.start).trim(), end: c.start };
  }
  argumentParenDelta() {
    const { c } = this;
    if (c.at(T.LParen)) return 1;
    if (c.at(T.RParen)) return -1;
    if (c.at(T.String) && decodeString(c.text).unclosed) this.builder.reportUnclosedString(c.range);
    return 0;
  }
  readAsyncLabel() {
    const { c } = this;
    let end = c.start;
    if (!c.at(T.Colon)) return { label: "", end };
    end = c.end;
    c.next();
    if (c.at(T.AsyncText)) {
      const label = c.text.trim();
      end = c.end;
      c.next();
      return { label, end };
    }
    return { label: "", end };
  }
  assertStmtEnd(what) {
    if (STMT_END[this.c.kind] !== 1) {
      this.fail(`Unexpected ${this.found()} after ${what}.`);
    }
  }
  skipBalancedBlock() {
    const { c } = this;
    let open = 1;
    while (!c.at(Kind.EOF) && open > 0) {
      if (c.at(T.LBrace)) open++;
      else if (c.at(T.RBrace)) open--;
      const end = c.end;
      c.next();
      if (open === 0) return end;
    }
    return c.start;
  }
  reportDepthLimit(depth, range) {
    if (this.depthReported) return;
    this.depthReported = true;
    this.error(
      `The diagram is nested ${depth} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`,
      range,
      LIMIT_CODES.maxDepth
    );
  }
  isHeaderSkip() {
    const { c } = this;
    return c.at(Kind.Newline) || c.at(T.ZenComment) || c.at(T.Wrapper);
  }
  isHeaderEnd() {
    const { c } = this;
    return c.at(Kind.Newline) || c.at(T.Semi) || c.at(Kind.EOF) || c.at(T.ZenComment);
  }
  parseHeader() {
    const { c } = this;
    for (; ; ) {
      c.tested(HEAD_START);
      if (!this.isHeaderSkip()) break;
      c.next();
    }
    if (!c.at(T.Header)) {
      this.error(`Expected \`zenuml\` to start the diagram, got ${this.found()}.`);
      return;
    }
    const range = c.range;
    c.next();
    this.topAst.push({ id: "header", type: "ZenumlHeader", range });
    this.st.statement("header", range);
    if (!this.isHeaderEnd()) {
      this.error(`Expected a line break after \`zenuml\`, got ${this.found()}.`);
      this.recoverStatement();
    }
  }
  parseTitle(outAst) {
    this.clearComments();
    const { c } = this;
    const start = c.start;
    let end = c.end;
    c.next();
    let text = "";
    if (c.at(T.TitleText)) {
      text = c.text.trim();
      end = c.end;
      c.next();
    }
    this.builder.title = text;
    const range = { start, end };
    outAst.push({ id: this.builder.stmtAstId(), type: "ZenumlTitle", range, text });
    this.st.statement("title", range);
  }
  parseAccTitle(outAst) {
    this.clearComments();
    const range = this.c.range;
    const text = accTitleValue(this.c.text);
    this.c.next();
    this.builder.accTitle = text;
    outAst.push({ id: this.builder.stmtAstId(), type: "ZenumlAccTitle", range, text });
    this.st.statement("accTitle", range);
  }
  parseAccDescr(outAst) {
    this.clearComments();
    const range = this.c.range;
    const raw = this.c.text;
    this.c.next();
    if (/^accDescr[\t ]*\{/.test(raw) && !raw.trimEnd().endsWith("}")) {
      this.st.diagnostics.error(
        ZENUML_UNCLOSED_BLOCK,
        "Unclosed `accDescr {` block: expected a closing `}`.",
        range
      );
      return;
    }
    const text = accDescrValue(raw);
    this.builder.accDescr = text;
    outAst.push({ id: this.builder.stmtAstId(), type: "ZenumlAccDescr", range, text });
    this.st.statement("accDescr", range);
  }
  parseDivider(outStmts, outAst) {
    const comment = this.takeComment();
    const range = this.c.range;
    const label = decodeDivider(this.c.text);
    this.c.next();
    const ast = this.builder.dividerAstId();
    const stmt = {
      kind: "divider",
      ast,
      label,
      ...comment !== void 0 ? { comment } : {}
    };
    outStmts.push(stmt);
    const node = {
      id: ast,
      type: "ZenumlDivider",
      range,
      label,
      ...comment !== void 0 ? { comment } : {}
    };
    outAst.push(node);
    this.st.statement("divider", range);
  }
  parseStarterCall(outAst) {
    this.clearComments();
    const { c } = this;
    const start = c.start;
    c.next();
    c.next();
    this.skipNewlines();
    const target = this.readName("a starter participant name");
    let end = target.range.end;
    this.skipNewlines();
    if (c.at(T.RParen)) {
      end = c.end;
      c.next();
    } else {
      this.error(`Expected \`)\` after starter participant, got ${this.found()}.`);
    }
    const ast = this.builder.setStarter(target.name, target.range);
    const range = { start, end };
    outAst.push({
      id: ast,
      type: "ZenumlStarter",
      range,
      name: target.name,
      nameRange: target.range
    });
    this.st.statement("starter", range);
  }
  readParticipantPrefixes() {
    const { c } = this;
    const out = { kind: "participant" };
    while (c.at(T.Annotator) || c.at(T.Stereotype)) {
      if (c.at(T.Stereotype)) out.stereotype = c.text.slice(2, -2).trim();
      else applyAnnotator(out, c.text.slice(1));
      c.next();
    }
    return out;
  }
  readParticipantWidth() {
    const { c } = this;
    const raw = Number(c.text);
    if (Number.isFinite(raw) && raw > 0 && raw <= MAX_PARTICIPANT_WIDTH) return raw;
    const shown = c.text.length > 32 ? `${c.text.slice(0, 32)}\u2026` : c.text;
    this.st.diagnostics.warning(
      ZENUML_INVALID_WIDTH,
      `Participant width \`${shown}\` is outside the allowed range (1\u2013${MAX_PARTICIPANT_WIDTH}) and was ignored.`,
      { start: c.start, end: c.end }
    );
    return void 0;
  }
  readParticipantStyle(initialEnd) {
    const { c } = this;
    const style = {};
    let end = initialEnd;
    while (c.at(T.Color) || c.at(T.Number)) {
      if (c.at(T.Color)) style.color = c.text;
      else {
        const width = this.readParticipantWidth();
        if (width !== void 0) style.width = width;
      }
      end = c.end;
      c.next();
    }
    return { style, end };
  }
  parseParticipantDecl(groupId, outAst, allowAnonymousSection = false) {
    this.clearComments();
    const start = this.c.start;
    const prefixes = this.readParticipantPrefixes();
    const nameRead = this.readName("a participant name");
    const aliasRead = this.c.eat(T.As) ? this.readAliasOrIncomplete() : void 0;
    const { style, end } = this.readParticipantStyle(aliasRead?.end ?? nameRead.range.end);
    if (this.c.text === "-" && this.atEditableEnd(this.c.pos + 1)) {
      this.st.diagnostics.warning(ZENUML_INCOMPLETE, "Incomplete message arrow.", this.c.range);
      this.c.next();
    }
    if (PARTICIPANT_START[this.c.kind] !== 1 && !(allowAnonymousSection && this.c.at(T.LBrace))) {
      this.assertStmtEnd("participant declaration");
    }
    const attrs = { ...prefixes, ...style };
    const after = groupId === void 0 && outAst === this.topAst ? this.topStmts.at(-1) : void 0;
    const lateAlias = after && aliasRead && !attrs.isStarter && Object.keys(style).length === 0 ? { after: after.ast, previous: this.builder.participantBeforeDeclaration(nameRead.name) } : void 0;
    const decl = this.builder.declareParticipant({
      id: nameRead.name,
      ...aliasRead !== void 0 ? { label: aliasRead.text } : {},
      ...attrs,
      ...groupId !== void 0 ? { groupId } : {},
      nameRange: nameRead.range
    });
    const range = { start, end };
    const node = {
      id: decl.ast,
      type: "ZenumlParticipant",
      range,
      name: nameRead.name,
      nameRange: nameRead.range,
      label: decl.label,
      ...attrs
    };
    outAst.push(node);
    if (lateAlias && aliasRead) {
      this.builder.lateAliases.push({
        ...lateAlias,
        ast: decl.ast,
        name: nameRead.name,
        label: aliasRead.text
      });
    }
    this.st.statement("participant", range);
    return nameRead.name;
  }
  /** `A as` at the end of the text: the alias is still being typed, so `A` is declared as is. */
  readAliasOrIncomplete() {
    if (!this.atEditableEnd()) return this.readAlias();
    this.st.diagnostics.warning(
      ZENUML_INCOMPLETE,
      `Expected a participant alias after \`as\`, got ${this.found()}.`,
      this.c.range
    );
    return void 0;
  }
  readAlias() {
    const { c } = this;
    if (c.at(T.String)) {
      const s = this.readStringToken();
      return { text: s.name, end: s.range.end };
    }
    if (!c.at(T.Ident)) {
      this.fail(`Expected a participant alias after \`as\`, got ${this.found()}.`);
    }
    const text = c.text;
    const end = c.end;
    c.next();
    return { text, end };
  }
  readGroupHeader() {
    const { c } = this;
    const header = {};
    while (c.at(T.Ident) || c.at(T.String) || c.at(T.Color) || c.text === "#") {
      if (c.at(T.Color) || c.text === "#") {
        const color = this.readGroupColor();
        if (color !== void 0) header.color = color;
      } else {
        const emoji = this.emojiBefore();
        const read = this.readName("a group name", false);
        const part = emoji === void 0 ? read.name : `${emoji} ${read.name}`;
        header.label = header.label === void 0 ? part : `${header.label} ${part}`;
      }
    }
    return header;
  }
  readGroupColor() {
    const { c } = this;
    const start = c.start;
    let end = c.end;
    c.next();
    while (c.start === end && (c.at(T.Ident) || c.at(T.Number))) {
      end = c.end;
      c.next();
    }
    const color = this.src.slice(start, end);
    if (/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) {
      return color;
    }
    this.st.diagnostics.warning(
      ZENUML_INVALID_GROUP_COLOR,
      "invalid group color: expected a CSS hex color",
      { start, end }
    );
    return void 0;
  }
  parseGroupBody(groupId, openRange, depth, recovered) {
    const { c } = this;
    const participants = [];
    const children = [];
    const nested = this.parseGroupMembers(groupId, depth, recovered, participants, children);
    if (c.at(T.RBrace)) {
      if (nested)
        this.st.diagnostics.warning(
          ZENUML_INCOMPLETE,
          "Participant groups cannot nest. Recovered the nested declaration as a separate group.",
          c.range
        );
      const end = c.end;
      c.next();
      return { participants, children, end, closed: !nested };
    }
    this.st.diagnostics.warning(
      ZENUML_INCOMPLETE,
      "Unclosed `group` block; expected `}`.",
      openRange
    );
    return { participants, children, end: c.start, closed: false };
  }
  parseGroupMembers(groupId, depth, recovered, participants, children) {
    const { c } = this;
    let nested = false;
    for (; ; ) {
      this.skipSeparators(false);
      if (c.at(Kind.EOF) || c.at(T.RBrace)) break;
      const group = c.at(T.Group);
      nested ||= group;
      try {
        if (group) this.parseGroup(depth + 1, recovered);
        else this.addGroupParticipant(nested ? void 0 : groupId, children, participants);
      } catch (err) {
        if (err !== STOP) throw err;
        this.recoverStatement();
      }
    }
    return nested;
  }
  addGroupParticipant(groupId, children, participants) {
    const id = this.parseParticipantDecl(groupId, children);
    if (groupId !== void 0) participants.push(id);
  }
  parseGroup(depth, outAst) {
    this.clearComments();
    const { c } = this;
    const start = c.start;
    c.next();
    const header = this.readGroupHeader();
    this.skipNewlines();
    if (!c.at(T.LBrace)) {
      this.fail(`Expected \`{\` to open \`group\`, got ${this.found()}.`);
    }
    const openRange = c.range;
    const span = this.st.beginStatement("group", start);
    c.next();
    const groupId = this.builder.groupAstId();
    if (depth + 1 > this.maxDepth) {
      this.reportDepthLimit(depth + 1, openRange);
      this.st.endStatement(span, this.skipBalancedBlock());
      return;
    }
    const recovered = [];
    const { participants, children, end, closed } = this.parseGroupBody(
      groupId,
      openRange,
      depth,
      recovered
    );
    this.st.endStatement(span, end);
    if (closed || participants.length > 0) {
      this.builder.addGroup({ id: groupId, ...header, participants, ast: groupId });
    }
    const node = {
      id: groupId,
      type: "ZenumlGroup",
      range: { start, end },
      ...header,
      children
    };
    if (closed || participants.length > 0) outAst.push(node);
    outAst.push(...recovered);
  }
};

// diagram-zenuml/src/parser/fragments.ts
function fragmentKindOf(tokenKind) {
  switch (tokenKind) {
    case T.Opt:
      return "opt";
    case T.Par:
      return "par";
    case T.Critical:
      return "critical";
    default:
      return "section";
  }
}
function readOptionalFragmentLabel(host, kw) {
  const { c } = host;
  if (c.at(T.LParen)) return host.readParenText(`\`${kw}\` label`).text;
  if (c.at(T.String))
    return [host.leadingLabelEmoji(), host.readStringToken().name].filter(Boolean).join(" ");
  if (c.at(T.Ident)) {
    const prefix = host.leadingLabelEmoji();
    const start = c.start;
    let end = c.end;
    c.next();
    while (c.at(T.Ident) || c.at(T.Number)) {
      end = c.end;
      c.next();
    }
    const label = host.src.slice(start, end).trim();
    return prefix ? `${prefix} ${label}` : label;
  }
  return void 0;
}
function appendSection(host, sections, nodes, info) {
  const ast = host.builder.stmtAstId();
  const labelProp = info.label !== void 0 ? { label: info.label } : {};
  sections.push({ kind: info.kind, ...labelProp, statements: info.block.statements, ast });
  nodes.push({
    id: ast,
    type: "ZenumlFragmentSection",
    range: { start: info.start, end: info.block.end },
    kind: info.kind,
    ...labelProp,
    children: info.block.children
  });
  return info.block.end;
}
function emitFragment(host, ctx, info) {
  const ast = host.builder.fragmentAstId(info.fragment);
  const optionals = {
    ...info.label !== void 0 ? { label: info.label } : {},
    ...info.comment !== void 0 ? { comment: info.comment } : {}
  };
  const stmt = {
    kind: "fragment",
    ast,
    fragment: info.fragment,
    ...optionals,
    sections: info.sections
  };
  ctx.outStmts.push(stmt);
  const node = {
    id: ast,
    type: "ZenumlFragment",
    range: info.range,
    fragment: info.fragment,
    ...optionals,
    children: info.children
  };
  ctx.outAst.push(node);
}
function parseElseBranch(host, ctx, sections, nodes) {
  const { c } = host;
  const secStart = c.start;
  c.next();
  const isElseIf = c.eat(T.If);
  const kind = isElseIf ? "else if" : "else";
  const label = isElseIf && c.at(T.LParen) ? host.readParenText("`else if` condition").text : void 0;
  host.skipNewlines();
  const block = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, kind, secStart);
  const end = appendSection(host, sections, nodes, { kind, label, start: secStart, block });
  return { end, more: isElseIf };
}
function parseIfFragment(host, ctx) {
  const comment = host.takeComment();
  const { c } = host;
  const start = c.start;
  c.next();
  const cond = c.at(T.LParen) ? host.readParenText("`if` condition", ctx.depth > 0).text : void 0;
  if (cond === void 0 && !c.at(T.LBrace)) {
    host.error(`Expected \`(\` after \`if\`, got ${host.found()}.`);
  }
  host.skipNewlines();
  const firstBlock = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, "if", start);
  const sections = [];
  const sectionNodes = [];
  let end = appendSection(host, sections, sectionNodes, {
    kind: "if",
    label: cond,
    start,
    block: firstBlock
  });
  for (; ; ) {
    host.skipNewlines();
    if (!c.at(T.Else)) break;
    const branch = parseElseBranch(host, ctx, sections, sectionNodes);
    end = branch.end;
    if (!branch.more) break;
  }
  emitFragment(host, ctx, {
    fragment: "alt",
    label: cond,
    comment,
    sections,
    children: sectionNodes,
    range: { start, end }
  });
}
function parseSingleSectionFragment(host, ctx, isLoop) {
  const comment = host.takeComment();
  const { c } = host;
  const start = c.start;
  const kind = isLoop ? "loop" : fragmentKindOf(c.kind);
  const anonymous = c.at(T.LBrace);
  const kw = anonymous ? "section" : c.text;
  if (!anonymous) c.next();
  const label = anonymous ? void 0 : readOptionalFragmentLabel(host, kw);
  host.skipNewlines();
  const block = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, kind, start);
  const sections = [];
  const children = [];
  const end = appendSection(host, sections, children, { kind: kw, label, start, block });
  emitFragment(host, ctx, {
    fragment: kind,
    label,
    comment,
    sections,
    children,
    range: { start, end }
  });
}
function parseTryFragment(host, ctx) {
  const comment = host.takeComment();
  const { c } = host;
  const start = c.start;
  c.next();
  host.skipNewlines();
  const tryBlock = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, "try", start);
  const sections = [];
  const sectionNodes = [];
  let end = appendSection(host, sections, sectionNodes, { kind: "try", start, block: tryBlock });
  for (; ; ) {
    host.skipNewlines();
    if (!c.at(T.Catch)) break;
    const secStart = c.start;
    c.next();
    const label = c.at(T.LParen) ? host.readParenText("`catch` parameter").text : void 0;
    host.skipNewlines();
    const block = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, "catch", secStart);
    end = appendSection(host, sections, sectionNodes, {
      kind: "catch",
      label,
      start: secStart,
      block
    });
  }
  host.skipNewlines();
  if (c.at(T.Finally)) {
    const secStart = c.start;
    c.next();
    host.skipNewlines();
    const block = host.parseBlock(ctx.caller, ctx.parentCaller, ctx.depth, "finally", secStart);
    end = appendSection(host, sections, sectionNodes, {
      kind: "finally",
      start: secStart,
      block
    });
  }
  emitFragment(host, ctx, {
    fragment: "try",
    comment,
    sections,
    children: sectionNodes,
    range: { start, end }
  });
}
function readRefArgument(host, what) {
  const emoji = host.emojiBefore();
  if (emoji !== void 0) host.fail(`Expected ${what} in \`ref(...)\`, got \`${emoji}\`.`);
  return host.readName(`${what} in \`ref(...)\``, false);
}
function rejectRefTail(host) {
  const { c } = host;
  if (STMT_END[c.kind] === 1 || !c.at(T.String) && host.emojiBefore() === void 0) return;
  const next = c.peek();
  if (next === T.Dot || next === T.LParen || next === T.LBrace || next === T.Arrow || next === T.ReturnArrow || next === T.Colon || next === T.Equals || next === T.As || next === T.Color || next === T.Number)
    return;
  host.fail("Write the reference title as the first argument of `ref(...)`.");
}
function parseRefStatement(host, outStmts, outAst) {
  const comment = host.takeComment();
  const { c } = host;
  const start = c.start;
  c.next();
  if (!c.eat(T.LParen)) host.fail(`Expected \`(\` after \`ref\`, got ${host.found()}.`);
  host.skipNewlines();
  const label = readRefArgument(host, "a title").name;
  const covered = [];
  host.skipNewlines();
  while (c.eat(T.Comma)) {
    host.skipNewlines();
    if (c.at(T.RParen)) break;
    covered.push(readRefArgument(host, "a participant name"));
    host.skipNewlines();
  }
  if (!c.at(T.RParen)) host.fail(`Expected \`)\` after \`ref\` arguments, got ${host.found()}.`);
  const range = { start, end: c.end };
  c.next();
  for (const read of covered) host.builder.refParticipant(read.name, read.range);
  const participants = covered.map((read) => read.name);
  const ast = host.builder.refAstId();
  const commentProp = comment !== void 0 ? { comment } : {};
  const stmt = {
    kind: "ref",
    ast,
    participants,
    label,
    ...commentProp
  };
  outStmts.push(stmt);
  const node = {
    id: ast,
    type: "ZenumlRef",
    range,
    participants,
    label,
    ...commentProp
  };
  outAst.push(node);
  host.st.statement("ref", range);
  rejectRefTail(host);
}

// diagram-zenuml/src/parser/parser.ts
function callOptionals(args, assign, comment) {
  return {
    ...args !== void 0 ? { args } : {},
    ...assign.assignee !== void 0 ? { assignee: assign.assignee } : {},
    ...assign.assigneeType !== void 0 ? { assigneeType: assign.assigneeType } : {},
    ...comment !== void 0 ? { comment } : {}
  };
}
function parseZenuml(src, options = {}) {
  return new ZenumlParser(src, options).parse();
}
var ZenumlParser = class _ZenumlParser extends ZenumlParserBase {
  static STATEMENT_HANDLERS = {
    [T.Title]: (p, ctx) => p.parseTitle(ctx.outAst),
    [T.AccTitle]: (p, ctx) => p.parseAccTitle(ctx.outAst),
    [T.AccDescr]: (p, ctx) => p.parseAccDescr(ctx.outAst),
    [T.Divider]: (p, ctx) => p.parseDivider(ctx.outStmts, ctx.outAst),
    [T.Group]: (p, ctx) => p.parseGroup(ctx.depth, ctx.outAst),
    [T.If]: (p, ctx) => parseIfFragment(p.fragmentHost, ctx),
    [T.While]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, true),
    [T.For]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, true),
    [T.ForEach]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, true),
    [T.Loop]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, true),
    [T.Opt]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, false),
    [T.Par]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, false),
    [T.Critical]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, false),
    [T.LBrace]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, false),
    [T.Section]: (p, ctx) => parseSingleSectionFragment(p.fragmentHost, ctx, false),
    [T.Try]: (p, ctx) => parseTryFragment(p.fragmentHost, ctx),
    [T.Ref]: (p, ctx) => parseRefStatement(p.fragmentHost, ctx.outStmts, ctx.outAst),
    [T.Return]: (p, ctx) => p.parseReturn(ctx.caller, ctx.parentCaller, ctx.outStmts, ctx.outAst),
    [T.New]: (p, ctx) => p.parseCreate({ ...ctx, assign: {} }),
    [T.Annotator]: (p, ctx) => p.parseAnnotatorStatement(ctx.outStmts, ctx.outAst),
    [T.Stereotype]: (p, ctx) => {
      p.parseParticipantDecl(void 0, ctx.outAst);
    },
    [T.Modifier]: (p, ctx) => p.parseModifierStatement(ctx),
    [T.Ident]: (p, ctx) => p.parseIdentOrStringStatement(ctx),
    [T.String]: (p, ctx) => p.parseIdentOrStringStatement(ctx)
  };
  fragmentHost;
  explicitStarterEndsHead = false;
  constructor(src, options) {
    super(src, options);
    this.fragmentHost = {
      src: this.src,
      c: this.c,
      st: this.st,
      builder: this.builder,
      found: () => this.found(),
      error: (msg, range, code) => this.error(msg, range, code),
      fail: (msg) => this.fail(msg),
      takeComment: () => this.takeComment(),
      skipNewlines: () => this.skipNewlines(),
      readName: (what, participant) => this.readName(what, participant),
      emojiBefore: () => this.emojiBefore(),
      readStringToken: () => this.readStringToken(),
      leadingLabelEmoji: () => this.leadingLabelEmoji(),
      readParenText: (what, rejectOpenAtEof) => this.readParenText(what, rejectOpenAtEof),
      parseBlock: (bc, bp, d, sk, ss) => this.parseBlock(bc, bp, d, sk, ss)
    };
  }
  parse() {
    this.parseHeader();
    this.parseStatements(void 0, void 0, 0, this.topStmts, this.topAst, false);
    const model = this.builder.build(this.topStmts, this.pre.frontMatter?.title);
    const doc = {
      id: "doc",
      type: "ZenumlDocument",
      range: { start: this.pre.bodyStart, end: this.src.length },
      children: this.topAst
    };
    const out = this.st.result(model, doc, this.c.tokens, this.options, this.probe);
    out.edgeCount = this.builder.edgeCount;
    return out;
  }
  rootClosers;
  nextRootCloser = 0;
  /** A surviving, unpaired closer is evidence of a deleted opening brace. */
  canRecoverRootBlock() {
    const closers = this.rootClosers ??= unmatchedClosingBraces(this.c.tokens, this.c.pos);
    while (this.nextRootCloser < closers.length && closers[this.nextRootCloser] < this.c.pos) {
      this.nextRootCloser++;
    }
    const next = closers[this.nextRootCloser];
    return next !== void 0 && this.c.tokens.kind[next] === T.RBrace;
  }
  parseStatements(caller, parentCaller, depth, outStmts, outAst, stopAtRBrace) {
    const { c } = this;
    for (; ; ) {
      this.skipSeparators(true, STMT_START);
      if (c.at(Kind.EOF)) break;
      if (c.at(T.RBrace)) {
        if (stopAtRBrace) break;
        this.error("Unexpected `}` with no matching `{`.", c.range, ZENUML_UNEXPECTED_CLOSER);
        c.next();
        continue;
      }
      this.parseOneStatement({ caller, parentCaller, depth, outStmts, outAst });
    }
    this.clearComments();
  }
  parseOneStatement(ctx) {
    try {
      this.dispatchStatement(ctx);
    } catch (err) {
      if (err !== STOP) throw err;
      this.clearComments();
      this.recoverStatement();
    }
  }
  dispatchStatement(ctx) {
    const handler = _ZenumlParser.STATEMENT_HANDLERS[this.c.kind];
    if (!handler) this.fail(`Unexpected ${this.found()}.`);
    handler(this, ctx);
  }
  /** Sections ZenUML rejects without a `{ … }` body, unlike `if(x)` or `par`. */
  static BODY_REQUIRED = /* @__PURE__ */ new Set(["try", "catch", "finally"]);
  parseBlock(blockCaller, blockParent, depth, spanKind, spanStart) {
    const { c } = this;
    const hasOpener = c.at(T.LBrace);
    if (!hasOpener && !(depth === 0 && _ZenumlParser.BODY_REQUIRED.has(spanKind) && this.canRecoverRootBlock())) {
      return this.missingBlock(spanKind, spanStart);
    }
    const openRange = c.range;
    const span = this.st.beginStatement(spanKind, spanStart ?? openRange.start);
    if (hasOpener) c.next();
    else this.reportMissingOpener();
    if (depth + 1 > this.maxDepth) {
      this.reportDepthLimit(depth + 1, openRange);
      const end2 = this.skipBalancedBlock();
      this.st.endStatement(span, end2);
      return { statements: [], children: [], end: end2 };
    }
    const statements = [];
    const children = [];
    this.parseStatements(blockCaller, blockParent, depth + 1, statements, children, true);
    if (c.at(T.RBrace)) {
      if (!hasOpener) {
        this.st.diagnostics.warning(
          ZENUML_UNEXPECTED_CLOSER,
          "Recovered `}` after a missing block opener.",
          c.range
        );
      }
      const end2 = c.end;
      c.next();
      this.st.endStatement(span, end2);
      return { statements, children, end: end2 };
    }
    this.st.diagnostics.warning(
      ZENUML_UNCLOSED_BLOCK,
      "Unclosed `{` block; expected `}`.",
      openRange
    );
    const end = c.start;
    this.st.endStatement(span, end);
    return { statements, children, end };
  }
  reportMissingOpener() {
    this.error(`Expected \`{\` to open a block, got ${this.found()}.`);
  }
  missingBlock(spanKind, spanStart) {
    const end = this.c.start;
    const range = { start: spanStart ?? end, end };
    if (_ZenumlParser.BODY_REQUIRED.has(spanKind)) {
      this.reportMissingOpener();
    } else {
      this.st.diagnostics.warning(
        ZENUML_INCOMPLETE,
        `\`${spanKind}\` has no \`{ \u2026 }\` body yet; it is drawn empty.`,
        range
      );
    }
    this.st.statement(spanKind, range);
    return { statements: [], children: [], end };
  }
  parseAnnotatorStatement(outStmts, outAst) {
    const { c } = this;
    if (isReturnAnnotator(c.text)) {
      return this.parseAnnotatedReturn(outStmts, outAst);
    }
    if (isStarterAnnotator(c.text) && this.peekKind(1) === T.LParen) {
      this.explicitStarterEndsHead = true;
      return this.parseStarterCall(outAst);
    }
    this.parseParticipantDecl(void 0, outAst);
  }
  skipOptionalAwait() {
    if (this.c.at(T.Modifier) && this.c.text === "await") this.c.next();
  }
  parseModifierStatement(ctx) {
    const { c } = this;
    const start = c.start;
    const mod = c.text;
    c.next();
    if (mod === "await") {
      return this.parseCallRhs({ ...ctx, assign: { start } });
    }
    const first = this.readName("a variable name");
    let assignee = first.name;
    let assigneeType;
    if (c.at(T.Ident) && this.peekKind(1) === T.Equals) {
      assigneeType = first.name;
      assignee = c.text;
      c.next();
    }
    if (!c.eat(T.Equals)) {
      this.fail(`Expected \`=\` in variable assignment, got ${this.found()}.`);
    }
    this.skipOptionalAwait();
    this.parseCallRhs({ ...ctx, assign: { assignee, assigneeType, start } });
  }
  parseIdentOrStringStatement(ctx) {
    const k1 = this.peekKind(1);
    if (k1 === T.Arrow) return this.parseArrowStatement(ctx.depth, ctx.outStmts, ctx.outAst);
    if (k1 === T.ReturnArrow) return this.parseReturnArrow(ctx.outStmts, ctx.outAst);
    if (k1 === T.Colon) return this.parseImpliedAsync(ctx);
    if (k1 === T.Dot) return this.parseSyncCall({ ...ctx, assign: {} });
    if (k1 === T.LParen) return this.parseSelfSyncCall({ ...ctx, assign: {} });
    if (this.tryParseAssignment(ctx, k1)) return;
    if (this.startsParticipantDecl(k1, ctx.depth)) {
      this.parseParticipantDecl(void 0, ctx.outAst, ctx.depth === 0);
    } else {
      this.parseBareSelfCall({ ...ctx, assign: {} });
    }
  }
  startsParticipantDecl(next, depth) {
    return next === T.As || next === T.Color || next === T.Number || depth === 0 && !this.explicitStarterEndsHead && this.topStmts.length === 0;
  }
  /** `doWork` or `doWork { … }`: a self call written without parentheses. */
  parseBareSelfCall(callCtx) {
    const comment = this.takeComment();
    const emoji = this.emojiBefore() ?? "";
    const name = this.readName("a method name", false);
    const active = callCtx.caller ?? this.builder.topLevelCaller();
    this.finishCall(
      {
        kind: "sync",
        from: active,
        to: active,
        targetsVirtualStarter: callCtx.depth === 0 && this.explicitStarterEndsHead,
        method: emoji + name.name,
        assign: callCtx.assign,
        comment,
        start: name.range.start,
        initialEnd: name.range.end,
        depth: callCtx.depth
      },
      callCtx.outStmts,
      callCtx.outAst
    );
  }
  tryParseAssignment(ctx, k1) {
    if (k1 === T.Equals) {
      const start = this.c.start;
      const assignee = this.readName("a variable name").name;
      this.c.next();
      this.skipOptionalAwait();
      this.parseCallRhs({ ...ctx, assign: { assignee, start } });
      return true;
    }
    if (this.c.at(T.Ident) && k1 === T.Ident && this.peekKind(2) === T.Equals) {
      const start = this.c.start;
      const assigneeType = this.c.text;
      this.c.next();
      const assignee = this.c.text;
      this.c.next();
      this.c.next();
      this.skipOptionalAwait();
      this.parseCallRhs({ ...ctx, assign: { assignee, assigneeType, start } });
      return true;
    }
    return false;
  }
  parseCallRhs(callCtx) {
    const { c } = this;
    if (c.at(T.New)) return this.parseCreate(callCtx);
    if (c.at(T.Ident) || c.at(T.String)) {
      const k1 = this.peekKind(1);
      if (k1 === T.Arrow) return this.parseArrowCallRhs(callCtx);
      if (k1 === T.Dot) return this.parseSyncCall(callCtx);
      if (k1 === T.LParen) return this.parseSelfSyncCall(callCtx);
      if (STMT_END[k1] === 1) return this.parseBareSelfCall(callCtx);
    }
    this.fail(`Expected a method call or \`new\` expression, got ${this.found()}.`);
  }
  parseArrowCallRhs(callCtx) {
    const sender = this.readName("a sender participant");
    this.builder.refParticipant(sender.name, sender.range);
    this.c.next();
    const nextCtx = {
      ...callCtx,
      caller: sender.name,
      assign: { ...callCtx.assign, start: callCtx.assign.start ?? sender.range.start }
    };
    if (this.c.at(T.New)) return this.parseCreate(nextCtx);
    this.parseSyncCall(nextCtx);
  }
  readArrowTarget(sender, start, targetWhat) {
    const target = this.readName(targetWhat);
    this.builder.refParticipant(target.name, target.range);
    const { label, end: labelEnd } = this.readAsyncLabel();
    const range = { start, end: Math.max(target.range.end, labelEnd) };
    const ast = this.builder.messageAstId(sender, target.name, range);
    return { to: target.name, label, range, ast };
  }
  finishExplicitReturn(sender, start, targetWhat, comment, outStmts, outAst) {
    const target = this.readArrowTarget(sender, start, targetWhat);
    this.emitReturn({ ...target, from: sender, explicitArrow: true, comment }, outStmts, outAst);
  }
  parseArrowStatement(depth, outStmts, outAst) {
    const { c } = this;
    const sender = this.readName("a sender participant");
    this.builder.refParticipant(sender.name, sender.range);
    c.next();
    const callCtx = {
      caller: sender.name,
      assign: { start: sender.range.start },
      depth,
      outStmts,
      outAst
    };
    if (c.at(Kind.Newline)) {
      this.error("Expected a target participant after `->`, got a line break.", c.range);
      return;
    }
    if (c.at(T.New)) return this.parseCreate(callCtx);
    if ((c.at(T.Ident) || c.at(T.String)) && this.peekKind(1) === T.Dot) {
      return this.parseSyncCall(callCtx);
    }
    this.finishAsync(sender.name, sender.range.start, "a target participant after `->`", {
      outStmts,
      outAst
    });
  }
  /** `C: text`: an async message from the active participant (ZenUML's implied sender). */
  parseImpliedAsync(ctx) {
    const sender = ctx.caller ?? this.builder.topLevelCaller();
    this.finishAsync(sender, this.c.start, "a target participant", ctx);
  }
  finishAsync(sender, start, targetWhat, out) {
    const comment = this.takeComment();
    const msg = this.readArrowTarget(sender, start, targetWhat);
    const commentProp = comment !== void 0 ? { comment } : {};
    const stmt = {
      kind: "async",
      ast: msg.ast,
      from: sender,
      to: msg.to,
      label: msg.label,
      ...commentProp
    };
    out.outStmts.push(stmt);
    const node = {
      id: msg.ast,
      type: "ZenumlAsync",
      range: msg.range,
      from: sender,
      to: msg.to,
      label: msg.label,
      ...commentProp
    };
    out.outAst.push(node);
    this.st.statement("async", msg.range);
  }
  parseReturnArrow(outStmts, outAst) {
    const comment = this.takeComment();
    const sender = this.readName("a sender participant");
    this.builder.refParticipant(sender.name, sender.range);
    this.c.next();
    this.finishExplicitReturn(
      sender.name,
      sender.range.start,
      "a target participant after `-->`",
      comment,
      outStmts,
      outAst
    );
  }
  parseAnnotatedReturn(outStmts, outAst) {
    const { c } = this;
    const start = c.start;
    c.next();
    this.skipSeparators(true);
    const comment = this.takeComment();
    if (c.at(Kind.EOF)) {
      this.error(`Expected a sender participant after \`@return\`, got ${this.found()}.`);
      throw STOP;
    }
    const sender = this.readName("a sender participant after `@return`");
    this.builder.refParticipant(sender.name, sender.range);
    if (!c.eat(T.Arrow) && !c.eat(T.ReturnArrow)) {
      this.error(`Expected \`->\` or \`-->\` in \`@return\` message, got ${this.found()}.`);
      throw STOP;
    }
    this.finishExplicitReturn(
      sender.name,
      start,
      "a target participant",
      comment,
      outStmts,
      outAst
    );
  }
  parseReturn(caller, parentCaller, outStmts, outAst) {
    const comment = this.takeComment();
    const { c } = this;
    const start = c.start;
    let end = c.end;
    c.next();
    const prefix = this.leadingLabelEmoji();
    const exprStart = c.start;
    let exprEnd = exprStart;
    while (STMT_END[c.kind] !== 1) {
      if (c.at(T.String)) {
        const decoded = decodeString(c.text);
        if (decoded.unclosed) this.builder.reportUnclosedString(c.range);
      }
      exprEnd = c.end;
      end = c.end;
      c.next();
    }
    const value = this.returnLabel(exprStart, exprEnd);
    const label = prefix && value ? `${prefix} ${value}` : prefix || value;
    const from = caller ?? this.builder.topLevelCaller();
    const to = parentCaller ?? from;
    const range = { start, end };
    const ast = this.builder.messageAstId(from, to, range);
    this.emitReturn({ ast, from, to, label, comment, range }, outStmts, outAst);
  }
  /** The text of a return value; a value that is one quoted string is drawn without its quotes. */
  returnLabel(start, end) {
    const text = end > start ? this.src.slice(start, end).trim() : "";
    if (!/^"(?:[^"\\]|\\.|"")*"$/.test(text)) return text;
    return decodeString(text).value;
  }
  emitReturn(info, outStmts, outAst) {
    const optionals = {
      ...info.explicitArrow ? { explicitArrow: true } : {},
      ...info.comment !== void 0 ? { comment: info.comment } : {}
    };
    const stmt = {
      kind: "return",
      ast: info.ast,
      from: info.from,
      to: info.to,
      label: info.label,
      ...optionals
    };
    outStmts.push(stmt);
    const node = {
      id: info.ast,
      type: "ZenumlReturn",
      range: info.range,
      from: info.from,
      to: info.to,
      label: info.label,
      ...optionals
    };
    outAst.push(node);
    this.st.statement("return", info.range);
  }
  readOptionalParenArgs(what, initialEnd) {
    if (!this.c.at(T.LParen)) return { end: initialEnd };
    const paren = this.readParenText(what);
    return { args: paren.text, end: paren.end };
  }
  parseOptionalCallBlock(blockCaller, blockParent, depth, spanKind, start, initialEnd) {
    if (this.c.at(T.LBrace)) {
      return this.parseBlock(blockCaller, blockParent, depth, spanKind, start);
    }
    this.st.statement(spanKind, { start, end: initialEnd });
    return { statements: [], children: [], end: initialEnd };
  }
  finishCall(spec, outStmts, outAst) {
    const ast = this.builder.messageAstId(spec.from, spec.to, {
      start: spec.start,
      end: spec.initialEnd
    });
    if (spec.markCreated) this.builder.markCreated(spec.to, ast);
    const hasBlock = this.c.at(T.LBrace);
    if (spec.coreCreationLabel !== void 0 && !hasBlock) {
      this.builder.creationLabels.set(ast, spec.coreCreationLabel);
    }
    const block = this.parseOptionalCallBlock(
      spec.to,
      spec.from,
      spec.depth,
      spec.kind,
      spec.start,
      spec.initialEnd
    );
    const range = { start: spec.start, end: block.end };
    const base = {
      from: spec.from,
      to: spec.to,
      ...callOptionals(spec.args, spec.assign, spec.comment)
    };
    if (spec.kind === "sync") {
      const method = spec.method ?? "";
      const stmt2 = {
        kind: "sync",
        ast,
        ...base,
        method,
        ...spec.targetsVirtualStarter ? { targetsVirtualStarter: true } : {},
        ...hasBlock ? { hasBlock: true } : {},
        statements: block.statements
      };
      outStmts.push(stmt2);
      const node2 = {
        id: ast,
        type: "ZenumlSync",
        range,
        ...base,
        method,
        children: block.children
      };
      outAst.push(node2);
      return;
    }
    const stmt = {
      kind: "create",
      ast,
      ...base,
      ...hasBlock ? { hasBlock: true } : {},
      statements: block.statements
    };
    outStmts.push(stmt);
    const node = {
      id: ast,
      type: "ZenumlCreate",
      range,
      ...base,
      children: block.children
    };
    outAst.push(node);
  }
  parseSyncCall(callCtx) {
    const comment = this.takeComment();
    const { c } = this;
    const target = this.readName("a target participant");
    this.builder.refParticipant(target.name, target.range);
    const start = callCtx.assign.start ?? target.range.start;
    if (!c.eat(T.Dot)) this.fail(`Expected \`.\` before method name, got ${this.found()}.`);
    const { method, args, end } = this.readCallChain(target.range.end);
    const from = callCtx.caller ?? this.builder.topLevelCaller();
    this.finishCall(
      {
        kind: "sync",
        from,
        to: target.name,
        method,
        args,
        assign: callCtx.assign,
        comment,
        start,
        initialEnd: end,
        depth: callCtx.depth
      },
      callCtx.outStmts,
      callCtx.outAst
    );
  }
  /**
   * `m`, `m(args)` or a chain such as `m1().m2(x)`: ZenUML draws a chain as one call labelled
   * with the whole chain, so the text before the last call joins the method name.
   */
  readCallChain(fallbackEnd) {
    const { c } = this;
    if (this.atEditableEnd()) {
      this.st.diagnostics.warning(ZENUML_INCOMPLETE, "Expected a method name after `.`.", c.range);
      return { method: "", end: this.lastEnd(fallbackEnd) };
    }
    let method = this.readMethodName();
    let call = this.readOptionalParenArgs("method arguments", this.lastEnd(fallbackEnd));
    while (c.at(T.Dot)) {
      c.next();
      const head = call.args === void 0 ? method : `${method}(${call.args})`;
      method = `${head}.${this.readMethodName()}`;
      call = this.readOptionalParenArgs("method arguments", this.lastEnd(fallbackEnd));
    }
    return { method, ...call };
  }
  lastEnd(fallback) {
    return this.c.tokens.end[Math.max(0, this.c.pos - 1)] ?? fallback;
  }
  parseSelfSyncCall(callCtx) {
    const comment = this.takeComment();
    const start = callCtx.assign.start ?? this.c.start;
    const method = this.readMethodName();
    const paren = this.readParenText("method arguments");
    const active = callCtx.caller ?? this.builder.topLevelCaller();
    this.finishCall(
      {
        kind: "sync",
        from: active,
        to: active,
        targetsVirtualStarter: callCtx.depth === 0 && this.explicitStarterEndsHead,
        method,
        args: paren.text,
        assign: callCtx.assign,
        comment,
        start,
        initialEnd: paren.end,
        depth: callCtx.depth
      },
      callCtx.outStmts,
      callCtx.outAst
    );
  }
  parseCreate(callCtx) {
    const comment = this.takeComment();
    const start = callCtx.assign.start ?? this.c.start;
    this.c.next();
    const emoji = this.emojiBefore();
    const target = this.readName("a participant name after `new`", false);
    const { assignee } = callCtx.assign;
    const to = assignee === void 0 ? target.name : `${assignee}:${target.name}`;
    if (emoji !== void 0) this.builder.noteEmoji(to, emoji.slice(1, -1).trim());
    this.builder.refParticipant(to, target.range);
    const { args, end } = this.readOptionalParenArgs("constructor arguments", target.range.end);
    const from = callCtx.caller ?? this.builder.topLevelCaller();
    this.finishCall(
      {
        kind: "create",
        from,
        to,
        args,
        assign: callCtx.assign,
        comment,
        start,
        initialEnd: end,
        depth: callCtx.depth,
        markCreated: true,
        ...emoji !== void 0 ? { coreCreationLabel: `${emoji} ${target.name}` } : {}
      },
      callCtx.outStmts,
      callCtx.outAst
    );
  }
};

// diagram-zenuml/src/parser/detect.ts
var ZENUML_HEADER = /^\s*zenuml(?![\w-])/;
function detectZenuml(src, pre = preprocess(src)) {
  return firstPartyDetects(src, diagramStart(src, pre), pre)((text) => ZENUML_HEADER.test(text));
}

// diagram-zenuml/src/parser/index.ts
function zenumlTokens(src) {
  const pre = preprocess(src);
  const { kind, start, end, length } = lex(
    src,
    pre.bodyStart,
    pre.directives.map((d) => d.range)
  );
  const count = Math.max(0, length - 1);
  return Array.from({ length: count }, (_, idx) => ({
    kind: kind[idx],
    range: { start: start[idx], end: end[idx] }
  }));
}

// diagram-zenuml/src/generated/config-defaults.ts
var zenumlConfigDefaults = {
  "useMaxWidth": true,
  "mirrorActors": false,
  "actorMargin": 20,
  "showSequenceNumbers": true
};

// diagram-zenuml/src/render/frame-tab.ts
function drawFrameTab(w, { x, y, width, height }, fill, rule, radius) {
  const right = x + width;
  const bottom2 = y + height;
  const cut = FRAME_TAB_CUT;
  const shape = w.path().moveTo(x, y + radius);
  if (radius) shape.quadTo(x, y, x + radius, y);
  shape.lineTo(right, y).lineTo(right, bottom2 - cut).lineTo(right - cut, bottom2).lineTo(x, bottom2).close();
  w.leaf("path", { ...fill, d: shape.done() });
  const rightRule = right - 0.5;
  const bottomRule = bottom2 - 0.5;
  const edge = w.path().moveTo(rightRule, y).lineTo(rightRule, bottomRule - cut).lineTo(rightRule - cut, bottomRule).lineTo(x, bottomRule);
  w.leaf("path", { ...rule, d: edge.done(), fill: "none", "stroke-width": 1 });
}

// diagram-zenuml/src/render/core-text.ts
function drawCoreText(w, attrs, text) {
  w.open(
    "text",
    text === "" ? {
      ...attrs,
      y: attrs.y - CORE_FRAME_HEADER,
      transform: translate(0, CORE_FRAME_HEADER)
    } : attrs
  );
  w.text(text);
  w.close();
}

// diagram-zenuml/src/render/group-ink.ts
var MARK_THEME = {
  label: "zenumlMessageTextColor",
  number: "zenumlSequenceColor",
  arrow: "zenumlMessageColor",
  lifeline: "zenumlLifelineColor"
};
var BLACK = [0, 0, 0, 1];
var WHITE = [255, 255, 255, 1];
var readableInk = (background) => contrastRatio(BLACK, background) >= contrastRatio(WHITE, background) ? "black" : "white";
function groupTitleInk(paint, frame, fallback) {
  return checkColor(readableInk(composite(paint, frame))) ?? fallback;
}
var NUMBER_BADGE_OPACITY = 0.06;
function colorSpans(groups, frame) {
  return groups.flatMap(({ rect, color }) => {
    const fill = color === void 0 ? void 0 : parseColor(color);
    if (!fill?.[3]) return [];
    return [
      {
        left: rect.x - GROUP_BORDER_HALF,
        right: rect.x + rect.width + GROUP_BORDER_HALF,
        background: composite(fill, frame)
      }
    ];
  });
}
function correction(span, foreground, minimum, badge) {
  const inside = badge ? composite(badge, span.background) : span.background;
  const current = contrastRatio(composite(foreground, inside), inside);
  if (current >= minimum) {
    return;
  }
  return readableInk(inside);
}
function groupInk(theme2, groups) {
  const frame = theme2.rgba("zenumlFrameBkg");
  if (!frame || frame[3] !== 1) return;
  const spans = colorSpans(groups, frame);
  if (spans.length === 0) return;
  const number2 = theme2.rgba(MARK_THEME.number);
  const foreground = {
    label: theme2.rgba(MARK_THEME.label),
    number: number2,
    arrow: theme2.rgba(MARK_THEME.arrow),
    lifeline: theme2.rgba(MARK_THEME.lifeline)
  };
  const badge = number2 && [
    number2[0],
    number2[1],
    number2[2],
    number2[3] * NUMBER_BADGE_OPACITY
  ];
  return (mark, start, end, hasBadge) => {
    const ink = foreground[mark];
    if (!ink) return;
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    for (let i = spans.length - 1; i >= 0; i--) {
      const span = spans[i];
      if (low >= span.right || high <= span.left) continue;
      const color = correction(span, ink, mark === "arrow" ? 3 : 4.5, hasBadge ? badge : void 0);
      if (color) return { color, edge: low < span.left || high > span.right };
      if (low >= span.left && high <= span.right) return;
    }
  };
}
function inkPaint(change, fallback) {
  if (!change) return { color: fallback };
  return change.edge ? {
    color: fallback,
    filter: checkFilter(
      `drop-shadow(0 1px 0 ${change.color}) drop-shadow(0 -1px 0 ${change.color})`
    )
  } : { color: checkColor(change.color) ?? fallback };
}
function labelInk(ink, x, width, fallback, anchor, number2) {
  const offset = { start: 0, middle: 0.5, end: 1 }[anchor];
  const left = x - offset * width;
  const result = inkPaint(
    ink?.(number2 ? "number" : "label", left, left + width, number2 === "with-badge"),
    fallback
  );
  return { fill: result.color, filter: result.filter };
}

// diagram-zenuml/src/render/core-msg.ts
function drawCoreSelfCall(w, msg, paint, top, ink) {
  const x = msg.fromX;
  const isAsync = msg.kind === "async";
  const { arrowTop, labelBaseline } = CORE_SELF_CALL[isAsync ? "async" : "sync"];
  const loop = inkPaint(ink?.("arrow", x + 1, x + 29), paint.message.line);
  const tipX = x + (isAsync ? 1 : 8);
  const arrow = inkPaint(ink?.("arrow", tipX, tipX + 7), paint.message.line);
  const path = w.path().moveTo(0, 2).lineTo(26, 2).quadTo(28, 2, 28, 4).lineTo(28, 13).quadTo(28, 15, 26, 15).lineTo(isAsync ? 1 : 14, 15).done();
  w.open("svg", {
    x: x + 1,
    y: top + arrowTop,
    width: 30,
    height: 24,
    viewBox: [0, 0, 30, 24]
  });
  w.leaf("path", {
    d: path,
    fill: "none",
    stroke: loop.color,
    filter: loop.filter,
    "stroke-width": 1,
    class: "self-call-line"
  });
  w.open("g", { transform: translate(isAsync ? 0 : 7, 10) });
  w.open("svg", { height: 10, width: 7, viewBox: [0, 0, 7, 9] });
  w.open("g", { transform: transforms(scale(-1, 1), translate(-7, 0)) });
  const tip = w.path().moveTo(1, 1.25).lineTo(6.15, 4.5).lineTo(1, 7.75);
  if (!isAsync) tip.close();
  w.leaf("path", {
    d: tip.done(),
    stroke: arrow.color,
    filter: arrow.filter,
    fill: isAsync ? "none" : arrow.color,
    "stroke-linecap": "round",
    "stroke-width": 1
  });
  w.close();
  w.close();
  w.close();
  w.close();
  const attrs = {
    x: x + 6,
    y: top + labelBaseline,
    "text-anchor": "start",
    ...labelInk(ink, x + 6, msg.labelBox.width, paint.message.text, "start"),
    "font-size": paint.message.fontSize,
    class: "zenuml-message-label message-label"
  };
  const signature = resolveEmoji(msg.label.trim());
  const assignment = msg.selfAssignment;
  if (!assignment) {
    drawCoreText(w, attrs, signature);
    return;
  }
  w.open("text", attrs);
  for (const [text, textX] of [
    [assignment.name, void 0],
    ["=", assignment.equalsX],
    [signature, assignment.signatureX]
  ]) {
    w.open("tspan", { x: textX });
    w.text(text);
    w.close();
  }
  w.close();
}
function drawCoreCreation(w, msg, paint, ink) {
  const rtl = msg.toX < msg.fromX;
  const fromX = msg.fromX + (rtl ? 0 : 1);
  const points = rtl ? 1 : -1;
  const { toX, y } = msg;
  const shaft = inkPaint(ink?.("arrow", fromX, toX), paint.message.line);
  const edge = toX + (rtl ? -1 : 1);
  const head = inkPaint(ink?.("arrow", edge, edge + points * HEAD_LENGTH), paint.message.line);
  w.leaf("line", {
    x1: fromX,
    y1: y,
    x2: toX,
    y2: y,
    stroke: shaft.color,
    filter: shaft.filter,
    "stroke-width": 1,
    "stroke-dasharray": paint.dash.message,
    class: "message-line"
  });
  w.leaf("polyline", {
    points: [
      toX + points * HEAD_LENGTH,
      y - HEAD_HALF_WIDTH,
      toX,
      y,
      toX + points * HEAD_LENGTH,
      y + HEAD_HALF_WIDTH
    ],
    transform: translate(rtl ? -1 : 1, 0),
    fill: "none",
    stroke: head.color,
    filter: head.filter,
    "stroke-linecap": "round"
  });
  const labelX = fromX + (toX - fromX) / 2 + (rtl ? 3.5 : -3);
  w.open("text", {
    x: labelX,
    y: y - 3,
    ...labelInk(ink, labelX, msg.labelBox.width, paint.message.text, "middle"),
    "font-size": paint.message.fontSize,
    "text-anchor": "middle",
    class: "zenuml-message-label message-label"
  });
  const payload = /^«(.+)»$/.exec(msg.label)?.[1];
  if (payload && payload !== "create") {
    w.open("tspan");
    w.text("\xAB");
    w.close();
    w.open("tspan", { dx: 4 });
    w.text(payload);
    w.close();
    w.open("tspan", { dx: 4 });
    w.text("\xBB");
    w.close();
  } else {
    w.open("tspan");
    w.text(msg.label);
    w.close();
  }
  w.close();
  if (msg.sequenceBadge) {
    const numberX = Math.min(fromX, toX) - 4;
    w.open("text", {
      x: numberX,
      y: y - 3,
      "text-anchor": "end",
      "font-size": 12,
      ...labelInk(
        ink,
        numberX,
        msg.sequenceBadge.rect.width - 8,
        paint.sequence,
        "end",
        "without-badge"
      ),
      class: "zenuml-seq-num seq-number"
    });
    w.text(msg.sequenceBadge.text);
    w.close();
  }
}

// diagram-zenuml/src/render/icons/glyph.ts
function bounded(value) {
  if (!Number.isFinite(value) || Math.abs(value) > 1e6)
    throw new RangeError("Invalid icon geometry");
  return value;
}
function control(point, previous, reflect) {
  return reflect ? bounded(2 * point - previous) : point;
}
function checkedPathData(value) {
  if (value.length > 8192 || !/^\s*[Mm]/.test(value)) throw new TypeError("Invalid icon path");
  const path = pathBuilder();
  const decimal = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/y;
  let i = 0;
  function skip() {
    while (i < value.length && /[ ,\t\r\n]/.test(value.charAt(i))) i++;
  }
  function read() {
    skip();
    decimal.lastIndex = i;
    const match = decimal.exec(value);
    if (!match) throw new TypeError("Expected icon coordinate");
    i = decimal.lastIndex;
    return bounded(Number(match[0]));
  }
  function flag() {
    skip();
    const bit = value.charAt(i++);
    if (bit !== "0" && bit !== "1") throw new TypeError("Expected arc flag");
    return bit === "1";
  }
  let x = 0, y = 0, startX = 0, startY = 0, cx = 0, cy = 0, command = "", last = "";
  function curve(op, nextX, nextY) {
    const cubic = op === "C" || op === "S";
    const explicit = op === "C" || op === "Q";
    const reflect = cubic ? last === "C" || last === "S" : last === "Q" || last === "T";
    const x1 = explicit ? nextX() : control(x, cx, reflect);
    const y1 = explicit ? nextY() : control(y, cy, reflect);
    cx = cubic ? nextX() : x1;
    cy = cubic ? nextY() : y1;
    const endX = nextX(), endY = nextY();
    if (cubic) path.curveTo(x1, y1, cx, cy, endX, endY);
    else path.quadTo(cx, cy, endX, endY);
    return [endX, endY];
  }
  skip();
  while (i < value.length) {
    if (/[A-Za-z]/.test(value.charAt(i))) command = value.charAt(i++);
    const op = command.toUpperCase();
    const relative = op !== command;
    const nextX = () => bounded(read() + (relative ? x : 0));
    const nextY = () => bounded(read() + (relative ? y : 0));
    let endX = x, endY = y;
    switch (op) {
      case "Z":
        path.close();
        endX = startX;
        endY = startY;
        command = "";
        break;
      case "M":
        startX = endX = nextX();
        startY = endY = nextY();
        path.moveTo(endX, endY);
        command = relative ? "l" : "L";
        break;
      case "L":
        endX = nextX();
        endY = nextY();
        path.lineTo(endX, endY);
        break;
      case "H":
        endX = nextX();
        path.lineTo(endX, y);
        break;
      case "V":
        endY = nextY();
        path.lineTo(x, endY);
        break;
      case "C":
      case "S":
      case "Q":
      case "T":
        [endX, endY] = curve(op, nextX, nextY);
        break;
      case "A": {
        const rx = read(), ry = read(), rotation = read(), large = flag(), sweep = flag();
        endX = nextX();
        endY = nextY();
        path.arcTo(rx, ry, rotation, large, sweep, endX, endY);
        break;
      }
      default:
        throw new TypeError("Unsupported icon command");
    }
    x = endX;
    y = endY;
    last = op;
    skip();
  }
  return path.done();
}
function iconArtworkTransform(offset, angle) {
  const parts = [];
  if (offset) parts.push(translate(bounded(offset[0]), bounded(offset[1])));
  if (angle !== void 0) parts.push(rotate(bounded(angle)));
  return transforms(...parts);
}

// diagram-zenuml/src/render/icons/return.ts
var returnPaths = [
  "M256 0C114.84 0 0 114.84 0 256s114.84 256 256 256 256-114.84 256-256S397.16 0 256 0Zm0 469.33c-117.63 0-213.33-95.7-213.33-213.33S138.37 42.67 256 42.67 469.33 138.37 469.33 256 373.63 469.33 256 469.33Z",
  "M288 192h-87.16l27.58-27.58a21.33 21.33 0 1 0-30.17-30.17l-64 64a21.33 21.33 0 0 0 0 30.17l64 64a21.33 21.33 0 0 0 30.17-30.17l-27.58-27.58H288a53.33 53.33 0 0 1 0 106.67h-32a21.33 21.33 0 0 0 0 42.66h32a96 96 0 0 0 0-192Z"
];
function drawReturnIcon(w, iconX, iconY, iconSize, color, filter) {
  w.open("svg", {
    x: iconX,
    y: iconY,
    width: iconSize,
    height: iconSize,
    viewBox: [0, 0, 512, 512],
    filter
  });
  for (const data of returnPaths) {
    w.leaf("path", { d: checkedPathData(data), class: "return-icon", fill: color });
  }
  w.close();
}

// diagram-zenuml/src/render/core-return.ts
function renderCoreSelfReturn(w, r, paint, ink) {
  const iconSize = 12;
  const iconMargin = 4;
  const iconX = r.fromX + iconMargin;
  const iconY = r.y - 12;
  const labelX = iconX + iconSize + iconMargin;
  const labelY = r.y - 1;
  const icon = inkPaint(ink?.("label", iconX, iconX + iconSize), paint.message.text);
  drawReturnIcon(w, iconX, iconY, iconSize, icon.color, icon.filter);
  drawCoreText(
    w,
    {
      x: labelX,
      y: labelY,
      "text-anchor": "start",
      class: "zenuml-message-label return-label",
      ...labelInk(ink, labelX, r.labelBox.width, paint.message.text, "start"),
      "font-size": paint.message.fontSize
    },
    resolveEmoji(r.label)
  );
}

// diagram-zenuml/src/render/arrows.ts
function drawArrowhead(w, kind, tipX, tipY, angle, pen) {
  const { color, ink } = pen;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const bx1 = tipX - HEAD_LENGTH * cos - HEAD_HALF_WIDTH * sin;
  const by1 = tipY - HEAD_LENGTH * sin + HEAD_HALF_WIDTH * cos;
  const bx2 = tipX - HEAD_LENGTH * cos + HEAD_HALF_WIDTH * sin;
  const by2 = tipY - HEAD_LENGTH * sin - HEAD_HALF_WIDTH * cos;
  const chosen = inkPaint(
    ink?.("arrow", Math.min(tipX, bx1, bx2), Math.max(tipX, bx1, bx2)),
    color
  );
  if (kind === "filled") {
    w.leaf("polygon", {
      class: "zenuml-arrowhead zenuml-arrowhead-filled",
      points: [tipX, tipY, bx1, by1, bx2, by2],
      fill: chosen.color,
      stroke: chosen.color,
      filter: chosen.filter,
      "stroke-width": 1
    });
  } else {
    w.leaf("polyline", {
      class: "zenuml-arrowhead zenuml-arrowhead-open",
      points: [bx1, by1, tipX, tipY, bx2, by2],
      fill: "none",
      stroke: chosen.color,
      filter: chosen.filter,
      "stroke-width": MESSAGE_STROKE,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });
  }
}
function drawSequenceNumber(w, msg, paint, ink) {
  const badge = msg.sequenceBadge;
  if (!badge) return;
  const { rect, text } = badge;
  w.leaf("rect", {
    ...rect,
    x: rect.x,
    width: rect.width,
    class: "zenuml-seq-num-badge",
    rx: 2,
    fill: paint.sequence,
    "fill-opacity": paint.fragment.tab.badgeOpacity
  });
  w.open("text", {
    class: "zenuml-seq-num",
    "font-size": 12,
    ...labelInk(ink, rect.x + rect.width - 4, rect.width - 8, paint.sequence, "end", "with-badge"),
    x: rect.x + rect.width - 4,
    y: rect.y + 12,
    "text-anchor": "end"
  });
  w.text(text);
  w.close();
}
function drawMessageHead(w, kind, endX, shaftY, ltr, pen) {
  const { color, ink } = pen;
  const left = ltr ? endX - 5 : endX;
  const chosen = inkPaint(ink?.("arrow", left, left + 5.15), color);
  const path = w.path().moveTo(1, 1.25).lineTo(6.15, 4.5).lineTo(1, 7.75);
  if (kind === "filled") path.close();
  w.open("g", {
    class: `zenuml-arrowhead zenuml-arrowhead-${kind}`,
    transform: translate(ltr ? endX - 7 : endX, shaftY - 5)
  });
  w.open("g", { transform: ltr ? void 0 : transforms(scale(-1, 1), translate(-7, 0)) });
  w.leaf("path", {
    d: path.done(),
    transform: translate(1, 0.5),
    "stroke-linecap": "round",
    "stroke-width": MESSAGE_STROKE,
    stroke: chosen.color,
    filter: chosen.filter,
    fill: kind === "filled" ? chosen.color : "none"
  });
  w.close();
  w.close();
}
function drawMessageLabel(w, msg, paint, ink) {
  const attrs = {
    class: "zenuml-message-label",
    "data-id": msg.ast,
    ...labelInk(ink, msg.labelX, msg.labelBox.width, paint.message.text, "middle"),
    "font-size": paint.message.fontSize
  };
  if (msg.returnType !== void 0) {
    w.open("text", {
      ...attrs,
      x: msg.labelX,
      y: Math.floor(msg.y) - 2,
      "text-anchor": "middle"
    });
    w.text(resolveEmoji(msg.label));
    for (const part of [":", resolveEmoji(msg.returnType)]) {
      w.open("tspan", { dx: 4 });
      w.text(part);
      w.close();
    }
    w.close();
    return;
  }
  const [line] = msg.labelBox.lines;
  const span = line?.[0];
  if (!msg.selfLoop && (msg.label === "" || msg.labelBox.lines.length === 1 && line?.length === 1 && span && !span.style)) {
    const returned = msg.kind === "return";
    drawCoreText(
      w,
      {
        ...attrs,
        x: msg.labelX,
        // Core HTML puts the return label one pixel below its number baseline.
        y: returned ? Math.floor(msg.y) - 2 : msg.y - 2.5,
        "text-anchor": "middle"
      },
      span?.text ?? ""
    );
    return;
  }
  w.label(msg.labelBox, msg.labelX, msg.labelY, attrs);
}
function drawReturnArrow(w, msg, paint, ink) {
  const direction = Math.sign(msg.toX - msg.fromX);
  const shaftY = Math.floor(msg.y) + 0.5;
  const shoulder = msg.toX - direction * HEAD_LENGTH;
  const shaft = inkPaint(ink?.("arrow", msg.fromX, msg.toX), paint.message.line);
  const head = inkPaint(
    ink?.("arrow", shoulder + direction, msg.toX + direction),
    paint.message.line
  );
  w.leaf("line", {
    class: "zenuml-message-line zenuml-message-dashed",
    x1: msg.fromX,
    y1: shaftY,
    x2: msg.toX,
    y2: shaftY,
    stroke: shaft.color,
    filter: shaft.filter,
    "stroke-width": MESSAGE_STROKE,
    "stroke-dasharray": paint.dash.message
  });
  w.leaf("polyline", {
    class: "zenuml-arrowhead zenuml-arrowhead-open",
    points: [
      shoulder,
      shaftY - HEAD_HALF_WIDTH,
      msg.toX,
      shaftY,
      shoulder,
      shaftY + HEAD_HALF_WIDTH
    ],
    transform: translate(direction, 0),
    fill: "none",
    stroke: head.color,
    filter: head.filter,
    "stroke-width": MESSAGE_STROKE,
    "stroke-linecap": "round"
  });
}
function drawCallArrow(w, msg, paint, ink) {
  const line = inkPaint(
    ink?.("arrow", msg.fromX, msg.selfLoop?.right ?? msg.toX),
    paint.message.line
  );
  const lineAttrs = {
    class: msg.dashed ? "zenuml-message-line zenuml-message-dashed" : "zenuml-message-line",
    fill: "none",
    stroke: line.color,
    filter: line.filter,
    "stroke-width": MESSAGE_STROKE,
    "stroke-dasharray": msg.dashed ? paint.dash.message : void 0
  };
  if (msg.selfLoop) {
    const { right, bottom: bottom2 } = msg.selfLoop;
    const corner = Math.min(6, (bottom2 - msg.y) / 3, (right - msg.fromX) / 3);
    const d = w.path().moveTo(msg.fromX, msg.y).lineTo(right - corner, msg.y).quadTo(right, msg.y, right, msg.y + corner).lineTo(right, bottom2 - corner).quadTo(right, bottom2, right - corner, bottom2).lineTo(msg.toX, bottom2).done();
    w.leaf("path", { ...lineAttrs, d });
    drawArrowhead(w, msg.arrowHead, msg.toX, bottom2, Math.PI, { color: paint.message.line, ink });
  } else {
    const ltr = msg.toX >= msg.fromX;
    const startX = msg.fromX + (ltr ? 1 : 0);
    const tipX = msg.toX + (ltr ? 0 : 1);
    w.leaf("line", {
      ...lineAttrs,
      x1: startX,
      y1: msg.y,
      x2: tipX,
      y2: msg.y
    });
    drawMessageHead(w, msg.arrowHead, tipX, msg.y, ltr, { color: paint.message.line, ink });
  }
}
function drawMessage(w, msg, paint, ink) {
  w.open("g", {
    class: `zenuml-message zenuml-message-${msg.kind}`,
    "data-id": msg.ast,
    "data-ast": msg.ast
  });
  if (msg.kind === "create") {
    drawCoreCreation(w, msg, paint, ink);
    w.close();
    return;
  }
  if (msg.coreSelfTop !== void 0) {
    drawCoreSelfCall(w, msg, paint, msg.coreSelfTop, ink);
    drawSequenceNumber(w, msg, paint, ink);
    w.close();
    return;
  }
  if (msg.kind === "return" && msg.from === msg.to) {
    renderCoreSelfReturn(w, msg, paint, ink);
    w.close();
    return;
  }
  if (msg.kind === "return" && !msg.selfLoop) drawReturnArrow(w, msg, paint, ink);
  else drawCallArrow(w, msg, paint, ink);
  drawMessageLabel(w, msg, paint, ink);
  drawSequenceNumber(w, msg, paint, ink);
  w.close();
}

// diagram-zenuml/src/render/paint.ts
function dashPattern(value) {
  return checkStyle([`stroke-dasharray:${value}`]).shape["stroke-dasharray"];
}
function resolveAuthorColor(raw, ast, fallback, warn) {
  if (raw === void 0 || raw.trim() === "") return fallback;
  const checked = checkCssColor(raw);
  if (checked) return checked;
  warn({
    code: "STYLE_VALUE_DROPPED",
    message: `Dropped the colour ${JSON.stringify(raw)}: it is not a CSS colour Mermaid allows`,
    astIds: [ast]
  });
  return fallback;
}
function fragmentPaints(theme2) {
  const fragmentText = theme2.color("zenumlFragmentTextColor");
  return {
    fill: theme2.color("zenumlFragmentBkg"),
    border: theme2.color("zenumlFragmentBorder"),
    text: fragmentText,
    tab: {
      text: fragmentText,
      rule: theme2.color("zenumlFragmentBorder"),
      fillOpacity: 1,
      badgeOpacity: NUMBER_BADGE_OPACITY,
      number: fragmentText
    }
  };
}
function paints(ctx, layout) {
  const { theme: theme2 } = ctx;
  const fontFamily = theme2.font("zenumlFontFamily");
  const fontSize = theme2.length("fontSize");
  const strokeWidth = theme2.length("zenumlActorStrokeWidth");
  const actorRadius = theme2.number("zenumlActorRadius");
  const glyphBand = theme2.number("zenumlGlyphBand");
  const actor = {
    fill: theme2.color("zenumlActorBkg"),
    stroke: theme2.color("zenumlActorBorder"),
    strokeWidth,
    text: theme2.color("zenumlActorTextColor"),
    radius: Number.isFinite(actorRadius) && actorRadius >= 0 ? actorRadius : 3,
    glyphBand: Number.isFinite(glyphBand) && glyphBand > 0 ? glyphBand : 0
  };
  const lifeline = theme2.color("zenumlLifelineColor");
  const starter = theme2.color("zenumlStarterColor");
  const message = {
    line: theme2.color("zenumlMessageColor"),
    text: theme2.color("zenumlMessageTextColor"),
    fontSize: theme2.number("fontSize") + 1
  };
  const activation = {
    fill: theme2.color("zenumlActivationBkg"),
    stroke: theme2.color("zenumlActivationBorder")
  };
  const sequence = theme2.color("zenumlSequenceColor");
  const fragment = fragmentPaints(theme2);
  const divider = {
    fill: theme2.color("zenumlDividerBkg"),
    border: theme2.color("zenumlDividerBorder"),
    text: theme2.color("zenumlDividerTextColor")
  };
  const frame = {
    fill: theme2.color("zenumlFrameBkg"),
    border: theme2.color("zenumlFrameBorder")
  };
  const comment = theme2.color("zenumlCommentColor");
  const group = layout.groups.length > 0 ? {
    fill: "none",
    titleFill: frame.fill,
    stroke: frame.border,
    text: actor.text
  } : void 0;
  const title = layout.title ? actor.text : void 0;
  return {
    actor,
    lifeline,
    starter,
    message,
    activation,
    fragment,
    divider,
    frame,
    comment,
    sequence,
    ...group ? { group } : {},
    ...title ? { title } : {},
    fontFamily,
    fontSize,
    dash: {
      message: dashPattern("6 4"),
      lifeline: dashPattern("5 5"),
      fragment: dashPattern("3 3"),
      section: dashPattern("4 3")
    }
  };
}

// diagram-zenuml/src/render/core-group.ts
function renderCoreGroup(w, g, gp, warn, frame) {
  const titleBarHeight = 18;
  const sw = 1;
  const sw2 = GROUP_BORDER_HALF;
  const { x, y, width, height } = g.rect;
  const rectX = x - sw2;
  const rectY = y - sw - 1;
  const rectW = width + sw;
  const rectH = height + sw + 0.5;
  const titleY = y + titleBarHeight / 2 + 1;
  const fill = resolveAuthorColor(g.color, g.ast, gp.fill, warn);
  const colored = fill !== gp.fill;
  const rgb = colored ? parseColor(fill) : void 0;
  const titleInk = rgb && frame?.[3] === 1 ? groupTitleInk(rgb, frame, gp.text) : gp.text;
  w.open("g", { class: "zenuml-group participant-group", "data-id": g.id, "data-ast": g.ast });
  w.leaf("rect", {
    x: rectX,
    y: rectY,
    width: rectW,
    height: rectH,
    class: "zenuml-group-rect group-outline",
    fill,
    stroke: gp.stroke,
    "stroke-width": sw,
    "stroke-dasharray": checkStyle(["stroke-dasharray:4 3"]).shape["stroke-dasharray"]
  });
  if (g.label && !colored) {
    w.leaf("rect", {
      x: x + sw2,
      y: rectY + sw2,
      width: Math.max(0, width - sw),
      height: titleBarHeight + 1 + sw2,
      class: "group-title-bg",
      fill: gp.titleFill
    });
  }
  if (g.label) {
    w.open("text", {
      x: x + width / 2,
      y: titleY,
      "text-anchor": "middle",
      "dominant-baseline": "middle",
      class: "zenuml-group-label group-title-text",
      fill: titleInk,
      "font-size": 13,
      "font-weight": "normal"
    });
    w.text(resolveEmoji(g.label));
    w.close();
  }
  w.close();
}

// diagram-zenuml/src/render/core-divider.ts
function dividerText(label) {
  let start = 0;
  let end = label.length;
  while (label[start] === "=") start++;
  while (end > start && label[end - 1] === "=") end--;
  return label.slice(start, end).trim();
}
function renderCoreDivider(w, d, paint) {
  const label = dividerText(d.label);
  const centerX = (d.x1 + d.x2) / 2;
  const borderWidth = 1;
  const totalWidth = d.labelBox.width + DIVIDER_PADDING_X * 2 + borderWidth * 2;
  const innerWidth = totalWidth - borderWidth;
  const innerHeight = DIVIDER_BOX_HEIGHT - borderWidth;
  const boxX = centerX - innerWidth / 2;
  const boxY = d.y - innerHeight / 2;
  const outerLeft = boxX - borderWidth / 2;
  const outerRight = boxX + innerWidth + borderWidth / 2;
  w.open("g", { class: "zenuml-divider divider", "data-id": d.ast, "data-ast": d.ast });
  const line = {
    class: "zenuml-divider-line divider-line",
    y1: d.y,
    y2: d.y,
    stroke: paint.border
  };
  w.leaf("line", { ...line, x1: d.x1, x2: Math.max(d.x1, outerLeft) });
  w.leaf("line", { ...line, x1: Math.min(d.x2, outerRight), x2: d.x2 });
  w.leaf("rect", {
    x: boxX,
    y: boxY,
    width: innerWidth,
    height: innerHeight,
    rx: 2,
    class: "zenuml-divider-box divider-bg",
    fill: paint.fill,
    stroke: paint.border
  });
  w.open("text", {
    x: centerX,
    y: d.y,
    "text-anchor": "middle",
    "dominant-baseline": "central",
    class: "zenuml-divider-label divider-label",
    fill: paint.text
  });
  w.text(label);
  w.close();
  w.close();
}

// diagram-zenuml/src/render/icons/fragment.ts
var ICONS = {
  ref: {
    viewBox: [0, 0, 24, 24],
    paths: [
      "M10 6H18C19.1046 6 20 6.89543 20 8V16C20 17.1046 19.1046 18 18 18H10",
      "M10 6L6 12L10 18"
    ]
  },
  alt: { viewBox: [0, 0, 24, 24], paths: ["M12 8L20 12L12 16L4 12L12 8Z"] },
  loop: {
    viewBox: [0, 0, 1024, 1024],
    paths: [
      "M960 101.84l-896.002.002c-35.344 0-64 28.656-64 64v576c0 35.36 28.656 64 64 64h160c20.496 0 32-26.32 32-31.984v-.016c0-5.824-10.88-32.416-32-32.416h-120.96c-21.376 0-38.72-17.344-38.72-38.72V206.002c0-21.391 17.328-38.72 38.72-38.72l818.272-1.007c21.376 0 38.72 17.328 38.72 38.72V702.69c0 21.376-17.344 38.72-38.72 38.72H518.142l75.984-68.912c9.344-8.944 12.369-23.408 3.025-32.336l-5.472-8.064c-9.376-8.945-24.496-8.945-33.84 0L428.111 750.53c-.192.16-.368.224-.528.368l-8.48 8.096c-4.672 4.431-7.008 10.335-6.976 16.223-.032 5.904 2.288 11.777 6.977 16.288l8.48 8.096c.16.16.368.192.528.336L555.84 915.44c9.344 8.944 24.464 8.944 33.84 0l5.472-8.065c9.344-8.944 6.32-23.44-3.025-32.368l-77.135-69.168H960c35.343 0 64-28.64 64-64v-576c0-35.344-28.657-64-64-64z"
    ]
  },
  opt: { viewBox: [0, 0, 24, 24], paths: [] },
  par: {
    viewBox: [0, 0, 24, 24],
    paths: ["M5 10H19", "M5 14H19"]
  },
  critical: {
    viewBox: [0, 0, 24, 24],
    paths: ["M12 5L19 12L12 19L5 12L12 5Z", "M12 9V13", "M12 15V15.5"]
  },
  try: {
    viewBox: [0, 3, 76, 76],
    paths: [
      "M 26,22.0001L 27,21.9998L 27,27L 26.0001,27.0003C 23.2386,27.0003 21.0001,29.2389 21.0001,32.0003L 21,46.0002C 21,48.7616 23.2386,51.0002 25.9999,51.0002L 27,51.0002L 27,47L 33.75,53.5L 27,60L 27,56L 26,56C 20.4771,56 16,51.5229 16,46L 16,32.0001C 16,26.4773 20.4771,22.0001 26,22.0001 Z M 33,27L 59,27L 59,32L 33,32L 33,27 Z M 36,35L 59,35L 59,40L 36,40L 36,35 Z M 33,43L 59,43L 59,48L 33,48L 33,43 Z"
    ]
  },
  section: {
    viewBox: [0, 0, 15, 15],
    paths: [
      "M2 1.5C2 1.77614 1.77614 2 1.5 2C1.22386 2 1 1.77614 1 1.5C1 1.22386 1.22386 1 1.5 1C1.77614 1 2 1.22386 2 1.5ZM2 5L2 10H13V5H2ZM2 4C1.44772 4 1 4.44772 1 5V10C1 10.5523 1.44772 11 2 11H13C13.5523 11 14 10.5523 14 10V5C14 4.44772 13.5523 4 13 4H2ZM1.5 14C1.77614 14 2 13.7761 2 13.5C2 13.2239 1.77614 13 1.5 13C1.22386 13 1 13.2239 1 13.5C1 13.7761 1.22386 14 1.5 14ZM4 1.5C4 1.77614 3.77614 2 3.5 2C3.22386 2 3 1.77614 3 1.5C3 1.22386 3.22386 1 3.5 1C3.77614 1 4 1.22386 4 1.5ZM3.5 14C3.77614 14 4 13.7761 4 13.5C4 13.2239 3.77614 13 3.5 13C3.22386 13 3 13.2239 3 13.5C3 13.7761 3.22386 14 3.5 14ZM6 1.5C6 1.77614 5.77614 2 5.5 2C5.22386 2 5 1.77614 5 1.5C5 1.22386 5.22386 1 5.5 1C5.77614 1 6 1.22386 6 1.5ZM5.5 14C5.77614 14 6 13.7761 6 13.5C6 13.2239 5.77614 13 5.5 13C5.22386 13 5 13.2239 5 13.5C5 13.7761 5.22386 14 5.5 14ZM8 1.5C8 1.77614 7.77614 2 7.5 2C7.22386 2 7 1.77614 7 1.5C7 1.22386 7.22386 1 7.5 1C7.77614 1 8 1.22386 8 1.5ZM7.5 14C7.77614 14 8 13.7761 8 13.5C8 13.2239 7.77614 13 7.5 13C7.22386 13 7 13.2239 7 13.5C7 13.7761 7.22386 14 7.5 14ZM10 1.5C10 1.77614 9.77614 2 9.5 2C9.22386 2 9 1.77614 9 1.5C9 1.22386 9.22386 1 9.5 1C9.77614 1 10 1.22386 10 1.5ZM9.5 14C9.77614 14 10 13.7761 10 13.5C10 13.2239 9.77614 13 9.5 13C9.22386 13 9 13.2239 9 13.5C9 13.7761 9.22386 14 9.5 14ZM12 1.5C12 1.77614 11.7761 2 11.5 2C11.2239 2 11 1.77614 11 1.5C11 1.22386 11.2239 1 11.5 1C11.7761 1 12 1.22386 12 1.5ZM11.5 14C11.7761 14 12 13.7761 12 13.5C12 13.2239 11.7761 13 11.5 13C11.2239 13 11 13.2239 11 13.5C11 13.7761 11.2239 14 11.5 14ZM14 1.5C14 1.77614 13.7761 2 13.5 2C13.2239 2 13 1.77614 13 1.5C13 1.22386 13.2239 1 13.5 1C13.7761 1 14 1.22386 14 1.5ZM13.5 14C13.7761 14 14 13.7761 14 13.5C14 13.2239 13.7761 13 13.5 13C13.2239 13 13 13.2239 13 13.5C13 13.7761 13.2239 14 13.5 14Z"
    ]
  }
};
function drawFragmentIcon(w, kind, x, y, color) {
  const icon = ICONS[kind];
  const filled = kind === "loop" || kind === "try" || kind === "section";
  w.open("svg", {
    class: "zenuml-fragment-icon",
    x,
    y,
    width: 20,
    height: 24,
    viewBox: icon.viewBox,
    fill: filled ? color : "none"
  });
  drawIconPaths(w, kind, icon.paths, color, filled);
  if (kind === "opt") {
    w.leaf("circle", {
      cx: 12,
      cy: 12,
      r: 7,
      stroke: color,
      "stroke-width": 1.5,
      "stroke-dasharray": checkStyle(["stroke-dasharray:3 2"]).shape["stroke-dasharray"],
      "stroke-linecap": "round"
    });
  }
  w.close();
}
function drawIconPaths(w, kind, paths, color, filled) {
  for (const d of paths) {
    w.leaf("path", {
      d: checkedPathData(d),
      stroke: filled ? "none" : color,
      "stroke-width": filled ? void 0 : 1.5,
      "stroke-linecap": filled ? void 0 : "round",
      "stroke-linejoin": kind === "alt" || kind === "par" || kind === "critical" || kind === "ref" ? "round" : void 0,
      "fill-rule": kind === "section" ? "evenodd" : void 0,
      "clip-rule": kind === "section" ? "evenodd" : void 0
    });
  }
}

// diagram-zenuml/src/render/fragment-header.ts
function drawFragmentHeader(w, f, paint) {
  const { x, y } = f.tabRect;
  drawFrameTab(
    w,
    f.tabRect,
    {
      class: "zenuml-fragment-header",
      fill: paint.fragment.fill,
      "fill-opacity": paint.fragment.tab.fillOpacity
    },
    { class: "zenuml-fragment-header-rule", stroke: paint.fragment.tab.rule },
    f.fragment === "opt" ? 0 : 3
  );
  const widthOfNumber = f.numberWidth ?? 0;
  const numberInset = fragmentNumberInset(f.number, f.numberWidth);
  const titleY = y + FRAGMENT_TAB_HEIGHT / 2 - 0.5;
  if (f.number !== void 0) {
    w.leaf("rect", {
      class: "zenuml-fragment-number-badge",
      x: x + 4,
      y: y + (FRAGMENT_TAB_HEIGHT - 17) / 2,
      width: widthOfNumber + 8,
      height: 16,
      rx: 2,
      fill: paint.sequence,
      "fill-opacity": paint.fragment.tab.badgeOpacity
    });
    w.open("text", {
      class: "zenuml-fragment-number",
      x: x + 8,
      y: titleY - 0.5,
      fill: paint.fragment.tab.number,
      "font-size": 12,
      "dominant-baseline": "central"
    });
    w.text(f.number);
    w.close();
  }
  drawFragmentIcon(w, f.fragment, x + 4 + numberInset, y, paint.fragment.tab.text);
  const label = f.svgTabLabel;
  w.open("text", {
    class: "zenuml-fragment-tab-label",
    "data-id": f.ast,
    x: x + 26 + numberInset,
    y: titleY - 1.5,
    "font-size": label.fontSize,
    fill: paint.fragment.tab.text,
    "dominant-baseline": "central"
  });
  w.text(label.text);
  w.close();
}
function drawGuard(w, x, baseline, text, paint, keyword) {
  w.open("g", { class: "guard-row" });
  if (keyword) {
    w.open("text", {
      x,
      y: baseline,
      fill: paint.sequence,
      "font-size": keyword.fontSize,
      class: "guard-keyword"
    });
    w.text(keyword.text);
    w.close();
  }
  if (text) {
    w.open("text", {
      x: keyword ? x + keyword.width + 4 : x,
      y: baseline,
      fill: paint.message.text,
      class: "fragment-condition"
    });
    w.text(resolveEmoji(text));
    w.close();
  }
  w.close();
}
function drawFragmentGuard(w, f, paint) {
  if (!f.guardCondition) return;
  const baseline = (f.headerY ?? f.rect.y + 1) + FRAGMENT_TAB_HEIGHT + 19;
  drawGuard(w, f.rect.x + 5, baseline, f.guardCondition, paint, f.guardHeading);
}
function drawCoreFragmentSection(w, f, section, paint) {
  const x = f.rect.x + 5;
  const y = section.y;
  const { keyword } = section;
  w.leaf("line", {
    x1: f.rect.x + 1 + (section.contentInsetLeft ?? 0),
    y1: y + 0.5,
    x2: f.rect.x + f.rect.width - 1,
    y2: y + 0.5,
    stroke: paint.fragment.border,
    "stroke-width": 1,
    class: "zenuml-fragment-divider fragment-separator"
  });
  if (f.fragment === "alt") {
    drawGuard(w, x, y + 20, section.condition ?? "", paint, keyword);
    return;
  }
  if (!keyword || section.kind !== "catch" && section.kind !== "finally") return;
  const { width } = keyword;
  w.open("g", { class: "fragment-section-dim" });
  const condition = section.kind === "catch" ? section.condition ?? "" : void 0;
  const backdropWidth = width + (condition === void 0 ? 8 : (section.conditionWidth ?? 0) + 16);
  w.leaf("rect", { x: x - 4, y: y + 1, width: backdropWidth, height: 20, fill: paint.frame.fill });
  w.open("text", {
    x,
    y: y + 16,
    fill: paint.message.text,
    "font-size": keyword.fontSize,
    class: "fragment-section-label fragment-section-keyword"
  });
  w.text(keyword.text);
  w.close();
  if (condition !== void 0) {
    drawCoreText(
      w,
      {
        x: x + width + 8,
        y: y + 16,
        fill: paint.message.text,
        class: "fragment-section-label"
      },
      resolveEmoji(condition)
    );
  }
  w.close();
}

// diagram-zenuml/src/render/icons/artwork.ts
function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function number(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > 1e6)
    throw new RangeError("Invalid icon number");
  return value;
}
function string(value) {
  return typeof value === "string" ? value : void 0;
}
function transform(value) {
  if (!record(value)) throw new TypeError("Invalid icon transform");
  const { offset, angle } = value;
  if (offset === void 0) return iconArtworkTransform(void 0, number(angle));
  if (!Array.isArray(offset) || offset.length !== 2) throw new TypeError("Invalid icon offset");
  return iconArtworkTransform(
    [number(offset[0]), number(offset[1])],
    angle === void 0 ? void 0 : number(angle)
  );
}
function preparePaint(key, value) {
  const color = string(value);
  const result = color === void 0 ? void 0 : checkStyle([`${key}:${color}`]).shape[key];
  if (result === void 0) throw new TypeError("Invalid icon paint");
  return (out) => {
    out[key] = result;
  };
}
function prepareAttr(tag, key, value) {
  switch (key) {
    case "fill":
    case "stroke":
      return preparePaint(key, value);
    case "transform": {
      const checked = transform(value);
      return (out) => {
        out.transform = checked;
      };
    }
    case "d": {
      if (tag !== "path" || typeof value !== "string" || value.length > 8192)
        throw new TypeError("Invalid icon path");
      const checked = checkedPathData(value);
      return (out) => {
        out.d = checked;
      };
    }
    case "fill-rule":
      if (value !== "evenodd" && value !== "nonzero") throw new TypeError("Invalid icon fill rule");
      return (out) => {
        out["fill-rule"] = value;
      };
    case "stroke-width": {
      if (typeof value !== "string") throw new TypeError("Invalid icon stroke width");
      const checked = checkStyle([`stroke-width:${value}`]).shape["stroke-width"];
      if (checked === void 0) throw new TypeError("Invalid icon stroke width");
      return (out) => {
        out["stroke-width"] = checked;
      };
    }
    default:
      throw new TypeError("Unsupported icon attribute");
  }
}
function prepareNodes(input) {
  let remaining = 256;
  function prepare(value, depth) {
    if (--remaining < 0 || depth > 24 || !record(value)) throw new TypeError("Invalid icon node");
    const { tag, attrs, children } = value;
    if (tag !== "g" && tag !== "path") throw new TypeError("Unsupported icon node");
    if (!record(attrs) || tag === "path" && !Object.hasOwn(attrs, "d"))
      throw new TypeError("Invalid icon attributes");
    const entries = Object.entries(attrs).map(([key, v]) => prepareAttr(tag, key, v));
    if (children !== void 0 && (tag !== "g" || !Array.isArray(children)))
      throw new TypeError("Invalid icon children");
    const nested = Array.isArray(children) ? children.map((child) => prepare(child, depth + 1)) : void 0;
    const converted = {};
    for (const entry of entries) entry(converted);
    return { tag, attrs: converted, ...nested ? { children: nested } : {} };
  }
  if (!Array.isArray(input)) throw new TypeError("Invalid icon nodes");
  return input.map((node) => prepare(node, 0));
}
function prepareArtwork(asset) {
  if (!record(asset) || !Array.isArray(asset.viewBox) || asset.viewBox.length !== 4)
    throw new TypeError("Invalid icon view box");
  const [left, top, width, height] = asset.viewBox.map(number);
  if (left === void 0 || top === void 0 || !width || !height || width < 0.01 || height < 0.01)
    throw new RangeError("Invalid icon view box");
  if (asset.gradients !== void 0) throw new TypeError("Icon gradients are unsupported");
  const children = prepareNodes(asset.nodes);
  return { left, top, width, height, children };
}
function artworkGlyph(pack, name, size, warn) {
  if (!record(pack) || !Object.hasOwn(pack, "zenumlArtwork")) return void 0;
  const assets = pack.zenumlArtwork;
  if (!record(assets) || !Object.hasOwn(assets, name)) return void 0;
  try {
    const { left, top, width, height, children } = prepareArtwork(assets[name]);
    return {
      tag: "svg",
      attrs: { viewBox: [left, top, width, height], width: size, height: size },
      children
    };
  } catch {
    warn({ code: "ICON_NOT_RENDERED", message: `Invalid ZenUML artwork for ${name}.` });
    return void 0;
  }
}

// diagram-zenuml/src/render/icons/robustness.ts
var icons = {
  boundary: {
    viewBox: [0, 0, 101, 78],
    strokeWidth: 4.2083,
    paths: [
      "M96.3563 39.4479C96.3563 48.4904 92.6755 57.1625 86.1237 63.5566C79.5718 69.9506 70.6856 73.5427 61.4199 73.5427C52.1541 73.5427 43.2679 69.9506 36.7161 63.5566C30.1642 57.1625 26.4834 48.4904 26.4834 39.4479C26.4834 30.147 30.1642 21.2271 36.7161 14.6504C43.2679 8.07366 52.1541 4.37891 61.4199 4.37891C70.6856 4.37891 79.5718 8.07366 86.1237 14.6504C92.6755 21.2271 96.3563 30.147 96.3563 39.4479V39.4479Z",
      "M27.3611 39.4482H3.93945",
      "M4.91504 4.37891V74.5168"
    ]
  },
  control: {
    viewBox: [0, 0, 77, 86],
    strokeWidth: 3.5833,
    paths: [
      "M74.0149 46.8888C74.0149 51.5755 73.0918 56.2163 71.2983 60.5463C69.5048 64.8762 66.876 68.8105 63.562 72.1245C60.248 75.4385 56.3137 78.0673 51.9838 79.8608C47.6538 81.6543 43.013 82.5774 38.3263 82.5774C33.6396 82.5774 28.9988 81.6543 24.6689 79.8608C20.3389 78.0673 16.4046 75.4385 13.0907 72.1245C9.77666 68.8105 7.14785 64.8762 5.35433 60.5463C3.56081 56.2163 2.6377 51.5755 2.6377 46.8888C2.6377 42.2021 3.56081 37.5613 5.35433 33.2314C7.14785 28.9014 9.77666 24.9671 13.0907 21.6532C16.4046 18.3392 20.3389 15.7104 24.6689 13.9168C28.9988 12.1233 33.6396 11.2002 38.3263 11.2002C43.013 11.2002 47.6538 12.1233 51.9838 13.9168C56.3137 15.7104 60.248 18.3392 63.562 21.6532C66.876 24.9671 69.5048 28.9014 71.2983 33.2314C73.0918 37.5613 74.0149 42.2021 74.0149 46.8888V46.8888Z",
      "M47.5352 2.30371L37.5352 11.5001L47.5352 20.6966"
    ]
  },
  entity: {
    viewBox: [0, 0, 77, 80],
    strokeWidth: 3.3333,
    paths: [
      "M74.0149 38.8888C74.0149 43.5755 73.0918 48.2163 71.2983 52.5463C69.5048 56.8762 66.876 60.8105 63.562 64.1245C60.248 67.4385 56.3137 70.0673 51.9838 71.8608C47.6538 73.6543 43.013 74.5774 38.3263 74.5774C33.6396 74.5774 28.9988 73.6543 24.6689 71.8608C20.3389 70.0673 16.4046 67.4385 13.0907 64.1245C9.77666 60.8105 7.14785 56.8762 5.35433 52.5463C3.56081 48.2163 2.6377 43.5755 2.6377 38.8888C2.6377 34.2021 3.56081 29.5613 5.35433 25.2314C7.14785 20.9014 9.77666 16.9671 13.0907 13.6532C16.4046 10.3392 20.3389 7.71035 24.6689 5.91683C28.9988 4.12331 33.6396 3.2002 38.3263 3.2002C43.013 3.2002 47.6538 4.12331 51.9838 5.91683C56.3137 7.71035 60.248 10.3392 63.562 13.6532C66.876 16.9671 69.5048 20.9014 71.2983 25.2314C73.0918 29.5613 74.0149 34.2021 74.0149 38.8888V38.8888Z",
      "M2.69922 75.4727L75.6992 75.5154"
    ]
  }
};
function drawCoreRobustnessIcon(w, kind, color) {
  const { viewBox, paths, strokeWidth } = icons[kind];
  w.open("svg", { viewBox, width: 24, height: 24, fill: "none", color });
  for (const d of paths)
    w.leaf("path", { d: checkedPathData(d), stroke: "currentColor", "stroke-width": strokeWidth });
  w.close();
}

// diagram-zenuml/src/render/icons/participants.ts
var FIGURE_STROKE = 1;
var STACK_OFFSET = 5;
function boxAttrs(s) {
  return {
    class: "zenuml-actor-box",
    fill: s.paint.actor.fill,
    stroke: s.paint.actor.stroke,
    "stroke-width": s.paint.actor.strokeWidth
  };
}
function figureAttrs(s) {
  return {
    fill: s.paint.actor.fill,
    stroke: s.paint.actor.stroke,
    "stroke-width": FIGURE_STROKE
  };
}
function glyphBandHeight(s) {
  return s.p.glyphBand ?? (s.paint.actor.glyphBand > 0 ? s.paint.actor.glyphBand : s.m.glyphClassicHeight);
}
function drawParticipantBox(s) {
  const { w, p, y } = s;
  const r = s.paint.actor.radius;
  w.leaf("rect", {
    ...boxAttrs(s),
    x: p.x + 0.5,
    y: y + 0.5,
    width: Math.max(0, p.width - 1),
    height: Math.max(0, p.height - 1),
    rx: r,
    ry: r
  });
}
function drawCollections(s) {
  const { w, p, y } = s;
  const r = s.paint.actor.radius;
  const h = Math.max(12, p.height - STACK_OFFSET);
  w.open("g");
  w.leaf("rect", {
    ...boxAttrs(s),
    x: p.x + STACK_OFFSET,
    y,
    width: p.width - STACK_OFFSET,
    height: h,
    rx: r,
    ry: r
  });
  w.leaf("rect", {
    ...boxAttrs(s),
    x: p.x,
    y: y + STACK_OFFSET,
    width: p.width - STACK_OFFSET,
    height: h,
    rx: r,
    ry: r
  });
  w.close();
}
function withFigureGroup(s, draw) {
  s.w.open("g", figureAttrs(s));
  draw();
  s.w.close();
}
function queueShellPath(w, g) {
  return w.path().moveTo(g.left, g.top).arcTo(g.rx, g.ry, 0, false, false, g.left, g.bottom).lineTo(g.right, g.bottom).arcTo(g.rx, g.ry, 0, false, false, g.right, g.top).close().done();
}
function queueCapPath(w, g) {
  return w.path().moveTo(g.right, g.top).arcTo(g.rx, g.ry, 0, false, false, g.right, g.bottom).done();
}
function drawQueue(s) {
  const { w, p, y } = s;
  const rx = Math.min(10, p.width / 6);
  const g = {
    left: p.x + rx,
    right: p.x + p.width - rx,
    top: y,
    bottom: y + p.height,
    rx,
    ry: p.height / 2
  };
  w.open("g", boxAttrs(s));
  w.leaf("path", { d: queueShellPath(w, g) });
  w.leaf("path", { d: queueCapPath(w, g) });
  w.close();
}
function drawCoreDatabase({ w, paint }) {
  w.open("g", { fill: "none", stroke: paint.actor.text, "stroke-width": 1 });
  w.leaf("ellipse", { cx: 12, cy: 4.5, rx: 9.75, ry: 2.75 });
  const shell = w.path().moveTo(2.25, 4.5).lineTo(2.25, 19.5).arcTo(9.75, 2.75, 0, false, false, 21.75, 19.5).lineTo(21.75, 4.5);
  w.leaf("path", { d: shell.done() });
  for (const y of [9.5, 14.5]) {
    w.leaf("path", {
      d: w.path().moveTo(2.25, y).arcTo(9.75, 2.75, 0, false, false, 21.75, y).done()
    });
  }
  w.close();
}
function drawDatabase(s) {
  const { w, p, y } = s;
  const band = glyphBandHeight(s);
  if (band === 24) {
    drawCoreDatabase(s);
    return;
  }
  const cylW = Math.min(44, p.width * 0.5);
  const rx = cylW / 2;
  const ry = Math.min(7, band / 5);
  const h = Math.max(ry * 3, band - 4);
  const x0 = p.centerX - rx;
  const x1 = p.centerX + rx;
  const topY = y + 2 + ry;
  const botY = y + 2 + h - ry;
  const d = w.path().moveTo(x0, topY).arcTo(rx, ry, 0, false, false, x1, topY).arcTo(rx, ry, 0, false, false, x0, topY).lineTo(x0, botY).arcTo(rx, ry, 0, false, false, x1, botY).lineTo(x1, topY).done();
  w.leaf("path", { ...boxAttrs(s), d });
}
function drawActor(s) {
  const { w, p, y } = s;
  const band = glyphBandHeight(s);
  if (band === 24) {
    w.open("g", { fill: "none", stroke: s.paint.actor.text, "stroke-width": 1 });
    drawCoreActorPath(w);
    w.close();
    return;
  }
  const cx = p.centerX;
  const headR = Math.min(8, band * 0.2);
  const headCy = y + headR + 2;
  const neckY = headCy + headR;
  const armY = neckY + band * 0.16;
  const hipY = neckY + band * 0.4;
  const footY = y + band - 2;
  const armSpan = headR * 1.8;
  const legSpan = headR * 1.4;
  w.open("g", figureAttrs(s));
  w.leaf("circle", { cx, cy: headCy, r: headR });
  w.leaf("line", { x1: cx, y1: neckY, x2: cx, y2: hipY });
  w.leaf("line", { x1: cx - armSpan, y1: armY, x2: cx + armSpan, y2: armY });
  w.leaf("line", { x1: cx, y1: hipY, x2: cx - legSpan, y2: footY });
  w.leaf("line", { x1: cx, y1: hipY, x2: cx + legSpan, y2: footY });
  w.close();
}
function drawBoundary(s) {
  const { w, p, y } = s;
  const band = glyphBandHeight(s);
  if (band === 24) return drawCoreRobustnessIcon(w, "boundary", s.paint.actor.text);
  const r = Math.min(16, (band - 6) / 2);
  const cx = p.centerX + r * 0.35;
  const cy = y + band / 2;
  const barX = cx - r * 2.1;
  w.open("g", figureAttrs(s));
  w.leaf("line", { x1: barX, y1: cy - r * 0.75, x2: barX, y2: cy + r * 0.75 });
  w.leaf("line", { x1: barX, y1: cy, x2: cx - r, y2: cy });
  w.leaf("circle", { cx, cy, r });
  w.close();
}
function drawControl(s) {
  const { w, p, y } = s;
  const band = glyphBandHeight(s);
  if (band === 24) return drawCoreRobustnessIcon(w, "control", s.paint.actor.text);
  const r = Math.min(16, (band - 8) / 2);
  const cx = p.centerX;
  const cy = y + band / 2 + 2;
  const tipY = cy - r;
  w.open("g", figureAttrs(s));
  w.leaf("circle", { cx, cy, r });
  w.leaf("polyline", {
    points: [cx + 5, tipY - 5, cx - 2, tipY, cx + 5, tipY + 5],
    fill: "none"
  });
  w.close();
}
function drawEntity(s) {
  const { w, p, y } = s;
  const band = glyphBandHeight(s);
  if (band === 24) return drawCoreRobustnessIcon(w, "entity", s.paint.actor.text);
  const r = Math.min(16, (band - 6) / 2);
  const cy = y + band / 2;
  withFigureGroup(s, () => {
    w.leaf("circle", { cx: p.centerX, cy, r });
    w.leaf("line", { x1: p.centerX - r, y1: cy + r, x2: p.centerX + r, y2: cy + r });
  });
}
var CORE_ACTOR_ARMS = "M6.54883 11.2152L17.2025 11.2073";
var CORE_ACTOR_PATHS = [
  "M15.5489 4.19771C15.5489 5.18773 15.1485 6.13721 14.4358 6.83726C13.7231 7.53731 12.7565 7.93058 11.7486 7.93058C10.7407 7.93058 9.77403 7.53731 9.06133 6.83726C8.34863 6.13721 7.94824 5.18773 7.94824 4.19771C7.94824 3.20768 8.34863 2.25822 9.06133 1.55818C9.77403 0.858126 10.7407 0.464844 11.7486 0.464844C12.7565 0.464844 13.7231 0.858126 14.4358 1.55818C15.1485 2.25822 15.5489 3.20768 15.5489 4.19771Z",
  CORE_ACTOR_ARMS + "M11.7471 8.06641V19.5806V8.06641ZM11.7471 19.4385L6.79789 23.5738L11.7471 19.4385ZM11.7551 19.4385L17.1864 23.3055L11.7551 19.4385Z"
];
function drawCoreActorPath(w) {
  for (const d of CORE_ACTOR_PATHS) w.leaf("path", { d: checkedPathData(d) });
}
function drawStarter(s) {
  drawParticipantBox(s);
  if (!s.p.isImplicitStarter) return;
  const { w, p, y, paint } = s;
  const x = p.centerX - 14;
  const top = y + (p.height - 24) / 2;
  w.open("g", {
    class: "zenuml-starter",
    transform: translate(x, top),
    fill: "none",
    stroke: paint.starter
  });
  drawCoreActorPath(w);
  w.close();
}
var SHAPE_DRAWERS = {
  participant: drawParticipantBox,
  cloud: drawParticipantBox,
  collections: drawCollections,
  queue: drawQueue,
  database: drawDatabase,
  actor: drawActor,
  boundary: drawBoundary,
  control: drawControl,
  entity: drawEntity,
  starter: drawStarter
};

// diagram-zenuml/src/render/icons/host.ts
function participantIconOrigin(s, band) {
  const { p, y } = s;
  return {
    x: band === 24 ? p.centerX - (44 + (p.emoji === void 0 ? 0 : PARTICIPANT_EMOJI_WIDTH) + (p.labelWidth ?? p.labelBox.width)) / 2 + 4 : p.x + 4,
    y: y + (p.height - band) / 2 + (p.kind === "boundary" && band === 24 ? 2.75 : 0)
  };
}
function drawHostIcon(s) {
  if (!s.p.reservedIcon || !s.p.annotator) return;
  const annotation = s.p.annotator.toLowerCase();
  const band = glyphBandHeight(s);
  const glyph = artworkGlyph(s.artwork, annotation, band, s.warn) ?? s.icon?.(`zenuml:${annotation}`, band);
  if (!glyph) return;
  const { x, y } = participantIconOrigin(s, band);
  s.w.open("g", { class: "zenuml-participant-icon", transform: translate(x, y) });
  writeFragment(s.w, glyph);
  s.w.close();
}

// diagram-zenuml/src/render/symbols.ts
function participantPaint(s, frame) {
  if (s.p.color === void 0) return s.paint;
  const { actor } = s.paint;
  const fill = resolveAuthorColor(s.p.color, s.p.ast, actor.fill, s.warn);
  const rgb = fill === actor.fill ? void 0 : parseColor(s.p.color);
  if (!rgb) return { ...s.paint, actor: { ...actor, fill } };
  const text = frame ? groupTitleInk(rgb, frame, actor.text) : actor.text;
  return { ...s.paint, actor: { ...actor, fill, text } };
}
function participantLabelItems(p) {
  const items = [];
  if (p.badgeBox) items.push({ box: p.badgeBox, small: true });
  if (p.stereotypeBox) items.push({ box: p.stereotypeBox, small: true });
  items.push({ box: p.labelBox, small: false });
  return items;
}
function labelStackStartY(s, totalH) {
  const { p, y } = s;
  if (p.kind === "collections") {
    const boxH = Math.max(12, p.height - STACK_OFFSET);
    return y + STACK_OFFSET + (boxH - totalH) / 2;
  }
  return y + (p.height - totalH) / 2;
}
function drawPlainParticipantLabel(s, text, stereotype) {
  const { w, p, y, paint } = s;
  const baseline = y + p.height / 2 - 0.25;
  const width = p.labelWidth ?? p.labelBox.width;
  const hasIcon = GLYPH_KINDS.has(p.kind) || p.reservedIcon === true;
  const emojiWidth = p.emoji === void 0 ? 0 : PARTICIPANT_EMOJI_WIDTH;
  const iconWidth = hasIcon ? 28 : 0;
  const rowWidth = emojiWidth + width + 8;
  const rowX = p.centerX + (iconWidth - rowWidth) / 2;
  const emojiX = emojiWidth ? rowX : void 0;
  const labelX = hasIcon || emojiWidth ? rowX + emojiWidth + 4 : p.centerX;
  drawParticipantEmoji(w, p.emoji, emojiX, baseline);
  drawParticipantStereotype(s, stereotype, hasIcon ? labelX + width / 2 : p.centerX, baseline);
  w.open("text", {
    class: "zenuml-actor-label",
    "data-id": p.id,
    fill: paint.actor.text,
    x: labelX,
    y: baseline + (stereotype ? 8 : 0),
    "text-anchor": emojiX === void 0 && !hasIcon ? "middle" : "start",
    "dominant-baseline": "central"
  });
  w.text(text);
  w.close();
}
function drawParticipantEmoji(w, emoji, x, baseline) {
  if (emoji !== void 0 && x !== void 0) {
    w.open("text", {
      class: "zenuml-participant-emoji",
      x,
      y: baseline,
      "dominant-baseline": "central",
      "font-size": 14
    });
    w.text(emoji);
    w.close();
  }
}
function drawParticipantStereotype(s, stereotype, x, baseline) {
  const { w, p, paint } = s;
  if (stereotype) {
    w.open("text", {
      class: "zenuml-actor-meta",
      "data-id": p.id,
      x,
      y: baseline - 8,
      "text-anchor": "middle",
      "dominant-baseline": "central",
      fill: paint.actor.text
    });
    w.text(stereotype);
    w.close();
  }
}
function plainLabel(box) {
  const line = box?.lines[0];
  if (box?.lines.length !== 1 || line?.length !== 1 || line[0]?.style) return void 0;
  return line[0]?.text;
}
function drawParticipantLabels(s) {
  const { w, p, paint, m } = s;
  if (p.isImplicitStarter) return;
  const cx = p.kind === "collections" ? p.x + (p.width - STACK_OFFSET) / 2 : p.centerX + (GLYPH_KINDS.has(p.kind) ? (glyphBandHeight(s) + 4) / 2 : 0);
  const items = participantLabelItems(p);
  const totalH = items.reduce((sum, item) => sum + item.box.height, 0) + (items.length - 1) * m.participantLineGap;
  const stereotype = plainLabel(p.stereotypeBox);
  const plain = !p.badgeBox && (!p.stereotypeBox || stereotype !== void 0 && !p.emoji);
  const label = plain ? plainLabel(p.labelBox) : void 0;
  if ((p.kind === "starter" || p.kind === "participant" || GLYPH_KINDS.has(p.kind) && glyphBandHeight(s) === 24) && label !== void 0) {
    drawPlainParticipantLabel(s, label, stereotype);
    return;
  }
  let cursorY = labelStackStartY(s, totalH);
  for (const item of items) {
    w.label(item.box, cx, cursorY + item.box.height / 2, {
      class: item.small ? "zenuml-actor-meta" : "zenuml-actor-label",
      "data-id": p.id,
      fill: paint.actor.text,
      "font-weight": "normal"
    });
    cursorY += item.box.height + m.participantLineGap;
  }
}
function drawParticipantSymbol(scene, position) {
  const { w, p } = scene;
  w.open("g", {
    class: `zenuml-participant-box zenuml-participant-${position} zenuml-kind-${p.kind}`,
    "data-id": p.id
  });
  if (GLYPH_KINDS.has(p.kind)) {
    drawParticipantBox(scene);
    const band = glyphBandHeight(scene);
    const { x, y } = participantIconOrigin(scene, band);
    w.open("g", {
      class: "zenuml-participant-icon",
      transform: translate(x, y)
    });
    SHAPE_DRAWERS[p.kind]({
      ...scene,
      y: 0,
      p: { ...p, x: 0, centerX: band / 2, width: band, height: band }
    });
    w.close();
  } else {
    SHAPE_DRAWERS[p.kind](scene);
    drawHostIcon(scene);
  }
  drawParticipantLabels(scene);
  w.close();
}

// diagram-zenuml/src/render/render.ts
function drawGroups(scene) {
  const { w, layout, paint, ctx } = scene;
  const gp = paint.group;
  if (!gp || layout.groups.length === 0) return;
  w.open("g", { class: "zenuml-groups" });
  const frame = ctx.theme.rgba("zenumlFrameBkg");
  for (const g of layout.groups) renderCoreGroup(w, g, gp, ctx.warn, frame);
  w.close();
}
function drawLifelines(scene) {
  const { w, layout, paint } = scene;
  if (layout.participants.length === 0) return;
  w.open("g", { class: "zenuml-lifelines" });
  for (const p of layout.participants) {
    if (p.bottomY <= p.lifelineTopY) continue;
    const x = p.centerX + 0.5;
    const line = inkPaint(scene.ink?.("lifeline", x, x), paint.lifeline);
    w.leaf("line", {
      class: "zenuml-lifeline",
      "data-id": p.id,
      x1: p.centerX + 0.5,
      y1: p.lifelineTopY,
      x2: p.centerX + 0.5,
      y2: Math.ceil(p.bottomY),
      stroke: line.color,
      filter: line.filter,
      "stroke-width": LIFELINE_STROKE,
      "stroke-dasharray": paint.dash.lifeline,
      "stroke-dashoffset": 5
    });
  }
  w.close();
}
function drawActivations(scene) {
  const { w, layout, paint } = scene;
  if (layout.activations.length === 0) return;
  w.open("g", { class: "zenuml-activations", transform: translate(0, CORE_FRAME_HEADER) });
  for (const act of [...layout.activations].sort((a, b) => a.rect.y - b.rect.y)) {
    w.leaf("rect", {
      class: `zenuml-activation zenuml-activation-${act.depth % 3}`,
      "data-id": act.ast,
      "data-ast": act.ast,
      x: act.rect.x + 0.5,
      y: act.rect.y + 0.5 - CORE_FRAME_HEADER,
      width: Math.max(0, act.rect.width - 1),
      height: Math.max(0, act.rect.height - 1),
      rx: 1.5,
      fill: paint.activation.fill,
      stroke: paint.activation.stroke,
      "stroke-width": 1
    });
  }
  w.close();
}
function drawRefContent(w, f, paint) {
  if (!f.refTitle) return;
  const x = centreX(f.rect) + refBodyOffset(f.refContentInset ?? 0);
  w.label(f.refTitle, x, centreY(f.rect) + 2, {
    class: "zenuml-ref-label",
    "data-id": f.ast,
    fill: paint.message.text
  });
}
function drawFragment(scene, f) {
  const { w, paint } = scene;
  w.open("g", {
    class: `zenuml-fragment zenuml-fragment-${f.fragment}`,
    "data-id": f.ast,
    "data-ast": f.ast
  });
  w.leaf("rect", {
    class: "zenuml-fragment-frame",
    x: f.rect.x + 0.5,
    y: f.rect.y + 0.5,
    width: f.rect.width - 1,
    height: f.rect.height - 1,
    rx: 3.5,
    fill: f.refTitle ? paint.frame.fill : "none",
    stroke: paint.fragment.border,
    "stroke-width": FRAME_STROKE
  });
  drawFragmentHeader(w, f, paint);
  drawRefContent(w, f, paint);
  drawFragmentGuard(w, f, paint);
  for (const sec of f.sections) {
    const id = sec.ast ?? f.ast;
    w.open("g", { class: "zenuml-fragment-section", "data-id": id, "data-ast": sec.ast });
    drawCoreFragmentSection(w, f, sec, paint);
    w.close();
  }
  w.close();
}
function drawFragments(scene) {
  const { w, layout } = scene;
  const fragments = [...layout.fragments];
  for (const ref of layout.refs) {
    if (ref.coreFragment) fragments.push(ref.coreFragment);
  }
  if (fragments.length === 0) return;
  fragments.sort((a, b) => a.rect.y - b.rect.y || a.depth - b.depth);
  w.open("g", { class: "zenuml-fragments" });
  for (const f of fragments) drawFragment(scene, f);
  w.close();
}
function drawDividers(scene) {
  const { w, layout, paint } = scene;
  if (layout.dividers.length === 0) return;
  w.open("g", { class: "zenuml-dividers" });
  for (const d of layout.dividers) renderCoreDivider(w, d, paint.divider);
  w.close();
}
function drawCommentSpan(w, span, paint) {
  const fill = span.isolated ? paint.fragment.text : void 0;
  if (span.bold || span.italic || span.underline || span.strike || span.attrs || span.isolated || span.dx || fill) {
    let decoration = span.attrs?.["text-decoration"];
    if (span.underline) decoration = span.strike ? "underline line-through" : "underline";
    else if (span.strike) decoration = "line-through";
    w.open("tspan", {
      ...span.attrs,
      "font-weight": span.bold ? "bold" : span.attrs?.["font-weight"],
      "font-style": span.italic ? "italic" : span.attrs?.["font-style"],
      "text-decoration": decoration,
      dx: span.dx,
      fill
    });
    w.text(span.text);
    w.close();
  } else {
    w.text(span.text);
  }
}
function drawComments(scene) {
  const { w, layout, paint } = scene;
  if (layout.comments.length === 0) return;
  w.open("g", { class: "zenuml-comments" });
  for (const c of layout.comments) {
    w.open("g", { class: "zenuml-comment", "data-id": c.ast, "data-ast": c.ast });
    if (c.baseline !== void 0 && c.lineHeight !== void 0 && !c.labelBox.lines.some((line) => line.some((span) => span.kind === "box"))) {
      const baseline = c.baseline;
      const lineHeight = c.lineHeight;
      c.labelBox.codeBoxes?.forEach((boxes, index) => {
        for (const box of boxes) {
          w.leaf("rect", {
            class: "zenuml-comment-code",
            x: c.rect.x + box.x,
            y: baseline + index * lineHeight - COMMENT_FONT_ASCENT,
            width: box.width,
            height: lineHeight,
            rx: 2,
            fill: paint.fragment.fill
          });
        }
      });
      w.open("text", {
        class: "zenuml-comment-text comment-text",
        fill: paint.comment
      });
      c.labelBox.lines.forEach((line, index) => {
        w.open("tspan", {
          x: c.rect.x + (c.labelBox.indents[index] ?? 0),
          y: baseline + index * lineHeight
        });
        if (line.length === 0) w.text(" ");
        for (const span of line) drawCommentSpan(w, span, paint);
        w.close();
      });
      w.close();
    } else {
      w.label(c.labelBox, centreX(c.rect), centreY(c.rect), {
        class: "zenuml-comment-text",
        "data-id": c.ast,
        fill: paint.comment
      });
    }
    w.close();
  }
  w.close();
}
function drawMessages(scene) {
  const { w, layout, paint } = scene;
  if (layout.messages.length === 0) return;
  const ordered = [[], [], [], []];
  for (const message of layout.messages) {
    let layer = message.selfLoop ? 1 : 0;
    if (message.kind === "create") layer = 2;
    if (message.kind === "return") layer = 3;
    ordered[layer].push(message);
  }
  w.open("g", { class: "zenuml-messages" });
  for (const layer of ordered)
    for (const message of layer) drawMessage(w, message, paint, scene.ink);
  w.close();
}
function drawParticipants(scene, created) {
  const { w, layout, paint, m, ctx } = scene;
  const participants = layout.participants.filter((p) => p.createdY !== void 0 === created);
  if (participants.length === 0) return;
  const artwork = ctx.iconPacks?.get("zenuml");
  const icon = ctx.iconPacks?.state("zenuml") === void 0 ? void 0 : ctx.icon;
  w.open("g", { class: "zenuml-participants" });
  for (const p of participants) {
    w.open("g", {
      class: `zenuml-participant zenuml-participant-${p.kind}`,
      "data-id": p.id,
      "data-ast": p.isImplicitStarter ? void 0 : p.ast
    });
    const participant = { w, p, paint, m, warn: ctx.warn, icon, artwork };
    const resolved = {
      ...participant,
      paint: participantPaint(participant, ctx.theme.rgba("zenumlFrameBkg"))
    };
    drawParticipantSymbol({ ...resolved, y: p.topY }, "top");
    if (layout.mirrorActors && !p.isImplicitStarter) {
      drawParticipantSymbol({ ...resolved, y: p.bottomY }, "bottom");
    }
    w.close();
  }
  w.close();
}
function drawFrame(scene) {
  const { w, layout, paint } = scene;
  const { width, height } = layout.bounds;
  w.leaf("rect", {
    class: "zenuml-frame-outline",
    x: 0,
    y: 0,
    width,
    height,
    rx: 4,
    fill: paint.frame.border
  });
  w.leaf("rect", {
    class: "zenuml-frame-background",
    x: 1,
    y: 1,
    width: Math.max(0, width - 2),
    height: Math.max(0, height - 2),
    rx: 3,
    fill: paint.frame.fill
  });
}
function drawTitle(scene) {
  const { w, layout, paint } = scene;
  if (!layout.title || !paint.title) return;
  const { box, text, y, tabRect } = layout.title;
  if (tabRect) {
    drawFrameTab(
      w,
      tabRect,
      { class: "zenuml-frame-header-bg", fill: paint.frame.fill },
      { class: "zenuml-frame-header", stroke: paint.frame.border },
      3
    );
  }
  const resolved = resolveEmoji(text);
  const [line] = box.lines;
  if (box.lines.length === 1 && line && line.length === 1 && line[0]?.text === resolved) {
    w.open("text", {
      class: "zenuml-title",
      x: 5,
      y,
      fill: paint.title,
      "dominant-baseline": "central"
    });
    w.text(resolved);
    w.close();
  } else {
    w.label(box, 5 + box.width / 2, y, { class: "zenuml-title", fill: paint.title });
  }
}
function renderZenuml(model, layout, ctx, w) {
  const paint = paints(ctx, layout);
  const m = zenumlMetrics(ctx.units, ctx.config.zenuml, ctx.theme);
  const ink = layout.groups.some((group) => group.color !== void 0) ? groupInk(ctx.theme, layout.groups) : void 0;
  const scene = { w, model, layout, ctx, paint, m, ink };
  openSvgRoot(w, ctx, {
    name: "zenuml",
    viewBox: [0, 0, layout.bounds.width, layout.bounds.height],
    maxWidth: ctx.config.zenuml?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: {
      "font-family": paint.fontFamily,
      "font-size": paint.fontSize
    }
  });
  drawFrame(scene);
  drawTitle(scene);
  w.open("g", { class: "zenuml-content", transform: translate(-layout.bounds.x, 0) });
  drawGroups(scene);
  drawLifelines(scene);
  drawParticipants(scene, false);
  drawActivations(scene);
  drawParticipants(scene, true);
  drawMessages(scene);
  drawFragments(scene);
  drawDividers(scene);
  drawComments(scene);
  w.close();
  w.close();
}

// diagram-zenuml/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("zenumlFrameBkg zbg color - zenumlFrameBorder zbo color - zenumlActorBkg zpb color - zenumlActorBorder zpo color - zenumlActorStrokeWidth zpw length - zenumlFontFamily zff font - zenumlSequenceColor zsq color - zenumlCommentColor zct color - zenumlActorTextColor zat color - zenumlLifelineColor zlc color - zenumlMessageColor zmc color - zenumlMessageTextColor zmt color - zenumlActivationBkg zab color - zenumlActivationBorder zar color - zenumlFragmentBkg zfb color - zenumlFragmentBorder zfr color - zenumlFragmentTextColor zft color - zenumlDividerTextColor zdt color - zenumlDividerBkg zdb color - zenumlDividerBorder zdr color - zenumlStarterColor zsc color - zenumlActorRadius zrx length - zenumlGlyphBand zgb length -");

// diagram-zenuml/src/theme/table.ts
var geometry = { zenumlActorRadius: 3.5, zenumlGlyphBand: 24, zenumlActorStrokeWidth: 1 };
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: {
      zenumlFrameBkg: "background",
      zenumlFrameBorder: "inline(frameBorder, actorBorder)",
      zenumlActorBkg: "actorBkg",
      zenumlActorBorder: "actorBorder",
      zenumlFontFamily: "fontFamily",
      zenumlSequenceColor: "inline(linkInkColor)",
      zenumlCommentColor: "inline(linkInkColor)",
      zenumlDividerTextColor: "inline(scaleLabelColor)",
      zenumlActorTextColor: "inline(scaleLabelColor)",
      zenumlLifelineColor: "actorBorder",
      zenumlMessageColor: "inline(linkInkColor)",
      zenumlMessageTextColor: "inline(linkInkColor)",
      zenumlActivationBkg: "inline(mutedBkg)",
      zenumlActivationBorder: "inline(mutedBorder)",
      zenumlFragmentBkg: "actorBkg",
      zenumlFragmentBorder: "inline(frameBorder, actorBorder)",
      zenumlFragmentTextColor: "zenumlActorTextColor",
      zenumlDividerBkg: "clusterBkg",
      zenumlDividerBorder: "clusterBorder",
      zenumlStarterColor: "lineColor"
    }
  },
  families: {
    classic: { tokens: geometry },
    redux: { tokens: geometry },
    indigo: { fallback: "redux" },
    neo: { tokens: geometry }
  }
};

// diagram-zenuml/src/plugin.ts
var zenuml = {
  id: "zenuml",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  detector: (text) => detectZenuml(text),
  parse: (text, ctx) => {
    const caps = ctx.limits ?? resolveLimits(ctx.config);
    return parseZenuml(text, {
      preprocessed: ctx.preprocessed,
      maxEdges: caps.maxEdges,
      maxNodes: caps.maxNodes,
      maxDepth: caps.maxDepth
    });
  },
  labels: zenumlLabels,
  layout: (model, ctx) => layoutZenuml(model, ctx),
  render: (model, layout, ctx, w) => renderZenuml(model, layout, ctx, w),
  configDefaults: zenumlConfigDefaults,
  theme
};
export {
  IMPLICIT_STARTER,
  ZENUML_DUPLICATE_STARTER,
  ZENUML_INCOMPLETE,
  ZENUML_INVALID_GROUP_COLOR,
  ZENUML_INVALID_WIDTH,
  ZENUML_PARSE,
  ZENUML_PARTICIPANT_KINDS,
  ZENUML_UNCLOSED_BLOCK,
  ZENUML_UNEXPECTED_CLOSER,
  T as ZenumlTokenKind,
  detectZenuml,
  layoutZenuml,
  parseZenuml,
  renderZenuml,
  zenuml,
  zenumlLabels,
  zenumlMetrics,
  zenumlTokens
};
