// shared/src/svg/icons.ts
var PACK_NAME = /^[^\s:]+:[^\s:]+$/;
var PACK_AND_CLASS = /^(\S+)[ \t]+([^\s-]+)-(\S+)$/;
var FONT_AWESOME = /^fa[bdklrs]?$/;
var LISTED = 8;
var LONGEST = 60;
function normalizeIconName(raw) {
  const text = raw.trim();
  if (PACK_NAME.test(text)) return text;
  const m = PACK_AND_CLASS.exec(text);
  if (!m) return void 0;
  const [, pack = "", prefix, name = ""] = m;
  return prefix === pack || prefix === "fa" && FONT_AWESOME.test(pack) ? `${pack}:${name}` : void 0;
}
function formatMissingIcons(missing) {
  const quoted = missing.slice(0, LISTED).map((r) => JSON.stringify(r.trim().slice(0, LONGEST))).join(", ");
  const more = missing.length > LISTED ? ` and ${String(missing.length - LISTED)} more` : "";
  return `${quoted}${more}`;
}
function warnIconsNotRendered(missing, code, diag, message) {
  const warning = { code, message: message(formatMissingIcons(missing)) };
  if (diag.inline) diag.inline.warn(warning);
  else diag.warn(warning);
}

export {
  normalizeIconName,
  warnIconsNotRendered
};
