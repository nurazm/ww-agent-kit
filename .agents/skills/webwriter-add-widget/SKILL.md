---
name: webwriter-add-widget
description: "Add a new widget step by step to an existing WebWriter package: source file, package.json exports entry, dev-build restart, dist check and loading in WebWriter. Use when creating or wiring up a concrete widget file. Not for planning ideas (use webwriter-explorable-design / webwriter-existing-widgets) or minimum requirements overview (use webwriter-widget-basics)."
---

# Add a widget

A new widget needs two things: its `.ts` file and an entry in `exports` in `package.json`. Without that entry, neither the build (`@webwriter/build`) nor WebWriter finds the widget.

Before planning a new widget, check whether a published widget already does it (`webwriter-existing-widgets`) and what learners will do with it (`webwriter-explorable-design`).

Edit files only if the user asked for it. This skill is a guide: there is no `add-widget` command. `npx @webwriter/build` only has `dev`, `preview`, `localize` and `document`.

Never run `npm run dev` or `npx @webwriter/build dev` yourself: it keeps running and the user starts it. Say when the user has to start or restart it.

Replace `ww-timer` with the widget's tag name.

1. **Define the element** (build its UI with `webwriter-widget-ui`). The tag name in `@customElement("ww-timer")` must match the name in the export key. The docs say the package scope is the tag prefix (`@foo/bar` -> `foo-...`). 95 of 98 public widgets do this; `ww-network`, `ww-graph` and `ww-geometry-cloze` do not. Follow the existing widgets in the project.
 ,     
2. **Export it.** Keep the existing entries and add:

   ```json
   "./widgets/ww-timer.*": {
       "source": "./src/widgets/ww-timer.ts",
       "default": "./dist/widgets/ww-timer.*"
   }
   ```

   - `source` is the real path of the source file, relative to `package.json`. For new widgets the recommended place is `./src/widgets/<tag-name>.ts` (see `webwriter-project-structure`); keep the layout of an existing project.
   - Keep `.*` at the end of the key and of `default`.
   - Use the concrete source file. A wildcard such as `"source": "./ww-timer.*"` also builds, but no public widget uses one.
   - `package.json` must stay valid JSON (comma between entries).

3. **Build** use `npx @webwriter/build dev` in the project root directly, or use `npm run dev` which is `npx @webwriter/build dev` as a shorthand if defined in the `package.json` file; `npx @webwriter/build` builds once and rebuilds on changes; run it only if the user asked for a build.

   **After every change of `exports`, the user must restart a running `dev`** (`Ctrl+C`, then `npm run dev` or `npx @webwriter/build dev`). `dev` reads `package.json` once at startup and then only watches the source files of the widgets it knew then. WebWriter itself notices the change of `package.json`, so without the restart it reports "Missing bundle file".

   | Change | Restart `dev`? |
   |---|---|
   | Source code of an exported widget | no |
   | New, renamed or removed widget or test in `exports` | yes |
   | `source` or `default` path | yes |

   If you change `exports`, tell the user to restart `dev`. Do not report the task as done before step 4.

4. **Check the output.** The `.js` file at the `default` path must exist, here `dist/widgets/ww-timer.js`. The path can differ, e.g. `./dist/widgets.*` in some packages. If it is missing, read the build output.

5. **Load it in WebWriter** (Chrome or Edge). The folder must be added as a local package: package managing mode (three boxes icon) -> "Create/import". WebWriter normally reloads after a change of `package.json` or the bundles; otherwise toggle the three boxes icon.

6. **Find it.** Without a `label` in `editingConfig` (for the widget, or for the package under `"."`), the name is the tag name without its first part: `ww-timer` is shown as "Timer".

If it does not appear, use `webwriter-widget-troubleshooting`.

## Sources

Checked on 2026-12-02:

- https://webwriter.app/docs/quickstart
- https://webwriter.app/docs/packages/configuring
- https://webwriter.app/docs/debugging/debugging
- `build.js` of `@webwriter/build` and `@webwriter/core/model/stores/packagestore.ts` in https://github.com/webwriter-app/webwriter
- All widget packages in https://github.com/webwriter-app and their latest npm versions: exports, registered tags and bundle files

If something is not covered here, say so and point to https://webwriter.app/docs/.
