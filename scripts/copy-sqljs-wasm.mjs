// Copies the sql.js WebAssembly binary into public/ so it is served from our own origin.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "node_modules/sql.js/dist/sql-wasm.wasm");
const dest = resolve(root, "public/sql-wasm.wasm");
mkdirSync(dirname(dest), { recursive: true });
copyFileSync(src, dest);
console.log("Copied sql-wasm.wasm to public/");
