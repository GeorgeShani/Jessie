import os from "node:os";

console.log("Operating system:", process.platform);
console.log("Processor type:  ", process.arch);
console.log("Node version:    ", process.version);
console.log("Running in:      ", process.cwd());
console.log("Process id:      ", process.pid);
console.log("CPU cores:       ", os.cpus().length);
console.log("Total memory:    ", Math.round(os.totalmem() / 1024 ** 3), "GB");
console.log("Computer name:   ", os.hostname());
console.log("Home folder:     ", os.homedir());
