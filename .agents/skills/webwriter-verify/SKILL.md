---
name: webwriter-verify
description: "Post-change verification checklist for a WebWriter widget before calling a change done: TypeScript, build status, insert/use, HTML view saving, undo/redo, preview and console. Uses a browser tool after asking, otherwise gives the developer a checklist. Use after every change to a widget's code, styles, state or configuration. For browser tool mechanics, see webwriter-browser-testing."
---

# Checking a change in WebWriter

A change is only done when it works in WebWriter. A passing build or test is not enough: saving, undo and the preview only show up in the editor.

## Ask first

Before the first browser test in a session, ask the developer whether you may test in a browser, also when they asked you to test. Say in one or two sentences:

- which browser: pi uses a **separate Chrome** with its own profile, not the developer's Chrome; other agents say which tool and where it opens (e.g. "a new tab in your Chrome").
- what you will do there: the steps below that apply, e.g. insert the widget, use it, preview, read the console.

Write these sentences before the first (for pi agent: `agent_browser`) browser call: pi's permission question shows them, with "Yes, test in this browser for this session". Do not ask a second time in the chat. Other agents ask in the chat and wait for the answer. A yes holds for this session. If the answer is no, give the developer the checklist below instead.

## Who tests

It depends on the agent and its browser tool:

| Agent | Browser tool | How |
|---|---|---|
| pi *(if installed)* | `agent_browser` (optional `pi-agent-browser-native`) in a separate Chrome | After the yes (see "Ask first"), follow `webwriter-browser-testing`; tool calls are in `webwriter-pi-browser` (only included in the pi package). |
| other agents with a browser tool | e.g. Claude in Chrome or an MCP browser tool | After the yes, test in a new tab using `webwriter-browser-testing`. |
| any agent without a browser tool | – | Give the developer the steps below that apply to this change, as a short checklist, and ask for the result (what happened, console messages, a screenshot if something looks wrong). |

If a step fails, find the cause with `webwriter-debugging` before changing code.

If your test tab is open: after every finished change, refresh the package there (package manager off and on, see `webwriter-browser-testing`).

pi's browser runs **headless with its own profile**, not in the user's Chrome; the local package is only there after the user imported it once in that profile (see `webwriter-pi-browser`).

## Before the agent opens WebWriter

- Never start a dev server yourself; the user runs it. Ask if WebWriter does not show the local package.
- Open WebWriter (https://run.webwriter.app) in a new tab. Folder access and other permission prompts are confirmed by the user.
- Do not trigger browser dialogs (`alert`, `confirm`), and do not click controls that open them.
- After a code change, wait for the rebuild. If nothing changes, switch the package manager (box icon on the left) off and on to reload the package; do not restart a server.

## Steps

List or do only the steps that the change touches. When the agent tests, take a screenshot before and after each step that changes something.

0. **Code checks, before the browser.** Run `npx tsc --noEmit -p .` if a `tsconfig.json` exists (otherwise `npx tsc --noEmit <files>`); only errors in the project's own files count, not in `node_modules`. The script `scripts/typecheck.mjs` in this skill's folder does this automatically: `node <this skill's folder>/scripts/typecheck.mjs <changed .ts files>` (exit code 1 = own errors). Ask the user whether the `npm run dev` terminal shows build errors (or read `.ww-dev.log` if the developer pipes `npm run dev 2>&1 | tee .ww-dev.log`).
1. **Insert and use.** Insert the widget (or use the existing one) and do what the change is about: click, type, drag, change options.
2. **Saving.** Switch to the HTML view ("Edit source", `mod+u`) and back. If the button is missing, turn on "Show source editing commands" in WebWriter's settings. The widget must look and behave exactly as before. In the HTML view, check that the changed state is in attributes or child elements (see `webwriter-widget-state`).
3. **Undo and redo.** Undo every change step by step, then redo. Each change comes back, and one action is one step (not one step per mouse move).
4. **Preview.** Open the preview. Author controls (`part="options"`, author-only UI) are hidden, and learners can still use everything meant for them (see `webwriter-preview-mode`).
5. **Console.** Read the console: no new errors or warnings from the widget. Ignore messages that also appear without the widget, and say which ones you ignored.
6. **Combine and repeat.** Errors in shared state and in setup/cleanup often do not show on the first try:
   - Use every control in turn with the others that change the same state (e.g. switch, then button, then switch): all must always show the same state. Start once with system settings such as "reduce motion".
   - Reload the package several times, drag the widget, delete and undo. It must work every time, without new console messages.
   - Canvas/WebGL widgets: several instances in one document.
7. **If touched by the change:** fullscreen (`webwriter-fullscreen`), keyboard and focus (`webwriter-keyboard-events`, `webwriter-focus`), another language (`webwriter-localization`), narrow width and touch (`webwriter-touch-mobile`), delete and re-insert (`webwriter-lifecycle`).
8. **Cold start, if the widget reads CSS values in JavaScript** (canvas, WebGL, charts): load WebWriter with a cold cache, e.g. DevTools → Network → "Disable cache" and a slow network, or block the widget's `.css` briefly. Colors and sizes must be right anyway (see "Tokens in JavaScript" in `webwriter-widget-ui`). Timing errors do not show with a warm cache.
9. **Tests.** If the package has tests, run them (`webwriter-widget-testing`).

## Leave the user's document clean

- Remove everything you inserted for the test, unless the user wants to keep it.
- Install no other packages and change no settings without being asked.
- Close only the tabs you opened. If WebWriter asks about unsaved changes, leave the tab open and tell the user.

## Report

End with a short table with the step numbers and names from "Steps" (the same every time, so results can be compared): step, result (works / fails / not checked), and for failures what happened, with the console message. Say plainly which steps you could not do and why. Do not call the change done while a step fails. Check a quick fix against the rules of the skills (e.g. state in attributes, `webwriter-widget-state`) before calling it done.

## Sources
Checked on 2026-12-23:

- Tested in a test project with a deliberate type error (pi extension, Claude Code hooks, simulated Codex input)

If something is not covered here, say so and point to https://webwriter.app/docs/.
