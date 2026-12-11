# Starting point

> **Purpose:** how to use this folder as the starting point of a new project.
> **Read when:** before the first OpenCode session on this folder.
> **Canonical for:** the copy procedure and the trigger phrase.
> **Do not duplicate:** the initialization protocol (`.opencode/skills/bootstrap-wizard/SKILL.md`).

**Last update:** 2026-12-11

This folder is a starting point, not a project. It is deleted automatically once
the guided initialization completes.

## Requirements

OpenCode, Git and Node.js 18+ for the scripts. Python 3.x and npm only when the
visual system module runs; a modern browser for the preview and the tracker. The
wizard checks the local prerequisites first and offers to install a missing
required tool. The project stack is not checked.

## Procedure

1. Create an empty folder named after the new project. The folder name becomes
   part of the delivered project, so it must not carry the name of this starting
   point.
2. Copy the **contents** of this folder into it. Do not copy `.git`, and never
   reuse a repository that already has history.
3. Open OpenCode with the new folder as the working directory.
4. Send exactly this message:

   ```
   inicializar proyecto
   ```

   `initialize project` and the other declared equivalents work as well.
5. The wizard checks the local prerequisites and the published version. A missing
   required tool stops the run; a newer version is proposed, never forced. If you
   accept the update, the starting files are replaced, `.git`, `.env*`, `data/`,
   extra files and `state.json` are preserved, and the session ends: reopen
   OpenCode and send the trigger again.
6. Answer the five question blocks. Each block allows `defaults`.
7. Review the plan and answer `confirm`.
8. If the project has an interface and `docs/design-system.md` does not exist,
   choose one of fifteen visual systems in the temporary preview. The chosen
   system is written to `docs/design-system.md`; the preview and the temporary
   skill are removed.
9. Review the three or four `prodsec-skills` proposed for the stack and confirm
   the selection; only the selected skills become the pre-deployment gate.

Any other first message receives a single line asking for the trigger. The
bootstrap agent enforces this through `opencode.json` (`default_agent`), the
`.opencode/agents/bootstrap.md` prompt and the bootstrap gate section of
`AGENTS.md`, so the gate survives the loss of any one of them.

## What the initialization leaves behind

- The documentation graph rewritten for the new project, with the included
  standard and its machine checks.
- The module 0 container and the first functional module folder.
- Project agents and skills derived from the chosen stack.
- `docs/design-system.md` when the visual module ran, and the selected
  `prodsec-skills` plus the pre-deployment gate when the owner selected any.
- `scripts/check-docs.mjs` and `scripts/check-identity.mjs` as the project gates.
- `tracker.html` in the root: the visual reader of the project documentation,
  opened in Chrome, Edge or any modern browser after picking the project folder.
- The control comment on line 1 of `PROJECT_STATE.md`.

## What it removes

`.opencode/bootstrap/`, the bootstrap agent, the bootstrap skill, the two
initialization commands and `modo-editar`, `scripts/sanitize-check.mjs`,
`scripts/release-version.mjs`, `scripts/check-prerequisites.mjs`,
`scripts/check-template-version.mjs`, `scripts/update-template.mjs`, `VERSION`,
the temporary visual preview and its skill, and `assets/tracker.jpg` when the
project summary does not use it. The update never copies the clone `.git`: a
later `git init` starts a fresh repository.

The removal invalidates the agent that runs the session, so it happens inside the
final shell invocation and the handover report is the only thing that follows. The
second pass proves the removal before the handover.
