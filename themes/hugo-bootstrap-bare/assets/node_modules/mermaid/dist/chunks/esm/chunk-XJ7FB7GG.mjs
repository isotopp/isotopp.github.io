// shared/src/theme/tint.ts
var slotTint = (n, weight = 16) => `slot(bkgColorArray, ${n}, mix(background, borderColorArray${n}, ${weight}%))`;
var slotOutline = (n) => `slot(borderColorArray, ${n}, nodeBorder)`;

export {
  slotTint,
  slotOutline
};
