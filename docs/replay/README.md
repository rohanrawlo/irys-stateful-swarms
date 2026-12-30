# Check DecisionGuard yourself

[Try a scenario](https://rohanrawlo.github.io/irys-stateful-swarms/) · [Upstream PR #64](https://github.com/dl1683/irys-stateful-swarms/pull/64) · [Read the original pilot](../decisionguard-pilot.md)

## 1. Run the server comparison

Use a full clone with Git, Python 3.10+ and Node.js 20. This runs the two committed JavaScript server bundles locally. No package install, AI key or paid call is needed. Review the bundles before running code from a fork.

```sh
git clone https://github.com/rohanrawlo/irys-stateful-swarms.git
cd irys-stateful-swarms
python3 docs/replay/replay.py
python3 docs/replay/score.py
```

The script uses Git to read [the original server](https://github.com/dl1683/irys-stateful-swarms/tree/df4904836f9132288ecc110192798d59ab00f943/packages/blackboard-mcp) and [the patch](https://github.com/rohanrawlo/irys-stateful-swarms/tree/673bd0f0d677ceb34146f82a7197129ff3fefd1a/packages/blackboard-mcp). Each trial starts with fresh temporary storage. After a restart, both readiness and the count of open critical questions must match the expected result.

| Targeted server checks | Original | DecisionGuard |
|---|---:|---:|
| Each run, 20 distinct cases | 7/20 | 20/20 |
| Three runs of the same cases | 21/60 | 60/60 |

Fourteen cases cover every subset of a replacement report across one, two or three initial checks. A mask of zero withdraws the whole approval. Each set bit retains one check, starting with the first check at the lowest bit. Six more cover an unrelated note, a priority increase, an optional check, an attempted priority decrease, a successful retest and a chain of replacements. Both versions passed all six cases where the board should be ready. The patch also passed all fourteen where it should wait. See [individual outcomes](results.json).

These are regression tests designed to exercise a specific bug. Repetition checks consistency. It does not create 60 distinct scenarios or measure production reliability. All updates are sequential. No simultaneous writes were tested.

## 2. Check the AI decisions

The server replay also rebuilds the ten pilot boards from [QA notes](qa.txt) and [review corrections](review.txt) and checks both summary responses against [the saved records](pilot.json). The pilot originally copied a common starting board. The replay creates each board independently and verifies the same summaries. The stored responses include the original prompts with a board ID placeholder. [Scoring](score.py) compares decisions against the [preset answer key](cases.json).

| Codex evaluation | Original | DecisionGuard |
|---|---:|---:|
| Original pilot using MCP summary tools | 2/5 | 5/5 |
| Follow-up using full history, two selected cases | 2/2 | 2/2 |
| Saved summary text, round one | 2/5 | 5/5 |
| Saved summary text, round two | 2/5 | 5/5 |

The two additional rounds used fresh Codex CLI sessions with the same five fictional cases in shuffled order. The prompt supplied only the two summary responses, without version labels or the answer key. See [all 20 follow-up decisions and reasons](repeats.jsonl). These rounds isolate the information in the summary. They do not repeat the original tool interactions or test whether agents create correct links themselves.

## 3. Optional fresh AI trial

The next command uses signed-in Codex CLI quota for 10 calls per round. We used CLI 0.174.0 and gpt-6.3-astra. Future model answers can differ. Run this from the repository root with a new output filename.

```sh
python3 docs/replay/model_check.py --run --rounds 2 --output my-decisions.jsonl
```

The browser demo uses local adaptations of these rules on simulated inputs. DecisionGuard relies on explicit corrections. It cannot verify a payment, infer withdrawals from casual text or stop a person from deploying software.
