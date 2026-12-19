import {
  paints
} from "./chunk-7W5LGIE3.mjs";
import {
  TextColours,
  authorColour,
  textInk
} from "./chunk-76BDWCFG.mjs";
import {
  dirOf,
  finish,
  glyphSetOf,
  warnTextAccessibility
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  armOf,
  asciiOptions,
  cellWidth,
  checkCellWork,
  drawText,
  glyphFor,
  opposite
} from "./chunk-WFDFES4D.mjs";
import {
  decodeEntities
} from "./chunk-VWTZUDWZ.mjs";
import {
  checkColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-gitgraph/src/ascii/colours.ts
var unset = checkColor("none");
var literal = (paint) => paint === "none" ? void 0 : paint;
function ownerSelector(ctx, colours) {
  const color = (name) => checkColor(authorColour(ctx, name) ?? "") ?? unset;
  const resolved = paints(ctx, false, {
    color,
    palette: (name) => ctx.theme.palette(name).map((_, i) => color(name + i))
  });
  return (role, series, ast) => {
    const lane = resolved.lane(resolved.slot(series));
    let foreground = literal(lane.ink);
    let background;
    if (role === "axis") {
      foreground = literal(lane.name);
      background = literal(lane.box.fill);
    } else if (role === "label") {
      foreground = literal(resolved.commitLabel.text);
      background = literal(resolved.commitLabel.fill);
    } else if (role === "connector") {
      foreground = literal(resolved.line.stroke) ?? foreground;
    }
    return {
      role,
      series,
      ...textInk(colours.literal(foreground, ast), colours.literal(background, ast))
    };
  };
}
function own(canvas, owners, role, lane) {
  if (canvas.ownership && owners) canvas.ownership.owner = owners(role, lane);
}
function titleInk(ctx, colours) {
  let titleAst;
  for (const node of ctx.ast?.children ?? [])
    if (node.type === "Title") titleAst = "text" in node && node.text ? node.id : void 0;
  const ink = colours.theme("textColor", titleAst);
  const fill = ink && checkColor(ink);
  return fill ? { shape: {}, text: { fill } } : void 0;
}
function gitColours(ctx, model, layout) {
  const inks = {};
  const owners = (role, series) => inks[role]?.[series] ?? { role, series };
  if (!ctx.config.themeVariables) return { owners };
  const colours = new TextColours(ctx);
  const select = ownerSelector(ctx, colours);
  function record(role, lane, ast) {
    (inks[role] ??= [])[lane] = select(role, lane, ast);
  }
  for (const lane of layout.lanes) record("axis", lane.index, model.branches[lane.index]?.astId);
  const targets = new Set(layout.arrows.map((arrow) => arrow.to));
  for (const { lane, ast, id } of layout.commits) {
    record("series", lane, ast);
    record("label", lane, ast);
    if (targets.has(id)) record("connector", lane, ast);
  }
  const title = model.title && titleInk(ctx, colours);
  colours.finish();
  return title ? { owners, title } : { owners };
}

// diagram-gitgraph/src/ascii/rails.ts
var Rails = class {
  constructor(maxWork) {
    this.maxWork = maxWork;
  }
  rows = /* @__PURE__ */ new Map();
  work = 0;
  width = 0;
  height = 0;
  paths = [];
  path(points, path, lane) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      this.width = Math.max(this.width, a.x + 1, b.x + 1);
      this.height = Math.max(this.height, a.y + 1, b.y + 1);
      this.work += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    }
    checkCellWork(Math.max(this.work, this.width * this.height), this.maxWork);
    this.paths.push({ points, path, lane });
  }
  trace(points, path, lane) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
      const d = dirOf(a, b);
      for (let x = a.x, y = a.y; x !== b.x || y !== b.y; x += dx, y += dy) {
        this.arm(x, y, d, path, lane);
        this.arm(x + dx, y + dy, opposite(d), path, lane);
      }
    }
  }
  arm(x, y, direction, path, lane) {
    let row = this.rows.get(y);
    if (!row) this.rows.set(y, row = /* @__PURE__ */ new Map());
    let cell = row.get(x);
    if (!cell) row.set(x, cell = { arms: 0, paths: /* @__PURE__ */ new Set(), lane });
    cell.arms |= armOf(direction, 1);
    cell.paths.add(path);
  }
  draw(canvas, glyphs, owner) {
    for (const { points, path, lane } of this.paths) this.trace(points, path, lane);
    for (const [y, row] of this.rows)
      for (const [x, cell] of row) {
        own(canvas, owner, "connector", cell.lane);
        const cross = cell.arms === 85 && cell.paths.size > 1;
        const crossing = glyphs.name === "unicode" ? "\u256A" : "#";
        canvas.set(x, y, cross ? crossing : glyphFor(cell.arms, glyphs) ?? glyphs.solid.h);
      }
  }
};

