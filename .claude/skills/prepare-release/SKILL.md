---
name: prepare-release
description: Check whether a change is ready for production and write the release and rollback plan.
argument-hint: "[spec folder]"
disable-model-invocation: true
---

Prepare the release of `docs/specs/$ARGUMENTS`. This skill deploys nothing.

Check each point and give evidence, or write "not checked":

1. All tasks are ticked, the review is approved and CI is green on this commit.
2. Migrations work with the version that is running now, and how long they lock large tables.
3. New environment variables exist in the target environment. Compare names only and never print values.
4. Rollback: the exact steps, and what happens to data written after the release.
5. Monitoring: which log entry, metric or alert shows that it failed, and who sees it.
6. Smoke test: three to five steps on production that change no customer data.
7. The number from the story or its epic under `How we will know it helped`, its value today and the date to check it again.

Write the result to `release.md` in the spec folder. End with `READY` or `NOT READY` and the blocking points. A person decides and deploys.
