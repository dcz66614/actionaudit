# P048 T013 fix-13 进度

- 基线：分支 `p048-fix13`，base `757e345`（R13 GO 裁定 commit）。
- 依据：`05_code_review/REVIEW_REPORT_R13.md`（B-01 P2、B-02/B-03 P3；§3 逐腿判据裁量）、`00_control/BUILD_LOG.md` 末节 fix-13 裁定、`05_code_review/FIX12_REPORT.md` §5②。
- fail-before（施工员亲自复跑，2026-12-13）：协调员 repro-r13 `7 failed / 8 passed`（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03）；Astra r13 `13 failed / 20 passed`（B-01×10、B-02×2、B-03×1）。与 R13 报告一致。
- 修复清单：
  - B-01：`legIsSplitLike` 叠加配置容差 `priceTolerancePct`（默认 8%，产品其余各处统一判据）；容差内 split-like、容差外中性「close ratio」；1.42 腿（残差 29%）判中性；改写 P5 钉死断言（2.5 腿）并在测试内注明判据裁量变更理由。
  - B-02：记录/check 两路径窗口比值补窗口范围括注（窗口起止日期，与无记录路径一致）。
  - B-03：合并证据通用句按逐腿定性分组（中性腿不得统称 split-like jumps）。
  - repro-r13 两集转绿后迁入 `tests/unit/repro-r13-*.test.ts`（断言强度不变；P5 改写单独列明）。
- 状态：施工完成。Codex gpt-6.2-sol 单次 exit 0（50,044 tokens，无额度失败）；施工员读 diff 复核并亲自复跑：repro-r13 15/15、r13 33/33、typecheck/build/verify:fixtures/verify-privacy exit 0、unit 737/737、e2e 18/18。repro 两集逐字节迁入 tests/unit，新增 fix13 回归 5 项。详见 `FIX13_REPORT.md`，门禁日志 `evidence/test_logs/FIX13-gates.txt`。
