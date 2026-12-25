---
name: webwriter-pi-browser
description: "How to use pi's agent_browser tool in WebWriter: profile \"webwriter\" in every call, the session's own pinned tab, snapshots and refs, frames, the calls for reading errors (console, errors, eval), marking the test tab, the separate headless Chrome and /ww-browser. Read together with webwriter-browser-testing before any use of agent_browser."
---

# pi's browser tool in WebWriter

What to test and the rules for the test tab are in `webwriter-browser-testing`; this skill only says how to do it with `agent_browser` (pi extension `pi-agent-browser-native`). Without that tool, give the developer the steps instead.

## pi's browser

- It is a **separate Chrome with its own profile** (`~/.pi/agent-browser/profiles/webwriter`), headless by default, not the developer's Chrome. Its windows have their own color (#0da5e9) and the name "WW Agent", so they are easy to tell apart.
- The local package is only there after the developer imported it once in that profile: `/ww-browser` shows the window with WebWriter, then "Create/import" in the package manager. `/ww-browser hide` hides the window again. Empty console output without the local package means nothing; check `localFiles` (see "Finding errors" in `webwriter-browser-testing`).
- Use `profile: "webwriter"` in **every** call. Other profiles are other browsers, without the developer's package.
- In pi, write one or two sentences before the first `agent_browser` call: pi's permission question shows them (see "Ask first" in `webwriter-verify`).

## Your tab

- Open WebWriter with `{"args": ["open", "https://run.webwriter.app/"], "profile": "webwriter"}`. The extension gives every pi session its own pinned tab. Do not create more tabs with `tab new`.
- **Mark your tab** right after opening it and after every reload (see "Marking the test tab").
- When done, leave your session tab as it is: the extension closes it when the pi session ends. Remove your test content first.
- If a click result says `dialogOpened: true`, stop and tell the developer.

## How to act

The loop of agent-browser: `snapshot -i` → act on a ref (`click @e3`) → `snapshot -i` again after every change. Prefer snapshots; take a screenshot only for things the DOM does not show (canvas, layout) or when the developer wants one. Without a ref: `find text "Preview" click` or `find role button click --name "Undo"`.

The document runs in an iframe: to act inside a widget, switch with `frame` (e.g. `frame @e5`, back with `frame main`). Refs from the main frame do not work inside it. Press shortcuts as `press Meta+u` (macOS) or `press Control+u`.

## Reading errors

1. List the tabs: `{"args": ["tab"], "profile": "webwriter"}`. Take the tab whose URL starts with `https://run.webwriter.app` and switch to it if it is not active: `{"args": ["tab", "<tabId>"], "profile": "webwriter"}`. If there is none, ask the developer whether you should open WebWriter, or let them run `/ww-browser` and load the package there.
2. Run all three:
   - `{"args": ["console"], "profile": "webwriter"}`: output of the page's code
   - `{"args": ["errors"], "profile": "webwriter"}`: uncaught exceptions
   - `{"args": ["eval", "--stdin"], "profile": "webwriter", "stdin": "<code>"}` with the script from "Finding errors" in `webwriter-browser-testing`: failed files such as 404s
3. Check and report as described there.

## Marking the test tab

Mark the tab so the developer sees that it is the agent's test tab: a `ww-agent-testing...` prefix in the title and a small label in the corner. Run in the main frame (`frame main`):

```json
{"args": ["eval", "--stdin"], "profile": "webwriter", "stdin": "<code below>"}
```

```js
(() => {
  const prefix = "ww-agent-testing... "
  if (!document.title.startsWith(prefix)) document.title = prefix + document.title
  if (!document.getElementById("ww-agent-badge")) {
    const badge = document.createElement("div")
    badge.id = "ww-agent-badge"
    badge.textContent = "WW Agent test tab"
    badge.style.cssText = "position:fixed;bottom:8px;left:8px;z-index:2147483647;padding:2px 8px;border-radius:4px;background:#c026d3;color:#fff;font:12px sans-serif;pointer-events:none;opacity:.85"
    document.body.append(badge)
  }
  return document.title
})()
```

- The label is outside the document iframe and ignores the mouse (`pointer-events: none`), so it does not change the explorable or block clicks.
- WebWriter may set its own title again (e.g. after the document changes): run the code again before you hand the tab over.
- In screenshots of the layout, mention that the label is yours.

## Sources

- agent-browser 0.45 guide (`agent-browser skills get core`): snapshot and refs, `open`, `frame`, `find`, `dialogOpened` (checked 2026-12-18)
- pi-agent-browser-native 0.9.52 (`dist/extensions/agent-browser/index.js`, README): tool arguments; each pi root session attaches with `--pin-tab` to its own tab, created as `tab new about:blank` if it has none; closing the session closes only that tab (checked 2026-12-18)
- `console`, `errors` and `eval` with the error script: checked on 2026-12-02 with `agent-browser` 0.45.0 and Chrome for Testing 158; only `eval` showed the 404s
- Profile color and name: Chrome profile settings; tab title and label: own code. agent-browser has no tab groups like Claude in Chrome
- `/ww-browser` and `/ww-browser hide`: command of this kit (`.agents/pi/extension.ts`), runs `/browser-auth --profile webwriter https://run.webwriter.app/` or `/browser-auth --profile webwriter --headless`
- Not yet tested with `agent_browser` in pi: whether WebWriter overwrites the title

If something is not covered here, say so and point to https://webwriter.app/docs/.
