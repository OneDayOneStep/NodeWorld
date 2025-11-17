import { createServer, IncomingMessage, ServerResponse } from "http";
import { stat } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createReadStream, Stats } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const checkFile = async (fileName: string): Promise<Stats | false> => {
  try {
    return await stat(join(__dirname, `../files/${fileName}`));
  } catch (err) {
    return false;
  }
};

const startRead = async (
  fileName: string,
  res: ServerResponse,
  fileInfo: Stats,
) => {
  const readStream = createReadStream(join(__dirname, `../files/${fileName}`));
  readStream.on("error", (err) => {
    console.error("readStream", err);
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end("Internal Server Error");
  });
  console.log("fileSize", fileInfo.size);
  res.writeHead(200, {
    "Content-Type": "application/octet-stream",
    "Content-Length": fileInfo.size,
    "Content-Disposition": `attachment; filename="${fileName}"`,
  });
  readStream.pipe(res);
};

const server = createServer((req: IncomingMessage, res: ServerResponse) => {
  let body: string | null = null;
  const chunks: Buffer[] = [];
  req.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });
  req.on("end", async () => {
    const originBuffer = Buffer.concat(chunks);
    body = originBuffer.toString("utf8");

    if (!body) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Request body is empty");
      return;
    }

    try {
      const { fileName } = JSON.parse(body);

      if (typeof fileName !== "string") {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end('Invalid JSON: "fileName" must be a string.');
        return;
      }

      const exist = await checkFile(fileName);
      if (exist) {
        await startRead(fileName, res, exist);
      } else {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("File not found");
      }
    } catch (error) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Invalid JSON format");
    }
  });
});
server.listen(12000);

console.log("Listening on port 12000...");
