# P048 ActionAudit — 门禁矩阵（逐条锚定冻结规格）

规格：PROJECT_BOOK.md 1.0.0（SHA-256 ad95b0ec…）/ IMPLEMENTATION_PLAN.md 1.0.0（4bb53652…）。门禁定义必须等于规格要求；verify 脚本对规格字面量 fail-closed 断言。

## 功能需求门禁（Book §5）

| ID | 需求 | 锚点 | 验收方式 |
|---|---|---|---|
| FR-01 | 导入日线 CSV | Book §5, §7.1 | 单测：UTF-8 单层表头、多 symbol、列映射 |
| FR-02 | 导入公司行动 CSV | Book §5, §7.1 | 单测：六种 action_type 全覆盖 |
| FR-03 | 可选 intraday CSV | Book §5, §7.1 | 单测：session_date+offset timestamp+session 标签缺一即拒绝/降级 |
| FR-04 | 输入完整性检查 | Book §5 | 单测：重复日期、非正价格、负量、OHLC 关系、无效比例、币种冲突 |
| FR-05 | 拆股一致性检查 | Book §5, §6.2 | Oracle parity：价格/成交量因子互为倒数、多事件累计 |
| FR-06 | 拆股误判防护 | Book §5, §6.2, §6.5 | AA-03 fixture：无 action record 最高 SUSPECTED；1000 扰动案例 0 误升级 |
| FR-07 | 分配分类检查 | Book §5, §6.3 | AA-05/AA-06：四类分配区分、双计防护 |
| FR-08 | Adj Close 因子检查 | Book §5, §6.3 | Oracle parity：F=AdjClose/Close、F_prev/F_ex vs 1−D/P_prev、双口径残差 |
| FR-09 | 时段污染检查 | Book §5, §6.4 | AA-07/AA-08：regular-only vs all-session 对照、unknown 标签不验证 |
| FR-10 | 证据与反证 | Book §5, §7.2 | Schema 断言：每条 finding 含 formulaId/观测/预期/行号/反证/替代/缺失 |
| FR-11 | 原始证据保全 | Book §5, §7.4 | 输入 SHA-256 清单；raw_data_modified=false；导入前后哈希一致 |
| FR-12 | 报告导出 | Book §5, §7.4 | report.json（actionaudit.report/v1）/report.html/findings.csv；HTML 转义、CSV 防注入 |
| FR-13 | 合成演示 | Book §5, §10, §11 | ≥8 确定性 fixture（AA-01…AA-08）+ Load demo |
| FR-14 | 完全离线 | Book §5, §11 | E2E 网络拦截：审计期间 0 外部请求；无 localStorage/IndexedDB/遥测 |

## 量化门槛（Book §11）

| 指标 | 门槛 |
|---|---|
| 固定数学 oracle | 100% fixture 与独立 Python oracle 一致 |
| Clean/unknown 负例 | 0 个误升级 CONFIRMED_INCONSISTENCY |
| 未声明拆股记录 | 0 个仅凭价格比例确认拆股 |
| 未知分配语义 | 100% INDETERMINATE 或明确条件性结果 |
| Session 标签缺失 | 不给出 regular-session 已验证结论 |
| 输入追溯 | 100% findings 映射到原始文件哈希+行号 |
| 确定性 | 同输入/配置 findings 字节级一致 |
| 性能 | 50,000 日线行 ≤5s；250,000 intraday 行 ≤8s（目标机实测，Worker 内） |
| 隐私 | 0 外部请求、0 遥测、0 持久化源数据 |
| 原始数据 | 0 次修改 |

## 任务门禁（Plan §5 任务卡）

| 任务 | 产出（计划原文） | 验收（计划原文） |
|---|---|---|
| T001 | package.json、锁文件、基础配置、evidence/environment/T001.md | npm ci / typecheck / test / build 全 0；版本冻结 |
| T002 | src/core/types.ts、src/worker/protocol.ts、docs/DATA_DICTIONARY.md | 类型检查；Schema 正反例；枚举与 Book §6–§8 一致 |
| T003 | oracle/reference_math.py、tests/fixtures/AA-01..AA-08、tests/unit/oracle-parity.test.ts | ≥8 fixture；oracle 独立计算 split 因子/分配乘数/双口径 |
| T004 | src/io/csv.ts、src/core/validate.ts、unit tests | 接受平面 UTF-8；拒绝重复日期/负量/非正价格/非法 OHLC/无效比例/超限；行号追溯 |
| T005 | src/core/decimal.ts、src/core/split-audit.ts | 2:1/3:2/反向/多事件/已调整/UNKNOWN 与 oracle 一致；因子互为倒数 |
| T006 | split-audit 候选/证据部分、tests/unit/split-hypothesis.test.ts | 无 record 2:1/4:1 最高 SUSPECTED；真实冲击不 CONFIRMED；量缺失降级 |
| T007 | src/core/distribution-audit.ts + tests | F 与 1−D/P_prev 对照；双口径分别输出；未知语义降级；不双计出 CONSISTENT |
| T008 | src/core/session-audit.ts、tests/unit/session-audit.test.ts | regular-only 与人工 oracle 一致；污染识别；unknown 不验证 |
| T009 | src/core/evidence.ts、src/core/audit.ts、src/io/export.ts 报告数据部分 | 四态严格；finding 全字段；每文件 SHA-256；未知不转 CONSISTENT |
| T010 | src/worker/audit.worker.ts、ImportWizard/ProfilePanel/Overview/Timeline/Findings | 导入→配置→运行→结果完整；可取消；旧 requestId 不覆盖；标记同步；截图 |
| T011 | EvidenceInspector.tsx、ExportPanel.tsx、导出实现+测试 | 全 finding 可查四类证据；HTML 转义；CSV 防注入；导出含哈希与口径 |
| T012 | tests/e2e/、tests/privacy/、evidence/test_logs/T012.md | npm ci/typecheck/test/build/test:e2e/verify:fixtures 全 0；网络 0 外部请求 |
| T013 | 05_code_review/REVIEW_REPORT.md、修复 commit、回归日志 | P0/P1=0；P2 登记；修复后全量门禁重跑（审查用 Codex gpt-6.3-astra） |
| T014 | source-release.zip、MANIFEST.sha256、SOURCE_FILE_LIST.txt、REVIEW_INDEX.md、REVIEW_PACK_01..N.md、evidence/release/ | npm ci/typecheck/test/build/test:e2e/verify:release 全 0；zip 两次构建字节一致；Drive 回读核对 |

## 风险门禁（Plan §8）

P0：拆股因子方向错误（oracle 阻断）、UNKNOWN 被判 CONSISTENT（fail-closed 测试）、无 record 跳变被确认拆股（false-positive fixture）。P1：资本利得双计、session 标签缺失仍 PASS、输入被覆盖/上传、HTML/CSV 注入。
