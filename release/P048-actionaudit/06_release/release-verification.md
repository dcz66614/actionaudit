# Plan §9 release verification

| Checklist item | Result | Evidence |
| --- | --- | --- |
| Four nonempty frozen spec files with corresponding sections and versions, and readable DOCX files | PASS | [Day-1 spec verification](../../../00_control/DAY1_GATE.md#1-规格一致性核验), [specification copies](../01_specification/), and `npm run verify:release` |
| MIT license and complete dependency license list | PASS | [MIT license](../../../LICENSE), [lockfile license inventory](dependency-licenses.md), and `npm run verify:release` |
| Clean install, typecheck, unit tests, build, E2E, and release verification | PASS | [Recorded lockfile install](../04_tests_and_evidence/test_logs/T012.md), [A-01 typecheck, unit, build and E2E record](../04_tests_and_evidence/test_logs/T014-A01-gates.txt), `npm run typecheck`, `npm run test`, `npm run build`, and `npm run verify:release` from the release source |
| Independent oracle and fixed fixtures | PASS | [AA-01–AA-08](../04_tests_and_evidence/fixtures/), [A-01 gate record](../04_tests_and_evidence/test_logs/T014-A01-gates.txt), and `npm run verify:fixtures` |
| Zero split confirmations from jumps without action records | PASS | [Split regression tests](../../../tests/unit/split-hypothesis.test.ts) and [R14 review](../05_code_review/REVIEW_REPORT_R14.md) |
| Checks that depend on an UNKNOWN basis cannot return CONSISTENT | PASS | [Data dictionary basis contract](../../../docs/DATA_DICTIONARY.md#auditconfig), [integration evidence](../04_tests_and_evidence/test_logs/T012.md), and [R14 review](../05_code_review/REVIEW_REPORT_R14.md) |
| Original input hashes unchanged, zero external requests and no telemetry | PASS | [Export integrity and privacy gate record](../04_tests_and_evidence/test_logs/T012.md), [privacy evidence](../04_tests_and_evidence/privacy/README.md) |
| Screenshots cover import, basis profile, timeline, inspector, and export | PASS | [Import](../04_tests_and_evidence/screenshots/T010-01-import.png), [profile](../04_tests_and_evidence/screenshots/T010-02-profile.png), [timeline](../04_tests_and_evidence/screenshots/T011-03-timeline.png), [inspector](../04_tests_and_evidence/screenshots/T011-01-inspector.png), [export](../04_tests_and_evidence/screenshots/T012-06-exports.png) |
| Source ZIP, manifest, file list, and source commit metadata correspond | PASS | [Source file list](../03_source/SOURCE_FILE_LIST.txt), [Git metadata](../03_source/GIT_METADATA.txt), and `npm run verify:release`. The outer ZIP and manifest accompany the extracted source. |
| Review index and review packs cover every reviewable entry | PASS | [Review index](../05_code_review/REVIEW_INDEX.md) and `npm run verify:release` |
| Muse uploads to Drive and reads back each file, marking unread items NOT_READ | PENDING AT PACKAGING — per-file readback record in FREEZE.md (outside the ZIP) | Coordinator Drive upload and per-file readback |
| Independent GPT-6 final review in the establishment conversation | PENDING | Coordinator final review. Publication requires `FINAL_VERDICT: PASS`. |
