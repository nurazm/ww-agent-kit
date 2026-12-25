---
name: webwriter-slots
description: "Web platform <slot> mechanics in a WebWriter widget: default vs. named slots, fallback content, ::slotted(), assignedElements, slotchange and the test page slot-check.html, plus quick reference for content groups (flow, widget, p). Use when children do not render, render in the wrong slot, or are not styled. For saving light DOM children and author Add-item buttons, use webwriter-child-content."
---

# Slots

Edit files only if the user asked for it. For saving children, adding them with a button and watching them, see `webwriter-child-content`.

## Web platform rules (tested, see "Test it yourself")

| # | Rule |
|---|---|
| 1 | Only **direct children** of the widget are slotted. A grandchild with `slot="x"` is not. |
| 2 | Children with `slot="name"` go to `<slot name="name">`; all others go to the first `<slot>` without a name (default slot). |
| 3 | A child whose `slot` name has no matching `<slot>` is **not rendered**, but stays in the DOM (and is saved). |
| 4 | Content inside `<slot>…</slot>` is fallback: shown only while nothing is assigned. Whitespace text already counts as assigned. Do not use fallback as a placeholder in edit mode; use CSS (see `webwriter-child-content`). |
| 5 | Text nodes can only go to the default slot. |
| 6 | `slot.assignedNodes()` includes text nodes, `slot.assignedElements()` only elements. `{flatten: true}` follows a slot passed on into another component and returns the fallback when nothing is assigned. |
| 7 | `slotchange` fires when children are added, removed or get another `slot` attribute, **not** when their text or content changes. For content changes use a `MutationObserver` (`characterData`, `subtree`). |
| 8 | `::slotted(p)` (in the widget's `static styles`) styles only the slotted elements themselves, not their descendants, and a rule from the document's own CSS wins over it. |
| 9 | Events from slotted children pass through the slot and the shadow DOM around it (`e.composedPath()` contains the `<slot>`). |
| 10 | With two slots of the same name, only the first one gets the children. |

In Lit, `@queryAssignedElements({slot: "title"})` gives the assigned elements of a slot as a property; it is filled only after the first render.

## WebWriter: what the slot may contain

The `content` expression in `editingConfig` decides what WebWriter keeps and lets the author insert; the `<slot>` only decides where it is shown. Without `content` the widget is a leaf and its children are dropped.

| Expression part | Matches |
|---|---|
| `p`, `h2`, `<prefix>-item` | exactly this element (tag names of widgets as written, with `-`) |
| `flow` | block content: `p`, `div`, lists, `figure`, `img`, `hr`, … **and every widget whose `editingConfig` sets no `group` and no `inline`** (they get the groups `flow widget`) |
| `widget` | every widget |
| `*` / `+` / `?` | zero or more / one or more / zero or one |
| `a b`, `a \| b`, `( )` | sequence, choice, grouping |

- A widget that sets its own `group` (e.g. `"group": "answer"`) is **not** in `flow`; it fits only where its group or tag is named.
- When content is required (`+`, a sequence), WebWriter fills it with the first choice, e.g. `(p | flow)+` gets one empty `p`.
- `label` and other fields in `editingConfig` have fixed types (see `webwriter-snippets` for the label object); a wrong type throws a ZodError when the package loads.

Which expression to choose:

| Goal | `content` |
|---|---|
| author writes text and may insert other widgets | `"(p \| flow)+"` or `"p flow*"`: there is always a paragraph to click into |
| may also be empty | `"flow*"`; but an empty slot gives the author no paragraph to click into |
| heading in a named slot, then free content | `"h2 flow+"` with `<slot name="title">` and `<h2 slot="title">` |
| only the widget's own items | `"<prefix>-item+"` or `"<prefix>-item*"`; other widgets cannot go in |

How the author inserts another widget: load its package (package manager), click into a paragraph inside the widget, then click the widget's card in the palette. Not checked in the source: where WebWriter puts the widget when the cursor is not inside a paragraph of the slot (e.g. an empty `flow*` slot); test it in WebWriter and say so.

## Test it yourself

- **Slot rules 1–10:** open `.agents/skills/webwriter-slots/slot-check.html` in Chrome (double-click or drag into a tab). Every row must say PASS. It creates small test components and checks each rule; nothing is sent anywhere.
- **WebWriter content:** change `content` in `package.json`, wait for the rebuild (`npm run dev` or `npx @webwriter/build dev` must be running), reload the package in WebWriter (box icon off and on), insert the widget, click into its slot and insert another widget from the palette, then "Edit source" (`mod+u`) and back: the child must still be inside the widget.

## Sources

- MDN: `<slot>`, "Using templates and slots", `::slotted`, `HTMLSlotElement` (`assignedNodes`, `assignedElements`, `flatten`), `slotchange` event, global attribute `slot`
- lit.dev "Working with shadow DOM": slots, fallback with whitespace, `@queryAssignedElements`
- Rules tested with `slot-check.html` in Chrome. 
- https://github.com/webwriter-app/webwriter
- https://webwriter.app/docs/widgets/configuring 

If something is not covered here, say so and point to https://webwriter.app/docs/.
