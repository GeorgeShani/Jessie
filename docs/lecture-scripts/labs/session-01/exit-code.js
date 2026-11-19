const code = Number(process.argv[2] ?? 0);
console.log("About to exit with code", code);
process.exit(code);
