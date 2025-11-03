import { createServer } from "http";

const server = createServer((req, res) => {
  console.log("method →→→", req.method);
  console.log("url →→→", req.url);
  console.log("headers →→→", req.headers);
  console.log("httpVersion →→→", req.httpVersion);
  console.log("complete →→→", req.complete);

  console.table(Object.keys(req));

  const chunks = [];
  req.on("data", (chunk) => {
    chunks.push(chunk);
  });
  req.on("end", () => {
    const originBuffer = Buffer.concat(chunks);
    console.log("body →→→", originBuffer.toString());
  });

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("ok");
});
server.listen(11000);

console.log("Listening on port 11000...");
