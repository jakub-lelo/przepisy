---
paths:
  - "src/app/**"
  - "src/components/**"
---

- Pages and layouts stay server components. Put `"use client"` on the smallest component that needs state, effects or browser APIs.
- Server actions and route handlers are public endpoints: check the session and validate the input in each one, even if the page already did.
- A component either fetches data or displays it, not both.
- Every screen that loads data covers loading, empty and error states.
