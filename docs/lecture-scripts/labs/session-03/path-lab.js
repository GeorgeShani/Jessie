import path from "node:path";

const file = "/home/nino/projects/books/data/books.json";

console.log("basename:", path.basename(file));
console.log("dirname: ", path.dirname(file));
console.log("extname: ", path.extname(file));
console.log("parse:   ", path.parse(file));
console.log("join:    ", path.join("data", "..", "data", "books.json"));
console.log("relative:", path.relative("/home/nino/projects", file));

const uploads = path.resolve("uploads");

function safeJoin(name) {
  const full = path.resolve(uploads, name);
  if (!full.startsWith(uploads + path.sep)) throw new Error(`blocked: ${name} escapes the uploads folder`);
  return full;
}

console.log("\nsafe name:  ", safeJoin("photo.png"));
for (const bad of ["../../secret.txt", "/etc/passwd"]) {
  try {
    safeJoin(bad);
  } catch (err) {
    console.log("attack:     ", err.message);
  }
}
