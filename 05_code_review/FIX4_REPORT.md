# P048 ActionAudit T013 fix-4 修复报告

Round 4 复审（10 FIXED / 5 PARTIAL / 新发现 K-01–K-07 全 CONFIRMED，NO-GO）的修复按协调员 fix-4 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报七条）实现。R4 复现基线：astra 12 项缺陷断言失败、coordinator 27 对照通过 / 1 缺陷（K-07）失败（40 项）；修复后 40 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 16 项裁定分支回归。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix4-1 K-01 对齐可证性 | `5ecfd8f` | 裁定 1（K-01；同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIAL） |
| fix4-2 五档证据与逐行措辞 | `5d538fb` | 裁定 2、4、5（K-02、K-03、K-05、K-06） |
| fix4-3 文件级事实与 rowCount | `b58a876` | 裁定 3、6（K-04、K-07）+ repro-r4 迁移 |

每组门禁证据：`evidence/test_logs/FIX4-<n>-gates.txt`；进度记录：`05_code_review/FIX4_PROGRESS.md`。

## 2. 逐条修复说明

### fix4-1（`5ecfd8f`）

- **K-01 对齐可证性收紧（裁定 1）**：`tokenizeCsv` 每记录输出 `fieldCount` 与 `unterminatedFieldIndex`；`noteDropped` 移除未终止记录对齐检查的无条件豁免。归属字段对齐可证条件：`fieldCount == header.length` 且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形（变体 F）同样不可证。不满足条件→该字段及之后全部字段归属不可靠（计数条件为记录级，计数不可证时全字段不可靠）；被吞行维持全不可靠。ragged（cells≠header）维持全不可靠（M-08）。`src/core/types.ts` 逐字段可靠性契约注释与 `docs/DATA_DICTIONARY.md` 同步对齐可证性表述，fix-3 偏离①收窄至末列情形。
- **PARTIAL 关闭对照**：M-08/R-04/R-05/N-02/N-11 的残余均为同一根因（未终止豁免使错位身份可信）；K-01 六变体（A–F）转绿即五条残余面关闭：A 拆股+session 双 symbol INDETERMINATE、B CONFIRMED→SUSPECTED 双 symbol、C 现金错位双 symbol 分配 INDETERMINATE、D 错位 action_type 不再作可靠现金、E intraday 错位 session INDETERMINATE、F 早引号双 symbol INDETERMINATE。末列引号正向回归（`fix4-regressions` 3 项）证明可证情形仍保持精确归属（末列引号只降本 symbol）。

### fix4-2（`5d538fb`）

- **K-02 拆股假设五档证据（裁定 2）**：`SplitHypothesis.recordExistence` 五档——①usable（有可用记录，有记录假设路径）②dropped（记录存在但被删：certain 归属 + 可靠拆股类型的被删行，证据引用 code 与行号，missingEvidence 改述为缺可用比例）③unavailable（文件整体不可用，注明 code，M-04 既有）④absent（可用文件中确无记录，保留确定无记录陈述）⑤unknown（归属不明：可能有记录但归属不可靠，明示存在性不可判定）。仅 absent 档断言「No corporate action record declares a split at this date」/「…is missing」；`evidence.ts` hypothesis 文本按档位措辞（dropped 档「provided but dropped」、unknown 档「whether one exists cannot be determined」）。
- **K-03 合成分配组五档证据（裁定 2）**：合成组按可靠现金被删 / 类型不明被删分类——可靠现金被删保留现金身份陈述（「Every cash distribution record … was dropped」），类型不明（`reliableActionType=false`，含枚举无效）不得断言现金身份，措辞为存在性不可判定；混合情形分别陈述。`DistributionCheck.amountsUnknown` 标记无可用现金记录：`DIST.ACTION_RECORD` observed 与 finding hypothesis 文本呈现金额未知，不再以全零聚合冒充事实；有可用记录但有被删行时金额标注「usable records only」。action_type 不可靠时结论 INDETERMINATE（`missingAmount` 使 computable=false，理论乘数保持 undefined）。
- **K-05 逐行覆盖措辞（裁定 4）**：`types.ts` 新增 `droppedCoverageText`——确定覆盖组与可能覆盖组分别陈述、各带行号列表（「fall in the judged window (row 22) and may fall in the judged window (attribution unknown) (row 23)」）；单一确定性集合保持原措辞。split/distribution 措辞函数改用之；session 四处 `every(certain)` 二值措辞改为分组子句（certain「for this session date」/ possible「may belong to this session date」，各带行号），混合场景不再统一降格为 may-fall。
- **K-06 枚举可靠性（裁定 5）**：`noteDropped` 的 `reliableActionType` 增加 `ACTION_TYPES` 枚举校验，与日期日历校验同标准；枚举无效值（如 `mistyped`）标不可靠、值不携带。消费者二次判断（split 现金排除、distribution isReliableSplit）保留不变。

### fix4-3（`b58a876`）

