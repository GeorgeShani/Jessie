import http from "node:http";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function blockFor(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {} // a busy loop: nothing else can run
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/async") {
    await sleep(2000); // waiting: the loop is free
    res.end("async done\n");
  } else if (req.url === "/blocking") {
    blockFor(2000); // working: the loop is stuck
    res.end("blocking done\n");
  } else {
    res.end("ok\n");
  }
});

server.listen(3000, () => console.log("http://localhost:3000"));
