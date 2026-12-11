---
name: Bootstrap wizard
description: Guided, one-time project initialization for this repository. Use only when the owner sends the exact bootstrap trigger while `.opencode/bootstrap/state.json` reports `pending`.
---

# Bootstrap wizard

This skill runs the whole initialization. It replaces the placeholder content of
the repository with the project that the owner describes, removes every leftover
of the starting point, and audits the result before handing over.

Run the stages in order. Never skip a confirmation. Never write project files in
the interview stage.

## Stage 0 — preconditions

1. Read `.opencode/bootstrap/state.json`. If `status` is not `pending`, stop and
   say initialization already completed.
2. Check the local prerequisites. Run `node scripts/check-prerequisites.mjs`.
   - If the shell reports that `node` is not found, treat Node.js as missing.
   - If a required tool is missing, stop and ask `instalar` / `manual` / `cancelar`.
     On `instalar`, run the command for the platform, re-run the check and, if the
     current shell cannot see the new tool, ask the owner to reopen OpenCode. Never
     continue with a missing required tool.
   - Python and npm are optional at this point; the visual stage checks Python again
     before it runs.
3. Check the published version. Run `node scripts/check-template-version.mjs`.
   - Exit 2 (source unreachable or no published tag): report one line and continue.
   - Update available: show local and remote and ask `actualizar` / `continuar` /
     `cancelar`.
     - `actualizar`: run `node scripts/update-template.mjs --to <tag> --yes`, write
       the handover line and stop. The update is the last tool interaction of the run:
       it replaces the bootstrap agent. The next run starts in the new version.
     - `continuar`: proceed and record the version in the final report.
     - `cancelar`: stop.
   - The update refuses when `state.json` is not `pending` or when the folder
     carries a Git history.
4. Read `AGENTS.md`, the bootstrap gate section, `PROJECT_STATE.md`, `docs/WORKFLOW.md` and
   `docs/DOC-STANDARD.md`. Do not read module backlogs.
5. Check the current directory name. If it still carries the name of the
   starting point, warn the owner once: the folder name is part of the delivered
   project and is not renamed from inside the session.
6. Do not run `git` in the project yet.

## Stage 1 — interview

Ask one block per message. Wait for the answer before the next block. Accept
`defaults` for the whole block. Six questions maximum per block and no long
explanations.

### Block A — identity

1. Project name, as it appears in titles and package names.
2. One sentence: what it is, for whom, and which problem it solves.
3. Project type: (1) full-stack with database (recommended) · (2) backend or API
   only · (3) frontend only · (4) command-line tool or library.
4. Commercial basis: internal · commercial product · open source · research.
5. First module to build, in the owner's words.

### Block B — architecture and solutions

1. Repository layout: monorepo with one repository (recommended) · separate
   repositories · single package.
2. Backend shape: layered `api → service → repository → domain` (recommended) ·
   MVC · serverless functions · none.
3. Coupling contract: REST with a written contract (recommended) · GraphQL ·
   RPC · none.
4. Authentication: own session with an httpOnly cookie (recommended) · bearer
   token · external provider (OIDC) · none.
5. Data store: PostgreSQL (recommended) · MySQL · SQLite · document database ·
   none; and how migrations are applied.

### Block C — stack

1. Backend language, framework and version.
2. Frontend framework, build tool, styling and state management.
3. Local runtime for the database: container compose (recommended) · local
   service · hosted instance.
4. Development ports, environment-variable prefix and configuration file.
5. Testing tools per layer, and whether a continuous integration pipeline is
   planned.

### Block D — working method

1. Development cycle: modules with analysis → proposal → approval →
   implementation → closure (recommended) · trunk-based with short tasks ·
   kanban board.
2. Documentation depth: the full standard included in `docs/` (recommended) ·
   index and module files only · README only.
3. Language of the artifacts (English recommended) and the languages of the user
   interface.
4. Versioning: local Git only (recommended) · remote included; branch model;
   whether milestones get tags.
