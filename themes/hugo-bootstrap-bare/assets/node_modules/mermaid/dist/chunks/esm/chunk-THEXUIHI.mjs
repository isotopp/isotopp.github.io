import {
  REFERENCES,
  parseGenericTypes
} from "./chunk-BERMKGDQ.mjs";
import {
  withPlacementKeys
} from "./chunk-CPPGG7DI.mjs";
import {
  curveResolver,
  curveRouting
} from "./chunk-AFUJHNO5.mjs";
import {
  groupTitlePositions
} from "./chunk-UQF5VCPY.mjs";
import {
  graphSpacing
} from "./chunk-NFL4NRHO.mjs";
import {
  configLengths
} from "./chunk-KES5AG7G.mjs";
import {
  withConfigPins
} from "./chunk-4DQTWDP5.mjs";
import {
  callbackArgs,
  checkStyle,
  idEscaper,
  isLineEnd,
  joinStyle,
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  fromPx,
  layered,
  pxProfile
} from "./chunk-MY6BSTRB.mjs";

// diagram-class/src/parser/member.ts
var isVisibility = (c) => c === "#" || c === "+" || c === "~" || c === "-";
var isClassifier = (c) => c === "$" || c === "*";
var isJsSpace = (c) => c !== "" && c.trim() === "";
var lineEndAt = (text, i) => isLineEnd(text.charCodeAt(i));
var tidyName = (name) => name.startsWith(" ") ? " " + name.trim() : name.trim();
function method(text) {
  for (let a = 0; a <= text.length; ) {
    let b = a;
    while (b < text.length && !lineEndAt(text, b)) b++;
    const close = b > a ? text.lastIndexOf(")", b - 1) : -1;
    const open = close > a ? text.lastIndexOf("(", close - 1) : -1;
    if (close >= a && open >= a + 1) {
      const first = text[a] ?? "";
      const vis = isVisibility(first) && open >= a + 2 ? first : "";
      let r = close + 1;
      let mark = "";
      const next = text[r] ?? "";
      if (isJsSpace(next) || isClassifier(next)) {
        mark = next.trim();
        r++;
      }
      let e = r;
      while (e < text.length && !lineEndAt(text, e)) e++;
      let returnType = text.slice(r, e).trim();
      let classifier = isClassifier(mark) ? mark : "";
      if (classifier === "") {
        const last = returnType.slice(-1);
        if (isClassifier(last)) {
          classifier = last;
          returnType = returnType.slice(0, -1);
        }
      }
      return {
        kind: "method",
        visibility: vis,
        name: tidyName(text.slice(vis ? a + 1 : a, open)),
        parameters: text.slice(open + 1, close).trim(),
        returnType,
        classifier
      };
    }
    a = b + 1;
  }
  return void 0;
}
function attribute(text) {
  const first = text.slice(0, 1);
  const last = text.slice(-1);
  const visibility = isVisibility(first) ? first : "";
  const classifier = isClassifier(last) ? last : "";
  const name = text.slice(visibility ? 1 : 0, classifier ? text.length - 1 : text.length);
  return {
    kind: "attribute",
    visibility,
    name: tidyName(name),
    parameters: "",
    returnType: "",
    classifier
  };
}
function readMember(line) {
  const text = line.trim();
  if (text.startsWith("<<") && text.endsWith(">>")) {
    return { annotation: text.substring(2, text.length - 2) };
  }
  if (text.indexOf(")") > 0) {
    const m = method(text);
    return m ? { member: m } : { invalid: true };
  }
  return text ? { member: attribute(text) } : void 0;
}
function shown(m, brackets) {
  let text = m.visibility + parseGenericTypes(m.name, brackets);
  if (m.kind === "method") {
    text += `(${parseGenericTypes(m.parameters.trim(), brackets)})`;
    if (m.returnType) text += " : " + parseGenericTypes(m.returnType, brackets);
  }
  return text.trim();
}
var memberLabel = (m) => shown(m, REFERENCES);

