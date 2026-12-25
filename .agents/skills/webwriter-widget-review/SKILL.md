---
name: webwriter-widget-review
description: "Review a whole WebWriter widget package for completeness: go through every important topic (structure, state, edit and preview mode, editor integration, UI, touch, localization, lifecycle, snippets, tests, release metadata), check code and behavior, and report what is done, missing or broken. Use when the user asks whether a widget is complete, ready, correct or what is still missing, and before a release."
---

# Reviewing a widget package

Goal: a list of what is done, what is missing and what does not work. This is a review: change nothing unless the user asks for fixes afterwards.

## How to review

1. Read `package.json`, the widget sources, `lit-localize.json`, snippets and tests.
2. Go through the checklist below. For each item, check the code first; then check behavior in WebWriter with `webwriter-verify` where the item says so.
3. Skip items that do not apply (e.g. fullscreen for a widget without a fullscreen button) and mark them "n/a".
4. Read the linked skill whenever an item is unclear or fails; it has the rules and fixes.

## Checklist

| Area | Check | Skill |
|---|---|---|
| Structure | tag name with the package scope; only the own widget is registered; sub-components via `scopedElements`; every widget, snippet and test in `exports` | `webwriter-widget-basics`, `webwriter-add-widget` |
| State | everything that must be saved is a reflected attribute or a child element; nothing important only in properties or shadow DOM; survives the HTML view and undo (in WebWriter) | `webwriter-widget-state` |
| Edit vs. preview | `isContentEditable` (not `contentEditable`) for the mode; author settings in one `part="options"` element; hidden in preview by the widget itself with `.author-only` (required; `part="options"` alone hides nothing); no own layout CSS for the options part | `webwriter-preview-mode` |
| Child content | `content` in the editing config if the widget holds editable content or child widgets | `webwriter-child-content` |
| Keyboard and focus | keys used by the widget do not trigger the editor; `focus()` delegates to the main element | `webwriter-keyboard-events`, `webwriter-focus` |
| Fullscreen | works in edit mode (`.ww-fullscreen`) and preview (`:fullscreen`) | `webwriter-fullscreen` |
| UI | only suggestions, never errors: a look that fits the project (own style or Shoelace), WebWriter's UI guidelines | `webwriter-widget-ui` |
| Touch and small screens | container queries, pointer events, no hover-only actions, 44 px targets (in WebWriter at phone width) | `webwriter-touch-mobile` |
| Localization | every visible string in `msg()`, including canvas and chart texts; `localize` set; translations complete for the configured languages | `webwriter-localization` |
| Lifecycle | every global listener, observer, timer and animation loop is stopped in `disconnectedCallback` | `webwriter-lifecycle` |
| Snippets | if present: in `exports` and `editingConfig`, insert without errors | `webwriter-snippets` |
| Tests | tests exist for the pure logic (e.g. parsing saved state) and run | `webwriter-widget-testing` |
| Release metadata | `name`, `version`, `description`, `license`, `repository`, keyword `webwriter-widget`, `./icon`, `scripts.prepublishOnly`, README | `webwriter-release` |
| Code hygiene | no `console.log` in production code; no secrets (`.env`, keys) in the repository | – |
| Errors | console clean while using the widget (in WebWriter) | `webwriter-verify`, `webwriter-widget-troubleshooting` |

### Always wrong when it occurs

Most items above depend on what the widget is meant to do (not every widget prints, has options or saves every property). These three are wrong whenever they appear; report them as broken:

| Code | Why it is wrong | Fix |
|---|---|---|
| `this.contentEditable` as a condition, e.g. `if (this.contentEditable)` | never true in `@webwriter/lit` 2 widgets: `LitElementWw` overrides `contentEditable` with `@property({type: String, attribute: true, reflect: true})`, so it is `""` in edit mode and `undefined` in preview *(on a plain `HTMLElement`, `""` becomes `"true"`)* | `this.isContentEditable` |
| `.ww-printable` in CSS or code | WebWriter never sets this class; while printing it sets `.ww-beforeprint` on the widget | `.ww-beforeprint` |
| more than one `part="options"` element | WebWriter shows every options part at the same place in the sidebar, so they overlap and cannot be read | one `part="options"` element that holds all author settings |

Useful searches: `grep -n "console.log"`, visible strings in templates without `msg(`, `addEventListener` on `window`/`document` without a matching removal, `@property(` without `reflect: true` for saved values.

## Report

One table: area, status (done / missing / broken / n/a / not checked), finding with file and line, and the skill that explains the fix. Order by severity: lost data (state) and errors first, then missing features, then style. Say which items were only checked in the code and not in WebWriter. End with the three most important next steps and ask whether to fix them.

## Sources

Checked on 2026-12-24:

- "Always wrong when it occurs", tested on 2026-12-24 in https://run.webwriter.app with a `@webwriter/lit` 2.2.0 widget
- WebWriter docs: https://webwriter.app/docs/widgets/widgets, https://webwriter.app/docs/widgets/rendering, https://webwriter.app/docs/widgets/ui-guidelines/behaviour, https://webwriter.app/docs/designing/designing, https://webwriter.app/docs/snippets/snippets, https://webwriter.app/docs/snippets/configuring
If something is not covered here, say so and point to https://webwriter.app/docs/.
