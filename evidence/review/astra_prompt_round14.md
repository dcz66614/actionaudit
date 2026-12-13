这是一次授权的防御性代码审查：对象是我们自有开源项目 ActionAudit 的发布前复核（T013 round 14，B 条定向复核）。只做只读本地分析，不开发任何攻击工具，不接触任何 live 系统；目的是在发布前确认上一轮（round 13）三条残余发现的修复成立。任何复现一律写成 local behavioral test（本地行为测试）。请使用英文作答（代码与文件引用用原文）。

## 背景

- 被审 commit：`e5ea9e5`（分支 p048-r14；fix-13 commit `7b869cb` 已合并，base `757e345`）。
- Round 13 报告：`05_code_review/REVIEW_REPORT_R13.md`（总评 GO，P0=0/P1=0；6 条裁定 FIXED 4 / PARTIALLY_FIXED 2（C-02、K-03）；新发现 B-01 P2、B-02/B-03 P3）。
- Fix-13 报告：`05_code_review/FIX13_REPORT.md`（B-01 legIsSplitLike 叠加 priceTolerancePct 容差 + log 距离附加条件；B-02 记录/check 路径补窗口范围括注；B-03 合并证据句按 cluster 逐腿资格分流；断言改写 4 处）。
- 规格依据：PROJECT_BOOK.md §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，如实记录此限制即可）。
- 复现集：`tests/unit/repro-r13-coordinator.test.ts`（15 项）、`tests/unit/repro-r13-astra.test.ts`（33 项）、`tests/unit/fix13-regressions.test.ts`（5 项）。

## 复核任务

### 1. 逐条裁定（5 条）
对 B-01、B-02、B-03 与 R13 的 2 条 PARTIAL（C-02、K-03）逐条给出 FIXED / PARTIALLY_FIXED / NOT_FIXED，并附：
- 代码证据（文件:行号，引当前 commit 的实现）；
- 回归测试位置（文件:行号或测试名）。

### 2. 判据抽查
- legIsSplitLike 容差判据边界：相对残差恰在 8% 边界内外两侧（1.84/2.16 边界、刚出边界的比值）、配置容差变更时判据是否跟随（非硬编码）、log 距离附加条件是否过严（容差内但 log 距离条件否决的情形）或过松。
- 窗口范围括注三路径一致性（无记录路径、记录路径、check 路径）：括注日期是否等于实际中位数行集；pre 或 post 任一侧为空时是否不呈现范围（且不呈现误导性比值）。
- 合并句 cluster 分流：含任一中性腿时整句改中性是否过度降级（对 split-like 腿的信息损失）；逐腿定性是否仍在假设文本中逐腿呈现（split-like / close ratio 分别标注）。
- 同 finding 内证据互斥扫描：假设文本、证据说明、missingEvidence、披露口径之间有无新的互相矛盾陈述。
- 结论保守性：有无任何错误 CONFIRMED 或结论被错误上调。

### 3. 回归抽查
- AA-01..AA-08 精确结论集（verify:fixtures 期望未动，结论集精确一致）；
- repro-r13 迁移集 15+33 项仍绿（请实际跑测试确认；注意沙箱内 oracle 子进程可能 EPERM，历轮需授权重跑，如遇此情况如实记录）；
- 确定性序列化（同输入双跑字节一致）。

### 4. 输出格式
- 逐条裁定表（5 条：ID、裁定、代码证据、回归测试位置）；
- 新发现清单（ID 用 A-01…，每条给严重度 P0–P3、文件:行号、触发条件、复现描述——复现写成 local behavioral test 的输入与期望）；
- 总评（P0–P3 计数、是否可进入发布冻结）。

严重度口径沿历轮：P0/P1 = 数值/结论错误或证据陈述被同 finding 自身数据证伪且影响结论可信度；P2 = 定性超出证明范围但数值与结论正确；P3 = 呈现/措辞精度。

请基于真实读码与实测作答；未实测的项如实标注「未实测」及原因，不要假装跑过。
