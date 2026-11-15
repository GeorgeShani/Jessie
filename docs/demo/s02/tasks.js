const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const task = async (n) => {
  await sleep(1000);
  return `task ${n}`;
};

console.time("one after another");
for (const n of [1, 2, 3, 4, 5]) {
  await task(n);
}
console.timeEnd("one after another");

console.time("together");
const results = await Promise.all([1, 2, 3, 4, 5].map(task));
console.timeEnd("together");
console.log(results);
