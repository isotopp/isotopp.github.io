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
  scaledUnknownIcon
} from "./chunk-7YSX4BFS.mjs";
import {
  accDescrValue,
  accTitleValue
} from "./chunk-DVTCHOR2.mjs";
import {
  KANBAN_DATA_EMPTY,
  KANBAN_DECORATION_BEFORE_ITEM,
  KANBAN_ITEM_WITHOUT_COLUMN,
  KANBAN_SHAPE,
  kanbanBoardOrder,
  kanbanConfigDefaults,
  kanbanLayoutInput,
  layoutKanban,
  priorityWarning,
  ticketUrl
} from "./chunk-CGB3PVHQ.mjs";
import "./chunk-IG4MSXUD.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  FIRST_DIAGRAM_KIND,
  Kind,
  STOP2 as STOP,
  centreX,
  centreY,
  checkStyle,
  cls,
  cook,
  fixedPaint,
  inKindSet,
  kindSet,
  openSvgRoot
} from "./chunk-VWTZUDWZ.mjs";
import {
  CR,
  LF,
  PALETTE_LIMIT,
  checkLimit,
  isYamlMap,
  parseYaml,
  preprocess,
  resolveLimits,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-kanban/src/icons.ts
var kanbanIconName = normalizeIconName;
function kanbanIcons(model) {
  const out = [];
  for (const item of kanbanBoardOrder(model)) {
    const name = item.icon === void 0 ? void 0 : kanbanIconName(item.icon);
    if (name) out.push(name);
  }
  return out;
}

// diagram-kanban/src/parser/tokens.ts
var F = FIRST_DIAGRAM_KIND;
var T = {
  /** `kanban` (case-insensitive, word-bounded), wherever a token starts in INITIAL. */
  Kanban: F,
  ...TREE_BASE_KINDS,
  /**
   * `@{`, opening shape data. jison returns a `SHAPE_DATA` whose image its action cleared, so
   * the token's text is empty (its range still covers `@{`).
   */
  ShapeDataStart: F + 17,
  /** `[^}^"]+` in shape data: YAML text outside quotes, line breaks included. */
  ShapeData: F + 18,
  /** A `"` in shape data, opening or closing a quoted run: a `SHAPE_DATA` of its own. */
  ShapeDataQuote: F + 19,
  /**
   * `[^"]+` inside a quoted run of shape data. jison's action replaced each `\n\s*` in it with
   * `<br/>`, and so does the token's text.
   */
  ShapeDataStr: F + 20,
  /** The `}` closing shape data (jison returns no token for it). */
  ShapeDataEnd: F + 21,
  /** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, in INITIAL only. */
  Eof: F + 22,
  /**
   * `accTitle: …` at a line start, to the line end (D742). v12 has no such token: it read the
   * line as a `NODE_ID`, an item.
   */
  AccTitle: F + 23,
  /** `accDescr: …` to the line end, or `accDescr { … }` to its `}` (D742; v12: items). */
  AccDescr: F + 24
};
var JISON_NAMES = {
  ...TREE_JISON_NAMES,
  [T.Kanban]: "KANBAN",
  [T.ShapeDataStart]: "SHAPE_DATA",
  [T.ShapeData]: "SHAPE_DATA",
  [T.ShapeDataQuote]: "SHAPE_DATA",
  [T.ShapeDataStr]: "SHAPE_DATA",
  [T.Eof]: "EOF",
  // No jison terminal: the names the grammar file gives them (D742).
  [T.AccTitle]: "ACC_TITLE",
  [T.AccDescr]: "ACC_DESCR"
};

// diagram-kanban/src/parser/lexer.ts
var KINDS = /* @__PURE__ */ treeKinds({ ...T, Keyword: T.Kanban });
function lex(src, from, view, probe) {
  const { tokens, openRun: open } = lexTree(src, from, view, KINDS, "kanban", probe);
  return {
    tokens,
    text(j) {
      const kind = tokens.kind[j];
      if (kind === T.ShapeDataStart) return "";
      const start = tokens.start[j] ?? 0;
      const text = cook(src, start, tokens.end[j] ?? 0, view);
      if (kind !== T.ShapeDataStr) return text;
      return (start === open ? text + "\n" : text).replace(/\n\s*/g, "<br/>");
    }
  };
}

// diagram-kanban/src/parser/limits.ts
function checkNodeLimit(st, count, cap, range) {
  const board = {
    error: (code, message, at) => st.diagnostics.error(code, message.replace("The diagram has", "The board has"), at)
  };
  checkLimit(board, "maxNodes", count, cap, "items (columns and cards)", range);
}

// diagram-kanban/src/parser/text.ts
var CLASS_BLANK = /[\t\n\f\r ]/;
var CLASS_WORD = /[^\t\n\f\r ]+/g;
function classWords(text) {
  return [...text.matchAll(CLASS_WORD)].map((m) => ({ word: m[0], at: m.index }));
}
var FIRST_LINE = /^[^\n\r\u2028\u2029]*/;
var LS = 8232;
var PS = 8233;
var isLineBreak = (c) => c === LF || c === CR || c === LS || c === PS;
var isBlockData = (text) => /[\n\r]/.test(text);

// diagram-kanban/src/parser/symbols.ts
function wordIn(src, word, from, within, holes) {
  const token = src.slice(within.start, within.end);
  const edge = (at, side) => at === (side < 0 ? within.start : within.end) || CLASS_BLANK.test(src.charAt(side < 0 ? at - 1 : at)) || holes.some((h) => (side < 0 ? h.end : h.start) === at);
  for (let k = token.indexOf(word, from - within.start); k >= 0; k = token.indexOf(word, k + 1)) {
    const at = within.start + k;
    const end = at + word.length;
    if (holes.some((h) => h.start < end && at < h.end)) continue;
    if (edge(at, -1) && edge(end, 1)) return at;
  }
  return -1;
}
function sourceOffset(src, from, to, text, k) {
  let i = 0;
  let j = from;
  while (i < k) {
    if (j >= to) return -1;
    const t = text.charCodeAt(i);
    const s = src.charCodeAt(j);
    if (t === s) {
      i++;
      j++;
    } else if (s === CR && t === LF) {
      if (src.charCodeAt(j + 1) === LF) j++;
      else {
        i++;
        j++;
      }
    } else return -1;
  }
  return j;
}

// diagram-kanban/src/parser/parser.ts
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
  T.MdStringEnd,
  T.ShapeDataEnd
);
var AFTER_ID = [T.NodeDStart, T.ShapeDataStart];
var PROBE_FOLLOWS = kindSet(
  T.SpaceList,
  T.SpaceLine,
  T.NodeDStart,
  T.NodeDescr,
  T.NodeDEnd,
  T.ShapeDataStart
);
var SHAPE_DATA = kindSet(T.ShapeDataStart, T.ShapeData, T.ShapeDataQuote, T.ShapeDataStr);
var ONE_HEADER = "`kanban` starts the diagram and comes only once";
var BRACE_HINT = "a `{` starts a shape only as `{{text}}`, and shape data as `@{ \u2026 }`";
var AT_HINT = "an `@` starts shape data only as `@{ \u2026 }`";
var DATA_HINT = "shape data goes right after an item, as in `id@{ ticket: T-1 }`";
var GRAMMAR = /* @__PURE__ */ treeGrammar({
  lex,
  kinds: KINDS,
  skipped: SKIPPED,
  probeFollows: PROBE_FOLLOWS,
  header: ["`kanban`"],
  headerHint: "a kanban board starts with `kanban`",
  statement: ["an item such as `todo` or `id[text]`", "a `::icon(\u2026)` or `:::class` line"],
  shapeText: ["the text of the item"],
  decorationHint: "an `::icon(\u2026)` or `:::class` goes on a line of its own, after its item",
  oneNodeHint: "each item goes on a line of its own",
  afterBlankHint: "remove a blank or comment line above it: a line may not follow two of them in a row, or one right after `kanban`"
});
var ENTITY = /&(#?)(\w+);/g;
var PLACEHOLDER = /ﬂ°°|ﬂ°|¶ß/g;
var PLACEHOLDER_TEXT = { "\uFB02\xB0\xB0": "&#", "\uFB02\xB0": "&", "\xB6\xDF": ";" };
function parseKanban(src, options = {}) {
  return new KanbanParser(src, options).parse();
}
var KanbanParser = class extends TreeParser {
  constructor(src, options) {
    const given = options.preprocessed;
    super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
    this.options = options;
  }
  /** How many `assigned` values of each name were read: the first is the definition. */
  assignees = /* @__PURE__ */ new Map();
  children = [];
  /** The last `accTitle` and `accDescr` values (D742). */
  accTitle = "";
  accDescr = "";
  items = [];
  columns = [];
  /** Index into {@link columns} of each column id seen so far (D855). */
  columnsById = /* @__PURE__ */ new Map();
  /** Index into {@link columns} of the column currently open for cards (D855). */
  activeColumn = -1;
  /** Total item statements parsed (columns, merged redefinitions and cards) for `maxNodes`. */
  nodeCount = 0;
  /** Pending item id token captured by `idSymbol` until `addItem` knows column vs card (D855). */
  pendingId;
  /**
   * The open column's statement span. It runs to the line before the next column (blank and
   * comment lines included, as a timeline section, D259), the last one to the end of the text.
   */
  columnSpan;
  /** Items indented less than the first, not reported yet: v12 throws at the next item. */
  shallow = [];
  /** The first item's indent; v12's section level. */
  base = 0;
  /** The model item the next decoration applies to: the last item added. */
  last;
  /** The AST node of the last item statement. */
  lastAst;
  parse() {
    this.start();
    this.document();
    if (this.columnSpan) this.st.endStatement(this.columnSpan, this.src.length);
    this.st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
    const model = {
      items: this.items,
      columns: this.columns,
      accTitle: this.accTitle,
      accDescr: this.accDescr
    };
    return this.finish(model, this.children, this.options);
  }
  // ---- tokens -------------------------------------------------------------------------
  /** A token's text as v12's parser read it (`Lexed.text`). */
  raw(j = this.c.pos) {
    return this.lexed.text(j);
  }
  /**
   * Each word of a `:::` line: a class reference; the words rename together (D289). Where the
   * source differs from v12's text (a directive or comment cut out of the line, an entity),
   * each word is looked up in the source in order; one not found there (and every one after
   * it) keeps the token's range, which the service drops.
   */
  classSymbols(text, j) {
    const r = this.range(j);
    const same = this.src.slice(r.start, r.end) === text;
    const holes = same ? [] : holesIn(this.view, r);
    let from = r.start;
    for (const { word: name, at: index } of classWords(text)) {
      let range = r;
      if (same) range = { start: r.start + index, end: r.start + index + name.length };
      else if (from >= 0) {
        const at = wordIn(this.src, name, from, r, holes);
        if (at >= 0) range = { start: at, end: from = at + name.length };
        else from = -1;
      }
      this.st.symbol(name, "class", range, "ref");
    }
  }
  /**
   * The item's `assigned` value as an `assignee` occurrence named `name` (the model's text):
   * the value's range in the YAML tree (quotes included, which the service reads through),
   * mapped to the source; the whole data block, which the service drops, when it cannot be.
   */
  assigneeSymbol(name, data, block) {
    const { root, read } = data;
    const pair = root?.kind === "map" ? root.pairs.find((p) => p.key === "assigned") : void 0;
    const r = pair?.value?.range;
    const range = (r && this.sourceRangeOf(read, r)) ?? block;
    const n = (this.assignees.get(name) ?? 0) + 1;
    this.assignees.set(name, n);
    this.st.symbol(name, "assignee", range, n === 1 ? "def" : "ref");
  }
  /**
   * The source range of `r`, a range of `read.text`: itself for a read in place; else through
   * v12's wrapping and its line-break normalisation, when the data text is the source's
   * otherwise (no entity, removed span or `<br/>` in it); else undefined.
   */
  sourceRangeOf(read, r) {
    if (read.inPlace) return r;
    if (read.placed || r.start < read.shift || r.end <= r.start) return void 0;
    const { src } = this;
    const { data, inner } = read;
    const start = sourceOffset(src, inner.start, inner.end, data, r.start - read.shift);
    const last = sourceOffset(src, inner.start, inner.end, data, r.end - read.shift - 1);
    return start < 0 || last < 0 ? void 0 : { start, end: last + 1 };
  }
  isData(k) {
    return inKindSet(SHAPE_DATA, k);
  }
  // ---- errors and recovery ------------------------------------------------------------
  /** What a message about token `j` names: the decoration or data run it starts. */
  namedRange(j) {
    const k = this.c.tokens.kind[j] ?? Kind.EOF;
    if (k === T.Icon || k === T.Class) return this.decorationRange(j);
    if (this.isData(k)) return { start: this.range(j).start, end: this.dataEnd(j) };
    return this.range(j);
  }
  /** The source text of the shape data run token `j` starts. */
  runText(j, kind) {
    if (!this.isData(kind)) return void 0;
    return this.src.slice(this.range(j).start, this.dataEnd(j));
  }
  /** The end of the shape data run from token `j`, past its closing `}`. */
  dataEnd(j) {
    const t = this.c.tokens;
    let end = this.range(j).end;
    for (let i = j; i < t.length; i++) {
      const k = t.kind[i] ?? Kind.EOF;
      if (!this.isData(k) && k !== T.ShapeDataEnd && k !== Kind.Comment && k !== Kind.Directive)
        break;
      end = t.end[i] ?? end;
    }
    return end;
  }
  /** The hint for an unexpected token of kind `k` where a statement or line break was due. */
  hintFor(k) {
    if (k === T.Kanban) return ONE_HEADER;
    if (this.isData(k)) return DATA_HINT;
    if (k === Kind.Error) return this.src.charAt(this.c.start) === "@" ? AT_HINT : BRACE_HINT;
    return void 0;
  }
  // ---- grammar ------------------------------------------------------------------------
  /** Defer id symbol recording until `addItem` knows whether the item is a column or card (D855). */
  idSymbol(id, j) {
    this.pendingId = { id, j };
  }
  /** Record the deferred id symbol: columns share a `column` namespace (D855); cards are `node`. */
  emitIdSymbol(isColumn, merged) {
    const tok = this.pendingId;
    this.pendingId = void 0;
    if (!tok) return;
    const name = tok.id.trim();
    if (name === "") return;
    const from = tok.id.length - tok.id.trimStart().length;
    const range = this.exact(tok.j, tok.id, from, from + name.length);
    this.st.symbol(name, isColumn ? "column" : "node", range, isColumn && merged ? "ref" : "def");
  }
  /** `node [ shapeData ]`: `nodeWithId` (an id, then an optional shape) or `nodeWithoutId`. */
  node(indent) {
    const { c } = this;
    const first = c.pos;
    this.pendingId = void 0;
    const nodeId = this.nodeId(AFTER_ID);
    const parts = {
      nodeId,
      text: nodeId ?? "",
      indent,
      range: this.range(first)
    };
    let failed = false;
    try {
      if (c.kind === T.NodeDStart) {
        this.shape(parts);
        c.tested(T.ShapeDataStart);
      }
      if (this.isData(c.kind)) this.shapeData(parts);
    } catch (error) {
      if (error !== STOP) throw error;
      failed = true;
    }
    this.addItem(parts);
    if (failed) throw STOP;
  }
  /** `NODE_DSTART NODE_DESCR NODE_DEND`, into `parts` as far as it gets. */
  shape(parts) {
    const { opener, text } = this.shapeOpen(parts);
    parts.hasShape = true;
    parts.text = this.raw(text);
    if (this.c.tokens.kind[text - 1] === T.MdStringStart) parts.markdown = true;
    this.shapeClose(parts, opener, text);
  }
  /**
   * v12's `<NODE>.+` at a `}`: the rest of the line is text, and so is all after it up to a
   * closer, maybe the rest of the board.
   */
  unclosedShape(closer, text) {
    const { c } = this;
    if (this.raw(text).startsWith("}")) this.swallowed(closer, text);
    if (c.kind === T.NodeDescr && this.raw(c.pos).startsWith("}")) this.swallowed(closer, c.pos);
  }
  /**
   * A `}` in a shape's text at token `from` took the rest of its line, and the text ran on past
   * it (v12's tokens): report the shape as not closed, over all the text read into it, so the
   * author sees why the items there are missing.
   */
  swallowed(closer, from) {
    const t = this.c.tokens;
    let last = from;
    for (let j = this.nextSignificant(from); t.kind[j] === T.NodeDescr; j = this.nextSignificant(j))
      last = j;
    const range = { start: this.range(from).start, end: this.range(last).end };
    const multiline = this.lineOf(range.end) > this.lineOf(range.start);
    const nextIdx = this.nextSignificant(last);
    const closedLater = multiline && t.kind[nextIdx] === T.NodeDEnd;
    let reach = "the end of its line";
    if (multiline)
      reach = closedLater ? "a later closer, taking in the items before it" : "the end of the board, taking in every item after it";
    const head = FIRST_LINE.exec(this.src.slice(range.start, range.end))?.[0] ?? "";
    const shown = head.length > 24 ? `${head.slice(0, 24)}\u2026` : head;
    this.st.diagnostics.error(
      "UNEXPECTED",
      `Expected ${closer}, got \`${shown}\`: a \`}\` in an item's text takes the rest of its line into the text, as in mermaid@12, so the shape is not closed and its text runs on to ${reach}. Write the text in quotes, as \`["a}b"]\`, or close the shape before the \`}\`.`,
      range,
      {
        expected: [closer],
        ...closedLater && {
          related: [{ message: "the closer that ends the text", range: this.range(nextIdx) }]
        }
      }
    );
    throw STOP;
  }
  /**
   * `shapeData`: the `SHAPE_DATA` tokens joined, as v12's rule did (so back-to-back blocks are
   * one), then read as YAML the way `addNode` did. Bad YAML, empty data and a bad `shape` are
   * semantic errors: they are reported, the item keeps no data, and the statement goes on.
   */
  shapeData(parts) {
    const { c } = this;
    const opener = this.range(c.pos);
    let text = "";
    let end = opener.end;
    let closed = false;
    while (this.isData(c.kind)) {
      text += this.raw(c.pos);
      end = c.end;
      c.next();
      const close = this.beside(c.pos, -1, T.ShapeDataEnd);
      closed = close >= 0;
      if (closed) end = this.range(close).end;
    }
    const range = { start: opener.start, end };
    parts.data = { text, range };
    parts.range = { start: parts.range.start, end };
    if (!closed) {
      if (c.kind === Kind.EOF) this.endsOpen();
      this.fail(["`}`"]);
    }
    parts.value = this.readData(text, range);
  }
  /** v12 `addNode`'s YAML read of `text`, the data at `range`: the mapping, or undefined. */
  readData(text, range) {
    const read = this.yamlInput(text, range);
    const tree = parseYaml(read.text, { ...read.options, tree: true });
    const result = tree.diagnostics.some((d) => d.severity === "error") ? parseYaml(read.text, read.options) : tree;
    if (this.yamlErrors(result, read, range)) return void 0;
    const value = read.placed ? fromPlaceholders(result.value) : result.value;
    if (value === null) {
      this.st.diagnostics.error(
        KANBAN_DATA_EMPTY,
        "The `@{ \u2026 }` data is empty or `null`. Write `key: value` pairs in it, such as `ticket: T-1`, or remove it.",
        range
      );
      return void 0;
    }
    if (!isYamlMap(value) || !this.shapeOk(value.shape, range)) return void 0;
    return { value, read, root: tree.root };
  }
  /**
   * What `parseYaml` reads for the data `text` at `range`: the source in place when the text is
   * the source's, so diagnostic ranges are exact; else v12's wrapping of it (`{\n<data>\n}` on
   * one line, `<data>\n` over several), with `#name;` entities as v12's placeholders.
   */
  yamlInput(text, range) {
    const { src } = this;
    const inner = { start: range.start + 2, end: range.end - 1 };
    const multiline = isBlockData(text);
    if (src.slice(inner.start, inner.end) === text && !text.includes("#")) {
      const options = multiline ? inner : { start: range.start + 1, end: range.end };
      return { text: src, options, inPlace: true, placed: false, data: text, inner, shift: 0 };
    }
    const placed = /#\w+;/.test(src.slice(range.start, range.end));
    const data = placed ? text.replace(
      ENTITY,
      (_m, num, name) => num ? `\uFB02\xB0\xB0${name}\xB6\xDF` : `\uFB02\xB0${name}\xB6\xDF`
    ) : text;
    const wrapped = multiline ? data + "\n" : `{
${data}
}`;
    const shift = multiline ? 0 : 2;
    return { text: wrapped, options: {}, inPlace: false, placed, data: text, inner, shift };
  }
  /**
   * Record the YAML diagnostics of `result`: errors as `SHAPE_DATA` (over the whole block when
   * the read was not in place). Whether there was an error.
   */
  yamlErrors(result, read, range) {
    let failed = false;
    for (const d of result.diagnostics) {
      const r = read.inPlace ? d.range : range;
      if (d.severity === "error") {
        this.st.diagnostics.error("SHAPE_DATA", d.message, r);
        failed = true;
      } else this.st.diagnostics.warning(d.code, d.message, r);
    }
    return failed;
  }
  /** v12's shape check: a set `shape` must be a lower-case string with no `_`; else an error. */
  shapeOk(shape, range) {
    if (shape === void 0 || !truthy(shape)) return true;
    if (typeof shape === "string" && shape === shape.toLowerCase() && !shape.includes("_"))
      return true;
    this.st.diagnostics.error(
      KANBAN_SHAPE,
      `No such shape: ${jsString(shape)}. Shape names are lower case, with no \`_\`; a card's shape is ignored, so the \`shape\` key can be removed.`,
      range
    );
    return false;
  }
  /** The source text of the `priority` value in `data`, as the author wrote it. */
  priorityText({ read, root }) {
    const pair = root?.kind === "map" ? root.pairs.find((p) => p.key === "priority") : void 0;
    const r = pair?.value?.range;
    if (!r) return "";
    const text = valueText(read.text, r.start, r.end);
    return read.placed ? entitiesBack(text) : text;
  }
  /** v12 `addNode`: the item's column, its data, and the misplaced-indent error. */
  addItem(parts) {
    const { nodeId, text, indent, range, data, value, markdown } = parts;
    const id = nodeId ?? text;
    const node = {
      id: this.st.ids.node(id.trim()),
      type: "Item",
      range,
      text,
      indent,
      decorations: []
    };
    if (nodeId !== void 0) node.nodeId = nodeId;
    if (data) node.data = data;
    this.children.push(node);
    this.lastAst = node;
    const first = this.nodeCount === 0;
    if (first) this.base = indent;
    for (const s of this.shallow.splice(0)) {
      this.st.diagnostics.error(
        KANBAN_ITEM_WITHOUT_COLUMN,
        `Items without section detected, found section ("${s.label}"): it is indented less than the first column. Indent it as deep as the columns, or deeper for a card.`,
        s.range,
        { related: [{ message: "mermaid@12 rejects the board from this item on", range }] }
      );
    }
    checkNodeLimit(this.st, ++this.nodeCount, this.options.maxNodes, range);
    const isColumn = first || indent === this.base;
    const existing = isColumn ? this.columnsById.get(id) : void 0;
    this.emitIdSymbol(isColumn, existing !== void 0);
    if (existing !== void 0) {
      this.mergeColumn(existing, parts);
      return;
    }
    const colIndex = isColumn ? this.columns.length : this.activeColumn;
    const item = {
      ast: node.id,
      id,
      label: text,
      level: indent,
      isColumn,
      column: colIndex,
      classes: []
    };
    if (markdown) item.markdown = true;
    this.applyItemData(item, value, data);
    if (indent < this.base) this.shallow.push({ label: item.label, range });
    const index = this.items.length;
    this.items.push(item);
    this.last = item;
    if (isColumn) {
      this.columnsById.set(id, colIndex);
      this.columns.push({ item: index, cards: [] });
      this.openColumn(colIndex, range);
      return;
    }
    const column = this.columns[colIndex];
    if (column) {
      item.parentId = this.items[column.item]?.id;
      column.cards.push(index);
    }
    this.st.statement("card", range);
  }
  /** Apply `@{ … }` data to `item` and record an `assignee` symbol when `assigned` is truthy. */
  applyItemData(item, value, data) {
    if (!value) return;
    applyData(item, value.value, () => this.priorityText(value));
    if (truthy(value.value.assigned) && data)
      this.assigneeSymbol(jsString(value.value.assigned), value, data.range);
  }
  /** Redefining or reusing an existing column id updates it in place (D855). */
  mergeColumn(colIndex, parts) {
    const existing = this.items[this.columns[colIndex].item];
    if (parts.hasShape) {
      existing.label = parts.text;
      if (parts.markdown) existing.markdown = true;
      else delete existing.markdown;
    }
    this.applyItemData(existing, parts.value, parts.data);
    this.last = existing;
    this.openColumn(colIndex, parts.range);
  }
  /** Make column `colIndex` the active target for cards and open its statement span. */
  openColumn(colIndex, range) {
    if (this.columnSpan) this.endColumn(this.columnSpan, range.start);
    this.activeColumn = colIndex;
    const span = this.columnSpan = this.st.beginStatement("column", range.start);
    span.range.end = range.end;
  }
  /** End the column `span` at the start of the line holding `at`, the next column's start. */
  endColumn(span, at) {
    let end = at;
    while (end > span.range.end && !isLineBreak(this.src.charCodeAt(end - 1))) end--;
    this.st.endStatement(span, Math.max(end, span.range.end));
  }
  /**
   * `accTitle: …`, `accDescr: …` or `accDescr { … }` (D742): sets the title or description,
   * the last one written winning, and adds no item. An `accDescr {` with no `}` ran to the end
   * of the text: reported, and nothing is set.
   */
  accessibility() {
    const { c } = this;
    const title = c.kind === T.AccTitle;
    const j = c.next();
    const kind = title ? "accTitle" : "accDescr";
    const image = kind + this.raw(j).slice(kind.length);
    const range = this.range(j);
    if (!title && !image.endsWith("}") && /^accDescr[\t ]*\{/.test(image)) {
      this.st.diagnostics.error(
        "UNCLOSED_DESCRIPTION",
        "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.",
        { start: range.start, end: range.start + "accDescr".length }
      );
      throw STOP;
    }
    const text = title ? accTitleValue(image) : accDescrValue(image);
    this.children.push({
      id: this.st.ids.statement(kind),
      type: title ? "AccTitle" : "AccDescr",
      range,
      text
    });
    if (!this.st.lean) this.st.statements.push({ kind, range });
    if (title) this.accTitle = text;
    else this.accDescr = text;
  }
  /** `ICON` or `CLASS`: v12 `decorateNode`, on the last item in source order. */
  decoration() {
    const { c } = this;
    const icon = c.kind === T.Icon;
    const j = c.next();
    const text = this.raw(j);
    const range = this.decorationRange(j);
    if (!icon) this.classSymbols(text, j);
    const target = this.lastAst;
    const item = this.last;
    if (!target || !item) {
      this.st.diagnostics.error(
        KANBAN_DECORATION_BEFORE_ITEM,
        `${icon ? "An `::icon(\u2026)`" : "A `:::class`"} line decorates the item before it, and there is none here. Write it on the line after its item.`,
        range
      );
      return;
    }
    const decoration = { type: icon ? "Icon" : "Class", text, range };
    target.decorations.push(decoration);
    this.st.statement(icon ? "icon" : "class", range);
    if (icon) item.icon = text;
    else item.classes = classWords(text).map((w) => w.word);
  }
};
var truthy = (v) => v !== void 0 && v !== null && v !== false && v !== 0 && v !== "" && !Number.isNaN(v);
function jsString(v) {
  if (Array.isArray(v)) return v.map((x) => x === null ? "" : jsString(x)).join(",");
  if (typeof v === "object" && v !== null) return "[object Object]";
  return String(v);
}
function applyData(item, doc, priorityText) {
  if (truthy(doc.label)) {
    item.label = jsString(doc.label ?? "");
    delete item.markdown;
  }
  if (truthy(doc.icon)) item.icon = jsString(doc.icon ?? "");
  if (truthy(doc.assigned)) item.assigned = jsString(doc.assigned ?? "");
  if (truthy(doc.ticket)) item.ticket = jsString(doc.ticket ?? "");
  const priority = doc.priority;
  if (priority === void 0 || !truthy(priority)) return;
  const text = typeof priority === "string";
  item.priority = text ? priority : priorityText();
  item.priorityKind = text ? "text" : "other";
}
function valueText(src, start, end) {
  const column = start - (src.lastIndexOf("\n", start - 1) + 1);
  const lines = (" ".repeat(column) + src.slice(start, end)).split("\n");
  const indents = lines.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length);
  const cut = Math.min(...indents);
  return lines.map((l) => l.slice(cut)).join("\n");
}
var entitiesBack = (s) => s.replace(PLACEHOLDER, (m) => PLACEHOLDER_TEXT[m] ?? m);
function fromPlaceholders(value) {
  if (typeof value === "string") return entitiesBack(value);
  if (Array.isArray(value)) return value.map(fromPlaceholders);
  if (typeof value !== "object" || value === null) return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) out[entitiesBack(k)] = fromPlaceholders(v);
  return out;
}

