import {
  entityAt
} from "./chunk-VWTZUDWZ.mjs";

// core/src/parser-kit/support.ts
function decodePlaceholders(text) {
  if (!text.includes("\uFB02") && !text.includes("\xB6\xDF")) return text;
  return text.replace(
    /ﬂ°(?!°)(\w+)¶ß/g,
    (all, name) => entityAt(`&${name};`, 0) ? all : `#${name};`
  ).replace(/ﬂ°°/g, "&#").replace(/ﬂ°/g, "&").replace(/¶ß/g, ";");
}
var ampEntities = (text) => text.includes("#") ? text.replace(/#(\w+);/g, (all, name) => {
  const ref = /^\d+$/.test(name) ? `&#${name};` : `&${name};`;
  return ref[1] === "#" || entityAt(ref, 0) ? ref : all;
}) : text;

export {
  decodePlaceholders,
  ampEntities
};