// diagram-class/src/parser/model.ts
var CLASS_ID_PREFIX = "classId-";
var RE_MARKDOWN_STRING = /^`[^`]*`$/;
function markMarkdown(target, text) {
  if (RE_MARKDOWN_STRING.test(text)) target.markdown = true;
  else delete target.markdown;
}
function splitClassName(raw) {
  const at = raw.indexOf("~");
  if (at <= 0) return { id: raw, type: "" };
  const parts = raw.split("~");
  return { id: parts[0] ?? "", type: parts[1] ?? "" };
}
var escMember = /* @__PURE__ */ idEscaper();
var ClassBuilder = class {
  constructor(options) {
    this.options = options;
  }
  classes = /* @__PURE__ */ new Map();
  relations = [];
  namespaces = /* @__PURE__ */ new Map();
  namespaceStack = [];
  notes = [];
  noteById = /* @__PURE__ */ new Map();
  /** Per namespace, the classes and notes placed in it (for the model's ordered lists). */
  placed = /* @__PURE__ */ new Map();
  interfaces = [];
  styleClasses = /* @__PURE__ */ new Map();
  callbacks = [];
  memberCount = /* @__PURE__ */ new Map();
  direction = "TB";
  accTitle = "";
  accDescr = "";
  has(id) {
    return this.classes.has(id);
  }
  getClass(id) {
    return this.classes.get(id);
  }
  /** `addClass`: the first declaration wins. Returns whether it created the class. */
  addClass(raw, ast) {
    const { id, type } = splitClassName(raw);
    if (this.classes.has(id)) return false;
    this.classes.set(id, {
      id,
      ast,
      label: id,
      type,
      classes: ["default"],
      styles: [],
      annotations: [],
      attributes: [],
      methods: []
    });
    return true;
  }
  setClassLabel(raw, label) {
    const node = this.classes.get(splitClassName(raw).id);
    if (!node) return;
    node.label = label;
    markMarkdown(node, label);
  }
  /** `addRelation`, with v12's lollipop handling: the lollipop end becomes an interface. */
  addRelation(r) {
    let from = r.from;
    let to = r.to;
    if (r.startType === "lollipop" && r.endType === "none") {
      this.addClass(to, r.toAst);
      from = this.addInterface(from, to, r.fromAst);
    } else if (r.endType === "lollipop" && r.startType === "none") {
      this.addClass(from, r.fromAst);
      to = this.addInterface(to, from, r.toAst);
    } else {
      this.addClass(from, r.fromAst);
      this.addClass(to, r.toAst);
    }
    const start = { id: splitClassName(from).id, type: r.startType };
    const end = { id: splitClassName(to).id, type: r.endType };
    if (r.startLabel !== void 0) start.multiplicity = r.startLabel.trim();
    if (r.endLabel !== void 0) end.multiplicity = r.endLabel.trim();
    const rel = { ast: r.ast, start, end, line: r.line };
    if (r.label !== void 0) rel.label = r.label;
    this.relations.push(rel);
  }
  addInterface(label, classId, ast) {
    const id = `interface${this.interfaces.length}`;
    this.interfaces.push({ id, ast, label, classId });
    return id;
  }
  /** `addAnnotation`; v12 threw when the class did not exist. */
  addAnnotation(raw, annotation, range) {
    const node = this.classes.get(splitClassName(raw).id);
    if (!node) {
      this.options.error(
        "UNKNOWN_CLASS",
        `Unknown class \`${splitClassName(raw).id}\`: declare it (for example \`class ${splitClassName(raw).id}\`) before giving it an annotation.`,
        range
      );
      return;
    }
    node.annotations.push(annotation);
  }
  /**
   * `addMember`: one member line of the class (created if new). Returns the attribute or
   * method it adds, if any.
   */
  addMember(raw, line, range, ast) {
    this.addClass(raw, ast);
    const id = splitClassName(raw).id;
    const node = this.classes.get(id);
    if (!node) return void 0;
    const read = readMember(line);
    if (read === void 0) return void 0;
    if ("annotation" in read) {
      node.annotations.push(read.annotation);
      return void 0;
    }
    if ("invalid" in read) {
      this.options.error(
        "INVALID_METHOD",
        "Invalid method: a method needs a name before its `(`, e.g. `+getName() String`.",
        range
      );
      return void 0;
    }
    const k = (this.memberCount.get(id) ?? 0) + 1;
    this.memberCount.set(id, k);
    const member = { ...read.member, ast: `m:${escMember(id)}#${k}` };
    if (member.kind === "method") node.methods.push(member);
    else node.attributes.push(member);
    return member;
  }
  get classCount() {
    return this.classes.size;
  }
  get interfaceCount() {
    return this.interfaces.length;
  }
  get relationCount() {
    return this.relations.length;
  }
  addNote(text, ast, className) {
    const id = `note${this.notes.length}`;
    const note = { id, ast, text };
    markMarkdown(note, text);
    if (className !== void 0) note.class = className;
    this.notes.push(note);
    this.noteById.set(id, note);
    return id;
  }
  cssTarget(part) {
    const lookup = /^\d/.test(part) ? CLASS_ID_PREFIX + part : part;
    return this.classes.get(splitClassName(lookup).id);
  }
  /**
   * `setCssClass`: ids are comma-separated. v12 looked up an id that starts with a digit as
   * `classId-<id>`, so such classes never get the class.
   */
  setCssClass(ids, cls) {
    const applied = [];
    for (const part of ids.split(",")) {
      const node = this.cssTarget(part);
      if (node) {
        node.classes.push(cls);
        applied.push(node.id);
      }
    }
    return applied;
  }
  /**
   * `defineClass`. As in v12, the styles also go to every class whose CSS class list, as one
   * string, contains the name (so `classDef a` reaches every class through `default`).
   */
  defineClass(ids, styles) {
    const copied = /* @__PURE__ */ new Set();
    for (const id of ids) {
      let sc = this.styleClasses.get(id);
      if (!sc) {
        sc = { id, styles: [], textStyles: [] };
        this.styleClasses.set(id, sc);
      }
      for (const s of styles) {
        if (s.includes("color")) sc.textStyles.push(s.replace("fill", "bgFill"));
        sc.styles.push(s);
      }
      for (const node of this.classes.values()) {
        if (node.classes.join(" ").includes(id)) {
          copied.add(node.id);
          for (const s of styles) node.styles.push(...s.split(","));
        }
      }
    }
    return [...copied];
  }
  setTooltip(ids, tooltip) {
    for (const part of ids.split(",")) {
      const node = this.classes.get(splitClassName(part).id);
      if (node) node.tooltip = tooltip;
    }
  }
  setLink(ids, url, target = "_blank") {
    const trimmed = url.trim();
    for (const part of ids.split(",")) {
      const node = this.cssTarget(part);
      if (!node) continue;
      if (trimmed) node.link = trimmed;
      else delete node.link;
      node.linkTarget = target;
    }
    this.setCssClass(ids, "clickable");
  }
  setClickEvent(ids, name, range, args) {
    for (const part of ids.split(",")) {
      const id = splitClassName(part).id;
      const node = this.classes.get(id);
      if (!node) continue;
      this.callbacks.push({ id, name, args: callbackArgs(id, args), range });
      node.haveCallback = true;
    }
    this.setCssClass(ids, "clickable");
  }
  /** `setCssStyle` (`style id …`): the id is looked up as written. */
  setCssStyle(id, styles) {
    const node = this.classes.get(id);
    if (!node) return [];
    for (const s of styles) node.styles.push(...s.split(","));
    return [node.id];
  }
  setDirection(dir) {
    this.direction = dir;
  }
  setAccTitle(text) {
    this.accTitle = text.replace(/^\s+/, "");
  }
  setAccDescription(text) {
    this.accDescr = text.replace(/\n\s+/g, "\n");
  }
  /**
   * `addNamespace`: the qualified id (inside another namespace, `outer.id`), with its dotted
   * ancestors made as needed. Returns the qualified id; `popNamespace` closes it.
   */
  addNamespace(id, ast, label) {
    const top = this.namespaceStack[this.namespaceStack.length - 1];
    const qualified = top ? `${top}.${id}` : id;
    this.namespaceStack.push(qualified);
    const existing = this.namespaces.get(qualified);
    if (existing) {
      existing.explicit = true;
      existing.ast ??= ast;
      if (label) {
        existing.label = label;
        markMarkdown(existing, label);
      }
      return qualified;
    }
    const parts = qualified.split(".");
    let currentId = "";
    for (let i = 0; i < parts.length; i++) {
      const parentId = i > 0 ? currentId : void 0;
      currentId = i > 0 ? `${currentId}.${parts[i] ?? ""}` : parts[0] ?? "";
      const leaf = i === parts.length - 1;
      const node = this.namespaces.get(currentId);
      if (!node) {
        const ns = {
          id: currentId,
          label: leaf && label ? label : parts[i] ?? "",
          explicit: leaf,
          classes: [],
          notes: [],
          children: []
        };
        if (leaf) ns.ast = ast;
        if (leaf && label) markMarkdown(ns, label);
        if (parentId !== void 0) ns.parent = parentId;
        this.namespaces.set(currentId, ns);
      } else if (leaf) node.explicit = true;
      if (parentId !== void 0) this.linkParentChild(parentId, currentId);
    }
    return qualified;
  }
  linkParentChild(parentId, childId) {
    const parent = this.namespaces.get(parentId);
    const child = this.namespaces.get(childId);
    if (!parent || !child) return;
    if (!parent.children.includes(childId)) parent.children.push(childId);
    child.parent ??= parentId;
  }
  namespaceExists(id) {
    return this.namespaces.has(id);
  }
  popNamespace() {
    this.namespaceStack.pop();
  }
  /** `addClassesToNamespace`: place classes (names as written) and notes in namespace `id`. */
  addClassesToNamespace(id, classNames, noteIds) {
    const ns = this.namespaces.get(id);
    if (!ns) return;
    let seen = this.placed.get(id);
    if (!seen) this.placed.set(id, seen = /* @__PURE__ */ new Set());
    for (const raw of classNames) {
      const cid = splitClassName(raw).id;
      const node = this.classes.get(cid);
      if (!node) continue;
      node.parent = id;
      if (!seen.has(`c${cid}`)) {
        seen.add(`c${cid}`);
        ns.classes.push(cid);
      }
    }
    for (const nid of noteIds) {
      const note = this.noteById.get(nid);
      if (!note) continue;
      note.parent = id;
      if (!seen.has(`n${nid}`)) {
        seen.add(`n${nid}`);
        ns.notes.push(nid);
      }
    }
  }
  model(warnings) {
    return {
      direction: this.direction,
      accTitle: this.accTitle,
      accDescr: this.accDescr,
      classes: [...this.classes.values()],
      relations: this.relations,
      namespaces: [...this.namespaces.values()],
      notes: this.notes,
      interfaces: this.interfaces,
      styleClasses: [...this.styleClasses.values()],
      callbacks: this.callbacks,
      warnings
    };
  }
};
function namespaceGroups(model, hierarchical = true) {
  const byId = new Map(model.namespaces.map((ns) => [ns.id, ns]));
  const groups = [];
  for (const ns of model.namespaces) {
    if (!hierarchical && !ns.explicit) continue;
    const g = { id: ns.id, label: hierarchical ? ns.label : ns.id };
    if (ns.ast !== void 0) g.ast = ns.ast;
    if (hierarchical && ns.markdown) g.markdown = true;
    if (hierarchical && ns.parent !== void 0) g.parent = ns.parent;
    groups.push(g);
  }
  const parentOf = (parent) => {
    if (hierarchical) return parent;
    for (let at = parent; at !== void 0; ) {
      const ns = byId.get(at);
      if (!ns) return void 0;
      if (ns.explicit) return at;
      at = ns.parent;
    }
    return void 0;
  };
  return { groups, parentOf };
}

