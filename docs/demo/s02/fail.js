const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const task = async (n) => {
  await sleep(300 * n);
  if (n === 3) throw new Error(`task ${n} failed`);
  return `task ${n}`;
};
const jobs = [1, 2, 3, 4, 5].map(task);

try {
  console.log(await Promise.all(jobs));
} catch (err) {
  console.log("Promise.all rejected:", err.message);
}

const settled = await Promise.allSettled([1, 2, 3, 4, 5].map(task));
console.log(settled.map((s) => s.status === "fulfilled" ? s.value : `FAILED (${s.reason.message})`));
