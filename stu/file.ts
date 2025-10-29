import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { join, dirname } from "path";
import { createReadStream, createWriteStream } from "fs";
import { EventEmitter } from "events";

const bus = new EventEmitter();
bus.on("drain", (data) => console.log("emit write buffer empty"));

const __dirname = dirname(fileURLToPath(import.meta.url));

const startRead = async () => {
  const fileTxt = await readFile(
    join(__dirname, "../files/simpleTxt"),
    "utf-8",
  );
  console.log("简单读取文件", fileTxt);
  writeFile(join(__dirname, "../files/simpleTxtCopy"), fileTxt + "-COPY").then(
    () => {
      console.log("简单写入文件完成");
    },
  );
};
startRead();

const streamCopyFile = async () => {
  const readStream = createReadStream(
    join(__dirname, "../files/simplePic.jfif"),
  );
  const writeStream = createWriteStream(
    join(__dirname, "../files/simplePic.png"),
  );
  readStream.on("data", () => {
    console.log("read stream data");
  });
  writeStream.on("drain", () => {
    bus.emit("drain");
  });
  readStream.pipe(writeStream);
  writeStream.on("close", () => console.log("流式复制完成"));
};
streamCopyFile();
