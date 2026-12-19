import {
  asciiOptions,
  cellMeasurer,
  cellWidth,
  graphemes,
  withAuthoredDiagramOptions
} from "./chunk-WFDFES4D.mjs";
import {
  NotLoadedError,
  builtIn,
  cellLayout,
  cellProfile,
  drawText,
  isPlain,
  layoutName,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// mermaid-base/src/ascii/cell-styles.ts
function validated(owner) {
  if (!owner.style) return owner;
  const { style, ...semantics } = owner;
  const foreground = style.foreground?.trim();
  const background = style.background?.trim();
  const { bold, italic } = style;
  const checked = {
    ...foreground && parseColor(foreground) && { foreground },
    ...background && parseColor(background) && { background },
    ...bold !== void 0 && { bold },
    ...italic !== void 0 && { italic }
  };
  return Object.keys(checked).length ? { ...semantics, style: checked } : semantics;
}
function rowOwners(width, spans) {
  const cells = new Array(width);
  const breaks = /* @__PURE__ */ new Map();
  for (const { start, end, owner } of spans) {
    if (start === end) {
      const owners = breaks.get(start);
      if (owners) owners.push(owner);
      else breaks.set(start, [owner]);
    } else cells.fill(owner, Math.max(0, start), Math.max(0, end));
  }
  return { cells, breaks };
}
var CellStyles = class {
  spans = /* @__PURE__ */ new Map();
  checked = /* @__PURE__ */ new WeakMap();
  validate(owner) {
    if (!owner.style) return owner;
    let result = this.checked.get(owner);
    if (!result) {
      result = validated(owner);
      this.checked.set(owner, result);
    }
    return result;
  }
  mark = (x, y, width, owner) => {
    const row = this.spans.get(y) ?? [];
    row.push({ start: x, end: x + width, owner: this.validate(owner) });
    this.spans.set(y, row);
  };
  rows(lines) {
    return lines.map((line, y) => {
      if (!line) return [];
      const spans = this.spans.get(y);
      return spans?.length ? styledLine(line, spans) : [{ text: line }];
    });
  }
};
function styledLine(line, spans) {
  const clusters = graphemes(line);
  const width = clusters.reduce((cells2, cluster) => cells2 + cluster.width, 0);
  const { cells, breaks } = rowOwners(width, spans);
  const runs = [];
  let x = 0;
  let last;
  let nextBreak = 0;
  let text = "";
  for (const cluster of clusters) {
    let owner = cells[x];
    if (cluster.width) nextBreak = 0;
    else {
      const authored = cluster.text === "\u200B" ? breaks.get(x)?.[nextBreak++] : void 0;
      owner = authored ?? (x > 0 ? last : owner);
    }
    if (text && owner !== last) {
      runs.push({ ...last, text });
      text = "";
    }
    last = owner;
    text += cluster.text;
    x += cluster.width;
  }
  runs.push({ ...last, text });
  return runs;
}

// mermaid-base/src/ascii.ts
function authoredDiagramOption({ plugin, prepared: { config }, sources, secure }) {
  const section = plugin.configSection ?? plugin.id;
  const resolved = config[section];
  const layers = secure.has(section) ? sources.slice(0, 1) : sources;
  return (key) => isPlain(resolved) && Object.hasOwn(resolved, key) && layers.some((layer) => {
    const own = layer?.[section];
    return isPlain(own) && Object.hasOwn(own, key) && own[key] === resolved[key];
  });
}
function unitsFor(registry, plugin, padding) {
  const layout = registry.cellLayouts.get(plugin);
  if (plugin[cellLayout] && !layout)
    throw new NotLoadedError([{ kind: "diagram", name: `${plugin.id}/ascii` }]);
  const profile = cellProfile(padding);
  return layout ? Object.defineProperty({ ...profile }, cellLayout, { value: layout }) : profile;
}
function warnLayout(plugin, ctx) {
  if (plugin.layoutKind !== "graph") return;
  const asked = layoutName(ctx.config, plugin);
  const engine = (plugin[cellLayout] && plugin.layoutEngine?.default) ?? "layered";
  if (engine === asked || engine === "layered" && builtIn(asked)) return;
  ctx.warn({
    code: "ASCII_DROPPED",
    feature: "layout",
    message: `Text output lays out with the built-in ${engine} engine; layout "${asked}" is not used.`
  });
}
function drawAscii(k, text, s, options, { analysis, full }, [makeContext, blocksFor]) {
  const { prepared, plugin } = analysis;
  const hook = k.registry.ascii(plugin.id);
  const parse = full ?? analysis.full();
  const { ascii: explicit, styled } = options ?? {};
  const styles = styled === true ? new CellStyles() : void 0;
  const { charset, padding, maxWidth } = asciiOptions(prepared.config, explicit);
  const units = unitsFor(k.registry, plugin, padding);
  const { title } = analysis;
  const ascii = Object.freeze({
    charset,
    padding,
    ...maxWidth === void 0 ? {} : { maxWidth }
  });
  const inner = blocksFor?.({
    format: "ascii",
    styled,
    now: options?.now,
    ascii: { charset, padding }
  });
  const { embed: embedText } = k.blocks.lookup(
    inner,
    () => ctx.idPrefix,
    (w) => ctx.warn(w)
  );
  const {
    ctx,
    warnings,
    hooks: textHooks
  } = makeContext(k, text, s, options, analysis, {
    units,
    measurer: cellMeasurer,
    width: maxWidth,
    text: {
      config: withAuthoredDiagramOptions(
        { ...prepared.config, ascii },
        authoredDiagramOption(analysis)
      ),
      ...title !== void 0 ? { title } : {},
      ast: parse.ast,
      ...styles && { styleCells: styles.mark },
      ...embedText ? { embedText } : {}
    }
  });
  const textCtx = ctx;
  warnLayout(plugin, textCtx);
  const run = textHooks.size === 0 ? void 0 : textHooks.start(textCtx, plugin.id);
  const out = drawText(plugin, hook, parse.model, textCtx, run && { run, ast: parse.ast });
  const lines = out === "" ? [] : out.split("\n");
  const columns = lines.reduce((m, l) => Math.max(m, cellWidth(l)), 0);
  if (maxWidth !== void 0 && columns > maxWidth)
    ctx.warn({
      code: "ASCII_TOO_WIDE",
      message: `The drawing is ${columns} columns wide; ascii.maxWidth is ${maxWidth}.`
    });
  return {
    format: "ascii",
    text: out,
    ...styles && { styledRows: styles.rows(lines) },
    columns,
    rows: lines.length,
    diagramType: prepared.diagramType,
    warnings
  };
}
function blockStandIn(type, id, styled) {
  const text = `[${type}]`;
  return {
    text,
    columns: cellWidth(text),
    rows: 1,
    ...styled && { styledRows: [[{ text, role: "label" }]] },
    warnings: [
      {
        code: "ASCII_DROPPED",
        feature: "embed",
        message: `Block "${id}" is a ${type}, which has no text output; it is drawn as a frame with its type.`
      }
    ]
  };
}
export {
  blockStandIn,
  drawAscii
};
