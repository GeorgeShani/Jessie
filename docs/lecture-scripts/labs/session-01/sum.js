const args = process.argv.slice(2);

console.log("The arguments are:", args);
console.log("Glued together:", args[0] + args[1]);

const numbers = args.map(Number);
const total = numbers.reduce((sum, n) => sum + n, 0);
console.log("Added as numbers:", total);
