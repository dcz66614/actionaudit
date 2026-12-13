# P048 ActionAudit — T013 独立复审报告（Round 2）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `de5d22d`（分支 `p048-r2`；T013 修复 6 commit 已合并：`d32645b`、`58a0f48`、`57df057`、`d210da8`、`efa0dd9`、`aecbd99`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 2（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 1 报告 `05_code_review/REVIEW_REPORT.md`、修复报告 `05_code_review/FIX_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末节 |
| 复审提示词 | `evidence/review/astra_prompt_round2.md`（注：round 1 补充审查已占用 `astra_prompt_r2.md`/`astra_prompt_r2b.md` 两个文件名且被 round 1 报告引用，本轮改用 `round2` 后缀以免覆盖既有证据链） |
| 复审原始输出 | `evidence/review/astra_output_round2.txt`（298,154 字节，exit 0）、`astra_final_round2.md`（提取的最终答复） |
| 复现证据 | `evidence/review/repro-r2-astra.test.ts`（Astra 新发现 9 项）、`repro-r2-candidates.test.ts`（协调员候选 5 项 + 解析器边界 2 项）、`vitest.repro-r2.config.ts`、`repro_r2_run.txt`（14 缺陷断言失败、2 对照通过）、`oracle_same_exdate_crash.txt`（oracle 同日双拆股崩溃实测） |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 26 files / 224 tests 全过（含迁移 repro 38/38）；`npm run build` exit 0；`npm run test:e2e` 16 passed；`npm run verify:fixtures` exit 0（日志 `evidence/review/gates_round2.txt`、`e2e_round2.txt`） |

**核实方法**：协调员逐条阅读了 Astra 30 条裁定与 12 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：N-01、N-02（双变体）、N-03、N-04、N-05、N-06（双变体）、N-07、N-08、N-11 均经复现确认；N-09 经逐行读码 + oracle 实测崩溃确认；N-10 代码路径确认、真实浏览器时序未验证（标注 UNVERIFIED 时序部分）；N-12 经读码确认。协调员另行发现 3 条 Astra 未报告的问题（N-13、N-14、N-15），均已复现。无 REJECTED（Astra 新发现无误报；N-08 为与裁定字面偏离的保守实现，见 §4.8 裁定说明）。

**Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、新代码面六项、回归抽查与 R-14 全量代码表。提示词未要求注入绕过矩阵（按 round 1 经验改为核查防护实现与测试覆盖），无拒绝发生。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| Round 1 未完全修复（PARTIALLY_FIXED，按原严重度） | 2（R-04、R-05） | 4（R-11、R-14、R-18、R-21） | 0 | 0 |
| 本轮新发现（Astra N-01–N-12 + 协调员 N-13–N-15） | 7（N-01、N-02、N-04、N-05、N-06、N-13、N-14） | 5（N-03、N-07、N-09、N-10、N-15） | 2（N-08、N-11） | 1（N-12） |
| **合计（逐 ID 门禁计数）** | **9** | **9** | **2** | **1** |

旧项与新项共享根因（R-04/R-05↔N-01/N-02/N-13/N-14/N-15 的 droppedRows 传播、R-11↔N-05、R-14↔N-06、R-18↔N-09、R-21↔N-10），合计数不是独立根因数。Round 1 裁定汇总：FIXED 24、PARTIALLY_FIXED 6、NOT_FIXED 0——单项修复均已落地，残余问题集中在多项修复同时作用的组合场景（区间×被删行、消歧×字面文件名、解析码×分级码集）。

**阻断发布的直接理由**（均为已复现的错误结论或结构破坏，非推测）：

1. 同一观察区间内一个成员金额缺失时，另一成员仍可获得 `CONSISTENT`（N-01）。
2. 日历无效日期（2026-02-30）或映射列空 symbol 的被删行被错误归属，有效 session 日仍可 `CONSISTENT`（N-02）；无法识别类型的被删行动行被排除在保守降级之外（N-14）。
3. 区间内拆股记录被删（不可用）时，分配检查未剥离因子而误判 `CONFIRMED_INCONSISTENCY`（N-13）。
4. `priceBasis=UNKNOWN` 时分配偏差仍可 `CONFIRMED`（N-04），与 §6.5 确认标准及 session 的 R-08 处理不一致。
5. 文件身份消歧后仍可与第三个字面文件名重合，RowRef 无法唯一映射 SHA-256（N-05）。
6. 非数值整数输入（volume `N/A`、split_num `unknown`）被分类为确定性公式违反而 `CONFIRMED`（N-06）。
7. 全部现金行被删时报告结构校验失败（证据 `rowRefs` 为空，N-03）。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §6。

