---
name: webwriter-widget-testing
description: "Write, export and run automated Mocha and Chai widget tests inside WebWriter's test frame. Use when adding unit/DOM tests, configuring ./tests/* exports or running the test runner in WebWriter. Not for manual browser verification checklists (use webwriter-verify)."
---

# Testing WebWriter widgets

WebWriter can run tests. A test is a module that the package exports under `./tests/`. Each test module runs in its own empty editor frame. Mocha is recommended; tests are optional.

Replace the widget name and the paths with those of the widget.

Run widgets in WebWriter or in its test frame, not on an own test page: `LitElementWw` needs the scoped custom element registry, which WebWriter loads into the editor frame. On an own page without that polyfill the widget fails (reported: `importNode is not a function`).

1. Install:

   ```bash
   npm install --save-dev mocha @types/mocha chai @webwriter/build
   ```

2. Export the test in `package.json`, next to the existing entries:

   ```json
   "./tests/functionality.*": {
       "source": "./tests/functionality.test.ts",
       "default": "./dist/tests/functionality.*"
   }
   ```

3. Write `tests/functionality.test.ts`. Import the widget, otherwise it is not registered:

   ```ts
   import "mocha/mocha.js"
   import {getMochaConfig} from "@webwriter/build/test"
   import {assert} from "chai"
   import "../ww-widget-name.ts"  // import the widget to register it

   mocha.setup(getMochaConfig())

   describe("<ww-widget-name>", function () {
     before(function () {
       document.body.insertAdjacentHTML("beforeend", `<ww-widget-name></ww-widget-name>`)
     })
     it("is defined", async function () {
       assert.isNotNull(document.querySelector("ww-widget-name:defined"))
     })
   })

   mocha.run()
   ```

4. The user builds with `npm run dev` (`npx @webwriter/build dev`). Restart it after changing `exports`. In `@webwriter/build` 1.15.0, plain `npx @webwriter/build` only builds widgets, not tests (re-check in `2.0.0`, whose `build.js` also references `dist/tests/...`).

5. Run: add the folder as a local package in WebWriter, enable "source commands" in its options and toggle the "test" button at the top right. Results appear in the UI, details in the browser console.

## Sources

Checked on 2026-12-02; the example above was not run.

- https://webwriter.app/docs/debugging/testing
- `build.js` and `test.js` of `@webwriter/build` 1.15.0
- Several packages in https://github.com/webwriter-app that export tests use Mocha with `getMochaConfig`

If something is not covered here, say so and point to https://webwriter.app/docs/.