// diagram-class/src/render/markers.ts
var MARKER_ACROSS = 12;
var DIAMOND = 17;
var ARROW = 9;
var NOTCH = 4;
var LOLLIPOP = 12;
var LOLLIPOP_GAP = 1.5;
var DIAMOND_GAP = 0.25;
function markers(theme, line, hollow) {
  const n = (name) => Math.max(0, theme.number(name));
  return {
    line,
    hollow,
    hollowWidth: Math.min(4, n("classMarkerStrokeWidth")),
    filledWidth: Math.min(4, n("classFilledMarkerStrokeWidth")),
    length: {
      none: 0,
      aggregation: DIAMOND,
      composition: DIAMOND,
      extension: Math.min(24, n("extensionMarkerLength")),
      dependency: ARROW,
      lollipop: LOLLIPOP
    },
    gap: {
      none: 0,
      aggregation: DIAMOND_GAP,
      composition: n("compositionMarkerGap"),
      extension: n("extensionMarkerGap"),
      dependency: n("dependencyMarkerGap"),
      lollipop: LOLLIPOP_GAP
    }
  };
}
function markerTrim(type, m) {
  if (type === "none") return 0;
  return m.gap[type] + (type === "dependency" ? NOTCH : m.length[type]);
}
function marker(w, type, end, m) {
  if (type === "none") return;
  const { x, y, dx, dy } = end;
  const filled = type === "composition" || type === "dependency";
  const sw = filled ? m.filledWidth : m.hollowWidth;
  const half = MARKER_ACROSS / 2 - sw / 2;
  const ax = -dy * half;
  const ay = dx * half;
  const gap = m.gap[type];
  const back = (n) => [x - dx * (gap + n), y - dy * (gap + n)];
  if (type === "lollipop") {
    const [cx, cy] = back(LOLLIPOP / 2);
    w.leaf("circle", {
      class: "marker lollipop",
      cx,
      cy,
      r: half,
      fill: m.hollow,
      stroke: m.line,
      "stroke-width": sw
    });
    return;
  }
  const len = m.length[type];
  const [tx, ty] = back(sw / 2);
  const b = w.path().moveTo(tx, ty);
  if (type === "dependency") {
    const [bx, by] = back(ARROW);
    const [nx, ny] = back(NOTCH);
    b.lineTo(bx + ax, by + ay).lineTo(nx, ny).lineTo(bx - ax, by - ay);
  } else if (type === "extension") {
    const [bx, by] = back(len);
    b.lineTo(bx + ax, by + ay).lineTo(bx - ax, by - ay);
  } else {
    const [mx, my] = back((len + sw / 2) / 2);
    const [fx, fy] = back(len);
    b.lineTo(mx + ax, my + ay).lineTo(fx, fy).lineTo(mx - ax, my - ay);
  }
  w.leaf("path", {
    class: `marker ${type}`,
    d: b.close().done(),
    fill: filled ? m.line : "none",
    stroke: sw > 0 ? m.line : "none",
    "stroke-width": sw > 0 ? sw : void 0,
    "stroke-linejoin": "miter"
  });
}

