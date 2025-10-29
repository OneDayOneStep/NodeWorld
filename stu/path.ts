import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log(import.meta.url); // 模块 URL file 协议
console.log(__filename); // 文件绝对路径
console.log(__dirname); // 目录绝对路径
