---
name: webwriter-snippets
description: "What WebWriter snippets are and how to add them to a widget package: building one in WebWriter and copying it from the HTML view, HTML file, exports entry, label, localization, testing. Use whenever a widget needs examples, presets, templates or preconfigured instances for authors, or when someone wants demo/preset buttons inside a widget. Also use before writing or generating snippet content: ask how the developer wants to make it, use only OER material with an open license, and name the sources."
---

# Snippets

A snippet is an HTML fragment of an explorable that a package exports. Authors insert it from the palette like a widget. Typical use: a widget with a ready-made configuration (example data, a prepared task, a template).

Use snippets for examples and presets. Do not build demo or preset buttons into the widget: a snippet puts a normal, editable widget into the document, and the author can change everything afterwards.

Edit files only if the user asked for it. Never run `npm run dev` or `npx @webwriter/build dev` yourself: it keeps running and the user starts it. Say when the user has to start or restart it.


## Before you write a snippet

- Write snippet content only when the developer asks for it. First ask how they want to do it:
  1. they have their own material or ideas for it (then build on that),
  2. they make it themselves and want tips,
  3. you generate it.
- **Use only Open Educational Resources (OER)** whose license explicitly allows reuse and changes, e.g. CC0, CC BY or CC BY-SA. Not "all rights reserved", and not NC or ND licenses unless the developer decides otherwise. If the license is unclear, do not use the material. Provide the link to the source in the terminal and the snippet (e.g. a short attribution line in the HTML). Tell the developer that it is their responsibility to check the license and that you cannot guarantee it. If they want to use a non-OER source, ask them to check the license and give you permission.
- **Name the sources** for everything you take or generate: title, author, link and license, also in the snippet (e.g. a short attribution line in the HTML). For text you write yourself, say that it is generated and where its facts come from.

## How WebWriter inserts a snippet

When an author clicks a snippet, WebWriter fetches the HTML file, parses it with the document schema (like pasted HTML) and inserts the result (`editor.ts`, `insertMember`). So:

- Only what the schema allows survives. A widget keeps its attributes. Light DOM children of a widget are only kept if its `editingConfig[...].content` allows them (see `webwriter-child-content`).
- The state lives in the widget's attributes. A snippet only works if the widget reads its whole state from attributes (see `webwriter-widget-state`).
- The snippet can contain several elements: widgets, headings, paragraphs, other packages' widgets (they must be installed).
- HTML comments are allowed in the file (e.g. sources of the data), but they are not inserted.

## Adding a snippet

1. Create the HTML file in `snippets/` next to `package.json` (see `webwriter-project-structure`), e.g. `snippets/simple-example.html`:

   ```html
   <h2>Example</h2>
   <p>A short introduction for learners.</p>
   <my-widget></my-widget>
   ```

   Use the same attribute names and values that the widget writes itself. Do not write them by hand; build the snippet in WebWriter (see "Building a snippet in WebWriter" below).

2. Add an `exports` entry in `package.json`. The key starts with `./snippets/` and, like in all published packages, ends with `.html`; the path must end with `html`, or WebWriter rejects the package. Without `.html` in the key the snippet was listed, but inserting it failed with "Unable to resolve …/snippets/<name>.html" (seen in WebWriter; the place in the source was not found):

   ```json
   "exports": {
     "./snippets/simple-example.html": "./snippets/simple-example.html"
   }
   ```

3. Optional: a label for the palette in `editingConfig`. The key has **no** `.html`: WebWriter removes `.html` from the export key and looks the entry up by that name. Some published packages (`chart`, `epidemic-sim`) write the key with `.html`; such an entry is not found (theirs are empty, so nothing is lost). The label is an object of locale → text, never a plain string: the schema rejects a string and the package does not load (`ZodError` "Expected object, received string"):

   ```json
   "editingConfig": {
     "./snippets/simple-example": {
       "label": { "_": "Simple example", "en": "Simple example", "de": "Einfaches Beispiel" }
     }
   }
   ```

   Set `"_"`: the palette shows `label._` as the title of the package card and uses it as the fallback in the dropdown when there is no label for the current locale. Without it, WebWriter fills in its own default label. The docs only show locale keys.

4. The user restarts the dev build after changing `exports` and reloads the package in WebWriter.

In the palette, a package with several insertables (widgets and snippets) gets one card with a dropdown for the others.

According to the docs, a snippet with the same name as a widget (`./widgets/my-widget` and `./snippets/my-widget`) replaces how the widget is inserted by default. Not found in the source of `@webwriter/core`; check it in WebWriter before relying on it.

## Building a snippet in WebWriter

The easiest way, also for the developer without the agent:

1. In WebWriter's settings (gear, "Open Settings", `mod+i`; opens as a separate page) turn on **"Show source editing commands"**. Then the button "Edit source" (`mod+u`) appears.
2. Build the explorable as it should be inserted: headings, text, widgets with the wanted settings and content.
3. Click "Edit source" (`code`symobol appearing left of preview button). The HTML view shows the whole document.
4. Copy only the elements of the snippet: the content inside `<body>`, without `<html>`, `<head>` and `<body>` themselves.
5. Save it in the project, e.g. `snippets/simple-example.html`, and add it to `package.json` (steps 2 and 3 above).
6. Optional cleanup: editor ids (`id="ww-…"`) can be left out; most published snippets have none.

If the agent writes the snippet, ask the developer to build it this way and paste the HTML. Operate WebWriter yourself only if the developer asks for it (see `webwriter-browser-testing`).

## Localization

`npx @webwriter/build localize` also translates snippets: their texts go into `localization/snippets/<locale>.xliff`, and the translations end up in the snippet file as `<script class="snippet-localization">`. When inserting, WebWriter replaces the texts with the document language and removes the script. Do not edit that script by hand; see `webwriter-localization`.

## Checking a snippet

1. Insert it in WebWriter: the widget shows the intended state.
2. HTML view and back: the state stays.
3. Preview: the learner sees the intended start state, no author controls (see `webwriter-preview-mode`).
4. Insert it twice: both copies work independently.
5. After renaming or removing a widget attribute: check every snippet, they still use the old name.

`npx @webwriter/build document` lists the snippets in the generated README.

## Sources

Checked on 2026-12-15 and 2026-12-18:

- https://webwriter.app/docs/snippets/snippets, https://webwriter.app/docs/snippets/configuring
- https://github.com/webwriter-app/webwriter
- Snippets of the published packages in https://github.com/webwriter-app 

Inserting snippets not tested in the browser yet. If something is not covered here, say so and point to https://webwriter.app/docs/.
