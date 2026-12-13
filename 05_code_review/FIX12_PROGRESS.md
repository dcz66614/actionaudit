# P048 T013 fix-12 进度

施工员：fix-12 施工员（全新会话）。工作区分支 `p048-fix12`，base `fe698e0`。

## 基线（fail-before，2026-12-13 09:56 GMT 施工员亲自复跑）

- `npx vitest run --config evidence/review/vitest.repro-r12.config.ts`：**5 failed / 21 passed (26)**——P3=C-04、P23=C-01（间隙）、P24=C-01（无间隙）、P25=C-02、P26=C-03，与 R12 报告一致。
- `npx vitest run --config evidence/review/vitest.r12.config.ts`（Astra 探针）：**3 failed / 12 passed (15)**——C-01/C-02/C-03 各一。

## 施工计划

- fix12-1（C-01/C-02）：单锚点定日改用锚点比值、窗口比值另述窗口统计属性与窗口范围；逐腿评分（沿用组合门禁的「离冻结候选比离无跳变更近」判据逐腿施加）决定 split-like 定性，未评分腿中性措辞。组后跑 typecheck/test/build/verify:fixtures + test:e2e，日志 `evidence/test_logs/FIX12-1-gates.txt`。
- fix12-2（C-03/C-04 + 迁移）：记录标签按锚点测量区间判定；零 pre 中位数时 expected withheld 并在 check 文本加不可判定明示；repro-r12（协调员 + Astra）迁入 `tests/unit/`；新增 fix12 回归。组后跑四命令，日志 `evidence/test_logs/FIX12-2-gates.txt`。

## 状态

- [x] fix12-1 施工与门禁（commit `7f0e6a9`；repro 24/26、Astra 14/15，余项属 fix12-2；typecheck/test 635/build/verify:fixtures/e2e 18 全绿）
- [x] fix12-2 施工与门禁（repro 26/26、Astra 15/15；typecheck/test 684/build/verify:fixtures/verify-privacy/e2e 18 全绿）
- [x] FIX12_REPORT.md
