---
name: webwriter-focus
description: "Handle focus in a WebWriter widget by implementing focus() and delegating it to the main inner element. Use whenever a widget has an input, editor or canvas that should get keyboard focus, or when focus lands on the widget host instead of the inner element."
---

# Focus

Edit files only if the user asked for it.

The docs recommend that a widget reacts sensibly when it receives focus, for authors and keyboard users. The simple way: override `focus()` and pass it on to the main inner element.

```ts
@query("textarea") accessor textarea: HTMLTextAreaElement | null = null

focus(options?: FocusOptions) {
  this.textarea?.focus(options)
}
```

- Pass `options` on (e.g. `preventScroll`).


## Sources

Checked on 2026-12-15:

- https://webwriter.app/docs/widgets/focusmanagement
- Tested in WebWriter (https://run.webwriter.app) with a test widget that delegates `focus()` to an inner input

If something is not covered here, say so and point to https://webwriter.app/docs/.
