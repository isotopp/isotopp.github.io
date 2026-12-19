import {
  ASCII_MAX,
  AT,
  BLEND_MODES,
  COLON,
  CR,
  DEFAULT_SCHEMES,
  DQUOTE,
  Diagnostics,
  EQUALS,
  GT,
  HASH,
  HIGH_SURROGATE_FIRST,
  HIGH_SURROGATE_LAST,
  INLINE_LIMIT,
  LBRACE,
  LF,
  LINK_TARGETS,
  LOW_SURROGATE_FIRST,
  LOW_SURROGATE_LAST,
  MAX_BOXES,
  PERCENT,
  PLACEHOLDER,
  PROPERTIES,
  RBRACE,
  RE_LENGTH,
  RE_MARKUP,
  RE_NETWORK_PATH,
  RE_NUMBER,
  RE_SCHEME,
  SEMI,
  SLICE,
  SMALLER,
  SPACE,
  Style,
  UNITS,
  checkColor,
  checkCssColor,
  checkLength,
  declarationValue,
  decodePercent,
  fontFamilyValue,
  glyphEnd,
  isBlank,
  isDigit,
  isImageDataUrl,
  isSafeStyleValue,
  isSpace,
  isWord,
  px,
  reducedMotionStyle,
  styleScope,
  styleText,
  themeStyleSheet,
  unitsWidth
} from "./chunk-MY6BSTRB.mjs";

// core/src/text/entities.ts
var NAMED = {
  // HTML's legacy names, which it also reads without `;` (D709): `LEGACY` takes the first 20.
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: "\xA0",
  shy: "\xAD",
  copy: "\xA9",
  reg: "\xAE",
  deg: "\xB0",
  plusmn: "\xB1",
  times: "\xD7",
  divide: "\xF7",
  middot: "\xB7",
  sect: "\xA7",
  para: "\xB6",
  pound: "\xA3",
  yen: "\xA5",
  cent: "\xA2",
  laquo: "\xAB",
  raquo: "\xBB",
  apos: "'",
  trade: "\u2122",
  bull: "\u2022",
  hellip: "\u2026",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  euro: "\u20AC",
  larr: "\u2190",
  rarr: "\u2192",
  uarr: "\u2191",
  darr: "\u2193",
  harr: "\u2194",
  rArr: "\u21D2",
  lArr: "\u21D0",
  hArr: "\u21D4",
  ne: "\u2260",
  le: "\u2264",
  ge: "\u2265",
  infin: "\u221E",
  check: "\u2713",
  hearts: "\u2665",
  // ASCII punctuation, which authors write as `#name;` to keep it away from the syntax (#396).
  colon: ":",
  semi: ";",
  vert: "|",
  verbar: "|",
  lpar: "(",
  rpar: ")",
  lsqb: "[",
  rsqb: "]",
  lcub: "{",
  rcub: "}",
  num: "#",
  excl: "!",
  quest: "?",
  commat: "@",
  equals: "=",
  plus: "+",
  comma: ",",
  period: ".",
  sol: "/",
  bsol: "\\",
  grave: "`",
  lowbar: "_",
  percnt: "%",
  dollar: "$",
  ast: "*"
};
var LEGACY = new Set(Object.keys(NAMED).slice(0, 20));
var RE_ENTITY = /&(?:#(\d+)|#[xX]([\da-fA-F]+)|([A-Za-z][A-Za-z\d]*))(;?)/y;
function entityAt(source, at, xml) {
  RE_ENTITY.lastIndex = at;
  const m = RE_ENTITY.exec(source);
  if (!m || xml && !m[4]) return void 0;
  const [all, dec, hex, name, semi] = m;
  if (name !== void 0) return namedAt(name, all.length, semi !== "", xml);
  return [numeric(dec !== void 0 ? parseInt(dec, 10) : parseInt(hex, 16)), all.length];
}
function namedAt(name, length, semi, xml) {
  if (semi && Object.hasOwn(NAMED, name)) return [NAMED[name], length];
  for (let n = xml ? 0 : name.length; n > 1; n--) {
    const legacy = name.slice(0, n);
    if (LEGACY.has(legacy)) return [NAMED[legacy], n + 1];
  }
  return void 0;
}
var numeric = (code) => String.fromCodePoint(
  code > 0 && code <= 1114111 && (code < 55296 || code > 57343) ? code : 65533
);
function decode(text, xml) {
  return text.replace(/&[#\w]+;?/g, (all) => {
    const entity = entityAt(all, 0, xml);
    return entity ? entity[0] + all.slice(entity[1]) : all;
  });
}
function decodeEntities(text) {
  return decode(text, false);
}
function decodeXmlEntities(text) {
  return decode(text, true);
}

// core/src/text/formatting-tag.ts
var TAG_STYLE = {
  b: 1,
  strong: 1,
  i: 2,
  em: 2,
  sub: 8,
  sup: 16,
  u: 32,
  ins: 32,
  s: 64,
  strike: 64,
  del: 64
};
var RE_TAG = new RegExp(
  `<(\\/?)(br|${Object.keys(TAG_STYLE).join("|")})(?:\\s[^<>]*)?\\/?>`,
  "iy"
);
function formattingTagAt(source, at) {
  RE_TAG.lastIndex = at;
  return RE_TAG.exec(source);
}

// core/src/svg/url.ts
var RE_CTRL = /[\u0000-\u001f\u007f-\u009f\u2000-\u200d\ufeff\ud800-\udfff\ufffe\uffff]/gu;
var RE_NUMERIC_ENTITY = /&#(?:[xX]([0-9a-fA-F]{1,8})|(\d{1,10}));?/g;
var RE_NAMED_ENTITY = /&([a-zA-Z]{2,8});/g;
var NAMED2 = {
  colon: ":",
  Tab: "	",
  NewLine: "\n",
  sol: "/",
  bsol: "\\",
  period: ".",
  num: "#",
  quest: "?",
  percnt: "%",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\xA0"
};
var RE_MERMAID_ENTITY = /#(?:([a-zA-Z]{2,8})|(\d{1,10}));/g;
var RE_WS_ESCAPE = /(?:\\|%5[cC])(?:%(?:6[eE]|72|74)|[nrt])/g;
function codePoint(n) {
  return n > 0 && n <= 1114111 ? String.fromCodePoint(n) : "";
}
function decodeOnce(text, mermaid) {
  let out = text.replace(
    RE_NUMERIC_ENTITY,
    (_m, hex, dec) => codePoint(hex === void 0 ? Number(dec) : parseInt(hex, 16))
  ).replace(RE_NAMED_ENTITY, (m, name) => NAMED2[name] ?? m);
  if (mermaid) {
    out = out.replace(
      RE_MERMAID_ENTITY,
      (m, name, dec) => name === void 0 ? codePoint(Number(dec)) : NAMED2[name] ?? m
    );
  }
  return out.replace(RE_CTRL, "").replace(RE_WS_ESCAPE, "");
}
function unwrap(url, deep) {
  let out = (deep ? decodePercent(url) : url).replace(RE_CTRL, "").trim();
  for (let round = 0; round < 32; round++) {
    let next = decodeOnce(out, deep).trim();
    if (deep) next = decodePercent(next);
    if (next === out) return out;
    out = next;
  }
  return void 0;
}
var RE_FORBIDDEN_SCHEME = /^(?:javascript|vbscript|data|file)$/i;
function allowed(url, schemes) {
  if (RE_NETWORK_PATH.test(url) || RE_MARKUP.test(url)) return false;
  const scheme = RE_SCHEME.exec(url);
  if (scheme === null) return true;
  const s = scheme[1].toLowerCase();
  return !RE_FORBIDDEN_SCHEME.test(s) && schemes.includes(s);
}
function checkUrl(url, options) {
  const stricter = options.securityLevel === "stricter";
  const schemes = stricter ? [] : (options.linkSchemes ?? DEFAULT_SCHEMES).filter((s) => !RE_FORBIDDEN_SCHEME.test(s));
  const kept = typeof url === "string" ? unwrap(url, false) : void 0;
  const decoded = typeof url === "string" ? unwrap(url, true) : void 0;
  if (kept && decoded !== void 0 && allowed(kept, schemes) && allowed(decoded, schemes)) {
    return kept;
  }
  options.warn?.({
    code: "URL_REFUSED",
    message: `The link ${JSON.stringify(String(url).slice(0, 200))} was removed: ${stricter || schemes.length === 0 ? "only relative links are allowed" : `only ${schemes.join(", ")} and relative links are allowed`}.`
  });
  return void 0;
}
function checkImageUrl(url, options) {
  const stricter = options.securityLevel === "stricter";
  const schemes = stricter ? [] : ["http", "https"];
  const kept = typeof url === "string" ? unwrap(url, false) : void 0;
  const decoded = typeof url === "string" ? unwrap(url, true) : void 0;
  if (kept && decoded !== void 0) {
    if (isImageDataUrl(kept) && isImageDataUrl(decoded)) return kept;
    if (allowed(kept, schemes) && allowed(decoded, schemes)) return kept;
  }
  options.warn?.({
    code: "URL_REFUSED",
    message: `The image ${JSON.stringify(String(url).slice(0, 200))} was removed: ${stricter ? "only relative and data:image sources are allowed" : "only http, https, relative and data:image (png, jpeg, gif, webp) sources are allowed"}.`
  });
  return void 0;
}
function checkLinkTarget(target, warn) {
  if (target === void 0 || target === "") return void 0;
  if (LINK_TARGETS.has(target)) return target;
  warn?.({
    code: "LINK_TARGET_DROPPED",
    message: `Link target ${JSON.stringify(target.slice(0, 100))} was dropped: use _self, _blank, _parent or _top.`
  });
  return void 0;
}

// core/src/text/link-label.ts
var RE_ESCAPABLE = /[!-/:-@[-`{-~]/;
var RE_ATTR = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`]+)))?/g;
var RE_A_OPEN = /<a(?=[\s>])/iy;
var RE_A_CLOSE = /<\/a\s*>/iy;
var RE_HTML_TAG = /<[a-zA-Z][\w:-]*(?=[\s/>])/y;
var MAX_PARENS = 32;
var ASCII_LINK = {
  code: "ASCII_DROPPED",
  feature: "link",
  message: "Text output has no links (<a>): shown as plain text."
};
function linkContext(inline2) {
  return inline2?.link ? { cfg: inline2.link, warn: inline2.warn, open: false, used: false } : void 0;
}
function nestedLinkWarn(ctx, hasProviderBoxes = false) {
  const warn = ctx?.used || hasProviderBoxes ? ctx?.warn : void 0;
  return warn && (() => warn({
    code: "NESTED_LINK",
    message: "Inline label link was flattened inside an enclosing node link."
  }));
}
function tagEnd(source, at, bodyStart, marks, stopAt) {
  if (at >= (marks.lastGt ??= source.lastIndexOf(">"))) return -1;
  let quote = "";
  for (let i = bodyStart; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i + 1;
    } else if (ch === "<" || ch === stopAt) {
      return -1;
    }
  }
  return -1;
}
function parseTagAttrs(body) {
  const attrs = /* @__PURE__ */ Object.create(null);
  for (const m of body.matchAll(RE_ATTR)) {
    const raw = m[2] ?? m[3] ?? m[4];
    if (raw !== void 0) attrs[m[1].toLowerCase()] ??= raw;
  }
  return attrs;
}
function resolveLink(href, target, title, ctx) {
  const raw = href?.trim();
  if (!raw) return void 0;
  if (ctx.cfg.ascii) {
    ctx.warn?.(ASCII_LINK);
    return void 0;
  }
  const safe = checkUrl(raw, { ...ctx.cfg, warn: ctx.warn });
  if (!safe) return void 0;
  const t = checkLinkTarget(target?.trim(), ctx.warn) ?? "_blank";
  ctx.used = true;
  return title ? { href: safe, target: t, title } : { href: safe, target: t };
}
function htmlTagEnd(source, i, marks) {
  RE_HTML_TAG.lastIndex = i;
  if (!RE_HTML_TAG.test(source)) return i;
  const end = tagEnd(source, i, RE_HTML_TAG.lastIndex, marks, "]");
  return end > 0 ? end - 1 : i;
}
function skipInBracket(source, i, ch, marks) {
  if (ch === "\\") return i + 1;
  if (ch === "`") {
    const end = source.indexOf("`", i + 1);
    return end > i + 1 ? end : i;
  }
  return ch === "<" ? htmlTagEnd(source, i, marks) : i;
}
function bracketMap(source, marks) {
  const stack = [];
  const links = /* @__PURE__ */ new Map();
  const lastParen = marks.lastParen ??= source.lastIndexOf(")");
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "[") {
      stack.push(i);
    } else if (ch === "]" && stack.length > 0) {
      const open = stack.pop();
      const tail = i < lastParen && source[i + 1] === "(" ? mdLinkTail(source, i + 2) : void 0;
      if (tail) {
        links.set(open, [source.slice(open + 1, i), tail[0], tail[1], tail[2]]);
        i = tail[2] - 1;
      }
    } else {
      i = skipInBracket(source, i, ch, marks);
    }
  }
  return links;
}
function skipSpaces(source, from) {
  let i = from;
  while (source[i] === " " || source[i] === "	") i++;
  return i;
}
var escapedAt = (source, i) => source[i] === "\\" && RE_ESCAPABLE.test(source[i + 1] ?? "") ? source[i + 1] : void 0;
function scanDelimited(source, from, end, forbid) {
  let out = "";
  for (let i = from + 1; i < source.length; i++) {
    const ch = source[i];
    if (ch === end) return [out, i + 1];
    if (ch === forbid || ch === "\n" || ch === "\r") return void 0;
    const esc3 = escapedAt(source, i);
    out += esc3 ?? ch;
    if (esc3 !== void 0) i++;
  }
  return void 0;
}
function scanBareDest(source, from) {
  let dest = "";
  let depth = 0;
  let i = from;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (/\s/.test(ch) || ch === ")" && depth === 0) break;
    const esc3 = escapedAt(source, i);
    if (esc3 !== void 0) {
      dest += esc3;
      i++;
      continue;
    }
    depth += +(ch === "(") - +(ch === ")");
    if (depth > MAX_PARENS) return void 0;
    dest += ch;
  }
  return depth === 0 ? [dest, i] : void 0;
}
function mdLinkTail(source, from) {
  const s = skipSpaces(source, from);
  const dest = source[s] === "<" ? scanDelimited(source, s, ">", "<") : scanBareDest(source, s);
  if (!dest || dest[0].trim() === "") return void 0;
  const p = skipSpaces(source, dest[1]);
  const q = source[p];
  let title;
  let end = p;
  if (p > dest[1] && (q === '"' || q === "'")) {
    const t = scanDelimited(source, p, q);
    if (!t) return void 0;
    title = decodeEntities(t[0]);
    end = skipSpaces(source, t[1]);
  }
  return source[end] === ")" ? [decodeXmlEntities(dest[0]), title, end + 1] : void 0;
}
var mdLinkAt = (source, at, marks) => at < (marks.lastParen ??= source.lastIndexOf(")")) ? (marks.links ??= bracketMap(source, marks)).get(at) : void 0;
function readMdLink(source, i, marks, ctx) {
  if (!ctx || ctx.open) return void 0;
  const found = mdLinkAt(source, i, marks);
  if (!found || found[0] === "") return void 0;
  return [found[0], resolveLink(found[1], void 0, found[2], ctx), found[3]];
}
function scanAnchorAt(source, i, marks, ctx, flush) {
  if (!ctx) return 0;
  if (ctx.open) {
    RE_A_CLOSE.lastIndex = i;
    if (!RE_A_CLOSE.test(source)) return 0;
    flush();
    ctx.open = false;
    ctx.link = void 0;
    return RE_A_CLOSE.lastIndex;
  }
  RE_A_OPEN.lastIndex = i;
  const next = RE_A_OPEN.test(source) ? tagEnd(source, i, i + 2, marks) : -1;
  if (next < 0) return 0;
  const a = parseTagAttrs(source.slice(i + 2, next - 1));
  flush();
  ctx.open = true;
  ctx.link = resolveLink(
    a.href && decodeXmlEntities(a.href),
    a.target,
    a.title && decodeEntities(a.title),
    ctx
  );
  return next;
}

