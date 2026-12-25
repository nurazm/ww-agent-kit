---
name: webwriter-widget-ui
description: "Build or rework the UI of a WebWriter widget with a consistent look (existing widget style first, otherwise Shoelace and Tabler icons), import Shoelace components correctly, and know when package.json must change. Use whenever buttons, inputs, switches, icons, dialogs or styles of a widget are created or changed, or when TypeScript reports errors for .css or .svg imports."
---

# Widget UI with Shoelace

Goal: widgets in WebWriter look consistent. Decide the look in this order:

1. **Reworking an existing widget:** keep its style (components, colors, spacing, icons), even if it uses custom styles instead of Shoelace.
2. **New widget in a package with other widgets:** follow the style of those widgets.
3. **Otherwise:** Shoelace components, `--sl-...` design tokens and Tabler icons.

Use custom components/styles where Shoelace has no match (canvas, diagram) or when requested, built from `--sl-...` tokens. Edit files only if the user asked for it. Keep existing attributes, events and behavior when reworking. Never run `npm run dev` or `npx @webwriter/build dev` yourself.

## Core guidelines

Source: https://webwriter.app/docs/widgets/ui-guidelines/apperance (HTTP 200 — the URL is spelled like this; `/appearance` is 404).

These are recommendations, not rules: published widgets style themselves in different ways. The project's own style and the developer's wishes come first. Do not report a deviation from them as an error.

- **Components:** use Shoelace (https://shoelace.style) before building custom controls.
- **Theme:** import `@shoelace-style/shoelace/dist/themes/light.css` once so `--sl-...` tokens exist.
- **Colors:** the Shoelace palette (`--sl-color-...`, sky blue primary) makes a widget match WebWriter. Own colors as hex or rgb values are fine, e.g. for a chart, a diagram or the project's own look.
- **Fonts:** `--sl-font-sans` for text, `--sl-font-mono` for code, `--sl-font-size-...` for sizes. Prefer them to imported fonts; leave room for cross-platform width differences.
- **Form controls, spacing & JS tokens (canvas/WebGL):** read `references/forms-and-tokens.md` in this skill folder.
- **Canvas gestures & UX checklists:** read `references/canvas-and-ux.md` in this skill folder.
- **Accessibility details:** see `webwriter-accessibility`. For plain web platform topics not covered here, use `modern-web-guidance` if installed (one `search`, one `retrieve`; adapt to Shoelace and shadow DOM).

## How to import Shoelace

```ts
import { LitElementWw } from "@webwriter/lit"
import { html, css } from "lit"
import { customElement, property } from "lit/decorators.js"
import SlButton from "@shoelace-style/shoelace/dist/components/button/button.component.js"
import "@shoelace-style/shoelace/dist/themes/light.css"

@customElement("ww-timer")
export class WwTimer extends LitElementWw {
  static scopedElements = { "sl-button": SlButton }
  static styles = css`:host { display: block; padding: var(--sl-spacing-medium); }`

  @property({ type: Number }) accessor seconds = 0

  render() {
    return html`<sl-button @click=${() => this.seconds++}>${this.seconds}</sl-button>`
  }
}
```

1. **List every `sl-` tag in `static scopedElements` of the class that renders it.** `LitElementWw` uses a scoped custom element registry; a bare side-effect import (`import ".../button/button.js"`) shows only text without `scopedElements`.
2. **Prefer `.component.js` imports** (no global registration side effect, 26 published packages). Avoid root value imports (`import { SlButton } from "@shoelace-style/shoelace"`), which bundle all components; root `import type` is fine. Verify files exist under `node_modules/@shoelace-style/shoelace/dist/components/`.
3. **Import the theme once** in the widget. Put widget styles in `static styles` (imported CSS does not pierce shadow DOM).
4. Check Shoelace docs for events (`sl-change`, `sl-input`); see `references/forms-and-tokens.md`.

## Icons (Tabler)

Search names at https://tabler.io/icons and verify the SVG exists in `node_modules/@tabler/icons/icons/outline/` (the import path omits `icons/`):

```ts
import SlIcon from "@shoelace-style/shoelace/dist/components/icon/icon.component.js"
import iconCheck from "@tabler/icons/outline/check.svg"

static scopedElements = { "sl-button": SlButton, "sl-icon": SlIcon }
html`<sl-button><sl-icon slot="prefix" src=${iconCheck}></sl-icon>Check answer</sl-button>`
```

- Always use `src`, never `name` (the bundle lacks Shoelace's base path).
- Icon-only buttons need an accessible name (`label` on `sl-icon-button`).

## TypeScript (`.css` / `.svg` imports)

TS2882 (`.css`) and TS2307 (`.svg`) are type errors only; the build still works. Fix via `@webwriter/build`:

1. `npm install --save-dev @webwriter/build` (wait until finished).
2. Add `tsconfig.json` next to `package.json` (`include`: `["*.ts"]` or `["src", "tests"]`):
   ```json
   {
     "extends": "@webwriter/build/tsconfig.json",
     "include": ["src", "tests"]
   }
   ```
3. Run `npx tsc --noEmit -p .`. Ask the user to run "TypeScript: Restart TS Server" in VS Code if stale errors persist.
4. Do not remove imports, add `@ts-ignore` or edit `node_modules`. Errors inside `node_modules/@webwriter/lit` (2.2.0) are not caused by the widget.

## When `package.json` must change

| Change | `package.json` | Then |
|---|---|---|
| Another Shoelace component (already in `dependencies`) | no | save; `dev` rebuilds |
| First use of Shoelace or `@tabler/icons` | yes (`dependencies`) | build again |
| TS2882 / TS2307 for `.css` / `.svg` | yes (`@webwriter/build` in `devDependencies`) + `tsconfig.json` | restart TS server |
| Helper file / internal component | no | save; `dev` rebuilds |
| New/renamed/removed widget or test | yes (`exports`, `webwriter-add-widget`) | restart `dev` |
| Moved widget source file | yes (`source`) | restart `dev` |

Never add Shoelace components to `exports`. Runtime packages go in `dependencies`, `@webwriter/build` in `devDependencies`.

## Done when

- every `sl-` tag is imported and listed in `scopedElements`
- every imported package is in `dependencies`
- `tsc` reports no errors in the widget's own files
- build succeeds and `dist` has `.js` and `.css`
- user has been asked to check in WebWriter (`webwriter-verify`)

## Sources

Checked on 2026-12-02, 2026-12-15, 2026-12-19 and 2026-12-24:

- https://webwriter.app/docs/widgets/ui-guidelines, /ui-guidelines/apperance, /ui-guidelines/behaviour, https://webwriter.app/docs/designing/designing, https://webwriter.app/docs/widgets/assets
- `LitElementWw` in `@webwriter/lit` 2.2.0 and https://shoelace.style/getting-started/installation
- Published packages survey in https://github.com/webwriter-app

If something is not covered here, say so and point to https://webwriter.app/docs/ or https://shoelace.style.