## 3. Round 1 逐条裁定核实

协调员核实结论与 Astra 一致（24 FIXED / 6 PARTIALLY_FIXED / 0 NOT_FIXED）。下表为 Astra 裁定 + 协调员核实方式；证据行号与回归测试用例名见 `astra_final_round2.md` §1.2–§1.4，此处不重复抄录。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| R-01 | FIXED | 读码：`sortedPriceWindows` WindowBounds 双向截断、锚点窗隔离；迁移 repro 绿 |
| R-02 | FIXED | 读码：`(prevDate, exRowDate]` 筛选 + `mObserved × Πr`；迁移 repro 绿。被删拆股组合见 N-13 |
| R-03 | FIXED | 读码：区间聚类 + 理论连乘 + 累计逐区间；迁移 repro 绿。被删行传播见 N-01 |
| R-04 | **PARTIALLY_FIXED** | 正常缺失标签路径贯通；归属失败两路径未保守降级（N-02 双变体已复现） |
| R-05 | **PARTIALLY_FIXED** | 同日缺失与合成组已实现；区间内跨日传播（N-01）、未知类型排除（N-14）、合成组空引用（N-03）未覆盖 |
| R-06 | FIXED | 读码：逐事件派生普通金额、负值 INDETERMINATE、解释由派生值构造；双向 repro 绿 |
| R-07 | FIXED | 读码：候选匹配 + 反驳记录比例才 CONFIRMED；另有分离条件偏离裁定字面（N-08，P2） |
| R-08 | FIXED | 读码：双口径约束 CONSISTENT 与 CONFIRMED 降级；repro 绿 |
| R-09 | FIXED | 裁定明文的 CONSISTENT 约束已落地；反向 CONFIRMED 未约束（N-04，P0 新发现） |
| R-10 | FIXED | 读码：毫秒 + 小数余部六位字符串比较；偏移/纳秒边界核对无发现（§3.6） |
| R-11 | **PARTIALLY_FIXED** | 一般重名已消歧；消歧身份与字面文件名可再重合（N-05 已复现） |
| R-12 | FIXED | 读码：`SESSION.DAILY_BAR`/`SESSION.UNKNOWN_LABELS` 入证据；repro 绿 |
| R-13 | FIXED | 读码：`SPLIT.PRICE_OBSERVED`/`VOLUME_OBSERVED` 保留观察值与行引用；repro 绿 |
| R-14 | **PARTIALLY_FIXED** | 代码集枚举完整（30 码：7 确定性 + 21 输入不足 + 2 警告，协调员 grep 复核一致）；解析层整数格式错误与确定性违反共用 code（N-06） |
| R-15 | FIXED | 读码：eventDate 保留声明 exDate、首次观察日入证据、Timeline 锚定交易点；repro 绿 |
| R-16 | FIXED | 已形成 undefined 的链不重启；缺失金额未形成断链条件（N-07） |
| R-17 | FIXED | 读码：双轨四组合文本 + 中性兜底；repro 绿 |
| R-18 | **PARTIALLY_FIXED** | per-symbol 累计与中位数统计量已对齐；锚点合并、INCLUDES 派生、缺失区间/AdjClose 链、同日多拆股窗口仍不对齐（N-09，含 oracle 实测崩溃） |
| R-19 | FIXED | 读码：精确多重集 + 错误 CONFIRMED 计数 0 + Worker 路径 1000 扰动；AA-01..08 与 expectedStatus 逐项一致 |
| R-20 | FIXED | 读码：点击即分配代次、读取后校验、取消失效；e2e flow 9 绿 |
| R-21 | **PARTIALLY_FIXED** | 手动导入代次已共享；Demo 路径未参与代次（N-10，代码路径确认） |
| R-22 | FIXED | 读码：`''` 哨兵贯通 UI 与解析器；repro 绿 |
| R-23 | FIXED | 读码：预览复用 `parseHeaderRecord`；repro 绿 |
| R-24 | FIXED | 读码：先字段校验后注册唯一键；repro 绿 |
| R-25 | FIXED | 裁定指定的 manifest 精确行数 + SPLIT 存在断言已落地，e2e 绿。残余证明范围：manifest 行数证明输入规模、非全部行进入聚合（合成数据无被删行，实际风险低；建议下一轮补有效行数断言，记为观察项不计发现） |
| R-26 | FIXED | 针集 11 项 + Cookie/Cache 运行时检查 + file:// 离线断言已落地，e2e 绿 |
| S-01 | FIXED | 读码：前缀剥离（Unicode 空白/零宽/控制）+ 首字符防护接入 csvField 与证据子字段；矩阵 repro 绿 |
| C-01 | FIXED | 读码：间距 ≤5 合并、组合跳变守卫、单日比值证据；repro 绿 |
| C-02 | FIXED | 读码：扫描器仅字段起始识别引号；repro 绿。畸形尾随引号的扫描/解析状态机分歧见 N-11 |
| C-03 | FIXED | 读码：长度 ≤64、\|exponent\|≤30、科学计数序列化；repro 绿 |

