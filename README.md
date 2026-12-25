# WebWriter Agent Kit

The WebWriter Agent Kit helps you build, test and release [WebWriter](https://webwriter.app) widgets with a coding agent. It is a set of skills and rules that the agent reads. You can use it in two ways:

- **With your own agent:** if you already use Claude Code, Codex, Cursor, Antigravity or another agent that reads `AGENTS.md` and Agent Skills, add the kit to that agent.
- **With pi and KI:connect, if you have no agent or no subscription:** [pi](https://pi.dev) is a free coding agent for the terminal. Like every coding agent, it needs a language model to think with. As a student in NRW, you can use the models of [KI:connect.nrw](https://kiconnect.nrw) with your own API key. The kit sets pi up for KI:connect, so you only add your key.

## What you get

- **30 skills** (`webwriter-*`), plus one for pi's browser: widget basics, saved state, edit mode and preview, slots and child content, events/undo, JSON state migration, accessibility, `@webwriter/lit` 4 reference, localization, snippets, testing in WebWriter, release, and more. The agent reads a skill when your task needs it. Every skill lists its sources.
- **Modern Web Guidance** by Google Chrome: current web platform practice (CSS, accessibility, browser APIs), installed by the setup.
- **Rules in `AGENTS.md`**: the agent's role, how it checks facts, the checks after every change (TypeScript, build, browser console) and when it asks for permission.
- **pi only, an extension**: KI:connect models and network use.

## Requirements

- **Node.js 22.19 or newer** (pi; Modern Web Guidance needs 22+). For pi's optional browser extension (`pi-agent-browser-native`), Node `^24.22.3` or `>=26.13.1` is required.
- A widget project: a package with `@webwriter/build` (`^2.0.0`), whose build you run with `npx @webwriter/build dev`/ `npm run dev`. This kit targets **`@webwriter/lit` 2**; for `@webwriter/lit` 3/4 projects, see the warning in `AGENTS.md` and the `webwriter-lit4-migration` reference skill.
- Access to this repository on GitHub.

## Quick start

### If you intend to use pi with KI:connect

Choose this way if you do not use a coding agent yet, or have no subscription for one.

**What pi is:** [pi](https://pi.dev) is a coding agent that runs in your terminal: you chat with it in your widget project, and it reads and changes your files, runs commands and answers questions. pi itself brings no language model; it connects to one of many model providers.

**What the kit adds to pi:** you install the kit into pi as a package. It brings the skills and the rules, plus a pi extension that

- adds the KI:connect models to pi, so there is nothing to configure,
- asks you before the agent runs a command, changes a file or uses the network,
- checks the agent's TypeScript changes before it answers.

**What KI:connect is:** [KI:connect.nrw](https://kiconnect.nrw) gives students of universities in North Rhine-Westphalia (NRW) access to language models. You use it with your own KI:connect API key. Your code and prompts then go to KI:connect. These models are ready in pi once the kit is installed:

| Model | Name in pi (`/model`) |
|---|---|
| Qwen 3.8 27B | `kiconnect/qwen3.8-27b` |
| gpt-oss 120B | `kiconnect/gpt-oss-120b` |
| Mistral Small 4 119B | `kiconnect/mistralai-mistral-small-4-119b` |

You can switch between them at any time with `/model`.

1. **Install pi** (once per computer):
   ```bash
   npm install -g @earendil-works/pi-coding-agent
   ```
2. **Install the kit** in your widget project:
   ```bash
   cd path/to/your-widget
   pi install -l git:github.com/nurazm/ww-agent-kit
   ```
   `-l` installs it for this project only; leave it out to install it for all your projects. pi asks whether you trust the project: the kit only loads in trusted projects.
3. **Start pi** in the same folder with `pi`, and **save your KI:connect key** (once per computer): type `/login kiconnect` and paste the key. pi keeps it in `~/.pi/agent/auth.json`, outside your projects and readable only by you. Without a key, pi shows a warning at start.
4. **Choose a model** with `/model`: pick one of the KI:connect models from the table above.
5. **Say "Set up the WebWriter kit".** The agent adds its rules to `AGENTS.md`, installs Modern Web Guidance and keeps the kit's files out of git; it asks before each step. Then restart pi.

**Other providers:** `/login` also signs you in to other providers, with an API key (e.g. Anthropic, OpenAI) or with a plan you already pay for (e.g. a ChatGPT plan). pi does not offer a Claude subscription: for that, use Claude Code (next section). You do not need `npx skills add` with pi: the package already contains the skills.

### If you intend to use your own Claude Code, Codex, Cursor, Antigravity agent

1. Download this repository: "Code" → "Download ZIP" on GitHub, or `git clone https://github.com/nurazm/ww-agent-kit`.
2. Copy its folder `.agents/skills` into your widget project, so that the skills are in `<your project>/.agents/skills/webwriter-…`. For Claude Code, copy the same skill folders into `<your project>/.claude/skills/` too: Claude Code reads skills there. In your widget project:
   ```bash
   mkdir -p .agents .claude
   cp -R /path/to/webwriter-agent/.agents/skills .agents/
   cp -R .agents/skills .claude/   # Claude Code only
   ```
   The Finder on macOS hides folders that start with a dot: `Cmd+Shift+.` shows them. Your own skills in these folders stay.

   Or with one command, which also creates the copies for Claude Code and can update them later: `DISABLE_TELEMETRY=1 npx skills add nurazm/ww-agent-kit` (third-party tool, choose your agent when it asks).
3. Start your agent and say **"Set up the WebWriter kit"**. It writes the rules into `AGENTS.md` (for Claude Code also a `CLAUDE.md` that points to it) and keeps agent files and secrets out of your npm package. For Claude Code and Codex it offers hooks for an automatic TypeScript check: errors after the agent's changes go back to it before it answers (Codex: not tested yet).
4. Restart the agent, so it reads the new rules.

Without an agent for the setup, copy `AGENTS.md` of this repository into your project (for Claude Code also a `CLAUDE.md` with the line `@AGENTS.md`). Keep your own rules outside the `webwriter-agent` markers: "Update the WebWriter kit" replaces the text between them.

The setup also installs Modern Web Guidance (see below) and adds the kit's files (`.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, …) to your `.gitignore`: they stay out of your repository, and every developer installs the kit themselves.

### Tested with

| Agent | Status |
|---|---|
| pi 1.10 with KI:connect | installed as package, skills and rules load |
| Claude Code | skills, rules and TypeScript hooks work |
| Codex, Cursor, Cline, GitHub Copilot, Antigravity | not tested yet; they read `AGENTS.md` and/or `.agents/skills` (see `webwriter-setup` for agent-specific pointers if needed) |

## Using the agent

Ask in your own words, for example:

- "Who are you?"
- "Add an option that lets the author choose the color."
- "Why is my attribute not saved?"
- "Translate the widget into German."
- "Test the widget in WebWriter and check the console."

Keep your build running yourself (`npx @webwriter/build dev` or `npm run dev`); the agent never starts it, and asks you whether the build shows errors. After a change it runs TypeScript, asks about the build and, if you agree, checks the widget in WebWriter. It suggests commits but never commits itself.

## Updating

- **pi:** `pi update --extensions`. If the rules in `AGENTS.md` are older than the kit, pi says so in its welcome: say "Update the WebWriter kit".
- **Other agents:** download the repository again and copy `.agents/skills` again as above, or run `DISABLE_TELEMETRY=1 npx skills add nurazm/ww-agent-kit` again: it replaces the kit's skills, also ones you copied by hand. Then say "Update the WebWriter kit".

Updates replace the installed skills, including changes you made to them. Put your own rules into `AGENTS.md` outside the `webwriter-agent` section: that part is never changed.

## API keys and privacy

- **KI:connect key:** `/login kiconnect` stores it in `~/.pi/agent/auth.json`, outside your projects and readable only by you. Keys and sign-ins of other providers go there too (`/login`).
- **DeepL key** for `npm run localize`: `DEEPL_API_KEY=…` in `.env` (`@webwriter/build` reads it).
- **`.env` stays private:** the setup adds it to `.gitignore` and `.npmignore`. With pi, every agent tool call that names `.env` is blocked.
- **Where your code goes:** to the provider of the model you use: KI:connect with pi, Anthropic with Claude Code, OpenAI with Codex. Check your institution's rules before you use a model with unpublished code.
- **Telemetry:** if you use `npx skills`, `DISABLE_TELEMETRY=1` turns off its anonymous telemetry. The setup turns off the telemetry of Modern Web Guidance (`.mwgrc`).

## Permissions

With pi, the extension asks before every terminal command, file change, read outside the project and other tool (e.g. the browser): "Yes, only this", "Yes, all … in this project (this session)" or "No". Reading inside the project and the skills is free. Approvals last until pi is closed or `/new`; they are not saved. `.env` is always blocked.

Other agents use their own permission system (e.g. Claude Code asks before commands and file changes). The rules in `AGENTS.md` ask every agent to explain in one or two sentences what it is about to do and why.

## Browser tests (optional)

With a browser tool, the agent can open WebWriter in its own tab, look at your widget and read the console (skills `webwriter-browser-testing`, `webwriter-verify`). It asks before it opens WebWriter. Without a browser tool, it asks you for console messages instead.

- **Claude Code:** with [Claude in Chrome](https://claude.com/claude-in-chrome), it works in new tabs of your own Chrome, where your local package is already loaded. Claude in Chrome groups and marks its tabs itself.
- **Codex and others:** their own browser tool, if they have one (not tested).

### pi

pi's browser tools (skill `webwriter-pi-browser`) use the third-party pi package [pi-agent-browser-native](https://www.npmjs.com/package/pi-agent-browser-native) (tested with `0.9.52`; latest on npm is `0.9.93`) and the `agent-browser` CLI (`0.45.0`; latest `0.45.1`), and need Node `^24.22.3` or `>=26.13.1`. Install them once:

```bash
npm install -g agent-browser@0.45.0 && agent-browser install
pi install npm:pi-agent-browser-native@0.9.52
```

pi's browser is a separate Chrome with its own profile, headless by default. Set it up once:

1. In pi: `/ww-browser`. This opens the profile as a visible window.
2. In that window: load your local package with "Create/import" in WebWriter's package manager.
3. Optional: give the profile its own color and the name "WW Agent" (Chrome menu → Customize Chrome), so you can tell its windows apart from your own Chrome. The agent also marks its tabs with "ww-agent-testing..." in the title and a small "WW Agent test tab" label.
4. `/ww-browser hide` hides the window again.

## Modern Web Guidance 

[Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) by Google Chrome (code Apache-2.0, guides CC BY 4.0) adds a skill with current web platform practice (CSS, accessibility, browser APIs), which the agent queries over the network. It is part of the kit: "Set up the WebWriter kit" installs it, with its telemetry off. To install it yourself, in your widget project:

```bash
DISABLE_TELEMETRY=1 npx -y modern-web-guidance@latest install --telemetry=false
```

The `webwriter-*` skills come first where they differ (see `AGENTS.md`).

## License

MIT, see [LICENSE](LICENSE). Modern Web Guidance and pi-agent-browser-native have their own licenses.
