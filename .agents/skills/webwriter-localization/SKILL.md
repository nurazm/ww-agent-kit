---
name: webwriter-localization
description: "Translate a WebWriter widget package into other languages: msg() in the widget, lit-localize.json, npx @webwriter/build localize, the XLIFF exchange files for widgets, snippets and package metadata, and translating them with the agent (LLM) instead of DeepL. Use whenever a widget shows text, gets a new language, translations are wrong or missing, or the user asks about DeepL or localize."
---

# Localization

WebWriter passes the document language to each widget as the `lang` attribute. A package can translate three things: the texts in its widgets, its snippets, and its metadata (name and description in the insert menu). All three go through `npx @webwriter/build localize`.

Edit files only if the user asked for it.

## Widget texts

1. Dependencies: `@lit/localize` (runtime) and `@lit/localize-tools` (dev).
2. Wrap **every** visible string in `msg()`, also attributes (`title`, `placeholder`, `label`), options of `sl-select`, units, short labels and texts drawn outside Lit (canvas, chart axes):

   ```ts
   import {msg, str} from "@lit/localize"
   import LOCALIZE from "../localization/generated"   // relative to the widget file; from src/widgets/: "../../localization/generated"

   export class MyQuiz extends LitElementWw {
     protected localize = LOCALIZE
     render() {
       return html`<sl-button title=${msg("Check answer")}>${msg(str`Question ${this.index}`)}</sl-button>`
     }
   }
   ```

   - Variables in a text: `msg(str\`…${value}…\`)`, never string concatenation.
   - Short or ambiguous texts get context for the translator: `msg("C", {desc: "Abbreviation for Celsius"})`.
3. `LitElementWw` sets the locale when the widget connects and when `lang` changes, then re-renders. It reads `lang` from the widget or the closest ancestor with `lang`.
4. Anything drawn outside Lit (canvas, Chart.js) must be redrawn when the language changes: `updated(changed) { if (changed.has("lang")) this.redraw() }`.

## Configuration

`lit-localize.json` in the package root:

```json
{
  "sourceLocale": "en",
  "targetLocales": ["de", "fr"],
  "tsConfig": "./tsconfig.json",
  "output": { "mode": "runtime", "outputDir": "./localization/generated", "localeCodesModule": "./localization/generated/locale-codes.js" },
  "interchange": { "format": "xliff", "xliffDir": "./localization" }
}
```

- If the file is missing, `localize` creates it with the build tool's full list of target languages (60 in `@webwriter/build` 1.16.0; most published packages have 96).

### Which languages

Ask the developer before writing `targetLocales`, and offer three choices:

1. **German and English:** `"targetLocales": ["de"]` (English is the source). Small and easy to check; 3 published packages do this.
2. **Common languages:** a middle set, suggested by this kit (not a WebWriter convention): `["de", "fr", "es", "it", "nl", "pl", "pt", "tr", "uk", "ar", "zh"]`. The developer may change it.
3. **All languages:** the build tool's full list, like most published packages (28 of the 33 that declare languages).

With the agent translating (no DeepL key), every language is one more file to fill: say that choices 2 and 3 take long and that nobody has checked the translations. With DeepL, choice 3 costs little.
- Script in `package.json`: `"localize": "npx @webwriter/build localize"`.
- Snippets need nothing extra: every text node is translated. Metadata: `description` in `package.json` and `label`/`description` in `editingConfig` with an `en` or `_` key.

## The exchange files

`localize` writes one file per language and kind, with the English text in `<source>` and the translation in `<target>`:

| What | File | Applied to |
|---|---|---|
| widget texts (`msg()`) | `localization/<locale>.xlf` (XLIFF 1.2) | `localization/generated/<locale>.ts`, used after the next build |
| snippet texts | `localization/snippets/<locale>.xliff` (XLIFF 2) | `<script class="snippet-localization">` in each snippet file |
| package name and description | `localization/pkg/<locale>.xliff` (XLIFF 2) | `editing-config.json` (and its `exports` entry) |

It also adds `widget-lang-<locale>` keywords to `package.json`. Existing translations are never overwritten, so corrected `<target>` texts stay.

## Translating with the agent (default)

Requires `@webwriter/build` 1.16.0 or newer: without `DEEPL_API_KEY` it then only prepares and applies the files. Older versions stop without a key.

1. Run `npx @webwriter/build localize` without a key. The files get empty `<target>` elements for new texts.
2. Fill only the empty `<target>` elements:
   - Never change `<source>`, `id`s or placeholders such as `<x id="0"/>`; keep their position sensible in the sentence.
   - Read the existing translations first and reuse their terms. Ask the user for a glossary and the form of address if none is given.
   - Keep UI texts as short as the English ones; buttons have little room.
   - Use the `desc` notes (in `<note>`) as context.
   - Snippet units have ids like `Text#1`. Translate the text, keep the id.
3. Run `npx @webwriter/build localize` again. It applies the files.
4. Widget texts appear after the next build (the dev build rebuilds by itself).
5. Show the user a short sample per language, and say that a native speaker should check it before a release.

An empty `<target>` is harmless: snippets keep the English text, and widget texts fall back to English.

With a DeepL key in `.env` (`DEEPL_API_KEY=…`; never print or commit it), `localize` asks whether to translate with DeepL. Use that only if the user wants it.

## How to check

1. In WebWriter, change the document language: open the document's metadata (the `>` icon next to print, above the explorable) and pick another language under "Language" (see `webwriter-app-navigation`). Then insert the widget and the snippet.
2. All texts, including canvas and chart texts, change language; nothing is cut off.
3. The package name and description in the insert menu are translated.
4. Search the code for visible strings without `msg()`.

## Sources

Checked on 2026-12-15:

- https://webwriter.app/docs/packages/localization (`@webwriter/website/src/content/docs/packages/localization.md`)
- tested in WebWriter (https://run.webwriter.app) with a test widget and a snippet, in edit and preview mode, with `npx @webwriter/build localize` 1.16.0 and 2.0.0, with and without DeepL key

If something is not covered here, say so and point to https://webwriter.app/docs/.