// diagram-kanban/src/render/assets.ts
var ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
function drawIcon(w, ctx, icon, paint) {
  const name = kanbanIconName(icon.reference);
  const glyph = name === void 0 ? void 0 : ctx.icon?.(name, icon.width, { paint, pending: true });
  if (glyph === "pending") return false;
  w.open("g", { class: "kanban-icon", transform: translate(icon.x, icon.y) });
  if (glyph) writeFragment(w, glyph);
  else writeFragment(w, scaledUnknownIcon(icon.width));
  w.close();
  return glyph === void 0;
}
function iconsNotRendered(ctx, references) {
  warnIconsNotRendered(
    references,
    ICON_NOT_RENDERED,
    ctx,
    (list) => ctx.icon ? `Icons not rendered: ${list}. Kanban icons no icons extension draws, or not written as pack:name or "<pack> <pack>-<name>", are drawn as a "?" square.` : `Icons are not rendered without an icons extension: ${list}. Kanban icons are drawn as a "?" square.`
  );
}

// diagram-kanban/src/theme/columns.ts
var columnVar = (n) => `kanbanColumn${n}`;
var columnSlot = (k) => (k + 1) % PALETTE_LIMIT;
var columnLabelVar = (n) => `kanbanColumnLabel${n}`;
var columnStrokeVar = (n) => `kanbanColumnStroke${n}`;
function perSlot(f, key = columnVar) {
  const out = {};
  for (let n = 0; n < PALETTE_LIMIT; n++) out[key(n)] = f(n);
  return out;
}

