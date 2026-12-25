---
name: webwriter-existing-widgets
description: "Check whether published WebWriter widgets already do what a planned widget should do, and recommend using or combining them instead of building it again. Read before proposing a widget idea, planning a new widget or a feature that existing widgets may cover (tasks, pages, charts, media, simulations), and when a widget should contain other widgets."
---

# Existing widgets

Many things a developer plans (a quiz task, slides, a chart, a timeline …) already exist as published widgets. Building them again costs time and gives authors two widgets for the same job. Check first, then recommend. The developer decides.

Never build another package's widget into the developer's code: do not install it, import it, register it or copy its code. Authors combine widgets in WebWriter themselves (see "How authors combine widgets").

## 1. Look up what exists

List changes often, so look it up instead of relying on memory. These commands read package metadata only and download no code:

```sh
npm search @webwriter --searchlimit 100
npm view @webwriter/<name> description version license time.modified
```

- Only packages that export widgets count. `@webwriter/build`, `lit`, `widget`, `runtime` and the framework adapters (`react`, `vue`, `svelte`, `angular`) are tools, not widgets.
- Compare the descriptions with what the developer wants learners and authors to do, not with the widget's name.
- Other organizations publish WebWriter widgets too (keyword `webwriter-widget` on npm); mention them only if they fit and say who publishes them.

## 2. Recommend, if one fits

Say which widget fits and how, before writing code. For each one give: package name, npm link (`https://www.npmjs.com/package/@webwriter/<name>`), license, last version and date, and what it covers and what not. Then offer the options:

1. **Use it as it is:** no new widget needed; authors insert the existing one.
2. **Combine:** the new widget only adds what is missing and lets authors put existing widgets inside it (child content, see below).
3. **Build anyway:** if the existing widget does not fit (different interaction, license, missing feature). Say what is different.

Mark what you could not check, e.g. "description only, not tried in WebWriter".

## How authors combine widgets

Tell the developer how this works for authors; the agent does none of it:

1. In WebWriter, the author loads the other widget's package with the package manager (box icon on the left).
2. The author clicks into a paragraph inside the containing widget (its slot) and then clicks the other widget's card in the palette; the widget is inserted at the cursor.

This only works if the containing widget accepts children:

- Its `editingConfig` has a `content` expression, in `package.json` or in an exported `editing-config.json`.
- `flow*` (or `(p | flow)+`, `h2 flow+`) accepts paragraphs and every widget that sets no own `group` (see `webwriter-slots`); the author needs a paragraph in the slot to click into; a tag list such as `<tag>-item+` accepts only those tags, so other widgets cannot go in.
- The widget shows the children with a `<slot>`.

To check a published widget, read `content` with `npm view @webwriter/<name> editingConfig` (it may be missing there if the package uses `editing-config.json`; then say so). For the developer's own widget, see `webwriter-child-content`.

## Sources

Checked on 2026-12-20:

- npm metadata of `@webwriter/*` packages (`npm view`: description, version, date, `editingConfig`); `npm search keywords:webwriter-widget`
- `content` expressions on GitHub: `pages` in `package.json` (`webwriter-page`: `p | flow*`, `webwriter-canvas`: `flow*`), `timeline` and `tasks` in `editing-config.json` (`webwriter-timeline`: `webwriter-timeline-event*`); `<slot>` in `webwriter-timeline.ts` and `webwriter-choice.ts`

If something is not covered here, say so and point to https://webwriter.app/docs/.
