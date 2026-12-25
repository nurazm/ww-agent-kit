---
name: webwriter-widget-basics
description: "Minimum requirements for a WebWriter widget and its package (package.json fields, exports, scope/tag prefix, optional features; targeted at @webwriter/lit 2). Use when starting a new package, checking what is required vs. optional, or choosing an npm scope and tag prefix. Not for step-by-step adding (use webwriter-add-widget)."
---

# What every widget needs

This kit targets **`@webwriter/lit` 2** (with `@webwriter/build` 2). On npm, `@webwriter/lit` 4 is already available; if a project uses `@webwriter/lit` 3 or newer, tell the developer and check rules against `node_modules/@webwriter/lit/README.md` and `webwriter-lit4-migration` before relying on v2 specifics.

Required for a widget to appear:

1. A source file that registers the custom element (the tag name contains a hyphen).
2. An `exports` entry `./widgets/<tag>.*` in `package.json`.
3. The built `.js` file at the path given in `default`.
4. The package loaded in WebWriter: added as a local package or installed from npm.

For new widgets use the `.*` export format. Exports without `.*`, such as `./widgets/foo-mywidget.js` pointing directly to a `.js` file without a build, exist; WebWriter treats them as legacy.

Required for the package, according to the docs:

- `name`: scoped, i.e. `@<scope>/<package>`. WebWriter rejects names without `@`. See "Choosing a scope" below.
- `version`: SemVer. Major version 0 is hidden by default in the package search.
- `keywords`: contains `webwriter-widget`, so the package can be found and installed

Not required: a `.css` file, `LitElementWw` (widgets are HTML elements; it is the base class of the Lit template), `editingConfig`, `tsconfig.json` (recommended, see `webwriter-widget-ui`), icon, snippets, tests, localization. `part="options"` is only needed to show options separately from the content.

UI components should come from Shoelace. A widget loads without it, but the docs expect it: use `webwriter-widget-ui`.

To add a widget step by step, use `webwriter-add-widget`.

## Choosing a scope

`@org` in the docs is a placeholder, not a real scope. The scope is the part between `@` and `/`:

- The official packages use the scope `webwriter` (`@webwriter/<name>`). Only members of the `webwriter` organization on npm can publish under it.
- For your own package choose your own scope: your npm user name or an npm organization you belong to, e.g. `@alice/my-widget`. Only you (or your organization) can publish under it.
- For local development the scope does not have to exist on npm yet. Ask the user which scope to use instead of inventing one.

The docs say the scope is also the prefix of the widget tags: in `@foo/bar` the widgets are `foo-mywidget`, `foo-anotherwidget`. Follow this for new widgets. WebWriter does not check it: some official widgets use `ww-` (`@webwriter/network` has `ww-network`), and local packages with another prefix load too.

## Sources

Checked on 2026-12-02:

- https://webwriter.app/docs/packages/configuring
- https://webwriter.app/docs/widgets/widgets
- https://webwriter.app/docs/widgets/rendering
- `build.js` of `@webwriter/build` 1.15.0 and `@webwriter/core/model/stores/packagestore.ts` in https://github.com/webwriter-app/webwriter
- All widget packages in https://github.com/webwriter-app 
- npm scopes: https://docs.npmjs.com/about-scopes

If something is not covered here, say so and point to https://webwriter.app/docs/.