// core/src/text/image-label.ts
var MAX_DIM = 4e3;
var RE_IMG_START = /<img(?=[\s/>])/iy;
var RE_DIM = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/i;
var RE_DATA_HEAD = /^\s*data:(?:[^,]{0,64},)?/i;
var ASCII_IMAGE = {
  code: "ASCII_DROPPED",
  feature: "image",
  message: "Text output has no images (<img>): shown as alt text or as written."
};
function imageContext(inline2, font, metrics, boxes) {
  return inline2?.image ? { font, metrics, cfg: inline2.image, warn: inline2.warn, boxes } : void 0;
}
function parseDim(raw = "") {
  const n = Number(RE_DIM.exec(raw)?.[1]);
  return n > 0 && n <= MAX_DIM ? n : void 0;
}
function makeImageBox(raw, href, attrs, ctx) {
  const w = parseDim(attrs.width);
  const h = parseDim(attrs.height);
  const side = w ?? h ?? ctx.font.size * 5;
  const width = w ?? side;
  const height = h ?? side;
  return {
    kind: "box",
    text: raw,
    width,
    height,
    baseline: ctx.metrics.ascent + (height - ctx.metrics.lineHeight) / 2,
    node: {
      tag: "image",
      attrs: {
        href,
        width,
        height,
        preserveAspectRatio: "xMidYMid meet",
        "aria-label": attrs.alt || void 0
      },
      children: attrs.title ? [{ tag: "title", children: [attrs.title] }] : void 0
    }
  };
}
function pastDrawn(source, from, n) {
  let at = from;
  for (let drawn = 0; drawn < n && at < source.length; ) {
    const entity = source[at] === "&" ? entityAt(source, at) : void 0;
    drawn += entity ? entity[0].length : 1;
    at += entity ? entity[1] : 1;
  }
  return at;
}
function payloadOf(raw) {
  for (const m of raw.slice(0, raw.endsWith("/>") ? -2 : -1).matchAll(RE_ATTR)) {
    const value = m[2] ?? m[3] ?? m[4];
    if (value === void 0 || m[1].toLowerCase() !== "src") continue;
    const head = RE_DATA_HEAD.exec(decodeEntities(value))?.[0].length;
    if (head === void 0) return void 0;
    const at = m.index + m[0].lastIndexOf(value);
    const from = pastDrawn(raw, at, head);
    return from < at + value.length ? [from, at + value.length] : void 0;
  }
  return void 0;
}
function shortened(raw) {
  const cut2 = raw.startsWith("<") ? payloadOf(raw) : void 0;
  return cut2 ? `${raw.slice(0, cut2[0])}\u2026${raw.slice(cut2[1])}` : raw;
}
function imgFromAttrs(raw, attrs, next, ctx) {
  if (ctx.cfg.ascii) {
    ctx.warn(ASCII_IMAGE);
    return { next, text: attrs.alt || shortened(raw) };
  }
  if (ctx.boxes >= MAX_BOXES) {
    ctx.warn(INLINE_LIMIT);
    return { next, text: shortened(raw) };
  }
  const src = attrs.src?.trim();
  const href = src ? checkImageUrl(src, { ...ctx.cfg, warn: ctx.warn }) : void 0;
  if (!href) return { next, text: attrs.alt };
  ctx.boxes++;
  return { next, box: makeImageBox(raw, href, attrs, ctx) };
}
function imgTagAt(source, at, marks, ctx) {
  RE_IMG_START.lastIndex = at;
  const next = RE_IMG_START.test(source) ? tagEnd(source, at, at + 4, marks) : -1;
  if (next < 0) return void 0;
  const raw = source.slice(at, next);
  if (!ctx) {
    const cut2 = payloadOf(raw);
    return cut2 && { next: 0, cut: [at + cut2[0], at + cut2[1], next] };
  }
  const a = parseTagAttrs(raw.slice(4, raw.endsWith("/>") ? -2 : -1));
  const dec = (v) => v && decodeXmlEntities(v);
  return imgFromAttrs(
    raw,
    { src: dec(a.src), width: a.width, height: a.height, alt: dec(a.alt), title: dec(a.title) },
    next,
    ctx
  );
}
function mdImageAt(source, i, marks, img) {
  const found = img && mdLinkAt(source, i + 1, marks);
  if (!found) return void 0;
  const [label, dest, title, next] = found;
  const alt = decodeEntities(label.replace(/\\(.)/g, (m, c) => RE_ESCAPABLE.test(c) ? c : m)) || void 0;
  return imgFromAttrs(source.slice(i, next), { src: dest, alt, title }, next, img);
}

