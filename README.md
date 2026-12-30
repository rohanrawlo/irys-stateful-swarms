# DecisionGuard for IRYS Blackboard

**When an AI agent withdraws an approval, DecisionGuard puts the unanswered question back on the team’s checklist.** The next agent can see what still needs checking, even after a restart.

**[Try the interactive demo](https://rohanrawlo.github.io/irys-stateful-swarms/) · [Run the comparison tests](docs/replay/README.md) · [Review the pilot evidence](docs/decisionguard-pilot.md)**

[![Upstream PR](https://img.shields.io/github/issues/detail/state/dl1683/irys-stateful-swarms/64?label=PR%20%2364)](https://github.com/dl1683/irys-stateful-swarms/pull/64)
[![MIT license](https://img.shields.io/badge/license-MIT-216e39)](LICENSE)
[![Node.js 18 or newer](https://img.shields.io/badge/Node.js-18%2B-3366aa)](https://github.com/rohanrawlo/irys-stateful-swarms/blob/fix/decisionguard/packages/blackboard-mcp/package.json)

**DecisionGuard by [Rohan Rawlo (@rohanrawlo)](https://github.com/rohanrawlo)** · [Review the changes](https://github.com/dl1683/irys-stateful-swarms/pull/64/files) · [Run the tests](#try-it-locally) · [Read the pilot results](docs/decisionguard-pilot.md) · [Original IRYS documentation](IRYS.md)

## One approval, two very different handoffs

A tester tries a ₹100 checkout and marks it complete. A reviewer tries ₹10,000, sees it fail and withdraws the approval. A third agent opens the shared checklist.

| What does the next agent see? | Original IRYS | With DecisionGuard |
|---|---|---|
| Is the approval withdrawn? | Yes | Yes |
| Is the checkout question open again? | No | **Yes** |
| What does the summary say after restart? | Ready | **Needs review** |
| After a successful retest and new approval | Ready | Ready |

The original board kept the correction but still counted the old approval. DecisionGuard keeps the checklist consistent with the correction. The checkout above is a simulation.

## Try it locally

Use Git, Node.js 18 or newer and npm. The tests run against a local server without an AI key.

```bash
git clone --branch fix/decisionguard --single-branch https://github.com/rohanrawlo/irys-stateful-swarms.git
cd irys-stateful-swarms/packages/blackboard-mcp
npm ci
npm run build
node test/decisionguard.mjs
```

Expect **6 passing tests**. Run `npm test` for the full package suite. We verified 50 existing checks and six new cases on Node.js 20. [Inspect the tests](https://github.com/rohanrawlo/irys-stateful-swarms/blob/fix/decisionguard/packages/blackboard-mcp/test/decisionguard.mjs).

## Did it change an AI’s decision?

In five fictional release reviews, fresh Codex sessions read the standard Blackboard summaries. **Three decisions changed from release to hold.** All three involved a required check that was still unresolved.

| Scenario | Original IRYS | With DecisionGuard |
|---|---|---|
| A replacement certificate covered export but left import unchecked | Release | **Hold** |
| A playback approval was withdrawn and the note fell below the summary cutoff | Release | **Hold** |
| An optional screen-reader check became mandatory | Release | **Hold** |
| A valid replacement confirmed autosave | Release | Release |
| A failed PDF test was visible in the summary | Hold | Hold |

We defined the expected answers in advance. Original IRYS matched **2 of 5** and DecisionGuard matched **5 of 5**. This was one trial per version on deliberately selected cases. In two follow-ups with full history, both versions correctly recommended holding the release. The difference mattered when the next agent relied on a summary.

## How the fix works

IRYS Blackboard is shared memory for AI assistants. This contribution changes how its MCP server tracks answers to questions.

- **Withdrawal.** An entry that explicitly replaces an earlier answer reopens the questions that depended on it.
- **Replacement.** A new answer closes only the questions it explicitly addresses. Other affected questions stay open.
- **Priority.** Repeating an open question at a higher priority raises its urgency. A later lower priority cannot erase it.

DecisionGuard uses the existing `supersedes_entries` and `addresses_signals` links. It cannot infer a withdrawal from ordinary text or decide whether an answer is true. No extra model call is needed.

[Decision logic](https://github.com/rohanrawlo/irys-stateful-swarms/blob/fix/decisionguard/packages/blackboard-mcp/src/decisions.ts) · [Entry handling](https://github.com/rohanrawlo/irys-stateful-swarms/blob/fix/decisionguard/packages/blackboard-mcp/src/logic.ts) · [Saved boards](https://github.com/rohanrawlo/irys-stateful-swarms/blob/fix/decisionguard/packages/blackboard-mcp/src/store.ts)

## Project and feedback

[Rohan Rawlo](https://github.com/rohanrawlo) contributed DecisionGuard to [IRYS Stateful Swarms](https://github.com/dl1683/irys-stateful-swarms) through [pull request #64](https://github.com/dl1683/irys-stateful-swarms/pull/64). Use the branch above to test this version. Feedback and small, reproducible examples are welcome on the pull request.

Released under the [MIT license](LICENSE).
