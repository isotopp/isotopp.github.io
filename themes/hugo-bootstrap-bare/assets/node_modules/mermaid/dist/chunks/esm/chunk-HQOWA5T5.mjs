import {
  isYamlMap,
  parseYaml
} from "./chunk-MY6BSTRB.mjs";

// shared/src/parser/fold.ts
function foldView(data, views) {
  if (!data.startsWith("@{") || !data.endsWith("}")) return void 0;
  const { value, diagnostics } = parseYaml(data.slice(1));
  if (diagnostics.some((d) => d.severity === "error") || !isYamlMap(value) || Object.keys(value).length !== 1)
    return void 0;
  return views.find((v) => v === value.view);
}
function isCollapsedView(data) {
  return foldView(data, ["collapsed"]) !== void 0;
}

export {
  foldView,
  isCollapsedView
};
