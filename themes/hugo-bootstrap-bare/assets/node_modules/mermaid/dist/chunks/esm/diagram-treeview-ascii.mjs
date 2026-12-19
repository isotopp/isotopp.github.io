import {
  highlighted,
  parseTreeView,
  resolveIcon,
  treeViewOptions,
  writtenName
} from "./chunk-VV4XMJ7A.mjs";
import "./chunk-PSFLM6N7.mjs";
import "./chunk-T4GDGNTR.mjs";
import "./chunk-DVTCHOR2.mjs";
import "./chunk-XFU5HYIT.mjs";
import "./chunk-JDRM4BCB.mjs";
import {
  outlineRows
} from "./chunk-GJBNOAEC.mjs";
import "./chunk-KES5AG7G.mjs";
import {
  asciiDropped,
  losesEmphasis,
  markRuns,
  ownerFor
} from "./chunk-JGLTC4SI.mjs";
import {
  asciiOptions,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import {
  RE_ESCAPABLE,
  decodeEntities,
  formattingTagAt,
  labelSource,
  scanAnchorAt,
  tagEnd
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style
} from "./chunk-MY6BSTRB.mjs";

// core/src/text/label-tags.ts
function* labelTagRanges(source, markdown, inline) {
  const tokens = markdown ? new RegExp("<|\\\\" + RE_ESCAPABLE.source + "|`[^`\\r\\n]+`", "gu") : /</gu;
  const image = /<img(?=[\s/>])/iy;
  const link = inline?.link && {
    cfg: inline.link,
    open: false,
    used: false
  };
  const flush = () => void 0;
  const marks = {};
  for (let match = tokens.exec(source); match; match = tokens.exec(source)) {
    if (match[0] !== "<") continue;
    const start = match.index;
    const formatting = formattingTagAt(source, start);
    image.lastIndex = start;
    let end = formatting ? start + formatting[0].length : scanAnchorAt(source, start, marks, link, flush);
    if (!end && inline?.image && image.test(source))
      end = tagEnd(source, start, image.lastIndex, marks);
    if (end <= start) continue;
    tokens.lastIndex = end;
    yield { start, end };
  }
}

// diagram-treeview/src/parser/written.ts
function around(w, line) {
  if (line === "indented") return { text: `treeView-beta
  x
  ${w}
  y
`, nodes: 3, at: 1 };
  if (line === "box-top") return { text: `treeView-beta
${w}
\u2514\u2500\u2500 x
`, nodes: 2, at: 0 };
  return { text: `treeView-beta
\u251C\u2500\u2500 ${w}
`, nodes: 1, at: 0 };
}
function readsBack(w, name, directory, line, markdown = false) {
  const { text, nodes, at } = around(w, line);
  const r = parseTreeView(text);
  if (r.diagnostics.length > 0 || r.model.nodes.length !== nodes) return false;
  const n = r.model.nodes[at];
  return n !== void 0 && n.name === name && n.directory === directory && n.markdown === true === markdown && n.depth === 0 && n.children.length === (line === "box-top" ? 1 : 0) && n.icon === void 0 && n.cssClass === void 0 && n.description === void 0;
}
function plainlyBare(w) {
  return w !== "" && !/^\s|\s$|[^\S ]/u.test(w) && !/^(?:title|acc|treeView)/i.test(w) && !/:::|icon\(|["'#%&<─━│┃└┗├┣]/u.test(w);
}
function nameForm(name, directory, quote, line, markdown = false) {
  if (quote !== "" && name.includes(quote)) return void 0;
  const bare = writtenName(name, directory);
  if (quote === "" && !markdown && plainlyBare(bare)) return bare;
  const w = `${quote}${bare}${quote}`;
  return readsBack(w, name, directory, line, markdown) ? w : void 0;
}

// diagram-treeview/src/ascii/names.ts
var plain = (text) => text.replace(/[\p{Cc}\u2028\u2029]/gu, " ");
var FORMS = ["", '"', "'"];
function written(node, seen) {
  const name = decodeEntities(node.name);
  const bare = writtenName(name, node.directory);
  const shown = plain(bare);
  if (shown !== bare) return shown;
  const line = node.depth === 0 ? "box-top" : "box-branch";
  const markdown = node.markdown === true;
  const key = `${line}:${markdown ? '"' : ""}${bare}`;
  let w = seen.get(key);
  if (w === void 0) {
    w = bare;
    for (const q of FORMS) {
      const form = nameForm(name, node.directory, q, line, markdown);
      if (form !== void 0) {
        w = form;
        break;
      }
    }
    seen.set(key, w);
  }
  return w;
}

// diagram-treeview/src/ascii/draw.ts
var DESCRIPTION_GAP = 2;
function trimSpaces(line) {
  let end = line.length;
  while (end > 0 && line.charAt(end - 1) === " ") end--;
  return line.slice(0, end);
}
function nameStyles(content, label) {
  const styles = new Uint8Array(content.length);
  let cursor = 0;
  for (const line of label.runs.lines) {
    for (const run of line) {
      const offset = content.indexOf(run.text, cursor);
      if (offset < 0) continue;
      cursor = offset + run.text.length;
      styles.fill(run.style, offset, cursor);
    }
  }
  return styles;
}
function splitStyles(span, styles, offset) {
  const runs = [];
  let start = 0;
  while (start < span.length) {
    const style = styles[offset + start];
    let end = start + 1;
    while (end < span.length && styles[offset + end] === style) end++;
    runs.push({ text: span.slice(start, end), style });
    start = end;
  }
  return runs;
}
function nameTokens(raw, markdown, inline) {
  const spans = [];
  let cursor = 0;
  for (const { start, end } of labelTagRanges(raw, markdown, inline)) {
    if (start > cursor) spans.push({ text: raw.slice(cursor, start), markup: false });
    spans.push({ text: raw.slice(start, end), markup: true });
    cursor = end;
  }
  if (cursor < raw.length) spans.push({ text: raw.slice(cursor), markup: false });
  return spans;
}
function sourceSpans(raw, label, markdown, inline) {
  let cursor = 0;
  return nameTokens(raw, markdown, inline).map((span) => {
    const text = plain(decodeEntities(span.text));
    if (span.markup) {
      const optional = /^<\/?(?:a|img)\b/iu.test(span.text);
      if (!optional || !label.text.startsWith(text, cursor)) return { text, markup: true };
    }
    for (const ch of text) if (label.text.startsWith(ch, cursor)) cursor += ch.length;
    return { text, markup: false };
  });
}
function markName(mark, writtenName2, label, at) {
  const { node, ctx } = at;
  const base = node.directory ? Style.Bold : 0;
  mark(at.x, at.y, cellWidth(writtenName2), ownerFor("label", void 0, base));
  if (!label?.runs) return;
  const raw = node.markdown ? node.name.slice(1, -1) : node.name;
  const mode = labelSource(raw, { markdown: node.markdown === true }, ctx.config).markup;
  const spans = sourceSpans(raw, label, mode === "markdown", ctx.inline);
  const name = spans.map((span) => span.text).join("");
  const left = writtenName2.indexOf(name);
  if (left < 0) return;
  const styles = nameStyles(
    spans.filter((span) => !span.markup).map((span) => span.text).join(""),
    label
  );
  let offset = 0;
  const runs = spans.flatMap(({ text, markup }) => {
    if (markup) return [{ text, style: 0 }];
    const part = splitStyles(text, styles, offset);
    offset += text.length;
    return part;
  });
  markRuns(mark, at.x + cellWidth(writtenName2.slice(0, left)), at.y, runs, Infinity, { base });
}
function markConnectors(mark, x, y, prefix, above) {
  if (prefix) mark(x, y, prefix.length, { role: "connector" });
  if (above) mark(x, y - 1, above.length, { role: "connector" });
}
function drawTreeView(model, charset, padding = "compact", ctx, layout) {
  const mark = ctx?.styleCells;
  const seen = /* @__PURE__ */ new Map();
  const rows = Array.from(
    outlineRows(model.roots, (node) => node.children, charset),
    (row) => ({
      ...row,
      text: row.prefix + written(row.node, seen)
    })
  );
  const marker = charset === "unicode" ? "\u25B6" : ">";
  const gutter = rows.some((r) => highlighted(r.node)) ? (node) => highlighted(node) ? marker : " " : () => "";
  const widths = rows.map((r) => cellWidth(r.text));
  let column = 0;
  for (const w of widths) column = Math.max(column, w);
  column += DESCRIPTION_GAP;
  const roomy = padding === "roomy";
  const rowSpacing = roomy ? 2 : 1;
  return rows.map((r, i) => {
    const above = roomy && i > 0 ? `${trimSpaces(gutter() + r.above)}
` : "";
    const { description } = r.node;
    const tail = description === void 0 ? "" : " ".repeat(column - widths[i]) + plain(decodeEntities(description));
    if (mark) {
      const y = i * rowSpacing;
      const left = gutter(r.node).length;
      if (highlighted(r.node)) mark(0, y, left, { role: "series", series: 0 });
      markConnectors(mark, left, y, r.prefix, roomy ? r.above : "");
      markName(mark, r.text.slice(r.prefix.length), layout?.rows[i + 1]?.label, {
        x: left + r.prefix.length,
        y,
        node: r.node,
        ctx
      });
      if (tail)
        mark(
          left + column,
          y,
          cellWidth(plain(decodeEntities(description))),
          ownerFor("label", void 0, Style.Italic)
        );
    }
    return above + trimSpaces(gutter(r.node) + r.text + tail);
  }).join("\n");
}

// diagram-treeview/src/ascii/warnings.ts
var WHAT = {
  icon: "icons (names kept)",
  style: "classes other than highlight (:::name)",
  accessibility: "accTitle and accDescr"
};
function asciiWarnings(model, section, ast) {
  const options = treeViewOptions(section);
  const found = { icon: [], style: [], accessibility: [] };
  for (const node of model.nodes) {
    if (resolveIcon(node, options) !== void 0) found.icon.push(node.astId);
    if (node.cssClass !== void 0 && !highlighted(node)) found.style.push(node.astId);
  }
  for (const s of ast?.children ?? [])
    if (s.type === "AccTitle" || s.type === "AccDescr") found.accessibility.push(s.id);
  const acc = model.accTitle.trim() !== "" || model.accDescr.trim() !== "";
  return Object.keys(WHAT).flatMap((feature) => {
    const astIds = found[feature];
    if (astIds.length === 0 && !(feature === "accessibility" && acc)) return [];
    return [asciiDropped(feature, astIds, WHAT[feature])];
  });
}

// diagram-treeview/src/ascii.ts
function hasRows(layout) {
  return typeof layout === "object" && layout !== null && "rows" in layout && Array.isArray(layout.rows);
}
function ascii(model, incoming, ctx) {
  const { charset, padding } = asciiOptions(ctx.config);
  const layout = ctx.styleCells && hasRows(incoming) ? incoming : void 0;
  const text = drawTreeView(model, charset, padding, ctx, layout);
  for (const w of asciiWarnings(model, ctx.config.treeView, ctx.ast)) ctx.warn(w);
  if (ctx.styleCells && layout) {
    const ids = layout.rows.flatMap(
      (row) => row.node && losesEmphasis(row.label.runs, true) ? [row.node.astId] : []
    );
    if (ids.length) ctx.warn(asciiDropped("emphasis", ids, "label formatting"));
  }
  return text;
}
export {
  ascii
};