// diagram-gitgraph/src/ascii.ts
function symbol(commit, unicode) {
  const marks = unicode ? ["\u25CF", "\u25CB", "\u25C6", "\u25CE", "\u2605"] : ["o", "O", "*", "M", "P"];
  const type = commit.customType ?? commit.type;
  return marks[["NORMAL", "REVERSE", "HIGHLIGHT", "MERGE", "CHERRY_PICK"].indexOf(type)];
}
function routes(layout, project, time, laneRows, maxWork) {
  const indices = new Map(layout.commits.map((c, i) => [c.id, i]));
  const rails = new Rails(maxWork);
  const trackEnds = [];
  const firstTrack = laneRows.at(-1);
  for (const arrow of layout.arrows) {
    const parent = indices.get(arrow.from);
    const child = indices.get(arrow.to);
    const from = time(parent);
    const to = time(child);
    const source = layout.commits[parent].lane;
    const lane = layout.commits[child].lane;
    if (source === lane && parent + 1 === child) {
      rails.path([project(from, laneRows[source]), project(to, laneRows[lane])], parent, lane);
      continue;
    }
    const start = Math.min(from, to);
    const free = trackEnds.findIndex((end) => end < start);
    const slot = free < 0 ? trackEnds.length : free;
    trackEnds[slot] = Math.max(from, to);
    const track = firstTrack + slot;
    rails.path(
      [
        project(from, laneRows[source]),
        project(from + 1, laneRows[source]),
        project(from + 1, track),
        project(to - 1, track),
        project(to - 1, laneRows[lane]),
        project(to, laneRows[lane])
      ],
      parent,
      lane
    );
  }
  return rails;
}
function relationLabel(commit) {
  if (commit.type === "MERGE") return "  merge " + commit.parents.map(decodeEntities).join(" + ");
  if (commit.type === "CHERRY_PICK")
    return "  pick " + decodeEntities(commit.parents.at(-1) ?? "") + " onto " + decodeEntities(commit.parents[0] ?? "");
  return "";
}
function legend(canvas, model, layout, owner) {
  let y = canvas.rows + 1;
  if (model.direction !== "LR")
    for (const [i, lane] of layout.lanes.entries()) {
      own(canvas, owner, "axis", i);
      const name = decodeEntities(lane.branch);
      drawText(canvas, 0, y, "Lane " + String(i + 1) + "  " + name);
      y += name.split("\n").length;
    }
  for (const [i, commit] of model.commits.entries()) {
    own(canvas, owner, "label", layout.commits[i].lane);
    const detail = relationLabel(commit);
    const label = String(i + 1) + "  " + decodeEntities(commit.id) + commit.tags.map((t) => " [" + decodeEntities(t) + "]").join("") + detail;
    drawText(canvas, 0, y, label);
    y += label.split("\n").length;
  }
}
function laneSpacing(layout, horizontal) {
  const laneRows = [0];
  const columnWidth = String(layout.lanes.length).length + 1;
  let nameWidth = 0;
  for (const lane of layout.lanes) {
    const lines = decodeEntities(lane.branch).split("\n");
    nameWidth = Math.max(nameWidth, ...lines.map(cellWidth));
    laneRows.push(laneRows.at(-1) + (horizontal ? Math.max(2, lines.length + 1) : columnWidth));
  }
  return { laneRows, nameWidth };
}
function ascii(model, layout, ctx) {
  warnTextAccessibility(model, ctx);
  const glyphs = glyphSetOf(ctx.config);
  const lr = model.direction === "LR";
  const compact = asciiOptions(ctx.config).maxWidth !== void 0;
  const { laneRows, nameWidth } = laneSpacing(layout, lr);
  const digits = String(model.commits.length).length;
  const time = (i) => 2 + i * Math.max(digits + 1, compact ? 3 : 4);
  const timeEnd = time(Math.max(0, model.commits.length - 1));
  const project = (t, l) => lr ? { x: nameWidth + 1 + t, y: 2 + l } : { x: digits + 2 + l, y: 2 + (model.direction === "BT" ? timeEnd + 2 - t : t) };
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  const { owners, title } = gitColours(ctx, model, layout);
  const owner = ctx.styleCells && owners;
  routes(layout, project, time, laneRows, ctx.limits.maxLayoutWork).draw(canvas, glyphs, owner);
  for (const [i, lane] of layout.lanes.entries()) {
    const origin = project(0, laneRows[i]);
    own(canvas, owner, "axis", i);
    if (lr) drawText(canvas, 0, origin.y, decodeEntities(lane.branch));
    else drawText(canvas, origin.x, 0, String(i + 1));
  }
  for (const [i, commit] of model.commits.entries()) {
    const lane = layout.commits[i].lane;
    const at = project(time(i), laneRows[lane]);
    if (canvas.ownership) canvas.ownership.owner = { role: "label" };
    drawText(canvas, lr ? at.x : 0, lr ? 0 : at.y, String(i + 1));
    own(canvas, owner, "series", lane);
    canvas.set(at.x, at.y, symbol(commit, glyphs.name === "unicode"));
  }
  legend(canvas, model, layout, owner);
  return finish(canvas, model.title, asciiOptions(ctx.config).maxWidth, ctx, title);
}
export {
  ascii
};