5. Only when the answer to 4 includes a remote: the commit author name and email
   as literal values, or `global` to inherit the configured identity; the remote
   URL and the branch to track. Never propose an address taken from another
   repository and never assume the configured global identity belongs to the
   owner.
6. Whether to download the newest published build of the visual tracker into
   `tracker.html` (recommended: yes). The download is verified and never blocks
   the run: an unreachable source leaves the shipped file in place.

### Block E — agents and skills

1. Confirm the proposed set, derived from blocks B and C: a backend skill, a
   frontend skill, a database skill, an API-only or command-line skill when the
   stack has that layer, `secure-coding`, and the three audit subagents. Say
   which ones do not apply.
2. Any domain skill the project needs from day one (for example payments, file
   ingestion, geographic data, reporting). Free text or `none`.
3. Gate strictness: blocking audits at module closure (recommended) · advisory
   only.
4. Any name, author, hostname or identifier from a previous attempt that must
   not appear anywhere. Free text or `none`. Treat the answer as confidential:
   use it only as an audit term and never write it into a file.

## Stage 2 — plan (confirmation required)

Write the answers to `.opencode/bootstrap/state.json` under `plan`, as one object
per block, and show a summary of at most twelve lines: name, type, stack,
modules, generated agents and skills, purge terms given, whether the tracker is
downloaded and, when a remote was chosen, the commit identity and the remote URL.
The summary also says whether the visual module will run and that the security
catalogue will be reviewed; the conditional outcomes are recorded under
`plan.design` and `plan.security`.

Ask one question: `confirm`, or the corrections. Write nothing else until the
owner answers `confirm`.

## Stage 3 — UI/UX design freeze (conditional)

Run this stage only when the project has an interface (type 1 or 3, or a frontend
framework other than `none`) and `docs/design-system.md` does not exist. If the
file exists, skip to Stage 4 and use it.

1. Check Python 3.x and npm/npx. If either is missing, stop and offer to install
   it; never invent the visual system and never skip the module silently.
2. Load the `ui-ux-pro-max-skill` (`nextlevelbuilder/ui-ux-pro-max-skill`)
   temporarily. Install it in a temporary location or in
   `.opencode/skills/ui-ux-pro-max/`; never add it to `opencode.json`; remove it
   after the freeze.
3. Analyse the project domain and the first module. Generate fifteen complete visual
   systems: name, tone, full HEX palette (background, surface, primary, accent,
   text, success, warning, danger, info, border, muted) and a heading/body type
   pair. The fifteen must be genuinely distinct: different style families, not
   fifteen variants of one look. If the interface needs a dark theme, define both
   themes. Each proposal states the contrast for body text and interface elements.
4. Build `.tmp-ui-preview.html` in the repository root: one self-contained file,
   inline CSS and JavaScript, a selector with fifteen entries (tabs, a list or a
   grid) and a representative mockup with navbar, cards, primary and secondary
   buttons (default, hover, focus, disabled), a form (label, input, select, error,
   helper), status badges and the real type hierarchy. The mockup updates for the
   selected proposal. Fonts may use a Google Fonts link with a system fallback.
   Do not use project assets or a build step.
5. Tell the owner the local path and ask them to open it in the browser. Wait for
   the choice; there is no default.
6. On the choice: delete `.tmp-ui-preview.html` and verify it is gone; remove the
   temporary skill install; write `docs/design-system.md` at or under 100 lines
   following the `design-system.md` skeleton of `docs/DOC-STANDARD.md` §7.1. The
   colour table uses `Token` · `Theme` · `Hex` · `Use`; the type table uses `Role`
   · `Family` · `Size / weight / line height`.
7. Record the choice under `plan.design`. If a CSS variables or Tailwind file
   already exists, write the tokens there. On a clean initialization there is no
   source file: the tokens stay in `docs/design-system.md` and the first frontend
   module materializes them; do not create source code. The scaffold writes the
   links in `PROJECT_STATE.md` §5 and `ARCHITECTURE.md` §6, the route row in
   `AGENTS.md` §3 and the decision in `DECISIONS.md`.
