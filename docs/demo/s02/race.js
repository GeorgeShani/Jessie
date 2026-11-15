const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

try {
  console.log(await Promise.race([sleep(2000).then(() => "slow result"), timeout(500)]));
} catch (err) {
  console.log(err.message);
}