协调员裁定专项核对（Astra §1.5，协调员复核一致）：R-06/R-01/C-01/R-02 符合；R-07 主要路径符合（多一道分离条件，N-08）；R-03/R-16 完整输入符合、缺失输入传播不完整（N-01/N-07）；R-04/R-05 部分符合（N-02/N-13/N-14/N-15）；R-08/R-09 明文降级符合（N-04 为裁定外方向）；R-14 枚举完整、产生条件混合（N-06）。

## 4. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现（或静态逐行确认）；**UNVERIFIED** = 尚缺运行环境证据的部分。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r2_run.txt`。

### 4.1 N-01 同一观察区间的被删现金行未传播至全部成员（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:354-374,706-748,765-790`
- **问题**：`clusterEvents` 使用整个区间的有效事件联合判定，但 `buildCheck` 只接收 `droppedFor(group)`（本组 exDate 的被删行）。同一区间两个成员共享同一观察乘数，却得到不同的输入完整性判断。
- **触发**：周五 Adj 98、周一 Adj 100（m=0.98）；周六现金分配 2、周日现金分配金额缺失（被删）。周六检查 `CONSISTENT`，周日合成组 `INDETERMINATE`。
- **期望**（§6.3、§6.5、计划 §0）：同一区间全部成员共享缺失事实，均降 `INDETERMINATE` 并引用被删行。
- **复现**：`repro-r2-astra.test.ts` N-01（周六成员 CONSISTENT，断言失败）。
- **修复方向**：区间生成后聚合去重 droppedRows，传入每个成员检查与累计逻辑。

### 4.2 N-02 日期或 symbol 无法可靠提取时保守降级不完整（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/io/csv.ts:41,436-455,514-518,551-562`；`src/core/session-audit.ts:445-460`；`src/core/distribution-audit.ts:706-727`
- **问题**：① `rawDate` 只验日期形状（`^\d{4}-\d{2}-\d{2}$`），正式解析还验日历；`2026-02-30` 的被删行被归入一个永不存在的日期组，有效日期组收不到无法归属标记。② droppedRows 提取 symbol 时无条件回退 `defaultSymbol`，但 symbol 列已映射时空单元格正式解析报 `MISSING_SYMBOL`——被删行被归给默认 symbol，其他 symbol 组仍可 `CONSISTENT`。
- **触发 A**：有效 regular bars 完全匹配日线 + 一条 `session_date=2026-02-30` 记录 → 有效日 `SESSION CONSISTENT`。
- **触发 B**：`defaultSymbol=AAA`、symbol 列已映射；BBB 完整 session + 一条 symbol 为空的记录 → BBB 组 `CONSISTENT`。
- **期望**（§6.4、§6.5、计划 §0）：不能可靠识别日期/symbol 时按无法归属行保守处理；仅当确实使用默认 symbol 映射（无 symbol 列）时才归入 defaultSymbol。
- **复现**：`repro-r2-astra.test.ts` N-02A、N-02B（均 CONSISTENT，断言失败）。
- **修复方向**：`rawDate` 复用正式日历校验；symbol 回退仅在 symbol 列未映射/未声明时启用，否则 symbol 记为 undefined 走无法归属通道。

### 4.3 N-03 全部现金行被删的合成组生成空证据引用（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:329,433-445,527-535,649,716-718`；`src/core/evidence.ts:60-74,262-280`；`src/core/types.ts:340-343`
- **问题**：合成组 `actions: []` → `actionRefs=[]`；`DIST.ACTION_RECORD` 以空数组为 rowRefs，`ensureEvidence` 的 fallback 同样为空。报告结构校验（FR-10 证据数组非空）失败。
- **触发**：两日有效价格 + 一条缺失 cash_amount 的现金分配。`validateAuditReportShape(report)` 返回 1 项错误（实测）。
- **期望**（§7.4）：证据引用满足冻结结构；合成组以 droppedActionRefs 为来源并明示记录被删。
- **复现**：`repro-r2-astra.test.ts` N-03（shape 校验非空，断言失败）。
- **修复方向**：合成组的 actionRefs 回退到 droppedActionRefs；`DIST.ACTION_RECORD` 在无有效记录时改述被删记录。

