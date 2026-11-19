const slow = /^(a+)+$/;
const safe = /^a+$/;

for (const n of [22, 24, 26, 28]) {
  const attack = "a".repeat(n) + "!";

  let t = performance.now();
  slow.test(attack);
  const slowMs = performance.now() - t;

  t = performance.now();
  safe.test(attack);
  const safeMs = performance.now() - t;

  console.log(`n=${n}  (a+)+ took ${slowMs.toFixed(0).padStart(5)} ms   a+ took ${safeMs.toFixed(2)} ms`);
}