// diagram-kanban/src/render/paint.ts
var PRIORITY_COLORS = {
  "Very High": fixedPaint("red"),
  High: fixedPaint("orange"),
  Low: fixedPaint("blue"),
  "Very Low": fixedPaint("lightblue")
};
function paints(theme2, layout) {
  const columns = /* @__PURE__ */ new Map();
  const labels2 = /* @__PURE__ */ new Map();
  const strokes2 = /* @__PURE__ */ new Map();
  const outlined = theme2.value("kanbanColumnOutlined") === "true";
  for (const c of layout.columns) {
    const n = columnSlot(c.ordinal);
    if (!columns.has(n)) {
      const fill = theme2.color(columnVar(n));
      columns.set(n, fill);
      strokes2.set(n, outlined ? theme2.color(columnStrokeVar(n)) : fill);
    }
    if ((c.title || c.icon) && !labels2.has(n)) labels2.set(n, theme2.color(columnLabelVar(n)));
  }
  const low = layout.cards.some((c) => c.bar?.priority === "Low") && theme2.value("kanbanLowPriorityColor") !== "currentColor" ? theme2.color("kanbanLowPriorityColor") : void 0;
  const text = theme2.color("textColor");
  const card = layout.cards.length > 0 ? { fill: theme2.color("background"), stroke: theme2.color("nodeBorder") } : void 0;
  return {
    priority: (priority) => priority === "Low" && low || PRIORITY_COLORS[priority],
    column: (ordinal) => columns.get(columnSlot(ordinal)),
    columnStroke: (ordinal) => strokes2.get(columnSlot(ordinal)),
    columnLabel: (ordinal) => labels2.get(columnSlot(ordinal)),
    text,
    ...card ? { card } : {}
  };
}

