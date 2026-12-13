# P048 ActionAudit T013 fix-2 修复报告

Round 2 复审（24 FIXED / 6 PARTIAL / 新发现 N-01–N-15 全 CONFIRMED，NO-GO）的修复按协调员 fix-2 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报九条）实现。R2 复现基线 14 缺陷断言失败 / 2 对照通过；修复后 16 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3）。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix2-1 droppedRows 传播统一化 | `60221a7` | 裁定第 1 条全部 + N-03/N-07（R-04/R-05、N-01/N-02/N-03/N-07/N-13/N-14/N-15） |
| fix2-2 状态与身份 | `be11c51` | N-04、N-05、N-06/R-14、N-08 文档对齐 |
| fix2-3 输入与 oracle | `a4a921b` | N-11、N-09/R-18 |
| fix2-4 UI | `a216e05` | N-10/R-21、N-12 |

每组门禁证据：`evidence/test_logs/FIX2-<n>-gates.txt`；进度记录：`05_code_review/FIX2_PROGRESS.md`。

## 2. 逐条修复说明

### fix2-1（`60221a7`）

- **结构化通道**：`DroppedRow` 新增 `role` 与价格行 `date`；`AuditInput.droppedPrices` 新通道（Worker 组装解析+验证两段被删价格行）；各 check 接收统一 dropped 上下文，降级只降不升（`downgradeForDroppedRows`：CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），降级时证据引用被删行、missingEvidence 注明归属不明情形。
- **N-02/R-04 归属提取**：`rawDate` 复用正式日历校验（`isCalendarDate`，2026-02-30 不再归入不存在的日期组）；symbol 回退 defaultSymbol 仅在 symbol 列未映射时，映射列空单元格为不可归属。Session 侧既有保守归属（symbol 已知→该 symbol 全部 session 检查；symbol 不明→全部）由此真正生效。
- **N-01/R-05 区间传播**：现金类与未识别类型被删行按观察区间（cluster）聚合去重后传入每个成员检查，同区间全体成员 INDETERMINATE 并引用被删行。
- **N-14 未识别 action_type**：过滤条件由「现金集 ∪ undefined」改为「排除已知拆股类型」——未识别字符串（如 `dividnd`）与 undefined 一律进入保守通道；同 (symbol, exDate) 建合成组，exDate/symbol 不可提取时按不可归属保守传播。
- **N-13 被删拆股行**：拆股类被删行按区间归属（exDate ∈ (prevDate, exRowDate]）传入分配检查，因子未知→mDistribution 不可计算→INDETERMINATE（`DIST.DROPPED_SPLIT_ACTION` 证据）；同 symbol 拆股检查若窗口覆盖该 exDate 亦降级。
- **N-15 被删价格行**：拆股窗口覆盖判定用实际窗口（隔离界 prev/nextExDate + 满窗位移：满 5 行的半窗排除更早/更晚日期，短窗包含）；分配区间覆盖判定用 [prevRow.date, exRow.date]（含重复日期行）；日期不可提取→该 symbol 全部相关检查降级，symbol 不可提取→全部降级。记录型与无记录拆股假设同路降级。
- **N-03 合成组证据**：全部现金行被删的合成组以被删行行号为证据 rowRefs（`DIST.ACTION_RECORD` 改述被删记录），`evidence.ts` 兜底引用同步回退到 droppedActionRefs，报告结构校验通过。
- **N-07 累计链**：缺失金额（被删或保留行 amount undefined）使理论乘数 undefined、理论累计链断裂并保持，不再按 0 连乘；观察链独立（AdjClose 缺失只断观察链）。理论链同断条件：货币冲突、INCLUDES 派生普通金额为负（同属「理论环节不可计算」）。

### fix2-2（`be11c51`）

