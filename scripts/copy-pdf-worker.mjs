// Copies the PDF.js worker into /public so it is served from our own origin.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const target = resolve(root, "public/pdf.worker.min.mjs");

if (!existsSync(source)) {
  console.warn("pdfjs-dist worker not found; skipping copy.");
  process.exit(0);
}
mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log("Copied PDF.js worker to public/pdf.worker.min.mjs");
