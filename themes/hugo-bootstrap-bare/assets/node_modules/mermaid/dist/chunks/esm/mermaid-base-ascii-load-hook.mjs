import {
  cellLayout
} from "./chunk-MY6BSTRB.mjs";

// mermaid-base/src/ascii/load-hook.ts
async function loadAscii(plugin, entry, slot, layouts) {
  if (!plugin.ascii && !entry.loadAscii) return void 0;
  const loadLayout = plugin[cellLayout];
  if (loadLayout && !layouts.has(plugin)) layouts.set(plugin, await loadLayout());
  const registered = plugin.ascii?.bind(plugin) ?? slot.hook;
  if (registered || !entry.loadAscii) return registered;
  const hook = await entry.loadAscii();
  if (typeof hook !== "function")
    throw new TypeError(`The ascii entry of "${entry.id}" has no ascii function`);
  slot.hook = hook;
  return hook;
}
export {
  loadAscii
};