// core/src/text/label.ts
var RE_SLOW = /[<&*_`\\\n\r\t\u00ad\u200b]| {2}/;
var RE_OTHER_SPACE = /[^\S ]/;
var RE_SPACES = /[ \t]+/g;
var SHY = "\xAD";
var ZWJ = "\u200D";
var RE_SHY = /\u00ad/g;
var CJK = "\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uff60";
var CLOSE = "\u3001\u3002\uFF0C\uFF0E\uFF1A\uFF1B\uFF01\uFF1F\uFF09\uFF3D\uFF5D\u300D\u300F\u3011\u3015\u3009\u300B\u3019\u3017\u30FC\u2026\u2025\u30FB\u309D\u309E\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u308E\u30A1\u30A3\u30A5\u30A7\u30A9\u30C3\u30E3\u30E5\u30E7\u30EE,.:;!?)\\]}";
var OPEN = "\uFF08\uFF3B\uFF5B\u300C\u300E\u3010\u3014\u3008\u300A\u3018\u3016([{";
var HINT = "\\u200b\\u00ad";
var MARKS = "\\ufe00-\\ufe0f\\u0300-\\u036f";
var RE_PIECE = new RegExp(
  `\\s*(?:[${OPEN}]*[${CJK}][${MARKS}]*(?:[${CLOSE}][${MARKS}]*)*|[^\\s${CJK}${HINT}]+[${HINT}]*[${CLOSE}]*|[${HINT}]+)\\s*|\\s+`,
  "g"
);
var boxesOf = (raw, font, maxWidth, measurer, markup, { inline: spans, role, minWidth, style }) => spans?.label?.(raw, font, measurer, { maxWidth, markup, role, minWidth, style }) ?? spans?.extract(raw, font, measurer);
var { Bold, Italic, Mono, Sub, Sup, Underline, Strike } = Style;
function measuredBox([lines, indents, widths], { ascent, lineHeight }, hasBoxes, left, onNestedLink) {
  let width = 0;
  for (const w of widths) if (w > width) width = w;
  const baselines = hasBoxes ? grownBaselines(lines, ascent, lineHeight) : void 0;
  const res = {
    lines,
    indents,
    widths,
    width,
    height: baselines ? baselines.height : lines.length * lineHeight,
    lineHeight,
    baseline: ascent
  };
  if (left) res.left = true;
  if (baselines) res.baselines = baselines.at;
  if (onNestedLink) res.onNestedLink = onNestedLink;
  return res;
}
function layoutLiteralLine(text, font, maxWidth, measurer, style) {
  const wrapped = wrap([mkPiece(text, style)], font, measurer, maxWidth);
  const runs = wrapped.map((line, i) => finish(line, i < wrapped.length - 1, font, measurer));
  return measuredBox([runs, runs.map(() => 0), runs.map(lineWidth)], measurer.metrics(font));
}
function layoutLabel(raw, font, maxWidth, measurer, options = {}) {
  const metrics = measurer.metrics(font);
  const markup = options.markup ?? "plain";
  const spans = boxesOf(raw, font, maxWidth, measurer, markup, options);
  const src = spans?.source ?? raw;
  const text = src.trim();
  if (text === "") return measuredBox([[], [], []], metrics, Boolean(spans));
  const plain = spans ? void 0 : plainLabel(src, text, font, maxWidth, measurer, options);
  if (plain) return measuredBox(plain, metrics);
  const base = options.style ?? 0;
  const lines = [];
  const indents = [];
  const widths = [];
  const tags = {};
  let left = false;
  const img = imageContext(options.inline, font, metrics, spans?.boxes.length ?? 0);
  const link = linkContext(options.inline);
  const env = { markup, boxes: spans?.boxes, img, link };
  const addLine = ({ source, bullet }) => {
    const pieces = tidy(inline(source, base, tags, env));
    const indent = bullet ? measurer.width(BULLETS[0], font, base) : 0;
    const hang = bullet === void 0 ? 0 : (left = true, measurer.width(BULLETS[bullet], font, base));
    const wrapped = wrap(pieces, font, measurer, maxWidth - indent - hang, options.keepWords);
    if (bullet !== void 0)
      wrapped[0].unshift({ text: BULLETS[bullet], style: base });
    for (let i = 0; i < wrapped.length; i++) {
      const runs = finish(wrapped[i], i < wrapped.length - 1, font, measurer);
      const x = i ? indent + hang : indent;
      lines.push(runs);
      indents.push(x);
      widths.push(x + lineWidth(runs));
    }
  };
  for (const l of markup === "markdown" ? markdownLines(src) : plainLines(text)) addLine(l);
  const hasBoxes = Boolean(spans ?? img?.boxes);
  const warn = nestedLinkWarn(link, Boolean(spans));
  return measuredBox([lines, indents, widths], metrics, hasBoxes, left, warn);
}
var RE_MARKED_EMPHASIS = /[<&*_\u00ad\u200b]/;
var RE_MARKED_PLAIN = /[<&\u00ad\u200b]/;
function cleanPlain(text, markup) {
  if (markup === "markdown") return void 0;
  const marked = markup === "emphasis" ? RE_MARKED_EMPHASIS : RE_MARKED_PLAIN;
  const out = [];
  for (const raw of sourceLines(text)) {
    let line = collapsed(raw);
    if (RE_OTHER_SPACE.test(line) || marked.test(line = line.trim())) return void 0;
    out.push(line);
  }
  return out;
}
function wrapPlainLines(lines, font, maxWidth, measurer, options) {
  if (!lines) return void 0;
  const base = options.style ?? 0;
  const out = [[], [], []];
  const emit = (t, w) => {
    out[0].push(t === "" ? [] : [run(t, base, w, font.size)]);
    out[1].push(0);
    out[2].push(w);
  };
  for (const line of lines) {
    if (line === "") emit("", 0);
    else if (!wrapPlain(line, font, maxWidth, measurer, options, emit)) return void 0;
  }
  return out;
}
var hasMdSyntax = (text) => RE_BULLET.test(text) || text.includes("](");
function plainLabel(src, text, font, maxWidth, measurer, options) {
  if (RE_SLOW.test(text)) {
    return wrapPlainLines(cleanPlain(text, options.markup), font, maxWidth, measurer, options);
  }
  const md = options.markup === "markdown";
  if (md && hasMdSyntax(text)) return void 0;
  const base = options.style ?? 0;
  const width = measurer.width(text, font, base);
  if (width <= maxWidth) return [[[run(text, base, width, font.size)]], [0], [width]];
  if (md && src !== text || RE_OTHER_SPACE.test(text)) return void 0;
  return wrapPlainLines([text], font, maxWidth, measurer, options);
}
function collapsed(line) {
  return line.includes("	") || line.includes("  ") ? line.replace(RE_SPACES, " ") : line;
}
function grownBaselines(lines, ascent, lineHeight) {
  const descent = lineHeight - ascent;
  const at = [];
  let y = 0;
  let grown = false;
  for (const line of lines) {
    let above = ascent;
    let below = descent;
    for (const r of line) {
      if (r.kind !== "box") continue;
      const box = r;
      above = Math.max(above, box.baseline);
      below = Math.max(below, box.height - box.baseline);
    }
    if (above > ascent || below > descent) grown = true;
    at.push(y + above);
    y += above + below;
  }
  return grown ? { at, height: y } : void 0;
}
var BULLETS = ["\u2022 ", "\u25E6 "];
var RE_BULLET = /^([ \t]*)[-*] +(?=\S)/;
var RE_MD_BREAK = /<br\s*\/?>|\r\n?/gi;
function sourceLines(text) {
  return text.replace(RE_MD_BREAK, "\n").split("\n");
}
function plainLines(text) {
  return sourceLines(text).map((source) => ({ source }));
}
function markdownLines(text) {
  const out = [];
  let top;
  const source = text.replace(RE_MD_BREAK, "\n").split("\n");
  let common = Infinity;
  for (const line of source) {
    if (line.trim() !== "") common = Math.min(common, line.length - line.trimStart().length);
  }
  for (const raw of source) {
    if (raw.trim() === "") continue;
    const line = raw.slice(common);
    const m = RE_BULLET.exec(line);
    if (!m) {
      out.push({ source: line });
      continue;
    }
    const indent = m[1].length;
    const nested = top !== void 0 && indent > top;
    if (!nested) top = indent;
    out.push({ source: line.slice(m[0].length), bullet: nested ? 1 : 0 });
  }
  return out;
}
var RE_WORD = /\w/;
function emphasisAt(source, i, ch, marked) {
  const double = source[i + 1] === ch;
  const len = double ? 2 : 1;
  const prev = source[i - 1] ?? " ";
  const next = source[i + len] ?? " ";
  const opening = (marked & (double ? Bold : Italic)) === 0;
  const can = opening ? next.trim() !== "" && source.includes(double ? ch + ch : ch, i + len + 1) : prev.trim() !== "";
  const intraWord = ch === "_" && RE_WORD.test(prev) && RE_WORD.test(next);
  return can && !intraWord ? len : 0;
}
var mkPiece = (text, style, link, box) => {
  const p = { text, style };
  if (box) p.box = box;
  if (link) p.link = link;
  return p;
};
function inline(source, base, tags, env, mdLink) {
  const { markup, boxes, img, link } = env;
  const markdown = markup === "markdown";
  const emphasis = markdown || markup === "emphasis";
  const out = [];
  const marks = {};
  let text = "";
  let style = base;
  let marked = 0;
  let cut2 = [0, 0, 0];
  const curLink = () => mdLink ?? link?.link;
  const boxAt = (ch) => boxes?.[ch.charCodeAt(0) - PLACEHOLDER];
  const flush = () => {
    if (text === "") return;
    out.push(mkPiece(text, style, curLink()));
    text = "";
  };
  const restyle = () => {
    let next = base | marked;
    for (const bit in tags) if (tags[bit] > 0) next |= +bit;
    if (next === style) return;
    flush();
    style = next;
  };
  const pushSource = (src, s) => {
    const active = curLink();
    let chunk = "";
    for (const ch of src) {
      const box = boxAt(ch);
      if (!box) {
        chunk += ch;
        continue;
      }
      if (chunk !== "") out.push(mkPiece(chunk, s, active));
      out.push(mkPiece(ch, s, active, box));
      chunk = "";
    }
    if (chunk !== "") out.push(mkPiece(chunk, s, active));
  };
  const emitImg = (found) => {
    if (!found) return 0;
    if (found.cut && found.cut[0] >= cut2[2]) cut2 = found.cut;
    if (found.box) {
      flush();
      out.push(mkPiece(found.box.text, style, curLink(), found.box));
    } else if (found.text) text += found.text;
    return found.next;
  };
  const scanTag = (i) => {
    const m = formattingTagAt(source, i);
    if (!m) return 0;
    const bit = TAG_STYLE[m[2].toLowerCase()];
    if (bit !== void 0) tags[bit] = Math.max(0, (tags[bit] ?? 0) + (m[1] === "/" ? -1 : 1));
    restyle();
    return i + m[0].length;
  };
  const scanMdLink = (i) => {
    const found = readMdLink(source, i, marks, link);
    if (!found || i < cut2[0] && found[2] > cut2[0]) return 0;
    flush();
    out.push(...inline(found[0], base | marked, { ...tags }, { markup, boxes, img }, found[1]));
    return found[2];
  };
  const scanPlain = (i, ch) => {
    if (ch === "&") {
      const entity = entityAt(source, i);
      if (!entity) return 0;
      text += entity[0];
      return i + entity[1];
    }
    if (ch === "\\" && markdown && RE_ESCAPABLE.test(source[i + 1] ?? "")) {
      text += source[i + 1];
      return i + 2;
    }
    return 0;
  };
  const scanMd = (i, ch) => {
    if (ch === "`") {
      const end = markdown ? source.indexOf("`", i + 1) : -1;
      if (end <= i + 1 || i < cut2[0] && end > cut2[0]) return 0;
      flush();
      pushSource(source.slice(i + 1, end), style | Mono);
      return end + 1;
    }
    const len = emphasis && (ch === "*" || ch === "_") ? emphasisAt(source, i, ch, marked) : 0;
    if (len === 0) return 0;
    marked ^= len === 2 ? Bold : Italic;
    restyle();
    return i + len;
  };
  const scanBracket = (i, ch) => {
    if (!markdown) return 0;
    if (ch === "!" && source[i + 1] === "[") {
      const next = emitImg(mdImageAt(source, i, marks, img));
      if (next > 0) return next;
      text += "![";
      return i + 2;
    }
    return ch === "[" ? scanMdLink(i) : 0;
  };
  const scanSpecial = (i, ch) => ch === "<" ? scanTag(i) || scanAnchorAt(source, i, marks, link, flush) || emitImg(imgTagAt(source, i, marks, img)) : scanBracket(i, ch) || scanPlain(i, ch) || scanMd(i, ch);
  restyle();
  for (let i = 0; i < source.length; ) {
    if (i >= cut2[0] && i < cut2[1]) {
      [text, i] = [`${text}\u2026`, cut2[1]];
      continue;
    }
    const ch = source[i];
    const box = boxAt(ch);
    if (box) {
      flush();
      out.push(mkPiece(ch, style, curLink(), box));
      i++;
      continue;
    }
    const next = scanSpecial(i, ch);
    if (next > 0) i = next;
    else {
      text += ch;
      i++;
    }
  }
  flush();
  return out;
}
function tidy(pieces) {
  const out = [];
  let space = true;
  for (const piece of pieces) {
    if (piece.box) {
      out.push(piece);
      space = false;
      continue;
    }
    let text = piece.text.replace(RE_SPACES, " ");
    if (space) text = text.replace(/^ /, "");
    if (text === "") continue;
    space = text.endsWith(" ");
    out.push(mkPiece(text, piece.style, piece.link));
  }
  const last = out[out.length - 1];
  if (last && !last.box) last.text = last.text.replace(/ $/, "");
  return out.filter((p) => p.text !== "");
}
function lineWidth(runs) {
  let w = 0;
  for (const run2 of runs) w += run2.width;
  return w;
}
var DASH_AFTER = "\u2010\u2012\u2013";
var NO_START = `\\s${HINT}"'/\\u2010-\\u2013${CLOSE}`;
var OPEN_BEFORE = `\\s<${OPEN}`;
var CURRENCY = "\u20AC\xA3\xA5\xA2\xB0\xB1\u2030";
var RE_BREAK = new RegExp(
  `(?<=[^${OPEN_BEFORE}-])-(?=[^\\d$${NO_START}-])|(?:(?<=[^${OPEN_BEFORE}])[${DASH_AFTER}]|\u2026)(?=[^-${NO_START}])|(?=[^${OPEN_BEFORE}\u2014]\u2014).|\u2014(?=[^-\u2014${NO_START}])|\\?(?=[^${NO_START}])|[!"#%&)-,.:;=>\\\\\\]|}~](?=[([{<])|\\$(?=[%${CURRENCY}])|[%${CURRENCY}](?=[$%${CURRENCY}])|[!.,:;)\\]}/](?=[${CURRENCY}\xA1\xBF])`,
  "g"
);
function breakAt(s, from, brk) {
  let at = brk;
  while (at <= from || at === from + 1 && `-${DASH_AFTER}`.includes(s[from])) {
    RE_BREAK.lastIndex = at;
    at = (RE_BREAK.exec(s)?.index ?? Infinity) + 1;
  }
  return at;
}
function lineBreaks(parts) {
  const out = [];
  for (const part of parts) {
    let brk = 0;
    for (let from = 0, to = 0; from < part.length; from = to) {
      brk = breakAt(part, from, brk);
      out.push(part.slice(from, to = brk < part.length ? brk : part.length));
    }
  }
  return out;
}
function wrap(pieces, font, measurer, max, keep = false) {
  const out = [];
  let current = [];
  let width = 0;
  const measure = (text, style) => measurer.width(text, font, style);
  const small = smallWidths(measure);
  const commit = () => {
    out.push(current);
    current = [];
    width = 0;
  };
  const shyFits = (parts, p, style) => {
    let k = p;
    while (k + 1 < parts.length && parts[k].endsWith(SHY)) k++;
    const rest = parts.slice(p, k + 1).join("").trimEnd().replace(RE_SHY, "");
    const part = parts[p];
    return width + measure(part.slice(0, -1) + "-", style) <= max || width + measure(rest, style) <= max;
  };
  const addPart = (parts, p, style, link) => {
    let part = parts[p];
    const core = part.trim();
    let leadLength = part.length;
    let coreWidth = 0;
    let trail = 0;
    if (core !== "") {
      leadLength -= part.trimStart().length;
      coreWidth = measure(core, style);
      trail = small(part.slice(leadLength + core.length), style);
    }
    let lead = small(part.slice(0, leadLength), style);
    const fits = part.endsWith(SHY) ? shyFits(parts, p, style) : width + lead + coreWidth <= max;
    if (!fits && width > 0) {
      commit();
      part = part.slice(leadLength);
      lead = 0;
    }
    if (!keep && width === 0 && lead + coreWidth > max) {
      part = split(part, style, small, max, out, link);
      width += measure(part, style);
    } else {
      width += lead + coreWidth + trail;
    }
    current.push(mkPiece(part, style, link));
  };
  for (const piece of pieces) {
    if (piece.box) {
      if (width > 0 && width + piece.box.width > max) commit();
      current.push(piece);
      width += piece.box.width;
      continue;
    }
    const parts = lineBreaks(piece.text.match(RE_PIECE) ?? []);
    for (let p = 0; p < parts.length; p++) addPart(parts, p, piece.style, piece.link);
  }
  if (current.length > 0 || out.length === 0) commit();
  return out;
}
function smallWidths(measure) {
  const byStyle = /* @__PURE__ */ new Map();
  return (text, style) => {
    if (text === "") return 0;
    let widths = byStyle.get(style);
    if (!widths) byStyle.set(style, widths = /* @__PURE__ */ new Map());
    let w = widths.get(text);
    if (w === void 0) widths.set(text, w = measure(text, style));
    return w;
  };
}
function split(part, style, charWidth, max, out, link) {
  let chunk = "";
  let chunkWidth = 0;
  let prev = "";
  for (let i = 0, end = 0; i < part.length; i = end) {
    const ch = part.slice(i, end = glyphEnd(part, i));
    const w = charWidth(ch, style);
    const joined = chunk === "" || prev.endsWith(ZWJ) || w === 0 || ch.trim() === "";
    if (!joined && chunkWidth + w > max) {
      out.push([mkPiece(chunk, style, link)]);
      chunk = "";
      chunkWidth = 0;
    }
    chunk += ch;
    chunkWidth += w;
    prev = ch;
  }
  return chunk;
}
var spanWidth = (u, size, from, to, width) => unitsWidth(u, size) || width(from, to);
var mustSplit = (keep, line, coreWidth, max) => !keep && line === 0 && coreWidth > max;
var trailWidth = (has, space, style, small) => has === 0 ? 0 : space || small(" ", style);
function wrapPlain(text, font, max, measurer, options, out) {
  const style = options.style ?? 0;
  const [small, width, table] = plainWidths(text, font, style, measurer);
  const size = table.size(font, style);
  const spaceUnits = table.units(" ", 0, 1, font, style);
  const space = unitsWidth(spaceUnits, size);
  const emit = (from, to) => out(text.slice(from, to), width(from, to));
  let line = 0;
  let start = 0;
  let end = 0;
  let units = 0;
  let gap = 0;
  let part = 0;
  let brk = 0;
  let i = 0;
  while (i < text.length) {
    if (i >= part) part = pieceEnd(text, i);
    brk = breakAt(text, i, brk);
    const next = brk < part ? brk : part;
    const core = next - Number(text.charCodeAt(next - 1) === SPACE);
    const coreUnits = table.units(text, i, core, font, style);
    const coreWidth = spanWidth(coreUnits, size, i, core, width);
    if (!(line + coreWidth <= max) && line > 0) {
      out(text.slice(start, end), spanWidth(units, size, start, end, width));
      start = i;
      line = 0;
      units = 0;
      gap = 0;
    }
    if (mustSplit(options.keepWords, line, coreWidth, max)) {
      if (end > start) return false;
      start = splitWord(text.slice(i, next), i, style, small, max, emit);
      line = width(start, next);
      units = table.units(text, start, core, font, style);
    } else {
      units += gap + coreUnits;
      line += coreWidth + trailWidth(next - core, space, style, small);
    }
    gap = (next - core) * spaceUnits;
    end = core;
    i = next;
  }
  out(text.slice(start, end), spanWidth(units, size, start, end, width));
  return true;
}
var NO_UNITS = { units: () => 0, size: () => 0 };
function plainWidths(text, font, style, measurer) {
  const m = measurer;
  const slice = m[SLICE];
  const units = m[UNITS] ?? NO_UNITS;
  if (slice) {
    return [
      (t, s) => slice(t, 0, t.length, font, s),
      (from, to) => slice(text, from, to, font, style),
      units
    ];
  }
  return [
    smallWidths((t, s) => measurer.width(t, font, s)),
    (from, to) => measurer.width(text.slice(from, to), font, style),
    units
  ];
}
function pieceEnd(text, at) {
  RE_PIECE.lastIndex = at;
  RE_PIECE.test(text);
  return RE_PIECE.lastIndex;
}
function splitWord(word, from, style, small, max, emit) {
  const full = [];
  const rest = from + word.length - split(word, style, small, max, full).length;
  let at = from;
  for (const [chunk] of full) emit(at, at += chunk.text.length);
  return rest;
}
function mergePieces(line) {
  const merged = [];
  for (const piece of line) {
    const last = merged[merged.length - 1];
    if (last && !last.box && !piece.box && last.style === piece.style && last.link === piece.link)
      last.text += piece.text;
    else merged.push({ ...piece });
  }
  return merged;
}
function trimEnds(pieces, broken) {
  const first = pieces[0];
  if (first && !first.box) first.text = first.text.trimStart();
  const last = pieces[pieces.length - 1];
  if (last && !last.box) {
    last.text = last.text.trimEnd();
    if (broken && last.text.endsWith(SHY)) last.text = last.text.slice(0, -1) + "-";
  }
}
function finish(line, broken, font, measurer) {
  const merged = mergePieces(line);
  trimEnds(merged, broken);
  const runs = [];
  let shift = 0;
  for (const piece of merged) {
    if (piece.box) {
      runs.push({ ...piece.box, style: piece.style, ...piece.link && { link: piece.link } });
      shift = 0;
      continue;
    }
    const text = piece.text.replace(RE_SHY, "");
    if (text === "") continue;
    runs.push(
      run(text, piece.style, measurer.width(text, font, piece.style), font.size, shift, piece.link)
    );
    shift = shiftOf(piece.style);
  }
  return runs;
}
var MONO = "monospace";
function shiftOf(style) {
  if (style & Sup) return -0.4;
  return style & Sub ? 0.3 : 0;
}
function runAttrs(style, size, from) {
  const shift = shiftOf(style);
  if (!(style & (Mono | Sub | Sup)) && shift === from) return void 0;
  const attrs = {};
  if (style & Mono) attrs["font-family"] = MONO;
  if (style & (Sub | Sup)) attrs["font-size"] = size / SMALLER;
  if (shift !== from) attrs.dy = (shift - from) * size;
  return attrs;
}
function run(text, style, width, size, from = 0, link) {
  const r = { text, style, width };
  if (style & Bold) r.bold = true;
  if (style & Italic) r.italic = true;
  if (style & Underline) r.underline = true;
  if (style & Strike) r.strike = true;
  const attrs = runAttrs(style, size, from);
  if (attrs) r.attrs = attrs;
  if (link) r.link = link;
  return r;
}