- **N-04**：priceBasis UNKNOWN 时分配全部确认分支（DOUBLE_COUNT / CAPITAL_GAIN_NOT_ADJUSTED / 普通不匹配）降 SUSPECTED，保留机制 code 并附条件性说明，与 session R-08 对齐。
- **N-05/R-11 文件身份**：`RowRef.file` 恒为 `${role}:${fileName}`（角色唯一故身份唯一，字面含角色前缀的文件名亦唯一）；manifest fileName 保留原始名、(role, fileName) 为映射键；`anchorIssue` 按身份重建引用；UI 证据显示身份名、manifest 表原始名+role 列（既有）。消歧身份与第三个字面名重合的二次碰撞在构造上不可能。
- **N-06/R-14 码集**：整数解析失败（非数字、超 64 字符）改 `INVALID_NUMBER`；`INVALID_VOLUME`/`INVALID_SPLIT_RATIO` 仅保留给解析成功后的域违反（负量、非正/方向矛盾比例，由 validate 层发出）。`evidence.ts` 三集合（CONFIRMED 7 / INDETERMINATE 21 / WARNING 2）与 DATA_DICTIONARY 码表逐一对应；新增 `tests/unit/validation-codes.test.ts` 以源码枚举断言每个发出码恰归一类且无陈旧条目（fail-closed）。
- **N-08**：接受 R-07 实现的额外分离条件（替代候选须与记录比例分离超容差），`matchedAlternativeCandidate` 注释与 DATA_DICTIONARY R-07 表述改为三条件明示，行为不变。

### fix2-3（`a4a921b`）

- **N-11**：`scanRecords`+`parseCsvRecords` 两状态机合并为单一 tokenizer（`tokenizeCsv`）：同一状态机切分记录、提取单元格、给出物理起始行。畸形尾随引号→行级 `INVALID_CSV`（字段按未引用文本续读恢复后续字段），未终止引号→行级 `PARSE_UNTERMINATED_QUOTE`（带行号）；两者只丢本记录并进 droppedRows 传播，不再整文件 `PARSE_STRUCTURE_MISMATCH`（该码已移除，码集/字典同步）。tokenizer 错误字段的归属按字段可靠性处理：畸形字段本身不可提取，未终止引号其后字段全不可提取，保守降级。C-02 字段起始引号语义保持，既有用例全绿；无引号/无 CR 快速路径保留（perf 不回退）。
- **N-09/R-18 oracle 对齐**：`oracle/reference_math.py` 对齐锚点合并（C-01 集群+组合守卫+窗口隔离）、INCLUDES 派生普通金额（读 fixture.json 的 dividendsFieldSemantics）、缺失金额断理论链/缺 AdjClose 只断观察链/缺端点仍成簇并断链、同日多拆股唯一 exDate 窗口界（修 IndexError）、空窗口/零量 undefined、纳秒时间戳排序、拆股有效性（方向）与 TS 一致。`jump` 改为 TS 假设定义（首个通过守卫的无记录合并假设）；AA-04..07 旧 oracle 的退化 jump（比值 1、无锚点）变为 null，expected.json 已重生成，其余字段逐项核对一致。parity 新增四项独立断言（锚点合并 100→50→25、INCLUDES 派生、断链双场景、同日多拆股累计，均为 oracle 现算 vs TS）。

### fix2-4（`a216e05`）

- **N-10/R-21**：per-role loadSeq 代次上提 App 共享（beginLoad/isLoadCurrent/endLoad/invalidateLoad）；demo 载入按 role 取代次、逐 role 应用、按代次清加载标记；手动选择与 Remove 走同一代次——最后一次选择胜出，运行前全部当前读取结束。E2E flow 11 以延迟 demo 读取验证双向胜出。
- **N-12**：Findings 计数文案改为 “Showing {rendered} of {visible} matching findings ({total} total)”，与实际渲染行数一致；E2E flow 12 以 251 findings 验证 250/251→展开 251/251 与渲染行数。

## 3. 回归测试位置与迁移映射

