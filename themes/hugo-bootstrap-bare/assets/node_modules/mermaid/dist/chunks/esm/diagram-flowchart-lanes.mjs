import "./chunk-VWTZUDWZ.mjs";
import {
  rotate
} from "./chunk-MY6BSTRB.mjs";

// diagram-flowchart/src/render/lanes.ts
var lanesOf = (layout, flow) => new Set([...layout.groups.keys()].filter((id) => flow.views.get(id)?.parent === void 0));
function laneBox(box, direction) {
  const turned = direction === "LR" || direction === "RL";
  const left = box.x - box.width / 2;
  const top = box.y - box.height / 2;
  if (turned) {
    const band2 = Math.min(box.width, Math.max(0, 2 * (box.title.x - left)));
    return {
      title: { x: left, y: top, width: band2, height: box.height },
      body: { x: left + band2, y: top, width: box.width - band2, height: box.height },
      turned
    };
  }
  const band = Math.min(box.height, Math.max(0, 2 * (box.title.y - top)));
  return {
    title: { x: left, y: top, width: box.width, height: band },
    body: { x: left, y: top + band, width: box.width, height: box.height - band },
    turned
  };
}
var astOf = (flow, id) => {
  const ast = flow.views.get(id)?.ast;
  return ast === void 0 ? [] : [ast];
};
function laneWarnings(model, flow, lanes, warn) {
  const laneOf = (id) => {
    const seen = /* @__PURE__ */ new Set();
    for (let c = id; c !== void 0 && !seen.has(c); ) {
      if (lanes.has(c)) return c;
      seen.add(c);
      c = flow.views.get(c)?.parent;
    }
    return void 0;
  };
  const subgraphs = new Set(model.subgraphs.map((sg) => sg.id));
  for (const sg of model.subgraphs) {
    const own = new Set(sg.nodes);
    for (const node of new Set(sg.listed)) {
      if (node === sg.id || own.has(node)) continue;
      const kept = laneOf(flow.views.get(node)?.parent ?? "");
      const dropped = laneOf(sg.id);
      if (kept === void 0 || dropped === void 0 || kept === dropped) continue;
      const what = subgraphs.has(node) ? "subgraph" : "node";
      warn({
        code: "SWIMLANE_SHARED_NODE",
        message: `Swimlane ${what} "${node}" is listed in lanes "${kept}" and "${dropped}"; it is drawn in "${kept}" only.`,
        astIds: [...astOf(flow, kept), ...astOf(flow, dropped)]
      });
    }
  }
  for (const g of flow.groups) {
    if (lanes.has(g.id) || g.parent === void 0) continue;
    warn({
      code: "SWIMLANE_NESTED_LANE",
      message: `Swimlane subgraph "${g.id}" is nested in "${g.parent}"; only top-level subgraphs are lanes, so it is drawn as a plain box.`,
      astIds: [g.ast]
    });
  }
}
function drawLane(cls, { w, layout, ctx, paint }, id, box, view, order) {
  const cluster = paint.cluster;
  const slot = paint.slotOf({ order });
  const parts = laneBox(box, layout.direction);
  const own = view?.style.shape;
  w.open("g", {
    class: "cluster swimlane" + cls(view?.classes ?? []),
    "data-id": id,
    "data-ast": view?.ast,
    "data-color-id": slot?.id
  });
  const paintOf = (fill) => ({
    fill: slot?.fill ?? fill,
    stroke: slot?.stroke ?? paint.laneStroke,
    "stroke-width": cluster.strokeWidth,
    ...own
  });
  w.outline("group", "rect", { class: "swimlane-body", ...parts.body, ...paintOf(cluster.fill) });
  w.outline("group", "rect", { class: "swimlane-title", ...parts.title, ...paintOf(cluster.fill) });
  if (view) {
    const { x, y } = box.title;
    const fill = own?.fill;
    w.label(view.label, x, y, {
      class: "cluster-label swimlane-label",
      transform: parts.turned ? rotate(-90, x, y) : void 0,
      fill: fill && ctx.theme.ink(fill) || cluster.text,
      ...view.style.text
    });
  }
  w.close();
}
var makeLanes = (cls, model, flow, layout, warn) => {
  const lanes = lanesOf(layout, flow);
  if (warn) laneWarnings(model, flow, lanes, warn);
  return (scene, plain) => {
    const { groups } = scene.layout;
    let made = model.subgraphs.length;
    for (const id of lanes) {
      const box = flow.views.has(id) ? void 0 : groups.get(id);
      if (box) drawLane(cls, scene, id, box, void 0, made++);
    }
    for (const g of flow.groups) {
      const box = groups.get(g.id);
      if (!box) continue;
      if (lanes.has(g.id)) drawLane(cls, scene, g.id, box, g, g.order);
      else plain(g, box);
    }
  };
};
export {
  makeLanes as default,
  makeLanes
};