// core/src/text/font-size.ts
var SIZE_KEYWORDS = {
  "xx-small": 9,
  "x-small": 10,
  small: 13,
  medium: 16,
  large: 18,
  "x-large": 24,
  "xx-large": 32
};
var PX_PER = {
  "": 1,
  px: 1,
  pt: 4 / 3,
  pc: 16,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  rem: 16
};
var RELATIVE = { em: 1, ex: 0.5, ch: 0.5, "%": 0.01 };
var RE_FONT_SIZE = /^(\d+(?:\.\d+)?|\.\d+)([a-z%]*)$/i;
function fontSizePx(value, base) {
  if (typeof value !== "string" && typeof value !== "number") return void 0;
  const v = String(value).trim().toLowerCase();
  if (v === "smaller") return base / 1.2;
  if (v === "larger") return base * 1.2;
  if (SIZE_KEYWORDS[v] !== void 0) return SIZE_KEYWORDS[v];
  const m = RE_FONT_SIZE.exec(v);
  if (!m) return void 0;
  const n = Number(m[1]);
  const unit = m[2] ?? "";
  if (PX_PER[unit] !== void 0) return n * PX_PER[unit];
  if (RELATIVE[unit] !== void 0) return n * RELATIVE[unit] * base;
  return void 0;
}

// core/src/text/label-source.ts
var RE_QUOTED_MARKDOWN = /^"`([^`]*)`"$/;
var RE_WRITTEN_BREAK = /\$\$[\s\S]*?\$\$|\\n/gi;
var RE_BLANK_LINES = /\n\s*\n/g;
var RE_BR = /^<br\s*\/?>$/i;
var RE_READ = /[`\\\n]/;
var RE_END = /[\0- >]/;
function withoutEndBreaks(text) {
  for (let end = text.length; ; ) {
    while (text[end - 1] <= " ") end--;
    const open = text.lastIndexOf("<", end - 1);
    if (!RE_BR.test(text.slice(open, end))) return text.slice(0, end);
    end = open;
  }
}
function labelSource(label, options, config) {
  const read = RE_READ.test(label) || RE_END.test(label.slice(-1));
  const quoted = options?.markdown || !read ? void 0 : RE_QUOTED_MARKDOWN.exec(label.trim())?.[1];
  return {
    // Blank lines between written lines go.
    text: read ? withoutEndBreaks(
      (quoted ?? label).replace(RE_WRITTEN_BREAK, (m) => m[2] ? m : "<br>").replace(RE_BLANK_LINES, "\n")
    ) : label,
    markup: options?.markdown || quoted !== void 0 || config?.markdownAlwaysOn ? "markdown" : "plain"
  };
}

// core/src/svg/declarations.ts
var FONT_SIZES = /* @__PURE__ */ new Set([
  "xx-small",
  "x-small",
  "small",
  "medium",
  "large",
  "x-large",
  "xx-large",
  "smaller",
  "larger"
]);
var WEIGHTS = /* @__PURE__ */ new Set([
  "normal",
  "bold",
  "bolder",
  "lighter",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900"
]);
var DECORATIONS = /* @__PURE__ */ new Set(["none", "underline", "overline", "line-through"]);
var oneOf = (set) => (_v, lower) => set.has(lower) ? lower : void 0;
var FONT_STYLES = /* @__PURE__ */ new Set(["normal", "italic", "oblique"]);
var LINE_CAPS = /* @__PURE__ */ new Set(["butt", "round", "square"]);
var LINE_JOINS = /* @__PURE__ */ new Set(["miter", "round", "bevel"]);
var VALUE_CHECKS = {
  blend: oneOf(BLEND_MODES),
  color: checkCssColor,
  length: checkLength,
  size: (v, lower) => FONT_SIZES.has(lower) ? lower : checkLength(v),
  spacing: (v, lower) => lower === "normal" ? lower : checkLength(v),
  opacity: (v) => RE_NUMBER.test(v) ? v : void 0,
  dash: (v, lower) => {
    if (lower === "none") return lower;
    const parts = v.split(/[\s,]+/).filter((p) => p !== "");
    return parts.length > 0 && parts.length <= 32 && parts.every((p) => RE_LENGTH.test(p)) ? parts.join(" ") : void 0;
  },
  weight: oneOf(WEIGHTS),
  fontStyle: oneOf(FONT_STYLES),
  family: fontFamilyValue,
  decoration: (_v, lower) => {
    const words = lower.split(/\s+/);
    return words.length <= 3 && words.every((w) => DECORATIONS.has(w)) ? words.join(" ") : void 0;
  },
  cap: oneOf(LINE_CAPS),
  join: oneOf(LINE_JOINS)
};
function checkValue(kind, v) {
  return VALUE_CHECKS[kind](v, v.toLowerCase());
}
var EMPTY = Object.freeze({ shape: Object.freeze({}), text: Object.freeze({}) });
function openParen(s) {
  let depth = 0;
  for (const c of s) {
    if (c === "(") depth++;
    else if (c === ")" && depth > 0) depth--;
  }
  return depth > 0;
}
function joinStyle(declarations) {
  if (declarations.length < 2) return declarations;
  const out = [];
  for (const piece of declarations) {
    const prev = out.at(-1);
    if (prev !== void 0 && !piece.includes(":") && piece.trim() !== "" && (openParen(prev) || /^\s*font-family\s*:/i.test(prev))) {
      out[out.length - 1] = prev.trimEnd() + ", " + piece.trim();
    } else out.push(piece);
  }
  return out;
}
function setProperty(shape, text, prop, value, target) {
  if (target === "style") {
    shape.style = prop + ":" + value;
    return;
  }
  if (target !== "text") shape[prop] = value;
  if (target !== "shape") text[prop === "color" ? "fill" : prop] = value;
}
function applyDeclaration(decl, shape, text, warn) {
  const at = decl.indexOf(":");
  const prop = (at < 0 ? decl : decl.slice(0, at)).trim().toLowerCase();
  if (prop === "") return false;
  const entry = Object.hasOwn(PROPERTIES, prop) ? PROPERTIES[prop] : void 0;
  if (entry === void 0 || at < 0) {
    warn?.({
      code: "STYLE_PROPERTY_DROPPED",
      message: `Style property ${JSON.stringify(prop.slice(0, 60))} is not supported and was dropped.`
    });
    return false;
  }
  const raw = declarationValue(decl.slice(at + 1));
  const value = isSafeStyleValue(raw) ? checkValue(entry[0], raw) : void 0;
  if (value === void 0) {
    warn?.({
      code: "STYLE_VALUE_DROPPED",
      message: `Value ${JSON.stringify(raw.slice(0, 60))} for ${prop} is not allowed and was dropped.`
    });
    return false;
  }
  setProperty(shape, text, prop, value, entry[1]);
  return true;
}
function checkStyle(declarations, warn, joined) {
  if (declarations.length === 0) return EMPTY;
  const shape = {};
  const text = {};
  let any = false;
  for (const decl of joined ? declarations : joinStyle(declarations)) {
    if (applyDeclaration(decl, shape, text, warn)) any = true;
  }
  return any ? { shape, text } : EMPTY;
}

// core/src/text/markdown-warning.ts
var MARKDOWN_NOT_READ = {
  code: "MARKDOWN_NOT_READ",
  message: 'Markdown is read only in "`\u2026`" or with markdownAlwaysOn: true.'
};
var HTML_NOT_RENDERED = {
  code: "HTML_NOT_RENDERED",
  message: "HTML in labels is not rendered without an HTML labels extension (for <img>, set imageLabels: true): tags are shown as written."
};
var RE_PAIR = /\$\$[\s\S]*?\$\$|`[^`]*`|(?<!\w)(\*\*?|__?)[^\s*_][^\n]*?(?<![\s*_])\1(?!\.?\w)/g;
var hasPair = (text) => (text.includes("*") || text.includes("_")) && (text.match(RE_PAIR)?.some((m) => m > "%" && m < "`") ?? false);
var RE_BR2 = /<br\s*\/?>/iy;
var RE_BR_OR_NL = /<br\s*\/?>|[\r\n]/i;
var RE_NL = /[\r\n]/;
var RE_WORD2 = /\w/;
var RE_LINK_DEST = /^(?:mailto:\S|[^:/?#\s]+:\/\/)|[./#]/i;
function mathEnd(text, i, ch) {
  if (ch !== "$" || text[i + 1] !== "$") return -1;
  const end = text.indexOf("$$", i + 2);
  return end >= 0 ? end + 2 : -1;
}
function codeEnd(text, i, ch) {
  if (ch !== "`") return -1;
  const end = text.indexOf("`", i + 1);
  return end > i + 1 && !RE_BR_OR_NL.test(text.slice(i + 1, end)) ? end + 1 : -1;
}
function breakEnd(text, i, ch) {
  if (ch === "\r") return i + (text[i + 1] === "\n" ? 2 : 1);
  if (ch !== "<") return -1;
  RE_BR2.lastIndex = i;
  return RE_BR2.test(text) ? RE_BR2.lastIndex : -1;
}
function prepareForLinks(text) {
  let out = "";
  for (let i = 0; i < text.length; ) {
    const ch = text[i];
    if (ch === "\\" && RE_ESCAPABLE.test(text[i + 1] ?? "")) {
      out += ch + text[i + 1];
      i += 2;
      continue;
    }
    const code = codeEnd(text, i, ch);
    if (code > 0) {
      out += text.slice(i, code);
      i = code;
      continue;
    }
    const end = mathEnd(text, i, ch);
    if (end > 0) {
      out += RE_NL.test(text.slice(i, end)) ? "\n" : ".";
      i = end;
      continue;
    }
    const br = breakEnd(text, i, ch);
    if (br > 0) {
      out += "\n";
      i = br;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}
function linkCheckAt(line, i, marks, escapedBang, images) {
  const found = mdLinkAt(line, i, marks);
  if (!found) return i;
  const isImg = line[i - 1] === "!" && !escapedBang;
  const prev = isImg ? line[i - 2] : line[i - 1];
  const wordPrefix = prev !== void 0 && RE_WORD2.test(prev);
  const active = isImg ? images : found[0].trim() !== "";
  return !wordPrefix && active && RE_LINK_DEST.test(found[1]) ? -1 : found[3] - 1;
}
var skipCodeSpan = (line, i) => {
  const end = line.indexOf("`", i + 1);
  return end > i + 1 ? end : i;
};
function hasLinkInLine(line, images) {
  if (!line.includes("](")) return false;
  const marks = {};
  let escaped = -1;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && RE_ESCAPABLE.test(line[i + 1] ?? "")) escaped = ++i;
    else if (ch === "`") i = skipCodeSpan(line, i);
    else if (ch === "[") {
      const next = linkCheckAt(line, i, marks, escaped === i - 1, images);
      if (next < 0) return true;
      i = next;
    }
  }
  return false;
}
var hasLink = (raw, images) => raw.includes("](") && prepareForLinks(raw).split("\n").some((line) => hasLinkInLine(line, images));
var hasMarkdown = (text, images) => hasPair(text) || hasLink(text, images);
var HTML_ONLY_TAGS = new Set(
  "blockquote button code dd div dl dt font form h1 h2 h3 h4 h5 h6 header hr iframe input kbd label li main mark nav ol p pre script section small span style svg table tbody td th thead tr ul".split(
    " "
  )
);
var RE_HTML = /\$\$[\s\S]*?\$\$|`[^`\r\n]*`|(?<!<)<(\/?)([a-z][a-z0-9]*)(?=[\s/>])([^<>]*)>/gi;
var RE_HTML_MD = /\\[!-/:-@[-`{-~]|\$\$[\s\S]*?\$\$|`[^`\r\n]*`|(?<!<)<(\/?)([a-z][a-z0-9]*)(?=[\s/>])([^<>]*)>/gi;
function linkMetaToken(line, i, marks) {
  const ch = line[i];
  if (ch === "\\" && RE_ESCAPABLE.test(line[i + 1] ?? "")) return [line.slice(i, i + 2), i + 2];
  if (ch === "`") {
    const end = skipCodeSpan(line, i);
    return [line.slice(i, end + 1), end + 1];
  }
  if (ch === "$") {
    const end = mathEnd(line, i, ch);
    return end > 0 ? [line.slice(i, end), end] : void 0;
  }
  if (ch === "[") {
    const found = mdLinkAt(line, i, marks);
    return found ? [found[0], found[3]] : void 0;
  }
  return void 0;
}
function stripMdLinkMetaLine(line) {
  if (!line.includes("](")) return line;
  const marks = {};
  let out = "";
  for (let i = 0; i < line.length; ) {
    const tok = linkMetaToken(line, i, marks);
    if (tok) {
      out += tok[0];
      i = tok[1];
    } else {
      out += line[i++];
    }
  }
  return out;
}
var stripMdLinkMeta = (text) => text.split("\n").map(stripMdLinkMetaLine).join("\n");
function hasHtmlOnlyTag(text, markdown, images) {
  if (!text.includes("<") || !text.includes(">")) return false;
  const scan = markdown && text.includes("](") ? stripMdLinkMeta(text) : text;
  const re = markdown ? RE_HTML_MD : RE_HTML;
  re.lastIndex = 0;
  for (let m = re.exec(scan); m; m = re.exec(scan)) {
    const name = m[2];
    if (name === void 0) continue;
    const tag = name.toLowerCase();
    if (tag === "img" ? images : !HTML_ONLY_TAGS.has(tag)) continue;
    if (!m[1] && m[3] === "" && name !== tag && name !== name.toUpperCase()) continue;
    return true;
  }
  return false;
}
function readLabel(label, options, ctx) {
  const source = labelSource(label, options, ctx.config);
  const images = ctx.config.imageLabels === true;
  const warn = ctx.inline?.warn ?? ctx.warn;
  if (source.markup === "plain" && hasMarkdown(source.text, images)) warn(MARKDOWN_NOT_READ);
  if (!ctx.inline?.boxer && !ctx.inline?.link?.ascii && hasHtmlOnlyTag(source.text, source.markup === "markdown", images)) {
    warn(HTML_NOT_RENDERED);
  }
  return source;
}

