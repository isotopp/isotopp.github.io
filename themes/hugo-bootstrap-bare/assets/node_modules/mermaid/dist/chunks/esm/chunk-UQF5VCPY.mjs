// shared/src/config/group-title-position.ts
var POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right"
];
var TOP = POSITIONS.filter((p) => p.startsWith("top"));
var AUTO = "auto";
function groupTitlePositions(config, options, warn) {
  const { type, own } = options;
  const allowed = [...options.bottom ? POSITIONS : TOP, AUTO];
  const values = allowed.join(", ");
  const code = type.toUpperCase();
  const valid = (value) => allowed.includes(value);
  const title = (value) => {
    if (value === AUTO) return { titleLadder: options.bottom ? "bottom-center" : "top-right" };
    return value && { titlePosition: value };
  };
  const read = (value, path, next) => {
    if (value === void 0) return next();
    if (valid(value)) return value;
    const resolved = next();
    warn({
      code: `${code}_CONFIG_IGNORED`,
      message: `Ignored ${path}: it is not one of ${values}; using ${resolved ?? "the default"}`,
      path
    });
    return resolved;
  };
  const fallback = read(
    config[type]?.groupTitlePosition,
    `${type}.groupTitlePosition`,
    () => read(config.groupTitlePosition, "groupTitlePosition", () => void 0)
  );
  return (group) => {
    if (own === void 0 || group?.value === void 0) return title(fallback);
    if (valid(group.value)) return title(group.value);
    warn({
      code: `${code}_TITLE_POSITION`,
      message: `Ignored ${own.key} of ${own.noun} "${group.id}": it is not one of ${values}; using ${fallback ?? "the default"}`,
      astIds: [group.ast]
    });
    return title(fallback);
  };
}
function titleGroup(group, label, read) {
  if (label.height > 0)
    Object.assign(group, { title: { width: label.width, height: label.height } }, read());
  return group;
}

export {
  groupTitlePositions,
  titleGroup
};
