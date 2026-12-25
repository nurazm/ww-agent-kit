---
name: webwriter-state-migration
description: "Store complex JSON state safely in WebWriter widget attributes and migrate older saved documents without losing data: immutable updates for Array/Object properties, avoiding useDefault on non-primitives, defensive parsing and schema-version attributes. Use when a widget saves structured lists/configs/graphs as JSON or when changing an existing saved attribute format."
---

# Complex JSON state & document migration

Saved WebWriter documents live indefinitely. Renaming or reshaping a saved JSON attribute without migration breaks existing worksheets and snippets.

## Do / Don't

- **Immutable updates only:** replace arrays/objects (`this.items = [...this.items, next]`), never mutate in place (`.push()`), or Lit skips the update and reflection.
- **Do not use `useDefault: true` on `Object` or `Array`:** Lit docs recommend reserving `useDefault` for primitives (strings, numbers); keep non-primitive defaults safe and small.
- **Keep JSON compact:** large blobs bloat saved HTML and undo snapshots. Store only author/learner state, never derived caches or runtime UI flags (`@state()`).
- **Prefer light DOM children** when authors edit rich text or insert nested widgets (`webwriter-child-content`).
- **Validate on read:** write a pure parser/migrator in `src/model/` (unit-testable!) that handles missing fields, malformed JSON and older formats gracefully instead of throwing in `render()`.

## Schema versioning & migration

Add an optional reflected version attribute when the format is likely to evolve:

```ts
@property({ type: Number, attribute: "schema-version", reflect: true, useDefault: true })
accessor schemaVersion = 1
```

- When making a breaking format change:
  1. Keep reading the old format in your pure `migrateState(raw, fromVersion)` helper in `src/model/`.
  2. Never silently wipe unrecognized user data; fall back to defaults with a safe warning.
  3. Update all exported `snippets/*.html` to the new format (`webwriter-snippets`).
  4. Bump package `MAJOR` version (`webwriter-release`).
- Test migration with old HTML fixtures in `tests/` (`webwriter-widget-testing`).

## Sources

Checked on 2026-12-24:

- Lit reactive properties: https://lit.dev/docs/components/properties/
- WebWriter saved-state documentation

If something is not covered here, say so and point to https://webwriter.app/docs/.
