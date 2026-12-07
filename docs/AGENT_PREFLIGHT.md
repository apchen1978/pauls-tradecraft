# Pre-Work Preflight Check

Before starting any new task, branch, or PR in this repository, run the read-only preflight script once to check whether the same work is already open, in progress on a remote branch, or recently merged into `origin/main`.

## Command

```bash
git fetch origin main
node scripts/preflight.mjs <keyword>
```

Pick a short keyword tied to the area you plan to change (for example: `room03`, `onepager`, `showcase`, `preflight`).

## What It Checks (Read-Only)

1. **Open PRs** (`gh pr list`) whose title or branch name contains `<keyword>`.
2. **Remote branches** (`git ls-remote --heads origin`) whose name contains `<keyword>`.
3. **Recent `origin/main` commits** (`git log origin/main -n 15 --grep=<keyword> -i`) matching `<keyword>`.

The script never edits files, creates commits, or changes GitHub state.

## How to Use the Result

- Paste the output into your task summary or handoff note before editing.
- If a matching open PR, branch, or recent commit appears, inspect it first so you do not duplicate or overwrite existing work.
- If the script reports `[UNVERIFIED]` (for example, `gh` is not logged in or there is no network access), **do not treat that as "no one has done this"** — record the check as `UNKNOWN` and resolve auth or connectivity before assuming the path is clear.