8. Record the freeze: `docs/design-system.md` is the only visual source; the skill
   is never loaded again unless the owner requests a visual change.

## Stage 4 — security skill selection

Run this stage after the stack and architecture are closed, before the scaffold.

1. Read only the catalogue index of `RedHatProductSecurity/prodsec-skills`:
   `module/AGENTS.md` and/or `docs/skills-index.md`. Do not read the 138 skill
   bodies. Prioritise `secure_development` and `security_testing` for the chosen
   stack.
2. Cross the real project surface (public APIs, authentication/JWT, database,
   containers, secrets/environment, CI/CD, LLMs/MCP, file ingestion, payments)
   with the catalogue. Ask for any missing surface; never invent it.
3. Propose three or four concrete skills in a short table: skill name, why it
   applies, and the validation it contributes before deployment. Wait for the
   owner's confirmation; the owner may select a subset or none.
4. Install only the selected skills in `.opencode/skills/prodsec-<skill-id>/`,
   with `SKILL.md` and the required `reference/` files. Keep the `name`,
   `description`, `license` and `origin` fields. Record the source repository and
   the pinned commit under `plan.security`; the scaffold writes the decision.
5. The scaffold wires the gate: `AGENTS.md` §2 and §3; `docs/WORKFLOW.md` §5;
   block H of `.opencode/agents/quality-gate.md`; the line in
   `.opencode/agents/security-auditor.md` when it is kept; the third-party notice.
   When no skill is selected, the scaffold removes block H and the gate lines.
6. The selection is recorded under `plan.security`; the scaffold writes the
   decision and does not claim the gate is exercised. The first run's evidence
   goes to the module `CHANGELOG.md` and an accepted gap to
   `SECURITY-BACKLOG.md`.

## Stage 5 — scaffold

Replace the placeholder content. Keep the structure and the rule identifiers of
the included documentation standard; write facts, never invented ones.

| Target | Action |
|---|---|
| `PROJECT_STATE.md` | Rewrite §1–§9 with the answers. Keep the control comment on line 1 exactly as it is. Link `docs/design-system.md` in §5 when the visual module ran. |
| `README.md` | Rewrite as a free-form project summary: what the project is, stack, local startup, structure and current state. One line for `docs/design-system.md` and one for the selected security gate when they exist. No front block, no numbered slots, no bootstrap or version tooling. |
| `AGENTS.md` | Delete the bootstrap gate section entirely and fill §2–§3 with the chosen stack, gates, languages, the commit-identity rule, the design freeze and the selected security gate. Remove the rows and bullets that do not apply. |
| `opencode.json` | Remove `default_agent` and prove it with a search that returns nothing. Adjust permissions and the agent list to the generated set. |
| `docs/ARCHITECTURE.md` | Fill §1–§10 with the layers, the coupling, the data model sketch, the conventions and the testing strategy. Add one line in §6 that points to `docs/design-system.md` when it exists; never copy the tokens. |
| `docs/design-system.md` | Keep the file written in Stage 3; do not regenerate it. Omit it when the visual module did not run. |
| `docs/DECISIONS.md` | Replace the placeholder rows and record `D-01…D-NN`, dated with today, one per architectural choice, with context and reason. Include the visual system and the selected security skills when they exist. |
| `docs/api-contract.md` | Set the title to `# <Project> API contract — v0.1`, the base path, the cross-cutting conventions and the error table. Keep the change history with its first row, dated the initialization date. |
| `docs/WORKFLOW.md` | Keep the cycle chosen in block D; adjust versioning, ports and gate commands. Keep the visual wording and the §5 gate only when they apply; remove them otherwise. |
| `docs/DOC-STANDARD.md` | Set the title and remove vocabulary that the chosen stack does not use. The design-system registry and its checks stay as the form contract. |
| `docs/GLOSSARY.md` | Replace the seed rows with the terms of the chosen stack and domain; leave the rest for later modules. |
| `docs/RELEASES.md` | Empty release table with `—` in `Contract`; the first row arrives with the first tag. |
| `docs/SECURITY-BACKLOG.md` | Keep §1 and §2 as explicit absences and fill them only with facts the answers support. |
| `docs/DOCUMENTATION-BACKLOG.md` | Empty entries table with its vocabularies. |
| `docs/modules/00-core/` | Rewrite the scope, the `CR-NN` invariants, §9, `BACKLOG.md` and `CHANGELOG.md` for the chosen stack. |
| `docs/modules/01-<slug>/` | Create the five files from `.opencode/bootstrap/module-templates/`, with the module name and the first module scope. |
| `THIRD-PARTY-NOTICES.md` | Replace the selected-skills section with the selected skills, their source commit and license; remove the section when none was selected. |
| `.env.example` | Create only if the stack has configuration; one line per variable, no secret. |
| `.gitignore` | Adjust to the chosen stack; never remove the environment and secret entries. |

