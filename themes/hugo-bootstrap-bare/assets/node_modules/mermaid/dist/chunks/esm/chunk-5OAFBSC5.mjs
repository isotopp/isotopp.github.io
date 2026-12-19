// shared/src/layout/grown.ts
var EPSILON = 0.01;
function grownBox(measured, box) {
  const width = box && box.width > measured.width + EPSILON ? box.width : measured.width;
  const height = box && box.height > measured.height + EPSILON ? box.height : measured.height;
  return { width, height, dx: (width - measured.width) / 2, dy: (height - measured.height) / 2 };
}

export {
  grownBox
};