### 4.4 N-04 未声明 priceBasis 的分配偏差仍可被确认（Astra；协调员独立同现）

- **严重度**：P0｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:279-312,627-629`
- **问题**：R-09 修复只在 TOTAL 匹配分支检查 priceBasis。DOUBLE_COUNT 匹配、ORDINARY_ONLY 匹配与普通不匹配分支在 `priceBasis=UNKNOWN` 时仍直接 `CONFIRMED_INCONSISTENCY`。D 与 P_prev 是否同口径未确认时，偏差不构成确定性公式违反（§6.5 确认须已声明口径）；session 检查（R-08）已对同类情形降级，两处标准不一致。
- **触发**：P_prev=100、现金 2、m=0.95（理论 0.98）、TOTAL_RETURN_ADJUSTED + ORDINARY_ONLY + priceBasis UNKNOWN → `CONFIRMED_INCONSISTENCY`。协调员变体：现金 2 + 资本利得 3、m=0.92（DOUBLE_COUNT 匹配）→ `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_DOUBLE_COUNT`。
- **与 R-09 的关系**：原裁定明文要求的 CONSISTENT 约束已落地（R-09 FIXED）；本条为反向错误确认，单独计新发现。
- **复现**：`repro-r2-candidates.test.ts` N-04（CONFIRMED，断言失败）。
- **修复方向**：priceBasis UNKNOWN 时确认分支降为 SUSPECTED/INDETERMINATE 并保留条件性偏差证据（与 session R-08 降级方式对齐，须协调员裁定降级目标态）。

### 4.5 N-05 消歧后的文件身份仍可能与第三个原始文件名重合（Astra；协调员独立同现）

- **严重度**：P0｜**状态**：CONFIRMED（复现）
- **位置**：`src/worker/audit.worker.ts:116-127,135-147,163-169`；`src/core/evidence.ts:353-361`
- **问题**：消歧只统计原始文件名冲突。prices=`data.csv`、actions=`data.csv`、intraday=`prices:data.csv` 时，prices 身份生成为 `prices:data.csv`，与 intraday 的原始名重合——manifest 出现两个相同 fileName、不同 SHA-256，RowRef 再次歧义。协调员变体（prices=`actions:x.csv`、actions=`x.csv`、intraday=`x.csv`）同理复现（3 条 manifest 仅 2 个唯一名）。
- **期望**（§7.4）：每个引用恰好解析到一个 manifest 条目。
- **复现**：`repro-r2-candidates.test.ts` N-05（唯一名 2≠3，断言失败）。
- **修复方向**：身份生成后验证最终唯一性（冲突时追加稳定后缀或改用与展示名独立的来源身份）；或对全部文件无条件使用 `role:fileName` 并对字面含角色前缀者再消歧。

### 4.6 N-06 非数值整数输入被分类为确定性公式违反（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/io/csv.ts:539-548`；`src/core/validate.ts:63-65,120-124`；`src/core/evidence.ts:408-446`
- **问题**：CSV 层整数解析失败（非数字、超 64 字符）编码为 `INVALID_VOLUME`/`INVALID_SPLIT_RATIO`，两码均在 R-14 的确定性确认集合内。格式错误没有形成可验证正负/方向/比例的数值，属输入不足而非公式违反；验证层对已解析数值的同名 code（负量、非正比例、方向错误）才是确定性矛盾。两层共用 code 使分级失效。
- **触发**：volume=`N/A` → `VALIDATION CONFIRMED_INCONSISTENCY`；split_num=`unknown` → 同。65 位整数 split_den 同理（C-03 长度拒绝被误分类为确认）。
- **期望**（§6.1、§6.5、§11）：解析失败 → INDETERMINATE；已解析数值的域违反 → CONFIRMED。
- **复现**：`repro-r2-astra.test.ts` N-06 ×2（均 CONFIRMED，断言失败）。
- **修复方向**：整数解析失败改用独立解析 code（如 `INVALID_NUMBER`），保留验证层确定性 code；同步 R-14 代码表与 DATA_DICTIONARY。

