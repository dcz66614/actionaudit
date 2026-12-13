# P048 T013 fix-9 进度

施工员：全新会话（base `a80644d`，分支 `p048-fix9`）。编码重活走 Codex `gpt-6.2-sol`（`~/workspace/bin/codex-0.177.3`）；额度失败则施工员亲自施工并如实记录。

## 基线（fail-before）

`npx vitest run --config evidence/review/vitest.repro-r9.config.ts`：**8 failed / 6 passed（14 项）**，与 R9 报告一致（F-01、F-01b、F-02、F-02b、F-03、F-04、F-05、F-06 失败；C1–C6 对照通过）。

## 分组

- fix9-1：F-01（合并窗口中间行进币种门禁行集）、F-02（TOTAL 金额按真实分量依赖门禁）+ 数据字典同步 + fix9 回归（fix9-1 部分）。
- fix9-2：F-04（全未声明假设动态披露）、F-03（零金额币种不变性）、F-05（session 模板单复数）、F-06（币种未证时中性措辞）+ repro-r9 迁移 + FIX9_REPORT。

## 状态

- [x] fix9-1 施工与门禁：Codex gpt-6.2-sol 单次调用 exit 0（78,952 tokens，额度正常），完成 F-01 核心门禁行集 + F-02 依赖门禁 + 字典 + 7 项回归；其报告 F-01b（Worker 通道）仍红——USD 中间行被 validate 以 CURRENCY_CONFLICT 删行、假设锚点移至 03-11。施工员补做：窗口内确定 CURRENCY_CONFLICT 删行并入币种门禁（合并假设 + 记录窗口同族）、锚点间隙内币种冲突删行定日（firstObservedDate 分开披露）、补 2 项 Worker 通道回归。间隙定日初版对全部删行生效、撞 H-05 对照（坏数值删行不移日），已收窄为仅币种冲突删行。门禁：repro 10/14（F-03–F-06 待 fix9-2）、typecheck 0、unit 522/522（49 files）、build 0、verify:fixtures 0、e2e 18/18、verify-privacy 0（`evidence/test_logs/FIX9-1-gates.txt`）。断言改写：零。
- [x] fix9-2 施工与门禁：Codex gpt-6.2-sol 单次调用 exit 0（110,590 tokens）。F-04 动态披露（commonCurrencyBasisAssumed 三标志 + limitations 追加 + 完整性句限定）、F-03 零金额退出参与者、F-05 session/拆股/分配模板单复数清扫、F-06 未证时中性措辞；repro-r9 14/14 后逐字节迁入 tests/unit（施工员 cmp 复核），vitest.repro-r9.config.ts 删除。断言改写四处（fix4:242、fix8:102/157、repro-r7:168，均单复数必然结果、强度不变）。门禁（施工员亲自复跑）：typecheck 0、unit 554/554（50 files）、build 0、verify:fixtures 0、e2e 18/18、verify-privacy 0（`evidence/test_logs/FIX9-2-gates.txt`）。最终报告 `05_code_review/FIX9_REPORT.md`。
