---
name: webwriter-fullscreen
description: "Fullscreen work in a WebWriter widget, in edit mode (WebWriter's replacement with the class .ww-fullscreen) and in preview mode (real browser fullscreen). Use whenever a widget gets a fullscreen button or fullscreen layout, and when fullscreen CSS does not apply, the background turns black or the UI stays on \"Exit fullscreen\"."
---

# Fullscreen

Edit files only if the user asked for it.

In edit mode, widget code runs in WebWriter's editor iframe. There WebWriter replaces `requestFullscreen`, `document.exitFullscreen` and `document.fullscreenElement`: no real fullscreen happens, the widget only gets the class `.ww-fullscreen`. In preview mode the widget runs in another iframe with the browser's normal Fullscreen API.

| | Edit mode | Preview mode |
|---|---|---|
| What happens | class `.ww-fullscreen` is added | real browser fullscreen |
| `this.ownerDocument.fullscreenElement === this` | works | works |
| `requestFullscreen()`, `this.ownerDocument.exitFullscreen()` | work | work |
| CSS `:fullscreen` | does not match | matches |
| `fullscreenchange` on the widget | never fires (WebWriter fires it on its own editor element) | fires |
| Escape | ends fullscreen, but not while a focusable element inside the widget has focus | handled by the browser (not tested) |

The example in the docs (https://webwriter.app/docs/widgets/rendering) only listens to `fullscreenchange`. In edit mode that leaves the UI out of sync, e.g. the button still says "Exit fullscreen" after Escape. Use this pattern instead:

```ts
#classObserver = new MutationObserver(() => this.requestUpdate())

connectedCallback() {
  super.connectedCallback()
  this.addEventListener("fullscreenchange", this.#sync)                                  // preview mode
  this.#classObserver.observe(this, { attributes: true, attributeFilter: ["class"] })  // edit mode
}

disconnectedCallback() {
  this.removeEventListener("fullscreenchange", this.#sync)
  this.#classObserver.disconnect()
  super.disconnectedCallback()
}

#sync = () => this.requestUpdate()

get isFullscreen() { return this.ownerDocument.fullscreenElement === this }

toggleFullscreen() {
  this.isFullscreen ? this.ownerDocument.exitFullscreen() : this.requestFullscreen()
}

static styles = css`
  :host { background: white; }                 /* otherwise the fullscreen backdrop is black */
  :host(:is(:fullscreen, .ww-fullscreen)) { /* fullscreen layout */ }
`
```

Rules:

1. Check the state with `this.ownerDocument.fullscreenElement === this`.
2. Listen to both `fullscreenchange` and a `MutationObserver` on `class`, and remove both in `disconnectedCallback`. The observer also fires on selection classes such as `ww-selected`; keep its callback cheap.
3. Use both selectors in CSS: `:host(:is(:fullscreen, .ww-fullscreen))`.
4. Set a `background` on `:host`.

WebWriter hides `part="options"` in fullscreen. Other author UI stays visible, because `contenteditable` is not removed in edit mode fullscreen. To hide it there too, add `:host(.ww-fullscreen) .author-only { display: none; }`. For author vs. learner UI in general see `webwriter-preview-mode`.

## Sources

Checked on 2026-12-15:

- Tests in WebWriter (https://run.webwriter.app), in edit and preview mode
- https://webwriter.app/docs/widgets/rendering
- https://github.com/webwriter-app/webwriter
- Fullscreen code of the published widgets in https://github.com/webwriter-app

If something is not covered here, say so and point to https://webwriter.app/docs/.
