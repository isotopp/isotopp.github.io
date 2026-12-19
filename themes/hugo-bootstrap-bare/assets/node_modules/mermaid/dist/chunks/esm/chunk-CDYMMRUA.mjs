// diagram-pie/src/shares.ts
function pieSum(values) {
  let sum = 0;
  let largest = 0;
  for (const v of values) {
    sum += v;
    if (v > largest) largest = v;
  }
  if (Number.isFinite(sum)) return { unit: 1, sum };
  let scaled = 0;
  for (const v of values) scaled += v / largest;
  return { unit: largest, sum: scaled };
}

export {
  pieSum
};
