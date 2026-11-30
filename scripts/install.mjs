#!/usr/bin/env node
// Installs skillsmith into the user-level Claude Code config.
//
//   node scripts/install.mjs [--dry-run] [--force] [--no-instructions] [--config-dir <path>]
//
// - skills/<name>/      -> <config>/skills/<name>/   (complete directories)
// - commands/*.md       -> <config>/commands/
// - instructions/*.md   -> <config>/instructions/ and imported from <config>/CLAUDE.md
//
// Existing files that differ from the repo are never overwritten unless --force is given.
// Config dir: --config-dir, else $CLAUDE_CONFIG_DIR, else ~/.claude.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const dryRun = flag("--dry-run");
const force = flag("--force");
const withInstructions = !flag("--no-instructions");
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = path.resolve(
  option("--config-dir") || process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude"),
);

const report = { copied: [], unchanged: [], conflicts: [] };

function listFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue; // never follow or copy symlinks
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function installFile(src, dest) {
  const content = fs.readFileSync(src);
  if (fs.existsSync(dest)) {
    if (fs.readFileSync(dest).equals(content)) {
      report.unchanged.push(dest);
      return;
    }
    if (!force) {
      report.conflicts.push(dest);
      return;
    }
  }
  report.copied.push(dest);
  if (dryRun) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

function installTree(srcDir, destDir) {
  for (const file of listFiles(srcDir)) {
    installFile(file, path.join(destDir, path.relative(srcDir, file)));
  }
}

// Skills: copy each complete directory.
const skillsRoot = path.join(repo, "skills");
for (const name of fs.readdirSync(skillsRoot)) {
  const dir = path.join(skillsRoot, name);
  if (fs.statSync(dir).isDirectory()) installTree(dir, path.join(config, "skills", name));
}

// Commands (standalone, not skills).
installTree(path.join(repo, "commands"), path.join(config, "commands"));

// Instructions, imported from the user-level CLAUDE.md.
if (withInstructions) {
  installTree(path.join(repo, "instructions"), path.join(config, "instructions"));

  const claudeMd = path.join(config, "CLAUDE.md");
  const begin = "<!-- skillsmith:begin -->";
  const end = "<!-- skillsmith:end -->";
  const imports = fs
    .readdirSync(path.join(repo, "instructions"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => `@instructions/${f}`);
  const block = `${begin}\n${imports.join("\n")}\n${end}`;
  const existing = fs.existsSync(claudeMd) ? fs.readFileSync(claudeMd, "utf8") : "";
  let next;
  if (existing.includes(begin) && existing.includes(end)) {
    next = existing.replace(new RegExp(`${begin}[\\s\\S]*?${end}`), () => block);
  } else {
    next = existing + (existing && !existing.endsWith("\n") ? "\n" : "") + (existing ? "\n" : "") + block + "\n";
  }
  if (next !== existing) {
    report.copied.push(`${claudeMd} (import block)`);
    if (!dryRun) {
      fs.mkdirSync(config, { recursive: true });
      fs.writeFileSync(claudeMd, next);
    }
  } else {
    report.unchanged.push(`${claudeMd} (import block)`);
  }
}

console.log(`${dryRun ? "[dry run] " : ""}Config dir: ${config}`);
console.log(`${dryRun ? "Would write" : "Written"}: ${report.copied.length}`);
for (const f of report.copied) console.log(`  + ${f}`);
console.log(`Already up to date: ${report.unchanged.length}`);
if (report.conflicts.length) {
  console.log(`Skipped, differs from repo (re-run with --force to overwrite): ${report.conflicts.length}`);
  for (const f of report.conflicts) console.log(`  ! ${f}`);
  process.exitCode = 2;
}
