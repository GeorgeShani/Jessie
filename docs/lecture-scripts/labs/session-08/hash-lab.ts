import argon2 from "argon2";

const password = "correct horse battery staple";

let t = performance.now();
const hash1 = await argon2.hash(password);
console.log(`hashing took ${(performance.now() - t).toFixed(0)} ms`);
const hash2 = await argon2.hash(password);

console.log("hash 1:", hash1);
console.log("hash 2:", hash2);
console.log("same password, same hash?", hash1 === hash2);
console.log("verify right password :", await argon2.verify(hash1, password));
console.log("verify wrong password :", await argon2.verify(hash1, "hunter2"));
console.log("verify against hash 2 :", await argon2.verify(hash2, password));
