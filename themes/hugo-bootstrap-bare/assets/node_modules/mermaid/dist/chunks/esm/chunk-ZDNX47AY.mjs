import {
  StateLexer,
  entityPlaceholders,
  lexerText
} from "./chunk-IG4MSXUD.mjs";
import {
  QUOTE
} from "./chunk-VWTZUDWZ.mjs";

// shared/src/parser/state-helpers.ts
function quotedEntities(text, mask, sourceAt) {
  let out = text;
  if (mask && out.includes('"')) {
    const parts = [];
    let run = 0;
    for (let q = out.indexOf('"'); q !== -1; q = out.indexOf('"', q + 1)) {
      if (((mask[sourceAt(q)] ?? 0) & QUOTE) === 0) continue;
      parts.push(out.slice(run, q), "'");
      run = q + 1;
    }
    parts.push(out.slice(run));
    out = parts.join("");
  }
  return entityPlaceholders(out);
}
var KeepTextLexer = class extends StateLexer {
  prepare(text) {
    return lexerText(text);
  }
  run(probe, names, eofKind = -1) {
    this.trim();
    this.loop(probe, names);
    const kind = this.endKind();
    if (kind !== -1 && kind !== eofKind) this.emit(kind, this.len, this.len);
    if (eofKind !== -1) this.emit(eofKind, this.len, this.len);
    this.trivia(this.src.length + 1);
    return this.w.finish(this.src);
  }
};

export {
  quotedEntities,
  KeepTextLexer
};