### 4.7 N-07 缺失金额被隐式当作零，理论累计链仍可能继续（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现，累计值 0.9506 与 Astra 推导一致）
- **位置**：`src/core/distribution-audit.ts:127-132,170-181,373-374,421-425,765-790`
- **问题**：`amountOf` 对缺失金额取 0、空合成组求和为 0；`computable=false` 约束了结论，但理论解释与累计链不使用同一完整性条件。缺失金额区间被算作乘数 1，理论链继续连乘。
- **触发**：三区间 P_prev 均为 100，金额 2、缺失、3 → 理论 TOTAL 累计 0.98、0.98、0.9506（第二区间未知分配被当作 1）。
- **期望**（§6.3、§6.5、R-16 裁定）：不可计算的理论乘数为 undefined，后续理论累计保持 undefined；观察链可独立保留。
- **复现**：`repro-r2-astra.test.ts` N-07（累计 0.9506，断言失败）。
- **修复方向**：累计链的理论链接入 `computable` 同源条件（缺失金额/被删行/货币冲突时理论乘数 undefined 并断链）。

### 4.8 N-08 拆股替代候选判定比裁定多一道容差条件（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（行为复现；保守方向，无错误确认）
- **位置**：`src/core/split-audit.ts:156-177`；`src/core/types.ts:104,119-132`
- **问题**：`matchedAlternativeCandidate` 要求三条件：观察值反驳期望、观察值支持替代候选、**替代候选本身也不支持期望**。裁定原文只写前两项（「观察比值在容差内匹配另一冻结候选且超出容差地反驳记录比例」）。记录 21:10、观察 1.9、候选 2:1（容差 8%）：观察相对 2.1 偏差 9.52%（反驳）、相对 2.0 偏差 5%（匹配），按裁定字面应 CONFIRMED；实现因 2.0 相对 2.1 偏差 4.76%（候选与期望不可分离）排除候选 → SUSPECTED。
- **协调员裁定说明**：实现的分离条件在数学上更可辩护（候选与记录比例在容差内不可分离时，观察值无法确定性地区分「记录比例 + 市场漂移」与「候选比例」，§6.5 的确定性要求支持保守处理），且只产生少确认、从不产生误确认。本条计 P2 的理由是与协调员裁定字面不一致，须由协调员在修复轮明确：或修订裁定接受分离条件（推荐），或删除第三条件。不得静默保留分歧。
- **复现**：`repro-r2-astra.test.ts` N-08（SUSPECTED，断言失败）。
- **修复方向**：协调员先裁定，再改代码或改裁定文本并同步单测。

### 4.9 N-09 Oracle 尚未完整复现 TS 的区间、锚点和断链定义（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（逐行读码 + 实测崩溃）
- **位置**：`oracle/reference_math.py:49-68,75-89,104-134,151-183,186-198,218-248,267-288,341-344,403`
- **不对齐项**（协调员逐项核实）：
  1. 同 symbol 同 exDate 多拆股：oracle 逐记录追加 exDate（不去重），第二条的 prev_ex_date 等于自身 exDate → 前窗为空 → `median([])` 抛 `IndexError`（实测，`oracle_same_exdate_crash.txt`，exit 1）；TS 对日期去重、窗口正常。
  2. 空窗口/零量：oracle 直接取中位数与除法（崩溃或除零），TS 用 undefined 降级。
  3. 跳变锚点：oracle 仅保留全局最大单日跳变、无锚点合并、无窗口隔离（`price_windows` 无 bounds）；TS 为逐锚点 + 间距合并（C-01）。
  4. 存在任一拆股记录时 oracle 的 jump 恒为 None（`oracle/reference_math.py:403`）；TS 同时报告记录型与无记录跳变。
  5. INCLUDES 派生：oracle `kind_amount` 固定以 cash_dividend 总额为普通金额，无字段语义输入，无法独立验证 R-06 的派生普通金额（fixtures 为 UNKNOWN 语义故 parity 不受影响）。
  6. 缺 prevRow/exRow：oracle 直接跳过区间（链不中断、检查缺席）；TS 生成检查并按 R-16 断链。
  7. 缺 AdjClose：oracle 将观察链与理论链全部置空；TS 理论链可由 prevClose 与金额独立计算。
  8. 时间戳精度：TS 纳秒尺度（小数余部六位），oracle Python datetime 微秒尺度；第 7–9 位小数差异时排序可不一致。
- **期望**（§6.1–§6.4、§11）：oracle 按相同数学定义独立重算可对照字段；至少补齐上述组合边界的对照用例（100→50→25 合并跳变、首区间缺前收盘、AdjClose 缺失而理论完整、INCLUDES 派生、纳秒级 bar、同日多拆股）。
- **影响**：R-18 的独立重算证明力在组合边界上仍有缺口——本轮 N-01/N-07 类组合缺陷正是 oracle 未能对照排除的区域。

### 4.10 N-10 Demo 与手动导入没有共享最新选择代次（Astra）

