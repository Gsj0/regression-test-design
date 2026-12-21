# Regression selection, measured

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
