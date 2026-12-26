// The build puts a version code on every reference to our own scripts and styles (scripts/vite-auto-asset-versions.mjs).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { stampSite } from "./vite-auto-asset-versions.mjs";

function site(files, run) {
  const dir = mkdtempSync(join(tmpdir(), "stamp-"));
  const write = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  const read = (path) => readFileSync(join(dir, path), "utf8");
  try { for (const [path, text] of Object.entries(files)) write(path, text); return run({ dir, write, read }); } finally { rmSync(dir, { recursive: true, force: true }); }
}
const code = (text, file) => text.match(new RegExp(`${file.replace(".", "\\.")}\\?v=([0-9a-f]{10})`))?.[1];
const PAGES = {
  "a/index.html": '<link rel="stylesheet" href="./style.css"><script type="module" src="app.js?v=8"></script><script src="/shared.js"></script><a href="app.js">code</a>',
  "a/app.js": 'import { x } from "./part.js";\nconst y = () => import("./late.js?v=auto");\nimport * as T from "../vendor/big.js";',
  "a/part.js": 'export const x = 1;', "a/late.js": 'import "./part.js?v=3";', "a/style.css": '@import "./base.css"; p{}', "a/base.css": "b{}",
  "shared.js": "1", "vendor/big.js": 'import "./other.js"', "vendor/other.js": "2",
};

test("every reference to our own files gets a code, whatever was written by hand", () => site(PAGES, ({ dir, read }) => {
  stampSite(dir);
  const page = read("a/index.html"), app = read("a/app.js");
  for (const file of ["style.css", "app.js", "shared.js"]) assert.ok(code(page, file), file);
  assert.ok(code(app, "late.js")); assert.ok(code(read("a/style.css"), "base.css"));
  assert.equal(code(app, "part.js"), code(read("a/late.js"), "part.js"), "one file has one address everywhere");
  assert.ok(page.includes('<a href="app.js">'), "ordinary links are not touched");
  assert.ok(app.includes('"../vendor/big.js"'), "vendor files keep their address");
}));

test("a changed file changes its own address and those above it, and nothing else", () => site(PAGES, ({ dir, write, read }) => {
  stampSite(dir); const before = read("a/index.html"), part = code(read("a/app.js"), "part.js");
  assert.equal(stampSite(dir).changed, 0, "a second run changes nothing");
  write("a/part.js", "export const x = 2;"); stampSite(dir); const after = read("a/index.html");
  assert.notEqual(code(read("a/app.js"), "part.js"), part); assert.notEqual(code(after, "app.js"), code(before, "app.js"));
  assert.equal(code(after, "style.css"), code(before, "style.css")); assert.equal(code(after, "shared.js"), code(before, "shared.js"));
}));

test("files that import each other work, and ?v=auto to a missing file stops the build", () => {
  site({ "a.js": 'import "./b.js";', "b.js": 'import "./a.js";' }, ({ dir, read }) => { stampSite(dir); assert.ok(code(read("a.js"), "b.js")); assert.ok(code(read("b.js"), "a.js")); });
  site({ "a.js": 'import "./gone.js?v=auto";' }, ({ dir }) => assert.throws(() => stampSite(dir), /gone\.js/));
});
