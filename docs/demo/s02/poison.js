// Starts a request that blocks the server, then times a request that should be instant.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
