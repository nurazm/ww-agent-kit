---
name: webwriter-accessibility
description: "Accessibility (WCAG 2.2) checklist for WebWriter widgets using Shoelace and shadow DOM: accessible names for icon-only controls, keyboard navigation and dialog focus, aria-live feedback, color contrast with --sl-* tokens, and prefers-reduced-motion. Use when building interactive controls, feedback messages, dialogs, canvases or reviewing widget accessibility."
---

# Accessibility in WebWriter widgets

Follow WebWriter's WCAG 2.2 expectations (`webwriter-widget-ui/references/canvas-and-ux.md`) and adapt standard HTML patterns to Shoelace and shadow DOM for improved accessibility (ideal but not a requirement).

## Practical checklist

- **Accessible names:** every icon-only button needs a label (`<sl-icon-button label=${msg("Delete")}>`). Inputs/selects use `label=${msg(...)}` or `aria-label`. Wrap all visible labels in `msg()` (`webwriter-localization`).
- **Dynamic feedback:** announce quiz checks, status changes or errors with `role="status"` / `aria-live="polite"` (use `role="alert"` only for urgent errors). Keep live regions mounted in the DOM and update their text.
- **Keyboard access:** every interactive action works without a mouse (`Tab`, `Enter`, `Space`, arrows). Verify widget keys do not trigger ProseMirror (`webwriter-keyboard-events`) and implement `focus()` delegation (`webwriter-focus`).
- **Color & contrast:** with Shoelace `--sl-*` tokens or own colors (`webwriter-widget-ui`), check the contrast of text against its background (WCAG 2.2 SC 1.4.3: at least 4.5:1, 3:1 for large text). Never convey correctness or status by color alone — pair color with an icon or text label.

- **Touch targets:** keep buttons/handles >= 44 × 44 px on coarse pointers (see `webwriter-touch-mobile`).
- **Non-text content:** provide text alternatives for diagrams, SVG charts and canvases (e.g. concise `aria-label` or summary table/caption).
- **Dialogs & popovers:** prefer `<sl-dialog>` / `<sl-drawer>`, which manage focus trapping and Escape handling; avoid building custom modal overlays by hand.

## How to check

1. Navigate the entire widget with **keyboard only** (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).
2. Test with **reduced motion** enabled in OS/DevTools.
3. Inspect accessible names and roles in browser DevTools -> Accessibility tree (inside the editor iframe).
4. For advanced ARIA widget patterns (combobox, listbox, roving tabindex), use `modern-web-guidance` if installed (`AGENTS.md`).

## Sources

Checked on 2026-12-24:

- WebWriter UX/WCAG 2.2 expectations: https://webwriter.app/docs/designing/designing
- Shoelace & touch target guidelines: `webwriter-widget-ui`, `webwriter-touch-mobile` (WCAG 2.2 SC 2.5.5 / 2.5.8), `webwriter-explorable-design`

If something is not covered here, say so and point to https://webwriter.app/docs/.
