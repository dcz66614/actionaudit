# P048 T013 修复进度

## 基线（2026-12-13）
- base 2ce1167（分支 p048-fix）。repro 基线：30 failed / 6 passed（36 tests，12 files）。
- 裁定优先于 repro 字面 setup 的两处：R-22（'' 哨兵，迁移测试改 setup、断言不变）、C-03（解析层拒绝 |exp|>30，迁移测试断言拒绝 + 有界序列化，更严）。详见 FIX_REPORT。

## fix-1 状态正确性：R-01、R-02、R-03、R-04、R-05、R-16、C-01
- commit d32645b。repro 对应条目全绿（R-01/02/03/04/05/16、C-01×2、weekend）；typecheck 0、unit 180/180、build 0。证据 evidence/test_logs/FIX-1-gates.txt。
- C-01 守卫用组合跳变（单日比值连乘）而非逐锚点：100→70→50 第二腿单日比值离无跳变更近，逐锚点守卫会误杀合并假设；组合跳变与旧单锚点守卫在单锚点时等价。

## fix-2 设计裁定：R-06、R-07、R-08、R-09、R-14
- commit 58a0f48。typecheck 0、unit 180 通过 + 2 负载超时 flake（250k 行 TestTimeoutError 与 oracle parity；隔离重跑通过，VM load 14–19，与审查基线同类）、build 0。证据 evidence/test_logs/FIX-2-gates.txt。
- repro：R-06/R-07/R-08/R-09/R-14 全绿。
- 测试改写：split-audit 旧 CONFIRMED 用例拆为候选匹配型 CONFIRMED + 市场波动型 SUSPECTED；split-hypothesis 记录型用例改 33 收盘（3:1 匹配）并新增 60 收盘 SUSPECTED；distribution INCLUDES 臂改字段式记录 cash=4.20 / 1.25，AA-05 字面量记录新增矛盾 INDETERMINATE 用例；session 测试改用已声明口径配置并新增 UNKNOWN 降级断言；audit.test 伪 code DUPLICATE_DATE 改真实 DUPLICATE_SYMBOL_DATE；E2E flow 3/7 第二跑改 ORDINARY_ONLY。

## fix-3 追溯与输入：R-10、R-11、R-12、R-13、R-15、R-17、R-22、R-23、R-24、C-02、C-03、S-01
- 门禁：typecheck 0、unit 181 通过 + 1 负载超时 flake、build 0。证据 evidence/test_logs/FIX-3-gates.txt。
- repro fix-3 子集 22/24 绿；2 红为已记录裁定偏离（R-22 '' 哨兵 setup、C-03 解析拒绝），fix-5 迁移时按裁定调整 setup、断言保留/加强。
- 环境事件：03:38 workspace 写入触发 Disk quota exceeded（文件系统尚有 37G，配额层拦截）；清理自有 npm/tmp/perf 缓存约 280M 后恢复。配额可能复发，缓存保持精简。

## fix-4 UI 竞态：R-20、R-21
- commit d210da8。typecheck 0、unit 182/182、build 0、verify:fixtures 0；E2E 14 通过 + perf 250k 门禁在 loadavg 13–14 下超限（min-of-3 9452–10561ms > 8000ms）。Node 核心 bench：parse+validate+audit 共 5128ms（T012 基线 Worker 纯计算 4.3–4.6s、250k attempts 12802/5503/8574 @ load 7–8.6）——判定为环境负载非回归，证据与披露在 FIX-4-gates.txt；fix-5 最终门禁重跑 E2E 并披露 attempts/负载。
- 新增 E2E flow 9（读文件期取消→换 profile 重跑→末次胜出）、flow 10（大+小文件导入竞态→manifest 双文件）。

## fix-5 门禁补强：R-18、R-19、R-25、R-26 + repro 迁移
- commit efa0dd9。最终门禁六命令全 exit 0：typecheck 0、unit 224/224（26 files）、build 0、verify:fixtures 0、verify-privacy 0、E2E 16/16。证据 evidence/test_logs/FIX-5-gates.txt。
- repro 基线 30 failed / 6 passed → 迁移后 tests/unit 38/38 全绿（36 原断言 + 2 新增边界用例；R-22/C-03 按裁定调整 setup）。
- perf：50k min 1491ms（限 5000）；250k min 6873ms（限 8000，attempts 7009/8939/6873）。优化：自研 indexOf 切片解析器（替代 papaparse，R-26 配套）、Decimal 驻留缓存、Findings 分页渲染。
- 完整报告：05_code_review/FIX_REPORT.md。
