import {
  PALETTE_SLOTS,
  groupsOf,
  paints,
  scaleColors,
  scaleOverrides,
  tinted,
  warnUnreadPalettes
} from "./chunk-G3BPVKK7.mjs";
import "./chunk-Z4MGY6NP.mjs";
import "./chunk-NFL4NRHO.mjs";
import "./chunk-KES5AG7G.mjs";
import "./chunk-BFAHZFWG.mjs";
import {
  TextColours,
  drawMeasuredLabel,
  drawOwnedText,
  warnLostLabelStyles
} from "./chunk-76BDWCFG.mjs";
import {
  droppedFeatures,
  glyphSetOf
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas
} from "./chunk-WFDFES4D.mjs";
import "./chunk-VWTZUDWZ.mjs";
import "./chunk-MY6BSTRB.mjs";

// diagram-timeline/src/ascii/colours.ts
function slotName(theme, list, slot, fallback) {
  const n = theme.palette(list).length;
  return n ? list + slot % PALETTE_SLOTS % n : fallback;
}
function scaleSlot(theme, overrides, list, slot, fallback) {
  return overrides.has(list, slot) ? slotName(theme, list, slot, fallback) : void 0;
}
function scaleFields(theme, overrides, slot) {
  const gradient = theme.gradient() !== void 0;
  return {
    fill: gradient ? scaleSlot(theme, overrides, "cScale", slot, "mainBkg") ?? "mainBkg" : slotName(theme, "cScale", slot, "mainBkg"),
    text: slotName(theme, "cScaleLabel", slot, "nodeBorder"),
    rule: gradient ? scaleSlot(theme, overrides, "cScaleInv", slot, "nodeBorder") ?? "nodeBorder" : slotName(theme, "cScaleInv", slot, "nodeBorder"),
    connector: slotName(theme, "cScaleLabel", PALETTE_SLOTS - 1, "nodeBorder")
  };
}
function tintedFields(theme, slot, customFill, text = "textColor") {
  const n = slot % PALETTE_SLOTS % theme.palette("borderColorArray").length;
  return {
    fill: customFill ?? "timelineSlotFill" + n,
    text,
    rule: customFill ?? "timelineSlotBorder" + n,
    connector: "lineColor"
  };
}
function fields(theme, overrides, slot) {
  if (scaleColors(theme)) return scaleFields(theme, overrides, slot);
  const customFill = scaleSlot(theme, overrides, "cScale", slot, "mainBkg");
  const customLabel = scaleSlot(theme, overrides, "cScaleLabel", slot, "nodeBorder");
  if (tinted(theme)) return tintedFields(theme, slot, customFill, customLabel);
  const border = slotName(theme, "borderColorArray", slot, "nodeBorder");
  const solid = theme.palette("bkgColorArray").length && theme.palette("borderColorArray").length;
  return {
    fill: customFill ?? (solid ? border : "mainBkg"),
    text: customLabel ?? "nodeBorder",
    rule: customFill ?? border,
    connector: "nodeBorder"
  };
}
function capture(theme, overrides, colours, paint) {
  const labels = /* @__PURE__ */ new Map();
  const branches = /* @__PURE__ */ new Map();
  const entry = (box, event) => {
    const source = fields(theme, overrides, box.slot);
    const c = event ? paint.event(box.slot) : paint.box(box.slot);
    const background = colours.variable(source.fill, c.fill);
    const foreground = colours.variable(source.text, c.text);
    if (background || foreground)
      labels.set(box, { ...background && { background }, ...foreground && { foreground } });
    if (!event) {
      const line = colours.variable(source.connector, paint.line) ?? colours.variable(source.rule, c.rule?.stroke ?? c.stroke);
      if (line) branches.set(box.slot, { foreground: line });
    }
  };
  return { labels, branches, entry };
}
function timelineColours(ctx, layout) {
  if (!ctx.config.themeVariables) return { labels: /* @__PURE__ */ new Map(), branches: /* @__PURE__ */ new Map() };
  const colours = new TextColours(ctx);
  warnUnreadPalettes(ctx);
  const paint = paints(
    ctx,
    Boolean(layout.title),
    layout.periods.map((p) => p.slot)
  );
  const { labels, branches, entry } = capture(ctx.theme, scaleOverrides(ctx), colours, paint);
  for (const section of layout.sections) entry(section, false);
  for (const period of layout.periods) {
    entry(period, false);
    for (const event of period.events) entry(event, true);
  }
  const title = layout.title && colours.variable("textColor", paint.title);
  colours.finish();
  return { labels, branches, title: title ? { foreground: title } : void 0 };
}

