# skillsmith

Personal fork of [console-craft/skills](https://github.com/console-craft/skills), adapted for **Claude Code**. The original collection targets OpenCode; the OpenCode-specific wiring is kept under [`opencode/`](opencode/) for later updates. Adaptation status and changelog: [ADAPTATION.md](ADAPTATION.md).

## Install (Claude Code)

Requires Node.js (any current version). From a clone of this repo:

```bash
node scripts/install.mjs --dry-run   # show what would change
node scripts/install.mjs             # install everything into ~/.claude
node scripts/install.mjs --only bro,pr-review,codebase-explanations,clarify-intent   # selected skills only
```

`--only` takes skill names, plus `prime` (the command) and `soul` (the instruction). Without it, everything is installed.

It copies the complete skill directories to `~/.claude/skills/`, `commands/prime.md` to `~/.claude/commands/`, and `instructions/soul.md` to `~/.claude/instructions/`, then adds an import block (`@instructions/soul.md`) to `~/.claude/CLAUDE.md`. Re-running is safe. A file that already exists and differs from the repo is skipped and reported; pass `--force` to overwrite it. Use `--no-instructions` to skip the CLAUDE.md part, or `--config-dir <path>` (or `$CLAUDE_CONFIG_DIR`) for a non-default location. Start a new Claude Code session afterwards.

Manual install: copy each `skills/<name>/` directory as a whole into `~/.claude/skills/` (on Windows: `%USERPROFILE%\.claude\skills\`). Do not copy only `SKILL.md`: several skills depend on adjacent files.

## What is included

### Skills (`skills/`)

| Skill | How it runs | What it does |
| --- | --- | --- |
| [`bro`](skills/bro/SKILL.md) | `/bro` only | Restates the previous response in plain, actionable language. |
| [`clarify-intent`](skills/clarify-intent/SKILL.md) | automatic, or `/clarify-intent` | Surfaces consequential ambiguity before planning or implementing. |
| [`codebase-explanations`](skills/codebase-explanations/SKILL.md) | automatic, or `/codebase-explanations` | Fixed templates for System, Location, Behavior, Difference, Decision explanations. |
| [`pr-review`](skills/pr-review/SKILL.md) | `/pr-review` only | Reviews a PR through intent, architecture, and correctness gates. Uses the Difference template from `codebase-explanations`. |
| [`visual-changes`](skills/visual-changes/SKILL.md) | automatic, or `/visual-changes` | Interactive browser walkthrough of a PR, branch, commit, or local diff using a bundled HTML viewer. |

`bro` and `pr-review` have `disable-model-invocation: true`, so Claude never starts them on its own. In Claude Code every skill is also a slash command, which is why the separate command wrappers were removed.

### Commands (`commands/`)

- [`/prime <path>`](commands/prime.md): load a local context file as session context. Standalone, not a skill.

### Instructions (`instructions/`)

- [`soul.md`](instructions/soul.md): conversational tone and personalization, loaded through `~/.claude/CLAUDE.md`. Edit the name inside if needed. It does not override correctness, safety, or workflow requirements.

## Requirements and limits

- `visual-changes` needs a browser that has network access: the viewer loads Flowbite CSS (jsDelivr) and `@pierre/diffs` (esm.sh). Without a connected browser tool, Claude hands you the file path to open yourself. See the Claude Code notes in `skills/visual-changes/references/tour-and-rendering.md`.
- `visual-changes/tests/` are developer checks that need `playwright-cli`; they are not required to use the skill.
- claude.ai skills (zip upload) are not packaged here. `disable-model-invocation` is a Claude Code frontmatter field, so `bro` and `pr-review` would not be explicit-only there.

## OpenCode

Kept for later updates in [`opencode/`](opencode/): the original command wrappers and `workflow-composition.md`, which assumes the external Superpowers and Ponytail setups are installed. In OpenCode, skills go in `~/.agents/skills/<name>/` (or `~/.config/opencode/skills/`), commands in `~/.config/opencode/commands/`, and instruction files are listed in the `instructions` array of `~/.config/opencode/opencode.json`.

## Upstream

`git remote add upstream https://github.com/console-craft/skills` and `git fetch upstream` to compare with the original.

These files are instructions that shape your agent's behavior, not a sandbox or a security guarantee. Review them before installing.
