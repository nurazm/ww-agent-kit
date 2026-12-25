---
name: webwriter-release
description: "Prepare a WebWriter widget package for release: package.json metadata (name, version, description, license, repository link), keywords WebWriter uses for search and categories, package icon, README, build checks, and handing it over on GitHub for publishing. Use whenever a package should be released, versioned or made findable in WebWriter, and when a published package does not show up in WebWriter. Never run npm publish."
---

# Packaging and release

WebWriter finds widgets on npm: every public package with the keyword `webwriter-widget` shows up in WebWriter's package manager.

## Who publishes

The packages of the `webwriter-app` organization are published by a GitHub Actions workflow, not by hand: when a GitHub release is created in the package's repository, the workflow runs `npm publish --access public --provenance` with the organization's npm token. The supervisor creates that release.

So the developer and the agent only prepare:

- **Never run `npm publish`** and never ask for npm credentials or tokens.
- Prepare and check everything below (metadata, keywords, icon, README, build) whenever the user asks for it.
- Commit or push only if the user asks for it. Still then ask for confirmation before running any commands, do not add user information in the commit.
- At the end, tell the user that the package is ready and that they should inform the supervisor, with the repository URL and the new version.

## package.json

Source: https://webwriter.app/docs/packages/configuring

| Field | Rule |
|---|---|
| `name` | scoped, `@<scope>/<package>` (see `webwriter-widget-basics`); as short as possible but clear; must be free on npm |
| `version` | SemVer, see below |
| `description` | one short English sentence on what authors can do with it; shown in the package list and used for search |
| `license` | SPDX identifier, e.g. `MIT` |
| `author` / `contributors` | npm people fields |
| `repository` | **required for publishing**: the URL of the package's GitHub repository, e.g. `"https://github.com/<user>/<repo>"`. `--provenance` checks that it matches the repository the workflow runs in; without it publishing fails |
| `keywords` | must contain `webwriter-widget`, see below |
| `exports` | widgets, snippets, tests, `./icon` …; see `webwriter-add-widget` and `webwriter-snippets` |
| `scripts.prepublishOnly` | `"npx @webwriter/build"`, so the publish workflow builds the package first |

The docs example writes `"script"`; the correct field is `"scripts"`. With `"script"` the build does not run before publishing.

A link to the repository in the README is useful for readers, but it does not replace the `repository` field.

Translated package name and description: `editingConfig["."].label` and `.description` (objects of locale → text).

## Version

- `MAJOR`: breaking change of attributes, events or editing config (e.g. renamed or removed attribute). Old documents and snippets may break.
- `MINOR`: new attributes or events, compatible editing config changes.
- `PATCH`: nothing in the widget's interface changed (bug fixes, styles).
- Major version `0` (e.g. `0.3.1`) counts as pre-release: WebWriter hides it in the package search by default.
- Every release needs a new version; npm rejects a version that already exists.

Ask the user which kind of change it is if it is not clear from the diff. Change the version with `npm version <major|minor|patch> --no-git-tag-version`; the git tag comes with the GitHub release.

## Keywords

Required: `webwriter-widget`. Without it the package is on npm but not in WebWriter.

Optional keywords that WebWriter reads for categories and filters:

| Kind | Keywords |
|---|---|
| Online needed | `widget-online` (always), `widget-online-edit`, `widget-online-use` |
| Languages | `widget-lang-<IETF tag>`, e.g. `widget-lang-en`, `widget-lang-de`; the first one is the primary language. `npx @webwriter/build localize` adds them automatically |
| Widget type (one or more) | `widget-presentational` (e.g. slides), `widget-practical` (exercises, quiz), `widget-simulational` (simulation), `widget-conceptual` (abstract concepts, e.g. GeoGebra), `widget-informational` (organized information, e.g. periodic table), `widget-contextual` (authentic data, e.g. historical atlas) |
| Education level (ISCED 2011) | `isced2011-0` early childhood … `-1` primary, `-2` lower secondary, `-3` upper secondary, `-4` post-secondary, `-5` short-cycle tertiary, `-6` bachelor, `-7` master, `-8` doctoral, `-9` not classified. More specific codes imply the general ones |
| Subject (ISCED-F 2013) | `iscedf2013-00` generic, `-01` education, `-02` arts & humanities, `-03` social sciences, `-04` business & law, `-05` natural sciences & maths, `-06` ICT, `-07` engineering, `-08` agriculture, `-09` health, `-10` services; narrower codes like `iscedf2013-0612` are allowed. Keep the leading `0` |

Plus free keywords for the topic (e.g. `geometry`, `grammar`). Ask the user for type, level and subject instead of guessing them. Published packages also use other `widget-...` keywords (e.g. `widget-printable`); WebWriter does not read them.

## Icon

- Export it as `./icon`: `"./icon": "./icon.svg"`.
- WebWriter shows it at 24×24 px in **grayscale**, instead of the default icon. SVG recommended; PNG, JPG, WebP also work.
- Use a simple, single-color outline icon that is clear at 24 px. A Tabler icon (see `webwriter-widget-ui`) fits the look of WebWriter. Check its license if you use another source.
- All published packages have an `./icon`. Some also export `./widgets/<tag>.icon.svg`; WebWriter does not read those.

## README

`npx @webwriter/build document` generates the README from `package.json` and the custom elements manifest (widgets, attributes, snippets). Run it before each release when attributes or snippets changed, and check the result.

## Preparing a release

1. Check `package.json` as above: name, version, description, license, **`repository`**, keywords, `./icon`, `scripts.prepublishOnly`.
2. Optional: `npx @webwriter/build localize` (with `@webwriter/build` works without a key to prepare/apply XLIFF files for agent translation; `DEEPL_API_KEY` in `.env` is optional, see `webwriter-localization`), then `npx @webwriter/build document`.
3. Build: `npx @webwriter/build`. Run the tests if there are any (see `webwriter-widget-testing`).
4. Check the package contents: `npm pack --dry-run` (does not publish anything).
   - `dist/` with every `.js` and `.css` from `exports` must be included. As soon as a `.npmignore` exists, npm ignores `.gitignore`. The risk is a project **without** `.npmignore` (and without `files`) whose `.gitignore` lists `dist`: then npm uses `.gitignore` and the built widgets are missing. Published widgets keep a `.npmignore` for this reason, often with the single line `!dist`. If `dist` is missing, add a `.npmignore` (see `webwriter-setup`); do not remove `dist` from `.gitignore`.
   - `.env`, keys, tokens and private notes must **not** be included, and must not be committed either.
5. Let the user check the widget in WebWriter one last time (edit mode, preview, HTML view, undo).
6. Only if the user asks for it: commit and push to the package's GitHub repository, after their confirmation. `.env` stays out (check `.gitignore`).
7. Tell the user: the package is ready; they must inform the supervisor with the repository URL and the new version, so they create the GitHub release.
8. After the release: `npm view <name> version`, then search for the package in WebWriter's package manager. A `0.x` version only appears when unstable versions are shown.

A new repository also needs the publish workflow. Ask the supervisor.

If the package is on npm but not in WebWriter: check the keyword `webwriter-widget`, the major version (`0.x` is hidden) and the `exports`. The devloper can also check in WebWriter's settings under packages `unstable`and `unknown`packages.  .

## Sources

Checked on 2026-12-15:

- https://webwriter.app/docs/packages/configuring, https://webwriter.app/docs/publishing/publishing
- https://github.com/webwriter-app/webwriter: `@webwriter/core/model/schemas/package.ts`

If something is not covered here, say so and point to https://webwriter.app/docs/.
