import jwt from "jsonwebtoken";

const realSecret = "the-real-secret-the-real-secret-1234";
const aliceToken = jwt.sign({ sub: "alice", role: "user" }, realSecret, { expiresIn: "15m" });

console.log("1. the thief steals Alice's token (from a log, a shared screen, a bad link)");
console.log("   the server accepts it:", jwt.verify(aliceToken, realSecret));

console.log("\n2. the thief does NOT know the secret and tries to forge a token");
const guessed = jwt.sign({ sub: "alice", role: "admin" }, "a-guess");
try {
  jwt.verify(guessed, realSecret);
} catch (e) {
  console.log("   the server says:", (e as Error).message);
}

console.log("\n3. the secret LEAKS (it was committed to a public repository)");
const leaked = realSecret;
const forged = jwt.sign({ sub: "alice", role: "admin" }, leaked, { expiresIn: "30d" });
console.log("   the server accepts a token nobody issued:", jwt.verify(forged, realSecret));
