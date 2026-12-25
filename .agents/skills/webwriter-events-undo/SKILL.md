---
name: webwriter-events-undo
description: "Design custom events and ProseMirror-friendly undo batching in WebWriter widgets: bubbling/composed CustomEvents across shadow DOM, committing drags or rapid input as one undo step, and flushing pending writes in disconnectedCallback. Use when child components communicate with a host widget, or when dragging/typing creates dozens of undo steps."
---

# Custom events & clean undo steps

## Cross-shadow DOM events

- Shadow DOM stops ordinary events at the shadow boundary unless `composed: true` is set.
- To notify a parent widget from a sub-component:

  ```ts
  this.dispatchEvent(new CustomEvent("item-change", {
    detail: { id, value },
    bubbles: true,
    composed: true,
  }))
  ```

- Avoid naming custom events the same as native DOM events (`change`, `input`, `click`).
- Keep payloads plain and serializable. Remember: Shoelace form controls emit `sl-change`/`sl-input` with `detail: {}` — read `.value` or `.checked` from `e.target` (see `webwriter-widget-ui`).

## One user action = one undo step

WebWriter (ProseMirror) records reflected attribute changes and light DOM edits into the document history. Writing a reflected attribute on every `pointermove` or keystroke creates a huge undo stack.

- **Dragging / sliders / drawing:** keep live preview state in `@state()` (not reflected) during the drag. Write the reflected attribute **once** on `pointerup` / `sl-change` (commit).
- **Typing / rapid updates:** debounce writes to reflected attributes (e.g. 200–400 ms), and **flush any pending write in `disconnectedCallback()`** so no edit is lost when the editor recreates or saves the element (see `webwriter-lifecycle`).
- **Batch multiple attributes:** update related fields in the same synchronous handler so ProseMirror groups them together when possible.

## Check in WebWriter

1. Drag or scrub a control continuously, then release.
2. Press **Undo** once: the entire drag reverts in **one step** (not pixel by pixel).
3. Press **Redo** once: the final state returns cleanly.
4. For sub-component events: verify the handler fires on the host widget and stops safely without triggering editor shortcuts (`webwriter-keyboard-events`).

## Sources

Checked on 2026-12-24:

- Web platform `CustomEvent` / Shadow DOM retargeting (`bubbles`, `composed`): MDN / existing kit pattern in `webwriter-child-content`
- Reflected attribute & debounced flush rule: `webwriter-widget-state` and `webwriter-lifecycle`

If something is not covered here, say so and point to https://webwriter.app/docs/.
