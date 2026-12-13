# P048 T013 fix-11 进度

- 基线（fail-before）：repro-r11 → 7 failed / 12 passed（19 项），与 R11 报告一致。
- fix11-1（D-01/D-02/D-07）：commit `9d5fb74`。repro 15/19（余 D-cand-4..7）；typecheck/test(594)/build/verify:fixtures exit 0；e2e 首跑 perf 负载噪声 16/18，fix11-2 重跑 18/18。
- fix11-2（D-03/D-04/D-05/D-06 + repro 迁移 + fix11 回归 10 项）：repro 19/19、Astra 27/27、typecheck/build/verify:fixtures exit 0、unit 635/635、e2e 18/18。报告 `05_code_review/FIX11_REPORT.md`。
- Codex：gpt-6.2-sol 两组单次 exit 0，无额度失败。
