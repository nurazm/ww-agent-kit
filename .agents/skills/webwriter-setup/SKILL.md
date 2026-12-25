---
name: webwriter-setup
description: "Set up or update the WebWriter agent rules in a widget project after the skills were copied into the project (by hand or with npx skills add): writes the webwriter-agent section into AGENTS.md, makes CLAUDE.md point to it, installs Modern Web Guidance, and keeps agent files and secrets out of git and the npm package. Use when the developer asks to set up or update the WebWriter kit or agent rules, when AGENTS.md has no \"webwriter-agent\" section, or when that section is older than agents-section.md."
---

# Set up the WebWriter agent rules

Installing the skills does not add the rules that every session needs: agents read those from `AGENTS.md`. This skill adds them.

Do it only when the developer asked for it or agreed. Before each file change, say which file changes and how, and ask.

## 1. AGENTS.md

The section is in `agents-section.md` in the same folder as this `SKILL.md`: `.agents/skills/webwriter-setup/` (or `.claude/skills/webwriter-setup/`) when the skills are in the project, the package folder when the kit is installed as a pi package. Copy it exactly, with a copy command or by reading and writing the file. Never retype, shorten or translate it.

| Current state | Do |
|---|---|
| no `AGENTS.md` | create it: first line `# AGENTS.md`, an empty line, then the section |
| `AGENTS.md` without a line starting with `<!-- webwriter-agent:start` | append an empty line and the section at the end; change nothing else |
| the section in `AGENTS.md` (from the line `<!-- webwriter-agent:start …` to the line `<!-- webwriter-agent:end -->`) has exactly the text of `agents-section.md` | nothing to do: the section is current |
| the text differs | replace everything from the line `<!-- webwriter-agent:start …` to the line `<!-- webwriter-agent:end -->`, both included, with `agents-section.md`; change nothing outside |

Tell the developer: their own rules belong outside the markers; the text between them is replaced on every update.

## 2. Agent pointer files (`CLAUDE.md`, other agents)

- **Claude Code** reads `AGENTS.md` natively only when there is no `CLAUDE.md` (v2.1.277+).
  - no `CLAUDE.md`: create it with the single line `@AGENTS.md`.
  - `CLAUDE.md` without `@AGENTS.md`: add the line `@AGENTS.md` and an empty line at the top.
- **Cursor, Cline, GitHub Copilot, Codex, Antigravity, pi:** modern versions read `AGENTS.md` and/or `.agents/skills/` directly. Only if a team uses an older setup that ignores `AGENTS.md`, ask whether to add a short pointer file (e.g. `.github/copilot-instructions.md`, `.cursor/rules/webwriter.mdc`, or `.clinerules`) referencing `AGENTS.md` — do not create extra files unasked.

## 3. Keep agent files and secrets out of the npm package

- If `package.json` has a `files` list, npm publishes only those files: skip this step and say so.
- Otherwise `.npmignore` decides what is left out; without a `.npmignore`, npm uses `.gitignore`. If there is no `.npmignore`, create it from the lines of `.gitignore`, but **without `dist` or `dist/`**: the built widgets in `dist/` must be published (see `webwriter-release`).
- Add the lines that are missing: `.env`, `.env.*`, `.agents/`, `.claude/`, `.codex/`, `.pi/`, `AGENTS.md`, `CLAUDE.md`, `.mwgrc`, `skills-lock.json`.
- If an existing `.npmignore` leaves out `dist`, tell the developer; do not change it on your own.

## 4. Keep agent files and secrets out of git

Every developer installs the kit themselves, so its files do not belong in the project's repository. Add the lines that are missing to `.gitignore` (create it if needed), under a comment line `# WebWriter agent kit`: `.env`, `.env.*`, `.agents/`, `.claude/`, `.codex/`, `.pi/`, `AGENTS.md`, `CLAUDE.md`, `.mwgrc`, `skills-lock.json`.

- Tell the developer: `.env` can hold API keys, e.g. `DEEPL_API_KEY` for `npx @webwriter/build localize`; and their own rules in `AGENTS.md` and own skills in `.agents/` are then not committed either.
- `.gitignore` does not affect files git already tracks. If `git ls-files` lists some of these files, name them and ask whether git should stop tracking them (`git rm --cached <file>`, the file stays on disk). Do not run it without a yes.

## 5. Modern Web Guidance

The kit uses Modern Web Guidance for web platform topics (see `AGENTS.md`).

- If there is no `.mwgrc`, create it with `{"telemetry": false}`: it turns off the usage data that Modern Web Guidance sends.
- If `.agents/skills/modern-web-guidance` does not exist, install it in the project: `DISABLE_TELEMETRY=1 npx -y modern-web-guidance@latest install --telemetry=false` (needs network and Node.js 22 or newer). If it fails, show the error and give the developer the command.

## 6. Automatic TypeScript check (optional, Claude Code and Codex)

With pi, the kit's extension already does this: skip this section. For Claude Code and Codex, hooks can do the same: after the agent changed `.ts` files, they run the TypeScript check once when it wants to stop, and send the errors back so it fixes them before answering (once; then it must name them). Errors inside `node_modules` are left out.

Explain this to the developer and ask before adding it. It needs `.agents/skills/webwriter-verify/scripts/agent-hook.mjs` (installed with the skills) and Node.js. Add only the hooks of the agent the developer uses; merge them into an existing file and keep its other settings and hooks; do not add them twice. `WEBWRITER_AGENT_TYPECHECK=0` turns the check off.

**Claude Code**, in `.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/.agents/skills/webwriter-verify/scripts/agent-hook.mjs record" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/.agents/skills/webwriter-verify/scripts/agent-hook.mjs stop" }] }
    ]
  }
}
```

The developer can see the hooks with `/hooks`. On Windows, these shell commands need Git Bash.

**Codex**, in `.codex/hooks.json` (not tested with Codex yet; Codex loads project hooks only in trusted projects, and the developer reviews them with `/hooks`):

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "apply_patch|Edit|Write", "hooks": [{ "type": "command", "command": "node .agents/skills/webwriter-verify/scripts/agent-hook.mjs record" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node .agents/skills/webwriter-verify/scripts/agent-hook.mjs stop", "timeout": 120 }] }
    ]
  }
}
```

Tell the developer to restart the agent afterwards.

## 7. Report

List the changed files and suggest a commit. The kit's files are in `.gitignore` (step 4): every developer of the project installs the kit themselves (see the kit's README).

## Sources

- Claude Code reads `AGENTS.md` natively only without a `CLAUDE.md` (from v2.1.277): https://code.claude.com/docs/en/memory 
- `skills-lock.json` and `npx skills install`: https://github.com/vercel-labs/skills 
- `.mwgrc` with `"telemetry": false`: https://github.com/GoogleChrome/modern-web-guidance
- Claude Code hooks: https://code.claude.com/docs/en/hooks and https://code.claude.com/docs/en/hooks-guide 
- Codex hooks: https://learn.chatgpt.com/docs/hooks 

If something is not covered here, say so and point to https://webwriter.app/docs/.
