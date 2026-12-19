import "./chunk-VWTZUDWZ.mjs";
import {
  LIMIT_CODES,
  MAX_BLOCK_DEPTH,
  MermaidError,
  NotLoadedError,
  cdnUrl,
  embeddedSvg,
  errorFromDiagnostics,
  openerRange,
  preprocess,
  tooDeep
} from "./chunk-MY6BSTRB.mjs";

// core/src/parser-kit/embed-body.ts
var same = (at) => at;
function indentOf(line) {
  let n = 0;
  while (line[n] === " " || line[n] === "	") n++;
  return n;
}
function blockBody(written) {
  const lines = written.split("\n");
  let common = Infinity;
  for (const line of lines) if (line.trim() !== "") common = Math.min(common, indentOf(line));
  if (common === 0 || common === Infinity) return { text: written, outer: same };
  const starts = [];
  const removed = [];
  const out = [];
  let at = 0;
  let total = 0;
  for (const line of lines) {
    const cut = Math.min(common, indentOf(line));
    total += cut;
    starts.push(at);
    removed.push(total);
    out.push(line.slice(cut));
    at += line.length - cut + 1;
  }
  const outer = (offset) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return offset + removed[lo];
  };
  return { text: out.join("\n"), outer };
}

// core/src/parser-kit/embed-type.ts
function noDiagramType(id, line, range) {
  const word = /^[^\s{[(;:]*/.exec(line)[0];
  return {
    severity: "error",
    code: "EMBED_NO_TYPE",
    message: `The \`mermaid ${id}\` block must start with a diagram type, such as \`sequenceDiagram\` or \`classDiagram\`, after any blank lines, comments and front matter${word ? `; \`${word}\` is not a diagram type` : ""}.`,
    range
  };
}

// mermaid-base/src/block-pass.ts
var embedsOf = (parse) => parse.embeds ?? [];
function edgesOf(parse) {
  return parse.edgeCount ?? 0;
}
function blockPrefix(host, id) {
  const part = (c) => c === "_" ? "__" : `_${c.codePointAt(0).toString(16)}_`;
  return `${host}-${id.replace(/[^A-Za-z0-9]/gu, part)}`;
}
var bodies = /* @__PURE__ */ new WeakMap();
function bodyOf(b) {
  let body = bodies.get(b);
  if (!body) bodies.set(b, body = blockBody(b.text));
  return body;
}
var shiftRange = (r, pos) => ({ start: pos(r.start), end: pos(r.end) });
var shiftRelated = (related, pos) => related.map((r) => ({ ...r, range: shiftRange(r.range, pos) }));
function shiftWarning(w, pos) {
  if (w.range === void 0 && w.related === void 0) return w;
  return {
    ...w,
    ...w.range !== void 0 ? { range: shiftRange(w.range, pos) } : {},
    ...w.related !== void 0 ? { related: shiftRelated(w.related, pos) } : {}
  };
}
function inOuterText(e, source, pos) {
  if (!(e instanceof MermaidError) || e instanceof NotLoadedError) return e;
  if (e.diagnostics.length > 0) {
    const moved = e.diagnostics.map(
      (d) => ({
        ...d,
        range: shiftRange(d.range, pos),
        ...d.related ? { related: shiftRelated(d.related, pos) } : {}
      })
    );
    return errorFromDiagnostics(source, moved) ?? e;
  }
  if (e.offset === 0 && e.length === 0) return e;
  const offset = pos(e.offset);
  return new MermaidError(e.code, e.message, {
    source,
    offset,
    length: pos(e.offset + e.length) - offset,
    cause: e
  });
}
function typeRange(b, pos = (o) => o) {
  const { text } = bodyOf(b);
  const from = preprocess(text).bodyStart;
  let start = from;
  for (const l of text.slice(from).split("\n")) {
    const t = l.trim();
    if (t !== "" && !t.startsWith("%%")) {
      start += l.length - l.trimStart().length;
      return { start: pos(start), end: pos(start + t.length) };
    }
    start += l.length + 1;
  }
  return { start: pos(text.length), end: pos(text.length) };
}
function blockError(root, code, message, range) {
  return errorFromDiagnostics(root, [{ severity: "error", code, message, range }]);
}
function noDiagramType2(root, b, pos) {
  const range = typeRange(b, pos);
  const line = root.slice(range.start, range.end);
  return errorFromDiagnostics(root, [noDiagramType(b.id, line, range)]);
}
function isSection(key, { tree, sections }) {
  const keys = tree[key];
  return sections.includes(key) || typeof keys === "object" && "useMaxWidth" in keys;
}
function sectionsOf(layer, site, dropped) {
  const kept = {};
  for (const [k, v] of Object.entries(layer)) {
    if (isSection(k, site)) kept[k] = v;
    else dropped.add(k);
  }
  return kept;
}
function blockLayers(front, directives, site, warn) {
  const dropped = /* @__PURE__ */ new Set();
  const out = {
    front: front && sectionsOf(front, site, dropped),
    directives: directives.map((d) => sectionsOf(d, site, dropped))
  };
  if (dropped.size > 0)
    warn({
      code: "EMBED_CONFIG_IGNORED",
      message: `An embedded diagram can set only diagram sections (such as \`sequence\`), not ${[...dropped].map((k) => `\`${k}\``).join(", ")}; ignored: the rest, theme and font included, comes from the host.`
    });
  return out;
}
function blockConfig(config, host, sections) {
  const out = { ...config, theme: host.theme };
  for (const s of sections) {
    const own = config[s];
    out[s] = Object.freeze({ ...own, useMaxWidth: false });
  }
  return Object.freeze(out);
}
function blockHost(host) {
  return {
    config: host,
    layers: blockLayers,
    resolve: (config, sections) => blockConfig(config, host, sections)
  };
}
function lazyEmbed(blocks, prefix, warn) {
  let drawn;
  return {
    embed: blocks && ((id) => (drawn ??= blocks({ prefix: prefix(), warn })).get(id)?.diagram),
    mounter: (run) => mounter(run, () => {
      const out = /* @__PURE__ */ new Map();
      for (const [id, b] of drawn ?? []) if (b.bind) out.set(id, b.bind);
      return out;
    })
  };
}
var isSvg = (n) => n.tagName.toLowerCase() === "svg";
function rootAbove(n) {
  let p = n.parentElement;
  while (p && !isSvg(p)) p = p.parentElement;
  return p;
}
function nested(el) {
  const top = isSvg(el) ? el : rootAbove(el);
  return [...el.querySelectorAll("svg")].filter((s) => rootAbove(s) === top);
}
function binder(own, blocks, svgText) {
  if (!own && blocks.size === 0) return void 0;
  return (el, mount) => {
    own?.(el, mount);
    if (blocks.size === 0) return;
    let roots = svgText === void 0 || isSvg(el) ? [el] : nested(el);
    if (roots.length > 1) {
      const n = svgText.split(' data-id="').length - 1;
      roots = roots.filter((r) => r.querySelectorAll("[data-id]").length === n);
    }
    for (const s of roots.flatMap(nested)) {
      let p = s.parentElement;
      while (p && p.getAttribute("data-id") === null) p = p.parentElement;
      blocks.get(p?.getAttribute("data-id") ?? "")?.(s);
    }
  };
}
function mounter(run, binds) {
  return (result, host) => binder(
    run?.mounts ? (el, mount) => run.afterMount(el, result, mount) : void 0,
    binds(),
    host ? result.svg : void 0
  );
}
var posOf = (p) => p.pos ?? ((o) => p.at + o);
function placeOf(h, b) {
  const host = posOf(h);
  const body = bodyOf(b);
  return { root: h.root, at: host(b.offset), pos: (o) => host(b.offset + body.outer(o)) };
}
var folds = (deps) => (host, s) => {
  const folded = embedsOf(host.prepared.parse).filter((b) => b.folded);
  if (folded.length === 0) return void 0;
  const typeOf = (b) => {
    const { start, end } = typeRange(b);
    const line = bodyOf(b).text.slice(start, end);
    try {
      const { detected } = deps.detect(line, s);
      return detected.id ?? detected.type;
    } catch {
      return /^[^\s{[(;:]*/.exec(line)[0];
    }
  };
  let types;
  return (id) => (types ??= new Map(folded.map((b) => [b.id, typeOf(b)]))).get(id);
};
var unfolded = (host) => embedsOf(host.prepared.parse).filter((b) => !b.folded);
var WHY = "not in this build or not registered (register diagrams with `registerPlugins`)";
function unavailable(root, missing) {
  const one = ({ b, type }) => `\`mermaid ${b.id}\` block is a "${type}" diagram`;
  const diagnostics = missing.map(
    (m) => ({
      severity: "error",
      code: "EMBED_UNAVAILABLE",
      message: `The ${one(m)}, which this mermaid cannot draw: it is ${WHY}.`,
      range: typeRange(m.b, m.pos)
    })
  );
  if (missing.length > 1)
    diagnostics[0] = {
      ...diagnostics[0],
      message: `The ${missing.map(one).join(", the ")}; this mermaid cannot draw them: each is ${WHY}.`
    };
  const {
    message,
    offset,
    length,
    diagnostics: clamped
  } = errorFromDiagnostics(root, diagnostics);
  return new MermaidError("UNSUPPORTED_DIAGRAM", message, {
    source: root,
    offset,
    length,
    diagnostics: clamped
  });
}
function checkMissing(root, missing) {
  if (missing.length > 0) throw unavailable(root, missing);
}
function checkDepth({ root, at }, b, depth) {
  if (depth > MAX_BLOCK_DEPTH) throw errorFromDiagnostics(root, [tooDeep(root, b.id, at)]);
}
function countEdges({ root, at }, b, a, count) {
  count.used += edgesOf(a.prepared.parse);
  if (count.used <= count.max) return;
  throw blockError(
    root,
    LIMIT_CODES.maxEdges,
    `Edge limit exceeded: with the \`mermaid ${b.id}\` block, the text asks for ${count.used} edges, but the limit is ${count.max}.`,
    openerRange(root, at)
  );
}
function detectBlock(deps, place, b, s) {
  try {
    return deps.detect(bodyOf(b).text, s);
  } catch (e) {
    if (e instanceof MermaidError && e.code === "UNSUPPORTED_DIAGRAM")
      throw noDiagramType2(place.root, b, posOf(place));
    throw inOuterText(e, place.root, posOf(place));
  }
}
var countFrom = ({ a, s }) => ({
  used: edgesOf(a.prepared.parse),
  max: s.limits.maxEdges
});
function blockPass(k, rt) {
  const { analyser } = k;
  const deps = {
    detect: (text, s) => analyser.detect(text, s),
    analyse: (text, s, found, plugin, host) => analyser.analyse(text, s, plugin, found, host).analysis,
    load: (id) => k.registry.load(id),
    loaded: (id) => k.registry.plugin(id),
    resources: async (a, format, s, fontBudget) => {
      if (format === "svg") {
        await rt.loadFor(k, a, false, s);
        if (fontBudget) {
          await import(cdnUrl("chunks/esm/mermaid-base-web-fonts.mjs")).then(
            (m) => m.default(a, fontBudget),
            () => void 0
          );
        }
        return;
      }
      if (analyser.textOf(a)) await Promise.all([rt.loadText(k, a), rt.loadFor(k, a, true, s)]);
    },
    draw: (text, s, options, a, id, inner) => {
      const { now, placeholders } = options ?? {};
      const { drawn, ctx, warnings, mount } = rt.drawSvg(
        k,
        text,
        s,
        { id, now, placeholders },
        { analysis: a },
        { blocks: inner }
      );
      const own = warnings.slice(k.skipped.length);
      return {
        ...drawn,
        securityLevel: ctx.securityLevel,
        linkSchemes: ctx.linkSchemes,
        warnings: own,
        // A block binds in its own root, so its ids never meet the host's or another block's.
        bind: mount({ ...drawn, diagramType: a.prepared.diagramType, warnings: own })
      };
    },
    drawText: (b, s, options, a, id, inner) => {
      const { now, ascii, styled } = options ?? {};
      if (!analyser.textOf(a)) return k.textBackend.blockStandIn(a.detected.type, b.id, styled);
      const call = { format: "ascii", id, now, ascii, styled };
      const { warnings, ...drawn } = rt.drawAscii(k, b.text, s, call, { analysis: a }, () => inner);
      return { ...drawn, warnings: warnings.slice(k.skipped.length) };
    }
  };
  return { ...walks(deps), foldedType: folds(deps), lazy: lazyEmbed };
}
function analysesOf(deps) {
  const analyses = /* @__PURE__ */ new WeakMap();
  function blockOf(h, b, f, plugin) {
    const place = placeOf(h, b);
    const pos = posOf(place);
    let a;
    try {
      a = deps.analyse(bodyOf(b).text, h.s, f, plugin, blockHost(h.a.prepared.config));
    } catch (e) {
      throw inOuterText(e, place.root, pos);
    }
    if (a.prepared.warnings.length > 0)
      a = {
        ...a,
        prepared: {
          ...a.prepared,
          warnings: a.prepared.warnings.map((w) => shiftWarning(w, pos))
        }
      };
    let map = analyses.get(h.a);
    if (!map) analyses.set(h.a, map = /* @__PURE__ */ new Map());
    map.set(b.id, a);
    return a;
  }
  function lookup(h, b) {
    return analyses.get(h.a)?.get(b.id) ?? detectBlock(deps, placeOf(h, b), b, h.s);
  }
  const miss = (h, b, f, missing) => void missing.push({ b, pos: posOf(placeOf(h, b)), type: f.detected.type });
  async function prepared(h, b, missing) {
    const f = lookup(h, b);
    if ("prepared" in f) return f;
    const { id } = f.detected;
    const plugin = id === void 0 ? void 0 : await deps.load(id);
    return plugin ? blockOf(h, b, f, plugin) : miss(h, b, f, missing);
  }
  function loaded(h, b, missing = []) {
    const f = lookup(h, b);
    if ("prepared" in f) return f;
    const { id } = f.detected;
    if (id === void 0) return miss(h, b, f, missing);
    const plugin = deps.loaded(id);
    if (!plugin) throw new NotLoadedError([{ kind: "diagram", name: id }]);
    return blockOf(h, b, f, plugin);
  }
  return { prepared, loaded };
}
var walkFrom = (h) => ({ count: countFrom(h), missing: [] });
function walks(deps) {
  const { prepared, loaded } = analysesOf(deps);
  function counted(h, b, walk, inner) {
    if (!inner) return void 0;
    const place = placeOf(h, b);
    countEdges(place, b, inner, walk.count);
    return { ...place, a: inner, s: h.s };
  }
  async function prepareLevel(h, walk, depth) {
    for (const b of unfolded(h.a)) {
      checkDepth(placeOf(h, b), b, depth);
      const inner = counted(h, b, walk, await prepared(h, b, walk.missing));
      if (!inner) continue;
      if (walk.resources) await deps.resources(inner.a, walk.resources, inner.s, walk.fontBudget);
      await prepareLevel(inner, walk, depth + 1);
    }
  }
  async function prepare(h, resources, fontBudget) {
    const walk = { ...walkFrom(h), resources, fontBudget };
    await prepareLevel(h, walk, 1);
    checkMissing(h.root, walk.missing);
  }
  function check(h, walk, depth) {
    for (const b of unfolded(h.a)) {
      checkDepth(placeOf(h, b), b, depth);
      const inner = counted(h, b, walk, loaded(h, b, walk.missing));
      if (inner) check(inner, walk, depth + 1);
    }
  }
  function drawAll(h, one) {
    if (embedsOf(h.a.prepared.parse).length === 0) return void 0;
    return ({ prefix, warn }) => {
      const out = /* @__PURE__ */ new Map();
      for (const b of unfolded(h.a)) {
        const inner = { ...placeOf(h, b), a: loaded(h, b), s: h.s };
        const { warnings, ...drawn } = one(b, inner, blockPrefix(prefix, b.id));
        for (const w of warnings) warn(w);
        out.set(b.id, drawn);
      }
      return out;
    };
  }
  function drawLevel(h, options) {
    return drawAll(h, (b, inner, id) => {
      const deeper = drawLevel(inner, options);
      const drawn = deps.draw(bodyOf(b).text, h.s, options, inner.a, id, deeper);
      const { securityLevel, linkSchemes } = drawn;
      const diagram = {
        width: drawn.width,
        height: drawn.height,
        svg: embeddedSvg(drawn.svg, { securityLevel, linkSchemes })
      };
      return { diagram, bind: drawn.bind, warnings: drawn.warnings };
    });
  }
  function textLevel(h, options, hostSources = h.a.sources) {
    return drawAll(h, (b, inner, id) => {
      const sources = [...hostSources, ...inner.a.sources.slice(1)];
      const deeper = textLevel(inner, options, sources);
      const body = { ...b, text: bodyOf(b).text };
      const { warnings, ...diagram } = deps.drawText(
        body,
        h.s,
        options,
        { ...inner.a, sources },
        id,
        deeper
      );
      return { diagram, warnings };
    });
  }
  function checked(level) {
    return (h, options) => {
      if (embedsOf(h.a.prepared.parse).length === 0) return void 0;
      const walk = walkFrom(h);
      check(h, walk, 1);
      checkMissing(h.root, walk.missing);
      return level(h, options);
    };
  }
  return { prepare, draw: checked(drawLevel), drawText: checked(textLevel) };
}
export {
  blockHost,
  blockPass,
  blockPrefix,
  inOuterText,
  noDiagramType2 as noDiagramType
};
