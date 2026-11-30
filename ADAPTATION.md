# ADAPTATION.md

Fork personal al [console-craft/skills](https://github.com/console-craft/skills) (remote `upstream`), adaptat pentru Claude Code. Skillurile au fost scrise inițial pentru OpenCode.

Reguli: comportamentul original se păstrează; `bro` și `pr-review` rămân doar cu invocare explicită (`disable-model-invocation: true`); fiecare skill se tratează ca director complet.

## Status

| Item | Tip | Status | Note |
|---|---|---|---|
| bro | skill | adapted | text neschimbat; funcționează ca `/bro` |
| clarify-intent | skill | adapted | text neschimbat |
| codebase-explanations | skill | adapted | text neschimbat |
| pr-review | skill | adapted | text neschimbat |
| visual-changes | skill | adapted | adăugat „Claude Code" în `references/tour-and-rendering.md`, `tests/README.md` |
| commands/prime.md | command | adapted | neschimbat (`$ARGUMENTS` funcționează în Claude Code) |
| instructions/soul.md | instruction | adapted | numele completat; încărcat prin `~/.claude/CLAUDE.md` |
| opencode/ (4 wrappers + workflow-composition) | OpenCode | moved | păstrate pentru actualizări ulterioare |

Valori de status: `original` / `in progress` / `adapted` / `moved`.

## Verificat vs neverificat

- Verificat: `scripts/install.mjs` (copie, idempotență, conflicte, `--force`, bloc import în CLAUDE.md) într-un director de test; frontmatter (`name` = nume director), linkurile relative din toate `SKILL.md`; skillurile instalate sunt identice cu cele din repo.
- Neverificat: rularea efectivă în Claude Code (descoperirea skillurilor, `/bro` ca slash command, importul `@instructions/soul.md`, deschiderea viewerului în browser). De testat la prima utilizare.

## Changelog

### 2026-11-30: adaptare inițială pentru Claude Code

- Wrapper-ele `commands/{bro,clarify-intent,codebase-explanations,pr-review}.md` mutate în `opencode/commands/`: în Claude Code skillul este deja slash command, iar un wrapper cu același nume ar dubla/încurca.
- `instructions/workflow-composition.md` mutat în `opencode/instructions/`: depinde de Superpowers și Ponytail, care nu sunt instalate și nu se instalează fără aprobare. Neîncărcat implicit.
- `instructions/soul.md`: placeholder-ul pentru nume înlocuit cu „Laurentiu".
- `visual-changes`: secțiune „Claude Code" în ghidul de randare (director în afara repo-ului, CDN-uri necesare, browser tool doar dacă e conectat); `tests/README.md` explică faptul că testele sunt doar pentru dezvoltare.
- Adăugat `scripts/install.mjs` și README nou pentru Claude Code.
- Neadaptat: claude.ai skills (zip); `disable-model-invocation` nu e suportat acolo.
