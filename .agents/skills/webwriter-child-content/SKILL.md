---
name: webwriter-child-content
description: "Let a WebWriter widget hold child content in its light DOM: editable text with default and named <slot>s, child items that authors add with a button, other widgets nested inside, or hidden data, declared with editingConfig content. Use whenever a widget should contain author-editable content, other widgets or data elements, and when children disappear after saving, undo or the HTML view."
---

# Child content (light DOM)

Edit files only if the user asked for it.

Widget UI lives in the shadow DOM and is not saved. Children in the light DOM are saved, but only if WebWriter knows the widget may have them.

## Declare the allowed content

Without `content`, the widget is a leaf node: WebWriter saves it without children and drops children when parsing. Declare `content` in `package.json`:

```json
"editingConfig": {
  "./widgets/my-widget": { "content": "flow*" }
}
```

`content` is a ProseMirror content expression (https://webwriter.app/docs/widgets/configuring). Patterns used by published widgets:

| `content` | Use |
|---|---|
| `"flow*"`, `"p \| flow*"` | the author edits normal content inside the widget; show it with `<slot>` |
| `"<prefix>-item+"`, `"(<prefix>-item)*"` | only these child widgets (e.g. the items of a list widget) |
| `"script?"`, `"text*"` | hidden data in the light DOM, not editable as text |

- The config can also be in an `editing-config.json`, but only if `exports` lists it as `./editing-config.json`.
- A `static editingConfig` field in the widget class is **not** read by WebWriter.
- The value of `content` also changes keyboard handling: see `webwriter-keyboard-events`.

## Show the children: default and named slots

General slot rules, the content groups (`flow`, `widget`) and a test page: see `webwriter-slots`.

The children stay in the light DOM; the widget's shadow DOM decides where they appear:

```ts
render() {
  return html`
    <slot name="title"></slot>  <!-- the child with slot="title", e.g. <h2 slot="title"> -->
    <slot></slot>               <!-- all other children -->
  `
}
```

- Make the `content` expression match the slots, e.g. `"h2 flow+"` for a heading in the `title` slot followed by normal content. The `slot` attribute is on the child element and is saved with it.
- If something can remove the `slot` attribute (editing, pasting), put it back: watch the children (see below) and set `child.slot = "title"` again.
- In the preview, hide or skip children that are incomplete instead of showing empty parts.

## Let authors add children with a button

Authors cannot type a new child element. Give them a button in the widget (edit mode only, see `webwriter-preview-mode`) that builds the child and appends it to the widget itself:

```ts
#addItem() {
  const item = this.ownerDocument.createElement("<prefix>-item")
  const title = this.ownerDocument.createElement("h2")
  title.slot = "title"
  item.append(title, this.ownerDocument.createElement("p"))  // empty parts the author can type into
  this.appendChild(item)                                    // or item before another child: insertBefore / insertAdjacentElement
  item.focus()
}
```

- Use `this.ownerDocument.createElement`, not the global `document`: the widget runs in the editor iframe.
- Give the new child the parts its `content` requires (here `h2` and one `p`), so it is valid and the author can click into it.
- A button inside the shadow DOM of a child component can send a bubbling, composed event (`new CustomEvent("add-item", {bubbles: true, composed: true})`); the widget that owns the children handles it.
- In edit mode, if there are no children yet, add one empty child, so the author sees where to start. In the preview, show a short note instead (e.g. "Nothing here yet").
- Placeholders for empty parts: CSS on the slotted element, e.g. `slot[data-empty]::slotted(h2)::before { content: var(--placeholder) }`, set only in edit mode. Never add placeholder text as a child: it would be saved.

## Read and watch the children

- Read them from `this.children` (filter by tag name) or `slot.assignedElements()`, never from saved copies.
- React to changes with `slotchange` on the slot, or a `MutationObserver` on the widget (`childList`, and `subtree` + `characterData` if text inside matters). Disconnect it in `disconnectedCallback` (see `webwriter-lifecycle`).
- The order is the document order. To reorder, move the element (`this.insertBefore(child, ref)`), do not keep a separate order list.

## Other widgets inside a widget

With a flow expression (`"flow*"`, `"p | flow*"`, `"h2 flow+"`), the author can also insert other widgets into the slot: click into a paragraph inside the widget, then click the widget's card in the palette; it is inserted at the cursor. A `content` with only tag names (`"<prefix>-item+"`) allows only those tags, so there is no place for other widgets.

## Do not write into the document from outside

Never add elements to the editor document from outside the widget (`document.body.append`, `parent.document`, `window.top`). In edit mode the iframe's `<body>` is ProseMirror's editable root: ProseMirror removes such elements or turns them into document content.

Writing into the widget's own light DOM (above) is fine; this rule is about elements outside the widget.

Not yet tested in the browser: children of a widget without `content` disappearing after switching to the HTML view and back (read in the source: `@webwriter/core/model/schemas/resource/plugins/widget.ts`).

## Sources

Checked on 2026-12-15:

- https://webwriter.app/docs/widgets/configuring
- https://github.com/webwriter-app/webwriter: `@webwriter/core/model/schemas/resource/plugins/widget.ts` (`widgetSpec`, `widgetToDOM`), `model/stores/packagestore.ts` (`readEditingConfig`)
- `editingConfig.content` of the published packages in https://github.com/webwriter-app

If something is not covered here, say so and point to https://webwriter.app/docs/.
