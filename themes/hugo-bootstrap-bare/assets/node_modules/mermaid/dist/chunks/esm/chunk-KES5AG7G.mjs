// shared/src/config/readers.ts
var NUMERIC = /^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\s*$/i;
var numericValue = (value) => typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
function rawConfigNumber(value, blank = false) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && (blank || value.trim() !== "")) return Number(value);
  return Number.NaN;
}
function configNumber(value, min = -Infinity, max = Infinity, blank = false) {
  const n = rawConfigNumber(value, blank);
  return Number.isFinite(n) && n >= min ? Math.min(n, max) : void 0;
}
var shownValue = (value) => typeof value === "string" ? `"${value}"` : String(JSON.stringify(value));
var ANY_NUMBER = { wants: "a number" };
var NON_NEGATIVE = { min: 0, wants: "a number of 0 or more" };
function configRanges(name, code, section, warn, withPath = false) {
  return (key, fallback, range = ANY_NUMBER) => {
    if (!section || !Object.hasOwn(section, key) || section[key] === void 0) return fallback;
    const value = section[key];
    const n = rawConfigNumber(value);
    const { min = -Infinity, max = Infinity, wants } = range;
    if (Number.isFinite(n) && n >= min && n <= max) return n;
    const path = `${name}.${key}`;
    const message = `${path} is ${shownValue(value)}, not ${wants}; using the default ${fallback}`;
    warn(withPath ? { code, message, path } : { code, message });
    return fallback;
  };
}
function fontWeightOf(value, bold, normal) {
  if (value === "bold" || value === "bolder") return bold;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : normal;
}
function useMaxWidth(value, policy = "not-false", fallback = true, invalid) {
  if (policy === "not-false") return value !== false;
  if (policy === "truthy") return value === void 0 || Boolean(value);
  if (typeof value === "boolean") return value;
  if (value !== void 0) invalid?.(value);
  return fallback;
}
var MAX_LENGTH = 1e4;
function lengthReader(code, warn) {
  return (value, fallback, path, min = 0) => {
    if (typeof value === "number" && Number.isFinite(value) && value >= min) return value;
    if (value !== void 0)
      warn?.({
        code,
        message: `Ignored ${path}: it is not a number of at least ${min}; using ${fallback}`,
        path
      });
    return fallback;
  };
}
function configLengths(name, code, section, defaults, warn) {
  const read = /* @__PURE__ */ new Map();
  return (key) => {
    if (read.has(key)) return read.get(key);
    const value = Object.hasOwn(section, key) ? section[key] : void 0;
    const n = numericValue(value);
    const taken = typeof n === "number" && n >= 0 && n < MAX_LENGTH ? n : void 0;
    const fallback = defaults[key];
    const px = taken ?? (value !== void 0 && typeof fallback === "number" ? fallback : void 0);
    read.set(key, px);
    if (taken === void 0 && value !== void 0) {
      const path = `${name}.${key}`;
      warn?.({
        code,
        message: `Ignored ${path}: it is not a number from 0 up to 10000; using ${px ?? "the default"}`,
        path
      });
    }
    return px;
  };
}

export {
  NUMERIC,
  numericValue,
  rawConfigNumber,
  configNumber,
  shownValue,
  NON_NEGATIVE,
  configRanges,
  fontWeightOf,
  useMaxWidth,
  lengthReader,
  configLengths
};