// diagram-timeline/src/ascii.ts
function boxLabel(canvas, box, x, y, colours) {
  return drawMeasuredLabel(canvas, box.label, x, y, box.slot, colours.labels.get(box));
}
function events(canvas, period, x, top, g, colours) {
  let y = top;
  for (const [i, event] of period.events.entries()) {
    const last = i === period.events.length - 1;
    const branch = (last ? g.solid.bl : g.tee.right) + g.solid.h + " ";
    drawOwnedText(canvas, x, y, branch, {
      role: "connector",
      series: period.slot,
      style: colours.branches.get(period.slot)
    });
    const height = boxLabel(canvas, event, x + 3, y, colours);
    if (!last)
      for (let j = 1; j < height; j++)
        drawOwnedText(canvas, x, y + j, g.solid.v, {
          role: "connector",
          series: period.slot,
          style: colours.branches.get(period.slot)
        });
    y += height;
  }
  return y;
}
function lr(canvas, periods, top, g, width, colours) {
  let y = top;
  let x = 0;
  let bottom = y;
  for (const period of periods) {
    const colWidth = period.events.reduce(
      (w, e) => Math.max(w, e.label.width + 3),
      Math.max(1, period.label.width)
    );
    if (x && x + colWidth > width) {
      x = 0;
      y = bottom + 1;
    }
    const header = boxLabel(canvas, period, x, y, colours);
    const end = events(canvas, period, x, y + header, g, colours);
    bottom = Math.max(bottom, end);
    x += colWidth + 2;
  }
  return bottom;
}
function td(canvas, periods, top, g, width, colours) {
  let y = top;
  const name = periods.reduce((n, p) => Math.max(n, p.label.width), 0);
  const eventWidth = periods.reduce(
    (n, p) => p.events.reduce((w, e) => Math.max(w, e.label.width), n),
    0
  );
  const stacked = name + 4 + eventWidth > width;
  for (const period of periods) {
    const height = boxLabel(canvas, period, 0, y, colours);
    const end = events(
      canvas,
      period,
      stacked ? 0 : name + 1,
      stacked ? y + height : y,
      g,
      colours
    );
    y = Math.max(y + height, end);
  }
  return y;
}
function warnings(layout, ctx) {
  const dropped = droppedFeatures(
    { accessibility: "accessibility metadata" },
    { accessibility: ["AccTitle", "AccDescr"] }
  );
  warnLostLabelStyles(ctx, layout.title?.text, [
    ...layout.sections,
    ...layout.periods.flatMap((p) => [p, ...p.events])
  ]);
  for (const w of dropped.warnings(ctx.ast)) ctx.warn(w);
}
function ascii(model, layout, ctx) {
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  const g = glyphSetOf(ctx.config);
  const width = ctx.config.ascii?.maxWidth ?? 80;
  const colours = timelineColours(ctx, layout);
  let y = layout.title ? drawMeasuredLabel(canvas, layout.title.text, 0, 0, void 0, colours.title) : 0;
  const draw = layout.direction === "LR" ? lr : td;
  for (const group of groupsOf(model)) {
    const section = group.section === void 0 ? void 0 : layout.sections[group.section];
    if (section) {
      if (y) y++;
      y += boxLabel(canvas, section, 0, y, colours);
    }
    y = draw(
      canvas,
      group.periods.map((i) => layout.periods[i]),
      y,
      g,
      width,
      colours
    );
  }
  warnings(layout, ctx);
  canvas.ownership?.finish(0, 0, []);
  return canvas.toString();
}
export {
  ascii
};
