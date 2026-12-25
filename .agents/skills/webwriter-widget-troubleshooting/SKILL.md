---
name: webwriter-widget-troubleshooting
description: "Read first for known WebWriter error messages: widgets not appearing, 404 errors for .js (real problem) or .css (usually harmless), Missing bundle file, and TS2882/TS2307 for .css or .svg imports. For unknown causes or general debugging, use webwriter-debugging."
---

# Widget problems and error messages

Diagnose first. Edit files only if the user asked for it. For errors not listed here, follow `webwriter-debugging`. Never run `npm run dev` or `npx @webwriter/build dev` yourself: it keeps running and the user starts it. Say when the user has to start or restart it.

Report only error messages that the user or a tool actually showed, quoted exactly. Never invent or guess messages. To look at the page yourself, use `webwriter-browser-testing` if you have a browser tool. Otherwise say that you cannot see the browser and ask the user to paste the messages. Say "fixed" or "displayed" only after it was checked.

| Symptom | Check |
|---|---|
| Widget not in the list, no error about it | Is it in `exports`? |
| `.js` missing at the `default` path | Is it in `exports`, is `source` correct, was it built, was `dev` restarted? |
| "Missing bundle file expected at ..." | The exported file was not built. First check whether `dev` was started before `exports` changed (compare its start time with the time of `package.json`): if so, the user must restart it. `dev` is the right command, but it reads `exports` only at startup. If it is not running, ask the user to start it: `npm run dev`. Widgets can also be built once with `npx @webwriter/build`; tests need `dev`. |
| 404 for the widget's `.css` | Not the reason a widget is missing, see below. |
| TS2882 or TS2307 for a `.css` or `.svg` import | Type error only, not the reason a widget is missing. Fix: section TypeScript in `webwriter-widget-ui`. |
| Exported, built, still missing | Is this folder the one loaded in WebWriter? Read the browser console. (Published packages also need the `webwriter-widget` keyword.) |

### 404 for a widget's `.css`

Typical console messages for `dist/widgets/<widget>.css`, two per widget without CSS:

- `prosemirroreditor.ts`: the editor links a stylesheet for each widget
- `packagestore.ts` (`checkForMissingMembers`): the bundle check requests it, then ignores a missing widget `.css`

Cause: an export ending in `.*` makes WebWriter request `.js` and `.css`. The build only creates the `.css` if the widget's code imports CSS as a file. Lit `static styles` stay in the `.js`.

Effect: none on showing the widget. `ww-timer` was displayed with both messages. 27 of 97 public widgets with a `.*` export have no `.css`.

Read the widget's source file and `package.json` first. Then name only the one case that applies, with the real file path. If case 3 applies, the answer is: harmless, change nothing.

1. **The widget uses Shoelace components or its `--sl-...` variables** (common in widgets, see `webwriter-widget-ui`): import its theme at the top of the widget's `.ts`. All 23 public packages that publish a widget `.css` do this:

   ```ts
   import "@shoelace-style/shoelace/dist/themes/light.css"
   ```

   Shoelace must be in `dependencies`. The build then creates the `.css` (about 19 kB; larger with `dev`, which adds a source map).
2. **The widget needs its own styles:** use Lit `static styles`, as the docs recommend. `import "./my-widget.css"` creates a `.css`, but according to the docs it does not affect the widget's shadow DOM, so it is typically not what you want.
3. **No Shoelace:** nothing needs fixing for the messages; ignore them. 8 public packages publish no widget `.css`.

Do not create a `.css` in `dist` by hand, and do not import an empty file or Shoelace only to silence the messages. If a widget does import CSS and its `.css` is missing, rebuild.

Adding a CSS import does not change `exports`: a running `dev` rebuilds on save and needs no restart.

A 404 for a `.js` is different: that is a real problem, see the table.

To fix a missing export, use `webwriter-add-widget`.

## Sources

Checked on 2026-12-02:

- https://webwriter.app/docs/debugging/debugging
- https://webwriter.app/docs/widgets/assets
- `@webwriter/core/view/elements/editors/prosemirroreditor.ts` in https://github.com/webwriter-app/webwriter
- Build tests with `@webwriter/build` 1.15.0
- `build.js` of `@webwriter/build` 1.15.0 and `@webwriter/core/model/stores/packagestore.ts` in https://github.com/webwriter-app/webwriter
- All widget packages in https://github.com/webwriter-app and their latest npm versions

If something is not covered here, say so and point to https://webwriter.app/docs/.
