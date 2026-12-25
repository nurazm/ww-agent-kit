# Shoelace form controls, spacing & tokens in JavaScript

Detailed reference for `webwriter-widget-ui`. The form-control and JavaScript-token parts are technical rules; spacing is a recommendation.

## Shoelace form controls

- **Boolean attributes count when present, whatever the value.** `checked=${false}` renders `checked="false"`, which is still on. Use `?checked=${…}` (adds/removes the attribute) or `.checked=${…}` (sets the property). Same for `disabled`, `open`, `readonly`, `required`, `selected`.
- **Controls the user switches** (`sl-switch`, `sl-checkbox`, inputs): Lit compares with the last value it set, not the live DOM. Use `.checked=${live(this.value)}` (`import { live } from "lit/directives/live.js"`) when the state can differ from what the user clicked.
- **Read values from the control, not from `e.detail` (for form controls):** `@sl-change=${(e: Event) => this.enabled = (e.target as SlSwitch).checked}` (`.value` for inputs and selects). Shoelace form controls emit `sl-change` and `sl-input` with `detail: {}` — `this.x = e.detail` sets a truthy object so switches jump back. *(Note: structural events such as `sl-tab-show` do carry payload in `e.detail`, e.g. `name`.)*
- **One state, several controls:** render all of them from the same property and mutate only that property.

## Spacing tokens

WebWriter's guidelines define no spacing scale; 17 published packages use Shoelace's tokens:

| Token | Value | Typical use |
|---|---|---|
| `--sl-spacing-3x-small` | 0.125rem | hairline gaps |
| `--sl-spacing-2x-small` | 0.25rem | icon to text |
| `--sl-spacing-x-small` | 0.5rem | between controls in a row (most common) |
| `--sl-spacing-small` | 0.75rem | inside panels, between groups |
| `--sl-spacing-medium` | 1rem | widget padding, between sections |
| `--sl-spacing-large`+ | 1.25rem+ | large layouts, fullscreen |

- Tokens for `padding`, `margin` and `gap` keep spacing consistent with Shoelace; literal values are fine where the project uses them.
- Lay out controls with flex or grid and `gap`, not individual margins.

## Tokens in JavaScript (canvas, WebGL, charts)

In CSS and `static styles`, `var(--sl-...)` recomputes automatically when the theme arrives. JavaScript readers (Three.js, canvas 2D, Chart.js) need care:

- **The theme may load after the script.** WebWriter appends `.css` links (`blocking="render"`) and widget scripts to the iframe head together; nothing forces the script to wait. Read tokens when drawing, not once at startup.
- **Let the browser convert modern `hsl()` syntax.** Shoelace 2.20.1 defines tokens without commas (`hsl(20.5 90.2% 48.2%)`), which libraries such as `THREE.Color` do not parse. Read `getComputedStyle(probe).color` to get `rgb(...)`.
- **Two-fallback check handles legitimate `transparent` tokens:**

  ```ts
  #probe?: HTMLElement
  tokenColor(token: string): string | undefined {
    this.#probe ??= this.renderRoot.appendChild(Object.assign(this.ownerDocument.createElement("span"), { hidden: true }))
    this.#probe.style.color = `var(${token}, rgb(255, 0, 255))`
    const a = getComputedStyle(this.#probe).color
    this.#probe.style.color = `var(${token}, rgb(0, 255, 255))`
    const b = getComputedStyle(this.#probe).color
    return a === b ? a : undefined  // undefined: token not loaded yet, retry next frame
  }
  ```

- **A token that is not loaded yet is a timing problem.** Fix the timing (retry as above) instead of replacing that token with a fixed color, or the widget ignores the token once it is there. Fixed colors chosen on purpose are fine.
