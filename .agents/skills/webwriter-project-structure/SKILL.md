---
name: webwriter-project-structure
description: "Recommended folder structure for a WebWriter widget package, as the published packages use it: src/widgets, src/components with *.styles.ts, src/model, snippets/, localization/ and tests/. Use when creating a new widget or package, when a widget file grows large, when adding snippets, translations or tests, or when the user asks where code should go. A recommendation, not a requirement."
---

# Project structure

This is a **recommendation**, not a requirement: WebWriter only needs the `exports` in `package.json` to point to the right files (see `webwriter-add-widget`). Keep the structure an existing project already has, unless the user wants to change it. Moving files needs the user's consent (see `AGENTS.md`), and every moved widget needs a new `source` path.

## Recommended layout

```
package.json, tsconfig.json, lit-localize.json
src/
  widgets/<tag-name>.ts        one file per widget: attributes, lifecycle, render()
  components/                  sub-components and styles: <name>.ts, <name>.styles.ts
  scripts/                     logic without DOM: calculations, parsing, the saved format
snippets/<example-name>.html   one snippet per file, kebab-case
localization/
  <locale>.xlf                 from lit-localize extract (texts in msg())
  generated/                   from lit-localize build; do not edit by hand
  pkg/<locale>.xliff           package name and description (@webwriter/build localize)
  snippets/<locale>.xliff      snippet texts (@webwriter/build localize)
tests/<topic>.test.ts          plus helpers.ts and fixtures/ if needed
```

## How to use it

- **Start small.** A new widget starts with `src/widgets/<tag-name>.ts`. Move styles into `src/components/<tag-name>.styles.ts` and logic into `src/scripts/` as soon as the widget file gets long or a part can be tested on its own. Do not write a whole widget into one large file.
- **Widget file:** only the class with its attributes, lifecycle and the wiring of components. Name it like the tag (`foo-chart.ts` for `<foo-chart>`).
- **Styles:** `export const styles = css\`…\`` in a `*.styles.ts` file, used as `static styles = styles` (or an array of several).
- **Model:** pure functions and types without `this`, DOM or Lit. They are easy to test in `tests/`.
- **Snippets and localization:** the folders `snippets/` and `localization/` sit next to `package.json`, because the tools expect these paths (see `webwriter-snippets`, `webwriter-localization`). From a widget in `src/widgets/`, the generated translations are imported as `../../localization/generated`.
- **Paths in `package.json`:** `"source": "./src/widgets/<tag-name>.ts"`; snippets as `"./snippets/<name>.html"`.

## Sources

Checked on 2026-12-19 on GitHub in https://github.com/webwriter-app

If something is not covered here, say so and point to https://webwriter.app/docs/.
