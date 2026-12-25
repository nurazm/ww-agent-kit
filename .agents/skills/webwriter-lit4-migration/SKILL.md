---
name: webwriter-lit4-migration
description: "Reference note when encountering @webwriter/lit 3 or 4 in a WebWriter widget project (this kit targets @webwriter/lit 2). Use when package.json lists @webwriter/lit >= 3, or when code mentions permissions, can(), or data-ww-can. Do not migrate a v2 project unless the developer asks."
---

# `@webwriter/lit` 3/4 reference note

This kit's rules are checked for **`@webwriter/lit` 2** (with `@webwriter/build` 2). On npm, `@webwriter/lit` **`4.0.0`** is already published (latest as of 2026-12-18).

## What to do when a project uses `@webwriter/lit` 3 or 4

1. **Tell the developer explicitly** that the kit's skills are verified for `@webwriter/lit` 2 and may not match v3/v4 APIs.
2. **Check installed docs first:** read `node_modules/@webwriter/lit/README.md` (and `index.d.ts` / source) in the user's project before relying on any v2 rule from this kit.
3. **Check official docs:** https://webwriter.app/docs/ and https://github.com/webwriter-app/webwriter.
4. **Do not upgrade a v2 widget project unasked.** Upgrading a base class major version is a deliberate decision.

## Known differences observed (not yet fully verified)

- **Edit vs. preview permissions:** published `@webwriter/lit` 4 widgets (e.g. `timeline`, noted in `webwriter-child-content`) gate author-only UI with **`permissions`** (`static permissions`, `can(name)`, `data-ww-can="name"`) instead of only `this.isContentEditable`. Verify the exact API in `node_modules/@webwriter/lit/README.md` before writing it.
- **`contentEditable` check:** re-check how v4 types/reflects `contentEditable` before assuming the v2 `this.contentEditable === ""` override still applies.
- **`@webwriter/build` 2.0.0:** check `node_modules/@webwriter/build` for current CLI behavior (`build`, `dev`, `localize`, `document`, tests).

## Sources

Checked on 2026-12-24:

- npm registry: `@webwriter/lit` latest = `4.0.0` (2026-12-18), `@webwriter/build` latest = `2.0.0` (2026-12-18)
- `webwriter-child-content` (GitHub on 2026-12-21 of published `@webwriter/lit` 4 widget)

If something is not covered here, say so and point to https://webwriter.app/docs/.
