import {
  ARROW_HEADS,
  layoutSequence
} from "./chunk-ZLMP3552.mjs";
import {
  clear,
  column,
  drawRun,
  openHead,
  row,
  stub
} from "./chunk-EYHQYRZR.mjs";
import "./chunk-KES5AG7G.mjs";
import {
  asciiDropped,
  boxOwnership,
  glyphSetOf,
  losesLabelStyle,
  markRuns,
  textOf,
  trimmed
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  LEFT,
  RIGHT,
  UP,
  armOf,
  asciiOptions,
  cellMeasurer,
  cellWidth,
  drawBox,
  drawText,
  glyphFor,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  cellProfile,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-sequence/src/ascii/symbols.ts
var FORMS = {
  participant: {},
  actor: { form: "rounded" },
  database: { form: "caps" }
};
function symbolForm(kind) {
  return FORMS[kind];
}

// diagram-sequence/src/ascii/draw.ts
var CELL = {
  arrow: "arrow",
  open: "open",
  cross: "cross",
  solidTop: "top",
  stickTop: "top",
  solidBottom: "bottom",
  stickBottom: "bottom"
};
var headOf = (h) => h ? CELL[h] : void 0;
var HARPOON = {
  top: { left: "\u21BC", right: "\u21C0" },
  bottom: { left: "\u21BD", right: "\u21C1" }
};
function headGlyph(glyphs, head, d) {
  const side = d === LEFT ? "left" : "right";
  switch (head) {
    case "arrow":
      return sideOf(glyphs.head, d);
    case "cross":
      return glyphs.cross;
    case "open":
      return openHead(d);
    case "top":
    case "bottom":
      return glyphs.name === "unicode" ? HARPOON[head][side] : sideOf(glyphs.head, d);
  }
}
function labelLine(canvas, x, y, label, i, bold2 = false) {
  drawText(canvas, x, y, textOf(label, i));
  if (canvas.ownership)
    markRuns(canvas.ownership.mark.bind(canvas.ownership), x, y, label.lines[i] ?? [], Infinity, {
      base: bold2 ? Style.Bold : 0
    });
}
function writeLabel(canvas, p, align = "center", bold2 = false) {
  const { text } = p;
  text.lines.forEach((_, i) => {
    const line = textOf(text, i);
    const room = p.width - cellWidth(line);
    let x = p.x + Math.floor(room / 2);
    if (align === "left") x = p.x;
    else if (align === "right") x = p.x + room;
    labelLine(canvas, x, p.y + i, text, i, bold2);
  });
}
function writeCentred(canvas, label, x, width, y, bold2 = false) {
  label.lines.forEach((_, i) => {
    const line = textOf(label, i);
    labelLine(canvas, x + Math.floor((width - cellWidth(line)) / 2), y + i, label, i, bold2);
  });
}
function plainRun(canvas, glyphs, from, to, y, length) {
  let run = 0;
  for (let x = from; x <= to; x++) {
    run = canvas.get(x, y) === glyphs.solid.h ? run + 1 : 0;
    if (run === length) return x - length + 1;
  }
  return void 0;
}
function onBorder(canvas, x, y, text, left, right) {
  if (x - 1 > left) canvas.set(x - 1, y, " ");
  const end = drawText(canvas, x, y, text);
  if (end < right) canvas.set(end, y, " ");
}
var Drawing = class {
  constructor(layout, glyphs, align, options) {
    this.layout = layout;
    this.glyphs = glyphs;
    this.align = align;
    this.options = options;
    this.canvas = new Canvas(0, 0, options.styleCells);
    this.columns = new Map(layout.participants.map((p) => [p.id, p]));
    this.dx = -layout.bounds.x;
    this.dy = -layout.bounds.y;
  }
  canvas;
  labels = [];
  columns;
  // Layout coordinates may be negative (a box's margin left of the first column).
  dx;
  dy;
  rect(r) {
    return { x: r.x + this.dx, y: r.y + this.dy, width: r.width, height: r.height };
  }
  at(p) {
    return { ...p, x: p.x + this.dx, y: p.y + this.dy };
  }
  draw() {
    this.boxes();
    this.highlights();
    if (this.canvas.ownership) this.canvas.ownership.owner = { role: "connector" };
    this.lifelines();
    if (this.canvas.ownership) this.canvas.ownership.owner = { role: "border" };
    this.fragments();
    if (this.canvas.ownership) this.canvas.ownership.owner = { role: "connector" };
    this.activations();
    for (const m of this.layout.messages) this.message(m);
    if (this.canvas.ownership) this.canvas.ownership.owner = { role: "border" };
    this.notes();
    this.participants();
    const { title } = this.layout;
    if (title) this.labels.push(() => writeLabel(this.canvas, this.at(title)));
    for (const label of this.labels) label();
    return this.canvas;
  }
  highlights() {
    const owners = this.canvas.ownership;
    if (!owners) return;
    for (const rect of this.layout.rects) {
      if (!parseColor(rect.color)) continue;
      const r = this.rect(rect);
      for (let y = r.y; y < r.y + r.height; y++)
        owners.mark(r.x, y, r.width, { role: "fill", style: { background: rect.color } });
    }
  }
  boxes() {
    for (const b of this.layout.boxes) {
      const r = this.rect(b);
      if (this.canvas.ownership)
        boxOwnership(
          this.canvas,
          b.color && parseColor(b.color) ? checkStyle(["fill:" + b.color]) : void 0,
          r
        );
      drawBox(this.canvas, this.glyphs, r);
      if (b.label) {
        const label = this.at(b.label);
        const right = r.x + r.width - 1;
        const first = textOf(label.text, 0);
        const x = Math.max(r.x + 1, r.x + Math.floor((r.width - cellWidth(first)) / 2));
        this.labels.push(() => {
          onBorder(this.canvas, x, r.y, first, r.x, right);
          if (this.canvas.ownership)
            markRuns(
              this.canvas.ownership.mark.bind(this.canvas.ownership),
              x,
              r.y,
              label.text.lines[0] ?? []
            );
        });
        for (let i = 1; i < label.text.lines.length; i++)
          this.labels.push(() => labelLine(this.canvas, label.x, label.y + i, label.text, i));
      }
    }
  }
  lifelines() {
    const { canvas, glyphs } = this;
    for (const p of this.layout.participants) {
      const x = p.lifeline.x + this.dx;
      for (let y = p.lifeline.y1 + this.dy; y < p.lifeline.y2 + this.dy; y++)
        canvas.draw(x, y, glyphs.dotted.v);
    }
  }
  // A bar is the lifeline drawn heavy from its first row to its last: a bar on a bar is one
  // column to the right, as v12 offsets it.
  activations() {
    const heavy = glyphFor(armOf(UP, 2) | armOf(DOWN, 2), this.glyphs);
    for (const a of this.layout.activations) {
      const x = a.x + a.width - 1 + this.dx;
      for (let y = a.y + this.dy; y <= a.y + a.height + this.dy; y++) {
        const here = this.canvas.get(x, y);
        if (here === " " || here === this.glyphs.dotted.v || here === heavy)
          this.canvas.set(x, y, heavy);
      }
    }
  }
  fragments() {
    const { canvas, glyphs } = this;
    for (const f of this.layout.fragments) {
      const r = { ...this.rect(f), width: f.width + 1, height: f.height + 1 };
      drawBox(canvas, glyphs, r);
      const right = r.x + r.width - 1;
      for (const s of f.sections) {
        const y = s.y + this.dy;
        if (r.width > 2) drawRun(canvas, glyphs, row(r.x + 1, right - 1, y), true);
        stub(canvas, glyphs, r.x, y, RIGHT);
        stub(canvas, glyphs, right, y, LEFT);
        if (s.label) {
          const label = this.at(s.label);
          this.labels.push(() => writeLabel(canvas, label));
        }
      }
      const tab = this.at(f.tab);
      const keyword = textOf(tab.text, 0);
      this.labels.push(() => {
        const at = plainRun(canvas, glyphs, r.x + 1, right - 1, r.y, cellWidth(keyword) + 2);
        const x = (at ?? r.x + 1) + 1;
        onBorder(canvas, x, r.y, keyword, r.x, right);
        canvas.ownership?.mark(x, r.y, cellWidth(keyword), { role: "label" });
      });
      if (f.title) {
        const title = this.at(f.title);
        this.labels.push(() => writeLabel(canvas, title));
      }
    }
  }
  message(m) {
    if (m.self) this.selfLoop(m, m.self);
    else this.line(m);
    if (m.label) {
      const label = this.at(m.label);
      this.labels.push(
        () => writeLabel(this.canvas, label, this.align.message, this.options.weights?.message)
      );
    }
  }
  /** A self message: out along its row, down, and back to the lifeline. */
  selfLoop(m, self) {
    const { canvas, glyphs } = this;
    const y = m.y + this.dy;
    const startX = m.startX + this.dx;
    const end = headOf(ARROW_HEADS[m.arrow].end);
    const start = headOf(ARROW_HEADS[m.arrow].start);
    const right = self.right + this.dx;
    const bottom = self.bottom + this.dy;
    const lifeline = (this.columns.get(m.from)?.lifeline.x ?? m.startX - 1) + this.dx;
    const first = m.central ? lifeline + 1 : startX;
    const cells = [...row(first, right, y)];
    for (let j = y + 1; j <= bottom; j++) cells.push({ x: right, y: j });
    cells.push(...row(right - 1, first, bottom));
    drawRun(canvas, glyphs, cells, m.arrow.includes("dotted"));
    const fromCircle = m.central === "from" || m.central === "both";
    const toCircle = m.central === "to" || m.central === "both";
    if (fromCircle) canvas.set(lifeline, y, glyphs.circle);
    else stub(canvas, glyphs, first - 1, y, RIGHT);
    if (toCircle) canvas.set(lifeline, bottom, glyphs.circle);
    if (end) canvas.set(first, bottom, headGlyph(glyphs, end, LEFT));
    if (start) canvas.set(first, y, headGlyph(glyphs, start, LEFT));
  }
  /** A message between two lifelines, with its heads and central circles. */
  line(m) {
    const { canvas, glyphs } = this;
    const y = m.y + this.dy;
    const startX = m.startX + this.dx;
    const stopX = m.stopX + this.dx;
    const dotted = m.arrow.includes("dotted");
    const end = headOf(ARROW_HEADS[m.arrow].end);
    const start = headOf(ARROW_HEADS[m.arrow].start);
    const d = stopX >= startX ? RIGHT : LEFT;
    const step = d === RIGHT ? 1 : -1;
    const from = this.columns.get(m.from);
    const to = this.columns.get(m.to);
    const fromCircle = m.central === "from" || m.central === "both";
    const toCircle = m.central === "to" || m.central === "both";
    const first = fromCircle && from ? from.lifeline.x + this.dx + step : startX;
    drawRun(canvas, glyphs, row(first, stopX, y), dotted);
    if (!fromCircle) stub(canvas, glyphs, first - step, y, d);
    if (end) canvas.set(stopX, y, headGlyph(glyphs, end, d));
    if (start) canvas.set(first, y, headGlyph(glyphs, start, d === RIGHT ? LEFT : RIGHT));
    if (fromCircle && from) canvas.set(from.lifeline.x + this.dx, y, glyphs.circle);
    if (toCircle && to) canvas.set(to.lifeline.x + this.dx, y, glyphs.circle);
  }
  notes() {
    const { canvas, glyphs } = this;
    for (const n of this.layout.notes) {
      const r = this.rect(n);
      clear(canvas, r);
      boxOwnership(canvas, void 0, r);
      drawBox(canvas, glyphs, r);
      for (const b of this.layout.boxes) {
        const box = this.rect(b);
        for (const x of [box.x, box.x + box.width - 1])
          if (x > r.x && x < r.x + r.width - 1)
            drawRun(canvas, glyphs, column(x, r.y, r.y + r.height - 1), false);
      }
      const label = this.at(n.label);
      this.labels.push(
        () => writeLabel(canvas, label, this.align.note, this.options.weights?.note)
      );
    }
  }
  participants() {
    const { canvas, glyphs } = this;
    for (const p of this.layout.participants) {
      const options = symbolForm(p.kind) ?? {};
      const x = p.x + this.dx;
      const lifeline = p.lifeline.x + this.dx;
      const box = (top, joint) => {
        const r = { x, y: top, width: p.width, height: p.height };
        clear(canvas, r);
        boxOwnership(canvas, void 0, r);
        drawBox(canvas, glyphs, r, options);
        const border = joint === DOWN ? top + p.height - 1 : top;
        const outside = joint === DOWN ? border + 1 : border - 1;
        if (canvas.get(lifeline, outside) !== " ")
          canvas.draw(lifeline, border, glyphFor(armOf(joint, 1), glyphs));
        const rows = p.label.lines.length;
        writeCentred(
          canvas,
          p.label,
          x,
          p.width,
          top + p.labelY - Math.floor(rows / 2),
          this.options.weights?.actor
        );
      };
      box(p.top + this.dy, DOWN);
      if (p.bottom !== void 0) box(p.bottom + this.dy, UP);
    }
  }
};
function drawSequence(layout, glyphs, options = {}) {
  const align = { message: options.messageAlign ?? "center", note: options.noteAlign ?? "center" };
  const canvas = new Drawing(layout, glyphs, align, options).draw();
  const body = trimmed(canvas);
  const title = options.title;
  const lines = body.text === "" ? [] : body.text.split("\n");
  const heading = [];
  const text = title?.trim();
  if (text) {
    const width = Math.max(0, ...lines.map(cellWidth));
    const out = new Canvas();
    drawText(out, Math.max(0, Math.floor((width - cellWidth(text)) / 2)), 0, text);
    heading.push(...out.toString().split("\n"), "");
    lines.unshift(...heading);
  }
  canvas.ownership?.finish(body.left, body.top, heading);
  return lines.join("\n");
}

// diagram-sequence/src/ascii/warnings.ts
var WHAT = {
  style: "colours (box colours, rect highlighting)",
  emphasis: "support for some inline label styles",
  link: "actor menus (links, properties, details)",
  accessibility: "accTitle and accDescr"
};
function rects(statements, out) {
  for (const s of statements) {
    if (s.kind === "rect") {
      out.push(s.ast);
      rects(s.statements, out);
    } else if (s.kind === "fragment") for (const sec of s.sections) rects(sec.statements, out);
  }
}
var STATEMENTS = {
  style: [],
  emphasis: [],
  link: ["Links", "Link", "Properties", "Details"],
  accessibility: ["AccTitle", "AccDescr"]
};
function idsByType(ast, out) {
  if (!ast) return;
  const dropped = STATEMENTS.link.includes(ast.type) && !("menu" in ast && ast.menu);
  if (!dropped) {
    const list = out.get(ast.type);
    if (list) list.push(ast.id);
    else out.set(ast.type, [ast.id]);
  }
  for (const child of ast.children ?? []) idsByType(child, out);
}
var WEIGHTS = ["actorFontWeight", "messageFontWeight", "noteFontWeight"];
var bold = (v) => v === "bold" || v === "bolder" || Number(v) >= 600;
function emphasisIds(layout, styled) {
  const emphasised = (label) => losesLabelStyle(label, styled);
  const out = [];
  for (const p of layout.participants) if (emphasised(p.label)) out.push(p.ast);
  for (const m of layout.messages) if (emphasised(m.label?.text)) out.push(m.ast);
  for (const n of layout.notes) if (emphasised(n.label.text)) out.push(n.ast);
  for (const f of layout.fragments)
    if (emphasised(f.title?.text) || f.sections.some((s) => emphasised(s.label?.text)))
      out.push(f.ast);
  for (const b of layout.boxes) if (emphasised(b.label?.text)) out.push(b.ast);
  return out;
}
function droppedEmphasis(layout, options, titleAst) {
  const ids = emphasisIds(layout, Boolean(options.styled));
  if (losesLabelStyle(layout.title?.text, Boolean(options.styled))) {
    if (titleAst) ids.push(titleAst);
    return ids;
  }
  return ids.length || !options.styled && WEIGHTS.some((k) => bold(options.config[k])) ? ids : void 0;
}
var hasKeys = (o) => o !== void 0 && Object.keys(o).length > 0;
function droppedColors(model, layout, styled) {
  const coloured = model.boxes.filter((b) => b.color !== void 0 && (!styled || !parseColor(b.color))).map((b) => b.ast);
  const rectIds = [];
  if (styled)
    rectIds.push(...layout.rects.filter((r) => r.color && !parseColor(r.color)).map((r) => r.ast));
  else rects(model.statements, rectIds);
  return [...coloured, ...rectIds];
}
function asciiWarnings(model, layout, options) {
  const shown = new Set(layout.participants.map((p) => p.id));
  const { ast } = options;
  const found = {
    style: void 0,
    emphasis: void 0,
    link: void 0,
    accessibility: void 0
  };
  const add = (feature, ids) => {
    (found[feature] ??= []).push(...ids);
  };
  const colors = droppedColors(model, layout, !!options.styled);
  if (colors.length) add("style", colors);
  const menus = model.participants.filter(
    (p) => shown.has(p.id) && (hasKeys(p.links) || hasKeys(p.properties))
  );
  if (menus.length > 0)
    add(
      "link",
      menus.map((p) => p.ast)
    );
  const stmts = /* @__PURE__ */ new Map();
  idsByType(ast, stmts);
  const emphasis = droppedEmphasis(layout, options, stmts.get("Title")?.at(-1));
  if (emphasis) add("emphasis", emphasis);
  if (model.accTitle.trim() !== "" || model.accDescr.trim() !== "") add("accessibility", []);
  for (const feature of Object.keys(STATEMENTS)) {
    const ids = STATEMENTS[feature].flatMap((type) => stmts.get(type) ?? []);
    if (ids.length > 0) add(feature, ids);
  }
  const out = [];
  for (const feature of Object.keys(WHAT)) {
    const ids = found[feature];
    if (!ids) continue;
    out.push(asciiDropped(feature, [...new Set(ids)], WHAT[feature]));
  }
  const shapes = [];
  const astIds = [];
  for (const p of model.participants) {
    if (!shown.has(p.id) || symbolForm(p.kind)) continue;
    if (!shapes.includes(p.kind)) shapes.push(p.kind);
    astIds.push(p.ast);
  }
  const half = layout.messages.filter((m) => /_(?:top|bottom)/u.test(m.arrow)).map((m) => m.ast);
  if (options.charset === "ascii" && half.length > 0) {
    shapes.push("half-arrowhead");
    astIds.push(...half);
  }
  if (shapes.length > 0)
    out.push({
      code: "ASCII_SHAPE",
      shapes,
      astIds,
      message: `Text output draws these as plain boxes or full heads: ${shapes.join(", ")}.`
    });
  return out;
}

// diagram-sequence/src/ascii.ts
function layoutAscii(model, ctx) {
  const { padding } = asciiOptions(ctx.config);
  return layoutSequence(model, { ...ctx, measurer: cellMeasurer, units: cellProfile(padding) });
}
function ascii(model, layout, ctx) {
  const laid = layout.units === "cell" ? layout : layoutAscii(model, ctx);
  const glyphs = glyphSetOf(ctx.config);
  const config = ctx.config.sequence ?? {};
  const warnings = asciiWarnings(model, laid, {
    ast: ctx.ast,
    charset: glyphs.name,
    config,
    styled: !!ctx.styleCells
  });
  for (const w of warnings) ctx.warn(w);
  const seq = ctx.config.sequence ?? {};
  const align = (v) => v === "left" || v === "center" || v === "right" ? v : void 0;
  return drawSequence(laid, glyphs, {
    ...ctx.styleCells && {
      styleCells: ctx.styleCells,
      weights: {
        actor: bold(seq.actorFontWeight),
        message: bold(seq.messageFontWeight),
        note: bold(seq.noteFontWeight)
      }
    },
    ...laid.title || ctx.title === void 0 ? {} : { title: ctx.title },
    ...align(seq.messageAlign) ? { messageAlign: align(seq.messageAlign) } : {},
    ...align(seq.noteAlign) ? { noteAlign: align(seq.noteAlign) } : {}
  });
}
export {
  ascii,
  layoutAscii
};
