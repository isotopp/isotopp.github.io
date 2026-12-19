import {
  formatSize,
  idsKey,
  laidOutSize,
  setIdOf,
  vennStyles
} from "./chunk-7KKKLCUN.mjs";
import {
  ChartEmphasis,
  ChartGrid
} from "./chunk-TCS3DXGD.mjs";
import {
  TextColours
} from "./chunk-76BDWCFG.mjs";
import "./chunk-JGLTC4SI.mjs";
import {
  asciiOptions,
  cellWidth,
  checkCellWork
} from "./chunk-WFDFES4D.mjs";
import {
  layoutLabel,
  readLabel
} from "./chunk-VWTZUDWZ.mjs";
import {
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-venn/src/ascii.ts
function color(style, key) {
  const c = style?.[key];
  return c && parseColor(c) ? c : void 0;
}
function measured(raw, markdown, font, ctx) {
  const source = readLabel(markdown ? raw.slice(1, -1) : raw, { markdown: Boolean(markdown) }, ctx);
  return layoutLabel(source.text, font, Infinity, ctx.measurer, {
    ...source,
    ...ctx.inline && { inline: ctx.inline }
  });
}
function tableRows(model, layout, styles, ctx, emphasis, colours) {
  const ink = (ast) => colours.theme("vennSetTextColor", ast);
  const rows = [];
  const regions = /* @__PURE__ */ new Map();
  for (const s of model.subsets) {
    const key = idsKey(s.sets);
    const style = styles?.get(key);
    const row = {
      members: s.sets,
      label: measured(s.label ?? s.sets.join(" + "), s.markdown, layout.fonts.label, ctx),
      ink: color(style, "color") ?? ink(s.ast),
      fill: color(style, "fill"),
      size: s.defaultSize ? formatSize(laidOutSize(s.size)) + " (default)" : String(laidOutSize(s.size)),
      notes: []
    };
    emphasis.check(s.ast, row.label);
    rows.push(row);
    if (!regions.has(key)) regions.set(key, row);
  }
  for (const n of model.textNodes) {
    const key = idsKey(n.sets);
    let r = regions.get(key);
    if (!r) {
      r = {
        members: n.sets,
        label: measured(n.sets.join(" + "), false, layout.fonts.label, ctx),
        ink: ink(n.ast),
        fill: void 0,
        size: "",
        notes: []
      };
      rows.push(r);
      regions.set(key, r);
    }
    const note = {
      label: measured(n.label ?? n.id, n.markdown, layout.fonts.text, ctx),
      ink: color(styles?.get(idsKey([n.id])), "color") ?? ink(n.ast)
    };
    emphasis.check(n.ast, note.label);
    r.notes.push(note);
  }
  return rows;
}
function writeRows(grid, rows, columns, offsets, top, mark) {
  const { sizeX, noteX } = offsets;
  let y = top;
  for (const r of rows) {
    let bottom = grid.label(0, y, r.label, void 0, r.ink);
    for (const id of r.members) {
      const col = columns.get(id);
      if (!col) continue;
      const style = {
        ...col.ink && !(col.fillInk && r.fill) && { foreground: col.ink },
        ...r.fill && { background: r.fill }
      };
      grid.write(col.x, y, mark, "series", col.index, style);
    }
    grid.write(sizeX, y, r.size, "label");
    let noteY = y;
    for (const note of r.notes) noteY = grid.label(noteX, noteY, note.label, void 0, note.ink);
    bottom = Math.max(bottom, noteY);
    y = Math.max(y + 1, bottom);
  }
}
function collectLostStyles(model, ctx, colours) {
  const regions = new Set(model.subsets.map((s) => idsKey(s.sets)));
  const notes = new Set(model.textNodes.map((n) => idsKey([n.id])));
  const lost = model.styles.filter((s) => {
    if (!ctx.styleCells) return true;
    const target = idsKey(s.targets);
    const region = regions.has(target);
    return Object.keys(s.properties).some((key) => {
      if (!color(s.properties, key)) return true;
      if (key === "color") return !region && !notes.has(target);
      if (key === "fill") return !region;
      return key !== "stroke" || !region || s.targets.length !== 1;
    });
  });
  for (const entry of lost) colours.lose(entry.ast);
}
function ascii(model, layout, ctx) {
  const grid = new ChartGrid(ctx.styleCells, ctx.limits.maxLayoutWork);
  const colours = new TextColours(ctx);
  const titles = ctx.ast?.children?.filter((node) => node.type === "Title");
  const titleY = layout.title ? grid.label(
    0,
    0,
    layout.title.text,
    void 0,
    colours.theme("vennTitleTextColor", titles?.at(-1)?.id)
  ) : 0;
  const styles = ctx.styleCells ? vennStyles(model) : void 0;
  const emphasis = new ChartEmphasis(ctx);
  emphasis.title(layout.title?.text);
  const rows = tableRows(model, layout, styles, ctx, emphasis, colours);
  emphasis.finish();
  collectLostStyles(model, ctx, colours);
  if (!rows.length) {
    colours.finish();
    return grid.toString();
  }
  const columns = /* @__PURE__ */ new Map();
  grid.write(0, titleY, "Region", "axis");
  let x = rows.reduce((w, r) => Math.max(w, r.label.width), 6) + 2;
  let headerEnd = titleY + 1;
  for (const entry of model.subsets) {
    const id = setIdOf(entry);
    if (id === void 0 || columns.has(id)) continue;
    const index = columns.size;
    const style = styles?.get(idsKey([id]));
    const stroke = color(style, "stroke");
    const fill = color(style, "fill");
    columns.set(id, {
      fillInk: !stroke && !!fill,
      x,
      index,
      ink: stroke ?? fill ?? colours.theme("venn" + String(1 + index % 8), entry.ast)
    });
    const label = measured(id, !entry.label && entry.markdown, layout.fonts.label, ctx);
    headerEnd = Math.max(headerEnd, grid.label(x, titleY, label, index, color(style, "color")));
    x += Math.max(1, label.width) + 2;
  }
  grid.write(x, titleY, "Size", "axis");
  const noteX = x + rows.reduce((w, r) => Math.max(w, cellWidth(r.size)), 4) + 2;
  if (rows.some((r) => r.notes.length)) grid.write(noteX, titleY, "Text", "axis");
  const matrixRows = rows.reduce(
    (height, r) => height + Math.max(
      1,
      r.label.lines.length,
      r.notes.reduce((n, note) => n + note.label.lines.length, 0)
    ),
    headerEnd
  );
  checkCellWork((x + 4) * matrixRows, ctx.limits.maxLayoutWork);
  writeRows(
    grid,
    rows,
    columns,
    { sizeX: x, noteX },
    headerEnd,
    asciiOptions(ctx.config).charset === "ascii" ? "x" : "\u25CF"
  );
  colours.finish();
  return grid.toString();
}
export {
  ascii
};
