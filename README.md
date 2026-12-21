# Which tests does this change need?

A regression suite is a cost decision. Run everything and you pay in minutes; run too little and a change ships a failure you already had a test for. This project builds four selectors over a 24-test suite, runs them against a hand-built set of 14 changes with 49 known failures between them, and reports what each one caught and what it cost.

## How it works

The suite is data, not code: `data/suite.json` lists 24 tests with the areas each one touches, a priority and a runtime. `data/areas.json` says which area depends on which. A change is a list of areas.

Four ideas, each a little more expensive than the last:

- **direct**: run the tests whose areas were changed.
- **down**: also walk the dependency graph downwards, so a change in an area pulls in every area that depends on it.
- **both**: walk it in both directions, because a change in a lower layer can move the numbers a higher layer's test asserts.
- **both + P1**: the same, plus every P1 test whatever the change touches.

`node src/cli.mjs --changed payments` prints the selection with a reason for every test in it. `node src/evaluate.mjs` writes `results/evaluation.md`.

## What the numbers say

24 tests, 94 minutes if you run everything. 14 changes in the evaluation set, 49 failures between them.

| Change | Areas | Failures | direct | down | both | both + P1 |
| --- | --- | --- | --- | --- | --- | --- |
| E01 | payments | 5 | 4/5 in 4 tests, 24 min | 4/5 in 4 tests, 24 min | 5/5 in 19 tests, 74 min | 5/5 in 21 tests, 79 min |
| E02 | catalog | 5 | 5/5 in 6 tests, 18 min | 5/5 in 21 tests, 83 min | 5/5 in 21 tests, 83 min | 5/5 in 23 tests, 88 min |
| E03 | pricing | 5 | 5/5 in 5 tests, 15 min | 5/5 in 14 tests, 61 min | 5/5 in 19 tests, 76 min | 5/5 in 21 tests, 81 min |
| E04 | auth | 3 | 3/3 in 3 tests, 11 min | 3/3 in 3 tests, 11 min | 3/3 in 3 tests, 11 min | 3/3 in 9 tests, 32 min |
| E05 | cart | 4 | 4/4 in 4 tests, 13 min | 4/4 in 14 tests, 62 min | 4/4 in 19 tests, 78 min | 4/4 in 21 tests, 83 min |
| E06 | checkout | 6 | 6/6 in 6 tests, 30 min | 6/6 in 11 tests, 53 min | 6/6 in 21 tests, 83 min | 6/6 in 23 tests, 88 min |
| E07 | shipping | 2 | 2/2 in 2 tests, 6 min | 2/2 in 2 tests, 6 min | 2/2 in 18 tests, 66 min | 2/2 in 21 tests, 75 min |
| E08 | notifications | 2 | 2/2 in 2 tests, 11 min | 2/2 in 2 tests, 11 min | 2/2 in 18 tests, 69 min | 2/2 in 21 tests, 78 min |
| E09 | search | 1 | 1/1 in 1 tests, 4 min | 1/1 in 1 tests, 4 min | 1/1 in 6 tests, 18 min | 1/1 in 11 tests, 36 min |
| E10 | account | 1 | 1/1 in 1 tests, 6 min | 1/1 in 1 tests, 6 min | 1/1 in 3 tests, 11 min | 1/1 in 9 tests, 32 min |
| E11 | catalog+pricing | 5 | 5/5 in 10 tests, 30 min | 5/5 in 21 tests, 83 min | 5/5 in 21 tests, 83 min | 5/5 in 23 tests, 88 min |
| E12 | cart+checkout | 4 | 4/4 in 9 tests, 39 min | 4/4 in 14 tests, 62 min | 4/4 in 21 tests, 83 min | 4/4 in 23 tests, 88 min |
| E13 | auth+account | 2 | 2/2 in 3 tests, 11 min | 2/2 in 3 tests, 11 min | 2/2 in 3 tests, 11 min | 2/2 in 9 tests, 32 min |
| E14 | payments+shipping | 4 | 4/4 in 6 tests, 30 min | 4/4 in 6 tests, 30 min | 4/4 in 20 tests, 77 min | 4/4 in 22 tests, 82 min |

| Strategy | Failures caught | Missed | Tests run | Minutes | Share of a full run |
| --- | --- | --- | --- | --- | --- | --- |
| direct | 48/49 | 1 | 62 | 248 | 19% |
| down | 48/49 | 1 | 117 | 507 | 39% |
| both | 49/49 | 0 | 212 | 823 | 63% |
| both+risk | 49/49 | 0 | 257 | 962 | 73% |

A full run over all 14 changes would be 1316 minutes.

Three things fall out of that table, and two of them are not what I expected when I started:

1. **Direct selection is cheap and almost enough.** 19% of a full run, and it caught 48 of 49 failures. The one it missed was a checkout totals test under a payments change: payments does not reach checkout downwards, because checkout depends on payments, not the other way round.
2. **Walking the graph one way bought nothing.** It doubled the cost, from 19% to 39%, and caught exactly the same 48. On a graph this small, one hop already touches most of it, and the hop that mattered was the one it did not take.
3. **Walking both ways caught the last failure and cost 63%.** The P1 rule then added ten more points of cost and caught nothing extra in this set.

The honest conclusion is about the graph, not the strategy: at area granularity, reachability saturates. A change to `catalog` selects 94% of the suite because nearly everything depends on catalog somehow. Selection only pays when the signal is narrower than an area, which means file-level coverage or a real impact analysis, not a hand-drawn graph.

## What it does not do

- The evaluation set is hand-built to test the selector, not taken from a real history. The numbers measure the selector, not a product.
- 24 tests is a toy suite. A real one is thousands, and the minutes here are invented.
- There is no coverage data. The mapping from test to area is a declaration, and a declaration is only as true as the person who wrote it.
- It selects tests; it does not run them.

## How to run it

```bash
npm test            # 8 checks on the selector itself
npm run evaluate    # writes results/evaluation.md
npm run select      # one change, with a reason per selected test
```

The checks cover the properties that must hold whatever the data: a dependency walk finds the whole chain, every changed area has a test in the selection, every P1 test is selected, every selected test carries a reason, selection is deterministic, and the selection never exceeds the full suite.

## Links

- X post: pending, the X account is locked pending an email check
- Bluesky post: https://bsky.app/profile/usifz.bsky.social/post/3n56cmwqbak2e
- Write-up: https://dev.to/usifz/the-dumb-regression-strategy-nearly-beat-the-clever-one-hld
- Repository: https://github.com/Gsj0/regression-test-design
- Tags: #QA #Testing #TestStrategy #Regression
