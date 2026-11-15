import { matchRoute } from "./routes.js";

const cases = [
  ["GET", "/health"],
  ["GET", "/books"],
  ["POST", "/books"],
  ["DELETE", "/books"],
  ["GET", "/export"],
  ["POST", "/export"],
  ["GET", "/nope"],
  ["PUT", "/health"],
];

console.table(cases.map(([method, path]) => ({ method, path, ...matchRoute(method, path) })));
