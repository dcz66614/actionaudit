This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.

你是独立代码审查员，本轮是上一轮审查的补充专项：只审查导出注入面（上一轮该重点未完成专项验证）。被审对象是当前仓库冻结候选 commit 00e73fc。

## 审查范围（逐一读完并声明实际读过的文件）

- src/io/export.ts（全部：sha256Hex、buildManifestEntry、serializeReport、escapeHtml、guardFormulaLead、csvField、evidenceCsvText、renderFindingsCsv、renderReportHtml、exportFileName）
- src/ui/ExportPanel.tsx（下载路径）
- src/core/evidence.ts 中所有拼入 finding 文本的路径（hypothesis、explanation、observed/expected 中哪些部分来自用户输入：symbol、fileName、validation message 中的 describeValue、currency、source_ref 等）
- src/io/csv.ts 中用户可控字符串进入报告的路径（symbol、currency、sourceRef、fileName、header 名、错误消息中的 describeValue）
- tests/unit/export.test.ts、tests/unit/export-render.test.ts（断言是否真正覆盖注入面，还是只测正常格式）

## 规格锚点

- 项目书 §12：HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；只在浏览器内存解析，不上传、不遥测、不写持久化浏览器存储；禁止外部脚本、CDN、远程字体、第三方分析 SDK。
- 项目书 §7.4：报告 Schema actionaudit.report/v1 的字段构成（JSON 导出）。
- 实施计划 §6.4：HTML 文本必须转义；CSV 防公式注入。

## 专项要求：主动构造绕过尝试（以 local behavioral test 形式描述并尽量实测）

1. CSV 公式防护：逐一测试防护对以下首字符/前缀的覆盖：= + - @ 直接开头；前导空格、制表符、回车、换行、垂直制表符(0x0B)、换页符(0x0C) 及其混合后跟公式字符；Unicode 空白（U+00A0、U+2000–U+200A、U+202F、U+3000、U+FEFF）后跟公式字符；全角/同形字符（U+FF1D、U+FF0B、U+FF0D、U+FF20）；竖线 | 与百分号 % 开头；单引号开头；控制字符（0x00–0x1F）开头。说明每种在主流电子表格（Excel/LibreOffice/Google Sheets 的 CSV 导入）中是否会被当作公式，并区分「防护函数本身未覆盖」与「产品管线中该值能否到达字段首位」（注意 CSV 解析对单元格做了 trim，symbol 等字段的实际可达首字符集合）。
2. CSV 结构：字段含逗号、双引号、CR、LF、CRLF 时的引用与加倍是否完整；evidence 文本拼接（formulaId observed=… rows=file:row :: explanation）中用户可控片段（文件名、explanation 内的用户字符串）能否突破字段边界或改变列结构；行尾与文件尾处理。
3. HTML 导出：逐一检查每个动态字符串的插入上下文（元素文本、属性值、class 属性、title 元素、表格单元格）；转义是否覆盖 & < > " '；是否存在未转义的数值/枚举拼接；报告中是否出现可被用户字符串闭合的标签或属性；内联样式是否含用户数据；文档是否引用任何外部资源。
4. JSON 导出：序列化是否可能被用户字符串破坏结构（JSON.stringify 的保证范围）；键顺序与确定性。
5. 下载文件名：exportFileName 的字符处理是否足以防止路径分隔符或异常文件名；Blob 下载路径（ExportPanel）有无问题。
6. React UI 渲染面（顺带）：Findings/EvidenceInspector/Overview/Timeline 中用户字符串的渲染方式（React 默认转义是否被任何 dangerouslySetInnerHTML 或 href 拼接绕过）。

## 输出格式（严格遵守）

先输出「覆盖声明」：实际读完的文件清单、实际执行的 local behavioral test 清单（输入要点 + 观察输出）、未覆盖部分。

然后逐条输出发现，编号 S-01、S-02……，每条包含：严重度 P0/P1/P2/P3、位置（文件:行号）、问题描述、触发条件（具体输入）、期望行为（引规格章节）、实际行为、复现方式（local behavioral test 描述）、可达性说明（该输入在产品管线中能否真实到达此位置）。

无发现的检查项也要逐项写明「已查无发现」及依据（读了哪几行、测了哪些输入）。

最后输出「总评」：P0/P1/P2/P3 计数、重点 6 是否可判定通过、未能验证的事项。

纪律：只报告读过代码并能指出行号的问题；推测标注「未证实」。不要修改任何文件。
