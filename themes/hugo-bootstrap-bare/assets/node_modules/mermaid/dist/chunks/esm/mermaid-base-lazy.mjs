import {
  MermaidError,
  layoutName
} from "./chunk-MY6BSTRB.mjs";

// mermaid-base/src/lazy.ts
var states = /* @__PURE__ */ new WeakMap();
function stateOf(k) {
  let s = states.get(k);
  if (!s) {
    s = { loaded: /* @__PURE__ */ new WeakMap(), loading: /* @__PURE__ */ new WeakMap(), claims: [] };
    states.set(k, s);
  }
  return s;
}
var isLazyExtension = (e) => typeof e.load === "function";
function makeRunner(k, list, own) {
  const Ctor = k.hooks.constructor;
  const runner = new Ctor();
  for (const e of list) runner.register(e);
  if (own) runner.register(own);
  return runner;
}
function rebuild(k) {
  const s = stateOf(k);
  k.extensionList = k.registry.extensions();
  const eager = k.extensionList.filter((e) => !isLazyExtension(e));
  s.claims = [...new Set(k.extensionList.flatMap((e) => e.claims ?? []))];
  const runner = makeRunner(k, eager);
  runner.claims = () => s.claims;
  k.hooks = runner;
  k.layoutRunners.clear();
}
function requestOf(k, a, ascii, s) {
  const { parse, config } = a.prepared;
  const { plugin } = a;
  return {
    iconPacks: k.iconPacks,
    config,
    format: ascii ? "ascii" : "svg",
    diagram: plugin.id,
    source: a.source,
    deterministic: s.options.deterministic,
    labels: plugin.labels && (() => plugin.labels(parse.model)),
    icons: plugin.icons && (() => plugin.icons(parse.model)),
    ast: plugin.leanParse ? void 0 : () => a.full().ast
  };
}
function evalNeeds(e, a, req) {
  try {
    return Boolean(e.needs(a.prepared.parse, req));
  } catch (err) {
    if (err instanceof MermaidError) throw err;
    const why = err instanceof Error ? err.message : String(err);
    throw new MermaidError("INTERNAL", `Extension "${e.id}" failed in needs: ${why}`, {
      cause: err
    });
  }
}
function layoutExtensionOf(k, a, ascii) {
  if (ascii || a.plugin.layoutKind !== "graph") return void 0;
  return k.registry.layoutEntry(layoutName(a.prepared.config, a.plugin))?.extension;
}
function runnerFor(k, active, own, anyLazy) {
  if (anyLazy) return makeRunner(k, active, own);
  if (!own) return k.hooks;
  let cached = k.layoutRunners.get(own);
  if (!cached) {
    cached = makeRunner(k, active, own);
    k.layoutRunners.set(own, cached);
  }
  return cached;
}
function hooks(k, a, ascii, s) {
  const state = stateOf(k);
  const req = requestOf(k, a, ascii, s);
  const own = layoutExtensionOf(k, a, ascii);
  const active = [];
  const missing = [];
  let anyLazy = false;
  for (const e of k.extensionList) {
    if (!isLazyExtension(e)) {
      active.push(e);
      continue;
    }
    if (!evalNeeds(e, a, req)) continue;
    const p = state.loaded.get(e);
    if (p) {
      active.push(p);
      anyLazy = true;
    } else {
      const id = e.id;
      missing.push({ resource: { kind: "extension", name: id }, load: () => load(k, id) });
    }
  }
  const activeHooks = runnerFor(k, active, own, anyLazy);
  const needs = [
    ...missing,
    ...activeHooks.size === 0 ? [] : activeHooks.resources(a.prepared.parse, req)
  ];
  const dataAst = s.options.output?.dataAst ?? (!a.plugin.leanParse || activeHooks.readsAst);
  return { hooks: activeHooks, needs, dataAst };
}
function load(k, id) {
  const state = stateOf(k);
  const e = k.extensionList.find((x) => isLazyExtension(x) && x.id === id);
  if (!e || state.loaded.has(e)) return Promise.resolve();
  let p = state.loading.get(e);
  if (!p) {
    p = Promise.resolve().then(() => e.load()).then((m) => {
      const obj = m;
      const body = typeof obj?.id === "string" ? obj : obj?.default ?? obj?.extension;
      if (!body || body.id !== id)
        throw new TypeError(`Extension "${id}" resolved to "${String(body?.id)}"`);
      state.loaded.set(e, body);
    }).catch((err) => {
      if (err instanceof MermaidError) throw err;
      const why = err instanceof Error ? err.message : String(err);
      throw new MermaidError("INTERNAL", `Extension "${id}" failed to load: ${why}`, {
        cause: err
      });
    }).finally(() => void state.loading.delete(e));
    state.loading.set(e, p);
  }
  return p;
}
function provided(k, kind) {
  const state = stateOf(k);
  const loaded = [];
  for (const e of k.extensionList) {
    const body = isLazyExtension(e) ? state.loaded.get(e) : void 0;
    if (body) loaded.push(body);
  }
  return loaded.length === 0 ? [] : makeRunner(k, loaded).provided(kind);
}
async function prepare(k, a, ascii, s, base) {
  base.catch(() => void 0);
  const first = hooks(k, a, ascii, s);
  const hadMissingExt = first.needs.some((n) => n.resource.kind === "extension");
  await Promise.all([base, ...first.needs.map((n) => n.load())]);
  if (hadMissingExt) {
    const after = hooks(k, a, ascii, s);
    await Promise.all(after.needs.map((n) => n.load()));
  }
}
export {
  hooks,
  isLazyExtension,
  load,
  prepare,
  provided,
  rebuild
};