// core/src/text/tags-only.ts
var tagsOnly = (inline2) => inline2 && { ...inline2, extract: () => void 0, image: void 0, link: void 0 };

// shared/src/svg/document.ts
function textElement(w, tag, text, id) {
  w.open(tag, id === void 0 ? void 0 : { id });
  w.text(text);
  w.close();
}
function writeRootStyle(w, auto, reduced, scope) {
  if (!scope) return;
  if (auto) w.styleSheet(themeStyleSheet(scope, auto.light, auto.dark, reduced));
  else if (reduced) w.styleSheet(reducedMotionStyle(scope));
}
function openSvgRoot(w, ctx, o) {
  const { theme } = ctx;
  const prefix = () => ctx.idPrefix ?? "mermaid";
  const b = o.viewBox;
  const up = (n) => Math.max(1, Math.ceil(n));
  const viewBox = "width" in b ? [b.x ?? 0, b.y ?? 0, up(b.width), up(b.height)] : b;
  const width = viewBox[2];
  const auto = theme.autoDeclarations();
  const reduced = Boolean(o.reducedMotion);
  const scope = auto || reduced ? styleScope(prefix()) : void 0;
  const { maxWidth } = o;
  const title = o.title?.trim();
  const desc = o.desc?.trim();
  const space = o.name.indexOf(" ");
  w.open("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    id: ctx.rootId,
    class: `mermaid mermaid-${o.name}`,
    viewBox,
    width: maxWidth ? "100%" : width,
    height: maxWidth ? void 0 : viewBox[3],
    role: "img",
    "aria-roledescription": o.roleDescription ?? (space < 0 ? o.name : o.name.slice(0, space)),
    "aria-labelledby": title ? `${prefix()}-title` : void 0,
    "aria-describedby": desc ? `${prefix()}-desc` : void 0,
    "data-mermaid-version": ctx.version ?? "13",
    "data-p": scope,
    style: styleText(maxWidth ? { "max-width": px(width) } : {}, theme.rootStyleText()),
    ...o.attrs
  });
  writeRootStyle(w, auto, reduced, scope);
  if (title) textElement(w, "title", title, `${prefix()}-title`);
  if (desc) textElement(w, "desc", desc, `${prefix()}-desc`);
}
function cls(names) {
  let out = "";
  for (const n of names) {
    const c = n.replace(/[^\w-]/g, "");
    if (c) out += " " + c;
  }
  return out;
}
var clickCursor = (classes) => classes.includes("clickable") ? "pointer" : void 0;
var fixedPaint = (c) => checkColor(c);
var centreX = (r) => r.x + r.width / 2;
var centreY = (r) => r.y + r.height / 2;
function paletteSlots(theme, fillBy = "order") {
  const border = theme.palette("borderColorArray");
  const bkg = theme.palette("bkgColorArray");
  return (order) => {
    if (border.length === 0) return void 0;
    const slot = order % border.length;
    return {
      id: `color-${slot}`,
      stroke: border[slot],
      fill: bkg.length > 0 ? bkg[(fillBy === "slot" ? slot : order) % bkg.length] : void 0
    };
  };
}
var EMPTY_STYLE = checkStyle([]);
function styleCache(classDefs, warn, base = []) {
  const styles = /* @__PURE__ */ new Map();
  const hasBase = base.length > 0;
  const hasDefs = classDefs.size > 0;
  const add = (decls, name) => {
    const def = classDefs.get(name);
    if (!def) return;
    for (const s of joinStyle(def)) decls.push(s.trim());
  };
  return (classes, own) => {
    const hasOwn = own !== void 0 && own.length > 0;
    if (!hasBase && !hasOwn && (!hasDefs || classes.length === 0)) return EMPTY_STYLE;
    const decls = [];
    if (hasBase) for (const name of base) add(decls, name);
    if (hasDefs) for (const name of classes) add(decls, name);
    if (hasOwn) for (const s of joinStyle(own)) decls.push(s.trim());
    if (decls.length === 0) return EMPTY_STYLE;
    const key = decls.join(";");
    let style = styles.get(key);
    if (!style) styles.set(key, style = checkStyle(decls, warn, true));
    return style;
  };
}
var ANIMATED_DASH = "9,5";
function animateEdge(w, edge) {
  if (!edge.animate && edge.animation === void 0) return false;
  w.leaf("animate", {
    attributeName: "stroke-dashoffset",
    from: 900,
    to: 0,
    dur: edge.animation === "slow" ? 50 : 20,
    repeatCount: "indefinite"
  });
  return true;
}
function placeTitle(text, width, topMargin, ctx, size) {
  const t = text?.trim();
  if (!t) return void 0;
  const font = { family: ctx.theme.value("fontFamily"), size, weight: 400 };
  const source = readLabel(t, void 0, ctx);
  const label = layoutLabel(source.text, font, Infinity, ctx.measurer, {
    ...source,
    inline: tagsOnly(ctx.inline)
  });
  return titleAt(label, width, topMargin);
}
function titleAt(label, width, topMargin) {
  return { label, x: width / 2, y: label.height / 2 - topMargin - label.baseline };
}
function titledViewBox(box, title, pad) {
  if (!title) return { width: box.width, height: box.height };
  const half = title.label.width / 2;
  const x0 = Math.floor(Math.min(0, title.x - half - pad));
  const y0 = Math.floor(Math.min(0, title.y - title.label.height / 2 - pad));
  const x1 = Math.ceil(Math.max(Math.max(1, Math.ceil(box.width)), title.x + half + pad));
  return [x0, y0, x1 - x0, Math.max(1, Math.ceil(box.height)) - y0];
}

