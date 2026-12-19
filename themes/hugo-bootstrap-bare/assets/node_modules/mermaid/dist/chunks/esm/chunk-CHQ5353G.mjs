// shared/src/ascii/forms.ts
var rounded = () => ({ form: "rounded" });
var sideMarks = (mark) => ({
  top: mark,
  right: mark,
  bottom: mark,
  left: mark
});
var FORMS = /* @__PURE__ */ new Map([
  ["rect", () => ({})],
  ["rounded", rounded],
  ["stadium", rounded],
  ["circle", rounded],
  ["ellipse", rounded],
  ["diam", (g) => ({ marks: sideMarks(g.name === "unicode" ? "\u25C7" : "*") })],
  ["hex", () => ({ marks: { left: "<", right: ">" } })],
  ["fr-rect", () => ({ form: "double-side" })],
  ["cyl", () => ({ form: "caps" })],
  ["collapsedGroup", () => ({ marker: "+" })]
]);
function boxForm(shape, glyphs) {
  return FORMS.get(shape)?.(glyphs);
}

export {
  boxForm
};