- **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
- **位置**：`src/ui/App.tsx:109-127`；`src/ui/ImportWizard.tsx:102-115,139-142`
- **问题**：手动导入以 `loadSeqRef` 按角色管理代次，`loadDemo` 在 App 层直接合并 prices/actions 槽位，不参与该序号；两者共用布尔式 `loadingRoles`。Demo 读取完成可覆盖其后选择的手动文件（或反向使较早的手动选择胜过较晚的 Demo 点击），且 Demo 的 finally 可在手动读取未完成时清除加载标记，使 Continue/Run 提前可用。Demo 载荷为内存小字符串、读取快，竞态窗口窄，故时序部分未在真实浏览器验证。
- **期望**（§7.4、§11）：所有改变同一角色文件的入口共享代次管理，最后一次选择胜出；运行前全部当前读取结束。
- **修复方向**：loadDemo 纳入同一 per-role 代次（或将代次状态上提 App 并由两入口共用），加载标记按代次清除；补 e2e 竞态用例（可控完成顺序的合成 File）。

### 4.11 N-11 畸形尾随引号使扫描/解析状态机分歧，整文件被拒（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/io/csv.ts:81-110,190-218,377-386,411-420`
- **问题**：扫描器将字段内第一个非转义闭引号视为引用结束；记录解析器在闭引号后跟非分隔符字符时继续寻找下一个闭引号（吞并后续行）。两状态机记录数不一致 → `PARSE_STRUCTURE_MISMATCH` 整文件拒绝，后续有效行丢失，错误归属退化为文件级。
- **触发**：actions CSV 第 2 行 `"AAA"x,2026-03-01,cash_dividend,2`、第 3 行有效记录 → 整文件 0 行可用（实测断言失败）。fail-closed（不产生错误结论），但可定位的畸形行未保留真实物理行与具体错误，有效行被连带拒绝。属 C-02 修复（扫描/解析语义一致）的残余分歧面。
- **期望**（§7.4、计划 §0）：可定位的畸形记录保留真实起始物理行与 INVALID_CSV 错误，其余有效行保留；无法可靠恢复时拒绝整体并报告明确位置。
- **复现**：`repro-r2-astra.test.ts` N-11（rows 为空，断言失败）。
- **修复方向**：统一两状态机对畸形尾随引号的恢复语义（解析器在闭引号后遇非分隔符时按扫描器语义结束引用、字段余部按未引用文本续读并记录行级错误），或记录数不一致时降级为逐行保守模式而非整文件拒绝。

### 4.12 N-12 Findings 显示数量与已渲染数量不一致（Astra）

- **严重度**：P3｜**状态**：CONFIRMED（读码）
- **位置**：`src/ui/Findings.tsx:48-60,97-102,122-132`
- **问题**：计数文案用 `visible.length`（筛选匹配数），DOM 实际渲染 `visible.slice(0,250)`。251 条匹配未展开时界面显示「251 of 251 shown」，实际只有 250 个 finding 按钮。
- **期望**（§7.4 可检查性）：区分匹配数与显示数（如「Showing 250 of 251 matching findings」）。不影响审计结论。
- **修复方向**：文案改用 rendered.length 并注明匹配总数。

### 4.13 N-13 区间内被删拆股记录未使分配检查降级（协调员新增）

- **严重度**：P0｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:396-418,706-707`；`src/worker/audit.worker.ts:179-184`
- **问题**：R-02 因子剥离只处理通过验证的拆股（`isValidSplit` over surviving actions）。拆股记录被删时（缺 split_den、格式错误、RAGGED_ROW 等），其因子不被剥离，分配检查也不知道区间内存在一个不可用的拆股记录：`cashDropped` 过滤将 split 类型被删行排除在分配降级之外。价格实际含拆股因子时，分配被误判确认不一致。
- **触发**：03-10 Close 100 Adj 49、03-11 Close 49 Adj 49（2:1 拆股 + 现金 2，组合因子 0.49 正确）；拆股行缺 split_den 被删 → `DISTRIBUTION CONFIRMED_INCONSISTENCY`（实测），同一报告拆股侧为无记录假设 SUSPECTED，自相矛盾（与 round 1 R-02 同型，成因换为被删记录）。
- **期望**（§6.3、§6.5、计划 §0）：区间内存在被删拆股行时拆股因子未知，分配检查降 `INDETERMINATE` 并引用被删行。
- **复现**：`repro-r2-candidates.test.ts` N-13（CONFIRMED，断言失败）。
- **修复方向**：droppedActions 中 split 类型（及类型不可靠者，见 N-14）按 symbol + 区间归属传入分配检查；区间含被删拆股行时 `computable=false` 并以 `DIST.DROPPED_ACTION` 同类证据引用。

### 4.14 N-14 无法识别 action_type 的被删行被排除在保守降级之外（协调员新增）

- **严重度**：P0｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:706-707`；`src/io/csv.ts:436-455`（noteDropped 提取）
- **问题**：`cashDropped` 仅保留 `actionType===undefined` 或属于现金类型集的被删行。被删行的 action_type 单元格若为无法识别的字符串（如拼写错误 `dividnd`），提取值非空且不在现金集内 → 被过滤排除。该行完全可能是一笔金额未知的现金分配（其被删原因正是 `UNKNOWN_ACTION_TYPE`），同日总额未知却仍可判一致。
- **触发**：03-11 cash_dividend 2（m=0.98）+ 同日 `dividnd` 5 被删 → `DISTRIBUTION CONSISTENT`（实测）。
- **期望**（§6.3、§6.5、R-05 原则）：类型不可靠的被删行按可能为现金处理并保守降级；仅已知 split 类型可排除（且须满足 N-13 的区间归属）。
- **复现**：`repro-r2-candidates.test.ts` N-14（CONSISTENT，断言失败）。
- **修复方向**：过滤条件改为「排除已知 split 类型」，其余（现金类型、undefined、未识别字符串）一律进入保守通道。

