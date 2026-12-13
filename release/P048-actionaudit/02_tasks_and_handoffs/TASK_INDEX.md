# P048 ActionAudit — 任务索引

规格：SPEC 1.0.0 FROZEN（Book ad95b0ec… / Plan 4bb53652…）。Day-1 硬门：GO（2026-12-13，见 DAY1_GATE.md）。

| 任务 | 内容 | 状态 | 证据 |
|---|---|---|---|
| T001 | 环境探测、仓库骨架与依赖锁 | DONE | commit 038ab7c；evidence/environment/T001.md；协调员重跑 npm ci/typecheck/test(2)/build 全 0 |
| T002 | 标准类型、CSV Schema 与口径配置冻结 | DONE | commit 96f2baf + fix 0769b77（证据四数组非空）；test 20→21 |
| T003 | 合成 Fixtures 与独立数学 Oracle | DONE | commit 146468f + fix 935b406（session 按时刻排序）；8 fixture parity 全过 |
| T004 | CSV 解析、列映射和输入校验 | DONE | commit 7b696be + fix 96ec6d3（actions defaultSymbol/负量/ stray 字段）；最终 70 测试全过 |
| T005 | 拆股因子数学内核 | DONE | commit 16b1fca；AA-01/02 oracle parity、3:2/反向/多事件、价格量因子互倒数；协调员逐 commit 重跑门禁全 0（92 测试） |
| T006 | Split-like 假设、成交量佐证与反证 | DONE | commit a0613bd；无记录上限 SUSPECTED、1000 固定种子扰动 0 CONFIRMED；105 测试 |
| T007 | 分配分类与 Adj Close 因子检查 | DONE | commit 89321ef + fix 4e5ca87（TOTAL_RETURN 期望恒为总分配计一次，字段语义只影响机制/code；纯容差匹配）；AA-04/05/06 四解释 parity；137 测试 |
| T008 | Session-aware intraday 聚合 | DONE | commit 4cac027；双轨聚合 parity、污染 SUSPECTED、unknown 标签 INDETERMINATE、时刻稳定排序；133 测试（fix 后 137） |
| T009 | 证据装配、状态机与 SHA-256 清单 | DONE | commit 252f2d6；runAudit 四态装配、拆股去重（AA-01 恰 1 条）、WebCrypto SHA-256、§7.4 snake_case 导出、确定性逐字节；协调员重跑门禁全 0（165 测试） |
| T010 | Worker 与主界面可视化 | DONE | commit 0fff207；字节载荷协议、Worker 可取消+旧 requestId 丢弃、时间轴真实日期轴+标记同步；协调员重跑门禁全 0（170 测试）并亲自核对 5 张截图 |
| T011 | Evidence Inspector 与导出 | DONE | commit c6da83a；四类证据面板、HTML 全转义离线自包含、CSV 公式注入防御、时间轴事件日刻度修复；协调员重跑门禁全 0（180 测试）并核对样例哈希与截图 |
| T012 | 集成回归、E2E、离线与隐私门禁 | DONE | commit e614c8a；六命令全 0、E2E 八流程 13 passed、网络 0 外部请求、存储零写入、性能 50k min 1426ms/250k min 5503ms（min-of-3 全披露）；协调员复跑 e2e 13 passed |
| T013 | 独立代码审查与修复（Codex gpt-6.3-astra） | DONE（R14 GO） | R14 P0/P1/P2=0、5 条全 FIXED；仅剩 P3 A-01（adjacent 措辞）冻结期一句话清理；随后 T014 |
| T014 | 文档、打包、哈希与终审交接 | DONE | freeze release/P048-actionaudit (source-release.zip + MANIFEST + REVIEW_PACKs + verify:release); see BUILD_LOG T014 section |

终审：R1 简报由协调员写，主聊串行发送（GPT-6.2 Extra High）。GitHub 上传待终审 PASS 后主聊处理（计划见 handoff/GITHUB_UPLOAD_PLAN.md，T014 后写）。
