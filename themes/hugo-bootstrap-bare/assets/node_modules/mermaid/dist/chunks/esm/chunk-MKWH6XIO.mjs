// shared/src/svg/node-paint.ts
function nodePaint(theme, plainShapes) {
  return {
    font: theme.font(),
    fontSize: theme.length("fontSize"),
    fill: theme.color("mainBkg"),
    stroke: theme.outline("nodeBorder"),
    plainStroke: theme.gradient() && plainShapes() ? theme.color("nodeBorder") : void 0,
    text: theme.color("nodeTextColor"),
    strokeWidth: theme.length("strokeWidth"),
    line: theme.color("lineColor"),
    arrow: theme.color("arrowheadColor"),
    shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow")
  };
}
function plainLine(node, line, plain) {
  return node.plainStroke && line.stroke === node.stroke && plain ? { ...line, stroke: node.plainStroke } : line;
}

export {
  nodePaint,
  plainLine
};
