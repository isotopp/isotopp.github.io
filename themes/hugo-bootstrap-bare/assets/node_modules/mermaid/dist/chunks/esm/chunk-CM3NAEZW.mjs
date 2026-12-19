import {
  droppedStyleKeys
} from "./chunk-JGLTC4SI.mjs";
import {
  checkStyle
} from "./chunk-VWTZUDWZ.mjs";

// shared/src/ascii/style-sources.ts
function addTo(table, key, value) {
  const entries = table.get(key);
  if (entries) entries.push(value);
  else table.set(key, [value]);
}
function assignClasses(index, target, names, id) {
  let assignments = index.assignments.get(target);
  if (!assignments) index.assignments.set(target, assignments = /* @__PURE__ */ new Map());
  for (const name of names) if (!assignments.has(name)) assignments.set(name, id);
}
function indexStatement(index, node, definitions) {
  if (!node.styleSource) return;
  const { targets = [], classes = [], declarations = [] } = node.styleSource;
  if (node.type === "Class" || node.type === "CssClass") {
    for (const target of targets) assignClasses(index, target, classes, node.id);
    return;
  }
  const checked = checkStyle(declarations.flatMap((declaration) => declaration.split(",")));
  const keys = [
    ...Object.keys(checked.shape).map((key) => "shape." + key),
    ...Object.keys(checked.text).map((key) => "text." + key)
  ];
  const entry = { id: node.id, keys };
  if (node.type === "Style") {
    for (const target of targets) addTo(index.inline, target, entry);
    return;
  }
  for (const target of targets) {
    const assigned = index.assignments.get(target);
    const assignments = classes.flatMap((name) => assigned?.get(name) ?? []);
    addTo(index.inline, target, { ...entry, assignments });
  }
  for (const name of classes) {
    if (definitions === "replace") index.defs.set(name, [entry]);
    else addTo(index.defs, name, entry);
  }
}
function propertyOwners(index, target, classes) {
  const owners = /* @__PURE__ */ new Map();
  for (const name of classes) {
    const assignment = index.assignments.get(target)?.get(name);
    for (const def of index.defs.get(name) ?? []) {
      const ids = assignment ? [def.id, assignment] : [def.id];
      for (const key of def.keys) owners.set(key, ids);
    }
  }
  for (const own of index.inline.get(target) ?? []) {
    for (const key of own.keys) owners.set(key, [own.id, ...own.assignments ?? []]);
  }
  return owners;
}
function styleSources(ast, definitions) {
  const index = { defs: /* @__PURE__ */ new Map(), inline: /* @__PURE__ */ new Map(), assignments: /* @__PURE__ */ new Map() };
  function visit(node) {
    indexStatement(index, node, definitions);
    node.children?.forEach(visit);
  }
  if (ast) visit(ast);
  return (id, target, classes, checked, edge = false) => {
    const dropped = droppedStyleKeys(checked, edge);
    if (!dropped.length) return [];
    const owners = propertyOwners(index, target, classes);
    return [id, ...dropped.flatMap((key) => owners.get(key) ?? [])];
  };
}

export {
  styleSources
};
