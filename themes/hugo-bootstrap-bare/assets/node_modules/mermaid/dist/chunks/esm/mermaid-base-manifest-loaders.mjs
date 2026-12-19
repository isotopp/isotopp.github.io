import "./chunk-MY6BSTRB.mjs";

// mermaid-base/src/manifest-loaders.ts
function moduleExport(module, manifest, fallback) {
  if (typeof module !== "object" || module === null || Array.isArray(module)) return module;
  const m = module;
  return manifest.export !== void 0 ? m[manifest.export] : fallback(m);
}
var entryExport = (module, manifest) => moduleExport(
  module,
  manifest,
  (m) => typeof m.id === "string" ? m : m.default ?? m.diagram ?? m.extension
);
function resolveExtension(manifest, module, checkExtension) {
  const extension = checkExtension(entryExport(module, manifest));
  if (extension.id !== manifest.id)
    throw new TypeError(
      `Extension entry has id "${extension.id}", its manifest says "${manifest.id}"`
    );
  return { extension };
}
var layoutsOf = (module, manifest) => moduleExport(module, manifest, (m) => m.default ?? m.layouts ?? m.layout);
function layoutPackage(manifest, def) {
  const label = manifest.id ?? manifest.names[0];
  if (def.detector !== void 0)
    throw new TypeError(`Layout package "${label}" must not have a detector`);
  if (manifest.config !== void 0 && def.config === void 0)
    throw new TypeError(`Layout package "${label}" needs its config fragment`);
  let pending;
  const entry = () => {
    if (!pending) {
      pending = def.load().then((m) => layoutsOf(m, manifest));
      pending.catch(() => pending = void 0);
    }
    return pending;
  };
  if (def.extension !== void 0 && manifest.config === void 0)
    throw new TypeError(`Layout package "${label}" has an extension but no "config" module`);
  return manifest.names.map((name) => ({
    name,
    ...def.config !== void 0 ? { config: def.config } : {},
    ...def.extension !== void 0 ? { extension: def.extension } : {},
    supports: manifest.supports,
    loader: async () => {
      const found = await entry();
      if (typeof found === "function") return found;
      const l = Array.isArray(found) ? found.find((x) => x?.name === name) : void 0;
      if (typeof l?.loader !== "function")
        throw new TypeError(`Layout entry of "${label}" has no layout "${name}"`);
      return l.loader();
    }
  }));
}
function resolveManifest(manifest, manifestDef, module, registry) {
  if (manifest.plugin === "extension") {
    if (manifestDef.detector !== void 0)
      throw new TypeError(`Extension "${manifest.id}" must not have a detector`);
    return resolveExtension(manifest, module, registry.checkExtension);
  }
  if (manifest.plugin === "layout") return { layouts: layoutPackage(manifest, manifestDef) };
  const { detector, loadAscii } = manifestDef;
  if (typeof detector !== "function")
    throw new TypeError(`Diagram "${manifest.id}" needs its detector function`);
  if (manifest.ascii !== void 0 && typeof loadAscii !== "function")
    throw new TypeError(`Diagram "${manifest.id}" needs loadAscii for its ascii entry`);
  return {
    diagram: registry.diagramEntry(
      {
        id: manifest.id,
        detector,
        formats: manifest.formats,
        loader: async () => {
          const plugin = entryExport(await manifestDef.load(), manifest);
          if (plugin?.id !== manifest.id)
            throw new TypeError(
              `Diagram entry has id "${String(plugin?.id)}", its manifest says "${manifest.id}"`
            );
          return plugin;
        }
      },
      false,
      manifest.ascii === void 0 || !loadAscii ? void 0 : async () => {
        const m = await loadAscii();
        return typeof m === "function" ? m : m?.ascii;
      }
    )
  };
}
export {
  resolveManifest
};
