import {
  prepare,
  styleCache
} from "./chunk-THEXUIHI.mjs";
import {
  styleSources
} from "./chunk-CM3NAEZW.mjs";
import "./chunk-BERMKGDQ.mjs";
import "./chunk-CPPGG7DI.mjs";
import "./chunk-AFUJHNO5.mjs";
import "./chunk-UQF5VCPY.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-4DQTWDP5.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  clearGaps,
  drawEdgeLabels,
  drawFrames,
  listWriter,
  writeBoxLabel
} from "./chunk-XWDPGSGU.mjs";
import {
  asciiRoute,
  boxOwnership,
  cellRect,
  cellsOf,
  drawLineCells,
  drawRule,
  droppedFeatures,
  finish,
  glyphSetOf,
  labelOwnership,
  losesLabelStyle,
  prepareTextTitle,
  tee,
  textOf,
  trimmed
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  INTO,
  drawBox,
  drawText,
  repairRoutes,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-class/src/ascii/warnings.ts
function nodeDrops(node, dropped, styled) {
  if (node.link || node.tooltip || node.haveCallback) dropped.add("link", node.ast);
  for (const member of [...node.attributes, ...node.methods])
    if (member.classifier === "$" || !styled && member.classifier === "*")
      dropped.add("emphasis", member.ast);
}
function boxLabelDrops(box, styled, add) {
  if ([box.name, box.annotation].some((row) => losesLabelStyle(row?.label, styled))) add(box.ast);
  for (const compartment of box.compartments)
    for (const row of compartment.rows) if (losesLabelStyle(row.label, styled)) add(row.ast);
}
function labelDrops(view, styled, add) {
  for (const box of view.boxes) boxLabelDrops(box, styled, add);
  for (const n of [...view.notes, ...view.groups, ...view.interfaces])
    if (losesLabelStyle(n.label, styled)) add(n.ast);
  for (const edge of view.edges)
    if ([edge.label, edge.startLabel, edge.endLabel].some((label) => losesLabelStyle(label, styled)))
      add(edge.ast);
}
function warningsOf(model, view, ctx, styleOf) {
  const styled = Boolean(ctx.styleCells);
  const dropped = droppedFeatures(
    {
      style: "colours and styles",
      link: "links, callbacks and tooltips",
      accessibility: "accessibility metadata",
      emphasis: "support for some inline label styles"
    },
    {
      style: styled ? [] : ["Style", "ClassDef", "CssClass"],
      link: ["Click"],
      accessibility: ["AccTitle", "AccDescr"]
    }
  );
  const sources = styled ? styleSources(ctx.ast, "append") : void 0;
  for (const node of model.classes) {
    const checked = styleOf(node);
    if (sources) {
      for (const id of sources(node.ast, node.id, node.classes, checked)) dropped.add("style", id);
    } else if (node.styles.length || node.classes.some((c) => c !== "default")) {
      dropped.add("style", node.ast);
    }
    nodeDrops(node, dropped, styled);
  }
  labelDrops(view, styled, (id) => dropped.add("emphasis", id));
  return dropped.warnings(ctx.ast);
}

// diagram-class/src/ascii/edges.ts
function endGlyph(type, glyphs, into) {
  const unicode = glyphs.name === "unicode";
  switch (type) {
    case "aggregation":
      return unicode ? "\u25C7" : "O";
    case "composition":
      return unicode ? "\u25C6" : "*";
    case "extension":
      return unicode ? sideOf({ up: "\u25B3", down: "\u25BD", left: "\u25C1", right: "\u25B7" }, into) : "T";
    case "dependency":
      return sideOf(glyphs.head, into);
    case "lollipop":
      return unicode ? "\u25CB" : "o";
    case "none":
      return void 0;
  }
}
function markerKey(edges, glyphs) {
  const descriptions = /* @__PURE__ */ new Set();
  for (const edge of edges) {
    for (const marker of [edge.startMarker, edge.endMarker]) {
      const symbol = endGlyph(marker, glyphs, INTO.left);
      const stroke = edge.line === "solid" ? glyphs.solid.h : glyphs.dotted.h;
      if (marker === "none") continue;
      const name = {
        aggregation: "aggregation (whole)",
        composition: "composition (owner)",
        lollipop: "lollipop interface",
        extension: edge.line === "solid" ? "inheritance" : "realization",
        dependency: edge.line === "solid" ? "association" : "dependency"
      }[marker];
      descriptions.add(`${stroke}${symbol} ${name}`);
    }
  }
  return [...descriptions];
}
function trackCrossings(cells, edge, occupied, crossings) {
  for (const cell of cells) {
    const index = `${cell.x},${cell.y}`;
    const previous = occupied.get(index);
    if (previous && previous !== edge) {
      const crossing = crossings.get(index) ?? { ...cell, edges: /* @__PURE__ */ new Set([previous]) };
      crossing.edges.add(edge);
      crossings.set(index, crossing);
    } else occupied.set(index, edge);
  }
}
function drawEdges(canvas, glyphs, edges, layout, routes) {
  const occupied = /* @__PURE__ */ new Map();
  const crossings = /* @__PURE__ */ new Map();
  const ends = [];
  for (const edge of edges) {
    const placed = layout.edges.get(edge.layoutId);
    const cells = cellsOf(routes.get(edge.layoutId) ?? []);
    if (!placed || cells.length === 0) continue;
    trackCrossings(cells, edge, occupied, crossings);
    const source = INTO[placed.ports.source];
    const target = INTO[placed.ports.target];
    drawLineCells(canvas, glyphs, cells, source, target, {
      dotted: edge.line === "dashed" ? glyphs.dotted : void 0
    });
    ends.push(
      { cell: cells[0], into: source, marker: edge.startMarker },
      { cell: cells.at(-1), into: target, marker: edge.endMarker }
    );
  }
  const symbol = glyphs.name === "unicode" ? "\xD7" : "x";
  for (const { x, y } of crossings.values()) canvas.set(x, y, symbol);
  return { ends, crossings: [...crossings.values()] };
}
function endpoints(canvas, glyphs, ends) {
  for (const end of ends) {
    if (end.marker !== "lollipop") tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
    const mark = endGlyph(end.marker, glyphs, end.into);
    if (mark) canvas.set(end.cell.x, end.cell.y, mark);
  }
}
function endLabel(canvas, write, label, at) {
  if (!label || !at) return;
  const r = cellRect({ ...at, width: label.width, height: label.height });
  write(canvas, label, r.x, r.y, r.width);
}
function crossingKey(crossings, glyphs, left, top) {
  const symbol = glyphs.name === "unicode" ? "\xD7" : "x";
  return crossings.flatMap(
    ({ x, y, edges }) => [...edges].map((e) => {
      const label = e.relation?.label;
      const names = e.source.slice(2) + " to " + e.target.slice(2);
      return `${symbol} (${y - top + 1},${x - left + 1}) ${names}${label ? " (" + label + ")" : ""}`;
    })
  );
}

// diagram-class/src/ascii.ts
function drawClass(canvas, glyphs, box, r, style) {
  boxOwnership(canvas, style, r);
  drawBox(canvas, glyphs, r);
  const write = listWriter(glyphs);
  const row = (item) => {
    const y = r.y + Math.round(item.y);
    if (item.anchor === "middle") {
      write(canvas, item.label, r.x + 1, y, r.width - 2);
      labelOwnership(canvas, item.label, r.x + 1, y, r.width - 2, { style, base: item.style });
    } else {
      item.label.lines.forEach(
        (_, i) => drawText(canvas, r.x + item.x, y + i, textOf(item.label, i))
      );
      labelOwnership(canvas, item.label, r.x + item.x, y, r.width, { style, leftAligned: true });
    }
  };
  if (box.annotation) row(box.annotation);
  row(box.name);
  for (const part of box.compartments) {
    drawRule(canvas, glyphs, r, r.y + Math.round(part.top));
    for (const member of part.rows) row(member);
  }
}
function drawNodes(canvas, glyphs, view, layout, write, styleOf) {
  for (const node of [...view.boxes, ...view.notes, ...view.interfaces]) {
    const box = layout.nodes.get(node.layoutId);
    if (!box) continue;
    const r = cellRect(box);
    if (node.kind === "class") drawClass(canvas, glyphs, node, r, styleOf?.(node.node));
    else {
      if (node.kind === "note") {
        boxOwnership(canvas, void 0, r);
        drawBox(canvas, glyphs, r, { form: "rounded" });
      }
      writeBoxLabel(canvas, node.label, r, write);
    }
  }
}
function ascii(model, layout, ctx) {
  const view = layout.class ?? prepare(model, ctx);
  const glyphs = glyphSetOf(ctx.config);
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  const owners = canvas.ownership;
  const styleOf = styleCache(model, ctx);
  const plainWrite = listWriter(glyphs);
  const write = owners ? (target, label, x, y, width) => {
    plainWrite(target, label, x, y, width);
    labelOwnership(target, label, x, y, width);
  } : plainWrite;
  const frames = view.groups.map((g) => ({ id: g.layoutId, label: g.label }));
  const gaps = drawFrames(canvas, glyphs, frames, layout, write);
  const { routes, unresolved } = repairRoutes(view.graph, layout);
  if (owners) owners.owner = { role: "connector" };
  const { ends, crossings } = drawEdges(canvas, glyphs, view.edges, layout, routes);
  clearGaps(canvas, glyphs, gaps);
  const labels = view.edges.flatMap((e) => e.label ? [{ id: e.layoutId, label: e.label }] : []);
  drawEdgeLabels(canvas, labels, layout, write);
  drawNodes(canvas, glyphs, view, layout, write, owners ? styleOf : void 0);
  if (owners) owners.owner = { role: "connector" };
  endpoints(canvas, glyphs, ends);
  for (const e of view.edges) {
    const placed = layout.edges.get(e.layoutId);
    endLabel(canvas, write, e.startLabel, placed?.startLabel);
    endLabel(canvas, write, e.endLabel, placed?.endLabel);
  }
  const title = prepareTextTitle(ctx.title, ctx, warningsOf(model, view, ctx, styleOf));
  const warning = asciiRoute(unresolved, "relationships");
  if (warning) ctx.warn(warning);
  const drawing = finish(canvas, title, ctx.config.ascii?.maxWidth, ctx);
  const key = markerKey(view.edges, glyphs);
  if (crossings.length) {
    const body = trimmed(canvas);
    const heading = drawing.split("\n").length - body.text.split("\n").length;
    key.push(...crossingKey(crossings, glyphs, body.left, body.top - heading));
  }
  if (ctx.styleCells && key.length) {
    const start = drawing.split("\n").length + 1;
    key.forEach((entry, i) => {
      const symbol = entry.indexOf(" ");
      ctx.styleCells(0, start + i, symbol, { role: "connector" });
      ctx.styleCells(symbol + 1, start + i, Infinity, { role: "label" });
    });
  }
  return key.length ? [drawing, "", ...key].join("\n") : drawing;
}
export {
  ascii
};
