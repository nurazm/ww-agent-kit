---
name: webwriter-widget-state
description: "Which widget state WebWriter saves and how to declare it. Use whenever a widget gets properties, settings, user input or data that must survive saving, undo/redo, the HTML view or reloading, and when state is lost or reset after one of these."
---

# Widget state: what is saved

WebWriter saves a widget as the HTML that ProseMirror holds: the widget's **attributes** and its **light DOM children**. Everything else is lost when the document is re-parsed (undo/redo, switching to the HTML view and back, reopening the file).

Edit files only if the user asked for it.

| State | Where it belongs |
|---|---|
| Must be saved (settings, content, user data) | Reflected attribute, or light DOM child projected with `<slot>` |
| Only for the current session (open panels, hover, a running timer) | `@state()`, never reflected |

Lit properties without `reflect: true`, `@state()` and everything in the shadow DOM are **not** saved.

## Declaring a saved property

```ts
@property({ type: String, attribute: "plain-value", reflect: true, useDefault: true })
accessor plainValue = "init"
```

- `reflect: true` is required. `attribute: true` alone only reads the attribute, it does not write it back. The examples on https://webwriter.app/docs/widgets/editingandsaving lack `reflect: true`; do not copy them as they are.
- Give the attribute name as a string in kebab-case. With `attribute: true` Lit uses the lowercased property name: `fooBar` becomes `foobar`, not `foo-bar`.
- `useDefault: true` (Lit 3.3+): the default is not written into the HTML while it applies, and when undo removes the attribute, the property falls back to the default instead of `null`. Without it, Lit writes the default into the HTML as soon as the widget is inserted. **Use it only for primitives (strings, numbers), not `Object` or `Array`** (Lit docs recommend avoiding it for non-primitives).
- Booleans: use default `false`. A boolean attribute that is `false` is missing from the HTML, so a boolean with default `true` starts as `true` again after re-parsing.
  For a setting that is on by default, either turn the name around (`hide-<name>`, default `false`; the switch shows the inverted value), or use a string with `useDefault: true` (`"on"` / `"off"`, saved as `<name>="off"`). `useDefault` does not help a boolean: Lit only reads attributes that are present in the HTML.
- `@state` or `@property` is a decision: `@state` is never saved. A setting in the `part="options"` area is usually an author setting and must be a reflected attribute (e.g. what is shown or running when the explorable opens). Pure runtime state (paused right now, hover, open menu) may stay `@state`.
- Arrays and objects (`type: Array` / `type: Object`) are saved as JSON. Replace them instead of mutating them (`this.items = [...this.items, x]`), or Lit does not notice the change.

## How to check

Let the user do this in WebWriter, or do it with a browser tool if one is available:

1. Change the value in the widget.
2. Open WebWriter's HTML view ("Edit source") and look for the attribute. Switch back: the value must be the same.
3. Undo and redo: each change must be restored.
4. Preview mode is not a check: changes there are not written into the document, and switching back shows the editor state again.

## Sources

Checked on 2026-12-15 

- Tested with test widgets in WebWriter (https://run.webwriter.app)
- https://webwriter.app/docs/widgets/editingandsaving
- Lit docs on reactive properties: https://lit.dev/docs/components/properties/

If something is not covered here, say so and point to https://webwriter.app/docs/.
