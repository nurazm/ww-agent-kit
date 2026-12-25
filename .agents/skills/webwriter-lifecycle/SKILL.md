---
name: webwriter-lifecycle
description: "Set up and clean up a WebWriter widget correctly when it is added, removed or recreated: connectedCallback and disconnectedCallback, global listeners on window or the document, observers, timers and animation loops. Use whenever a widget adds a listener outside its own element, uses ResizeObserver, MutationObserver, setInterval or requestAnimationFrame, or when it gets slower, reacts twice or throws errors after undo, drag and drop or deleting."
---

# Lifecycle and cleanup

A widget element does not live as long as the document. WebWriter (ProseMirror) removes and creates widget elements while the author edits:

- When the node's type or `id` changes, the editor drops the element and creates a new one.
- Undo, cut and paste, drag and drop, deleting and switching to the HTML view can also remove an element and insert a new one. Treat every `disconnectedCallback` as possibly final.

Everything the widget set up outside itself keeps running after removal unless the widget stops it. Then the old element still reacts to keys, runs its timers or holds memory.

Edit files only if the user asked for it.

## Rules

- **Start in `connectedCallback`, stop in `disconnectedCallback`.** Not in the constructor: `connectedCallback` can run several times for the same element, so starting there pairs with stopping in `disconnectedCallback`.
- Always call `super.connectedCallback()` / `super.disconnectedCallback()`. `LitElementWw` sets the locale and re-applies the attributes there.
- Clean up everything that points outside the element:

| Set up | Clean up |
|---|---|
| `window` / `this.ownerDocument` `.addEventListener` | `removeEventListener` with the same function (store it in a field), or one `AbortController` per connection |
| `ResizeObserver`, `MutationObserver`, `IntersectionObserver` | `.disconnect()` |
| `requestAnimationFrame` loop | `cancelAnimationFrame` and a "running" flag |
| `setInterval` / `setTimeout` | `clearInterval` / `clearTimeout` |
| a pending debounced attribute write | write it now (flush), so no change is lost |
| WebGL context (`new THREE.WebGLRenderer`, `canvas.getContext("webgl")`) | `renderer.dispose()` **and** `renderer.forceContextLoss()`, remove the canvas, dispose geometries and materials. `dispose()` alone keeps the context. Chrome keeps 16 contexts per page; a 17th takes the context of the oldest, which may belong to another widget |
| media, workers, sockets, third-party instances (charts, maps) | `pause()`, `terminate()`, `close()`, `destroy()` |

- Listeners on the widget itself or in its shadow DOM (`@click` in the template) need no cleanup.
- Use `this.ownerDocument`, not the global `document`, for document listeners: the widget runs inside the editor iframe.

```ts
#abort?: AbortController
#resize = new ResizeObserver(() => this.redraw())
#timer?: number // from setInterval, if the widget runs something

connectedCallback() {
  super.connectedCallback()
  this.#abort = new AbortController()
  this.ownerDocument.addEventListener("keydown", this.#onKey, {signal: this.#abort.signal})
  this.#resize.observe(this)
}

disconnectedCallback() {
  this.#abort?.abort()
  this.#resize.disconnect()
  clearInterval(this.#timer)
  this.#flushPendingWrite()
  super.disconnectedCallback()
}
```

Start an observer on an element from the shadow DOM (e.g. a canvas) in `firstUpdated`; it is disconnected the same way.

If the setup needs the shadow DOM (canvas, WebGL, a chart in a `<div>`), put it in a `setup()` that can run more than once and a matching `teardown()`. Call `setup()` from `firstUpdated()` and from `connectedCallback()` when `this.hasUpdated` is true and nothing is set up; call `teardown()` from `disconnectedCallback()`. `firstUpdated()` runs only once per element: if the editor re-inserts the same element, setup only in `firstUpdated()` leaves it empty.

Setup that can fail (WebGL refused, missing API) goes into `try/catch` and shows a short message in the widget instead of breaking it. three.js still logs the error before your `catch` gets it: the red console line alone does not mean the widget is broken. `Error creating WebGL context` means `getContext()` returned `null`: WebGL is not available in that tab at that moment. The widget cannot fix that; check in a freshly loaded tab before changing code.

## How to check

1. Insert the widget, use it (type, drag, open menus, start anything it runs), then delete it, undo, and drag it to another place. Reload the package several times (package manager off and on). For canvas/WebGL widgets, also put several instances in one document.
2. Afterwards: no errors in the console, no doubled reactions (e.g. a key handled twice), CPU calm after deleting.
3. Search the code: every `addEventListener` on `window` / `ownerDocument` / `document`, every `observe(`, `requestAnimationFrame` and `setInterval` has a counterpart in `disconnectedCallback`.

## Sources

Checked on 2026-12-15:

- `@webwriter/core/view/app/editor/nodeviews.ts`: `update()` returns `false` when the node type or `id` changes,  ProseMirror creates a new element
- `@webwriter/lit` (`index.ts`): `connectedCallback` of `LitElementWw`
- Code of published packages in https://github.com/webwriter-app

If something is not covered here, say so and point to https://webwriter.app/docs/.
