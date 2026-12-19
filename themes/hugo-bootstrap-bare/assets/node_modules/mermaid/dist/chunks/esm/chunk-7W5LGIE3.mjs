import {
  checkColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-gitgraph/src/render/variables.ts
var GIT_PAINT = {
  /**
   * A flag, v12 `NEO_COLOR_GEN_THEMES`: the first branch, the commit and tag labels, and the
   * insides of merge, reverse and highlight bullets take the node colours (`nodeBorder`,
   * `mainBkg`), the branch label boxes `mainBkg` with an outline, tags the theme's shadow, branch
   * lines a `4 2` dash and reverse crosses `strokeWidth`. Off: the git label variables and
   * `primaryColor`, a `2` dash and 3 px crosses.
   */
  nodeColors: "gitNodeColors",
  /**
   * A flag: whether the `git`, `gitInv` and `gitBranchLabel` palettes colour the branches. Off,
   * every branch is drawn in `nodeBorder` (v12 redux); a non-empty `borderColorArray` colours
   * them either way (theming.md).
   */
  paletteColors: "gitPaletteColors",
  /** A length: a highlight bullet's inner square, its side. */
  highlightInner: "gitHighlightInnerSize",
  /** A length: a merge bullet's inner circle, its radius. */
  mergeRadius: "gitMergeRadius",
  /** A length: half the side of a reverse bullet's cross. */
  reverseCross: "gitReverseCrossSize",
  /** A length: the radius of a cherry-pick bullet's two dots. */
  cherryPickDot: "gitCherryPickDotRadius",
  /**
   * A colour, v12's own variable for the branch lines; where a theme sets none, the lines take
   * `lineColor` (v12 `commitLineColor ?? lineColor`).
   */
  commitLineColor: "commitLineColor",
  /**
   * A colour: the cherry-pick mark (its dots and stems); white where a theme sets none (v12
   * `isDark ? '#000000' : '#fff'`). A colour variable, so `theme: 'auto'` switches it.
   */
  cherryPickInk: "gitCherryPickInk",
  /**
   * A colour (D909): what the first branch (bullets, arrows, label outline), the tag outline and
   * the cherry-pick body take under the node colours; `nodeBorder` where a theme sets none.
   */
  ink: "gitInk",
  /**
   * A colour (D909): the branch names and, under the node colours, the commit labels;
   * `nodeBorder` where a theme sets none.
   */
  textInk: "gitTextInk",
  /**
   * The stem of seven colours, `gitBranchLabelBkg1`…`gitBranchLabelBkg7` (D909): the label box
   * fill of a branch that takes slot 1–7 of the border palette under the node colours. Where a
   * theme sets none, the box takes the slot's colour, or `mainBkg` in a dark theme.
   */
  branchLabelBkg: "gitBranchLabelBkg"
};

// diagram-gitgraph/src/render/paint.ts
var GIT_SLOTS = 8;
var CLASSIC_CROSS_WIDTH = 3;
var CLASSIC_LABEL_OPACITY = 0.5;
var CLASSIC_DASH = "2";
var NODE_DASH = "4 2";
var UNSET = "currentColor";
var CHERRY_INK = checkColor("#ffffff");
var flagOf = (theme, name) => theme.value(name) === "true";
var weightOf = (value) => value === "normal" || value === "400" ? void 0 : value;
function paints(ctx, titled, colours = ctx.theme) {
  const { theme } = ctx;
  const colorOr = (name, fallback) => theme.value(name) === UNSET ? fallback : colours.color(name);
  const nodeColors = flagOf(theme, GIT_PAINT.nodeColors);
  const paletteColors = flagOf(theme, GIT_PAINT.paletteColors);
  const border = colours.palette("borderColorArray");
  const bordered = border.length > 0;
  const nodeBorder = colours.color("nodeBorder");
  const mainInk = colorOr(GIT_PAINT.ink, nodeBorder);
  const textInk = colorOr(GIT_PAINT.textInk, nodeBorder);
  const mainBkg = colours.color("mainBkg");
  const strokeWidth = theme.length("strokeWidth");
  const palettes = /* @__PURE__ */ new Map();
  const listOf = (name) => {
    let list = palettes.get(name);
    if (!list) palettes.set(name, list = colours.palette(name));
    return list;
  };
  const at = (name, slot) => {
    const list = listOf(name);
    return list.length === 0 ? mainInk : list[slot % list.length];
  };
  const plain = (slot) => bordered ? slot === 0 : !paletteColors || nodeColors && slot === 0;
  const boxOutline = nodeColors ? theme.outline(theme.value(GIT_PAINT.ink) === UNSET ? "nodeBorder" : GIT_PAINT.ink) : void 0;
  const boxFill = (slot, fallback) => colorOr(`${GIT_PAINT.branchLabelBkg}${slot}`, fallback);
  const laneOf = (slot) => {
    if (plain(slot)) {
      return {
        ink: mainInk,
        highlight: { fill: bordered ? mainBkg : mainInk, stroke: mainInk },
        box: { fill: mainBkg, stroke: boxOutline ?? mainInk, strokeWidth },
        name: textInk
      };
    }
    if (bordered) {
      const c = border[slot % border.length];
      return {
        ink: c,
        highlight: { fill: c, stroke: c },
        box: nodeColors ? { fill: boxFill(slot, theme.dark ? mainBkg : c), stroke: c, strokeWidth } : { fill: c, stroke: c, strokeWidth },
        name: textInk
      };
    }
    const ink = at("git", slot);
    const inv = at("gitInv", slot);
    return {
      ink,
      highlight: { fill: inv, stroke: inv },
      box: nodeColors ? { fill: mainBkg, stroke: boxOutline, strokeWidth } : { fill: ink },
      name: at("gitBranchLabel", slot)
    };
  };
  const lanes = /* @__PURE__ */ new Map();
  const shadow = theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow");
  const commitLabel = nodeColors ? { text: textInk, fill: "none" } : {
    text: colours.color("commitLabelColor"),
    fill: colours.color("commitLabelBackground"),
    opacity: CLASSIC_LABEL_OPACITY
  };
  const tag = nodeColors ? { fill: mainBkg, stroke: mainInk, filter: shadow } : { fill: colours.color("tagLabelBackground"), stroke: colours.color("tagLabelBorder") };
  return {
    slot(index) {
      if (!bordered) return index % GIT_SLOTS;
      return index === 0 ? 0 : (index - 1) % (GIT_SLOTS - 1) + 1;
    },
    lane(slot) {
      let p = lanes.get(slot);
      if (!p) lanes.set(slot, p = laneOf(slot));
      return p;
    },
    inset: nodeColors ? mainBkg : colours.color("primaryColor"),
    crossWidth: nodeColors ? strokeWidth : CLASSIC_CROSS_WIDTH,
    cherry: {
      fill: nodeColors ? mainInk : colours.color("textColor"),
      ink: colorOr(GIT_PAINT.cherryPickInk, CHERRY_INK)
    },
    line: {
      stroke: colorOr(GIT_PAINT.commitLineColor, colours.color("lineColor")),
      dash: nodeColors ? NODE_DASH : CLASSIC_DASH
    },
    commitLabel: { ...commitLabel, size: theme.length("commitLabelFontSize") },
    tag: {
      ...tag,
      text: colours.color("tagLabelColor"),
      hole: colours.color("textColor"),
      size: theme.length("tagLabelFontSize")
    },
    boxFilter: shadow,
    weight: weightOf(theme.value("fontWeight")),
    title: titled ? colours.color("textColor") : "none",
    highlightInner: theme.number(GIT_PAINT.highlightInner),
    mergeRadius: theme.number(GIT_PAINT.mergeRadius),
    reverseCross: theme.number(GIT_PAINT.reverseCross),
    cherryPickDot: theme.number(GIT_PAINT.cherryPickDot)
  };
}

export {
  paints
};
