console.log("A. start of the file");

setTimeout(() => console.log("E. setTimeout 0"), 0);
setImmediate(() => console.log("F. setImmediate"));
process.nextTick(() => console.log("C. nextTick"));
Promise.resolve().then(() => console.log("D. promise"));

console.log("B. end of the file");
