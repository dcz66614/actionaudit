# P048 ActionAudit T013 fix-8 修复报告

Round 8 复审（10 FIXED / 1 PARTIALLY_FIXED / 新发现 G-01–G-07 全 CONFIRMED，P0×1、P1×4、P2×1、P3×1，NO-GO）的修复按协调员 fix-8 裁定实现。裁定通则：**计价基础与公式分量完整性统一**——未声明币种 = 计价基础未证实；公式分量缺失 = 分量未知传播；逐条审查同族生成点，不只修报告点名处。协调员已查冻结规格原文：currency 仅可选、无继承条款，G-01 P0 成立。R8 复现基线：10 failed / 8 passed（18 项）；fix8-1 后 14/18（余 G-03/04/05/07）；fix8-2 后 18/18 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 fix8 回归 33 项。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix8-1 统一计价基础 | `27794e4` | G-01、G-02 + 拆股窗口币种基础同族 + 数据字典币种契约 |
| fix8-2 分量完整性与模板 | （本 commit） | G-03、G-04、G-05、G-06、G-07、repro-r8 迁移 |

每组门禁证据：`evidence/test_logs/FIX8-<n>-gates.txt`；进度记录：`05_code_review/FIX8_PROGRESS.md`；Codex 提示词：`evidence/review/fix8_1_codex_prompt.md`、`fix8_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0；fix8-2 的拆股模板单复数同族修复由施工员亲自补做，见 §4）。

## 2. 逐条修复说明

### fix8-1（`27794e4`）

币种契约（四情形，写入 `docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节）：①全部未声明（比较全域——区间金额行 + 价格行——无任何已声明币种）：共同未声明基础假设，确定性公式成立（假设在数据字典明示；AA fixture 与既有测试依赖此口径，协调员探针 C1/C4/C8 对照即此情形）；②部分未声明：基础未证实；③已声明一致：基础已证；④已声明冲突：基础未证实。参与者 = 进入公式的金额行（cashAmount 已定义者）；缺席类别贡献中性零、非参与者。

- **G-01（P0）**：`subtractionComparable` 改按参与者全集判定——已声明币种 ≤1 且（无未声明参与者，或全域未声明）才可相减；`priceComparisonProven` 要求全域未声明，或全部金额行与全部价格行已声明同一币种。`computable` 与 `theoryBroken` 改以 `priceComparisonProven` 为门（原仅查已声明冲突集合）。负值矛盾、乘数、CONSISTENT/CONFIRMED 三方向在部分未声明下全部转为 INDETERMINATE；missingEvidence 点名未声明行身份（`role:fileName:row`，含价格行未声明情形）；已声明冲突时保留原「Conflicting currencies」句并追加未声明行点名。内部可比组（EUR 现金 < EUR 资本利得 vs USD 价格）的负值矛盾仍可证（协调员探针 C3），价格比较单独被门禁——相减可证性与价格比较可证性分开建模。
- **G-02**：类别呈现改按类别自身币种可比性——可比才呈现单一总额；不可比呈现分币种明细（如 `cashDividend=USD 2 + EUR 3`、未声明组标 `undeclared`），跨组不呈现合计。`DistributionCheck` 新增 `categoryPresentations`、`ordinaryUncomputableReason`、`currencyBasisProven`；ACTION_RECORD、RETURN_OF_CAPITAL（触发改任一 ROC 金额行 >0）、假设文本资本利得部分统一走呈现层。ordinary 不可算原因分三档：已声明冲突保留原文 `not computable (conflicting currencies)`、部分未声明点名行身份、缺金额（fix8-2）。INTERVAL_JOINT 逐组 D 保留内部可比组的数值 D、乘数按 `priceComparisonProven` 门禁；interpretations 的 `distributionAmount` 先按币种/价格基础门禁（完整性门禁在 fix8-2 补齐）。
- **同族（拆股窗口币种基础）**：拆股中位数比值同属跨字段确定性算术。窗口价格行币种基础未证（已声明 >1，或已声明 ≥1 且有未声明行）时，`checkSplitWindow` 价格侧 supported 置 undefined、比值与期望收盘价不呈现、结论 INDETERMINATE，证据 `SPLIT.CURRENCY_BASIS_UNPROVEN` 点名行；无记录假设同理（`SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN`、结论 INDETERMINATE、不再发 split-like-jump code、假设文本不作 split-like 断言）。Worker 路径下已声明冲突的价格行本就被 validate 以 CURRENCY_CONFLICT 删行传播，部分未声明（空白币种行）此前可达，现已封堵。session 检查无币种字段（intraday 模式无 currency 列），无同族面。

### fix8-2（本 commit）