Then generate the project agents and skills:

- `.opencode/agents/quality-gate.md` — compose the checklist from the blocks of
  the layers present, with the real commands of the chosen stack. Include the
  commit-identity check (`node scripts/check-identity.mjs`) in every
  composition, whatever the layers. Keep block H only when Stage 4 selected at
  least one skill; otherwise omit it.
- `.opencode/agents/security-auditor.md` — keep it only if block B has an
  authentication surface. Add the selected-skill line only when Stage 4 selected
  at least one skill.
- `.opencode/agents/docs-auditor.md` — keep as included.
- `.opencode/skills/<layer>-conventions/SKILL.md` — one per layer present, using
  `.opencode/bootstrap/skill-recipes.md` as the outline: read first, rules,
  verification, output. The frontend recipe reads `docs/design-system.md`; the
  secure-coding recipe applies only the selected `prodsec-skills`.
- Remove any generated skill whose layer does not exist.

Then finish the content:

- Include the versioning and artifact-language choices of block D in `D-01…D-NN`.
- Include the visual system and the selected security skills in `D-01…D-NN` when
  they exist; never record the fifteen rejected proposals.
- `docs/design-system.md`: keep it at or under 100 lines, set its `**Status:**`
  to `approved` with the initialization date in parentheses and its
  `**Last update:**` to the initialization date, link it from
  `PROJECT_STATE.md` §5 and `ARCHITECTURE.md` §6, and name the UI route in
  `AGENTS.md` §3.
- When the visual module did not run, remove the UI route row, the §1 interface
  step, the design-freeze bullet and the temporary-preview bullet from
  `AGENTS.md`, and the interface wording of `docs/WORKFLOW.md` §2 and §7.
- When at least one `prodsec-skill` was selected, write the gate in `AGENTS.md`
  §2–§3, the `### Pre-deployment security gate` subsection of
  `docs/WORKFLOW.md` §5, block H of `quality-gate.md`, the line in
  `security-auditor.md` when it is kept, and the selected-skills section of
  `THIRD-PARTY-NOTICES.md`; record the selection in `DECISIONS.md`.
- When no `prodsec-skill` was selected, remove the security gate bullets from
  `AGENTS.md` §2–§3, the `### Pre-deployment security gate` subsection of
  `docs/WORKFLOW.md` §5 and block H from `quality-gate.md`.
- The selected `prodsec-skills` stay in `.opencode/skills/prodsec-*` and are
  listed in `THIRD-PARTY-NOTICES.md`; the rest of the catalogue is never copied.
- `README.md` is usage information only: no prerequisites check, no version
  check, no fifteen proposals and no security catalogue.
- Record the commit identity as a decision: it is configured per repository in
  `.git/config`. Never transcribe the address into `DECISIONS.md`,
  `PROJECT_STATE.md` or any other document.
- `PROJECT_STATE.md` §2: the `Versioning` row states the model and the remote
  host, never the commit address.
- Set every `**Last update:**`, every `**Status:**` date, the first row of
  `docs/api-contract.md` §4 and the first entry of
  `docs/modules/00-core/CHANGELOG.md` to the initialization date.