// core/src/parser-kit/ast.ts
var NO_AST_ID = "";
function callbackArgs(id, args) {
  if (args === void 0) return [id];
  let after = 0;
  for (const c of args) if (c === '"') after++;
  const out = [];
  let from = 0;
  for (let i = 0; i <= args.length; i++) {
    const c = args[i];
    if (c === '"') after--;
    else if (i === args.length || c === "," && after % 2 === 0) {
      const item = args.slice(from, i).trim();
      out.push(item.startsWith('"') && item.endsWith('"') ? item.slice(1, -1) : item);
      from = i + 1;
    }
  }
  return out;
}
function esc2(name) {
  for (let i = 0; i < name.length; i++) {
    const c = name.charCodeAt(i);
    if (c === PERCENT || c === GT || c === AT || c === HASH) {
      return name.replace(/[%>@#]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
    }
  }
  return name;
}
function bump(seen, key) {
  const n = (seen.get(key) ?? 0) + 1;
  seen.set(key, n);
  return n;
}
function nodeId(name) {
  return `n:${esc2(name)}`;
}
var AstIds = class {
  nodes = /* @__PURE__ */ new Map();
  edges = /* @__PURE__ */ new Map();
  subgraphs = /* @__PURE__ */ new Map();
  statements = /* @__PURE__ */ new Map();
  /** `n:<name>`, then `n:<name>@2`, `@3`, … for later mentions. */
  node(name) {
    const n = bump(this.nodes, name);
    const id = nodeId(name);
    return n === 1 ? id : `${id}@${n}`;
  }
  /** `e:<from>><to>`, then `#2`, `#3`, … for parallel edges. */
  edge(from, to) {
    let ends = this.edges.get(from);
    if (!ends) this.edges.set(from, ends = /* @__PURE__ */ new Map());
    const n = bump(ends, to);
    const id = `e:${esc2(from)}>${esc2(to)}`;
    return n === 1 ? id : `${id}#${n}`;
  }
  /** `s:<id>`, then `@2`, … if the same subgraph id is opened again. */
  subgraph(name) {
    const n = bump(this.subgraphs, name);
    const id = `s:${esc2(name)}`;
    return n === 1 ? id : `${id}@${n}`;
  }
  /** `<kind>:<n>`: 1-based ordinal among the statements of `kind` with no user name. */
  statement(kind) {
    return `${kind}:${bump(this.statements, kind)}`;
  }
};

// core/src/parser-kit/tokens.ts
var Kind = {
  /** End of input. Every stream ends with exactly one, zero-width at `source.length`. */
  EOF: 0,
  /** A line break: `\n`, `\r\n` or `\r` (one token, the source is never normalised). */
  Newline: 1,
  /** `%% …` comment. Trivia: lexers emit it, parsers skip it. */
  Comment: 2,
  /** `%%{ … }%%` directive, left in place and skipped as trivia. */
  Directive: 3,
  /** Blanks between tokens, when a lexer chooses to keep them. Trivia. */
  Space: 4,
  /** Input the lexer could not match. The parser reports it. */
  Error: 5
};
var FIRST_DIAGRAM_KIND = 16;
function tokenText(tokens, i) {
  return tokens.source.slice(tokens.start[i] ?? 0, tokens.end[i] ?? 0);
}
var TokenWriter = class {
  kind;
  start;
  end;
  n = 0;
  /** `capacity` is a guess at the token count; the arrays grow past it. */
  constructor(capacity = 16) {
    const size = Math.max(4, capacity | 0);
    this.kind = new Uint16Array(size);
    this.start = new Uint32Array(size);
    this.end = new Uint32Array(size);
  }
  push(kind, start, end) {
    if (this.n === this.kind.length) this.grow();
    this.kind[this.n] = kind;
    this.start[this.n] = start;
    this.end[this.n] = end;
    this.n++;
  }
  /** Append the EOF token at `source.length` and return the finished stream. */
  finish(source) {
    this.push(Kind.EOF, source.length, source.length);
    const n = this.n;
    return {
      // Copies: a view of a small on-heap array moves its buffer off the heap, which costs more.
      kind: this.kind.slice(0, n),
      start: this.start.slice(0, n),
      end: this.end.slice(0, n),
      source,
      length: n
    };
  }
  grow() {
    const size = this.kind.length * 2;
    const kind = new Uint16Array(size);
    kind.set(this.kind);
    this.kind = kind;
    const start = new Uint32Array(size);
    start.set(this.start);
    this.start = start;
    const end = new Uint32Array(size);
    end.set(this.end);
    this.end = end;
  }
};

// core/src/parser-kit/unicode-table.ts
var UNICODE_LETTERS = "4q 0 b 0 5 0 6 m 2 u 2 cp 5 b f 4 8 0 2 0 3m 4 2 1 3 3 9 0 2 2 2 0 2 j 2 2a 2 3u 9 4d a 11 3 0 8 12 21 q 6 2 1a 16 10 1 2 2q 2 0 g 1 8 1 b 2 3 0 h 0 2 t u 2g c 0 p w a 1 5 0 6 l 5 0 a 0 4 0 o o 20 0 2 a 2g 1h 4 0 j 0 8 9 g 6 2 6 6 7 3 1 3 l 2 6 2 0 4 3 4 0 h 0 e 1 2 2 f 1 k 5 5 1 3 l 2 6 2 1 2 1 2 1 w 3 2 0 k 2 h 8 2 2 2 l 2 6 2 1 2 4 4 0 j 0 g 1 10 7 3 1 3 l 2 6 2 1 2 4 4 0 v 1 2 2 g 0 i 0 2 5 4 2 2 3 4 1 2 0 2 1 4 1 4 2 4 b n 0 1h 7 2 2 2 m 2 9 2 4 4 0 r 1 7 1 10 7 2 2 2 m 2 9 2 4 4 0 x 0 2 1 g 1 j 7 2 2 2 14 3 0 h 0 i 1 p 5 6 h 4 n 2 8 2 0 3 6 1n 1b 2 1 d 6 1n 1 2 0 3 1 2 0 3 0 7 3 2 6 2 2 2 0 2 0 3 1 2 3 2 1 a 0 3 4 2 0 m 3 x 0 1s 7 2 z s 4 38 16 l 0 h 5 5 3 4 0 4 1 8 2 5 c d 0 i 11 2 0 6 0 3 16 2 98 2 3 3 6 2 0 2 3 3 14 2 3 3 w 2 3 3 6 2 0 2 3 3 e 2 1k 2 3 3 1u 12 f h 2c d h7 3 g 2 p 6 22 m c 2 3 f h f h f c 2 2 g 1f 10 0 5 0 1w 2f 9 14 2 0 6 1x b s 1g t 3 4 c 17 m 6 1l m a 1g 2b 0 2m 1a i 6 1k t e 1 b 17 r z 16 2 b z 30 3 2 3 4 1 a 5b 1t 7p 3 5 3 11 3 5 3 7 2 0 2 0 2 0 2 u 3 1g 2 6 2 0 4 2 2 6 4 3 3 5 5 c 6 2 2 6 39 0 e 0 h c 2u 0 5 0 3 9 2 0 4 4 7 0 2 0 2 0 2 3 2 a 3 3 6 4 5 0 1h 1 22k 1a 2 1a 2 3o 7 3 4 1 d 11 2 0 6 0 3 1j 8 0 h m a 6 2 6 2 6 2 6 2 6 2 6 2 6 2 6 29 0 d2 1 17 4 6 1 5 2d 7 2 2 2h 2 3 6 14 4 2l i q 1i f e9 52t 23 g5o 1g wc 1w 19 3 7g 4 f b 1 l 1a h o 9 1x 1e 8 3 2u 3 3 2 3 d a 26 9 2 2 2 3 2 m u 1f f 1d 1r 5 4 0 f r b m q s 8 1a t 0 1d 14 o 2 2 7 l m 4 0 6 1b 2 0 4 1 3 4 3 0 2 0 p 2 3 a 8 2 d 5 3 5 3 5 a 6 2 6 42 y u 8mb d m 5 1c 6it a5 3 2x 13 6 d 4 6 0 2 9 2 c 2 4 2 0 2 1 2 1 2 2z y a2 j 1r 3 1h 15 b 39 4 2 3q 11 p 7 p c 2g 4 5 3 5 3 5 3 2";

// core/src/parser-kit/chars.ts
function charTable(...classes) {
  const table = new Uint8Array(128);
  for (const [flag, chars] of classes) {
    for (let i = 0; i < chars.length; i++) {
      const c = chars.charCodeAt(i);
      if (c > ASCII_MAX) throw new RangeError(`charTable: non-ASCII character ${chars[i]}`);
      table[c] = (table[c] ?? 0) | flag;
    }
  }
  return table;
}
function hasClass(table, code, flags) {
  return code < 128 && ((table[code] ?? 0) & flags) !== 0;
}
function isLineEnd(c) {
  return c === 10 || c === 13 || c === 8232 || c === 8233;
}
function isHex(c) {
  return isDigit(c) || c >= 65 && c <= 70 || c >= 97 && c <= 102;
}
var LETTERS = /* @__PURE__ */ unpack(UNICODE_LETTERS);
function unpack(packed) {
  const parts = packed.split(" ");
  const out = new Uint16Array(parts.length);
  let prev = 0;
  for (let i = 0; i < parts.length; i += 2) {
    const start = prev + parseInt(parts[i] ?? "", 36);
    prev = start + parseInt(parts[i + 1] ?? "", 36);
    out[i] = start;
    out[i + 1] = prev;
  }
  return out;
}
function isUnicodeLetter(c) {
  if (!(c >= 170 && c <= 65500)) return false;
  let lo = 0;
  let hi = (LETTERS.length >> 1) - 1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    if (c < (LETTERS[mid * 2] ?? 0)) hi = mid - 1;
    else if (c > (LETTERS[mid * 2 + 1] ?? 0)) lo = mid + 1;
    else return true;
  }
  return false;
}
function codePointEnd(text, i) {
  const hi = text.charCodeAt(i);
  if (hi < HIGH_SURROGATE_FIRST || hi > HIGH_SURROGATE_LAST) return i + 1;
  const lo = text.charCodeAt(i + 1);
  return lo >= LOW_SURROGATE_FIRST && lo <= LOW_SURROGATE_LAST ? i + 2 : i + 1;
}

// core/src/parser-kit/embed-block.ts
function openerBrace(text, p, end) {
  if (!text.startsWith("mermaid", p) || !isBlank(text.charCodeAt(p + 7))) return -1;
  let last = end - 1;
  while (last > p + 7 && isBlank(text.charCodeAt(last))) last--;
  if (text.charCodeAt(last) !== LBRACE) return -1;
  let id = p + 7;
  while (id < last && isBlank(text.charCodeAt(id))) id++;
  return id === last ? -1 : last;
}
function endsInBrace(text, a, e, space = isBlank) {
  let quoted = false;
  let last = -1;
  let lastQuoted = false;
  for (let j = a; j < e; j++) {
    const c = text.charCodeAt(j);
    if (c === DQUOTE) quoted = !quoted;
    if (!space(c)) {
      last = c;
      lastQuoted = quoted;
    }
  }
  return last === LBRACE && !lastQuoted;
}
function closingLine(text, s, end, space) {
  let depth = 1;
  for (let line = s; line < end; ) {
    let e = line;
    while (e < end && text.charCodeAt(e) !== LF && text.charCodeAt(e) !== CR) e++;
    let a = line;
    while (a < e && isBlank(text.charCodeAt(a))) a++;
    if (text.charCodeAt(a) === RBRACE && --depth === 0) return line;
    if (endsInBrace(text, a, e, space)) depth++;
    line = e + (text.charCodeAt(e) === CR && text.charCodeAt(e + 1) === LF ? 2 : 1);
  }
  return -1;
}

// core/src/parser-kit/expected.ts
var MAX_EXPECTED = 5;
var ExpectedTable = class {
  byKind = /* @__PURE__ */ new Map();
  groups;
  constructor(groups) {
    this.groups = groups.map(([name]) => name);
    groups.forEach(([, kinds], i) => {
      for (const k of kinds) if (!this.byKind.has(k)) this.byKind.set(k, i);
    });
  }
  /** Human names for `kinds`, deduplicated, in table order, at most {@link MAX_EXPECTED}. */
  names(kinds) {
    const hit = /* @__PURE__ */ new Set();
    for (const k of kinds) {
      const g = this.byKind.get(k);
      if (g !== void 0) hit.add(g);
    }
    return [...hit].sort((a, b) => a - b).slice(0, MAX_EXPECTED).map((g) => this.groups[g] ?? "");
  }
  /** Human name of one kind, for "got …"; `unexpected text` when it is not in the table. */
  name(kind) {
    const g = this.byKind.get(kind);
    return g === void 0 ? "unexpected text" : this.groups[g] ?? "";
  }
};

// core/src/parser-kit/cursor.ts
function kindSet(...kinds) {
  const set = new Uint8Array(Math.max(0, ...kinds) + 1);
  for (const k of kinds) set[k] = 1;
  return set;
}
function inKindSet(set, kind) {
  return set[kind] === 1;
}
var TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space);
var TokenCursor = class {
  constructor(tokens, trivia = TRIVIA) {
    this.tokens = tokens;
    this.trivia = trivia;
    this.pos = this.skip(0);
  }
  /** Index of the current token in {@link tokens}. */
  pos;
  skip(i) {
    const last = this.tokens.length - 1;
    while (i < last && this.trivia[this.tokens.kind[i] ?? 0] === 1) i++;
    return Math.min(i, last);
  }
  get kind() {
    return this.tokens.kind[this.pos] ?? Kind.EOF;
  }
  get text() {
    return tokenText(this.tokens, this.pos);
  }
  get start() {
    return this.tokens.start[this.pos] ?? 0;
  }
  get end() {
    return this.tokens.end[this.pos] ?? 0;
  }
  get range() {
    return { start: this.start, end: this.end };
  }
  /** Kind of the significant token after the current one. */
  peek() {
    return this.tokens.kind[this.skip(this.pos + 1)] ?? Kind.EOF;
  }
  /** Move to the next significant token (stays on EOF). Returns the index moved from. */
  next() {
    const from = this.pos;
    this.pos = this.skip(from + 1);
    return from;
  }
  /** Whether the significant token after the current one has `kind`. */
  peekAt(kind) {
    return this.peek() === kind;
  }
  at(kind) {
    return this.kind === kind;
  }
  /** Consume the current token if it has `kind`. */
  eat(kind) {
    if (this.kind !== kind) return false;
    this.next();
    return true;
  }
  /**
   * Tell a probe what the parser would accept here without testing each kind, e.g. what may
   * start a statement where a loop stops at the end of the text. Does nothing without one.
   */
  tested(_kinds) {
  }
  /** Recovery starts (called by `syncTo`). Does nothing without a probe. */
  recovering() {
  }
};
var ProbeCursor = class extends TokenCursor {
  constructor(tokens, probe, trivia = TRIVIA) {
    super(tokens, trivia);
    this.probe = probe;
    probe.trivia(tokens);
    this.target = probe.targetIn(tokens, 0, trivia);
  }
  /** Index of the probed token in the stream; -1 when there is none. */
  target;
  record(at, kinds) {
    if (at === this.target) this.probe.tested(kinds, this.tokens.start[at] ?? 0);
  }
  peekAt(kind) {
    this.record(this.skip(this.pos + 1), kind);
    return super.peekAt(kind);
  }
  at(kind) {
    this.record(this.pos, kind);
    return super.at(kind);
  }
  eat(kind) {
    this.record(this.pos, kind);
    return super.eat(kind);
  }
  tested(kinds) {
    this.record(this.pos, kinds);
  }
  recovering() {
    this.probe.freeze();
  }
};

