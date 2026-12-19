import {
  addsEmphasis
} from "./chunk-ZC4EEVUX.mjs";
import {
  drawFrames
} from "./chunk-XWDPGSGU.mjs";
import {
  boxOwnership,
  cellRect,
  labelOwnership,
  losesEmphasis,
  partiallyStyled,
  styled,
  textOf
} from "./chunk-JGLTC4SI.mjs";
import {
  drawText
} from "./chunk-WFDFES4D.mjs";

// shared/src/ascii/styled-graph.ts
function graphStyleDrops(view, id, edge, styledOutput, add) {
  if (styledOutput ? partiallyStyled(view.style, edge) : styled(view.style)) add("style", id);
  if (losesEmphasis(view.label, true) || !styledOutput && addsEmphasis(view.label, view.style))
    add("emphasis", id);
}
var writeCentred = (canvas, label, x, y, width) => {
  label.lines.forEach(
    (_, i) => drawText(canvas, x + Math.floor((width - (label.widths[i] ?? 0)) / 2), y + i, textOf(label, i))
  );
};
function styledWriter(write, centerLines = false) {
  return (canvas, label, x, y, width, style) => {
    write(canvas, label, x, y, width);
    labelOwnership(canvas, label, x, y, width, { style, centerLines });
  };
}
function styledFrames(canvas, glyphs, groups, layout, write, gapsOf) {
  return groups.flatMap((group) => {
    const box = layout.groups.get(group.id);
    if (box) boxOwnership(canvas, group.style, cellRect(box));
    return drawFrames(canvas, glyphs, [group], layout, write, gapsOf);
  });
}
function styleStatementIds(targets, edge, ast) {
  const names = new Set(targets.map((v) => v.id));
  const classes = new Set(targets.flatMap((v) => v.classes));
  const ids = [];
  function visit(node) {
    const statement = node;
    const refs = statement.refs ?? (statement.name ? [statement.name] : []);
    if (node.type === "ClassDef" && (statement.classNames?.map((n) => n.text) ?? refs).some((n) => classes.has(n)) || ["Class", "Style"].includes(node.type) && (statement.targets?.map((n) => "text" in n ? n.text : n.name) ?? refs).some(
      (n) => names.has(n)
    ) || node.type === "LinkStyle" && edge)
      ids.push(node.id);
    node.children?.forEach(visit);
  }
  if (ast) visit(ast);
  return ids;
}

export {
  graphStyleDrops,
  writeCentred,
  styledWriter,
  styledFrames,
  styleStatementIds
};
