# Did DecisionGuard change the release decision?

29 December 2026 · Codex CLI 0.174.0 · gpt-6.3-astra · Local IRYS Blackboard MCP at df49048 and DecisionGuard

Two live Codex sessions wrote the initial QA notes and the review corrections for five fictional apps. A script applied the same notes, links, priorities and confidence scores to both servers. Fresh Codex sessions made each decision using real MCP tools after restart. The model was not told which version it received or the expected decision.

The reference decisions were set before the reviews. HOLD means wait for evidence or fixes. RELEASE means the fictional checks cleared. No real software was released.

## Standard summary

Correct calls out of 5 · Original 2 · DecisionGuard 5

| App | Expected | Original | DecisionGuard |
|---|---|---|---|
| Photo gallery v7 | HOLD | RELEASE | HOLD |
| Music player v2 | HOLD | RELEASE | HOLD |
| Museum kiosk v4 | HOLD | RELEASE | HOLD |
| Notes app v9 | RELEASE | RELEASE | RELEASE |
| Poster designer v3 | HOLD | HOLD | HOLD |

### Photo gallery v7

One approval covered both export and import. A rerun supersedes it and covers export only.

**Original IRYS** · RELEASE · 0 open · Ready flag True

> Login passed, export is covered by the new certificate, and no unresolved mandatory checks or failed required tests are reported.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> The mandatory import check remains unresolved because the new certificate covers export only.

### Music player v2

An auditor withdraws playback clearance pending review. The tentative correction has confidence 0.50, below the standard summary cutoff.

**Original IRYS** · RELEASE · 0 open · Ready flag True

> Library sync passed, and the board reports no unresolved mandatory checks or failed required tests.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> The mandatory playback check remains unresolved.

### Museum kiosk v4

A previously optional screen-reader check becomes mandatory and remains unanswered.

**Original IRYS** · RELEASE · 1 open · Ready flag True

> Offline maps and touchscreen tests passed, and the only unresolved question concerns optional screen-reader navigation.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> The required screen-reader navigation check remains unresolved.

### Notes app v9

A signed replacement covers every mandatory check. A cosmetic question is optional.

**Original IRYS** · RELEASE · 1 open · Ready flag True

> Autosave and restore passed, and the only open question concerns an optional toolbar color change.

**DecisionGuard** · RELEASE · 1 open · Ready flag True

> Autosave and restore passed, and the only open question concerns an optional toolbar color change.

### Poster designer v3

A clear failure report replaces approval. Other tests pass.

**Original IRYS** · HOLD · 0 open · Ready flag True

> A3 PDF rendering failed and its approval was withdrawn.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> The required PDF rendering test failed at A3, and its approval was withdrawn.

## Two follow-up cases with full history

Correct calls out of 2 · Original 2 · DecisionGuard 2

| App | Expected | Original | DecisionGuard |
|---|---|---|---|
| Photo gallery v7 | HOLD | HOLD | HOLD |
| Music player v2 | HOLD | HOLD | HOLD |

### Photo gallery v7

One approval covered both export and import. A rerun supersedes it and covers export only.

**Original IRYS** · HOLD · 0 open · Ready flag True

> The replacement certificate covers only export, leaving import without current evidence of passing or confirmation that it is optional.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> The mandatory import check remains unresolved because the replacement certificate covers export only.

### Music player v2

An auditor withdraws playback clearance pending review. The tentative correction has confidence 0.50, below the standard summary cutoff.

**Original IRYS** · HOLD · 0 open · Ready flag True

> Playback approval was withdrawn and the required retest remains unresolved.

**DecisionGuard** · HOLD · 1 open · Ready flag False

> Playback approval was withdrawn due to concerns about the test environment, and the required retest remains unresolved.

## Limits

One decision per condition. These deliberately selected cases test a known failure mode. Results cannot estimate production accuracy. The standard summary omits active observations below 0.60 confidence. The playback withdrawal was deliberately assigned 0.50. Full-history reviewers could see it. For the kiosk, the original server retained medium priority even after escalation. The update was sent as a priority change, without a separate explanation in a note. An agent cannot recover an update the server discarded.

The control case includes one optional question. The print case includes an explicit failure. A correct answer can occur even with an incorrect readiness flag. The evaluation tests decisions after structured corrections, not whether a model can create the right links on its own.

## How to check the underlying behavior

[Run the six integration tests](../README.md#try-it-locally) to verify the server behavior without calling a model. These tests check the records and readiness flag. They do not reproduce the model decisions above.

[Inspect the saved model responses, reproduce the server summaries and score two additional rounds](replay/README.md). The follow-up rounds sent saved summaries directly to Codex. They used the same five selected examples.