- Rewrite `docs/modules/00-core/` so that no invariant, item or entry of the
  starting point survives.
- Name in `AGENTS.md` §3 the skills actually generated and delete the rows of
  layers that do not exist.
- Compose `.opencode/agents/quality-gate.md` from the blocks of the layers
  present: build and tests always; contract, data store, interface and
  accessibility only when the project has that layer. Never keep a block for a
  layer that does not exist.
- Adapt the layer nouns of `docs/WORKFLOW.md` §2, `AGENTS.md` §2 and
  `docs/ARCHITECTURE.md` §1 to the project type; a command-line or
  interface-only project inherits no backend, endpoint or screen wording.
- Replace every `{{...}}` marker of the module templates; the module changelog
  never mentions the initialization.
- In `README.md`, add one line that opens `tracker.html` in Chrome, Edge or any
  modern browser and explains that it reads `PROJECT_STATE.md` and `docs/` to show
  the documentation visually, and that it is a generated viewer never edited by
  hand.

Do not create source code, packages, containers or test files: the first module
delivers them after its own approved proposal.

## Stage 6 — purge

Remove the starting point, in this order:

1. Every placeholder: `not recorded` stays only where the fact is genuinely
   unknown; `<NN>`, `<name>`, `<project>`, `{{...}}` and similar markers disappear.
2. Every wording that describes a starting point, a template, a previous attempt,
   a foreign author, a foreign host or a foreign module.
3. Every reference to an identifier, tag, port, account or path that the answers
   did not produce.
4. `.tmp-ui-preview.html`, the temporary `.opencode/skills/ui-ux-pro-max/`
   install and `assets/tracker.jpg` when the project summary does not use it.
   Verify the first two are gone.
5. `.opencode/bootstrap/module-templates/` once the module folders exist.
6. Do not delete the audit tooling yet.
7. No governed document links to the project summary, and the summary opens with
   `<!-- Not a project source: outside the documentation standard. Agents: do not use this file as evidence. -->`.
8. No delivered document describes the initialization as a future event or names
   it as the origin of the files.

## Stage 7 — automatic second pass

This stage is not optional and is not delegated to the owner.

1. `node scripts/sanitize-check.mjs --terms "<terms from block E question 4>"`.
   The command is read-only. Zero findings is the only acceptable result.
2. `node scripts/check-docs.mjs --strict`. Zero blocking findings is the only
   acceptable result.
3. `grep -rnE "\{\{|guided initialization"` excluding `.git`, `node_modules`
   and `tracker.html`. Zero matches is the only acceptable result.
4. `grep -rn "2026-11-16"` excluding `.git` and `tracker.html`. The only
   matches are the rows of `docs/DOC-STANDARD.md` §13.
5. The `docs-auditor` also covers `docs/design-system.md`; `E-14` checks its
   length. The selected `prodsec-skills` are third-party content: the provenance
   check skips `.opencode/skills/prodsec-*` and `THIRD-PARTY-NOTICES.md` records
   their licenses.
6. Launch the `docs-auditor` subagent with the input `all`. It reads every
   `.md` and reports stale content, foreign content, contradictions,
   placeholders, orphans and rule violations. Wait for its report.
7. Fix every blocking finding and every advisory finding that costs one edit.
   Then rerun steps 1 to 4, and rerun the auditor in delta mode if the fixes
   renamed sections or touched more than two files.
8. Read the final output of the scripts and greps and paste the counts in the
   report. Never claim a pass without the literal output.

## Stage 8 — final purge and handover

1. Set `.opencode/bootstrap/state.json` to `{"format": 1, "status": "done"}`.

