---
name: webwriter-preview-mode
description: "Separate what authors and learners see in a WebWriter widget: edit mode vs. preview mode (the saved document learners get), author settings in part=\"options\" presented on the right side of the widget, hiding author-only UI, and checking with isContentEditable. Use whenever a widget gets author settings, teacher/student behavior, solutions or hints that learners must not see, or when author controls show up in the preview."
---

# Author view and learner view

Edit files only if the user asked for it. For saving the values that authors set see `webwriter-widget-state`; for fullscreen see `webwriter-fullscreen`.

## The two views

WebWriter has no separate "student mode". The learner view is the **saved document**, and the preview shows exactly that.

| | Edit mode (author) | Preview mode (learner) |
|---|---|---|
| Where | Editor iframe with ProseMirror | New iframe with the document serialized like a save (`documentstore.ts`, `preview()`) |
| `contenteditable` attribute | `""` | removed (`html.ts` removes it from all widgets) |
| `this.isContentEditable` | `true` | `false` |
| `this.contentEditable` (property) | `""`, which is falsy *(only with `@webwriter/lit` 2 `LitElementWw`, which overrides it as a string `@property`; on a plain `HTMLElement` it is `"true"`)* | `undefined` *(on a plain `HTMLElement`: `"inherit"`)* |
| WebWriter's editor CSS for `part="options"` | yes | **no** |
| Changes by the user | written into the document (if reflected) | lost when leaving the preview |

Because the preview is rebuilt from saved HTML, only reflected attributes and light DOM children reach it (see `webwriter-widget-state`).

## Detecting the mode

- In code: `this.isContentEditable`. Never `if (this.contentEditable)`: it is `""` in edit mode, so the check is false in both modes.
- In CSS:

  ```css
  :host(:not([contenteditable=true]):not([contenteditable=""])) .author-only { display: none; }
  ```

  For the opposite (only in edit mode): `:host(:is([contenteditable=true], [contenteditable=""]))`.
- `contentEditable` is a reactive property of `LitElementWw`, so `render()` runs again when it changes.

## Author settings in `part="options"`

- Put author settings in **one** direct child of the shadow root with `part="options"`. For several controls use a wrapper: `<div part="options">…</div>`. (Some doc examples still say `part="action"`; that name does nothing.)
- **Required in every widget: hide it in preview yourself.** `part="options"` alone hides nothing in the preview. Use `<div part="options" class="author-only">` with the CSS above. WebWriter's CSS for this part only exists in the editor: in preview the part is shown like normal content.
- **No layout CSS for the options part.** In the editor, WebWriter positions and sizes it (`base.css`: `position: fixed`, width, height, scrolling). Put the controls in it plainly; do not style the options element or wrapper divs inside it unless something looks wrong in WebWriter. Because the element gets a fixed height there, an own flex or grid layout on it spreads its rows over the whole height (`flex-wrap` with the default `align-content`).
- In edit mode:
  - When the editor frame is at least 1130px wide (media query in WebWriter's `base.css`), the part is shown as a sidebar next to the widget, only while the widget is selected.
  - Below 1130px it is shown inside the widget, also when the widget is not selected.
  - It is hidden in fullscreen.
- Events from inside `part="options"` do not reach ProseMirror, so typing and Backspace there do not edit the document.
- Values set there must be reflected attributes, or they are lost in the preview and after saving.

## What belongs where

| Content | Edit mode | Preview |
|---|---|---|
| Settings for authors (allowed actions, difficulty, texts) | `part="options"` | hidden |
| Prefilled state for learners (start values, example data) | set by the author in the widget, saved as attributes | shown as start state |
| Solutions, feedback rules, hints the learner must not see | author-only UI | hidden, but still in the saved HTML |

Hidden content is only hidden visually: whatever is in attributes or light DOM is in the saved file and readable in the page source.

## Preconfigured examples

To give authors ready-made configurations, use snippets (`snippets/*.html` with an `exports` entry), not demo buttons inside the widget. See `webwriter-snippets`.

## How to check

1. In edit mode: options are visible, change a value.
2. Switch to preview: no author controls are visible, the learner state starts with the value set by the author.
3. Interact in preview, switch back: the edit mode shows the author's state again.
4. Undo/redo and the HTML view as in `webwriter-widget-state`.

## Sources

Checked on 2026-12-15:

- Tests in WebWriter (https://run.webwriter.app) with a test widget in edit and preview mode: `contenteditable`, `isContentEditable`, `contentEditable`, visibility of `part="options"` with and without `.author-only`, options in a frame narrower than 1130px
- https://webwriter.app/docs/widgets/editingandsaving, /widgets/rendering, /migrating
- https://github.com/webwriter-app/webwriter: `@webwriter/lit/index.ts` (`contentEditable` property), `@webwriter/core/model/stores/documentstore.ts` (`preview()`), `model/schemas/resource/plugins/base.css` (`::part(options)`), `view/app/editor/nodeviews.ts` (`stopEvent`)

If something is not covered here, say so and point to https://webwriter.app/docs/.
