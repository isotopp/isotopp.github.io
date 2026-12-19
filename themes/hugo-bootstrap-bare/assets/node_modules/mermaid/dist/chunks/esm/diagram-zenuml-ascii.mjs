import {
  clear,
  drawRun,
  openHead,
  row,
  stub
} from "./chunk-EYHQYRZR.mjs";
import {
  boxOwnership,
  cellsOf,
  droppedFeatures,
  finish,
  glyphSetOf,
  labelOwnership,
  writeLabel
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  DOWN,
  LEFT,
  RIGHT,
  UP,
  armOf,
  asciiOptions,
  checkCellWork,
  drawBox,
  glyphFor,
  sideOf
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  Style,
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-zenuml/src/ascii.ts
var Drawing = class {
  constructor(laid, ctx) {
    this.laid = laid;
    this.ctx = ctx;
    this.canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
    this.glyphs = glyphSetOf(ctx.config);
    this.participants = new Map(laid.participants.map((p) => [p.id, p]));
  }
  canvas;
  glyphs;
  participants;
  dropped = droppedFeatures(
    {
      style: "participant and group colors",
      emphasis: "bold and italic label text",
      accessibility: "accTitle and accDescr"
    },
    { accessibility: ["ZenumlAccTitle", "ZenumlAccDescr"] }
  );
  x(x) {
    return Math.floor(x) - this.laid.bounds.x;
  }
  y(y) {
    return Math.floor(y) - this.laid.bounds.y;
  }
  rect(r) {
    return { ...r, x: this.x(r.x), y: this.y(r.y) };
  }
  role(role) {
    if (this.canvas.ownership) this.canvas.ownership.owner = { role };
  }
  color(value, ast) {
    if (!value) return;
    if (this.ctx.styleCells && parseColor(value)) return checkStyle(["fill:" + value]);
    this.dropped.add("style", ast);
  }
  label(label, x, y, ast, style) {
    const supported = this.ctx.styleCells ? Style.Bold | Style.Italic | Style.Mono : Style.Mono;
    if (label.lines.some((line) => line.some((run) => run.style & ~supported)))
      this.dropped.add("emphasis", ast);
    const left = this.x(x - label.width / 2);
    const top = this.y(y - label.height / 2);
    writeLabel(
      this.canvas,
      label,
      left,
      top,
      label.width,
      this.glyphs.name === "ascii" ? "-" : void 0
    );
    labelOwnership(this.canvas, label, left, top, label.width, { style });
  }
  box(rect, style, opaque = false) {
    const r = this.rect(rect);
    if (opaque) clear(this.canvas, r);
    boxOwnership(this.canvas, style, r);
    drawBox(this.canvas, this.glyphs, r);
  }
  groups() {
    for (const g of this.laid.groups) {
      const style = this.color(g.color, g.ast);
      this.box(g.rect, style);
      if (g.labelBox)
        this.label(
          g.labelBox,
          g.rect.x + g.rect.width / 2,
          g.rect.y + 1 + g.labelBox.height / 2,
          g.ast,
          style
        );
    }
  }
  lifelines() {
    this.role("connector");
    for (const p of this.laid.participants) {
      const x = this.x(p.centerX);
      for (let y = this.y(p.lifelineTopY); y < this.y(p.bottomY); y++)
        this.canvas.draw(x, y, this.glyphs.dotted.v);
    }
    const heavy = glyphFor(armOf(UP, 2) | armOf(DOWN, 2), this.glyphs);
    for (const a of this.laid.activations) {
      const p = this.participants.get(a.participant);
      for (let y = this.y(a.rect.y); y <= this.y(a.rect.y + a.rect.height); y++)
        this.canvas.set(this.x(p.centerX), y, heavy);
    }
  }
  participant(p, y, style) {
    if (p.isImplicitStarter) {
      this.role("connector");
      this.canvas.set(this.x(p.centerX), this.y(y + p.height - 1), this.glyphs.circle);
      return;
    }
    this.box({ x: p.x, y, width: p.width, height: p.height }, style, true);
    const labels = [p.badgeBox, p.stereotypeBox, p.labelBox].filter(
      (b) => b !== void 0
    );
    let at = y + Math.floor((p.height - labels.reduce((n, b) => n + b.height, 0)) / 2);
    for (const box of labels) {
      this.label(box, p.x + p.width / 2, at + box.height / 2, p.ast, style);
      at += box.height;
    }
  }
  fragment(f) {
    this.role("border");
    const r = this.rect(f.rect);
    drawBox(this.canvas, this.glyphs, r);
    this.label(
      f.tabBox,
      f.tabRect.x + f.tabRect.width / 2,
      f.tabRect.y + f.tabRect.height / 2,
      f.ast
    );
    if (f.guardBox) this.label(f.guardBox, f.guardX, f.guardY, f.ast);
    for (const s of f.sections) {
      this.role("border");
      const y = this.y(s.y);
      drawRun(this.canvas, this.glyphs, row(r.x + 1, r.x + r.width - 2, y), true);
      stub(this.canvas, this.glyphs, r.x, y, RIGHT);
      stub(this.canvas, this.glyphs, r.x + r.width - 1, y, LEFT);
      if (s.labelBox) this.label(s.labelBox, s.labelX, s.labelY + 0.5, s.ast);
    }
  }
  message(m) {
    const source = this.participants.get(m.from);
    const target = this.participants.get(m.to);
    const start = this.x(source.centerX);
    const y = this.y(m.y);
    const rightward = source.centerX <= target.centerX;
    let end = this.x(target.centerX);
    if (target.createdY !== void 0 && m.kind === "create" && m.y >= target.createdY && m.y < target.lifelineTopY)
      end = this.x(rightward ? target.x : target.x + target.width - 1);
    const step = rightward ? 1 : -1;
    const head = m.selfLoop || !rightward ? LEFT : RIGHT;
    const arrow = m.kind === "async" ? openHead(head) : sideOf(this.glyphs.head, head);
    this.role("connector");
    if (m.selfLoop) {
      const right = this.x(m.selfLoop.right), bottom = this.y(m.selfLoop.bottom);
      drawRun(
        this.canvas,
        this.glyphs,
        cellsOf([
          { x: start + 1, y },
          { x: right, y },
          { x: right, y: bottom },
          { x: start + 1, y: bottom }
        ]),
        m.dashed
      );
      this.canvas.set(start + 1, bottom, arrow);
    } else {
      drawRun(this.canvas, this.glyphs, row(start + step, end - step, y), m.dashed);
      this.canvas.set(end - step, y, arrow);
    }
    stub(this.canvas, this.glyphs, start, y, rightward ? RIGHT : LEFT);
    this.label(m.labelBox, m.labelX, m.labelY, m.ast);
  }
  annotations() {
    for (const c of this.laid.comments) {
      this.box(c.rect, void 0, true);
      this.label(c.labelBox, c.rect.x + c.rect.width / 2, c.rect.y + c.rect.height / 2, c.ast);
    }
    for (const r of this.laid.refs) {
      this.box(r.rect, void 0, true);
      this.label(
        r.tabBox,
        r.tabRect.x + r.tabRect.width / 2,
        r.tabRect.y + r.tabRect.height / 2,
        r.ast
      );
      this.label(
        r.labelBox,
        r.rect.x + r.rect.width / 2,
        r.rect.y + r.tabRect.height + r.labelBox.height / 2,
        r.ast
      );
    }
    for (const d of this.laid.dividers) {
      this.role("border");
      drawRun(this.canvas, this.glyphs, row(this.x(d.x1), this.x(d.x2), this.y(d.y)), false);
      this.label(
        d.labelBox,
        d.labelRect.x + d.labelRect.width / 2,
        d.labelRect.y + d.labelBox.height / 2,
        d.ast
      );
    }
  }
  draw() {
    this.groups();
    this.lifelines();
    for (const f of this.laid.fragments) this.fragment(f);
    this.annotations();
    for (const m of this.laid.messages) this.message(m);
    for (const p of this.laid.participants) {
      const style = this.color(p.color, p.ast);
      this.participant(p, p.topY, style);
      if (this.laid.mirrorActors && !p.isImplicitStarter) this.participant(p, p.bottomY, style);
    }
    const title = this.laid.title;
    if (title) this.label(title.box, title.x, title.y);
    for (const w of this.dropped.warnings(this.ctx.ast)) this.ctx.warn(w);
    return finish(
      this.canvas,
      title ? void 0 : this.ctx.title,
      asciiOptions(this.ctx.config).maxWidth,
      this.ctx
    );
  }
};
function ascii(model, layout, ctx) {
  if (layout.title || layout.participants.length || layout.groups.length || model.statements.length)
    checkCellWork(
      Math.ceil(layout.bounds.width) * Math.ceil(layout.bounds.height),
      ctx.limits.maxLayoutWork
    );
  return new Drawing(layout, ctx).draw();
}
export {
  ascii
};
