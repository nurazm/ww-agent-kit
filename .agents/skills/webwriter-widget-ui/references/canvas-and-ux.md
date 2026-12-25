# Canvas behavior & UX checklists

Detailed reference for `webwriter-widget-ui`.

## Canvas behavior

Source: https://webwriter.app/docs/widgets/ui-guidelines/behaviour. Applies to freeform canvas areas where elements (shapes, text, images, nodes) are placed, moved or zoomed.

Minimum: adding, moving and deleting elements. If more is offered, follow this table:

| Feature | Mouse | Touch |
|---|---|---|
| Panning | drag with middle button or Shift + left drag; wheel pans vertically | one-finger drag on empty space with inertia; two fingers pan along midpoint |
| Zooming | Ctrl + wheel centered on cursor; trackpad pinch | two-finger pinch keeping the midpoint fixed |
| Multi-selection | drag selection box on empty space; Shift + click adds elements | hold one finger on empty space until indicator appears, then drag box |
| Connecting elements | drag from a visible connection point (circle, square) | same |

- **Panning:** show scrollbars only when needed.
- **Zooming:** clamp to min/max; show the zoom level (e.g. `100 %`) alongside zoom controls.
- **Connecting:** show a live preview line while dragging and highlight valid targets; cancel on release outside valid targets.
- Prevent canvas keys from triggering the editor (`webwriter-keyboard-events`) and support touch devices (`webwriter-touch-mobile`).

## UX checklists

Source: https://webwriter.app/docs/designing/designing ("Designing Packages").

- **Functionality:** state survives HTML view and undo/redo (`webwriter-widget-state`); interactions focus the widget cleanly; widget keeps height when options move to the sidebar toolbox.
- **Performance:** memory use fits content; major interactions respond within 100 ms (INP).
- **Accessibility (WCAG 2.2):** see also `webwriter-accessibility` — text alternatives, full keyboard access, enough time, predictable behavior, `lang` support (English default), printable alternatives where appropriate.
- **Usability (Nielsen's 10 heuristics):**
  - show current state and give feedback after each action
  - use learners' and authors' terms, not internal names
  - make undo/cancel easy
  - stay consistent within the widget and WebWriter
  - prevent errors (confirm destructive actions)
  - keep actions visible instead of relying on memory
  - offer shortcuts without blocking beginners
  - show only what is needed
  - plain-language error messages stating problem and solution
  - short help only where the UI cannot explain itself