// diagram-class/src/layout/curve.ts
var CLASS_CURVE = "rounded";

// diagram-class/src/layout/box.ts
var CLASSIFIER_STYLE = {
  "": 0,
  "*": Style.Italic,
  $: Style.Underline
};
var classTitle = (node) => node.type ? `${node.label}&lt;${node.type}&gt;` : node.label;
var readTitle = (node, read) => node.markdown ? read(classTitle({ ...node, label: node.label.slice(1, -1) }), true) : read(classTitle(node));
var RE_MARKDOWN_MEMBER = /^([+\-#~]?)("`[^`]*`")$/;
function readMember2(text, read) {
  const md = RE_MARKDOWN_MEMBER.exec(text);
  if (!md) return read(text);
  const source = read(md[2]);
  return md[1] ? { ...source, text: `\\${md[1]}${source.text}` } : source;
}
function measureBox(node, font, measurer, m, read, inline) {
  const measure = (source, style) => layoutLabel(source.text, font, Infinity, measurer, {
    ...source,
    style,
    inline,
    role: "node"
  });
  const { lineHeight } = measurer.metrics(font);
  const tall = (label) => Math.max(label.height, lineHeight);
  const P = m.pad.y;
  const border = m.border ?? 0;
  let y = P + border;
  const centred = [];
  const first = node.annotations[0];
  let annotation;
  if (first !== void 0) {
    const text = m.asciiQuotes ? `<<${first}>>` : `\xAB${first}\xBB`;
    const label = read(m.asciiQuotes ? `&lt;&lt;${first}&gt;&gt;` : text);
    annotation = { text, label: measure(label, 0), style: 0, y };
    centred.push(annotation);
    y += tall(annotation.label);
  }
  const title = classTitle(node);
  const name = {
    text: title,
    label: measure(readTitle(node, read), m.nameStyle ?? Style.Bold),
    style: Style.Bold,
    y
  };
  centred.push(name);
  y += tall(name.label) + P;
  let widest = Math.max(...centred.map((r) => r.label.width));
  const none = node.attributes.length + node.methods.length === 0;
  const compartments = [];
  const dividers = [];
  for (const [kind, list] of [
    ["attributes", node.attributes],
    ["methods", node.methods]
  ]) {
    if (m.hideEmpty && list.length === 0) continue;
    dividers.push(y);
    const top = y;
    const rows = [];
    let at = top + border + P;
    for (const member of list) {
      const text = memberLabel(member);
      const style = CLASSIFIER_STYLE[member.classifier] ?? 0;
      const label = measure(readMember2(text, read), style);
      if (rows.length > 0) at += m.rowGap;
      rows.push({
        text,
        label,
        x: m.pad.x + border,
        y: at,
        anchor: "start",
        style,
        member,
        ast: member.ast
      });
      at += tall(label);
      widest = Math.max(widest, label.width);
    }
    const pxEmpty = none ? 1.5 * P : 2 * P;
    const empty = border ? border + 1 + 2 * P : pxEmpty;
    const height = rows.length > 0 ? at + P - top : empty;
    compartments.push({ kind, top, height, rows });
    y = top + height;
  }
  const width = Math.max(border, widest) + 2 * (m.pad.x + border);
  const row = (r) => ({
    text: r.text,
    label: r.label,
    x: width / 2,
    y: r.y,
    anchor: "middle",
    style: r.style
  });
  return {
    width,
    height: y + border,
    ...annotation ? { annotation: row(annotation) } : {},
    name: row(name),
    compartments,
    dividers
  };
}

// diagram-class/src/generated/config-defaults.ts
var classConfigDefaults = {
  "useMaxWidth": true,
  "theme": "default",
  "titleTopMargin": 25,
  "arrowMarkerAbsolute": false,
  "dividerMargin": 10,
  "padding": 12,
  "textHeight": 10,
  "diagramPadding": 8,
  "hideEmptyMembersBox": false,
  "hierarchicalNamespaces": true
};

// diagram-class/src/config-defaults.ts
var { padding: _documented, ...withoutPadding } = classConfigDefaults;
var configDefaults = withoutPadding;

// diagram-class/src/layout/prepare.ts
var BOX_PAD = 12;
var ROW_GAP = 3;
var NOTE_PAD = 6;
var GROUP_PAD = 16;
function terminalSize(ctx, fallback) {
  const n = ctx.theme.number("classTerminalFontSize");
  return Number.isFinite(n) && n > 0 && n < 1e3 ? n : fallback;
}
var withParent = (parent) => parent === void 0 ? {} : { parent };
function prepare(model, ctx) {
  const units = ctx.units ?? pxProfile;
  const conf = ctx.config.class ?? {};
  const font = {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("fontSize"),
    weight: 400
  };
  const { groups: nsGroups, parentOf } = namespaceGroups(
    model,
    conf.hierarchicalNamespaces !== false
  );
  const warnCtx = { config: ctx.config, inline: ctx.inline, warn: (w) => ctx.warn?.(w) };
  const read = (text, markdown = false) => readLabel(text, { markdown }, warnCtx);
  const lay = (source, max, role, key = font) => layoutLabel(source.text, key, max, ctx.measurer, { ...source, inline: ctx.inline, role });
  const build = {
    model,
    ctx,
    units,
    read,
    label: (text, max = Infinity, markdown = false, role = "node") => lay(read(text, markdown), max, role),
    terminal: (text) => lay(read(text), Infinity, "edge", { ...font, size: terminalSize(ctx, font.size) }),
    px: (value, axis) => fromPx(units, value, axis),
    groupOf: (ns) => {
      const g = parentOf(ns);
      return g === void 0 ? void 0 : `s:${g}`;
    },
    views: /* @__PURE__ */ new Map(),
    classIds: /* @__PURE__ */ new Map(),
    interfaceIds: /* @__PURE__ */ new Map()
  };
  const length = configLengths(
    "class",
    "CLASS_CONFIG_IGNORED",
    conf,
    configDefaults,
    (w) => ctx.warn?.(w)
  );
  const padding = length("padding");
  const boxPad = padding ?? BOX_PAD;
  const metrics = {
    pad: units.grid ? units.builder.nodePad : { x: build.px(boxPad, "x"), y: build.px(boxPad, "y") },
    ...units.grid ? { border: 1, nameStyle: 0, asciiQuotes: ctx.config.ascii?.charset === "ascii" } : {},
    rowGap: build.px(ROW_GAP, "y"),
    hideEmpty: conf.hideEmptyMembersBox === true
  };
  const groups = groupViews(nsGroups, build);
  const boxes = model.classes.map((node) => boxView(node, font, metrics, build));
  const edges = [];
  const notes = noteViews(padding ?? NOTE_PAD, build, edges);
  const interfaces = model.interfaces.map((iface) => interfaceView(iface, build));
  edges.push(...relationEdges(build));
  const curve = curveResolver(ctx.config.curve, CLASS_CURVE, (w) => ctx.warn?.(w))(conf.curve);
  const graph = withPlacementKeys(
    withConfigPins(
      layoutGraph(model, ctx, units, curve, length, { boxes, notes, interfaces, groups, edges }),
      ctx.config,
      (w) => ctx.warn?.(w),
      (id) => [`c:${id}`]
    ),
    ctx.config,
    // `c:`, `s:`, `t:` and `i:` (class, namespace, note, interface) before the id as written.
    (id) => id.slice(2)
  );
  return { graph, boxes, notes, interfaces, groups, edges, views: build.views, curve };
}
function groupViews(nsGroups, build) {
  const depthOf = /* @__PURE__ */ new Map();
  const groups = [];
  for (const g of nsGroups) {
    const depth = g.parent === void 0 ? 0 : (depthOf.get(g.parent) ?? 0) + 1;
    depthOf.set(g.id, depth);
    const view = {
      layoutId: `s:${g.id}`,
      id: g.id,
      ...g.ast !== void 0 ? { ast: g.ast } : {},
      label: g.markdown ? build.label(g.label.slice(1, -1), Infinity, true, "group") : build.label(g.label, Infinity, false, "group"),
      ...withParent(g.parent === void 0 ? void 0 : `s:${g.parent}`),
      depth
    };
    groups.push(view);
    build.views.set(view.layoutId, view);
  }
  return groups.sort((g, h) => g.depth - h.depth);
}
function boxView(node, font, metrics, build) {
  const view = {
    kind: "class",
    layoutId: `c:${node.id}`,
    id: node.id,
    ast: node.ast,
    node,
    ...measureBox(node, font, build.ctx.measurer, metrics, build.read, build.ctx.inline),
    ...withParent(build.groupOf(node.parent))
  };
  build.views.set(view.layoutId, view);
  build.classIds.set(node.id, view.layoutId);
  return view;
}
function noteViews(pad, build, edges) {
  return build.model.notes.map((note) => {
    const text = note.markdown ? build.label(note.text.slice(1, -1), Infinity, true) : build.label(note.text);
    const view = {
      kind: "note",
      layoutId: `t:${note.id}`,
      id: note.id,
      ast: note.ast,
      note,
      width: text.width + 2 * (build.units.grid ? 1 + build.units.builder.nodePad.x : build.px(pad, "x")),
      height: text.height + 2 * (build.units.grid ? 1 + build.units.builder.nodePad.y : build.px(pad, "y")),
      label: text,
      ...withParent(build.groupOf(note.parent))
    };
    build.views.set(view.layoutId, view);
    const target = note.class === void 0 ? void 0 : build.classIds.get(note.class);
    if (target !== void 0) {
      edges.push({
        layoutId: `note>:${note.id}`,
        kind: "note",
        ast: note.ast,
        note,
        source: view.layoutId,
        target,
        line: "dashed",
        startMarker: "none",
        endMarker: "none"
      });
    }
    return view;
  });
}
function interfaceView(iface, build) {
  const patch = build.units.builder.labelPatch;
  const text = build.label(iface.label);
  const owner = build.classIds.get(iface.classId);
  const view = {
    kind: "interface",
    layoutId: `i:${iface.id}`,
    id: iface.id,
    ast: iface.ast,
    iface,
    width: text.width + patch.x,
    height: text.height + (build.units.grid ? 2 : patch.y),
    label: text,
    ...withParent(
      owner === void 0 ? void 0 : build.views.get(owner).parent
    )
  };
  build.views.set(view.layoutId, view);
  build.interfaceIds.set(iface.id, view.layoutId);
  return view;
}
function relationEdges(build) {
  const edgeWrap = build.units.builder.edgeWrap;
  const endOf = (end) => (end.type === "lollipop" ? build.interfaceIds.get(end.id) : void 0) ?? build.classIds.get(end.id);
  const multiplicity = (text) => text === void 0 || text === "" || text === "none" ? void 0 : build.terminal(text);
  const edges = [];
  for (const rel of build.model.relations) {
    const source = endOf(rel.start);
    const target = endOf(rel.end);
    if (source === void 0 || target === void 0) continue;
    const middle = rel.label ? build.label(rel.label, edgeWrap, false, "edge") : void 0;
    const startLabel = multiplicity(rel.start.multiplicity);
    const endLabel = multiplicity(rel.end.multiplicity);
    edges.push({
      layoutId: rel.ast,
      kind: rel.start.type === "lollipop" || rel.end.type === "lollipop" ? "lollipop" : "relation",
      ast: rel.ast,
      relation: rel,
      source,
      target,
      line: rel.line === "dotted" ? "dashed" : "solid",
      startMarker: rel.start.type,
      endMarker: rel.end.type,
      ...middle && middle.width > 0 ? { label: middle } : {},
      ...startLabel ? { startLabel } : {},
      ...endLabel ? { endLabel } : {}
    });
  }
  return edges;
}
var MARKER_ROOM = {
  none: 0,
  aggregation: 20,
  composition: 20,
  extension: 19,
  dependency: 13,
  lollipop: 14
};
function layoutGraph(model, ctx, units, curve, configLength, parts) {
  const b = units.builder;
  const direction = model.direction;
  const fromConfig = (key, fallback, axis, min) => {
    const v = configLength(key);
    return v === void 0 ? fallback : fromPx(units, v, axis, min);
  };
  const spacing = graphSpacing(
    units,
    direction,
    configLength,
    units.grid && parts.edges.some((edge) => edge.startLabel && edge.endLabel) ? 6 : 0
  );
  const headRoom = b.headRoom;
  const groupPx = configLength("padding") ?? GROUP_PAD;
  const groupPad = { x: fromPx(units, groupPx, "x"), y: fromPx(units, groupPx, "y") };
  const size = (l) => ({ width: l.width, height: l.height });
  const titleAt = groupTitlePositions(
    ctx.config,
    { type: "class", bottom: true },
    (w) => ctx.warn?.(w)
  );
  const marker2 = (type) => {
    const length = MARKER_ROOM[type];
    if (!length) return void 0;
    return units.grid ? { length: 1, width: 1 } : { length, width: MARKER_ACROSS };
  };
  const node = (v, shape) => ({
    id: v.layoutId,
    width: v.width,
    height: v.height,
    shape,
    ...v.parent !== void 0 ? { parent: v.parent } : {}
  });
  const graph = {
    direction,
    nodes: [
      ...parts.boxes.map((v) => node(v, "classBox")),
      ...parts.notes.map((v) => node(v, "note")),
      ...parts.interfaces.map((v) => node(v, "interface"))
    ],
    groups: parts.groups.map((g) => {
      const titled = g.label.height > 0;
      return {
        id: g.layoutId,
        padding: { top: groupPad.y, right: groupPad.x, bottom: groupPad.y, left: groupPad.x },
        ...titled ? { title: { width: g.label.width, height: g.label.height } } : {},
        // A position, or for `auto` the ladder mark that `ctx.layout` reads.
        ...titled ? titleAt() : {},
        ...g.parent !== void 0 ? { parent: g.parent } : {}
      };
    }),
    edges: parts.edges.map(
      (e) => ({
        id: e.layoutId,
        source: e.source,
        target: e.target,
        minLen: 1,
        ...e.label ? {
          label: {
            width: e.label.width + b.labelPatch.x,
            height: e.label.height + b.labelPatch.y
          }
        } : {},
        // Multiplicities need no room of their own: the engine puts them past their own end's
        // marker and clear of every edge's markers, which it is told about (#201, D607).
        ...e.startLabel ? { startLabel: size(e.startLabel) } : {},
        ...e.endLabel ? { endLabel: size(e.endLabel) } : {},
        ...marker2(e.startMarker) ? { startMarker: marker2(e.startMarker) } : {},
        ...marker2(e.endMarker) ? { endMarker: marker2(e.endMarker) } : {},
        // The engine takes a marker at the target alone as given; others say where theirs are
        // (D682): a label sits midway along the line the markers leave.
        ...e.startMarker !== "none" || e.endMarker === "none" ? { heads: { source: e.startMarker !== "none", target: e.endMarker !== "none" } } : {}
      })
    ),
    ...spacing,
    diagramPadding: units.grid === void 0 ? fromConfig("diagramPadding", b.diagramPadding, "x", 0) : b.diagramPadding,
    // `flowchart.curve`, as v12 drew class edges with it; `rounded` (right angles) by default.
    // On the grid routes are always square (D78).
    routing: units.grid === void 0 ? curveRouting(curve) : "stepped",
    headRoom,
    metrics: units.engine
  };
  if (units.grid !== void 0) graph.grid = units.grid;
  return graph;
}

// diagram-class/src/layout/index.ts
function layoutClass(model, ctx) {
  const prepared = prepare(model, ctx);
  const laid = (ctx.layout ?? layered)(prepared.graph);
  return { ...laid, class: prepared };
}

// diagram-class/src/styles.ts
function styleCache(model, ctx) {
  const defs = /* @__PURE__ */ new Map();
  for (const sc of model.styleClasses)
    defs.set(sc.id, joinStyle(sc.styles.flatMap((s) => s.split(","))));
  const seen = /* @__PURE__ */ new Map();
  return (node) => {
    const own = joinStyle(node.styles);
    const inline = new Set(own.map((d) => d.trim()));
    const decls = [];
    const taken = /* @__PURE__ */ new Set();
    for (const c of node.classes) {
      for (const d of defs.get(c) ?? []) {
        const k = d.trim();
        if (inline.has(k) || taken.has(k)) continue;
        taken.add(k);
        decls.push(d);
      }
    }
    decls.push(...own);
    const key = decls.join(";");
    let style = seen.get(key);
    if (!style) seen.set(key, style = checkStyle(decls, (w) => ctx.warn(w), true));
    return style;
  };
}

export {
  memberLabel,
  splitClassName,
  ClassBuilder,
  markers,
  markerTrim,
  marker,
  classTitle,
  configDefaults,
  prepare,
  layoutClass,
  styleCache
};
