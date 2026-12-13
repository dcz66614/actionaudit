This is an authorized defensive code review of our own open-source project ActionAudit (frozen candidate commit 00e73fc), done before release so defects can be fixed. Read-only analysis of local code only; do not create, modify, or delete any file; do not contact any live system. Any verification you run must be a local behavioral test on synthetic local inputs. Output findings as text in your final message only.

任务：核查导出模块的安全控制是否按规格正确实现（上一轮审查未覆盖此项，本轮补齐）。

读这些文件：src/io/export.ts、src/ui/ExportPanel.tsx、src/core/evidence.ts、src/io/csv.ts、tests/unit/export.test.ts、tests/unit/export-render.test.ts。

规格（项目书 §12、实施计划 §6.4）：HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；导出文件不得引用外部资源。

核查清单：
1. escapeHtml 是否覆盖 & < > " '，且 renderReportHtml 中每个动态字符串（文本、属性、class、title、表格）都经过转义；内联样式与文档结构是否含用户数据或外部引用。
2. guardFormulaLead/csvField 对公式起始字符的覆盖完整性：直接以 = + - @ 开头；以空格、制表符、回车、换行、0x0B、0x0C 或其混合开头再跟公式字符；以 Unicode 空白（U+00A0、U+2003、U+3000、U+FEFF）开头再跟公式字符；以 | 或 % 开头。用 local behavioral test 逐一验证防护是否生效，并结合 csv.ts 对单元格的 trim 行为说明哪些输入在产品管线中可达字段首位。
3. CSV 结构完整性：含逗号、双引号、CR、LF 的字段引用与加倍；evidence 文本拼接中用户可控片段（文件名、说明文字）能否改变列结构。
4. JSON 序列化确定性与结构完整性；exportFileName 的字符处理；ExportPanel 的 Blob 下载生命周期。
5. 现有导出测试是否真正断言上述安全控制，还是只测正常格式。

输出：先给覆盖声明（读过的文件、实际执行的 local behavioral test 及观察输出）。发现编号 S-01…，每条含严重度 P0/P1/P2/P3、文件:行号、问题、触发输入、期望行为（引规格章节）、实际行为、复现方式、可达性说明。无发现的检查项逐项写明依据。最后给总评：各严重度计数、重点 6（导出注入面）是否可判定通过、未验证事项。只报告读过代码并能指出行号的问题；推测标注未证实。