// diagram-kanban/src/render/render.ts
function itemOf(items, ast) {
  const item = items.get(ast);
  if (!item) throw new Error(`kanban: no item for ${ast}`);
  return item;
}
function renderKanban(model, layout, ctx, w) {
  const items = /* @__PURE__ */ new Map();
  for (const item of model.items) items.set(item.ast, item);
  const scene = {
    w,
    layout,
    ctx,
    paint: paints(ctx.theme, layout),
    items,
    unwarnedIcons: []
  };
  openRoot(scene, model);
  drawColumns(scene);
  drawCards(scene);
  w.close();
  const cards = layout.cards.map((c) => itemOf(items, c.ast));
  const warning = priorityWarning(cards);
  if (warning) ctx.warn(warning);
  if (scene.unwarnedIcons.length > 0) iconsNotRendered(ctx, scene.unwarnedIcons);
}
function openRoot({ w, layout, ctx }, model) {
  const { theme: theme2, config } = ctx;
  const font = fontAttrs(layout.font, theme2);
  openSvgRoot(w, ctx, {
    name: "kanban",
    viewBox: layout.bounds,
    maxWidth: config.kanban?.useMaxWidth !== false,
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { ...font }
  });
}
function fontAttrs(f, theme2) {
  const family = f.family === theme2.value("fontFamily") ? theme2.font() : checkStyle(["font-family:" + f.family]).text["font-family"];
  const size = f.size === theme2.number("fontSize") ? theme2.length("fontSize") : f.size;
  return { "font-family": family, "font-size": size };
}
function drawLabel(w, label, className, fill, left) {
  w.open("g", { class: className, fill });
  w.label(left ? { ...label.text, left: true } : label.text, centreX(label), centreY(label));
  w.close();
}
function drawColumns(scene) {
  const { w, layout } = scene;
  if (layout.columns.length === 0) return;
  w.open("g", { class: "sections" });
  for (const c of layout.columns) drawColumn(scene, c);
  w.close();
}
function drawColumn({ w, layout, ctx, paint, items, unwarnedIcons }, c) {
  const item = itemOf(items, c.ast);
  w.open("g", {
    class: `cluster section-${c.ordinal}${cls(item.classes)}`,
    "data-id": c.ast,
    "data-ast": c.ast
  });
  const fill = paint.column(c.ordinal);
  w.outline("group", "rect", {
    x: c.x,
    y: c.y,
    width: c.width,
    height: c.height,
    rx: layout.radius,
    ry: layout.radius,
    fill,
    stroke: paint.columnStroke(c.ordinal),
    "stroke-width": layout.columnStroke
  });
  const ink = paint.columnLabel(c.ordinal);
  if (c.icon && drawIcon(w, ctx, c.icon, ink)) unwarnedIcons.push(c.icon.reference);
  if (c.title) drawLabel(w, c.title, "cluster-label", ink, false);
  w.close();
}
function drawCardLabel({ w, paint }, label) {
  drawLabel(w, label, "label", paint.text, true);
}
var plain = (r) => r.kind !== "box" && !r.bold && !r.italic && !r.underline && !r.strike && !r.attrs;
function drawAssignee(scene, label) {
  const { w, paint } = scene;
  const t = label.text;
  if (t.left || !t.lines.every((line2) => line2.every(plain))) {
    drawCardLabel(scene, label);
    return;
  }
  const x = label.x + label.width;
  const y = (i) => label.y + i * t.lineHeight + t.baseline;
  const line = (i) => t.lines[i].map((r) => r.text).join("") || " ";
  w.open("g", { class: "label", fill: paint.text });
  if (t.lines.length === 1) {
    w.open("text", { x, y: y(0), "text-anchor": "end" });
    w.text(line(0));
  } else {
    w.open("text", { "text-anchor": "end", "xml:space": "preserve" });
    for (let i = 0; i < t.lines.length; i++) {
      w.open("tspan", { x, y: y(i) });
      w.text(line(i));
      w.close();
    }
  }
  w.close();
  w.close();
}
function drawCards(scene) {
  const { w, layout, paint } = scene;
  if (!paint.card) return;
  w.open("g", { class: "items" });
  for (const card of layout.cards) drawCard(scene, card, paint.card);
  w.close();
}
function drawCard(scene, card, rect) {
  const { w, layout, ctx, paint, items, unwarnedIcons } = scene;
  const item = itemOf(items, card.ast);
  w.open("g", {
    class: `node${cls(item.classes)}`,
    "data-id": card.ast,
    "data-ast": card.ast
  });
  w.outline("node", "rect", {
    class: "basic label-container",
    x: card.x,
    y: card.y,
    width: card.width,
    height: card.height,
    rx: layout.radius,
    ry: layout.radius,
    fill: rect.fill,
    stroke: rect.stroke,
    "stroke-width": layout.stroke
  });
  if (card.bar)
    w.leaf("line", {
      class: "kanban-priority",
      x1: card.bar.x,
      y1: card.bar.y1,
      x2: card.bar.x,
      y2: card.bar.y2,
      stroke: paint.priority(card.bar.priority),
      "stroke-width": card.bar.width
    });
  if (card.icon && drawIcon(w, ctx, card.icon, paint.text)) unwarnedIcons.push(card.icon.reference);
  if (card.title) drawCardLabel(scene, card.title);
  if (card.ticket) {
    const href = ticketUrl(item.ticket, ctx);
    if (href) {
      w.open("a", {
        class: "kanban-ticket-link",
        href,
        target: "_blank",
        "text-decoration": "underline"
      });
      drawCardLabel(scene, card.ticket);
      w.close();
    } else drawCardLabel(scene, card.ticket);
  }
  if (card.assignee) drawAssignee(scene, card.assignee);
  w.close();
}

