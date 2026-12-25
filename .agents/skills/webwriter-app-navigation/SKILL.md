---
name: webwriter-app-navigation
description: "Where things are in the WebWriter app and how to reach, with any browser tool or as steps for the developer: layout in wide and narrow windows, palette and package cards (hover for details and more widgets or snippets), package manager, metadata and document language, settings popup, preview, test mode, HTML view, undo, shortcuts. Read before clicking in WebWriter or describing to the developer where something is."
---

# Navigating the WebWriter app

Tool-independent. How to test with a browser tool: `webwriter-browser-testing` *(in pi, also `webwriter-pi-browser` if installed)*. Change nothing in the developer's documents, packages or settings without asking.

## Layout

| Where | Wide window | Narrow window |
|---|---|---|
| left / bottom | palette on the left: search field, package manager button (box icon) at its top right, built-in elements, then one card per installed package | palette as a bar at the bottom: search, package manager button, "Toggle Toolbox" (tools icon), elements, package cards |
| middle | the document (an iframe) | the document |
| right | toolbox of the selected element: breadcrumb, copy / cut / delete, text formatting, and the widget's options (`part="options"`, from a frame width of 1130 px) | shown with "Toggle Toolbox"; widget options may appear inside the widget |
| top left | settings (gear), open, create | same |
| top middle | file name (`*` = unsaved), save, save as, share, print, metadata (`>`) | same |
| top right | undo, redo, preview (eye) | same |

## Palette and package cards

- **Clicking a card inserts it** into the document at the cursor. Built-in element cards insert on a click too. Only click a card to insert something on purpose; if it happened by mistake, undo it at once.
- **Local packages** (imported from a folder) are shown in *italic*.
- **Hover over a card** to see a tooltip: package name and version, description, and badges (widget type, languages, education levels, keywords from `package.json`).
- **More widgets or snippets in one package:** a package with several insertables has one card; hovering shows a chevron at its right edge that opens the list of the others. The card itself inserts the main widget. Built-in elements show a downfacing arrow for their variants in the same way.
- The search field filters the palette.

## Package manager

Button with the box icon (title "Reload packages") at the top right of the palette (narrow window: in the bottom bar).

1. **First click:** loads the online package list and shows the package manager in the palette:
   - installed packages with a trash icon (remove),
   - available online packages greyed out with a download icon (install),
   - "Create/import" at the end (import a local package from a folder; opens a native folder picker).
2. **Second click:** closes the package manager and reloads the installed packages. Clicking it off and on is how a rebuilt local package is reloaded.

Agents never click install, remove or "Create/import": the developer manages packages.

## Metadata and document language

The `>` next to the print icon (title "Edit Metadata", `mod+h`) opens a panel above the document; the arrow then points down, click it again to close.

- Tabs "Metadata" and "Metrics".
- Metadata: Theme, Title, Description, Keywords, Author, License, **Language** (the document language; widgets get it as `lang`), Generator, "+ Metadata".
- Icons at the top right of the panel: "Toggle advanced options" and "Reset information, styles and scripts" (do not click the reset).

To test a widget's translations, change "Language" here (see `webwriter-localization`), then set it back.

## Settings

The gear (title "Open Settings", `mod+i`) opens the settings (`run.webwriter.app/settings`) in a **separate window**, not in the document's tab. Browser tools usually do not see that window. So describe the steps to the developer instead of clicking yourself; to only read the settings, a browser tool can open `https://run.webwriter.app/settings.html` in its own tab.

| Tab | Settings |
|---|---|
| General | Language (WebWriter interface and new documents), Update language across document, Autosave, Hide intro tour, Enable telemetry, **Show source editing commands** (needed for "Edit source") |
| Packages | Show unstable packages (versions `0.x`), Show unknown packages, Autosave cloud on bundle change |
| Shortcuts | all keyboard shortcuts |
| Accounts | sign-in for cloud saving |

Settings apply to the developer's whole WebWriter at once: change them only if the developer agrees, preferably by letting the developer do it.

**Turning on the HTML view ("Edit source")**, to tell the developer:

1. Click the gear at the top left. The settings open in a new window.
2. Tab "General": tick "Show source editing commands".
3. Back in the document, the "Edit source" button (HTML view) is now available; `mod+u` works too.

**Autosave** (on by default) restores the last unsaved document when WebWriter is opened again, also in a new tab. Such a tab asks before closing ("unsaved changes"); do not discard it, tell the developer.

## Views and commands

| Command | Button title | Where | Shortcut (`mod` = Cmd on macOS, Ctrl elsewhere) |
|---|---|---|---|
| Undo / Redo | "Undo" / "Redo" | top right (icons `arrow-back-up` / `arrow-forward-up`) | `mod+z` / `mod+y` |
| Preview (learner view; palette, toolbox and author controls hidden) | "Preview" | eye, top right; click again to return | `mod+b` |
| Test mode | – | no button by default | `alt+mod+b` |
| HTML view | "Edit source" | only with the setting "Show source editing commands"; click again to return | `mod+u` |
| Metadata | "Edit Metadata" | `>` top middle | `mod+h` |
| Settings | "Open Settings" | gear, top left | `mod+i` |
| Save / Save as / Share / Print | "Save" / "Save As" / "Share" / "Print" | top middle | `mod+s` / `shift+mod+s` / `mod+l` / `mod+p` |
| Open / Create | "Open" / "Create" | top left | `mod+o` / `mod+n` |

Button titles end with the shortcut, e.g. "Undo [CMD+Z]"; search by the start of the title.

## Sources

Checked on 2026-12-21 in WebWriter 1.11.1:

If something is not covered here, say so and point to https://webwriter.app/docs/.
