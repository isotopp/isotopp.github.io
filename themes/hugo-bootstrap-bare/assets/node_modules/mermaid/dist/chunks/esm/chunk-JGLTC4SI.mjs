import {
  DOWN,
  DX,
  DY,
  LEFT,
  RIGHT,
  UP,
  armOf,
  ascii,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawText,
  glyphFor,
  graphemes,
  junction,
  opposite,
  sideOf,
  unicode
} from "./chunk-WFDFES4D.mjs";
import {
  labelSource,
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// shared/src/ascii/run-widths.ts
function runCellWidths(runs, line = runs.map((r) => r.text).join("")) {
  const widths = runs.map(() => 0);
  let index = 0, offset = 0, next = runs[0]?.text.length ?? 0;
  for (const grapheme of graphemes(line)) {
    while (offset >= next && index + 1 < runs.length) next += runs[++index].text.length;
    widths[index] += grapheme.width;
    offset += grapheme.text.length;
  }
  return widths;
}

// shared/src/ascii/styles.ts
var color = (value) => typeof value === "string" && parseColor(value) ? value : void 0;
function ownerFor(role, checked, bits = 0) {
  const label = role === "label";
  const foreground = role === "fill" ? void 0 : color(label ? checked?.text.fill : checked?.shape.stroke);
  const background = role === "fill" || label ? color(checked?.shape.fill) : void 0;
  const weight = checked?.text["font-weight"];
  const bold = label && (Boolean(bits & Style.Bold) || weight === "bold" || String(weight) === "700");
  const italic = label && (Boolean(bits & Style.Italic) || checked?.text["font-style"] === "italic");
  return {
    role,
    ...foreground || background || bold || italic ? {
      style: {
        ...foreground && { foreground },
        ...background && { background },
        ...bold && { bold },
        ...italic && { italic }
      }
    } : {}
  };
}
function droppedStyleKeys(checked, edge) {
  const shape = Object.entries(checked.shape).filter(([key, value]) => {
    if (edge && key === "fill") return value !== "none";
    return key !== "stroke" && key !== "fill" || !color(value);
  });
  const text = Object.entries(checked.text).filter(([key, value]) => {
    if (key === "fill") return !color(value);
    return !(key === "font-weight" && ["bold", "normal", "400", "700"].includes(String(value)) || key === "font-style" && ["italic", "normal"].includes(String(value)));
  });
  return [...shape.map(([key]) => "shape." + key), ...text.map(([key]) => "text." + key)];
}
function partiallyStyled(checked, edge) {
  return droppedStyleKeys(checked, edge).length > 0;
}
function boxOwnership(canvas, checked, rect) {
  const owners = canvas.ownership;
  if (!owners) return;
  const fill = ownerFor("fill", checked);
  for (let y = rect.y + 1; y < rect.y + rect.height - 1; y++)
    owners.mark(rect.x + 1, y, rect.width - 2, fill);
  owners.owner = ownerFor("border", checked);
}
function labelOwnership(canvas, label, x, y, width, {
  style,
  base = 0,
  leftAligned,
  centerLines
} = {}) {
  if (!canvas.ownership) return;
  label.lines.forEach((runs, i) => {
    let col = label.left && !centerLines ? x + Math.floor((width - label.width) / 2) + (label.indents[i] ?? 0) : x + Math.floor((width - (label.widths[i] ?? 0)) / 2);
    if (leftAligned) col = x;
    const widths = runCellWidths(runs);
    for (const [j, run] of runs.entries()) {
      const cells = widths[j];
      canvas.ownership?.mark(col, y + i, cells, ownerFor("label", style, base | run.style));
      col += cells;
    }
  });
}
function markRuns(mark, x, y, runs, room = Infinity, {
  base = 0,
  style,
  title = false
} = {}) {
  let used = 0;
  let previous;
  const widths = runCellWidths(runs);
  for (const [i, run] of runs.entries()) {
    const width = Math.min(room - used, widths[i]);
    const bits = base | run.style;
    if (previous?.bits !== bits) previous = { bits, owner: ownerFor("label", style, bits) };
    if (width > 0) mark(x + used, y, width, previous.owner);
    used += width;
    if (title && run.text.endsWith("\u200B")) mark(x + used, y, 0, previous.owner);
    if (used >= room) break;
  }
}
var unsupportedEmphasis = Style.Sub | Style.Sup | Style.Strike | Style.Underline;
var terminalEmphasis = Style.Bold | Style.Italic;
function hasBits(label, bits) {
  return label?.lines.some((line) => line.some((run) => (run.style & bits) !== 0)) ?? false;
}
function losesEmphasis(label, styled2) {
  return hasBits(label, styled2 ? unsupportedEmphasis : terminalEmphasis);
}
function losesLabelStyle(label, styled2) {
  return hasBits(label, unsupportedEmphasis | (styled2 ? 0 : terminalEmphasis));
}
function flatRuns(lines, collapse) {
  const tokens = lines.flatMap((line, index) => {
    const parts = line.flatMap(
      (run) => (run.text.match(/\s+|\S+/gu) ?? []).map((text) => ({ text, style: run.style }))
    );
    if (index) parts.unshift({ text: " ", style: 0 });
    return parts;
  });
  const first = tokens.findIndex((run) => run.text.trim() !== "");
  if (first < 0) return [];
  let end = tokens.length;
  while (tokens[end - 1].text.trim() === "") end--;
  const trimmed2 = tokens.slice(first, end);
  if (!collapse) return trimmed2;
  const out = [];
  for (const run of trimmed2) {
    if (run.text.trim() !== "") out.push(run);
    else if (out.at(-1)?.text !== " ") out.push({ text: " ", style: run.style });
  }
  return out;
}
function titleMarker(mark, label, top, style) {
  if (!mark || !label) return void 0;
  const tokens = flatRuns(label.lines, false).flatMap(
    (run) => run.text.split(/(?<=\u200b)/u).map((text) => ({ ...run, text }))
  );
  let next = 0;
  function take(piece) {
    if (piece === " " && tokens[next]?.text.trim() === "")
      return [{ text: piece, style: tokens[next++].style }];
    if (piece.trim()) while (next < tokens.length && !tokens[next].text.trim()) next++;
    const out = [];
    let length = 0;
    while (length < piece.length && tokens[next] && piece.startsWith(tokens[next].text, length)) {
      const token = tokens[next++];
      out.push(token);
      length += token.text.length;
    }
    if (length < piece.length) out.push({ text: piece.slice(length), style: 0 });
    return out;
  }
  return (line, left, row) => {
    if (left) mark(0, top + row, left, { role: "label" });
    const pieces = line.match(/\s+|\S+/gu) ?? [];
    markRuns(mark, left, top + row, pieces.flatMap(take), Infinity, { title: true, style });
  };
}

// shared/src/ascii/diagram.ts
function joinsPorts(points, source, target) {
  const first = points[0];
  const last = points.at(-1);
  return first?.x === source.x && first.y === source.y && last?.x === target.x && last.y === target.y;
}
function cellRect(b) {
  const x = Math.round(b.x - b.width / 2 + 0.5);
  const y = Math.round(b.y - b.height / 2 + 0.5);
  return {
    x,
    y,
    width: Math.round(b.x + b.width / 2 - 0.5) - x + 1,
    height: Math.round(b.y + b.height / 2 - 0.5) - y + 1
  };
}
function dirOf(a, b) {
  if (b.x !== a.x) return b.x > a.x ? RIGHT : LEFT;
  return b.y > a.y ? DOWN : UP;
}
function cellsOf(points) {
  const out = [];
  points.forEach((p, i) => {
    if (i === 0) return void out.push(p);
    const prev = points[i - 1];
    const d = dirOf(prev, p);
    const n = Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y);
    for (let k = 1; k <= n; k++) out.push({ x: prev.x + DX[d] * k, y: prev.y + DY[d] * k });
  });
  return out;
}
function drawLineCells(canvas, glyphs, cells, intoSource, intoTarget, line = {}) {
  const owners = canvas.ownership;
  const automatic = owners && owners.owner === owners.defaultOwner;
  if (automatic) owners.owner = { role: "connector" };
  const { dotted, weight = 1 } = line;
  const last = cells.length - 1;
  cells.forEach((c, i) => {
    let arms = 0;
    const arm = (d) => void (arms |= armOf(d, weight));
    if (i > 0) arm(dirOf(c, cells[i - 1]));
    if (i < last) arm(dirOf(c, cells[i + 1]));
    if (i === 0) arm(intoSource);
    if (i === last) arm(intoTarget);
    let glyph = glyphFor(arms, glyphs);
    if (dotted && arms === (armOf(LEFT, weight) | armOf(RIGHT, weight))) glyph = dotted.h;
    if (dotted && arms === (armOf(UP, weight) | armOf(DOWN, weight))) glyph = dotted.v;
    if (glyph) canvas.draw(c.x, c.y, glyph);
  });
  if (automatic) owners.owner = owners.defaultOwner;
}
function drawRule(canvas, glyphs, r, y) {
  const right = r.x + r.width - 1;
  for (let x = r.x; x <= right; x++) {
    const arms = (x > r.x ? armOf(LEFT, 1) : 0) | (x < right ? armOf(RIGHT, 1) : 0);
    canvas.draw(x, y, glyphFor(arms, glyphs));
  }
}
function tee(canvas, tees, merge, end, weight = 1) {
  const x = end.cell.x + DX[end.into];
  const y = end.cell.y + DY[end.into];
  const out = opposite(end.into);
  const fallback = sideOf(tees, out);
  if (!merge) return void canvas.set(x, y, fallback);
  const stub = glyphFor(armOf(out, weight), unicode);
  const merged = junction(canvas.get(x, y), stub);
  canvas.set(x, y, merged === stub ? fallback : merged);
}
var textOf = (label, line = 0) => (label.lines[line] ?? []).map((r) => r.text).join("");
function writeLabel(canvas, label, x, y, width, bullet) {
  label.lines.forEach((_, i) => {
    let text = textOf(label, i);
    if (bullet !== void 0 && label.left) text = text.replace(/^(\s*)[•◦]/, `$1${bullet}`);
    const left = x + Math.floor((width - label.width) / 2) + (label.indents[i] ?? 0);
    const centred = x + Math.floor((width - (label.widths[i] ?? 0)) / 2);
    drawText(canvas, label.left ? left : centred, y + i, text);
  });
}
function cut(text, width, mark, emptyAtZero = false) {
  if (cellWidth(text) <= width) return text;
  if (emptyAtZero && width <= 0) return "";
  let out = "";
  let used = 0;
  for (const g of graphemes(text)) {
    if (used + g.width > width - 1) break;
    out += g.text;
    used += g.width;
  }
  return out + mark;
}
function wrapTitle(text, width) {
  if (cellWidth(text) <= width) return [text];
  const lines = [];
  let line = "";
  let used = 0;
  let space = "";
  for (const word of text.match(/\s+|[^\s\u200b]+\u200b?|\u200b/gu) ?? []) {
    if (!word.trim()) {
      if (line) space = " ";
      continue;
    }
    const cells = cellWidth(word);
    if (used > 0 && used + space.length + cells > width) {
      lines.push(line);
      line = "";
      used = 0;
      space = "";
    }
    line += space + word;
    used += space.length + cells;
    space = "";
  }
  if (line) lines.push(line);
  return lines;
}
function trimmed(drawn) {
  let lines = String(drawn).split("\n");
  let top = 0;
  while (lines.length > 0 && lines[0] === "") {
    lines.shift();
    top++;
  }
  while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  let margin = Infinity;
  for (const line of lines) if (line) margin = Math.min(margin, line.search(/[^ ]/));
  const left = margin > 0 && Number.isFinite(margin) ? margin : 0;
  if (left > 0) lines = lines.map((l) => l.slice(left));
  return { text: lines.join("\n"), top, left };
}
var TITLE_FONT = { family: "monospace", size: 1, weight: 400 };
function measureTextTitle(title, ctx) {
  const text = title?.trim();
  if (!text) return void 0;
  const source = ctx ? readLabel(text, void 0, ctx) : labelSource(text);
  return layoutLabel(source.text, TITLE_FONT, Infinity, cellMeasurer, source);
}
function prepareTextTitle(title, ctx, warnings = []) {
  for (const warning of warnings) ctx?.warn(warning);
  const measured = measureTextTitle(title, ctx);
  const lost = losesLabelStyle(measured, Boolean(ctx?.styleCells));
  if (lost && !warnings.some((w) => w.code === "ASCII_DROPPED" && w.feature === "emphasis"))
    ctx?.warn(asciiDropped("emphasis", [], "support for some inline label styles"));
  return measured;
}
function titleRow(line) {
  let text = "";
  let cells = 0;
  let end = 0;
  for (const cluster of graphemes(line)) {
    if (!cells && !cluster.width && cluster.text !== "\u200B") continue;
    text += cluster.text;
    cells += cluster.width;
    if (cluster.text !== " ") end = text.length;
  }
  return { text: text.slice(0, end), cells };
}
function centredTitleLines(rawLines, width, maxWidth, mark, budget) {
  const wrapped = rawLines.flatMap(
    (line) => maxWidth === void 0 ? [line] : wrapTitle(line, Math.max(width, maxWidth))
  );
  const rows = [];
  wrapped.forEach((line, i) => {
    const row = titleRow(line);
    const start = row.text && row.cells ? Math.max(0, Math.floor((width - row.cells) / 2)) : 0;
    budget?.reserve(Math.max(1, start + row.cells));
    mark?.(line, start, i);
    if (!row.text && !row.cells) return;
    while (rows.length < i) rows.push("");
    rows.push(" ".repeat(start) + row.text);
  });
  return rows.length ? rows : [""];
}
function textHeading(title, body, maxWidth, mark, budget) {
  if (!title) return [];
  const width = body.reduce((max, line) => Math.max(max, cellWidth(line)), 0);
  const lines = title.lines.map((line) => line.map((run) => run.text).join("")).filter(Boolean);
  return centredTitleLines(lines, width, maxWidth, mark, budget);
}
function finish(canvas, title, maxWidth, ctx, titleStyle) {
  const { text: body, top, left } = trimmed(canvas);
  const lines = body === "" ? [] : body.split("\n");
  const measured = typeof title === "string" ? prepareTextTitle(title, ctx) : title;
  const mark = titleMarker(ctx?.styleCells, measured, 0, titleStyle);
  const heading = textHeading(measured, lines, maxWidth, mark);
  lines.unshift(...heading);
  canvas.ownership?.finish(left, top, heading, Boolean(mark));
  return lines.join("\n");
}
function warnTextAccessibility(model, ctx) {
  if (!model.accTitle && !model.accDescr) return;
  const dropped = droppedFeatures(
    { accessibility: "accTitle and accDescr" },
    { accessibility: ["AccTitle", "AccDescr"] }
  );
  dropped.add("accessibility");
  for (const warning of dropped.warnings(ctx.ast)) ctx.warn(warning);
}
var styled = (s) => Object.keys(s.shape).length > 0 || Object.keys(s.text).length > 0;
function statements(ast, out) {
  if (!ast) return;
  const list = out.get(ast.type);
  if (list) list.push(ast.id);
  else out.set(ast.type, [ast.id]);
  for (const child of ast.children ?? [])
    statements(child, out);
}
function asciiDropped(feature, astIds, what, keys = "") {
  return {
    code: "ASCII_DROPPED",
    feature,
    astIds,
    message: `Text output has no ${what}${keys}; dropped.`
  };
}
var glyphSetOf = (config) => asciiOptions(config).charset === "ascii" ? ascii : unicode;
function asciiRoute(unresolved, noun, astIds = (edge) => edge) {
  if (unresolved.length === 0) return void 0;
  const edges = [...new Set(unresolved.map((c) => c.edge))];
  return {
    code: "ASCII_ROUTE",
    astIds: edges.flatMap(astIds),
    message: `No free lane for ${noun} ${edges.join(", ")}; their lines touch other lines or text.`
  };
}
function droppedFeatures(what, statementKinds) {
  const found = /* @__PURE__ */ new Map();
  const add = (feature, id) => {
    let ids = found.get(feature);
    if (!ids) found.set(feature, ids = /* @__PURE__ */ new Set());
    if (id) ids.add(id);
  };
  return {
    add,
    warnings(ast, keys) {
      const stmts = /* @__PURE__ */ new Map();
      statements(ast, stmts);
      const out = [];
      for (const feature of Object.keys(what)) {
        for (const kind of statementKinds[feature] ?? [])
          for (const id of stmts.get(kind) ?? []) add(feature, id);
        const ids = found.get(feature);
        if (ids) out.push(asciiDropped(feature, [...ids], what[feature], keys?.[feature]));
      }
      return out;
    }
  };
}

export {
  runCellWidths,
  ownerFor,
  droppedStyleKeys,
  partiallyStyled,
  boxOwnership,
  labelOwnership,
  markRuns,
  losesEmphasis,
  losesLabelStyle,
  flatRuns,
  titleMarker,
  joinsPorts,
  cellRect,
  dirOf,
  cellsOf,
  drawLineCells,
  drawRule,
  tee,
  textOf,
  writeLabel,
  cut,
  trimmed,
  measureTextTitle,
  prepareTextTitle,
  centredTitleLines,
  finish,
  warnTextAccessibility,
  styled,
  statements,
  asciiDropped,
  glyphSetOf,
  asciiRoute,
  droppedFeatures
};