// core/src/parser-kit/probe.ts
var isBlankOrLineEnd = (c) => isSpace(c) || isLineEnd(c);
var NO_KINDS = /* @__PURE__ */ new Uint8Array(0);
var Probe = class {
  /** `follow`: the diagram's kinds the cursor follows rather than extends (punctuation). */
  constructor(source, offset, follow = NO_KINDS) {
    this.source = source;
    this.follow = follow;
    let o = 0;
    if (Number.isFinite(offset)) o = Math.trunc(offset);
    else if (offset > 0) o = source.length;
    this.offset = Math.max(0, Math.min(o, source.length));
  }
  offset;
  /** Set by the lexer through {@link lexed}. */
  mode = "";
  kinds = [];
  start = -1;
  frozen = false;
  modeSet = false;
  off = false;
  // The probed index of the last view asked about. Views are immutable arrays made once per
  // lex, so the view object and its start offset identify the answer.
  view;
  viewFrom = -1;
  target = -1;
  follows(kind) {
    return kind === Kind.Newline || kind === Kind.Space || this.follow[kind] === 1;
  }
  /** Whether a token is the probed token or after it, before words are joined. */
  covers(start, end, kind) {
    const o = this.offset;
    if (end < o || start === end) return end >= o;
    const follows = this.follows(kind);
    let text = end;
    while (text > start && isBlankOrLineEnd(this.source.charCodeAt(text - 1))) text--;
    if (text > start) {
      if (text < o) return false;
      if (text === o) return !follows;
    } else if (end === o) return !follows;
    if (follows) {
      for (let i = start; i < o; i++) if (isLineEnd(this.source.charCodeAt(i))) return false;
    }
    return true;
  }
  /** Whether `[from, to)` holds a line break, or ends with a blank. */
  blankIn(from, to) {
    if (to > from && isBlankOrLineEnd(this.source.charCodeAt(to - 1))) return true;
    for (let i = from; i < to; i++) if (isLineEnd(this.source.charCodeAt(i))) return true;
    return false;
  }
  /**
   * Index of the probed token in `view`, or -1. `from` is the source offset the view was lexed
   * from (a view lexed again mid-document holds no token before it); tokens of a kind in
   * `trivia` are skipped.
   */
  targetIn(view, from = 0, trivia = NO_KINDS) {
    if (view === this.view && from === this.viewFrom) return this.target;
    this.view = view;
    this.viewFrom = from;
    this.target = -1;
    if (from > this.offset) return -1;
    const { kind, start, end } = view;
    let t = 0;
    while (t < view.length && (trivia[kind[t] ?? 0] === 1 || !this.covers(start[t] ?? 0, end[t] ?? 0, kind[t] ?? 0))) {
      t++;
    }
    if (t === view.length) return -1;
    const word = (j) => (start[j] ?? 0) < (end[j] ?? 0) && !this.follows(kind[j] ?? 0);
    if (word(t)) {
      for (let p = t - 1; p >= 0 && trivia[kind[p] ?? 0] !== 1; p--) {
        const s = start[t] ?? 0;
        if (!word(p) || end[p] !== s || isSpace(this.source.charCodeAt(s))) break;
        if (this.blankIn(start[p] ?? 0, s)) break;
        t = p;
      }
    }
    this.target = t;
    return t;
  }
  /** Whether token `i` of `view` is the probed token (see {@link targetIn}). */
  isAt(view, i, from = 0) {
    return i === this.targetIn(view, from);
  }
  /**
   * The offset is not in code (`mode`: `comment`, `directive`, `frontMatter`): nothing is
   * recorded and the lexer's mode is not taken.
   */
  outside(mode) {
    this.off = true;
    this.mode = mode;
    this.modeSet = true;
  }
  /** {@link outside} when the offset is inside a comment or directive token of `tokens`. */
  trivia(tokens) {
    const o = this.offset;
    for (let j = 0; j < tokens.length; j++) {
      const k = tokens.kind[j];
      if (k !== Kind.Comment && k !== Kind.Directive) continue;
      const end = tokens.end[j] ?? 0;
      const inside = o < end || o === end && !isLineEnd(this.source.charCodeAt(end - 1));
      if ((tokens.start[j] ?? 0) < o && inside) {
        this.outside(k === Kind.Comment ? "comment" : "directive");
        return;
      }
    }
  }
  /** The parser tests the probed token, which starts at `start`, for `kinds`. */
  tested(kinds, start) {
    if (this.frozen || this.off) return;
    if (this.start < 0) this.start = start;
    if (typeof kinds === "number") {
      if (!this.kinds.includes(kinds)) this.kinds.push(kinds);
      return;
    }
    for (const k of kinds) if (!this.kinds.includes(k)) this.kinds.push(k);
  }
  /**
   * The parser recovers from an error. Once the probed token has been tested, later tests of
   * it come from recovery and are not expectations, so recording stops. With `always`, it
   * stops even if the token was never tested: recovery went past it.
   */
  freeze(always = false) {
    if (always || this.start >= 0) this.frozen = true;
  }
  /** Forget what was recorded: the parser lexes the text around the offset again. */
  reset() {
    this.kinds = [];
    this.start = -1;
    this.frozen = false;
    if (!this.off) this.modeSet = false;
  }
  /**
   * The lexer read source `[start, end)` in `mode`. Call it for each step in order, then once
   * with the mode it ends in, at the end of the text. The mode at the offset is that of the
   * step whose text holds it, else of the first step at or after it.
   */
  lexed(start, end, mode) {
    if (this.modeSet) return;
    const o = this.offset;
    if (start >= o || end > o) {
      this.mode = mode;
      this.modeSet = true;
    }
  }
  result() {
    const o = this.offset;
    let start = this.start >= 0 && this.start < o ? this.start : o;
    while (start < o && isSpace(this.source.charCodeAt(start))) start++;
    return { offset: o, expected: [...this.kinds], mode: this.mode, prefix: { start, end: o } };
  }
};

// core/src/parser-kit/recovery.ts
function syncTo(cursor, boundaries) {
  cursor.recovering();
  const start = cursor.start;
  let end = start;
  while (cursor.kind !== Kind.EOF && boundaries[cursor.kind] !== 1) {
    end = cursor.end;
    cursor.next();
  }
  return { start, end };
}

// core/src/parser-kit/view.ts
function significantTokens(stream, trivia = TRIVIA) {
  let count = 0;
  for (let j = 0; j < stream.length; j++) if (trivia[stream.kind[j] ?? Kind.EOF] === 1) count++;
  if (count === 0) return stream;
  const n = stream.length - count;
  const kind = new Uint16Array(n);
  const start = new Uint32Array(n);
  const end = new Uint32Array(n);
  let o = 0;
  for (let j = 0; j < stream.length; j++) {
    const k = stream.kind[j] ?? Kind.EOF;
    if (trivia[k] === 1) continue;
    kind[o] = k;
    start[o] = stream.start[j] ?? 0;
    end[o] = stream.end[j] ?? 0;
    o++;
  }
  return { kind, start, end, length: n };
}
function skipTo(view, i, boundaries) {
  let j = i;
  while (j < view.length && boundaries[view.kind[j] ?? Kind.EOF] !== 1) j++;
  return j;
}

// core/src/parser-kit/result.ts
var NO_SPAN = Object.freeze({
  kind: "",
  range: Object.freeze({ start: 0, end: 0 })
});
var ParseState = class {
  diagnostics = new Diagnostics();
  symbols = [];
  statements = [];
  ids = new AstIds();
  /** A lean parse: build no AST, record no symbols or statements. */
  lean;
  /** Whether the model gets its AST ids: in a full parse always, in a lean one when asked. */
  astIds;
  open = [];
  constructor(options) {
    this.lean = options?.lean === true;
    this.astIds = !this.lean || options?.astIds === true;
  }
  /** Record an identifier occurrence. */
  symbol(name, kind, range, role) {
    if (!this.lean) this.symbols.push({ name, kind, range, role });
  }
  place(span) {
    const parent = this.open[this.open.length - 1];
    if (parent) (parent.children ??= []).push(span);
    else this.statements.push(span);
    return span;
  }
  /** Record a complete statement, inside the innermost open block if any. */
  statement(kind, range) {
    return this.lean ? NO_SPAN : this.place({ kind, range });
  }
  /** Open a block statement at `start`; statements recorded until its end nest under it. */
  beginStatement(kind, start) {
    if (this.lean) return NO_SPAN;
    const span = this.place({ kind, range: { start, end: start } });
    this.open.push(span);
    return span;
  }
  /** Close `span` (and any block left open inside it) at `end`. */
  endStatement(span, end) {
    const i = this.open.lastIndexOf(span);
    if (i < 0) return;
    for (const s of this.open.splice(i)) s.range.end = end;
  }
  /**
   * Assemble the {@link ParseResult}; the token stream is included only on request, the probe
   * result when the parse had a probe.
   */
  result(model, ast, tokens, options, probe) {
    const out = {
      model,
      ast,
      diagnostics: this.diagnostics.list,
      symbols: this.symbols,
      statements: this.statements
    };
    if (options?.keepTokens) out.tokens = tokens;
    if (probe) out.probe = probe.result();
    return out;
  }
  /** Assemble the {@link LeanParseResult} of a lean parse. */
  leanResult(model) {
    return { lean: true, model, diagnostics: this.diagnostics.list };
  }
};

