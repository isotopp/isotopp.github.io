import {
  warnIconsNotRendered
} from "./chunk-62MV7DE2.mjs";
import {
  scaledUnknownIcon
} from "./chunk-7YSX4BFS.mjs";
import {
  BUILTIN_ICON_PACK,
  HEADER,
  HEADER_BETA,
  highlighted,
  isBuiltinIcon,
  parseTreeView,
  resolveIcon,
  treeViewConfigDefaults,
  treeViewOptions,
  treeViewUseMaxWidth
} from "./chunk-VV4XMJ7A.mjs";
import "./chunk-PSFLM6N7.mjs";
import "./chunk-T4GDGNTR.mjs";
import "./chunk-DVTCHOR2.mjs";
import "./chunk-XFU5HYIT.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  RectUnion
} from "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  decodeEntities,
  layoutLabel,
  openSvgRoot,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  diagramStart,
  growRect,
  pathBuilder,
  preprocess,
  resolveLimits,
  translate,
  writeFragment
} from "./chunk-MY6BSTRB.mjs";

// diagram-treeview/src/layout/metrics.ts
var TREEVIEW_METRICS = {
  icon: 14,
  iconGap: 4,
  descriptionGap: 16,
  highlightInset: 1,
  highlightRadius: 3,
  highlightOverhang: 8,
  highlightSlack: 2,
  highlightStroke: 1
};
var BOLD_WEIGHT = 700;
var NORMAL_WEIGHT = 400;

// diagram-treeview/src/layout/extent.ts
function textBox(t) {
  return { x: t.x, y: t.y - t.height / 2, width: t.width, height: t.height };
}
function lineBox(l, thickness) {
  const half = thickness / 2;
  const x = Math.min(l.x1, l.x2);
  const y = Math.min(l.y1, l.y2);
  return l.y1 === l.y2 ? { x, y: y - half, width: Math.abs(l.x2 - l.x1), height: thickness } : { x: x - half, y, width: thickness, height: Math.abs(l.y2 - l.y1) };
}
function rowExtents(r) {
  const out = [textBox(r.label)];
  if (r.icon) out.push(r.icon.box);
  if (r.description) out.push(textBox(r.description));
  if (r.highlight) out.push(growRect(r.highlight.box, TREEVIEW_METRICS.highlightStroke / 2));
  return out;
}