// diagram-kanban/src/theme/generated/variables.ts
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
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("kanbanColumn0 kbc0 color - kanbanColumn1 kbc1 color - kanbanColumn2 kbc2 color - kanbanColumn3 kbc3 color - kanbanColumn4 kbc4 color - kanbanColumn5 kbc5 color - kanbanColumn6 kbc6 color - kanbanColumn7 kbc7 color - kanbanColumn8 kbc8 color - kanbanColumn9 kbc9 color - kanbanColumn10 kbc10 color - kanbanColumn11 kbc11 color - kanbanColumnLabel0 kbl0 color - kanbanColumnLabel1 kbl1 color - kanbanColumnLabel2 kbl2 color - kanbanColumnLabel3 kbl3 color - kanbanColumnLabel4 kbl4 color - kanbanColumnLabel5 kbl5 color - kanbanColumnLabel6 kbl6 color - kanbanColumnLabel7 kbl7 color - kanbanColumnLabel8 kbl8 color - kanbanColumnLabel9 kbl9 color - kanbanColumnLabel10 kbl10 color - kanbanColumnLabel11 kbl11 color - kanbanColumnOutlined kbo flag - kanbanColumnStrokeWidth kbw length - kanbanLowPriorityColor kbl color - kanbanColumnStroke0 kbs0 color - kanbanColumnStroke1 kbs1 color - kanbanColumnStroke2 kbs2 color - kanbanColumnStroke3 kbs3 color - kanbanColumnStroke4 kbs4 color - kanbanColumnStroke5 kbs5 color - kanbanColumnStroke6 kbs6 color - kanbanColumnStroke7 kbs7 color - kanbanColumnStroke8 kbs8 color - kanbanColumnStroke9 kbs9 color - kanbanColumnStroke10 kbs10 color - kanbanColumnStroke11 kbs11 color -");

