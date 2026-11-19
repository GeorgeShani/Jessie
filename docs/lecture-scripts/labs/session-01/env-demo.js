const port = process.env.PORT;
console.log("PORT is:", port, "| its type is:", typeof port);

const portNumber = Number(process.env.PORT ?? 3000);
console.log("As a number with a default:", portNumber, "| type:", typeof portNumber);

console.log("GREETING:", process.env.GREETING ?? "(not set)");
console.log("Number of variables in the environment:", Object.keys(process.env).length);