// diagram-treeview/src/layout/layout.ts
var ignoreWarning = () => void 0;
var RE_READ = /[<\\\n\r]/;
var RE_NOTHING_READ = /^(?!\s*[-+*]\s)[^<\\\n\r*_`]*$/;
var nothingRead = (name) => RE_NOTHING_READ.test(name) && !name.includes("](");
var ROOT = { name: "/", directory: true };
function layoutTreeView(model, ctx) {
  const frame = frameOf(ctx);
  const { rows, parents } = placeRows(model, frame);
  const lines = connect(rows, parents, frame.config);
  let width = 0;
  for (const r of rows) width = Math.max(width, r.box.x + r.box.width);
  width = addDescriptions(rows, frame, width);
  width = addHighlights(rows, width);
  const last = rows[rows.length - 1].box;
  const height = last.y + last.height;
  const { lineThickness } = frame.config;
  return {
    rows,
    lines,
    lineThickness,
    width,
    height,
    bounds: boundsOf(rows, lines, lineThickness, width, height)
  };
}
function frameOf(ctx) {
  const font = labelFont(ctx);
  const { ascent, descent } = ctx.measurer.metrics(font);
  const lineHeight = ascent + descent;
  const measure = (written, f, style) => {
    const text2 = decodeEntities(written);
    return {
      text: text2,
      font: f,
      style,
      x: 0,
      y: 0,
      width: text2 === "" ? 0 : ctx.measurer.width(text2, f, style),
      height: text2 === "" ? 0 : lineHeight
    };
  };
  const bold = { ...font, weight: BOLD_WEIGHT };
  const read = {
    config: ctx.config,
    warn: ctx.warn ?? ignoreWarning,
    ...ctx.inline ? { inline: ctx.inline } : {}
  };
  const label = (name, directory, markdown) => {
    const f = directory ? bold : font;
    const style = directory ? Style.Bold : 0;
    if (!markdown && nothingRead(name)) return measure(name, f, style);
    const source = readLabel(markdown ? name.slice(1, -1) : name, { markdown }, read);
    if (source.markup === "plain" && !RE_READ.test(name)) return measure(name, f, style);
    const laid = layoutLabel(source.text, f, Infinity, ctx.measurer, {
      ...source,
      style,
      inline: ctx.inline
    });
    const text2 = decodeEntities(name);
    const run = asWritten(laid, text2, style);
    if (run === void 0) return runsText(laid, f, style, lineHeight);
    return run.text === text2 && text2 !== "" ? { text: text2, font: f, style, x: 0, y: 0, width: run.width, height: lineHeight } : measure(name, f, style);
  };
  return {
    config: treeViewOptions(ctx.config.treeView, ctx.warn),
    measure,
    label,
    font,
    bold
  };
}
function asWritten(laid, text2, style) {
  if (laid.lines.length > 1) return void 0;
  const line = laid.lines[0] ?? [];
  if (line.length > 1) return void 0;
  const run = line[0] ?? { text: "", width: 0, style };
  if (run.style !== style || run.kind === "box" || run.link) return void 0;
  return run.text === text2.replace(/[ \t]+/g, " ").trim() ? run : void 0;
}
function runsText(laid, font, style, line) {
  const lines = laid.lines.length;
  const height = laid.baselines ? laid.height : line + (lines - 1) * laid.lineHeight;
  return {
    text: laid.lines.map((l) => l.map((r) => r.text).join("")).join("\n"),
    font,
    style,
    x: 0,
    y: 0,
    width: laid.width,
    height: lines === 0 ? 0 : height,
    runs: laid
  };
}
function placeRows(model, frame) {
  const { config } = frame;
  const { rowIndent, paddingX, paddingY } = config;
  const rows = [];
  const parents = [];
  const todo = [[void 0, -1]];
  let top = 0;
  while (todo.length > 0) {
    const [node, parent] = todo.pop();
    const { name, directory } = node ?? ROOT;
    const depth = parent < 0 ? 0 : rows[parent].depth + 1;
    const indent = depth * (rowIndent + paddingX);
    const icon = resolveIcon(node ?? ROOT, config);
    const slot = icon === void 0 ? 0 : TREEVIEW_METRICS.icon + TREEVIEW_METRICS.iconGap;
    const label = frame.label(name, directory, node?.markdown === true);
    const height = label.height + 2 * paddingY;
    const index = rows.length;
    rows.push({
      ...node ? { node } : {},
      depth,
      text: name,
      directory,
      box: { x: indent, y: top, width: label.width + 2 * paddingX + slot, height },
      label: { ...label, x: indent + paddingX + slot, y: top + height / 2 },
      ...icon === void 0 ? {} : {
        icon: {
          name: icon,
          box: { x: indent + paddingX, y: top + paddingY, width: TREEVIEW_METRICS.icon, height: TREEVIEW_METRICS.icon }
        }
      }
    });
    parents.push(parent);
    top += height;
    const children = node ? node.children : model.roots;
    for (let i = children.length - 1; i >= 0; i--) todo.push([children[i], index]);
  }
  return { rows, parents };
}
function connect(rows, parents, config) {
  const { rowIndent, paddingX, lineThickness } = config;
  const lastChild = /* @__PURE__ */ new Map();
  parents.forEach((p, i) => {
    if (p >= 0) lastChild.set(p, i);
  });
  const lines = [];
  const stem = (p) => {
    const last = lastChild.get(p);
    if (last === void 0) return;
    const parent = rows[p].box;
    const child = rows[last].box;
    const x = parent.x + paddingX;
    const y2 = child.y + child.height / 2 + lineThickness / 2;
    lines.push({ kind: "stem", row: p, x1: x, y1: parent.y + parent.height, x2: x, y2 });
  };
  const open = [];
  rows.forEach((r, i) => {
    while (open.length > 0 && open[open.length - 1] !== parents[i]) stem(open.pop());
    open.push(i);
    if (i === 0) return;
    const y = r.box.y + r.box.height / 2;
    lines.push({ kind: "branch", row: i, x1: r.box.x - rowIndent, y1: y, x2: r.box.x, y2: y });
  });
  while (open.length > 0) stem(open.pop());
  return lines;
}
function addDescriptions(rows, frame, width) {
  if (!rows.some((r) => r.node?.description !== void 0)) return width;
  let right = -Infinity;
  for (const r of rows) right = Math.max(right, r.label.x + r.label.width);
  const x = right + TREEVIEW_METRICS.descriptionGap;
  let out = width;
  rows.forEach((r, i) => {
    const text2 = r.node?.description;
    if (text2 === void 0) return;
    const d = frame.measure(text2, frame.font, Style.Italic);
    rows[i] = { ...r, description: { ...d, x, y: r.label.y } };
    out = Math.max(out, x + d.width + frame.config.paddingX);
  });
  return out;
}
function addHighlights(rows, width) {
  let out = width;
  rows.forEach((r, i) => {
    if (!highlighted(r.node)) return;
    const w = out - r.box.x + TREEVIEW_METRICS.highlightOverhang;
    const box = {
      x: r.box.x,
      y: r.box.y + TREEVIEW_METRICS.highlightInset,
      width: w,
      height: Math.max(0, r.box.height - 2 * TREEVIEW_METRICS.highlightInset)
    };
    rows[i] = { ...r, highlight: { box, radius: TREEVIEW_METRICS.highlightRadius } };
    out = Math.max(out, box.x + w + TREEVIEW_METRICS.highlightSlack);
  });
  return out;
}
function boundsOf(rows, lines, thickness, width, height) {
  const box = new RectUnion();
  box.add({ x: 0 - thickness / 2, y: 0, width, height });
  for (const r of rows) for (const e of rowExtents(r)) box.add(e);
  for (const l of lines) box.add(lineBox(l, thickness));
  return box.rect();
}
function labelFont(ctx) {
  return {
    family: ctx.theme.value("fontFamily"),
    size: ctx.theme.number("treeViewLabelFontSize"),
    weight: NORMAL_WEIGHT
  };
}

// diagram-treeview/src/parser/detect.ts
var WORD_OR_DASH = /[\w-]/;
function detectTreeView(src, pre = preprocess(src)) {
  const start = diagramStart(src, pre);
  if (src.startsWith(HEADER_BETA, start)) return true;
  return src.startsWith(HEADER, start) && !WORD_OR_DASH.test(src.charAt(start + HEADER.length));
}

// diagram-treeview/src/render/glyphs.ts
var VIEW = 24;
var FOLDER = [
  ["M", 10.59, 4.59],
  ["A", 2, 2, 0, 0, 0, 9.17, 4],
  ["L", 4, 4],
  ["A", 2, 2, 0, 0, 0, 2, 6],
  ["L", 2, 18],
  ["A", 2, 2, 0, 0, 0, 4, 20],
  ["L", 20, 20],
  ["A", 2, 2, 0, 0, 0, 22, 18],
  ["L", 22, 8],
  ["A", 2, 2, 0, 0, 0, 20, 6],
  ["L", 12.83, 6],
  ["Z"]
];
var FILE = [
  ["M", 6, 2],
  ["A", 2, 2, 0, 0, 0, 4, 4],
  ["L", 4, 20],
  ["A", 2, 2, 0, 0, 0, 6, 22],
  ["L", 18, 22],
  ["A", 2, 2, 0, 0, 0, 20, 20],
  ["L", 20, 8.83],
  ["A", 2, 2, 0, 0, 0, 19.41, 7.41],
  ["L", 14.59, 2.59],
  ["A", 2, 2, 0, 0, 0, 13.17, 2],
  ["L", 6, 2],
  ["Z"],
  ["M", 13.5, 3.9],
  ["L", 18.1, 8.5],
  ["L", 14.5, 8.5],
  ["A", 1, 1, 0, 0, 1, 13.5, 7.5],
  ["L", 13.5, 3.9],
  ["Z"]
];
function scaled(commands, size) {
  const s = size / VIEW;
  const p = pathBuilder();
  for (const c of commands) {
    if (c[0] === "Z") p.close();
    else if (c[0] === "A")
      p.arcTo(c[1] * s, c[2] * s, c[3], c[4] === 1, c[5] === 1, c[6] * s, c[7] * s);
    else if (c[0] === "M") p.moveTo(c[1] * s, c[2] * s);
    else p.lineTo(c[1] * s, c[2] * s);
  }
  return p.done();
}
function builtinGlyph(name, size) {
  if (!isBuiltinIcon(name)) return void 0;
  if (name === `${BUILTIN_ICON_PACK}:folder`)
    return { d: scaled(FOLDER, size), fill: "currentColor" };
  return {
    d: scaled(FILE, size),
    fill: "currentColor",
    "fill-rule": "evenodd",
    "clip-rule": "evenodd"
  };
}

// diagram-treeview/src/render/assets.ts
var ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
function drawIcon(w, ctx, icon, id, paint) {
  const { box, name } = icon;
  const builtin = builtinGlyph(name, box.width);
  const glyph = builtin ? void 0 : ctx.icon?.(name, box.width, { paint, pending: true });
  if (glyph === "pending") return true;
  w.open("g", {
    class: "treeView-node-icon",
    "data-id": id,
    transform: translate(box.x, box.y),
    color: paint
  });
  if (builtin) w.leaf("path", builtin);
  else if (glyph) writeFragment(w, glyph);
  else writeFragment(w, scaledUnknownIcon(box.width));
  w.close();
  return builtin !== void 0 || glyph !== void 0;
}
function iconsNotRendered(ctx, names) {
  warnIconsNotRendered(
    names,
    ICON_NOT_RENDERED,
    ctx,
    (list) => ctx.icon ? `Icons not rendered: ${list}. No icons extension draws them; treeView draws only its own file and folder icons, and a "?" square in their place.` : `Icons are not rendered without an icons extension: ${list}. TreeView draws only its own file and folder icons, and a "?" square in their place.`
  );
}

// diagram-treeview/src/render/paint.ts
var UNUSED = "currentColor";
function paints(theme2, layout) {
  const has = (f) => layout.rows.some(f);
  const highlight = has((r) => r.highlight);
  const v12 = {
    label: theme2.color("treeViewLabelColor"),
    line: layout.lines.length > 0 ? theme2.color("treeViewLineColor") : UNUSED,
    icon: has((r) => r.icon) ? theme2.color("treeViewIconColor") : UNUSED,
    description: has((r) => r.description) ? theme2.color("treeViewDescriptionColor") : UNUSED,
    highlightBg: highlight ? theme2.color("treeViewHighlightBg") : UNUSED,
    highlightStroke: highlight ? theme2.color("treeViewHighlightStroke") : UNUSED
  };
  const own = has((r) => r.directory) && theme2.value("treeViewDirLabelColor") !== theme2.value("treeViewLabelColor");
  return { ...v12, dirLabel: own ? theme2.color("treeViewDirLabelColor") : v12.label };
}

// diagram-treeview/src/render/render.ts
function renderTreeView(model, layout, ctx, w) {
  const paint = paints(ctx.theme, layout);
  openRoot(model, layout, ctx, w);
  w.open("g", { class: "tree-view" });
  const missed = [];
  const { lines } = layout;
  let next = 0;
  layout.rows.forEach((row, i) => {
    drawRow(row, paint, ctx, w, missed);
    while (next < lines.length && drawnBefore(lines[next], i + 1))
      drawLine(lines[next++], layout, paint, w);
  });
  w.close();
  w.close();
  if (missed.length > 0) iconsNotRendered(ctx, [...new Set(missed)]);
}
function drawnBefore(line, row) {
  return line.kind === "stem" || line.row < row;
}
function drawRow(row, paint, ctx, w, missed) {
  const id = row.node?.astId;
  w.open("g", { "data-id": id, "data-ast": id });
  if (row.highlight) {
    w.leaf("rect", {
      class: "treeView-highlight-bg",
      "data-id": id,
      ...row.highlight.box,
      rx: row.highlight.radius,
      fill: paint.highlightBg,
      stroke: paint.highlightStroke,
      "stroke-width": TREEVIEW_METRICS.highlightStroke
    });
  }
  if (row.icon && !drawIcon(w, ctx, row.icon, id, paint.icon)) missed.push(row.icon.name);
  const cls = row.node?.cssClass;
  text(w, row.label, {
    class: `treeView-node-label${row.directory ? " treeView-node-dir" : ""}${cls ? ` ${cls}` : ""}`,
    "data-id": id,
    fill: row.directory ? paint.dirLabel : paint.label
  });
  if (row.description) {
    text(w, row.description, {
      class: "treeView-node-description",
      "data-id": id,
      fill: paint.description
    });
  }
  w.close();
}
function text(w, t, attrs) {
  if (t.runs) {
    const box = { ...t.runs, height: t.height, left: true };
    w.label(box, t.x + t.width / 2, t.y, {
      ...attrs,
      "font-size": t.font.size,
      "font-weight": t.style & Style.Bold ? "bold" : void 0
    });
    return;
  }
  w.open("text", {
    ...attrs,
    x: t.x,
    y: t.y,
    "dominant-baseline": "middle",
    "font-size": t.font.size,
    "font-weight": t.style & Style.Bold ? "bold" : void 0,
    "font-style": t.style & Style.Italic ? "italic" : void 0,
    "xml:space": "preserve"
  });
  w.text(t.text);
  w.close();
}
function drawLine(l, layout, paint, w) {
  w.leaf("line", {
    class: "treeView-node-line",
    "data-id": layout.rows[l.row].node?.astId,
    x1: l.x1,
    y1: l.y1,
    x2: l.x2,
    y2: l.y2,
    stroke: paint.line,
    "stroke-width": layout.lineThickness
  });
}
function openRoot(model, layout, ctx, w) {
  const { theme: theme2, config } = ctx;
  const { x, y, width, height } = layout.bounds;
  const font = theme2.font();
  openSvgRoot(w, ctx, {
    name: "treeView",
    viewBox: [x, y, width, height],
    maxWidth: treeViewUseMaxWidth(config.treeView),
    title: model.accTitle,
    desc: model.accDescr,
    attrs: { "font-family": font }
  });
}

// diagram-treeview/src/theme/generated/variables.ts
function table(text2) {
  const rows = text2.split(" ");
  const out = {};
  for (let i = 0; i < rows.length; i += 4) {
    const alias = rows[i + 1];
    const kind = rows[i + 2];
    const nested = rows[i + 3];
    out[rows[i]] = nested === "-" ? { alias, kind } : { alias, kind, nested };
  }
  return out;
}
var THEME_VARIABLE_TABLE = /* @__PURE__ */ table("treeViewLabelFontSize tvf length labelFontSize treeViewLabelColor tvl color labelColor treeViewDirLabelColor tvr color dirLabelColor treeViewLineColor tvn color lineColor treeViewIconColor tvi color iconColor treeViewDescriptionColor tvd color descriptionColor treeViewHighlightBg tvh color highlightBg treeViewHighlightStroke tvk color highlightStroke");

// diagram-treeview/src/theme/table.ts
var LIGHT = {
  treeViewLabelColor: "black",
  // A directory's name: the label ink, unless a family gives directories their own (D909).
  treeViewDirLabelColor: "treeViewLabelColor",
  treeViewLineColor: "black",
  treeViewIconColor: "#546e7a",
  treeViewDescriptionColor: "#6a9955",
  treeViewHighlightStroke: "#ffc107"
};
var DARK = {
  rules: { treeViewLabelColor: "textColor", treeViewLineColor: "lineColor" },
  values: { treeViewIconColor: "#90a4ae" }
};
var ENTRIES_FOR_EVERY_FAMILY = {
  tokens: { treeViewLabelFontSize: 16 },
  values: { treeViewHighlightBg: "rgba(255, 193, 7, 0.15)" },
  dark: DARK
};
var INDIGO = {
  fallback: "redux",
  rules: {
    treeViewLabelColor: "textColor",
    treeViewLineColor: "nodeBorder",
    treeViewDirLabelColor: "ifSet(treeViewLabelColor, #2f3391)"
  },
  dark: { rules: { treeViewDirLabelColor: "ifSet(treeViewLabelColor, #b9bcff)" } }
};
var theme = {
  section: "treeView",
  vars: THEME_VARIABLE_TABLE,
  rules: { light: LIGHT },
  families: {
    classic: ENTRIES_FOR_EVERY_FAMILY,
    redux: ENTRIES_FOR_EVERY_FAMILY,
    indigo: INDIGO,
    neo: { fallback: "redux" }
  }
};

// diagram-treeview/src/plugin.ts
function glyphIcons(model, section) {
  const options = treeViewOptions(section);
  const names = /* @__PURE__ */ new Set();
  for (const node of model.nodes) {
    const name = resolveIcon(node, options);
    if (name !== void 0 && !isBuiltinIcon(name)) names.add(name);
  }
  return Object.freeze([...names]);
}
var treeView = {
  id: "treeView",
  formats: ["svg", "ascii"],
  layoutKind: "custom",
  configDefaults: treeViewConfigDefaults,
  detector: (text2) => detectTreeView(text2),
  parse: (text2, ctx) => {
    const { maxNodes, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
    const result = parseTreeView(text2, { preprocessed: ctx.preprocessed, maxNodes, maxDepth });
    const icons = glyphIcons(result.model, ctx.config.treeView);
    return { ...result, model: Object.freeze({ ...result.model, glyphIcons: icons }) };
  },
  icons: (model) => model.glyphIcons ?? glyphIcons(model, void 0),
  layout: (model, ctx) => layoutTreeView(model, ctx),
  render: (model, layout, ctx, w) => renderTreeView(model, layout, ctx, w),
  theme
};
export {
  treeView as default,
  treeView
};
