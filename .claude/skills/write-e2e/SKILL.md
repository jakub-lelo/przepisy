---
name: write-e2e
description: Write or fix Playwright end-to-end tests by exploring the running app first. Use for e2e tests, browser tests and flaky Playwright tests.
argument-hint: "[spec folder or flow]"
---

Write Playwright tests for: $ARGUMENTS

1. Take the criteria marked `e2e` in the spec's test table. Without a spec, name the user flow and agree on it first. Rules and calculations belong in unit tests.
2. Find out whether the app is already running before you start it. If you start it, stop it when you're done.
3. Walk through the flow in the running app and take the locators from what is really on the page. Don't derive them from the source code.
4. Write the test in `e2e/`, with the criterion ID in its name. Create data through the API and remove it afterwards.
5. Cover the main path and the most expensive failure, for example a missing permission or a lost update.
6. Run the new test alone three times with `--repeat-each=3 --retries=0`, then run the whole suite.
7. Break the feature on purpose once, confirm that the test turns red, and restore the code.

For a failing test, open the trace or the screenshot first and decide which one is wrong: the app, the test or the data. Report an app bug instead of adapting the test to it.
