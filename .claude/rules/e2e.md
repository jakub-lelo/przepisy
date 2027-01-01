---
paths:
  - "e2e/**"
---

- Find elements by role, label or visible text. Use `data-testid` only if nothing visible identifies the element, and treat that as a missing accessible name.
- Use assertions that wait (`await expect(locator).toBeVisible()`), never `waitForTimeout`.
- Each test creates its own data and passes alone and in any order.
- Set timeouts and retries in `playwright.config.ts`, not in a test.
