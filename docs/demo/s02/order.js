console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
process.nextTick(() => console.log("4. nextTick"));
console.log("5. sync, end of file");
