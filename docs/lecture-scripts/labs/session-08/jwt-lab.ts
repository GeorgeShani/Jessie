import jwt from "jsonwebtoken";

const secret = "a-long-random-secret-for-the-demo-only";
const token = jwt.sign({ sub: "42", role: "user" }, secret, { expiresIn: "15m" });
console.log("token:", token, "\n");

const [header, payload, signature] = token.split(".");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
console.log("header   :", decode(header));
console.log("payload  :", decode(payload));
console.log("signature:", signature, "(bytes, not JSON)\n");

console.log("verify with the right secret:", jwt.verify(token, secret));

try { jwt.verify(token, "the-wrong-secret"); } catch (e) { console.log("wrong secret   ->", (e as Error).message); }

const forgedPayload = Buffer.from(JSON.stringify({ sub: "42", role: "admin" })).toString("base64url");
const forged = `${header}.${forgedPayload}.${signature}`;
try { jwt.verify(forged, secret); } catch (e) { console.log("edited payload ->", (e as Error).message); }

const noneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
const noneToken = `${noneHeader}.${forgedPayload}.`;
try { jwt.verify(noneToken, secret, { algorithms: ["HS256"] }); } catch (e) { console.log("alg none      ->", (e as Error).message); }

const old = jwt.sign({ sub: "42" }, secret, { expiresIn: -10 });
try { jwt.verify(old, secret); } catch (e) { console.log("expired       ->", (e as Error).message); }