### 4.15 N-15 被删价格行未传播至拆股/分配检查（协调员新增）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/worker/audit.worker.ts:175-184`（droppedPrices 未传递）；`src/core/split-audit.ts:67-80`（窗口）；`src/core/distribution-audit.ts:729-744`（区间映射）
- **问题**：R-04/R-05 通道只传递被删 intraday 与 action 行。价格行被删（INVALID_NUMBER、INVALID_OHLC、RAGGED_ROW 等）时，拆股窗口中位数与分配区间映射在缺行数据上照常判定：窗口实际输入不完整却可判 `CONSISTENT`（小窗口时中位数可被缺行改变）；分配的 prevRow/exRow 被迫改用更远行，F 值跨越更长区间。被删行虽有 VALIDATION finding，但 §6.5 的 CONSISTENT 须「充分输入」——受影响的窗口/区间结论未降级，missingEvidence 仍声称窗口完整。
- **触发**：2:1 拆股，后窗 50、（close=`abc` 被删）、50 → `SPLIT CONSISTENT`（实测）。
- **期望**（§6.5、计划 §0「被删记录不得静默消失」）：被删价格行按 symbol+date 传递；拆股窗口或分配区间覆盖被删日期时结论降 `INDETERMINATE`（或至少 missingEvidence 明示缺行并引用），session 侧已有 daily 缺失降级不受影响。
- **复现**：`repro-r2-candidates.test.ts` N-15（CONSISTENT，断言失败）。
- **修复方向**：Worker 增加 droppedPrices 通道（解析 + 验证两段，与 intraday/actions 同构）；split 窗口与 distribution 区间按日期范围查被删行并降级。须协调员裁定降级粒度（窗口内任意被删行 vs 仅中位数敏感位置）——建议先按任意被删行保守降级。

## 5. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round2.md` §3）：

- **CSV 解析器主体语义**：引号内逗号、双引号转义、空引用字段、CRLF/混合行尾、文件起始 BOM、引号内换行（物理行正确）、尾随空行/尾随分隔符、超长十进制（C-03 约束）、未闭合引号（行级错误 + 起始记录索引）、未引用字段内裸引号（C-02 裁定保留字面）均符合预期；协调员另测 CR-only 分隔 + 引号字段、引号内 CRLF 后物理行，均正确（`repro-r2-candidates.test.ts` 对照组通过）。与严格 RFC 4180 的差异（接受 LF/CR 行尾、字面引号、业务层 trim 与空记录跳过、BOM 移除）属明确兼容行为，不应宣称严格 RFC 4180 校验。未做与 PapaParse 的差分测试，历史行为等价性未完全证明（N-11 为已发现的唯一分歧面）。
- **Findings 分页**：首屏 250 上限、四种筛选与 findings 变化重置展开、第 251 条选中自动展开、已展开后改筛选可再展开、Show all 为真实 button 均正确；筛选排除已选项时不强制改筛选（详情仍在 EvidenceInspector）；展开后无自动滚动到选中行（可渲染性已确认，滚动体验记观察）。Show all 全量渲染性能未实测（用户主动展开，复杂度随匹配数增长）。
- **时间戳偏移处理**：不同 offset 同刻（-04:00/+05:45/负偏移）、纳秒级差异（.000000001 vs .000000002）、`.1Z` 与 `.100000000Z` 等刻、缺 offset 拒绝均正确；闰秒 `:60` 经 Date.parse 进入 INVALID_TIMESTAMP（依赖引擎，V8 实测路径为拒绝）；超过九位小数不参与比较（精度边界，oracle 微秒差异计入 N-09）。
- **AA-01..AA-08 回归**：精确多重集与各 fixture expectedStatus 逐项一致，错误 CONFIRMED 计数断言在位；字节确定性在相同 createdAt 前提下成立（排序、manifest 排序、ID 分配、固定键序序列化均有测试覆盖）；Worker 注入当前时间使两次实际运行的 JSON 时间戳可不同，核心确定性契约不受影响。
- **R-14 代码集枚举**：30 个 ValidationIssue code 全部归类（7 确定性 + 21 输入不足 + 2 警告），无遗漏；缺陷仅在 N-06 的产生条件混合。droppedRows 内部标记（PARSE_DROPPED/VALIDATION_DROPPED）不进入验证分级。
- **文件身份一般路径**：无冲突保持原名、一般重名按 role 消歧、manifest/RowRef/lookupIssueRow/UI 显示一致；缺陷仅在 N-05 的二次重合边界。同角色双文件不可能（每角色单槽位）。
- **区间联合完整输入路径**：多区间累计每区间只乘一次、断链保持 undefined（已形成断链时）、同区间理论连乘均正确；缺陷在缺失输入传播（N-01/N-07/N-13）。
- **导出防护（S-01 修复面）**：前缀剥离覆盖 Unicode 空白/零宽/控制字符，首字符集含 `= + - @ | %`，证据子字段独立防护；矩阵 68 组合回归绿。本轮未开展新的安全漏洞挖掘（按任务范围）。

