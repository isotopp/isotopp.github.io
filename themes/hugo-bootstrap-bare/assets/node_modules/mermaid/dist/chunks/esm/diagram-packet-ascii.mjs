import {
  packetConfig,
  packetLabelSource
} from "./chunk-KDQSVCTE.mjs";
import "./chunk-IL6RMH45.mjs";
import "./chunk-KES5AG7G.mjs";
import {
  asciiDropped,
  boxOwnership,
  centredTitleLines,
  cut,
  flatRuns,
  losesEmphasis,
  markRuns,
  titleMarker
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  ascii,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawText,
  unicode
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel
} from "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-packet/src/ascii/draw.ts
var COLUMNS = 2;
var FONT = { family: "", size: 1, weight: 400 };
function plainLines(label) {
  return label.lines.map((line) => line.map((r) => r.text).join(""));
}
function bitNumbers(p, x, descending) {
  const bits = p.end - p.start + 1;
  const [leading, trailing] = descending ? [p.end, p.start] : [p.start, p.end];
  const first = x + 1;
  const last = x + COLUMNS * bits - 1;
  if (bits === 1) {
    const t2 = String(leading);
    return [{ x: Math.max(0, first - Math.floor((t2.length - 1) / 2)), text: t2 }];
  }
  const t = String(trailing);
  return [
    { x: first, text: String(leading) },
    { x: last - t.length + 1, text: t }
  ];
}
function markField(canvas, x, y, measured, shown, truncated) {
  const owners = canvas.ownership;
  if (!owners) return;
  const length = cellWidth(shown);
  owners.mark(x, y, length, { role: "label" });
  markRuns(
    owners.mark.bind(owners),
    x,
    y,
    flatRuns(measured.lines, false),
    length - Number(truncated)
  );
}
function drawPacket(model, options) {
  const { glyphs, showBits, descending } = options;
  const { bitsPerRow } = model;
  const mark = glyphs.name === "unicode" ? "\u2026" : "~";
  const labelOptions = options.inline ? { inline: options.inline } : {};
  const reading = {
    config: options.config,
    warn: options.warn,
    ...options.inline ? { inline: options.inline } : {}
  };
  const measure = (label) => {
    const source = packetLabelSource(label, reading);
    return layoutLabel(source.text, FONT, Infinity, cellMeasurer, { ...source, ...labelOptions });
  };
  const labels = model.fields.map(measure);
  const title = model.title ? measure(model.title) : void 0;
  const emphasis = {
    fields: labels.flatMap((l, i) => losesEmphasis(l, !!options.styleCells) ? [i] : []),
    title: title !== void 0 && losesEmphasis(title, !!options.styleCells)
  };
  const labelText = labels.map((l) => plainLines(l).join(" ").trim());
  const labelPad = options.padding === "roomy" ? 1 : 0;
  const boxHeight = 3 + 2 * labelPad;
  const rowStride = showBits ? boxHeight + 1 : boxHeight - 1;
  const firstBoxLine = showBits ? 1 : 0;
  const canvas = new Canvas(0, 0, options.styleCells);
  model.rows.forEach((pieces, r) => {
    const y = r * rowStride + firstBoxLine;
    const numbers = [];
    for (const p of pieces) {
      const bits = p.end - p.start + 1;
      const first = p.start % bitsPerRow;
      const column = descending ? bitsPerRow - first - bits : first;
      const x = column * COLUMNS;
      const width = COLUMNS * bits + 1;
      const rect = { x, y, width, height: boxHeight };
      boxOwnership(canvas, void 0, rect);
      drawBox(canvas, glyphs, rect);
      const inner = width - 2;
      const label = cut(labelText[p.field], inner, mark);
      if (label !== "") {
        const left = x + 1 + Math.floor((inner - cellWidth(label)) / 2);
        const atY = y + 1 + labelPad;
        drawText(canvas, left, atY, label);
        markField(canvas, left, atY, labels[p.field], label, label !== labelText[p.field]);
      }
      if (showBits) numbers.push(...bitNumbers(p, x, descending));
    }
    if (canvas.ownership) canvas.ownership.owner = { role: "axis" };
    numbers.sort((a, b) => a.x - b.x);
    let nextFree = 0;
    for (const n of numbers) {
      if (n.x < nextFree) continue;
      drawText(canvas, n.x, y - 1, n.text);
      nextFree = n.x + n.text.length + 1;
    }
  });
  canvas.ownership?.finish(0, 0, []);
  return { text: finish(canvas, title, options), emphasis };
}
function finish(canvas, title, options) {
  const body = canvas.toString();
  const lines = body === "" ? [] : body.split("\n");
  if (!title) return lines.join("\n");
  const width = Math.max(0, ...lines.map(cellWidth));
  const titleLines = centredTitleLines(
    plainLines(title).map((line) => line.trim()),
    width,
    options.maxWidth,
    titleMarker(options.styleCells, title, lines.length)
  );
  return [...lines, ...titleLines].join("\n");
}

// diagram-packet/src/ascii/warnings.ts
var WHAT = {
  emphasis: "bold and italic text",
  accessibility: "accTitle and accDescr"
};
function statementIds(ast, types, out) {
  if (!ast) return;
  if (types.includes(ast.type)) out.push(ast);
  for (const child of ast.children ?? []) statementIds(child, types, out);
}
function titleId(ast) {
  const titles = [];
  statementIds(ast, ["Title"], titles);
  const last = titles.at(-1);
  return last?.text ? last.id : void 0;
}
function asciiWarnings(model, emphasis, ast) {
  const found = {};
  if (emphasis.fields.length > 0 || emphasis.title) {
    const title = emphasis.title ? titleId(ast) : void 0;
    found.emphasis = [
      ...emphasis.fields.map((i) => model.fields[i].astId),
      ...title ? [title] : []
    ];
  }
  const acc = [];
  statementIds(ast, ["AccTitle", "AccDescr"], acc);
  if (acc.length > 0 || model.accTitle.trim() !== "" || model.accDescr.trim() !== "")
    found.accessibility = acc.map((n) => n.id);
  return Object.keys(WHAT).flatMap((feature) => {
    const astIds = found[feature];
    if (!astIds) return [];
    return [asciiDropped(feature, astIds, WHAT[feature])];
  });
}

// diagram-packet/src/ascii.ts
function ascii2(model, _layout, ctx) {
  const { showBits, bitOrder } = packetConfig(ctx.config.packet ?? {}).config;
  const { charset, padding, maxWidth } = asciiOptions(ctx.config);
  const drawn = drawPacket(model, {
    glyphs: charset === "ascii" ? ascii : unicode,
    showBits,
    padding,
    descending: bitOrder === "descending",
    ...maxWidth !== void 0 ? { maxWidth } : {},
    ...ctx.inline ? { inline: ctx.inline } : {},
    ...ctx.styleCells && { styleCells: ctx.styleCells },
    config: ctx.config,
    warn: ctx.warn
  });
  for (const w of asciiWarnings(model, drawn.emphasis, ctx.ast)) ctx.warn(w);
  return drawn.text;
}
export {
  ascii2 as ascii
};
