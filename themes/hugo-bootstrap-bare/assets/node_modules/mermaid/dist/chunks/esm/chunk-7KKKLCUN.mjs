// diagram-venn/src/model.ts
var idsKey = (ids) => JSON.stringify(ids);
var nullRecord = () => /* @__PURE__ */ Object.create(null);
var setIdOf = (entry) => entry.sets.length === 1 ? entry.sets[0] : void 0;
var WIDE = 3;
function pairwiseRule(entries) {
  const wide = /* @__PURE__ */ new Map();
  entries.forEach(({ sets }, n) => {
    if (sets.length < WIDE) return;
    for (const id of sets) {
      let of = wide.get(id);
      if (!of) wide.set(id, of = /* @__PURE__ */ new Set());
      of.add(n);
    }
  });
  return {
    covers(a, b) {
      const x = wide.get(a);
      const y = wide.get(b);
      if (!x || !y) return false;
      const [few, many] = x.size < y.size ? [x, y] : [y, x];
      for (const n of few) if (many.has(n)) return true;
      return false;
    },
    added() {
      const existing = new Set(entries.map((e) => idsKey(e.sets)));
      const out = [];
      for (const { sets } of entries) {
        if (sets.length < WIDE) continue;
        const members = [...sets].sort();
        for (let i = 0; i < members.length - 1; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const pair = [members[i], members[j]];
            const key = idsKey(pair);
            if (existing.has(key)) continue;
            existing.add(key);
            out.push(pair);
          }
        }
      }
      return out;
    }
  };
}

// diagram-venn/src/layout/styles.ts
function vennStyles(model) {
  const map = /* @__PURE__ */ new Map();
  for (const { targets, properties } of model.styles) {
    const key = idsKey(targets);
    const existing = map.get(key);
    if (existing) Object.assign(existing, properties);
    else map.set(key, Object.assign(nullRecord(), properties));
  }
  return map;
}

// diagram-venn/src/sizes.ts
var invalidSize = (size) => size < 0 || !Number.isFinite(size * size);
var laidOutSize = (size) => invalidSize(size) ? 0 : size;
var formatSize = (n) => String(Number.isInteger(n) ? n : Number(n.toPrecision(4)));

export {
  idsKey,
  nullRecord,
  setIdOf,
  pairwiseRule,
  vennStyles,
  invalidSize,
  laidOutSize,
  formatSize
};