- **G-03**：类别呈现对缺金额行改 `unknown` / `unknown (usable subtotal X)`（X 为可比时的可用小计或分币种明细），零/缺失/可用小计三者分开；`ordinaryComputable` 增加缺金额门（INCLUDES 查现金+资本利得、否则查现金），不可算原因首档 `not computable (missing amount for <行身份>)`；ACTION_RECORD 解释逐类别点名缺金额行。删行造成的不完整保留既有「usable records only」限定口径不变（可用小计已标注，协调员探针 C1）。
- **G-04**：`computableKinds` 按解释的真实分量依赖门禁 `distributionAmount`——每种解释要求其依赖类别在全部区间事件中完整（无删行不确定性且无缺金额行）；INCLUDES 理论被否定时全部解释金额缺省。乘数保留全局 theoryBroken 门。ROC-only 不完整不作废 TOTAL 金额（ROC 非 D 分量），乘数仍缺省——依赖作用域与 INTERVAL_JOINT 既有口径一致。
- **G-05**：类型不可靠删行（`!reliableActionType`）按拆股侧同一作用域（symbol 未被排除、可靠日期须落入 (prev, ex]、日期不可靠按可能）传播至剥离公式：`splitFactorUnknown` 含可能拆股行，`mDistribution` 置 undefined，SPLIT_FACTOR_STRIPPED 呈现 `observed=unknown` 并点名可能拆股行、声明已知因子积不 provably 完整；missingEvidence 同步点名。可靠现金型删行不触发（现金行不可能是拆股），可靠异日行不触发；累计观测链随 `mDistribution` 缺省断开（既有机制）。
- **G-06**：更正 `05_code_review/FIX7_REPORT.md` 两处口径——现金=资本利得时 ordinary=0、TOTAL D=cash（非零），真 D=0 为纯 ROC 组；报告内加更正注引 R8 §5.6。程序行为未动（本就正确），fix8 回归补 ordinary=0 与 TOTAL D=2 对照断言。
- **G-07**：分配侧六处删行模板（DROPPED_ACTION / DROPPED_SPLIT_ACTION / DROPPED_PRICE_ROW 及三处 missingEvidence）按集合实际单复数成句（主语 row/rows、falls/fall、was/were）。同族：拆股侧 `droppedWindowEvidence` 同样改单复数（施工员补做，含一处既有断言改写，见 §4）。session 侧模板（`N intraday row(s) ... were dropped`）经扫描同有单数混用，但不在 G-07 点名位置、且有既有断言锁定其子串，本轮未改，记入 §5 偏离供 R9 裁量。

## 3. 回归测试位置与迁移映射

R8 复现 18 项（astra 10 + coordinator 8）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r8-astra.test.ts` | `tests/unit/repro-r8-astra.test.ts` | G-01 三变体、G-02 双变体、G-03、G-04、G-05、G-06 对照、G-07（10 项） |
| `evidence/review/repro-r8-coordinator.test.ts` | `tests/unit/repro-r8-coordinator.test.ts` | C2 同根缺陷 + C1/C3–C8 对照（8 项） |
| 新增 | `tests/unit/fix8-regressions.test.ts` | 33 项：fix8-1 十六项（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种）+ fix8-2 十七项（G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照） |

迁移逐字核实：两迁移文件与原证据文件逐字节一致（`cmp` 核对，相对 import 深度相同）；`vitest.repro-r8.config.ts` 已删除（运行日志保留，同 fix-5/6/7 口径）。

## 4. 断言改写与理由

**一处改写**：`tests/unit/repro-r4-coordinator.test.ts:177`，单条确定删行场景的覆盖断言由 `toContain('fall in the judged window')` 改为 `toContain('falls in the judged window')`。理由：G-07 同族修复使单数集合的覆盖动词为 falls；断言意图（certain 覆盖措辞、非 may-fall）不变，强度不变（仍同时断言不含 may-fall 句）。其余既有断言零改写：fix8-1 后 462 既有原样通过（478 = 462 + 16 新回归），fix8-2 后 513 = 478 + 18 迁移 + 17 新回归。

## 5. 与裁定的偏离与实现细化

1. **全部未声明的共同基础假设**：裁定「未声明币种 = 计价基础未证实」按 R8 §5.1 期望的四情形建模落实——全部未声明时共同基础假设在数据字典明示后确定性公式成立；任一币种被声明后，未声明参与者即基础未证实。依据：冻结规格无继承条款（部分未声明无依据继承），而协调员探针 C1/C4/C8 与 AA fixture 的对照口径即全部未声明可算；若按字面把全部未声明也判未证实，将推翻全部 fixture 期望（任务纪律禁止擅动）。
2. **拆股窗口币种基础（同族扩展）**：G 条未点名拆股侧，但裁定通则要求同族审查；窗口中位数比值与分配乘数同属计价基础算术，部分未声明价格行经 Worker 可达，故一并门禁。结论方向只收紧（INDETERMINATE），无既有测试受影响。
3. **G-03 删行与缺金额分工**：删行不完整保留「usable records only」可用小计呈现（既有契约，C1 对照锁定），缺金额（可用行无金额）改 unknown 呈现——两者都是「分量未知」，但删行小计已有显式限定标注、缺金额此前被零代入无标注，修复按证据自洽标准分开处理。
4. **session 模板单复数未改**：`session-audit.ts` / `evidence.ts` 的 `N row(s) ... were dropped` 模板在 N=1 时同有单复数混用（P3 类）。G-07 点名位置仅分配侧模板，且 fix4 回归断言锁定 session 子串；本轮只修分配侧 + 拆股侧（拆股侧改写一处断言，§4），session 侧记此供 R9 裁量，未擅自扩大改写面。
5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6/7 口径。
6. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Python oracle 拉起 EPERM、沙箱外复跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。

## 6. 最终门禁

| 命令 | fix8-1 | fix8-2（最终） |
| --- | --- | --- |
| repro-r8 | 14/18（G-01/G-02/C2 绿） | 18/18（迁入 unit 后计入下行） |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm run test` | 46 files / 478 tests | 48 files / 513 tests |
| `npm run build` | exit 0 | exit 0 |
| `npm run verify:fixtures` | exit 0 | exit 0 |
| `npm run test:e2e` | 18 passed | 18 passed |
| `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |

Repro 基线 10 failed / 8 passed（18 项）→ fix8-1 后 4/14 → fix8-2 后 18/18 全绿。断言改写一处（§4，强度不变）。两组门禁证据：`evidence/test_logs/FIX8-1-gates.txt`、`FIX8-2-gates.txt`，全部 exit 0。规格原文（`~/workspace/verify/p048/`）与 AA fixture 期望未动。
