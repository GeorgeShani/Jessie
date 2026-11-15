const base = "http://localhost:3000";
async function show(label, method, path, body) {
  const res = await fetch(base + path, { method, headers: body ? { "Content-Type": "application/json" } : {}, body });
  const text = await res.text();
  console.log(label.padEnd(26), res.status, res.headers.get("content-type") ?? "", text.slice(0, 70).replace(/\s+/g, " "));
}
await show("GET /health", "GET", "/health");
await show("GET /books", "GET", "/books");
await show("GET /books?limit=2", "GET", "/books?limit=2");
await show("GET /books?limit=abc", "GET", "/books?limit=abc");
await show("DELETE /books (405)", "DELETE", "/books");
await show("GET /nope (404)", "GET", "/nope");
await show("POST /books good", "POST", "/books", JSON.stringify({ title: "Hyperion", author: "Dan Simmons" }));
await show("POST /books bad json", "POST", "/books", "{ nope");
await show("GET /export", "GET", "/export");
