# Starweight

Static browser extension and landing page: no build step, no runtime dependencies. See README.md for the layout.
Everything committed here is public at https://mco.dev/starweight/, including this file and the tests.

## Tests

Run this after every change to the app, and make sure it passes before saying the work is done:

    npm test

- First time on a machine: `npm ci && npx playwright install chromium`
- One journey: `npx playwright test 02-`
- Watch it in a visible browser: `npm run test:watch-browser`

The tests in `tests/` cover the app's 6 critical user journeys, one file each, in a real browser.
`npm test` first runs the older checks in `test/`.

- **Don't change the tests without asking.** If one fails, fix the app. If the test is out of date
  because the app was meant to change, say so and ask first.
- Find things the way a user would: by role, label or visible text, never by id or CSS class.
- Amazon's pages are made up: the extension's own files run on them as the browser would run them, and no test contacts Amazon. The storage it keeps settings in is a stand-in.
- When adding a test, break the app on purpose to check that the test can fail.

Two hooks in `.claude/settings.json` back this up: one asks the user before any change to the tests or
their setup, and one runs `npm test` before Claude finishes if the app or tests changed.
