# visual-changes tests

Developer-only checks for the bundled viewer (`../references/template.html`). They are not needed to use the skill.

- `*.browser.js` are Playwright `run-code` scripts. The header of each file shows the original invocation (`playwright-cli -s=visual-changes-check run-code --filename=...`), which requires the `playwright-cli` tool to be installed separately and a served copy of the template. Nothing here installs it.
- `*-work.md` are the original author's work logs for each viewer feature. They are history, not instructions; do not treat them as tasks to run.