## 6. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **droppedRows 传播统一化（P0 根因组）**：归属提取复用正式校验（日历、symbol 映射语义，N-02）；未知类型按可能现金处理（N-14）；被删拆股行按区间归属分配检查（N-13）；区间级聚合传播（N-01）；新增 droppedPrices 通道（N-15）；合成组证据引用回退（N-03）。同一机制修复 R-04/R-05 残余与 N-01/N-02/N-03/N-13/N-14/N-15。
2. **确认标准对称化**：priceBasis UNKNOWN 时分配确认分支降级（N-04，须先裁定降级目标态）；整数解析失败与确定性违反拆分 code（N-06，R-14 收尾）。
3. **文件身份最终唯一性**：身份生成后校验并消歧（N-05，R-11 收尾）。
4. **累计链完整性条件**：理论链接入 computable 同源条件（N-07）。
5. **Oracle 对齐补齐**：锚点合并、INCLUDES 派生、缺失区间/AdjClose 链、同日多拆股窗口、空窗口 undefined、纳秒精度（N-09，R-18 收尾）；补组合边界 parity 用例。
6. **UI 竞态与呈现**：Demo 纳入代次管理（N-10，R-21 收尾）；计数文案区分匹配/显示（N-12）。
7. **裁定澄清与解析器恢复语义**：N-08 先裁定后改（推荐接受分离条件并修订裁定文本）；N-11 统一畸形引号恢复语义。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r2-astra.test.ts` + `repro-r2-candidates.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 3，P0/P1=0 方可进 T014。

## 7. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round2.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round2.txt` | 复审完整输出原文（298,154 字节，exit 0） |
| `evidence/review/astra_final_round2.md` | 复审最终答复提取件（逐条裁定表、N-01–N-12、专项审查、R-14 全量代码表、总评） |
| `evidence/review/repro-r2-astra.test.ts` | Astra 新发现复现（N-01、N-02A/B、N-03、N-06×2、N-07、N-08、N-11） |
| `evidence/review/repro-r2-candidates.test.ts` | 协调员候选复现（N-04、N-05、N-13、N-14、N-15 + 解析器边界对照组） |
| `evidence/review/vitest.repro-r2.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r2.config.ts`） |
| `evidence/review/repro_r2_run.txt` | 复现全量运行日志（14 缺陷断言失败、2 对照通过） |
| `evidence/review/oracle_same_exdate_crash.txt` | oracle 同日双拆股 IndexError 实测（exit 1） |
| `evidence/review/gates_round2.txt`、`e2e_round2.txt` | 基线门禁日志（typecheck/test 224/build/verify:fixtures、e2e 16） |

未验证事项（如实记录）：N-10 的真实浏览器时序（Demo 载荷小、窗口窄）；Show all 全量渲染性能实测；与 PapaParse 的历史行为差分等价性；不同浏览器引擎对亚毫秒时间戳与 `:60` 闰秒的 Date.parse 一致性；50k/250k 性能本轮 e2e 已重跑通过（min-of-3 口径不变）。
