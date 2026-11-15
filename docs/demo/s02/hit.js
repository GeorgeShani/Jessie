// Sends two requests at the same time and prints how long both took.
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([fetch(url).then((r) => r.text()), fetch(url).then((r) => r.text())]);
console.timeEnd(`two requests to /${path}`);
