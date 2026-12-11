#!/usr/bin/env node
// Read-only preflight check before starting a task:
//   node scripts/preflight.mjs <keyword>
//
// Lists:
//   1. Open PRs whose title or head branch matches <keyword> (via `gh`).
//   2. Remote branches on `origin` matching <keyword> (via `git ls-remote`).
//   3. Up to 15 most recent commits on `origin/main` matching <keyword> (via `git log`).
//
// Never modifies repository state. If `gh` is unavailable/unauthenticated or
// network access to `origin` fails, prints an explicit UNVERIFIED notice and
// exits non-zero so missing checks are never mistaken for "nobody did this".

import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args.length || args.includes("-h") || args.includes("--help")) {
  console.log("Usage: node scripts/preflight.mjs <keyword>");
  console.log("Read-only check for open PRs, remote branches, and recent origin/main commits matching <keyword>.");
  process.exit(args.includes("-h") || args.includes("--help") ? 0 : 2);
}

const keyword = args.join(" ").trim();
if (!keyword) {
  console.error("Error: <keyword> must not be empty.");
  process.exit(2);
}
const needle = keyword.toLowerCase();

function run(cmd, cmdArgs) {
  try {
    const out = execFileSync(cmd, cmdArgs, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 20000,
    });
    return { ok: true, out: out.trim() };
  } catch (err) {
    const stderr = (err.stderr ? String(err.stderr) : "").trim();
    const msg = stderr || err.message || "unknown error";
    const missing = err.code === "ENOENT";
    return { ok: false, missing, msg };
  }
}

let unverifiedCount = 0;

console.log(`=== Preflight check (read-only) for keyword: "${keyword}" ===\n`);

// 1. Open PRs via `gh`
console.log("1. Open PRs (title or branch contains keyword)");
const prRes = run("gh", [
  "pr",
  "list",
  "--state",
  "open",
  "--limit",
  "100",
  "--json",
  "number,title,headRefName,isDraft,url",
]);
if (!prRes.ok) {
  unverifiedCount += 1;
  console.log(`   [UNVERIFIED] Could not query open PRs via \`gh\`: ${prRes.msg.split(/\r?\n/)[0]}`);
  console.log("   -> Do NOT assume there are no open PRs. Check `gh auth status` or network access.");
} else {
  const prs = JSON.parse(prRes.out || "[]");
  const matched = prs.filter(
    (pr) =>
      String(pr.title || "").toLowerCase().includes(needle) ||
      String(pr.headRefName || "").toLowerCase().includes(needle)
  );
  if (!matched.length) {
    console.log(`   (0 matches out of ${prs.length} open PRs)`);
  } else {
    for (const pr of matched) {
      const draft = pr.isDraft ? " [DRAFT]" : "";
      console.log(`   #${pr.number}${draft}  ${pr.title}  (${pr.headRefName})`);
    }
  }
}

// 2. Remote branches on `origin`
console.log("\n2. Remote branches on `origin` (name contains keyword)");
const branchRes = run("git", ["ls-remote", "--heads", "origin"]);
if (!branchRes.ok) {
  unverifiedCount += 1;
  console.log(`   [UNVERIFIED] Could not query remote branches via \`git ls-remote --heads origin\`: ${branchRes.msg.split(/\r?\n/)[0]}`);
  console.log("   -> Do NOT assume no remote branch exists. Check network/remote access.");
} else {
  const branches = branchRes.out
    .split(/\r?\n/)
    .map((line) => line.split(/\t/)[1] || "")
    .filter((ref) => ref.startsWith("refs/heads/"))
    .map((ref) => ref.slice("refs/heads/".length));
  const matched = branches.filter((name) => name.toLowerCase().includes(needle));
  if (!matched.length) {
    console.log(`   (0 matches out of ${branches.length} remote branches)`);
  } else {
    for (const name of matched) console.log(`   origin/${name}`);
  }
}

// 3. Last 15 commits on `origin/main` matching keyword
console.log("\n3. Recent `origin/main` commits matching keyword (up to 15)");
const refCheck = run("git", ["rev-parse", "--verify", "origin/main"]);
if (!refCheck.ok) {
  unverifiedCount += 1;
  console.log(`   [UNVERIFIED] Local ref \`origin/main\` not found: ${refCheck.msg.split(/\r?\n/)[0]}`);
  console.log("   -> Run \`git fetch origin main\` first; do NOT assume origin/main has no related commits.");
} else {
  const logRes = run("git", [
    "log",
    "origin/main",
    "-n",
    "15",
    "--grep",
    keyword,
    "-i",
    "--fixed-strings",
    "--oneline",
  ]);
  if (!logRes.ok) {
    unverifiedCount += 1;
    console.log(`   [UNVERIFIED] Could not read \`origin/main\` history: ${logRes.msg.split(/\r?\n/)[0]}`);
  } else if (!logRes.out) {
    console.log("   (0 matching commits on local origin/main — run `git fetch origin main` if ref may be stale)");
  } else {
    for (const line of logRes.out.split(/\r?\n/)) console.log(`   ${line}`);
  }
}

console.log("");
if (unverifiedCount > 0) {
  console.log(`Preflight INCOMPLETE (${unverifiedCount} check(s) could not be verified). Resolve auth/network before assuming no prior work exists.`);
  process.exit(1);
}
console.log("Preflight COMPLETE (all 3 sources verified; read-only).");