- **K-04 limitations 文件级表述（裁定 3）**：`errorFileLimitations` 读取 `unavailableFiles` 与 manifest，整文件不可用单独成行（「File actions:actions.csv was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate.」），与普通解析错误行分开；不可用文件不再同时出现「conclusions use only the rows that parsed successfully」的误导表述。Worker 给验证段整文件限额 issue（`TOO_MANY_ROWS`/`TOO_MANY_SYMBOLS`）补 file 身份，limitations 与 finding 锚点不再退化为 unnamed input。
- **K-07 rowCount 契约对账（裁定 6）**：`dataRowCount`（manifest rowCount）= tokenizer 已遇数据记录数（纯空行除外，未终止记录按物理行计）；限额拒绝在限额+1 处封顶计数（`countEncountered`，TOO_MANY_ROWS 消息注明 counting stopped），limitations 注明限额拒绝与封顶口径。对账式：rowCount = parsed + dropped + encountered-unprocessed（可用文件末项为 0；整文件拒绝的已遇记录为末项；表头 tokenizer 错误路径同样计已遇记录，含表头引号吞并行；预 tokenize 拒绝——超大/非法 UTF-8/空文件——已遇为 0）。`docs/DATA_DICTIONARY.md`、`types.ts`、`export.ts` 定义与代码一致；manifest 与 dropped 记录数可按此对账。

## 3. 回归测试位置与迁移映射

R4 复现 40 项（astra 12 + coordinator 28）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r4-astra.test.ts` | `tests/unit/repro-r4-astra.test.ts` | K-01 A–F、K-02×2、K-03、K-04、K-05、K-06（12 项） |
| `evidence/review/repro-r4-coordinator.test.ts` | `tests/unit/repro-r4-coordinator.test.ts` | Q0–Q27 对照矩阵 + K-07 Q25（28 项） |
| 新增 | `tests/unit/fix4-regressions.test.ts` | 16 项：末列引号可证性、五档正向措辞（dropped/unknown/absent）、金额未知、split/session 混合措辞、mistyped 传播、limitations 三情形、MULTI_LAYER/表头错误已遇计数 |

`evidence/review/vitest.repro-r4.config.ts` 已删除（git 历史保留，运行日志 `repro_r4_*_run.txt` 保留）。

## 4. 断言改写与理由

| 测试 | 改写 | 理由 |
| --- | --- | --- |
| `fix3-regressions.test.ts` F:80（未终止首行前缀可靠性） | 首行 `symbol='Y'`/`sessionDate` 可靠 → 三标志全不可靠、值不携带 | 裁定 1：3 字段 vs 9 列头对齐不可证；fix-3 偏离①收窄至末列情形 |
| repro-r4 Q10 首行可靠性 | `reliableSymbol/Date: true` → false/false | 同上（3 vs 8 列头） |
| repro-r4 Q11（尾部未终止、他 symbol 不受影响） | Y/Z CONSISTENT → X/Y/Z 全 INDETERMINATE + may-fall 措辞断言 | 同上（3 vs 6 列头）：归属不明到达每个拆股窗口；原断言编码偏离①的精确归属，属同一改写类（派工简报点名 F:80 与 Q10，Q11/Q13 同根因一并改写并在此说明） |
| repro-r4 Q13（偏离①组合） | Y session 由被删行可靠归属创建 → 不再合成 Y 检查；断言改为 X INDETERMINATE + 双行 RowRef + 无 CONSISTENT session + 解析层全不可靠 | 同上（3 vs 9 列头）：归属不明的被删行只降级既有检查，不以猜测身份合成检查 |
| repro-r4 Q25（rowCount 对账） | `dataRowCount == rows + droppedRows`（拒绝文件）→ 封顶契约：100005 行输入仍 `dataRowCount == maxPriceRows+1`，对账式含 encountered-unprocessed 项，消息含 counting stopped | 裁定 6 新契约替代旧「恒对账」表述 |
| repro-r4 Q6 弱断言 | `every(status !== CONSISTENT)` → 精确 `['INDETERMINATE']` + 被删行 RowRef 引用 | R4 §6 门禁补强建议（改强非改弱） |

既有单测其余 301 项无一改写即全过。

## 5. 与裁定的偏离与实现细化

1. **Q11/Q13 改写范围**：派工简报点名改写 F:80 与 Q10；Q11/Q13 编码同一偏离①（未终止首行前缀可靠性），在 K-01 新契约下原期望（他 symbol CONSISTENT、Y 检查由猜测归属合成）与裁定直接冲突，按「既有单测与裁定冲突时按裁定改写」一并改写，理由逐项记于 §4 与测试内注释。改写方向均为更保守（降级面扩大），无断言弱化。
2. **K-02/K-03 五档的档位①与③落点**：档位①（可用记录存在）由有记录假设/非合成分配组既有证据承载；档位③（文件整体不可用）在分配侧无检查可承载（actions 不可用时无分配组生成），由拆股假设 unavailable 档 + K-04 limitations 承载。合成分配组只可能出现在可用文件内（被删行来自可用文件），故其档位集合为 ②/⑤ 及混合。
3. **K-07 已遇计数覆盖面**：裁定字面为「整文件限额拒绝」封顶计数；实现将已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0。三种拒绝路径口径由此统一，对账式恒成立。
4. **K-05 单一确定性集合措辞不变**：分组措辞仅在混合集合时展开行号列表；全确定/全可能集合保持 fix-3 原措辞字符串，既有措辞断言（Q1/Q5/Q8）无一改写。
5. **e2e 证据噪声隔离**：fix4-2/fix4-3 门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志。

## 6. 最终门禁

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 36 files / 357 tests 全过（基线 301 + repro-r4 迁移 40 + 新增 16） |
| `npm run build` | 0 | — |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `npm run test:e2e` | 0 | 18 passed |
| `node scripts/verify-privacy.mjs` | 0 | 全 PASS |

Repro 基线 13 failed / 27 passed（40 tests）→ 迁移后 40/40 全绿，缺陷断言未弱化。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
