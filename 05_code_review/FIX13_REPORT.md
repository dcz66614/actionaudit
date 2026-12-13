# P048 ActionAudit — T013 fix-13 修复报告

## 1. 元信息

| 项 | 内容 |
|---|---|
| 修复对象 | R13 新发现 B-01（P2）、B-02（P3）、B-03（P3）（`05_code_review/REVIEW_REPORT_R13.md` §3、§6；协调员裁定 `00_control/BUILD_LOG.md` 末节） |
| 基线 | 分支 `p048-fix13`，base `757e345` |
| 施工方式 | 编码走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；单次 exit 0，50,044 tokens，**无额度失败**、无 cybersecurity-risk flag 拦截。施工员逐文件读 diff 复核、亲自复跑全部命令；repro 迁移与 fix13 回归由施工员亲自完成 |
| fail-before | 协调员 repro-r13：7 failed / 8 passed（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03）；Astra r13：13 failed / 20 passed（B-01×10、B-02×2、B-03×1）。与 R13 报告一致 |
| 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |

总则执行：逐腿定性叠加产品统一的配置容差（容差内 split-like、容差外中性措辞）；三路径窗口比值呈现均带实际中位数行集的窗口范围；合并证据句按逐腿定性分组，中性腿不再被统称 split-like。

## 2. 逐条修复说明

- **B-01（P2）逐腿判据叠加配置容差**：`legIsSplitLike(ratio, tolerancePct)` 改为 `withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct) && candidate.logResidual.lt(logResidual(ratio, 1))`——容差条件与产品其余各处 split 匹配（记录侧支持、替代因子匹配、窗口候选门禁）统一，log 距离比较保留为附加条件（R13 §3e 允许）。两处调用点（记录 builder、合并 builder）传 `config.priceTolerancePct`（默认 8%）。结果：1.42 腿（残差 29%）判中性「close ratio」；1.5/2.5/7.07/0.65/2.17/0.6667 同判中性；1.84/2.16（8% 边界，残差恰 8%）与 1.9/2 判 split-like。Q1–Q4 与 Astra 十形带宽探针转绿，Q5/Q6 对照保持。
- **B-02（P3）记录/check 路径补窗口范围**：`SplitEventCheck` 新增可选字段 `windowStartDate`/`windowEndDate`，`checkSplitWindow` 在 pre/post 均非空时以 `pre[0].date`/`post[last].date` 填充（实际中位数行集），任一侧为空时不填充、不呈现范围。记录文本在 `({ratioLabel} …)` 括注后追加 `(window {start} to {end})`（零中位数明示句与 ratioLabel 子串保持原样）；check 文本在 expected 子句后、句末前追加同款括注（币种未证的早返回不变，该路径不呈现窗口比值）。三路径窗口范围口径一致。Q7/Q8 与 Astra range 双形转绿。
- **B-03（P3）合并证据句按逐腿定性分组**：合并 builder 先算 cluster 全部腿的 `splitLike` 资格（与 legs 数组同源、单次计算）；全腿 splitLike 时保留「split-like jumps within one window…」，含任一中性腿时改中性「close-ratio jumps within one window…」，该 cluster 全部腿的 SINGLE_DAY_RATIO 证据共用分组句。Q15 与 Astra neutral merge 探针转绿；全 split-like 形由 fix13 回归钉死保留原句。

## 3. repro 迁移与新增回归

- `tests/unit/repro-r13-coordinator.test.ts`：与 `evidence/review/repro-r13-coordinator.test.ts` **逐字节一致**（cmp 核实），15/15。
- `tests/unit/repro-r13-astra.test.ts`：与 `evidence/review/r13.test.ts` **逐字节一致**（cmp 核实），33/33。
- `tests/unit/fix13-regressions.test.ts`（施工员新增 5 项）：B-01 判据跟随配置容差（20% 容差下 2.5 腿恢复 split-like，证明非硬编码 8%）；B-02 check 路径无 post 行时不呈现窗口范围且比值 unavailable、记录零中位数文本保留 `(single-day ratio 4)` 并带窗口范围与 cannot-be-judged 明示；B-03 全 split-like cluster 保留 split-like jumps 句、混合 cluster 全部腿证据（含 split-like 腿）改中性句。

## 4. 断言改写清单

均为 R13 §3 判据裁量变更（逐腿定性叠加 8% 配置容差）的必然结果；每处改钉新契约并新增否定断言（不得称 split-like），强度不降反升；每处均在测试内注明理由（残差数值）：

1. `tests/unit/repro-r12-coordinator.test.ts` P5（任务书指定改写）：「further split-like ratio of 2.5 on 2026-03-13」改「further close ratio of 2.5 on 2026-03-13」+ `not.toContain('split-like ratio of 2.5')`。理由：2.5 距候选 3 相对残差 16.7%，超出 8% 容差，R13 B-01 判中性。
2. `tests/unit/fix11-regressions.test.ts:111`（P5 同形钉死断言）：同上改写 + 否定断言 + 理由注释。
3. `tests/unit/fix12-regressions.test.ts` C-02 两项：3.333 腿（距候选 3 残差 11.1%）与 4.4 腿（距候选 4 残差 10%）均超出容差，改判 close ratio 并加否定断言；两项测试标题与注释改述 R13 B-01 容差判据（原「nearer candidate than no-jump」判据即 B-01 本体）。1.2/0.909 中性断言不变。
4. 除上外既有断言零改写（684 既有中仅此 4 处受判据变更影响；4.24 腿残差 6% 保持 split-like，未受影响）。

## 5. 偏离清单

1. **容差字段名**：任务简报称「splitTolerancePct 8%」，产品配置字段实际为 `priceTolerancePct`（`types.ts:104`，默认 8），即 R13 §3 引用的同一判据；实现传 `config.priceTolerancePct`，无新字段。
2. **B-03 分组粒度**：按 R13 §6.3 主修复方向实现 cluster 级分流（全腿 splitLike 保留原句、否则全 cluster 中性句），而非逐腿各选措辞——分组句描述的是「相邻跳变合并为一个假设」的分组策略本身，cluster 含中性腿时对该 cluster 全部腿证据使用中性句可避免任一腿证据把相邻中性腿统称 split-like；逐腿定性在假设文本中仍逐腿呈现（split-like/close ratio 分别标注），信息不减。
3. **e2e 噪声未入提交**：e2e 运行改写的截图与 T012/T013 日志已恢复为父提交版本（同历轮口径）。

## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX13-gates.txt`）

| 命令 | 结果 |
|---|---|
| repro-r13（协调员） | 7 failed / 8 passed → **15/15** |
| r13 Astra 配置 | 13 failed / 20 passed → **33/33** |
| `npm run typecheck` | exit 0 |
| `npm test` | 61 files / **737 tests** 全过（684 + 迁移 48 + fix13 回归 5） |
| `npm run build` | exit 0 |
| `npm run verify:fixtures` | exit 0（AA-01..AA-08 精确一致，期望未动） |
| `node scripts/verify-privacy.mjs` | exit 0 |
| `npm run test:e2e` | **18/18**（首跑全过，perf 两项在限内） |

下一步：协调员定向复核 + Astra 短复核（B 条逐条）后进 T014 发布冻结。
