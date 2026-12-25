// Automatic cache-busting for the whole site.
//
// Browsers and Cloudflare keep a script or stylesheet for up to 4 hours (max-age=14400), so a changed file only reaches visitors when its address changes.
// After the build this reads every page, script and stylesheet in dist and puts `?v=<code>` on each reference to one of our own .js or .css files. The code is
// made from the content of that file and of everything it imports in turn, so when a file changes, its address and the address of every file above it change too.
// Nobody edits a version number: a hand-written `?v=8`, the older `?v=auto` and no version at all all end up the same way.
//
// What it rewrites: src and href in pages; import, export-from and import() in scripts; @import in stylesheets; and `?v=auto` anywhere.
// What it leaves alone: /assets/ (Vite already names those by content), vendor folders and fonts (they do not change), other sites, and addresses that do not
// exist in dist. A `?v=auto` that points at nothing fails the build. In `vite dev` nothing is rewritten.
//
// The deploy copies some pages into dist after the build, so the workflow runs it again:   node scripts/vite-auto-asset-versions.mjs dist
// Running it twice gives the same result as running it once.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const TEXT = /\.(?:html|m?js|css)$/;
const FILE = String.raw`(?<path>[\w./@~-]+\.(?:m?js|css))(?:\?v=[\w.-]*)?`;
const AUTO = String.raw`(?<path>[\w./@~-]+\.(?:m?js|css))\?v=auto`;
const IMPORTS = new RegExp(String.raw`(?<before>(?:\bfrom|\bimport)\s*\(?\s*(?<quote>["']))${FILE}(?=\k<quote>)`, "g");
const RULES = {
  html: [new RegExp(String.raw`(?<before><(?:script|link)\b[^>]*?\s(?:src|href)=(?<quote>["']))${FILE}(?=\k<quote>)`, "g"), IMPORTS],
  js: [IMPORTS],
  css: [new RegExp(String.raw`(?<before>@import\s+(?:url\(\s*)?(?<quote>["']?))${FILE}(?=\k<quote>)`, "g")],
};
const ANY_AUTO = new RegExp(`(?<before>)${AUTO}`, "g");
const skipped = (file) => /(^|\/)(assets|vendor|fonts)\//.test(file);

export function stampSite(distDir = "dist") {
  const root = resolve(distDir), name = (file) => relative(root, file).replaceAll("\\", "/");
  const files = [];
  (function walk(dir) { for (const entry of readdirSync(dir)) { const full = join(dir, entry); if (statSync(full).isDirectory()) walk(full); else if (TEXT.test(entry) && !/^assets\//.test(name(full)) && !/(^|\/)(vendor|fonts)\//.test(name(full))) files.push(full); } })(root);
  const source = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));
  const rulesFor = (file) => [...RULES[/\.html$/.test(file) ? "html" : /\.css$/.test(file) ? "css" : "js"], ANY_AUTO];
  const targetOf = (file, path) => {
    if (/^\/\//.test(path) || (/^[^./]/.test(path) && !/\.(html|css)$/.test(file))) return null; // another host, or a bare package name
    const target = path.startsWith("/") ? join(root, path) : resolve(dirname(file), path);
    return existsSync(target) && !skipped(name(target)) ? target : null;
  };
  // The text without version codes, and the files it uses: neither depends on the order the files are read in, so import cycles are fine.
  const plain = new Map(), uses = new Map();
  for (const [file, text] of source) {
    const found = new Set();
    let bare = text;
    for (const rule of rulesFor(file)) bare = bare.replace(rule, (...match) => { const { before, path } = match.at(-1), target = targetOf(file, path); if (target) { found.add(target); return before + path; } return match[0]; });
    plain.set(file, bare); uses.set(file, found);
  }
  const codes = new Map();
  const codeOf = (file) => {
    if (codes.has(file)) return codes.get(file);
    const all = new Set([file]);
    for (const each of all) for (const next of uses.get(each) ?? []) all.add(next);
    const hash = createHash("sha1");
    for (const each of [...all].sort()) hash.update(`${name(each)}\n${plain.get(each) ?? readFileSync(each, "utf8")}\n`);
    codes.set(file, hash.digest("hex").slice(0, 10));
    return codes.get(file);
  };
  let changed = 0, references = 0;
  for (const [file, text] of source) {
    let next = text;
    for (const rule of rulesFor(file)) next = next.replace(rule, (...match) => {
      const { before, path } = match.at(-1), target = targetOf(file, path);
      if (target) { references++; return `${before}${path}?v=${codeOf(target)}`; }
      if (/\?v=auto$/.test(match[0])) throw new Error(`asset versions: ${name(file)} refers to ${path}?v=auto, which does not exist`);
      return match[0];
    });
    if (next !== text) { writeFileSync(file, next); changed++; }
  }
  return { files: files.length, references, changed };
}

export function autoAssetVersions({ distDir = "dist" } = {}) {
  return { name: "auto-asset-versions", apply: "build", enforce: "post", closeBundle: { order: "post", handler() { if (existsSync(resolve(distDir))) stampSite(distDir); } } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { files, references, changed } = stampSite(process.argv[2] ?? "dist");
  console.log(`Asset versions: ${references} references in ${files} files (${changed} rewritten).`);
}
