// shared/src/parser/generic-types.ts
var LITERAL = Object.freeze(["<", ">"]);
var REFERENCES = Object.freeze(["&lt;", "&gt;"]);
var tildes = (s) => {
  let n = 0;
  for (const c of s) if (c === "~") n++;
  return n;
};
function processSet(input, [open, close]) {
  const count = tildes(input);
  if (count <= 1) return input;
  let text = input;
  let lead = false;
  if (count % 2 !== 0 && text.startsWith("~")) {
    text = text.substring(1);
    lead = true;
  }
  const at = [];
  for (let i = 0; i < text.length; i++) if (text[i] === "~") at.push(i);
  const chars = text.split("");
  for (let k = 0; k < at.length - 1 - k; k++) {
    chars[at[k] ?? 0] = open;
    chars[at[at.length - 1 - k] ?? 0] = close;
  }
  return (lead ? "~" : "") + chars.join("");
}
function splitSets(input) {
  const sets = [];
  let from = 0;
  for (let at = input.indexOf(","); at !== -1; at = input.indexOf(",", from)) {
    sets.push(input.slice(from, at), ",");
    from = at + 1;
  }
  sets.push(input.slice(from));
  return sets;
}
function parseGenericTypes(input, brackets = LITERAL) {
  const sets = splitSets(input);
  const out = [];
  for (let i = 0; i < sets.length; i++) {
    const prev = sets[i - 1] ?? "";
    const next = sets[i + 1] ?? "";
    const joins = sets[i] === "," && i > 0 && i + 1 < sets.length;
    if (joins && tildes(prev) === 1 && tildes(next) === 1) {
      out.pop();
      out.push(processSet(prev + "," + next, brackets));
      i++;
    } else {
      out.push(processSet(sets[i] ?? "", brackets));
    }
  }
  return out.join("");
}

export {
  REFERENCES,
  parseGenericTypes
};
