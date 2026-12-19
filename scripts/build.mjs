import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const dist = resolve(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const entries = [
  "index.html",
  "styles.css",
  "app.js",
  "assets",
  "robots.txt",
  "sitemap.xml",
];

for (const entry of entries) {
  cpSync(resolve(root, entry), resolve(dist, entry), { recursive: true });
}

console.log("Built static story portfolio into dist/");