// core/src/parser-kit/source-view.ts
var QUOTE = 1;
var DROP = 2;
var isNl = (c) => c === 10 || c === 13;
function sourceView(src, from, directives, options = {}) {
  let mask;
  const mark = (i, bit) => {
    mask ??= new Uint8Array(src.length);
    mask[i] = (mask[i] ?? 0) | bit;
  };
  if (options.tagQuotes !== false) markTagQuotes(src, from, mark);
  const removed = holes(src, from, directives);
  if (options.styleSemicolons !== false && mayDropSemicolons(src, from, removed.length > 0)) {
    const pre = cut(src, removed);
    const at = pre.runs ? new SourceOffsets(pre.runs) : void 0;
    markDroppedSemicolons(
      pre.text,
      from,
      (i) => at ? at.source(i) : i,
      mark,
      () => mask
    );
  }
  const m = mask;
  if (m) {
    const spans = removed.length;
    let k = 0;
    for (let i = from; i < m.length; i++) {
      if (!((m[i] ?? 0) & DROP)) continue;
      while (k < spans && (removed[k]?.end ?? 0) <= i) k++;
      const h = k < spans ? removed[k] : void 0;
      if (!h || h.start > i) removed.push({ start: i, end: i + 1, kind: "drop" });
    }
    removed.sort((a, b) => a.start - b.start);
  }
  return {
    mask,
    holes: removed,
    ...cut(src, removed),
    braceNewline: options.braceNewline === true
  };
}
function cut(src, removed) {
  if (removed.length === 0) return { text: src, runs: void 0 };
  const parts = [];
  const runs = new Uint32Array(2 * removed.length + 2);
  let n = 0;
  let length = 0;
  let at = 0;
  const keep = (to) => {
    if (to <= at) return;
    parts.push(src.slice(at, to));
    runs[n++] = length;
    runs[n++] = at;
    length += to - at;
  };
  for (const h of removed) {
    keep(h.start);
    if (h.end > at) at = h.end;
  }
  keep(src.length);
  if (n === 0) n = 2;
  return { text: parts.join(""), runs: runs.subarray(0, n) };
}
var SourceOffsets = class {
  constructor(runs, near = 0) {
    this.runs = runs;
    this.last = (runs.length >> 1) - 1;
    let hi = this.last;
    while (this.k < hi) {
      const mid = this.k + hi + 1 >> 1;
      if ((runs[2 * mid] ?? 0) <= near) this.k = mid;
      else hi = mid - 1;
    }
  }
  k = 0;
  last;
  /** The source offset of `text[i]`. */
  source(i) {
    const r = this.runs;
    let k = this.k;
    while (k < this.last && (r[2 * k + 2] ?? 0) <= i) k++;
    while (k > 0 && (r[2 * k] ?? 0) > i) k--;
    this.k = k;
    return (r[2 * k + 1] ?? 0) + i - (r[2 * k] ?? 0);
  }
};
function markTagQuotes(src, from, mark) {
  let gt = -1;
  let i = src.indexOf("<", from);
  while (i !== -1 && i + 1 < src.length) {
    if (!isWord(src.charCodeAt(i + 1))) {
      i = src.indexOf("<", i + 1);
      continue;
    }
    if (gt < i) gt = src.indexOf(">", i);
    if (gt === -1) return;
    let j = i + 1;
    while (j < gt) {
      if (src.charCodeAt(j) === EQUALS && src.charCodeAt(j + 1) === DQUOTE) {
        let close = j + 2;
        while (close < gt && src.charCodeAt(close) !== DQUOTE) close++;
        if (close >= gt) break;
        mark(j + 1, QUOTE);
        mark(close, QUOTE);
        j = close + 1;
      } else j++;
    }
    i = src.indexOf("<", gt + 1);
  }
}
var BREAKS = ["\n", "\r"];
var LINE_ENDS = ["\n", "\r", "\u2028", "\u2029"];
function lineEnds(src, chars = BREAKS) {
  const next = chars.map(() => -2);
  return (q) => {
    let min = src.length;
    for (let k = 0; k < chars.length; k++) {
      let at = next[k] ?? -1;
      if (at !== -1 && at < q) next[k] = at = src.indexOf(chars[k] ?? "", q);
      if (at !== -1 && at < min) min = at;
    }
    return min;
  };
}
function mayDropSemicolons(src, from, holed) {
  return src.includes(";", from) && (holed || src.includes("style", from) || src.includes("classDef", from));
}
function isGone(m, source, x) {
  return m !== void 0 && ((m[source(x)] ?? 0) & DROP) !== 0;
}
function findHashAfterColon(t, from, le, source, m) {
  let colon = false;
  for (let j = from; j < le; j++) {
    const c = t.charCodeAt(j);
    if (isGone(m, source, j)) continue;
    if (c === COLON) colon = true;
    else if (c === HASH && colon) return j;
    else if (isSpace(c)) colon = false;
  }
  return -1;
}
function dropLastSemicolon(t, from, le, source, mark, m) {
  const hash = findHashAfterColon(t, from, le, source, m);
  if (hash < 0) return;
  for (let j = le - 1; j > hash; j--) {
    if (t.charCodeAt(j) === SEMI && !isGone(m, source, j)) {
      mark(source(j), DROP);
      break;
    }
  }
}
function markDroppedSemicolons(t, from, source, mark, current) {
  if (!t.includes("style", from) && !t.includes("classDef", from)) return;
  const words = ["style", "classDef"];
  const next = [-2, -2];
  const lineEnd2 = lineEnds(t, LINE_ENDS);
  let ls = from;
  while (ls <= t.length) {
    const le = lineEnd2(ls);
    for (let w = 0; w < 2; w++) {
      const word = words[w] ?? "";
      if ((next[w] ?? 0) !== -1 && (next[w] ?? 0) < ls) next[w] = t.indexOf(word, ls);
      const k = next[w] ?? -1;
      if (k === -1 || k >= le) continue;
      dropLastSemicolon(t, k + word.length, le, source, mark, current());
    }
    if (le >= t.length) break;
    ls = le + (t.charCodeAt(le) === CR && t.charCodeAt(le + 1) === LF ? 2 : 1);
  }
}
function outsideDirectives(find, directives) {
  if (directives.length === 0) return find;
  let d = 0;
  return (q) => {
    for (; ; ) {
      const e = find(q);
      while (d < directives.length && (directives[d]?.end ?? 0) <= e) d++;
      const r = directives[d];
      if (!r || r.start > e) return e;
      q = r.end;
    }
  };
}
function withDirectives(comments, directives, from) {
  const all = [];
  let k = 0;
  for (const r of directives) {
    if (r.start < from) continue;
    while (k < comments.length && comments[k].end <= r.start)
      all.push(comments[k++]);
    const h = comments[k];
    if (h && h.start <= r.start && r.end <= h.end) continue;
    if (h && h.start <= r.start) all.push(comments[k++]);
    all.push({ start: r.start, end: r.end, kind: "directive" });
  }
  while (k < comments.length) all.push(comments[k++]);
  return all;
}
function commentAt(src, q, past) {
  for (q = past(q); q < src.length && isSpace(src.charCodeAt(q)); q = past(q + 1)) ;
  if (src.charCodeAt(q) !== PERCENT) return -1;
  const second = past(q + 1);
  if (src.charCodeAt(second) !== PERCENT) return -1;
  const third = past(second + 1);
  return third < src.length && src.charCodeAt(third) !== LBRACE && !isNl(src.charCodeAt(third)) ? third : -1;
}
function skipCrLf(src, e, min = 0) {
  let n = e;
  if (src.charCodeAt(n) === CR) n++;
  if (src.charCodeAt(n) === LF) n++;
  return n === e ? e + min : n;
}
function holes(src, from, directives) {
  if (directives.length === 0 && !src.includes("%%", from)) return [];
  const out = [];
  let d = 0;
  const dirAt = (i) => {
    while (d < directives.length && (directives[d]?.end ?? 0) <= i) d++;
    const r = directives[d];
    return r && r.start === i ? r : void 0;
  };
  const lineEnd2 = outsideDirectives(lineEnds(src), directives);
  const nextLine = outsideDirectives(lineEnds(src, LINE_ENDS), directives);
  const past = (i) => {
    for (let r = dirAt(i); r; r = dirAt(i)) i = r.end;
    return i;
  };
  let ls = from;
  while (ls < src.length) {
    const third = commentAt(src, ls, past);
    if (third >= 0) {
      const e2 = skipCrLf(src, lineEnd2(third));
      out.push({ start: ls, end: e2, kind: "comment" });
      ls = e2;
      continue;
    }
    const e = nextLine(ls);
    if (e >= src.length) break;
    ls = skipCrLf(src, e, 1);
  }
  return directives.length > 0 ? withDirectives(out, directives, from) : out;
}
function isSplit(view, start, end) {
  const removed = view.holes;
  const k = firstHole(view, start);
  return (removed[k]?.start ?? end) < end || k > 0 && removed[k - 1]?.end === start;
}
var LOOP_MAX = 16;
function isPlainRange(src, start, end, view) {
  const { mask, braceNewline } = view;
  if (isSplit(view, start, end) || braceNewline && src.charCodeAt(start - 1) === RBRACE)
    return false;
  if (end - start > LOOP_MAX) {
    if ((braceNewline ? /[\r#}]/ : /[\r#]/).test(src.slice(start, end))) return false;
  } else {
    for (let i = start; i < end; i++) {
      const c = src.charCodeAt(i);
      if (c === CR || c === HASH || braceNewline && c === RBRACE) return false;
    }
  }
  if (mask) {
    for (let i = start; i < end; i++) if (mask[i]) return false;
  }
  return true;
}
function cook(src, start, end, view) {
  if (isPlainRange(src, start, end, view)) return src.slice(start, end);
  const { text, mask, braceNewline } = view;
  const from = localOffset(view, start);
  const to = localOffset(view, end);
  const offsets = view.runs ? new SourceOffsets(view.runs, from) : void 0;
  let out = "";
  for (let i = from; i < to; i++) {
    const c = text.charCodeAt(i);
    let r;
    if (isQuoted(mask, offsets, i)) {
      out += "'";
    } else if (c === CR) {
      out += "\n";
      i = crEnd(text, offsets, i);
    } else if (c === HASH && (r = entityEnd(text, i, to)) > 0) {
      out += entityRef(text.slice(i + 1, r));
      i = r;
    } else if (braceNewline && (r = braceBlanks(text, i, from, to, c)) !== NO_BRACE_CASE) {
      out += braceText(c, r);
      i = r < NO_BRACE_CASE ? NO_BRACE_CASE - 1 - r : r;
    } else {
      out += text[i];
    }
  }
  return out;
}
var NO_BRACE_CASE = -1;
function isQuoted(mask, offsets, i) {
  return ((mask?.[offsets ? offsets.source(i) : i] ?? 0) & QUOTE) !== 0;
}
function crEnd(text, offsets, i) {
  return text.charCodeAt(i + 1) === LF && (!offsets || offsets.source(i + 1) === offsets.source(i) + 1) ? i + 1 : i;
}
function entityEnd(text, i, to) {
  let j = i + 1;
  while (j < to && isWord(text.charCodeAt(j))) j++;
  return j > i + 1 && j < to && text.charCodeAt(j) === SEMI ? j : -1;
}
function entityRef(name) {
  const ref = /^\d+$/.test(name) ? `&#${name};` : `&${name};`;
  return ref[1] === "#" || entityAt(ref, 0) ? ref : `#${name};`;
}
function blanksEnd(text, from, to) {
  let j = from;
  while (j < to && isSpace(text.charCodeAt(j))) j++;
  return j;
}
function lastNewline(text, from, to) {
  for (let j = to - 1; j >= from; j--) if (isNl(text.charCodeAt(j))) return j;
  return -1;
}
var braceText = (c, r) => (c === RBRACE ? "}" : "") + (r < NO_BRACE_CASE ? "\n" : "");
function braceBlanks(text, i, from, to, c) {
  const brace = c === RBRACE;
  if (!brace && (i !== from || text.charCodeAt(i - 1) !== RBRACE || !isSpace(c))) {
    return NO_BRACE_CASE;
  }
  const at = brace ? i + 1 : i;
  const j = blanksEnd(text, at, to);
  const nl = lastNewline(text, at, j);
  if (j >= text.length) return j - 1;
  if (nl >= 0) {
    const k = text.charCodeAt(nl) === CR && text.charCodeAt(nl + 1) === LF ? nl + 1 : nl;
    return NO_BRACE_CASE - 1 - k;
  }
  return NO_BRACE_CASE;
}
function localOffset(view, at) {
  const r = view.runs;
  if (!r) return at;
  let lo = 0;
  let hi = (r.length >> 1) - 1;
  while (lo < hi) {
    const mid = lo + hi + 1 >> 1;
    if ((r[2 * mid + 1] ?? 0) <= at) lo = mid;
    else hi = mid - 1;
  }
  const t = r[2 * lo] ?? 0;
  const s = r[2 * lo + 1] ?? 0;
  if (at < s) return t;
  const end = 2 * lo + 2 < r.length ? r[2 * lo + 2] ?? 0 : view.text.length;
  return Math.min(t + at - s, end);
}
function firstHole(view, at) {
  const hs = view.holes;
  let lo = 0;
  let hi = hs.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if ((hs[mid]?.end ?? 0) <= at) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// core/src/parser-kit/stop.ts
var Stop = class extends Error {
};
var STOP = /* @__PURE__ */ new Stop();

// shared/src/parser/drop.ts
function dropAt(holes2, from, b) {
  let k = from;
  while (k < holes2.length && (holes2[k]?.start ?? b) < b) k++;
  const h = holes2[k];
  return h && h.start === b && h.kind === "drop" ? h.end : b;
}
function tagQuotes(view) {
  const { text, mask, runs } = view;
  if (!mask) return text;
  const at = runs ? new SourceOffsets(runs) : void 0;
  let out = "";
  let from = 0;
  for (let i = text.indexOf('"'); i !== -1; i = text.indexOf('"', i + 1)) {
    if (((mask[at ? at.source(i) : i] ?? 0) & QUOTE) === 0) continue;
    out += text.slice(from, i) + "'";
    from = i + 1;
  }
  return out + text.slice(from);
}

// shared/src/parser/support.ts
var Stop2 = class extends Error {
};
var STOP2 = /* @__PURE__ */ new Stop2();
var ID_RESERVED = "%>@#";
var ID_CONTROL = "\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f\\ud800-\\udfff\\ufffe\\uffff";
var TWO_DIGITS = 128;
function idEscaper(set = ID_RESERVED) {
  const needs = new RegExp(`[${set}]`, "u");
  const all = new RegExp(`[${set}]`, "gu");
  const hex = (c) => {
    const n = c.charCodeAt(0);
    return `%${n.toString(16).toUpperCase().padStart(n < TWO_DIGITS ? 2 : 4, "0")}`;
  };
  return (name) => needs.test(name) ? name.replace(all, hex) : name;
}
function foundText(kind, raw) {
  if (kind === Kind.EOF) return "the end of the text";
  if (kind === Kind.Newline) return "a line break";
  const text = raw.trim();
  const line = text.split("\n", 1)[0] ?? "";
  return line.length > 24 || line !== text ? `\`${line.slice(0, 24)}\u2026\`` : `\`${line}\``;
}
function eofRelated(src, range = { start: src.length, end: src.length }) {
  return { message: "The text ends here.", range };
}
function eofNote(src, range) {
  return { related: [eofRelated(src, range)] };
}

export {
  fontSizePx,
  entityAt,
  decodeEntities,
  formattingTagAt,
  checkUrl,
  checkImageUrl,
  checkLinkTarget,
  RE_ESCAPABLE,
  tagEnd,
  scanAnchorAt,
  layoutLiteralLine,
  layoutLabel,
  labelSource,
  joinStyle,
  checkStyle,
  readLabel,
  tagsOnly,
  textElement,
  openSvgRoot,
  cls,
  clickCursor,
  fixedPaint,
  centreX,
  centreY,
  paletteSlots,
  styleCache,
  ANIMATED_DASH,
  animateEdge,
  placeTitle,
  titleAt,
  titledViewBox,
  NO_AST_ID,
  callbackArgs,
  nodeId,
  AstIds,
  Kind,
  FIRST_DIAGRAM_KIND,
  TokenWriter,
  charTable,
  hasClass,
  isLineEnd,
  isHex,
  isUnicodeLetter,
  codePointEnd,
  openerBrace,
  closingLine,
  ExpectedTable,
  kindSet,
  inKindSet,
  TRIVIA,
  TokenCursor,
  ProbeCursor,
  Probe,
  syncTo,
  significantTokens,
  skipTo,
  ParseState,
  QUOTE,
  sourceView,
  cut,
  SourceOffsets,
  markDroppedSemicolons,
  cook,
  localOffset,
  firstHole,
  STOP,
  dropAt,
  tagQuotes,
  Stop2 as Stop,
  STOP2,
  ID_RESERVED,
  ID_CONTROL,
  idEscaper,
  foundText,
  eofRelated,
  eofNote
};