R2 复现 16 项（14 缺陷 + 2 对照）全部转绿并迁入：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| repro-r2-astra N-01/N-02A/N-02B/N-03/N-07；repro-r2-candidates N-13/N-14/N-15 | `tests/unit/repro-r2-dropped.test.ts` | 8 项迁移 + 7 项裁定分支新增（被删价格行分配降级双向、区间隔离、被删拆股行拆股降级、不可归属双案、链独立性） |
| repro-r2-candidates N-04/N-05；repro-r2-astra N-06×2/N-08 | `tests/unit/repro-r2-status.test.ts` | 5 项迁移（N-05/N-08 按裁定改写，见 §4）+ 4 项新增（N-04 普通不匹配、N-05 Astra 三碰撞、N-06 解析后矛盾仍确认、N-08 分离阳性） |
| repro-r2-astra N-11；repro-r2-candidates 解析器对照组 | `tests/unit/repro-r2-csv.test.ts` | 3 项迁移 + 4 项新增（dropped 身份、畸形行传播、未终止引号双案） |
| 新增 | `tests/unit/validation-codes.test.ts` | N-06 码集 fail-closed 枚举 3 测试 |
| 新增 | `tests/unit/oracle-parity.test.ts` | N-09 四项独立 parity 断言 |
| 新增 | `tests/e2e/audit-flow.spec.ts` flow 11/12 | N-10 竞态、N-12 计数 |

`evidence/review/repro-r2-*.test.ts` 与 repro 配置已删除（git 历史保留，运行日志 `repro_r2_run.txt` 保留）。

## 4. 既有断言改写与理由

| 测试 | 改写 | 理由 |
| --- | --- | --- |
| N-05 repro（candidates） | 「manifest fileName 唯一」→「身份 `${role}:${fileName}` 唯一且每个 RowRef 恰解析到一个 manifest 条目」 | 裁定将 manifest 改为保留原始名、身份为映射键；原断言代理的 §7.4 属性（引用恰解析到一个哈希）由新断言直接验证，未弱化 |
| N-08 repro（astra） | recorded 21:10/observed 1.9 期望 CONFIRMED→SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | 裁定接受分离条件并修订 R-07 标准；原 repro 按旧裁定字面编写，R2 报告明示须先裁定 |
| N-07 repro setup | dropped 字面量补 `role: 'actions'` | fix-2 DroppedRow 结构化契约要求 role；断言不变 |
| `repro-r11-r12-r14` R-11 | manifest 名唯一→身份唯一 + 双身份 ref 存在断言 | 同 N-05 裁定 |
| `repro-r11-r12-r14` R-12、`repro-r01-r13-r15`、`audit.test`、`export.test` | rowRefs 期望 `prices.csv`→`prices:prices.csv` 等（共 5 处） | N-05：RowRef.file 恒为身份名 |
| `csv-parse.test` ×2 | 解析期 INVALID_VOLUME→INVALID_NUMBER（小数/负 volume） | N-06：解析失败类码 |
| AA-04..07 `expected.json` | jump 对象→null（重生成） | N-09：oracle jump 对齐 TS 假设定义（无锚点即无假设）；其余字段逐项一致 |

## 5. 与裁定的偏离

1. **未识别 action_type 的拆股侧覆盖**：裁定写「同 (symbol, exDate) 拆股检查降级」；实现用窗口覆盖判定（exDate 落入窗口即降级），是同 exDate 规则的超集——只多降级、从不升级，方向保守。
2. **理论链断裂条件扩展**：裁定 N-07 明文为缺失金额；实现同时把货币冲突与 INCLUDES 派生普通金额为负视为理论环节不可计算（同 R-16「不可计算环节断链」原则），oracle 同步。
3. **tokenizer 错误字段归属**：裁定要求错误记录进 droppedRows 传播；实现对错误字段本身（及未终止引号其后字段）按不可提取处理，避免用恢复猜测值（如 `"X"y`→`Xy`）错误归属——属「归属不可提取保守降级」的实现细化。
4. **分配区间覆盖含端点**：被删价格行日期落在 [prevRow.date, exRow.date] 即降级（含与端点同日的重复行），裁定原文为「区间覆盖其日期」，端点同日行可能与端点行竞争，故含端点。
5. **PARSE_STRUCTURE_MISMATCH 码移除**：tokenizer 统一后该码不可达，按码集无陈旧条目纪律移除并同步字典；N-11 裁定「不再整文件 PARSE_STRUCTURE_MISMATCH」即此意。

## 6. 最终门禁

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 30 files / 262 tests 全过（基线 224 + 新增 38） |
| `npm run build` | 0 | — |
| `npm run test:e2e` | 0 | 18 passed（基线 16 + flow 11/12） |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |

Repro 基线 14 failed / 2 passed（16 tests）→ 迁移后 16/16 全绿（含 2 项按裁定改写的断言，见 §4）。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
