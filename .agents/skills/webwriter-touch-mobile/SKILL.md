---
name: webwriter-touch-mobile
description: "Make a WebWriter widget work on tablets and phones: layout that adapts to the widget's width without distortion, pointer and touch input, hover alternatives, touch target sizes, long press and pinch. Use for every new widget and whenever a widget has dragging, drawing, a canvas, hover effects, small buttons or a fixed layout, or when it looks broken or is hard to use on an iPad or phone."
---

# Touch devices and small screens

Explorables are also used on tablets and phones. There the widget is narrower, there is no mouse (no hover, no right-click, no wheel) and fingers need bigger targets. Plan for this from the start: every widget must be usable with touch.

Edit files only if the user asked for it. The patterns below come from the published packages in https://github.com/webwriter-app; the numbers say how many of the webwriter packages use them.

## Layout: adapt to the widget's width

- **Use container queries, not viewport media queries** `@media (max-width: …)` measures the page, not the widget; the widget can be narrow on a wide screen (e.g. next to the options sidebar) and the other way round.

  ```css
  :host { display: block; container-type: inline-size; }
  @container (inline-size <= 40rem) { .layout { flex-direction: column; } }
  ```

- **No fixed widths.** Use `max-inline-size: 100%`, flex/grid with wrapping, and relative sizes. Content must not overflow the widget horizontally.
- **Keep proportions with `aspect-ratio`** instead of setting width and height separately. That prevents stretched images, canvases and diagrams.
- **Canvas:** follow its size with a `ResizeObserver` and scale it with `devicePixelRatio` (10 packages), otherwise it is blurry or distorted. Convert pointer positions into canvas coordinates.

## Input: pointer events

- **Use pointer events** (`pointerdown`, `pointermove`, `pointerup`) instead of separate mouse and touch events. They cover mouse, pen and touch.
- **Dragging:** call `setPointerCapture(e.pointerId)` on `pointerdown`, so the drag continues when the finger leaves the element.
- **`touch-action`:**
  - `touch-action: none` only on the area where the widget handles dragging or drawing itself (canvas, drag handle). Never on the whole widget: then the page cannot be scrolled with a finger over it.
  - `touch-action: manipulation` on buttons and controls removes the double-tap zoom delay.
  - `pan-y` / `pan-x` if the area drags in one direction but the page should still scroll in the other.
- `user-select: none` on drag areas, so a drag does not select text (28 packages).

## Hover

Touch devices have no hover. Nothing may be reachable only by hovering.

- Put hover styles inside `@media (hover: hover) { … }`, so they do not stick after a tap.
- Controls that appear on hover (delete, edit) must be visible without hover:

  ```css
  @media (hover: none) { .remove-btn { opacity: 1; } }
  ```

- For hover state in code, ignore touch: `if (e.pointerType !== "touch") this.hovered = id`.
- Tooltips: also show the information another way (label, tap, focus).

## Touch targets

- On touch devices buttons and handles need at least **44 × 44 px**; ports, sockets and other small handles at least 24 px:

  ```css
  @media (pointer: coarse) {
    button, .tool { min-width: 44px; min-height: 44px; }
    .port { width: 24px; height: 24px; }
  }
  ```

- Leave space between targets, so a finger does not hit the neighbor.
- Check small Shoelace variants too (e.g. `size="small"` buttons, `sl-icon-button`).

## Gestures instead of mouse-only actions

| Mouse | Touch alternative |
|---|---|
| Right-click / context menu | long press: about 500 ms without moving more than about 10 px, then open the menu; swallow the click that follows |
| Hover to preview | tap, or always visible |
| Ctrl + wheel zoom | pinch with two fingers: track active pointers in a `Map` by `pointerId`, zoom by the distance, pan by the midpoint |
| Shift + click multi-select | hold on empty space, then drag a selection box |

For the full canvas gesture rules see "Canvas behavior" in `webwriter-widget-ui`.

## How to check

1. In Chrome DevTools, turn on the device toolbar (iPad and phone sizes, touch emulation) and use the widget in WebWriter's preview: drag, draw, tap every control.
2. Make the window narrow: below 1130 px the editor shows the options inside the widget, so the widget gets less room (see `webwriter-preview-mode`).
3. Check on a real tablet or phone before a release; emulation does not show everything (e.g. Safari, real finger size). Ask the user to do this if no device is available to you.

Checklist:

- [ ] no horizontal overflow, nothing distorted at phone width
- [ ] every action works without hover and without right-click
- [ ] dragging does not scroll the page, and the page still scrolls outside the drag area
- [ ] targets are at least 44 px on touch
- [ ] canvas is sharp and hits match the finger position

## Sources

Checked on 2026-12-15:

- Code of the published packages in https://github.com/webwriter-app
- https://webwriter.app/docs/designing/designing (accessibility & responsiveness checklist), https://webwriter.app/docs/widgets/ui-guidelines/behaviour (touch gestures)
- Target sizes: WCAG 2.2 success criteria 2.5.5 (44 × 44 px) and 2.5.8 (24 × 24 px minimum)

If something is not covered here, say so and point to https://webwriter.app/docs/.
