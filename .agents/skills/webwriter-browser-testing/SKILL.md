---
name: webwriter-browser-testing
description: "Browser testing workflow and safety rules for WebWriter (run.webwriter.app) with any agent browser tool (tab rules, checking the local package, refreshing after rebuilds, preview, HTML view, undo, and JS error/404 detection). Use after the developer agreed to a browser test (see webwriter-verify), and whenever checking the page, console or 404s in WebWriter. For pi's browser tool details, see webwriter-pi-browser if installed."
---

# Testing in WebWriter with a browser tool

For any browser tool that can open a tab, click, read the page and run JavaScript in it:

- **pi:** the tool `agent_browser`. Also read `webwriter-pi-browser`: how to call it, its separate Chrome, `/ww-browser`.
- **Claude Code:** Claude in Chrome (tools `mcp__claude-in-chrome__*`), in the developer's own Chrome. Start with `tabs_context_mcp`, open your tab with `tabs_create_mcp`, then `navigate`, `find` / `read_page`, `computer` (click, screenshot), `javascript_tool`, `read_console_messages`.
- **Other agents:** their own browser tool, used the same way.
- **No browser tool:** give the developer the steps as a checklist (see `webwriter-verify`).

Open WebWriter only after the developer agreed (see "Ask first" in `webwriter-verify`). Where buttons, panels and shortcuts are: `webwriter-app-navigation`.

## Rules

- **Work in your own tab** with the regular page `https://run.webwriter.app/`, no other URL. In the developer's tabs you may only read the console: do not reload, navigate, click or edit there, as unsaved content can be lost.
- **Never import or install packages yourself**, also not the developer's own local package: do not click "Create/import". The developer imports it (see "Testing flow").
- Change nothing in the developer's documents. Insert test content only in your own tab and remove it afterwards.
- Remove no packages and change no settings unless the developer asked for it.
- **No browser dialogs:** never call `alert` or `confirm`, and do not click delete or leave buttons that ask for confirmation. If a dialog opens anyway, stop and tell the developer.
- Folder access and other permission prompts are confirmed by the developer.
- Never start a dev server; the developer runs it.
- When done: close only the tabs you opened. If WebWriter asks about unsaved changes, leave the tab open and tell the developer.

## Testing flow

Follow these steps in this order, one at a time. Do not insert or try the widget before step 3 is done.

1. **Open the website only.** Open `https://run.webwriter.app/` in your own tab and take a snapshot or screenshot. Tell the developer that WebWriter is open.
2. **Check that the widget's package is there.** Open the package manager (box icon at the top of the palette) and check whether the developer's local package is listed as installed. If yes, go on with step 3. If not, stop and ask the developer to import it themselves: in WebWriter's package manager click "Create/import", choose the widget's folder, allow access, and tell you when it is done. Then check that the package is in the palette.
3. **Refresh.** Click the package manager to close it and click it again, so WebWriter reloads the local package.
4. Only now test the widget (see "Tasks" and the steps in `webwriter-verify`).

**After every finished change** to the widget (code, styles, `package.json`; not after each single edit while you are still working), wait for the rebuild and refresh the package in your tab (step 3), so it shows the current widget. Say that you refreshed.

**Before every question about errors**, refresh first (step 3), wait until the palette is back, then read the errors (see "Finding errors"). Otherwise you may read errors of an old build.

## Acting in the page

- The document runs in an **iframe**, and the widget's own elements are in its shadow DOM. Tools that act on elements may have to switch into that frame first. JavaScript in the main page reaches it through the iframe's `contentWindow`.
- Prefer reading the page (snapshot, accessibility tree, text) over screenshots. Take a screenshot for what the DOM does not show (canvas, layout), before and after each step that changes something, or when the developer wants one.

## Tasks

- **Insert a widget:** done by the developer. They click the entry in the palette; it is inserted at the cursor. Other widgets and snippets of the same package: hover the card, then use the chevron at its right edge.
- **Refresh the local package:** click the package manager off and on. Do this after every rebuild and before reading errors.
- **Preview:** click the eye (top right); click again to return. In the preview, author controls must be hidden.
- **HTML view:** click "Edit source", check the HTML, click it again to return. If the button is missing, the setting "Show source editing commands" is off: it is in the settings, which open as a separate page (popup) with "Open Settings". Turn it on only if the developer agrees.
- **Undo/redo:** click "Undo" / "Redo" step by step and look at the widget after each step.

## Finding errors

Only read. Collect all three; each shows something the others miss:

1. **Console messages** of the page (Claude in Chrome: `read_console_messages`, with `pattern` to filter).
2. **Uncaught exceptions**, if the tool reports them separately.
3. **Failed files such as 404s**, also from before you connected: run this in the main page (Claude in Chrome: `javascript_tool`):

   ```js
   (() => {
     const frames = []
     const walk = root => { for (const n of root.querySelectorAll("*")) { if (n.tagName === "IFRAME") frames.push(n); if (n.shadowRoot) walk(n.shadowRoot) } }
     walk(document)
     const failed = w => w.performance.getEntriesByType("resource").filter(e => e.responseStatus >= 400).map(e => ({ url: e.name, status: e.responseStatus, by: e.initiatorType }))
     const loaded = w => w.performance.getEntriesByType("resource").filter(e => e.name.includes("-local/")).length
     return [window, ...frames.map(f => f.contentWindow)].map((w, i) => { try { return { frame: i, localFiles: loaded(w), failed: failed(w) } } catch (e) { return { frame: i, error: String(e) } } })
   })()
   ```

   `frame` 0 is the editor, the others are its iframes. `failed` lists files with status 400 or higher. `localFiles` counts requests for local packages.

Check before you conclude:

- `localFiles` is 0 in all frames: no local package is loaded in this tab. Say so; this is not "no errors".
- An empty console does not mean that there are no 404s.
- If a call failed, say which one. Never report it as "no errors".

Report every message with its exact URL and status, separated by source. Then read `webwriter-widget-troubleshooting` and say for each whether something must be fixed. A widget's `.css` 404 is usually harmless, a `.js` 404 is not. The browser's resource list can miss files (it is limited, and some servers hide the status): say that your list covers what these calls show.

## Sources

Checked on 2026-12-18:

- `@webwriter/core/viewmodel/commandcontroller/index.ts`: labels, icons and shortcuts of `undo`, `redo`, `togglePreviewMode`, `toggleSourceMode`, `openSettings`
- `@webwriter/core/viewmodel/settingscontroller/index.ts`: setting `showSourceEditor`, label "Show source editing commands"
- `@webwriter/core/view/app/palette/index.ts`: "Create/import"

If something is not covered here, say so and point to https://webwriter.app/docs/.
