# P048 T013 fix-8 progress

- Baseline (5746379): repro-r8 10 failed / 8 passed (18). Unit baseline 462 (R8).
- fix8-1 (G-01/G-02 unified pricing basis): in progress.
- fix8-2 (G-03..G-07 + repro migration): pending.
- fix8-1 done: repro-r8 14/18 (remaining G-03/04/05/07). Gates: typecheck 0, test 478/478 (46 files), build 0, verify:fixtures 0, e2e 18 passed, privacy 0.
- fix8-2 done: repro-r8 18/18 migrated byte-identical; gates typecheck 0, test 513/513 (48 files), build 0, verify:fixtures 0, e2e 18, privacy 0. One assertion rewrite (repro-r4-coordinator:177 falls). FIX8_REPORT written.
