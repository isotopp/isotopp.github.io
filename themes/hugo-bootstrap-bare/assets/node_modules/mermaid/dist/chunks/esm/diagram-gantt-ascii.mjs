import {
  bandColour,
  barColours,
  labelColour,
  sectionColour,
  timeFormat
} from "./chunk-2RMJVUBW.mjs";
import {
  TextColours,
  drawMeasuredLabel,
  drawOwnedText,
  textInk,
  warnLostLabelStyles
} from "./chunk-76BDWCFG.mjs";
import {
  droppedFeatures,
  glyphSetOf
} from "./chunk-JGLTC4SI.mjs";
import {
  Canvas,
  cellWidth
} from "./chunk-WFDFES4D.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";
import {
  parseColor
} from "./chunk-MY6BSTRB.mjs";

// diagram-gantt/src/ascii.ts
function status(bar) {
  const tags = [
    bar.done && "done",
    bar.active && "active",
    bar.crit && "critical",
    bar.milestone && "milestone",
    bar.kind === "vert" && "vertical"
  ].filter(Boolean);
  return tags.length ? " [" + tags.join(", ") + "]" : "";
}
function todayId(ctx) {
  let id;
  for (const n of ctx.ast?.children ?? []) {
    if (n.type === "Setting" && "setting" in n && n.setting === "todayMarker") id = n.id;
  }
  return id;
}
function todayStyle(model, laid, ctx) {
  const drops = droppedFeatures(
    {
      link: "links and callbacks",
      accessibility: "accessibility metadata"
    },
    { link: ["Click"], accessibility: ["AccTitle", "AccDescr"] }
  );
  let foreground;
  if (laid.today?.style) {
    const checked = checkStyle(laid.today.style.split(","), (warning) => ctx.warn(warning));
    const stroke = checked.shape.stroke;
    if (typeof stroke === "string" && parseColor(stroke)) foreground = stroke;
    if (!ctx.styleCells || !foreground || Object.keys(checked.shape).some((k) => k !== "stroke") || Object.keys(checked.text).length) {
      ctx.colours.lose(todayId(ctx));
    }
  }
  for (const click of model.clicks) drops.add("link", click.ast);
  for (const w of drops.warnings(ctx.ast)) ctx.warn(w);
  return {
    role: "axis",
    ...textInk(foreground ?? (laid.today && ctx.colours.variable("todayLineColor")))
  };
}
function scaleOf(laid, budget) {
  let labelWidth = laid.today ? 5 : 0;
  for (const bar of laid.bars)
    labelWidth = Math.max(labelWidth, bar.label.text.width + status(bar).length);
  if (laid.excludes.length) labelWidth = Math.max(labelWidth, 8);
  const stacked = budget - labelWidth < 14;
  const left = stacked ? 0 : labelWidth + 2;
  const tickWidth = laid.bottomAxis.ticks.reduce((n, t) => Math.max(n, cellWidth(t.label)), 1);
  const width = Math.max(2, Math.min(64, budget - left - tickWidth + 1));
  const { start, end } = laid.domain;
  const column = (time) => {
    const fraction = end === start ? 0.5 : (time - start) / (end - start);
    return left + Math.round(Math.min(1, Math.max(0, fraction)) * (width - 1));
  };
  return { left, width, stacked, column };
}
function axis(canvas, laid, scale, y, ctx) {
  const glyphs = glyphSetOf(ctx.config);
  const owner = { role: "axis", ...textInk(ctx.colours.variable("gridColor")) };
  const tickLabel = { role: "axis", ...textInk(ctx.colours.variable("textColor")) };
  drawOwnedText(canvas, scale.left, y + 1, glyphs.solid.h.repeat(scale.width), owner);
  let next = scale.left;
  const ticks = laid.bottomAxis.ticks;
  const fallback = () => [.../* @__PURE__ */ new Set([laid.domain.start, laid.domain.end])].map((time) => ({
    time,
    label: timeFormat("%Y-%m-%d", new Date(time))
  }));
  for (const tick of ticks.length ? ticks : fallback()) {
    const x = scale.column(tick.time);
    if (x < next) continue;
    drawOwnedText(canvas, x, y, tick.label, tickLabel);
    drawOwnedText(canvas, x, y + 1, glyphs.tee.up, owner);
    next = x + cellWidth(tick.label) + 1;
  }
}
function scheduledTime(time) {
  const d = new Date(time);
  if (d.getMilliseconds()) return timeFormat("%Y-%m-%d %H:%M:%S.%L", d);
  if (d.getSeconds()) return timeFormat("%Y-%m-%d %H:%M:%S", d);
  if (d.getMinutes() || d.getHours()) return timeFormat("%Y-%m-%d %H:%M", d);
  return timeFormat("%Y-%m-%d", d);
}
function taskLabelStyle(bar, paint) {
  if (!bar.clickable && !bar.milestone) return paint;
  return { ...paint, ...bar.clickable && { bold: true }, ...bar.milestone && { italic: true } };
}
function barRow(canvas, bar, scale, y, ctx) {
  const label = textInk(
    ctx.colours.variable(labelColour(bar)),
    ctx.colours.variable(bandColour(bar.slot))
  );
  const count = drawMeasuredLabel(
    canvas,
    bar.label.text,
    0,
    y,
    bar.slot,
    taskLabelStyle(bar, label.style)
  );
  const statusText = status(bar);
  const last = y + count - 1;
  if (statusText)
    drawOwnedText(canvas, bar.label.text.widths[count - 1] ?? 0, last, statusText, {
      role: "label",
      ...label
    });
  const row = scale.stacked ? last + 1 : y;
  const glyphs = glyphSetOf(ctx.config);
  const start = scale.column(bar.milestone ? bar.start + (bar.end - bar.start) / 2 : bar.start);
  const end = scale.column(bar.renderEnd ?? bar.end);
  const normal = glyphs.name === "ascii" ? "#" : "\u2588";
  const diamond = glyphs.name === "ascii" ? "*" : "\u25C6";
  const shapes = {
    bar: normal.repeat(Math.max(1, end - start)),
    milestone: diamond,
    vert: glyphs.solid.v
  };
  const source = barColours(bar);
  const fill = ctx.colours.variable(source.fill);
  const stroke = ctx.colours.variable(source.stroke);
  const ink = bar.kind === "vert" ? textInk(stroke ?? fill) : textInk(fill ?? stroke, fill && stroke);
  drawOwnedText(canvas, start, row, shapes[bar.kind], { role: "series", series: bar.slot, ...ink });
  const begin = scheduledTime(bar.start);
  const dates = bar.end === bar.start ? begin : begin + " .. " + scheduledTime(bar.end);
  const after = start + cellWidth(shapes[bar.kind]) + 1;
  if (after + cellWidth(dates) <= (ctx.config.ascii?.maxWidth ?? 80)) {
    drawOwnedText(canvas, after, row, dates, { role: "label" });
    return Math.max(last, row) + 1;
  }
  const next = Math.max(last, row) + 1;
  drawOwnedText(canvas, 0, next, dates, { role: "label" });
  return next + 1;
}
function drawSections(canvas, model, laid, ctx, scale, top) {
  let y = top;
  const sections = new Map(laid.sections.map((s) => [s.section, s]));
  const groups = /* @__PURE__ */ new Map();
  for (const bar of [...laid.bars].sort((a, b) => a.task - b.task)) {
    const index = model.tasks[bar.task]?.section;
    const group = groups.get(index) ?? [];
    group.push(bar);
    groups.set(index, group);
  }
  for (const [index, bars] of groups) {
    const title = index === void 0 ? void 0 : model.sections[index]?.text;
    const section = title === void 0 ? void 0 : sections.get(title);
    if (section) {
      const ink = textInk(
        ctx.colours.variable(sectionColour(section.slot)),
        ctx.colours.variable(bandColour(section.slot))
      );
      y += drawMeasuredLabel(canvas, section.text, 0, y, section.slot, ink.style);
    }
    for (const b of bars) y = barRow(canvas, b, scale, y, ctx);
  }
  return y;
}
function drawExclusions(canvas, laid, scale, top, colours) {
  let y = top;
  if (laid.excludes.length && laid.plot.width > 0) {
    drawOwnedText(canvas, 0, y, "Excluded", { role: "label" });
    if (scale.stacked) y++;
    const position = (px) => Math.round((px - laid.plot.x) / laid.plot.width * (scale.width - 1));
    for (const r of laid.excludes) {
      const a = position(r.x);
      const b = position(r.x + r.width);
      drawOwnedText(canvas, scale.left + a, y, ".".repeat(Math.max(1, b - a)), {
        role: "fill",
        ...textInk(colours.variable("excludeBkgColor"))
      });
    }
    y++;
  }
  return y;
}
function ascii(model, laid, input) {
  const ctx = { ...input, colours: new TextColours(input) };
  const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
  warnLostLabelStyles(ctx, laid.title?.text, [
    ...laid.sections.map((s) => ({ ast: s.ast, label: s.text })),
    ...laid.bars.map((b) => ({ ast: b.ast, label: b.label.text }))
  ]);
  const today = todayStyle(model, laid, ctx);
  let y = laid.title ? drawMeasuredLabel(
    canvas,
    laid.title.text,
    0,
    0,
    void 0,
    textInk(ctx.colours.variable("titleColor")).style
  ) : 0;
  if (laid.domain) {
    const scale = scaleOf(laid, ctx.config.ascii?.maxWidth ?? 80);
    axis(canvas, laid, scale, y, ctx);
    y += 2;
    y = drawSections(canvas, model, laid, ctx, scale, y);
    y = drawExclusions(canvas, laid, scale, y, ctx.colours);
    if (laid.today && ctx.now !== void 0) {
      drawOwnedText(canvas, 0, y, "Today", { role: "label" });
      drawOwnedText(
        canvas,
        scale.column(ctx.now),
        scale.stacked ? y + 1 : y,
        glyphSetOf(ctx.config).solid.v,
        today
      );
    }
  }
  ctx.colours.finish();
  canvas.ownership?.finish(0, 0, []);
  return canvas.toString();
}
export {
  ascii
};