2. Run the whole purge and its verification in **one** shell invocation, in this
   order, chained so the call stops at the first failure:

   1. `node scripts/sanitize-check.mjs --terms "<terms from block E question 4>"`.
   2. `node scripts/check-docs.mjs --strict`.
   3. Delete `.opencode/bootstrap/`, `.opencode/skills/bootstrap-wizard/`,
      `.opencode/commands/inicializar-proyecto.md`,
      `.opencode/commands/initialize-project.md`,
      `.opencode/commands/modo-editar.md`, `scripts/release-version.mjs`,
      `scripts/sanitize-check.mjs`, `scripts/check-prerequisites.mjs`,
      `scripts/check-template-version.mjs`, `scripts/update-template.mjs` and
      `VERSION`.
   4. Run the term scan — `grep -rniE "plantilla|template|scaffold|boilerplate" .`
      excluding `.git`, `node_modules`, `tracker.html`,
      `.opencode/agents/bootstrap.md` and `.opencode/skills/prodsec-*` — and
      accept exactly two lines: the control comment on line 1 of
      `PROJECT_STATE.md` and the `CONTROL_LINE` constant of
      `scripts/check-docs.mjs`, which the gate needs to verify G-21.
   5. Delete `.opencode/agents/bootstrap.md` **last**.

   Deleting `.opencode/agents/bootstrap.md` invalidates the agent that is running
   the session. The two gates and the term scan run before it, so a finding still
   leaves a session able to fix it; after it, the run writes the report and calls
   nothing else.

3. If a tool call is rejected anyway, retry that same call once, never twice. If it
   is rejected again, stop and ask the owner to reopen the session. A follow-up
   the owner asks for in a later turn runs under the default agent, outside this
   run.
4. If the owner chose versioning in block D, inspect `.git` before proposing
   anything. If `.git` does not exist, propose `git init` plus the first commit
   with explicit paths. If `.git` exists, do not run `git init`: verify it is an
   empty repository (no commits) with no remote pointing to the starting point;
   otherwise stop. Never reuse a `.git` directory that came with the copy. Before
   committing:

   1. Write the identity confirmed in block D question 5 into the repository
      with `git config --local user.name "<name>"` and
      `git config --local user.email "<email>"`. Skip both only when the owner
      answered `global`.
   2. Read them back with `git config --local --get user.name` and
      `git config --local --get user.email` and show the literal output.
   3. Stop and ask the owner when no identity is configured, when the email
      differs from the one confirmed, or when the email or the name matches a
      purge term from block E question 4.
   4. After the commit, run `node scripts/check-identity.mjs` and
      `git log -1 --format='%an <%ae>'`. Zero findings is the only acceptable
      result; paste both outputs in the report.
5. If the owner accepted the tracker download in block D question 6, run
   `node scripts/update-tracker.mjs` and paste its literal output. Exit code 0 is
   the only acceptable result. On exit code 2 the source is unreachable: keep the
   shipped file, say so in the report and never retry more than once. A mismatch
   in the checksum or in the version is a failure of the download, not of the
   project: keep the shipped file and report it.

6. Report in at most fifteen lines: project name, type, stack, generated agents
   and skills, the template version used and whether an update was declined, the
   design system and selected security gate when they exist, the two script
   results, the term scan, the files that were removed, the control comment kept,
   the commit identity verified, the tracker version, and the next step — the
   analysis of module 1.
   Include one sentence that `tracker.html` sits in the root, that Chrome, Edge or
   any modern browser opens it after picking the project folder, and that it shows
   the documentation visually without writing to it.

## Stop conditions

Stop and ask the owner when: an answer contradicts a previous one; a required
prerequisite is missing and the owner does not install it; the local version
cannot be determined, the update fails, or the owner accepts the update (stop
after it); the chosen stack has no skill recipe and the owner must describe the
conventions; a file named in Stage 5 does not exist; Python or npm is missing
before Stage 3 and the owner does not install it; the owner does not choose a
visual proposal; the `prodsec-skills` catalogue is unreachable or the owner does
not confirm the skills; a script reports a blocking finding that the available
information cannot fix; the identity check reports a commit that is not the agreed
one; the folder still carries the name of the starting point and the owner has not
acknowledged it; or the folder carries a foreign `.git` at Stage 8.
