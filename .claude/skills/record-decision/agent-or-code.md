# Agent, automation or plain code

Answer in this order and stop at the first match.

1. **The rule can be written down and always gives the same result.** Plain code. Examples: price calculation, permission check, formatting.
2. **The steps are fixed and only the trigger repeats.** Automation: a hook, a CI job or a scheduled task.
3. **One step needs language or judgement, the rest is fixed.** Plain code with a single model call whose output is validated against a schema. Example: read fields from a supplier's PDF.
4. **The path depends on what is found along the way.** An agent with a small set of tools. Example: find out why an import failed.

Before choosing 3 or 4, write down:

- **Cost of a wrong answer**, and who notices it. If nobody would notice, add a check or don't use a model.
- **Who approves** actions that send, pay, delete or publish.
- **How it is measured**: at least ten real examples with expected results before release.
- **The fallback** when the model is slow, unavailable or unsure.
- **Cost per run** times the expected number of runs.