// diagram-kanban/src/theme/table.ts
var labels = perSlot(
  (n) => `contrast(kanbanColumn${n}, textColor, contrast(kanbanColumn${n}, #000000, #ffffff))`,
  columnLabelVar
);
var strokes = perSlot(columnVar, columnStrokeVar);
var lighter = { ...perSlot((n) => `lightenHsl(cScale${n}, 10%)`), ...labels, ...strokes };
var PLAIN = { tokens: { kanbanColumnOutlined: false, kanbanColumnStrokeWidth: 1 } };
var TINTS = {
  ...perSlot((n) => `ifSet(cScale${n}, ${slotTint(n)})`),
  ...perSlot(
    (n) => `ifSet(${columnVar(n)}, ifSet(cScale${n}, ${slotOutline(n)}))`,
    columnStrokeVar
  )
};
var theme = {
  vars: THEME_VARIABLE_TABLE,
  rules: {
    light: lighter,
    dark: { ...perSlot((n) => `darkenHsl(cScale${n}, 10%)`), ...labels }
  },
  families: {
    classic: { ...PLAIN, dark: { rules: lighter } },
    redux: PLAIN,
    neo: { fallback: "redux" },
    indigo: {
      fallback: "redux",
      tokens: { kanbanColumnOutlined: true, kanbanColumnStrokeWidth: 1.5 },
      // A softer blue than v12's for the `Low` priority bar: it reads on the dark page too.
      rules: { ...TINTS, kanbanLowPriorityColor: "#60a5fa" }
    }
  }
};

// diagram-kanban/src/plugin.ts
var DETECT = /^\s*kanban/;
function kanbanLabels(model) {
  const out = [];
  for (const column of kanbanLayoutInput(model).columns) {
    out.push(column.title);
    for (const card of column.cards) {
      out.push(card.title);
      if (card.ticket !== void 0) out.push(card.ticket);
      if (card.assigned !== void 0) out.push(card.assigned);
    }
  }
  return out;
}
var kanban = {
  id: "kanban",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: kanbanConfigDefaults,
  theme,
  detector: (text) => DETECT.test(text),
  parse: (text, ctx) => parseKanban(text, {
    preprocessed: ctx.preprocessed,
    maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
  }),
  labels: kanbanLabels,
  icons: kanbanIcons,
  layout: (model, ctx) => layoutKanban(kanbanLayoutInput(model), ctx),
  render: (model, layout, ctx, w) => renderKanban(model, layout, ctx, w)
};
export {
  kanban as default,
  kanban
};
