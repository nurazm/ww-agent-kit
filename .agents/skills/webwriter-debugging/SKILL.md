---
name: webwriter-debugging
description: "Find and explain the cause of an unknown error or unexpected behavior in a WebWriter widget, step by step: own code, matching skills, WebWriter docs, published widgets, WebWriter's source code and the browser console, then a web search, then asking the developer. Use when the cause is unclear or unexpected behavior occurs. For known error messages (404, Missing bundle file, TS2882), start with webwriter-widget-troubleshooting."
---

# Understanding an error

Find the cause before changing anything. Go through the steps in order and stop as soon as the cause is clear and confirmed. Edit files only if the user asked for it.

Report only messages that you or the user actually saw, quoted exactly. Never guess an error message or an API.

## Browser or local first?

Decide this before step 1:

- **Visual problems: look in the browser.** How something looks or is displayed (layout, colors, sizes, overlap, missing or wrong rendering) cannot be read from the code. Look at it in WebWriter (step 5).
- **Everything else: work locally first.** Find the cause in the code and try the fix locally (steps 1–4, `tsc`), without the browser. That is faster.
- **Look in the browser when the user asks for it.**
- **Offer to look in WebWriter** when it is unclear whether the problem is visual, when both fit, when the user reports the same problem again, or when it could have been visual from the start. In pi, ask before you open WebWriter (see `webwriter-verify`).

## 0. Describe the error

Write down in one or two sentences: what was expected, what happens instead, the exact message (if any), and where (edit mode, preview, HTML view, after undo …). If this is not clear from the conversation, ask the user first.

## 1. Own code

- Read the diagnostics first: TypeScript errors and the warnings of lit-analyzer / the lit-plugin in the IDE (e.g. `no-boolean-in-attribute-binding`). Ask the user for them if you cannot run them.
- Find the code involved: grep for the message, the tag name, the attribute or the event.
- Read the recent changes (`git diff`, `git log -p` on the file).
- Check the obvious: is it in `exports`, built, the right folder loaded, a typo in tag or attribute name?
- Check that it can be reproduced: does the error come back in a freshly loaded tab? An error that is gone after a reload came from the tab's state (e.g. WebGL not available), not from the widget. Do not change code for it, and do not explain it with a guess: measure first.

## 2. Matching skills

Read the skill for the topic before searching further. Many WebWriter errors are known there:

| Symptom | Skill |
|---|---|
| widget missing, 404, "Missing bundle file", TypeScript import errors | `webwriter-widget-troubleshooting` |
| state lost after saving, HTML view or undo | `webwriter-widget-state` |
| author controls visible in preview, wrong mode check | `webwriter-preview-mode` |
| keys or clicks trigger the editor, focus jumps | `webwriter-keyboard-events`, `webwriter-focus` |
| fullscreen does not react | `webwriter-fullscreen` |
| child content lost or not editable | `webwriter-child-content` |
| reacts twice, slow, errors after deleting or undo | `webwriter-lifecycle` |
| layout broken on tablets or phones | `webwriter-touch-mobile` |
| texts not translated | `webwriter-localization` |
| snippet does not insert | `webwriter-snippets` |

## 3. WebWriter docs

Search https://webwriter.app/docs/ for the topic. The docs can be outdated; if code and docs disagree, the code wins.

## 4. Published widgets

Look how the published packages in https://github.com/webwriter-app solve the same thing (search the code on GitHub or read single files). Only read: do not install them into the user's WebWriter.

## 5. Browser: console and WebWriter's source

If you have a browser tool (e.g. Claude in Chrome, or agent_browser in pi; see `webwriter-browser-testing`):

- Read the console and failed requests of the WebWriter tab. Note the frame: widgets run inside the editor iframe.
- Inspect the live state read-only: the widget's attributes, `contenteditable`, classes, shadow DOM.
- Read WebWriter's source code where the behavior comes from, in a new tab on https://github.com/webwriter-app/webwriter (e.g. `@webwriter/core/view/app/editor/`, `@webwriter/lit/index.ts`, `@webwriter/build/`). Compare the version: the npm release can differ from the repository.

Do not reload, click or edit the user's WebWriter document without asking: unsaved content can be lost. Without a browser tool, ask the user to paste the console messages.

## 6. Web search

Only now search the web for the exact message (without personal paths, names or package names that are not public). Typical sources: Lit, ProseMirror, Shoelace, MDN, npm. Check that an answer fits the versions in `package.json`.

## 7. Ask the developer

If the cause is still unclear, stop and ask instead of guessing:

- what you checked and what you ruled out,
- your best guesses, each marked as a guess,
- what you need: steps to reproduce, a screenshot, the console output, or whether you should reproduce it in the browser yourself (say what you would do there, e.g. insert a test widget into the document).

## Result

Explain the cause in a few sentences, with the evidence (file and line, message, doc or source link) and how sure you are. Then propose the fix and ask whether to apply it. After a fix, check it with `webwriter-verify`. If the cause was a WebWriter bug that the widget cannot fix, say so and suggest a workaround or an issue at https://github.com/webwriter-app/webwriter/issues.

## Sources

Checked on 2026-12-24:

- Working rules of this kit (`AGENTS.md`) and the other `webwriter-*` skills
- Source locations: https://github.com/webwriter-app/webwriter (`@webwriter/core`, `@webwriter/lit`, `@webwriter/build`)

If something is not covered here, say so and point to https://webwriter.app/docs/.
