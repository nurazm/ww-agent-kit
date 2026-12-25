---
name: webwriter-keyboard-events
description: "Which keyboard and mouse events of a WebWriter widget reach the editor (ProseMirror) and which stay in the widget. Use whenever a widget handles keys (Backspace, arrows, Space, Escape, shortcuts), has a focusable canvas or inputs, or when typing in a widget edits or deletes document content."
---

# Keyboard and events in the editor

Edit files only if the user asked for it.

In edit mode, WebWriter decides per event whether ProseMirror sees it (`stopEvent` in `nodeviews.ts`). It depends on the widget's `editingConfig[...].content` (see `webwriter-child-content`).

| Widget | Events from the widget's shadow DOM |
|---|---|
| Leaf widget (no `content`), or `content` that is not a flow expression (e.g. `<prefix>-item+`, `script?`) | stay in the widget, except keyboard events with Ctrl/Cmd, `contextmenu` and types listed in `editingConfig[...].propagateEvents` |
| `content` is a flow expression (`flow*`, `(flow)*`, `p \| flow*` …), or an inline/textblock widget | are passed on to ProseMirror |

Events from inside `part="options"` never reach ProseMirror.

- Leaf widgets (tested): an input and a focusable area (`tabindex="0"`) received Backspace, arrows and Space without deleting the widget.
- Flow widgets (read in the source, not tested): controls outside `part="options"` may need `e.stopPropagation()`, or ProseMirror also handles their keys.
- Escape: ProseMirror uses it to end fullscreen. In a leaf widget it does not get there while a focusable element inside has focus (see `webwriter-fullscreen`).
- To pass certain event types on to ProseMirror from a leaf widget, list them: `"editingConfig": {"./widgets/my-widget": {"propagateEvents": ["keydown"]}}`.

## Sources

Checked on 2026-12-15:

- Test in WebWriter (https://run.webwriter.app)
- https://github.com/webwriter-app/webwriter: `@webwriter/core/view/app/editor/nodeviews.ts` (`stopEvent`), `view/app/editor/editor.ts` (`handleDOMEvents`)

If something is not covered here, say so and point to https://webwriter.app/docs/.
