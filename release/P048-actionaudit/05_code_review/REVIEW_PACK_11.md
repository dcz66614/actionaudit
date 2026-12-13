## evidence/review/astra_final_round2.md (part 2/2)
SHA-256: 1393673472f0923d3b8b720bc1e6a28c861d5f8479c302d0c05ab414ab824b1c
Bytes: 86607
Lines: 1570
Part: 2/2, lines 892-1570

````text
0892| **位置**：`src/core/distribution-audit.ts:354–374,706–748,765–790`
0893| 
0894| **触发条件**
0895| 
0896| 两个不同除息日期共用前后价格行，其中一个日期有被删除的现金记录。
0897| 
0898| `clusterEvents` 使用整个区间的有效事件，而 `buildCheck` 只接收 `droppedFor(group)`。因此两个使用相同观察乘数的检查，可以得到不同的输入完整性判断。
0899| 
0900| **本地行为测试**
0901| 
0902| - 周五 Close 为 100，AdjClose 为 98。
0903| - 周一 Close 为 100，AdjClose 为 100。
0904| - 周六现金分配 2。
0905| - 周日现金分配金额缺失。
0906| - 声明全部相关口径，采用 ORDINARY_ONLY。
0907| 
0908| 静态推导结果为周六检查可能返回 CONSISTENT，周日合成检查返回 INDETERMINATE。两者均使用同一个 `0.98` 观察乘数。
0909| 
0910| **期望行为**：依据 §6.3、§6.5、计划 §0，同一区间全部成员应共享缺失事实，均降 INDETERMINATE，并引用周日被删行。
0911| 
0912| **建议**：在生成区间后聚合、去重 droppedRows，再传入每个成员检查及累计逻辑。
0913| 
0914| ---
0915| 
0916| ### N-02 · P0 · 日期或 symbol 无法可靠提取时，保守降级不完整
0917| 
0918| **位置**：`src/io/csv.ts:41,436–455,514–518,551–562`；`src/core/session-audit.ts:445–460`；`src/core/distribution-audit.ts:706–727`
0919| 
0920| **触发条件**
0921| 
0922| `rawDate` 只检查日期字符串形状，正式日期解析还检查实际日历。另一个差异是 droppedRows 提取 symbol 时始终允许回退至 defaultSymbol，正式解析在已经映射 symbol 列时要求该单元格有值。
0923| 
0924| **本地行为测试 A**
0925| 
0926| 同一 symbol 具有一组可完全匹配日线的 regular bars，另有一条 `session_date=2026-02-30` 的记录。
0927| 
0928| 该记录正式解析失败，但 droppedRows 可以保留 `2026-02-30`，创建单独的无效日期组。其他有效日期不会收到无法归属的缺失标记。
0929| 
0930| **本地行为测试 B**
0931| 
0932| 设置 defaultSymbol 为 AAA，显式映射 symbol 列。输入 BBB 的完整 session，以及一条 symbol 为空的记录。
0933| 
0934| 正式解析报告 MISSING_SYMBOL，droppedRows 却可能将该行归给 AAA。BBB 组仍可能获得 CONSISTENT。
0935| 
0936| **期望行为**：依据 §6.4、§6.5、计划 §0，不能可靠识别日期或证券时，应执行与无法归属行一致的保守处理。只有确实使用默认证券映射时才能直接归入 defaultSymbol。
0937| 
0938| ---
0939| 
0940| ### N-03 · P1 · 全部现金行被删的合成组可能生成空证据引用
0941| 
0942| **位置**：`src/core/distribution-audit.ts:329,433–445,527–535,649,716–718`；`src/core/evidence.ts:60–74,262–280`；`src/core/types.ts:340–343`
0943| 
0944| **触发条件**
0945| 
0946| 某日期所有现金记录均因缺失金额或格式错误被删除。
0947| 
0948| 创建的合成组具有 `actions: []`，因此 `actionRefs=[]`。`DIST.ACTION_RECORD` 使用该空数组，组装 finding 时传给 `ensureEvidence` 的 fallback 同样为空。
0949| 
0950| **本地行为测试**
0951| 
0952| 输入两日有效价格和一条缺失 cash_amount 的现金分配。检查生成的 DISTRIBUTION finding 及 `validateAuditReportShape(report)`。
0953| 
0954| 静态推导应得到 INDETERMINATE，并存在引用被删行的反证，但同时至少一项 `rowRefs` 仍为空。
0955| 
0956| **期望行为**：依据 §7.4，报告中的证据引用满足冻结结构。合成组应以 droppedActionRefs 作为来源，并明确说明原始记录被删除。
0957| 
0958| 该问题中 finding 尚存在其他可用来源，因此按报告结构验收缺陷计 P1。
0959| 
0960| ---
0961| 
0962| ### N-04 · P0 · 未声明 priceBasis 的分配偏差仍可被确认
0963| 
0964| **位置**：`src/core/distribution-audit.ts:279–312,627–629`
0965| 
0966| **触发条件**
0967| 
0968| Adj Close 和 Dividends 语义明确，priceBasis 为 UNKNOWN，TOTAL 不匹配。
0969| 
0970| 代码只在 TOTAL 匹配时检查 priceBasis。DOUBLE_COUNT、ORDINARY_ONLY 及普通不匹配分支仍直接返回 CONFIRMED_INCONSISTENCY。
0971| 
0972| **本地行为测试**
0973| 
0974| - P_prev = 100。
0975| - 普通现金分配为 2。
0976| - `m_observed = 0.95`。
0977| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`。
0978| - `dividendsFieldSemantics=ORDINARY_ONLY`。
0979| - `priceBasis=UNKNOWN`。
0980| 
0981| 理论 TOTAL 为 0.98。代码将进入最终确认分支。
0982| 
0983| **期望行为**：依据 §6.3、§6.5 和 §11，D 与 P_prev 是否具有共同价格口径尚未确认时，保留条件性偏差证据，不产生确定性确认。
0984| 
0985| **与 R-09 的关系**：原裁定明确要求的 CONSISTENT 降级已落地。本条针对另一方向的错误确认，单独计为新发现。
0986| 
0987| ---
0988| 
0989| ### N-05 · P0 · 消歧后的文件身份仍可能与第三个原始文件名重合
0990| 
0991| **位置**：`src/worker/audit.worker.ts:116–127,135–147,163–169`；`src/core/evidence.ts:353–361`
0992| 
0993| **触发条件**
0994| 
0995| 三个不同角色的输入文件名中，一组原始名称重复，第三个原始名称恰好等于已生成的角色前缀名称。
0996| 
0997| **本地行为测试**
0998| 
0999| 使用三个不同内容的合成 `WorkerFilePayload`。
1000| 
1001| | 角色 | 原始文件名 | 当前身份 |
1002| |---|---|---|
1003| | prices | `data.csv` | `prices:data.csv` |
1004| | actions | `data.csv` | `actions:data.csv` |
1005| | intraday | `prices:data.csv` | `prices:data.csv` |
1006| 
1007| 检查 manifest 中 fileName 唯一性及每个 RowRef 对应的 SHA-256 数量。
1008| 
1009| 当前生成规则只统计原始名称冲突，最终第一项与第三项仍具有相同身份。
1010| 
1011| **期望行为**：依据 §7.4，每个引用恰好解析到一个 manifest 条目。应在全部身份生成后验证最终唯一性，或使用独立于展示名称的稳定来源身份。
1012| 
1013| **范围说明**：这一边界可以在 Worker 接口层直接验证，文件名在特定操作系统的可选性可能不同。
1014| 
1015| ---
1016| 
1017| ### N-06 · P0 · 非数值整数输入被分类为确定性公式违反
1018| 
1019| **位置**：`src/io/csv.ts:539–548`；`src/core/validate.ts:63–65,120–124`；`src/core/evidence.ts:408–446`
1020| 
1021| **触发条件**
1022| 
1023| volume、split_num、split_den 的文本无法解析成整数。
1024| 
1025| CSV 层将整数格式错误和超长字段分别编码为 INVALID_VOLUME 或 INVALID_SPLIT_RATIO。这两个 code 均位于确定性确认集合。
1026| 
1027| **本地行为测试**
1028| 
1029| 分别输入以下原始值，其他字段保持有效。
1030| 
1031| | 字段 | 合成值 | 当前推导结果 |
1032| |---|---|---|
1033| | volume | `N/A` | CONFIRMED_INCONSISTENCY |
1034| | split_num | `unknown` | CONFIRMED_INCONSISTENCY |
1035| | split_den | 65 位十进制整数 | CONFIRMED_INCONSISTENCY |
1036| 
1037| 这些输入没有形成可以验证正负、方向或比例关系的有效数值。
1038| 
1039| **期望行为**：依据 §6.1、§6.5、§11，格式错误和长度超限应属于输入不足。已成功解析的负量、非正比例及方向错误才属于可以确认的矛盾。
1040| 
1041| **建议**：将整数解析失败归入独立解析 code 或 INVALID_NUMBER，保留验证层的确定性 code。
1042| 
1043| ---
1044| 
1045| ### N-07 · P1 · 缺失金额被隐式当作零，理论累计链仍可能继续
1046| 
1047| **位置**：`src/core/distribution-audit.ts:127–132,170–181,373–374,421–425,765–790`
1048| 
1049| **触发条件**
1050| 
1051| 区间内包含被删现金行或缺失金额，但存在可用的前一日收盘价。
1052| 
1053| `amountOf` 对缺失金额使用零，空合成组求和也得到零。`computable=false` 会约束结论，但构造理论解释和累计链没有使用相同完整性条件。
1054| 
1055| **本地行为测试**
1056| 
1057| 连续三个独立区间，P_prev 均为 100，现金分配金额依次为 2、缺失、3。
1058| 
1059| 理论 TOTAL 链可能形成：
1060| 
1061| | 区间 | 当前推导累计 |
1062| |---|---:|
1063| | 1 | 0.98 |
1064| | 2 | 0.98 |
1065| | 3 | 0.9506 |
1066| 
1067| 第二个区间的未知分配实际被计算为乘数 1。
1068| 
1069| **期望行为**：依据 §6.3、§6.5 及 R-16 裁定，无法计算的理论乘数应为 undefined，后续理论累计保持 undefined。观察链如仍有独立可计算数据，可分别保留。
1070| 
1071| ---
1072| 
1073| ### N-08 · P2 · 拆股替代候选的判定比裁定多一道容差条件
1074| 
1075| **位置**：`src/core/split-audit.ts:156–177`；`src/core/types.ts:104,119–132`
1076| 
1077| **触发条件**
1078| 
1079| 实际记录比例接近冻结候选，但观察值已经超出记录比例容差，同时仍在冻结候选容差内。
1080| 
1081| 当前判断同时要求：
1082| 
1083| 1. 观察值不支持期望比例。
1084| 2. 观察值支持替代候选。
1085| 3. 替代候选本身也不支持期望比例。
1086| 
1087| 第三项超出了协调员原文直接描述的两个判断。
1088| 
1089| **本地行为测试**
1090| 
1091| 使用默认价格容差 8%，记录比例 `21:10`，观察价格比值 `1.9`，冻结候选 `2:1`。
1092| 
1093| - 观察值相对 2.1 的偏差约 9.52%。
1094| - 观察值相对 2.0 的偏差为 5%。
1095| - 2.0 相对 2.1 的偏差约 4.76%。
1096| 
1097| 当前逻辑排除 2.0 候选，保持 SUSPECTED。
1098| 
1099| **期望行为**：依据 §6.1、§6.2 及 R-07 裁定，应明确“另一具体候选”是否要求与记录比例的容差区间分离。现实现更保守，尚未发现该差异产生错误确认，因此计 P2。
1100| 
1101| ---
1102| 
1103| ### N-09 · P1 · Oracle 尚未完整复现 TS 的区间、锚点和断链定义
1104| 
1105| **位置**：`oracle/reference_math.py:49–68,75–89,104–134,151–183,186–198,218–248,267–288,341–344,403`；对应 TS 证据见 §3.3。
1106| 
1107| **本地行为测试**
1108| 
1109| 1. 无记录价格序列 `100 → 50 → 25`，比较合并假设的窗口比值。
1110| 2. 首个分配日期早于所有价格，第二个分配日期具有有效观察区间。
1111| 3. 首区间缺少 AdjClose，但具备前收盘价和现金金额。
1112| 4. INCLUDES 模式下 cash=4.2、capitalGain=3。
1113| 5. 同一证券、同一 exDate 的两笔拆股记录。
1114| 
1115| 上述输入覆盖锚点合并、首区间缺失、独立理论链、字段语义及重复 exDate。
1116| 
1117| **期望行为**：依据 §6.1–§6.4、§11，oracle 应独立计算具有相同数学定义的可对照字段。具体差异见 §3.3。
1118| 
1119| ---
1120| 
1121| ### N-10 · P1 · Demo 与手动导入没有共享最新选择代次
1122| 
1123| **位置**：`src/ui/App.tsx:109–127`；`src/ui/ImportWizard.tsx:102–115,139–142`
1124| 
1125| **触发条件**
1126| 
1127| `loadDemo` 与手动导入并行，二者操作相同角色。
1128| 
1129| 手动导入维护 `loadSeqRef`，Demo 路径直接合并 prices 和 actions，未参与该序号。二者还共用布尔式角色加载状态。
1130| 
1131| **本地行为测试**
1132| 
1133| 使用可控制完成顺序的本地合成 File 读取。
1134| 
1135| 1. 启动 Demo 加载，暂缓其读取完成。
1136| 2. 选择自定义 prices，先完成自定义读取。
1137| 3. 再完成 Demo 读取。
1138| 4. 核对界面文件名及最终 manifest。
1139| 
1140| 当前路径允许较早启动的 Demo 覆盖后选文件。反向顺序还可能提前清除仍在读取的角色标记。
1141| 
1142| **期望行为**：依据 §7.4、§11，所有改变同一角色文件的入口共享代次管理，最后一次选择胜出，运行前所有当前读取均已结束。
1143| 
1144| ---
1145| 
1146| ### N-11 · P2 · 畸形尾随引号可能丢失具体物理行错误归属
1147| 
1148| **位置**：`src/io/csv.ts:81–110,190–218,377–386,411–420`
1149| 
1150| **触发条件**
1151| 
1152| 扫描器将字段中的第一个非转义闭引号视为引用结束，记录解析器在发现闭引号之后存在非分隔符字符时则继续寻找闭引号。
1153| 
1154| 两套状态机可能产生不同记录数量，提前进入 PARSE_STRUCTURE_MISMATCH。
1155| 
1156| **本地行为测试**
1157| 
1158| 使用合成 actions CSV，第一条数据的引号字段闭合后紧跟普通字符，下一物理行是完整有效记录。
1159| 
1160| ```csv
1161| symbol,ex_date,action_type,cash_amount
1162| "AAA"x,2026-03-01,cash_dividend,2
1163| BBB,2026-03-02,cash_dividend,3
1164| ```
1165| 
1166| 检查结果是否保留第 2 行的 INVALID_CSV 及第 3 行的有效记录。
1167| 
1168| 静态推导存在整文件结构错误提前返回的路径，具体引用行可能退化为文件级第 1 行。
1169| 
1170| **期望行为**：依据 §7.4、计划 §0，在可以明确定位畸形记录时，至少应保留其真实起始物理行及具体错误。对于无法可靠恢复的文件，可以拒绝整体解析并报告明确位置。
1171| 
1172| ---
1173| 
1174| ### N-12 · P3 · Findings 显示数量与已渲染数量不一致
1175| 
1176| **位置**：`src/ui/Findings.tsx:48–60,97–102,122–132`
1177| 
1178| **触发条件**
1179| 
1180| 筛选结果大于 250，尚未展开 Show all。
1181| 
1182| 计数显示采用 `visible.length`，实际 DOM 列表使用 `visible.slice(0,250)`。
1183| 
1184| **本地行为测试**
1185| 
1186| 传入 251 条 finding，保持默认筛选及未展开状态。
1187| 
1188| 界面显示 `251 of 251 shown`，实际只存在 250 个 finding 按钮。
1189| 
1190| **期望行为**：依据 §7.4 对报告可检查性的要求，区分匹配条数与实际显示条数，例如 `Showing 250 of 251 matching findings`。该问题不改变审计结论。
1191| 
1192| ---
1193| 
1194| ## 3. 新代码面专项审查
1195| 
1196| ### 3.1 CSV 解析器
1197| 
1198| #### RFC 4180 语义与行为用例
1199| 
1200| 下表以原始 CSV 字段或记录片段描述本地测试。物理换行用转义表示。
1201| 
1202| | 场景 | 合成本地输入 | 静态核对结果 |
1203| |---|---|---|
1204| | 引号内逗号 | `"AAA,BBB"` | 已查无发现。完整保留一个字段。 |
1205| | 双引号转义 | `"A""B"` | 已查无发现。解析为 `A"B`。 |
1206| | 空引用字段 | `""` | 已查无发现。保持空字段。 |
1207| | CRLF | `a,b\r\nc,d` | 已查无发现。记录边界规范化，物理行增加一次。 |
1208| | 混合行尾 | `a,b\r\nc,d\ne,f\rg,h` | 已查无发现。宽松接受 CRLF、LF、CR。 |
1209| | BOM | `\uFEFFsymbol,...` | 已查无发现。文件起始 BOM 被移除。 |
1210| | 引号内换行 | `"A\r\nB",2\r\nC,3` | 已查无发现。引号内 CRLF 保留，下条记录起始物理行为 3。 |
1211| | 尾随空行 | `a,b\n\n` | 已查无发现。扫描留存物理行，业务解析跳过空白记录。 |
1212| | 尾随分隔符 | `a,b,` | 已查无发现。保留第三个空字段。 |
1213| | 超长十进制 | 65 字符数字 | 已查无发现。受 C-03 数值长度约束。 |
1214| | 未闭合引号 | 最后一条记录 `"AAA,2` | 已查无发现。记录解析产生 unterminated 错误，并有起始记录索引。 |
1215| | 畸形尾随引号 | `"AAA"x,2` 后接有效行 | 有发现，见 N-11。 |
1216| | 未引用字段内裸引号 | `AA"A,2` | 与严格 RFC 4180 有差异，按 C-02 裁定保留字面引号。 |
1217| 
1218| **代码依据**：CSV:60–115、123–130、182–250、353–386、459–481、520–548。
1219| 
1220| **与严格 RFC 4180 的差异**
1221| 
1222| - 接受单独 LF、CR 行尾。
1223| - 接受未引用字段内部的字面双引号。
1224| - 业务层对字段执行 trim，并忽略所有单元格均为空白的记录。
1225| - 文件起始 BOM 作为编码兼容处理移除。
1226| 
1227| 以上属于明确的兼容性行为或上层业务规则，不应对外宣称完全严格的 RFC 4180 校验。
1228| 
1229| 超长普通文本字段未发现损坏其字段内容或物理行归属的直接证据。解析器仍主要依靠文件总字节上限约束普通文本字段。本轮没有实测内存或吞吐量，也没有执行旧版 PapaParse 的差分测试，无法证明全部历史行为等价。
1230| 
1231| ### 3.2 Findings 分页及选择
1232| 
1233| **位置**：`src/ui/Findings.tsx:20–60,97–132`
1234| 
1235| | 检查项 | 结论 |
1236| |---|---|
1237| | 初始渲染 | 已查无发现。最多渲染 250 条。 |
1238| | 筛选重置 | 已查无发现。四种筛选及 findings 变化触发 `setExpanded(false)`。 |
1239| | 第 251 条选中 | 已查无发现。索引 `>=250` 触发自动展开。 |
1240| | 已展开后改变筛选 | 已查无发现。先复位，若选中项仍位于首屏之外，后续 effect 可重新展开。 |
1241| | 筛选排除已选项 | 不强制修改筛选条件，自动展开不会使已被筛除的 finding 重新出现。 |
1242| | Show all 可达性 | 已查无发现。使用真实 button，结果超过 250 时提供展开入口。 |
1243| | 显示计数 | N-12。 |
1244| | Show all 性能 | 未实测。展开后全量渲染，复杂度随匹配 finding 数量增长。 |
1245| 
1246| 这里实际采用“首批 250 条 + 全部展开”，没有独立的第二页、上一页或下一页。展开使页外选择项进入 DOM，但代码中未见自动滚动到选中行的处理，因此本轮仅确认其可渲染性。
1247| 
1248| ### 3.3 Oracle 独立重算与 TS 数学定义
1249| 
1250| | 数学定义 | TS | Oracle | 裁定 |
1251| |---|---|---|---|
1252| | 拆股因子 `r`、`1/r` | SPL:22–37 | ORA:112–123 | 对齐 |
1253| | 分 symbol 累计拆股 | SPL:27–37，调用方分组 | ORA:99–123、140–148 | `cumulativeBySymbol` 对齐，兼容顶层字段仍跨 symbol 连乘 |
1254| | 相邻不同 exDate 截断窗口 | SPL:67–80、329–344 | ORA:57–68、104–134 | 一般情况对齐 |
1255| | 同日多拆股窗口 | TS 对日期去重 | Oracle 逐记录追加日期 | 不对齐，Oracle 可能产生空窗口 |
1256| | 空窗口及零成交量 | TS 使用 undefined 和降级 | ORA:49–55、75–89 直接取中位数和除法 | 不对齐 |
1257| | 冻结候选的中位数评分 | SPL:364 起、552–565 | ORA:167–174 | 单一正常跳变基本对齐 |
1258| | 跳变锚点选择 | SPL:439–459、693–745 | ORA:151–167 | 不对齐，Oracle 仅保留全局最大单日跳变 |
1259| | 相邻锚点合并 | SPL:542–577、739–742 | ORA:151–183 | 不对齐 |
1260| | 同时存在记录及无记录跳变 | SPL:693–745 | ORA:403 | 不对齐，只要存在拆股记录就关闭整个 jump 结果 |
1261| | 分配区间聚类 | DIST:729–744 | ORA:217–228 | 对有效唯一价格日期对齐 |
1262| | 同区间事件乘数连乘 | DIST:176–181 | ORA:272–280 | 对齐 |
1263| | 拆股因子剥离 | DIST:400–417 | ORA:254–261 | 对齐 |
1264| | INCLUDES 派生普通金额 | DIST:348–367 | ORA:186–198、267–279 | 不对齐，Oracle 固定以现金字段作为普通金额 |
1265| | 缺少 prevRow/exRow | DIST:735–744、765–790 | ORA:220–223 | 不对齐，Oracle 直接跳过区间 |
1266| | 缺少 AdjClose | TS 观察链与理论链分别计算 | ORA:245–248 | 不对齐，Oracle 将全部链置空 |
1267| | 已断链不重启 | DIST:772–783 | ORA:282–288 | 对已建立的 null/undefined 状态基本对齐 |
1268| | 时间戳精度 | SES:82–104，纳秒尺度 | ORA:341–344，Python datetime 微秒尺度 | 微秒以上精度不对齐 |
1269| 
1270| **关键结论**：R-18 已有显著改善，但独立 oracle 仍不足以覆盖本次实际发现的组合边界。
1271| 
1272| 尤其应增加以下最小对照：
1273| 
1274| - `100 → 50 → 25` 的组合跳变。
1275| - 首个分配无前收盘价，随后出现完整区间。
1276| - AdjClose 缺失而理论金额完整。
1277| - `INCLUDES_CAPITAL_GAINS` 下普通金额与 TOTAL 的差异。
1278| - 相同毫秒、相同微秒、不同纳秒的两条 bar。
1279| 
1280| ### 3.4 droppedRows、文件身份及联合区间
1281| 
1282| #### droppedRows
1283| 
1284| | 场景 | 结果 |
1285| |---|---|
1286| | 解析阶段丢弃正常可定位行 | 已查无发现，CSV:446–480。 |
1287| | 验证阶段丢弃正常可定位行 | 已查无发现，WRK:48–68、179–190。 |
1288| | symbol 和日期均可提取 | 正常按键归组。 |
1289| | symbol 真正为 undefined | SES:450–460、DIST:720–727 存在保守传播。 |
1290| | 日期真正为 undefined | 已知 symbol 时覆盖该证券已有组。 |
1291| | 字符串符合日期形状但日历无效 | N-02。 |
1292| | 映射的 symbol 为空且配置 defaultSymbol | N-02。 |
1293| | 全部现金行删除 | 会建立合成组，证据引用存在 N-03。 |
1294| | 同观察区间其他日期删除 | N-01。 |
1295| | 缺失金额后的累计 | N-07。 |
1296| 
1297| 另需注意，`DIST:706–707` 只接纳 actionType 未提供或属于已知现金类型的被删行。无法识别的非空 action_type 会进入验证错误，但不直接进入现金分配的保守传播。建议在后续验收明确这种记录是否属于潜在现金事件，避免依靠猜测补充业务语义。
1298| 
1299| #### 文件身份
1300| 
1301| 一般的 `prices.csv` 与同名 `actions.csv` 已正确使用角色前缀。无冲突名称保持原名，Overview 展示 manifest 身份，lookupIssueRow 按来源文件和物理行定位。
1302| 
1303| 同角色多文件在当前 UI 中没有独立槽位。Worker 接口的 `findFile` 使用 `.find`，重复角色时只选择第一份，这一行为不能等同于支持同角色多文件。
1304| 
1305| 最终名称的全局唯一性存在 N-05。
1306| 
1307| #### 联合区间及累计链
1308| 
1309| 完整输入的算术路径已查无发现。例如：
1310| 
1311| | 区间 | 分配金额 | 前收盘价 | 理论 TOTAL | 累计 TOTAL |
1312| |---|---|---:|---:|---:|
1313| | A | 2、3，两个 exDate | 100 | `0.98×0.97=0.9506` | 0.9506 |
1314| | B | 1 | 100 | 0.99 | 0.941094 |
1315| | C | 4 | 100 | 0.96 | 0.90345024 |
1316| 
1317| DIST:470–484 为联合区间生成逐日期金额及乘数证据。DIST:771–790 每个区间选择一个代表更新累计，并将累计结果复制给区间内各检查，完整输入下没有重复连乘。
1318| 
1319| 不完整输入存在 N-01、N-07。
1320| 
1321| ### 3.5 AA-01–AA-08 回归与确定性
1322| 
1323| #### Fixture 精确断言
1324| 
1325| 逐项核对 `tests/unit/audit.test.ts:75–126` 与八份 `fixture.json` 的 expectedStatus。
1326| 
1327| | Fixture | 精确期望多重集 | expectedStatus | 核对 |
1328| |---|---|---|---|
1329| | AA-01 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
1330| | AA-02 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
1331| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
1332| | AA-04 | `DISTRIBUTION:CONSISTENT` ×1 | CONSISTENT | 一致 |
1333| | AA-05 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
1334| | AA-06 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
1335| | AA-07 | `SESSION:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
1336| | AA-08 | `SESSION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
1337| 
1338| **已查无发现。** 精确数组比较会排除额外 finding、重复 finding 和类别错误。独立确认数量断言进一步覆盖错误 CONFIRMED。
1339| 
1340| 这是测试断言与 fixture 期望的静态一致性结论。本轮没有重新生成八份审计结果。
1341| 
1342| #### 字节确定性
1343| 
1344| **已查无发现，前提是输入、配置与 createdAt 完全相同。**
1345| 
1346| - `src/core/audit.ts:55–73` 固定类别、symbol、事件日期、首行引用、code 和 hypothesis 排序。
1347| - `src/core/audit.ts:117–120,150–158` 对 manifest 排序，并在 finding 排序后分配 ID。
1348| - `src/io/export.ts:47–114` 显式构造序列化键及可选字段，最后使用固定缩进 JSON.stringify。
1349| - `tests/unit/audit.test.ts:198–214` 覆盖相同 createdAt 的字节一致性及仅改变 createdAt 的差异。
1350| - `tests/unit/export-render.test.ts:225` 覆盖同一报告的重复渲染。
1351| 
1352| Worker 在 `src/worker/audit.worker.ts:193–194` 使用当前时间，因此两个独立实际运行的 JSON 不保证包含完全相同的时间戳。核心函数的确定性契约仍然成立。
1353| 
1354| #### R-25 性能门禁的剩余证明范围
1355| 
1356| 协调员指定的检查已经补齐，但要区分两个数量：
1357| 
1358| - CSV:390–396 的 `dataRowCount` 是非空原始数据记录数量。
1359| - WRK:163–169 将该数量写入 manifest。
1360| - WRK:175–178 交给审计的则是验证通过后的行集合。
1361| 
1362| 因此精确 manifest 行数能证明输入规模；单独依靠它仍无法证明 250,000 行全部进入聚合。建议下一轮增加有效记录数或合成数据的精确日成交量断言。
1363| 
1364| 本轮没有进行性能计时。FIX_REPORT 所记载的 6873ms 是上一轮最低一次测量值。
1365| 
1366| ### 3.6 时间戳纳秒与 UTC 偏移
1367| 
1368| **位置**：CSV:42、582–593；SES:65、82–104。
1369| 
1370| | 合成输入 | 预期 | 静态核对 |
1371| |---|---|---|
1372| | `2026-03-09T09:30:00.000000001-04:00` 与 `2026-03-09T13:30:00.000000001Z` | 同一时刻，按来源行稳定排序 | 已查无发现 |
1373| | `2026-03-09T09:30:00-05:00` 与 `2026-03-09T14:30:00Z` | 同一时刻 | 已查无发现 |
1374| | `2026-03-09T19:15:00+05:45` 与 `2026-03-09T13:30:00Z` | 同一时刻 | 已查无发现 |
1375| | `.000000001Z` 与 `.000000002Z` | 前者更早 | 已查无发现，剩余六位字符串保留纳秒差异 |
1376| | `.1Z` 与 `.100000000Z` | 同一时刻 | 已查无发现 |
1377| | `2026-03-09T13:30:00` | 缺少 offset，拒绝 | 已查无发现，TIMESTAMP_MISSING_OFFSET |
1378| | `2026-03-09T23:59:60Z` | 不可解析时拒绝 | 依赖 Date.parse，通常进入 INVALID_TIMESTAMP |
1379| | 超过九位小数 | 纳秒之后的精度不参与比较 | 精度边界，当前正则允许更长小数 |
1380| 
1381| 偏移处理使用整个 timestamp 计算实际毫秒，再比较同一毫秒内剩余的小数位。分钟级偏移和负偏移不会改变小数秒的相对顺序。
1382| 
1383| TS 与 Python oracle 在第七至第九位小数上存在精度差异，已计入 N-09。不同浏览器的 Date.parse 实际兼容性本轮未运行验证。
1384| 
1385| ## 4. R-14 全量 issue code 核对
1386| 
1387| 检索范围为 CSV 解析和验证中的实际 issue 产生点，以及 EVD:408–446 的映射集合。
1388| 
1389| 共核对 **30 个 ValidationIssue code**，其中 7 个确定性错误、21 个输入不足错误、2 个警告。另有两个 droppedRows 内部后备标记，单独列出。
1390| 
1391| ### 4.1 CONFIRMED_INCONSISTENCY
1392| 
1393| | Code | 产生位置 | 核对结论 |
1394| |---|---|---|
1395| | INVALID_OHLC | VAL:35 | 正确 |
1396| | DUPLICATE_SYMBOL_DATE | VAL:77 | 正确 |
1397| | NON_POSITIVE_PRICE | VAL:29、67 | 正确 |
1398| | INVALID_VOLUME | CSV:545；VAL:64、170 | **混合语义，见 N-06** |
1399| | INVALID_CASH_AMOUNT | VAL:136 | 正确 |
1400| | INVALID_SPLIT_RATIO | CSV:545；VAL:123 | **混合语义，见 N-06** |
1401| | CURRENCY_CONFLICT | VAL:83 | 正确 |
1402| 
1403| ### 4.2 INDETERMINATE
1404| 
1405| | Code | 产生位置 | 核对结论 |
1406| |---|---|---|
1407| | AMBIGUOUS_STRUCTURE | CSV:305、339、344 | 正确 |
1408| | EMPTY_FILE | CSV:373、381 | 正确 |
1409| | FILE_TOO_LARGE | CSV:279 | 正确 |
1410| | INVALID_CSV | CSV:415、466 | 正确 |
1411| | INVALID_DATE | CSV:562 | 正确 |
1412| | INVALID_NUMBER | CSV:536 | 正确 |
1413| | INVALID_SESSION_LABEL | CSV:576 | 正确 |
1414| | INVALID_TIMESTAMP | CSV:589 | 正确 |
1415| | INVALID_UTF8 | CSV:665 | 正确 |
1416| | MISSING_ACTION_FIELD | VAL:115、118、134 | 正确 |
1417| | MISSING_REQUIRED_COLUMN | CSV:319、328、330 | 正确 |
1418| | MISSING_SYMBOL | CSV:321、332、517 | 正确 |
1419| | MISSING_VALUE | CSV:510 | 正确 |
1420| | MULTI_LAYER_HEADER | CSV:400 | 正确 |
1421| | PARSE_STRUCTURE_MISMATCH | CSV:385 | 正确 |
1422| | RAGGED_ROW | CSV:471 | 正确 |
1423| | SESSION_LABEL_MISSING | CSV:569 | 正确 |
1424| | TIMESTAMP_MISSING_OFFSET | CSV:587 | 正确 |
1425| | TOO_MANY_ROWS | CSV:404；VAL:43、105、161 | 正确 |
1426| | TOO_MANY_SYMBOLS | VAL:48 | 正确 |
1427| | UNKNOWN_ACTION_TYPE | CSV:576 | 正确 |
1428| 
1429| ### 4.3 WARNING → SUSPECTED_ANOMALY
1430| 
1431| | Code | 产生位置 | 核对结论 |
1432| |---|---|---|
1433| | UNKNOWN_COLUMN | CSV:427 | 正确，警告路径 |
1434| | UNEXPECTED_FIELD | VAL:128、141、147 | 正确，警告路径 |
1435| 
1436| ### 4.4 内部后备标记
1437| 
1438| | Code | 位置 | 性质 |
1439| |---|---|---|
1440| | PARSE_DROPPED | CSV:480 | droppedRows 后备原因 |
1441| | VALIDATION_DROPPED | WRK:63 | droppedRows 后备原因 |
1442| 
1443| 这两个标记没有直接作为新增 ValidationIssue 发出，因此不属于遗漏的 ERROR 枚举。
1444| 
1445| `validationStatusForIssue` 只对确定性集合进行正向检查，其余 ERROR 默认 INDETERMINATE。显式输入不足集合主要用于文档化和覆盖检查。
1446| 
1447| **最终裁定**：未发现实际发出的 ERROR code 漏列。发现两个 code 的解析端与验证端语义冲突，直接影响错误确认数量，R-14 不能判完全修复。
1448| 
1449| ## 5. 总评与发布门禁
1450| 
1451| ### 5.1 按指定规则计数
1452| 
1453| Round 1 的 PARTIALLY_FIXED 按原严重度计入，新发现按本轮严重度计入。
1454| 
1455| | 来源 | P0 | P1 | P2 | P3 |
1456| |---|---:|---:|---:|---:|
1457| | Round 1 未完全修复 | 2 | 4 | 0 | 0 |
1458| | 本轮新发现 | 5 | 4 | 2 | 1 |
1459| | **合计** | **7** | **8** | **2** | **1** |
1460| 
1461| 具体对应如下。
1462| 
1463| - 旧 P0：R-04、R-05。
1464| - 旧 P1：R-11、R-14、R-18、R-21。
1465| - 新 P0：N-01、N-02、N-04、N-05、N-06。
1466| - 新 P1：N-03、N-07、N-09、N-10。
1467| - 新 P2：N-08、N-11。
1468| - 新 P3：N-12。
1469| 
1470| 以上为用户指定的逐 ID 门禁计数。旧项和新项之间存在共同根因，例如 R-11 与 N-05、R-14 与 N-06、R-18 与 N-09，不能将合计数理解为完全独立的根因数量。
1471| 
1472| ### 5.2 修复优先级建议
1473| 
1474| | 顺序 | 工作 | 关联发现 |
1475| |---|---|---|
1476| | 1 | 统一无法归属行的识别及区间级传播 | R-04、R-05、N-01、N-02 |
1477| | 2 | 将价格口径约束扩展至分配确认分支，区分解析失败和公式违反 | R-14、N-04、N-06 |
1478| | 3 | 保证最终文件身份唯一及合成组证据完整 | R-11、N-03、N-05 |
1479| | 4 | 让缺失理论金额真正中断累计链 | N-07 |
1480| | 5 | 补齐 oracle 独立重算、边界对照和 Demo 竞态 | R-18、R-21、N-09、N-10 |
1481| | 6 | 完善候选边界、CSV 错误归属和显示计数 | N-08、N-11、N-12 |
1482| 
1483| ### 5.3 冻结裁定
1484| 
1485| **NO-GO。**
1486| 
1487| 当前尚未满足 `00_control/BUILD_LOG.md` 中的 P0/P1 清零要求。最重要的阻断因素是输入不完整时仍可能输出 CONSISTENT 或 CONFIRMED_INCONSISTENCY，以及文件身份无法保证全局唯一。
1488| 
1489| 上一轮 224 个单测、16 个 E2E 通过的记录与本轮结论并不矛盾。已有测试大部分覆盖单一缺陷复现，本轮主要发现集中在多项修复同时作用的组合场景。
1490| 
1491| ## 6. 实际读取文件声明
1492| 
1493| 以下列出本轮实际读取或检索过内容的文件。部分文件按相关函数、行区间、断言和关键词定向读取，未将其表述为逐字全文审阅。
1494| 
1495| ### 6.1 控制与审查材料
1496| 
1497| - `05_code_review/REVIEW_REPORT.md`
1498| - `05_code_review/FIX_REPORT.md`
1499| - `00_control/BUILD_LOG.md`，T013 协调员裁定及修复合并末节
1500| 
1501| ### 6.2 产品源码及配置
1502| 
1503| - `src/core/audit.ts`
1504| - `src/core/decimal.ts`
1505| - `src/core/distribution-audit.ts`
1506| - `src/core/evidence.ts`
1507| - `src/core/session-audit.ts`
1508| - `src/core/split-audit.ts`
1509| - `src/core/types.ts`
1510| - `src/core/validate.ts`
1511| - `src/io/csv.ts`
1512| - `src/io/export.ts`
1513| - `src/worker/audit.worker.ts`
1514| - `src/ui/App.tsx`
1515| - `src/ui/ImportWizard.tsx`
1516| - `src/ui/Findings.tsx`
1517| - `src/ui/Overview.tsx`
1518| - `src/ui/Timeline.tsx`
1519| - `vite.config.ts`
1520| 
1521| ### 6.3 Oracle 与验收脚本
1522| 
1523| - `oracle/reference_math.py`
1524| - `scripts/gen-perf-data.mjs`
1525| - `scripts/verify-privacy.mjs`
1526| 
1527| ### 6.4 Round 1 回归用例
1528| 
1529| - `tests/unit/repro-csv-quote-scan.test.ts`
1530| - `tests/unit/repro-decimal-exponent.test.ts`
1531| - `tests/unit/repro-distribution-weekend.test.ts`
1532| - `tests/unit/repro-export-guard.test.ts`
1533| - `tests/unit/repro-export-matrix.test.ts`
1534| - `tests/unit/repro-hypothesis-duplicates.test.ts`
1535| - `tests/unit/repro-r01-r13-r15-splits.test.ts`
1536| - `tests/unit/repro-r02-r03-r05-r06-distributions.test.ts`
1537| - `tests/unit/repro-r04-r08-r10-r17-sessions.test.ts`
1538| - `tests/unit/repro-r11-r12-r14-traceability.test.ts`
1539| - `tests/unit/repro-r22-r23-r24-input.test.ts`
1540| - `tests/unit/repro-split-rally.test.ts`
1541| 
1542| ### 6.5 其他测试及 fixture
1543| 
1544| - `tests/unit/audit.test.ts`
1545| - `tests/unit/csv-parse.test.ts`
1546| - `tests/unit/distribution-audit.test.ts`
1547| - `tests/unit/export-render.test.ts`
1548| - `tests/unit/fixture-helpers.ts`
1549| - `tests/unit/oracle-parity.test.ts`
1550| - `tests/unit/session-audit.test.ts`
1551| - `tests/unit/split-audit.test.ts`
1552| - `tests/unit/split-hypothesis.test.ts`
1553| - `tests/unit/worker.test.ts`
1554| - `tests/e2e/audit-flow.spec.ts`
1555| - `tests/privacy/network.spec.ts`
1556| - `tests/privacy/perf.spec.ts`
1557| - `tests/privacy/storage.spec.ts`
1558| - `tests/fixtures/AA-01/fixture.json` 至 `tests/fixtures/AA-08/fixture.json` 的 expectedStatus 字段
1559| 
1560| ### 6.6 审查限制
1561| 
1562| - 本轮基于源码静态推导，未执行单测、E2E、oracle、生产构建或性能测试。
1563| - 未逐一重新审阅八份 fixture 的全部原始数据和手写 derivation。
1564| - 未对旧版 PapaParse 实施运行时差分验证。
1565| - 未实际验证浏览器异步调度、浏览器间 Date.parse 差异及 Show all 的渲染耗时。
1566| - 未对第三方依赖开展逐行审查。
1567| - 未开展新的安全漏洞挖掘。
1568| - 全程未对仓库执行写入、删除、提交或外部请求。
1569| 
1570| **最终结论：24 项 FIXED，6 项 PARTIALLY_FIXED，新增 12 项发现。发布冻结条件尚未满足。**
````

## evidence/review/astra_final_round3.md
SHA-256: 6b64299a539039743fa56346ace9e2ca6499a83cce156d5c380413da668a5a47
Bytes: 46272
Lines: 1011

````text
0001| # P048 ActionAudit — T013 Round 3 定向复审报告
0002| 
0003| **被审提交：`b6946c5`｜结论：NO-GO，暂不可进入 T014 发布冻结。**
0004| 
0005| 本轮复审确认 fix-2 已解决多数原始复现问题，但组合输入仍能产生错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。尤其是多字段 CSV 错误、未终止引号吞并后续记录，以及被删日线未传播至 session 检查。
0006| 
0007| | 项目 | 结果 |
0008| |---|---:|
0009| | 复审条目 | 21 |
0010| | FIXED | 16 |
0011| | PARTIALLY_FIXED | 5 |
0012| | NOT_FIXED | 0 |
0013| | 新发现 P0 | 3 |
0014| | 新发现 P1 | 2 |
0015| | 新发现 P2 | 2 |
0016| | 新发现 P3 | 0 |
0017| | 单元测试 | **262/262 通过** |
0018| 
0019| 本轮使用本地源码、合成 CSV、实际 `handleAuditRequest` Worker 处理函数及独立 Python oracle。额外复现脚本仅存放在 `/tmp`，未修改仓库受版本控制的文件。首次单测因沙箱限制无法启动 Python，解除该执行限制后完整复跑通过。
0020| 
0021| 冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0。浏览器 E2E 和性能门禁本轮进行了源码与断言复查，未重新计时运行。
0022| 
0023| 另有一处术语差异：实际冻结规格 §6.5 和代码使用 `SUSPECTED_ANOMALY`，下文简称 SUSPECTED。
0024| 
0025| ---
0026| 
0027| # 1. 逐条裁定表
0028| 
0029| 为缩短表格，以下文件使用简写，行号均针对 `b6946c5`。
0030| 
0031| | 简写 | 实际文件 |
0032| |---|---|
0033| | CSV | `src/io/csv.ts` |
0034| | W | `src/worker/audit.worker.ts` |
0035| | A | `src/core/audit.ts` |
0036| | S | `src/core/split-audit.ts` |
0037| | D | `src/core/distribution-audit.ts` |
0038| | T | `src/core/session-audit.ts` |
0039| | V | `src/core/validate.ts` |
0040| | E | `src/core/evidence.ts` |
0041| | O | `oracle/reference_math.py` |
0042| | RD | `tests/unit/repro-r2-dropped.test.ts` |
0043| | RS | `tests/unit/repro-r2-status.test.ts` |
0044| | RC | `tests/unit/repro-r2-csv.test.ts` |
0045| | OP | `tests/unit/oracle-parity.test.ts` |
0046| | E2E | `tests/e2e/audit-flow.spec.ts` |
0047| 
0048| 测试名称较长的，以文件行号及可唯一定位的用例名称前缀标识。
0049| 
0050| ## 1.1 Round 1 遗留六项
0051| 
0052| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0053| |---|---|---|---|---|
0054| | R-04 | **PARTIALLY_FIXED** | CSV:435–479；W:183–188；T:209–220、455–465 | `repro-r04-r08-r10-r17-sessions.test.ts:47` `session is not consistent when a same-day bar has no label`；RD:81、105。部分有效，主要断言非一致 | 直接缺标签、非法日历日期、空 symbol 已修复，但多畸形字段和吞行仍可绕过保守归属，见 M-01、M-02。 |
0055| | R-05 | **PARTIALLY_FIXED** | D:358–359、403–404、799–852、885–891 | RD:55 `both interval members downgrade...`、129 `report shape stays valid...`、210 `distribution is not CONSISTENT...`。覆盖原始路径，但未精确验证全部成员和引用 | 已实现区间传播及合成组，但多个畸形字段仍可能造成错误行动归属，且缺 symbol、日期可靠时存在区间外误降级。 |
0056| | R-11 | **FIXED** | W:125–149、166–173；E:376–397 | `repro-r11-r12-r14-traceability.test.ts:45` `every row ref resolves to exactly one manifest hash`；RS:108、136。有效 | Worker 全部 sourceFile 使用角色身份，manifest 保留原名。额外实测三文件同名和冒号字面名均唯一解析。 |
0057| | R-14 | **FIXED** | CSV:566–581；V:63–65、121–124；E:412–470 | `validation-codes.test.ts:34、47、56`，RS:158、170、186。有效 | 输入解析失败与已解析的域矛盾分级分离，码集互斥且有陈旧码检查。负数 CSV 的词法分类另见观察说明。 |
0058| | R-18 | **FIXED** | O:161–208、220–308、310–347、360–445 | OP:174、195、225、280 四项现算测试。有效但覆盖范围有限 | R2 指定的锚点、INCLUDES、断链、同日多拆股四个数学差异已对齐。未证明完整解析及 droppedRows 等价。 |
0059| | R-21 | **FIXED** | `src/ui/App.tsx:56–86、132–156、271、294`；`ImportWizard.tsx:110–119、133–139` | E2E:234 flow 10、258 flow 11。有真实时序断言，但双向并发覆盖不足 | demo 和手动导入已共享每角色代次，过期读取不得提交或清除新代次加载状态。 |
0060| 
0061| ## 1.2 Round 2 新发现十五项
0062| 
0063| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0064| |---|---|---|---|---|
0065| | N-01 | **FIXED** | D:824–841、885–891 | RD:55 `both interval members downgrade when one member amount is missing`。偏弱 | 区间内归并去重后传给每个成员。本轮实测两个成员均 INDETERMINATE 且引用同一被删行；原测试只要求结果非空且均非一致。 |
0066| | N-02 | **PARTIALLY_FIXED** | CSV:435–456、467–479；T:455–465 | RD:81 `a 2026-02-30 intraday row...`、105 `the dropped row is not silently attributed...`。部分有效 | R2 两个原始输入已修复，多个错误字段仍会错误保留猜测出的身份，见 M-01。 |
0067| | N-03 | **FIXED** | D:358–359、478–489；E:275、280 | RD:129 `report shape stays valid when every cash row of a date was dropped`。有效但不充分 | 合成组有被删记录引用，报告结构有效。本轮另验证实际 actions 行号。 |
0068| | N-04 | **FIXED** | D:300–335 | RS:58 `double-count match does not CONFIRM...`、84 `a plain mismatch also downgrades...`。有效 | 三个确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED，匹配时保持 INDETERMINATE。 |
0069| | N-05 | **FIXED** | W:118–149、164–173；E:376–397 | RS:108 `every RowRef resolves to exactly one manifest entry...`、136 `identities stay unique...`。强 | 直接检验身份集合唯一及全部 RowRef 恰映射一个 manifest 条目，符合 §7.4。 |
0070| | N-06 | **FIXED** | CSV:40、566–581；V:121–124；E:438–447 | RS:158 `volume "N/A"...`、170 `split_num "unknown"...`、186 `a parsed but misdirected split ratio...`。有效 | 非数值和超长整数均进入 INVALID_NUMBER，已解析的反向比例仍确认矛盾。 |
0071| | N-07 | **FIXED** | D:179–189、403–404、459–461、917–933 | RD:153 `theoretical cumulative stays undefined...`、397 `the observed chain continues...`。强 | 缺失金额使理论乘数及后续累计保持 undefined，观察链独立。 |
0072| | N-08 | **FIXED** | S:151–177 | RS:204 `recorded 21:10 with observed 1.9...`、223 `a separated alternative still confirms...`。强 | 已按协调员修订的三条件标准同时验证阴性及阳性。 |
0073| | N-09 | **FIXED** | O:175–194、243–308、310–347、415–445 | OP:174、195、225、280。有效 | Python 独立计算四种原始差异，当前 parity 全过。 |
0074| | N-10 | **FIXED** | `App.tsx:70–86、139–154`；`ImportWizard.tsx:112–118、134` | E2E:258 `flow 11: demo load and manual pick share the load generation...`。部分有效 | 代码代次守卫成立。flow 11 第二次 demo 在手动读取完成后启动，未真正覆盖相反方向并发。 |
0075| | N-11 | **PARTIALLY_FIXED** | CSV:120–214、446–456、489–495 | RC:50、60、75、98、109、129、137。部分有效 | 尾随畸形引号恢复已修复。未终止引号仍可能吞后续有效行，单行多个错误也仅保存首个错误。 |
0076| | N-12 | **FIXED** | `src/ui/Findings.tsx:52、100` | E2E:293 `flow 12: findings count matches the rendered rows beyond one page`。有效 | 数量同时区分 rendered、matching、total，测试验证 250/251 和展开结果。 |
0077| | N-13 | **FIXED** | D:449–460、585–594、686–692、844–852 | RD:182 `distribution is not CONFIRMED...`、325 `downgrades the recorded split check...`。部分有效 | 区间内删除拆股使剥离因子不可计算，实际返回 INDETERMINATE。原始分配测试只要求非确认。 |
0078| | N-14 | **PARTIALLY_FIXED** | D:799–803；S:240–248；CSV:446–462 | RD:210 `distribution is not CONSISTENT when a same-date row of unknown type was dropped`。偏弱 | 普通拼写错误已覆盖两个检查通道，但畸形 action_type 作为第二个错误字段时可被错误认作已知现金类型，见 M-01。 |
0079| | N-15 | **FIXED** | W:196–203；S:200–211、233–239、417、798–820；D:469–471、857–865 | RD:235、262、284、303、374。有效，首个用例偏弱 | R2 指定的拆股与分配传播已经实现，满窗、短窗、区间隔离及双向降级实测正确。日线到 session 的遗漏单列 M-03。 |
0080| 
0081| **裁定口径：** 对原始缺陷已经修复、但新增独立检查通道遗漏的情况，保留原条目 FIXED 并新增 M 项。对于同一个归属或错误恢复契约仍存在直接反例的条目，判 PARTIALLY_FIXED。
0082| 
0083| ## 1.3 FIX2_REPORT §5 五项偏离复核
0084| 
0085| | 偏离 | 裁定 | 代码与理由 |
0086| |---|---|---|
0087| | ① 未识别类型扩大至拆股窗口 | **接受，有实现例外** | S:240–248 排除已知现金类，将其余可能含拆股的记录按窗口保守传播。S:188–192、417 保证只降不升。正常未知字符串路径正确，但多错误字段使类型被错误恢复，见 M-01。 |
0088| | ② 理论链断裂扩展至货币冲突、派生负值 | **接受** | D:397–410、459–461、921–925；O:415–438。输入单位冲突或普通金额为负时无法建立可信乘数，断链符合 §6.3、§6.5。 |
0089| | ③ tokenizer 错误字段不得用于归属 | **原则接受，实现不完整** | CSV:167–180 使用 `error ??=`，CSV:450–456 只排除单个 fieldIndex。多字段错误和未终止引号存在 M-01、M-02。 |
0090| | ④ 分配价格覆盖包含两端点 | **接受** | D:857–865。与端点同日的被删价格可能竞争端点，实测重复日期同时触发 VALIDATION 及分配降级。行动日期仍应采用开闭区间。 |
0091| | ⑤ 移除 PARSE_STRUCTURE_MISMATCH | **接受** | CSV:120–214、379；E:438–452；`validation-codes.test.ts:34–54`。单 tokenizer 后无需双扫描一致性错误码，现有码集检查通过。 |
0092| 
0093| 五项偏离中，**第三项的实际实现产生了新的 P0 反例**。
0094| 
0095| ---
0096| 
0097| # 2. droppedRows 传播矩阵抽查
0098| 
0099| ## 2.1 测试方法
0100| 
0101| 直接调用 `src/worker/audit.worker.ts` 导出的 `handleAuditRequest`，传入 UTF-8 CSV 字节，检查 RESULT 中的 findings、状态、counterEvidence、missingEvidence、manifest 和 RowRef。
0102| 
0103| 测试配置：
0104| 
0105| ```text
0106| priceBasis              UNADJUSTED
0107| volumeBasis             UNADJUSTED
0108| adjCloseSemantics       TOTAL_RETURN_ADJUSTED
0109| dividendsFieldSemantics ORDINARY_ONLY
0110| ```
0111| 
0112| 基础数据为 X，日期 2026-03-05 至 2026-03-14：
0113| 
0114| ```csv
0115| symbol,date,open,high,low,close,adj_close,volume
0116| X,2026-03-09,100,100,100,100,98,1
0117| X,2026-03-10,50,50,50,50,50,2
0118| ```
0119| 
0120| 03-05～09 每日使用首行数值，03-10～14 每日使用第二行数值，构成拆股前后各五行。
0121| 
0122| 基础行动：
0123| 
0124| ```csv
0125| symbol,ex_date,action_type,cash_amount,split_num,split_den
0126| X,2026-03-10,stock_split,,2,1
0127| X,2026-03-10,cash_dividend,2,,
0128| ```
0129| 
0130| 基础 intraday：
0131| 
0132| ```csv
0133| symbol,session_date,timestamp,session,open,high,low,close,volume
0134| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0135| ```
0136| 
0137| 基础结果为 SPLIT CONSISTENT、DISTRIBUTION CONFIRMED、SESSION CONSISTENT。刻意保留一个分配不匹配，便于检查 CONFIRMED 的降级方向。移除拆股行动后，分配基线为 CONSISTENT，跳变假设为 SUSPECTED。
0138| 
0139| 下表使用：
0140| 
0141| - **C** = CONSISTENT
0142| - **I** = INDETERMINATE
0143| - **S** = SUSPECTED_ANOMALY
0144| - **F** = CONFIRMED_INCONSISTENCY
0145| - `p12`、`a4`、`i3` 分别表示 prices 第 12 行、actions 第 4 行、intraday 第 3 行。实际 RowRef 包含完整角色身份。
0146| 
0147| ## 2.2 组合测试结果
0148| 
0149| | # | 组合与关键输入 | 预期 | 实际路径与结果 | 判定 |
0150| |---|---|---|---|---|
0151| | 01 | 价格，归属齐全，追加 `X,2026-03-10,abc,50,50,50,50,2` | 拆股 C→I，分配 F→S，validation I | CSV:563、507 → W:198–203 → S:233–239、417；D:469–471、857–865。实际 I/S/I，均引用 p12 | 正确 |
0152| | 02 | 价格，归属齐全，追加同日有效重复价格 | 拆股 C→I，分配 F→S，重复键 validation F | V:74–77 → W:48–70、198–203 → S:417、D:469。实际 I/S/F，引用 p12 | 正确 |
0153| | 03 | 无拆股记录，价格重复 | 无记录假设保持 S，不得 C/F，并附缺失事实 | S:798–820、842。实际 S，引用 p12，missingEvidence 有 dropped | 正确 |
0154| | 04 | 现金，归属齐全，追加 `X,2026-03-10,cash_dividend,,,` | 分配 I，拆股不受已知现金类型影响 | V:133–136 → W:189–195 → D:403–404、824–841。实际 I，引用 a4；拆股 C | 正确 |
0155| | 05 | 仅 03-08、03-10 两个价格端点，03-09 缺金额，03-10 有现金 | 两个区间成员均 I，引用同一被删行 | D:824–841、868–891。实际 03-09、03-10 均 I、均引用 a3 | 正确 |
0156| | 06 | 拆股方向错误 `X,2026-03-10,stock_split,,1,2` | 拆股 I、分配 I、validation F | V:121–124 → W:189–195 → S:240–248、D:456–460。实际 I/I/F，引用 a4 | 正确 |
0157| | 07 | 未识别类型 `X,2026-03-10,typo,2,,` | 拆股和分配均 I | CSV:591–600、462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
0158| | 08 | 拆股，仅 symbol 可提取 `X,xxx,stock_split,,x,1` | X 的相关拆股和分配均 I | CSV:435–440 → S:246–248、D:847–849。实际 I/I，均引用 a4，但分配误称确定落在区间内 | 状态正确，M-06 |
0159| | 09 | intraday，归属齐全，session=`bad` | SESSION C→I，validation I | CSV:591–600 → W:183–188 → T:209–220、309–315、370–376。实际 I，引用 i3 | 正确 |
0160| | 10 | intraday，归属齐全，timestamp=`2026-03-10Z` | SESSION C→I | CSV:489–507 → T:455–465、209–220。实际 I，INVALID_TIMESTAMP，引用 i3 | 正确 |
0161| | 11 | intraday，仅 symbol，session_date=`xxx` | X 全部 session I | CSV:435–440 → T:455–465。实际 I，引用 i3，注明归属不明 | 正确 |
0162| | 12 | intraday，symbol、session_date 均空 | 所有相关 session I | CSV:467–479 → T:455–465。实际 I，引用 i3；validation MISSING_SYMBOL、MISSING_VALUE | 正确 |
0163| | 13 | intraday，volume 为 65 位数字 | 行级输入不足，SESSION I | CSV:566–581 → W:183–188 → T:215–220。实际 I，INVALID_NUMBER，引用 i3 | 正确 |
0164| | 14 | intraday，末行 session=`"regular`，引号未终止 | SESSION I，引用起始物理行 | CSV:164–172、489–495 → T:455–465。实际 I，引用 i3，PARSE_UNTERMINATED_QUOTE | 正确 |
0165| | 15 | intraday，两个字段均为畸形尾随引号 | symbol 不可靠，X session 应 I | CSV:178–186、450–456 → T:455–465。实际 X 为 C，另生成错误身份的 I | **错误，M-01** |
0166| | 16 | intraday，Y 未终止引号后接 X 有效冲突 bar | 后续记录恢复，或相关检查保守降级 | CSV:164–172、201–204 → T:455–465。实际 X 为 C，冲突 bar 消失 | **错误，M-02** |
0167| | 17 | 价格，同日 50 和 70 两条冲突日线，同时提供 intraday 50 | 所有依赖该日线的检查降级 | A:138–151。拆股 I、分配 S，session 仍 C；交换两行，session 变 F | **错误，M-03** |
0168| | 18 | actions 超限，1 条拆股加 10000 条现金 | 超限输入明确拒绝，或相关假设显式携带不可用行动文件事实 | CSV:408–410 → W:137–140、189–195。validation I，跳变 S，但无行动文件丢失证据 | **证据缺口，M-04** |
0169| | 19 | 全部现金记录被删，仅 `X,2026-03-10,cash_dividend,,,` | 产生合成组 I，证据不得为空 | D:358–359、478–489、575–584。实际 I，引用 a2 | 正确 |
0170| | 20 | action_type 未终止 `X,2026-03-10,"bad` | 类型不可靠，拆股与分配均 I | CSV:450–462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
0171| 
0172| ## 2.3 边界专项 A：价格窗口
0173| 
0174| | 场景 | 输入变化 | 实际结果 | 判定 |
0175| |---|---|---|---|
0176| | 满前窗首行之前一天 | 03-05 至 03-09 满五行，追加 03-04 坏价格 | SPLIT C，不引用该行 | 正确 |
0177| | 满后窗末行之后一天 | 03-10 至 03-14 满五行，追加 03-15 坏价格 | SPLIT C，不引用该行 | 正确 |
0178| | 短前窗 | 删除原 03-05，追加 03-04 坏价格 | SPLIT I，引用 p11 | 正确 |
0179| | 短后窗 | 删除原 03-14，追加 03-15 坏价格 | SPLIT I，引用 p11 | 正确 |
0180| | 满窗端点同日重复 | 追加 03-10 重复价格 | SPLIT I，引用 p12 | 正确 |
0181| | 下一拆股隔离界 | 增加 03-13 拆股，同时追加 03-13 重复价格 | 03-10 仍 C，03-13 检查引用被删行并降级 | 正确 |
0182| 
0183| 核心判定在 `src/core/split-audit.ts:200–211`：
0184| 
0185| ```ts
0186| if (lowerInclusive !== undefined && date < lowerInclusive) return false;
0187| if (upperExclusive !== undefined && date >= upperExclusive) return false;
0188| if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
0189| if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
0190| return true;
0191| ```
0192| 
0193| 该实现正确区分了满窗位移、短窗可补入以及相邻事件隔离界。
0194| 
0195| **裁定：此专项未发现新的窗口方向错误。**
0196| 
0197| ## 2.4 边界专项 B：分配区间外行动
0198| 
0199| 检查目标区间 `(2026-03-09, 2026-03-10]`。
0200| 
0201| | 输入变化 | 预期 | 实际 | 判定 |
0202| |---|---|---|---|
0203| | 被删拆股 exDate=03-09 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
0204| | 被删拆股 exDate=03-11 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
0205| | 被删现金 exDate=03-09，symbol=X | 独立形成前一区间合成组 | 03-09 I，03-10 保持 F | 正确 |
0206| | 被删现金 exDate=03-11，symbol 为空 | 日期足以排除 03-10 区间 | 03-10 从 C 降 I | **错误，M-05** |
0207| | 被删现金 exDate=03-09，symbol 为空 | 左端点之外，不应影响当前区间 | 03-10 从 F 降 I | **错误，M-05** |
0208| 
0209| 已知拆股路径 `D:844–852` 正确使用开闭区间。现金不可归属路径 `D:837–839` 仅过滤 symbol，遗漏仍然可靠的日期条件。
0210| 
0211| ## 2.5 两条不变量裁定
0212| 
0213| ### 不变量 ①：只降不升
0214| 
0215| `S:188–192` 的公共降级函数本身正确：
0216| 
0217| ```ts
0218| if (status === 'CONSISTENT') return 'INDETERMINATE';
0219| if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
0220| return status;
0221| ```
0222| 
0223| 本轮额外检查了含 `DROPPED` 反证的 findings，均未保留 C 或 F。
0224| 
0225| 但**系统级不变量不成立**。M-01、M-02、M-03 都能让被删事实根本没有进入目标检查，使其继续给出 C 或 F。仅验证降级函数无法发现这些错误。
0226| 
0227| ### 不变量 ②：降级必须有被删行证据及 missingEvidence
0228| 
0229| 正常行级传播路径通过抽查：
0230| 
0231| - 拆股记录型：S:370–379、388–397。
0232| - 无记录假设：S:808–820。
0233| - 分配：D:575–605、677–700。
0234| - Session：T:309–315、370–376。
0235| 
0236| 直接命中的行级测试均有实际 RowRef 和说明缺失的 missingEvidence。
0237| 
0238| 存在三个例外：
0239| 
0240| 1. 未进入检查的被删行完全缺证，见 M-01～M-03。
0241| 2. 文件级拒绝未转为相关检查的缺失输入证据，见 M-04。
0242| 3. 不可归属的行动被表述为确定落入区间，见 M-06。
0243| 
0244| ### PARSE_DROPPED 与 VALIDATION_DROPPED
0245| 
0246| W:48–70、183–203 将解析和验证两阶段都汇入相同的 dropped 上下文。实际记录通常携带具体错误码，`PARSE_DROPPED`、`VALIDATION_DROPPED` 是找不到具体错误码时的回退值。
0247| 
0248| 本轮对照确认：
0249| 
0250| | 删除原因 | validation | 拆股 | 分配 |
0251| |---|---|---|---|
0252| | 价格非数值 | I | I | S |
0253| | 重复有效价格 | F | I | S |
0254| | 行动拆股比例非数值 | I | I | I |
0255| | 行动拆股方向矛盾 | F | I | I |
0256| 
0257| 同一行的 VALIDATION F 与相关业务检查 I/S 可以同时成立。前者确认输入自身已经违反确定性约束，后者说明剩余输入不足以支持业务结论。
0258| 
0259| ---
0260| 
0261| # 3. 新发现
0262| 
0263| ## M-01 — P0：同一记录多个畸形字段，后续错误字段仍被当作可靠身份
0264| 
0265| **位置**
0266| 
0267| - `src/io/csv.ts:135–139、164–180、446–462`
0268| - `src/core/session-audit.ts:455–465`
0269| - `src/core/split-audit.ts:240–248`
0270| 
0271| **触发条件**
0272| 
0273| 一个 CSV 逻辑记录有两个以上畸形字段。tokenizer 只保留第一个错误的 fieldIndex。
0274| 
0275| ```ts
0276| error ??= {
0277|   code: 'INVALID_CSV',
0278|   ...
0279|   fieldIndex: cells.length,
0280| };
0281| ```
0282| 
0283| 归属判断只排除这个索引：
0284| 
0285| ```ts
0286| return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
0287|   ? columnIndex < tokenizerError.fieldIndex
0288|   : columnIndex !== tokenizerError.fieldIndex;
0289| ```
0290| 
0291| 第二个畸形字段的恢复值被认作可靠值。
0292| 
0293| ### 本地行为复现 A：session
0294| 
0295| 在基础日线下提交：
0296| 
0297| ```csv
0298| note,symbol,session_date,timestamp,session,open,high,low,close,volume
0299| a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0300| "a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0301| ```
0302| 
0303| 通过 Worker 运行，实际得到：
0304| 
0305| ```text
0306| SESSION X   2026-03-10 CONSISTENT
0307| SESSION Yz  2026-03-10 INDETERMINATE
0308| VALIDATION INVALID_CSV INDETERMINATE
0309| ```
0310| 
0311| X 的检查没有引用第 3 行。
0312| 
0313| 第二个字段 `"Y"z` 本身已经畸形，恢复出的 `Yz` 无法作为可靠 symbol。
0314| 
0315| ### 本地行为复现 B：拆股
0316| 
0317| 在基础行动之后追加：
0318| 
0319| ```csv
0320| "X"z,2026-03-10,"cash_"dividend,2,,
0321| ```
0322| 
0323| 实测：
0324| 
0325| ```text
0326| SPLIT         CONSISTENT
0327| DISTRIBUTION  INDETERMINATE
0328| VALIDATION    INVALID_CSV
0329| ```
0330| 
0331| 仅保留一个错误字段作为对照：
0332| 
0333| ```csv
0334| X,2026-03-10,"cash_"dividend,2,,
0335| ```
0336| 
0337| 实测 SPLIT 和 DISTRIBUTION 均为 INDETERMINATE。
0338| 
0339| 增加一个错误字段反而使拆股检查恢复为 CONSISTENT，直接违反只降不升原则。
0340| 
0341| **期望行为**
0342| 
0343| 依据 §6.2、§6.4、§6.5、§7.4 及计划 §0，所有畸形字段都必须视为不可可靠提取。
0344| 
0345| **建议修复**
0346| 
0347| tokenizer 独立保存：
0348| 
0349| - 首个或全部诊断错误。
0350| - 全部不可靠字段索引。
0351| - 未终止引用导致的不可提取起始索引。
0352| 
0353| 归属逻辑按完整可靠性集合判定。增加 symbol、date、action_type 分别为第二个错误字段的回归。
0354| 
0355| ---
0356| 
0357| ## M-02 — P0：未终止引号吞并后续有效记录，可令其他 symbol 误判一致
0358| 
0359| **位置**
0360| 
0361| - `src/io/csv.ts:147–172、199–204、489–495`
0362| - `src/core/session-audit.ts:455–465`
0363| - `tests/unit/repro-r2-csv.test.ts:98–107`
0364| 
0365| **输入构造**
0366| 
0367| 基础日线 X 在 03-10 的 OHLC 均为 50，volume=2。
0368| 
0369| ```csv
0370| symbol,session_date,timestamp,session,open,high,low,close,volume
0371| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0372| Y,2026-03-10,"bad
0373| X,2026-03-10,2026-03-10T10:00:00Z,regular,70,70,70,70,2
0374| ```
0375| 
0376| **实际路径**
0377| 
0378| tokenizer 搜索后续闭引号失败后执行：
0379| 
0380| ```ts
0381| segments.push(text.slice(segmentStart, length));
0382| ...
0383| index = length;
0384| ```
0385| 
0386| 第 4 行进入第 3 行的未终止字段。只生成一条属于 Y 的 droppedRow。
0387| 
0388| **本地 Worker 实测**
0389| 
0390| ```text
0391| SESSION X  CONSISTENT
0392| SESSION Y  INDETERMINATE
0393| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
0394| ```
0395| 
0396| 删除第 3 行、保留两条 X bar 的对照结果：
0397| 
0398| ```text
0399| SESSION X  CONFIRMED_INCONSISTENCY
0400| ```
0401| 
0402| 损坏的 Y 行导致 X 的真实冲突数据消失，X 获得错误一致结论。
0403| 
0404| **期望行为**
0405| 
0406| 依据 §6.4、§6.5、§7.4 和 N-11 裁定，后续可恢复记录应保留。无法无歧义恢复合法多行引用时，必须将未解析尾部可能涉及其他记录这一事实传播至相关检查。
0407| 
0408| 现有 RC:98 测试把未终止引号放在文件最后，没有覆盖后续有效数据。
0409| 
0410| **建议修复**
0411| 
0412| 保留合法多行引用语义。确认 EOF 未闭合之后，再采用明确的错误恢复策略；如果无法可靠恢复边界，至少将未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
0413| 
0414| ---
0415| 
0416| ## M-03 — P0：被删日线未传播至 session，重复日线顺序决定 C 或 F
0417| 
0418| **位置**
0419| 
0420| - `src/core/validate.ts:71–77、89–98`
0421| - `src/worker/audit.worker.ts:196–203`
0422| - `src/core/audit.ts:138–151`
0423| - `src/core/session-audit.ts:423–433、455–476`
0424| 
0425| **根因**
0426| 
0427| W 已构造 `droppedPrices`，拆股和分配均收到它，但 session 调用为：
0428| 
0429| ```ts
0430| checkSessions(
0431|   input.prices,
0432|   input.intraday,
0433|   config,
0434|   input.droppedIntraday ?? [],
0435| )
0436| ```
0437| 
0438| 没有传递 droppedPrices。
0439| 
0440| **输入构造**
0441| 
0442| 同一 symbol、日期的两条合法日线彼此冲突：
0443| 
0444| ```csv
0445| symbol,date,open,high,low,close,adj_close,volume
0446| X,2026-03-10,50,50,50,50,50,2
0447| X,2026-03-10,70,70,70,70,50,2
0448| ```
0449| 
0450| intraday：
0451| 
0452| ```csv
0453| symbol,session_date,timestamp,session,open,high,low,close,volume
0454| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0455| ```
0456| 
0457| 使用基础前后价格及行动，通过 Worker 运行两次，仅交换这两条日线的文件顺序。
0458| 
0459| | 文件顺序 | SPLIT | DISTRIBUTION | SESSION | VALIDATION |
0460| |---|---|---|---|---|
0461| | 50 在前，70 在后 | I | S | **C** | F，重复键 |
0462| | 70 在前，50 在后 | S | S | **F** | F，重复键 |
0463| 
0464| 两次 SESSION 均没有被删日线 RowRef 和 missingEvidence。
0465| 
0466| **期望行为**
0467| 
0468| 依据 §6.4 的日线对照要求、§6.5 的充分输入要求及本轮“可能影响的全部检查”原则，存在同日竞争日线时无法确定应使用哪一条作为可靠基准。
0469| 
0470| 建议两者统一为 INDETERMINATE，至少不得保留 C 或 F。
0471| 
0472| fix-2 原裁定列举价格传播时仅明确写出拆股和分配，这里属于此前未列出的跨检查遗漏。
0473| 
0474| **建议修复**
0475| 
0476| 为 `checkSessions` 增加被删日线上下文。按 symbol、date 归属，未知日期扩大至该 symbol 全部 session，未知 symbol 再保守扩大。证据中区分被删日线和被删 intraday。
0477| 
0478| ---
0479| 
0480| ## M-04 — P1：行动文件整体超限时，相关假设缺少行动输入不可用证据
0481| 
0482| **位置**
0483| 
0484| - `src/io/csv.ts:395–410`
0485| - `src/worker/audit.worker.ts:137–140、166–173、189–195`
0486| - `src/core/audit.ts:106–111、138–147`
0487| - `src/core/split-audit.ts:798–820`
0488| 
0489| **输入构造**
0490| 
0491| 保留基础 100→50 价格数据，行动文件为：
0492| 
0493| ```text
0494| 第 2 行      X,2026-03-10,stock_split,,2,1
0495| 其余 10000 行 X,2026-03-10,cash_dividend,2,,
0496| ```
0497| 
0498| 共 10001 条数据记录，超过 `src/core/types.ts:113` 的 10000 限制。
0499| 
0500| **本地 Worker 实测**
0501| 
0502| ```text
0503| manifest.actions.rowCount = 10001
0504| VALIDATION TOO_MANY_ROWS  INDETERMINATE
0505| SPLIT                     SUSPECTED_ANOMALY
0506| DISTRIBUTION              无结果
0507| ```
0508| 
0509| SPLIT 的 dropped 反证为空，missingEvidence 未指出行动文件超限而整体不可用。
0510| 
0511| CSV:408–410 在建立逐行 droppedRows 之前返回。随后核心以空行动数组生成无记录假设。
0512| 
0513| **期望行为**
0514| 
0515| 依据 §6.2、§6.5、§7.4，输入文件存在但整体无法审计时，应区分：
0516| 
0517| - 已完整审计，未找到对应行动。
0518| - 行动文件无法解析，因此无法判断是否存在记录。
0519| 
0520| 当前 validation 和全局 limitations 能提示错误，但单条假设的证据链不足。
0521| 
0522| **严重度说明**
0523| 
0524| 实测假设仍被限制在 SUSPECTED，没有观察到误确认，故列 P1。
0525| 
0526| **建议修复**
0527| 
0528| 增加文件级输入完整性状态。对超限、缺少必要列等整体拒绝场景，阻止相关审计运行，或向相关 findings 提供文件级缺失事实及可定位的文件引用。无需为超限文件创建大量虚构 droppedRows。
0529| 
0530| ---
0531| 
0532| ## M-05 — P2：现金行动缺 symbol 但日期可靠，错误影响区间外分配
0533| 
0534| **位置**
0535| 
0536| - `src/core/distribution-audit.ts:803–816、824–840`
0537| - 对照 `src/core/distribution-audit.ts:844–852`
0538| 
0539| **输入构造**
0540| 
0541| 基础价格数据，行动仅包含：
0542| 
0543| ```csv
0544| symbol,ex_date,action_type,cash_amount,split_num,split_den
0545| X,2026-03-10,cash_dividend,2,,
0546| ,2026-03-11,cash_dividend,2,,
0547| ```
0548| 
0549| 目标区间为 `(03-09,03-10]`。
0550| 
0551| **本地 Worker 实测**
0552| 
0553| | 输入 | 03-10 分配结果 |
0554| |---|---|
0555| | 只有第 2 行 | CONSISTENT |
0556| | 追加缺 symbol 的 03-11 行 | INDETERMINATE，引用 actions:3 |
0557| 
0558| 代码：
0559| 
0560| ```ts
0561| for (const entry of unattributable) {
0562|   if (entry.symbol === undefined || entry.symbol === symbol) add(entry);
0563| }
0564| ```
0565| 
0566| 即使 exDate 已可靠提取，日期约束也被丢弃。
0567| 
0568| **期望行为**
0569| 
0570| 依据 §6.3、§6.5 及本轮区间外边界要求，未知 symbol 应扩大可能的 symbol 集合，仍然可以使用可靠日期排除无关区间。
0571| 
0572| 03-11 的现金记录不会落入截至 03-10 的观察区间。
0573| 
0574| **严重度说明**
0575| 
0576| 属于过度保守，未产生错误确认或错误一致。
0577| 
0578| **建议修复**
0579| 
0580| 现金不可归属路径与 `clusterSplitDropped` 共用开闭区间过滤逻辑，分别判断 symbol 和日期的可靠性。
0581| 
0582| ---
0583| 
0584| ## M-06 — P2：不可归属的行动在证据中被描述为确定落在区间内
0585| 
0586| **位置**
0587| 
0588| - `src/core/distribution-audit.ts:575–594、680–692、844–852`
0589| - 对照 `src/core/distribution-audit.ts:693–700`
0590| 
0591| **输入构造**
0592| 
0593| ```csv
0594| X,xxx,stock_split,,x,1
0595| ```
0596| 
0597| exDate 不可提取，symbol 为 X。
0598| 
0599| **实际输出**
0600| 
0601| 分配降级 INDETERMINATE，引用正确的 actions 第 4 行，但 missingEvidence 输出：
0602| 
0603| ```text
0604| 1 split record(s) inside the observation interval were dropped
0605| before the audit (INVALID_DATE); the split factor is unknown.
0606| ```
0607| 
0608| 同一输入的拆股检查正确说明了无法归属日期：
0609| 
0610| ```text
0611| at least one dropped row could not be attributed to a symbol or date
0612| ```
0613| 
0614| **期望行为**
0615| 
0616| 依据 §7.4 和计划 §0.8，应区分已确定落入区间和无法排除落入区间。
0617| 
0618| 当前日期为 `xxx`，没有证据证明它一定发生在该区间内。
0619| 
0620| **建议修复**
0621| 
0622| 与 D:693–700 的价格分支一致，为现金及拆股行动分别增加不可归属说明，并在缺失证据中保留归属不确定性。
0623| 
0624| ---
0625| 
0626| ## M-07 — P1：仅含未终止空引用的错误记录未计入 manifest 行数
0627| 
0628| **位置**
0629| 
0630| - `src/io/csv.ts:164–172、355–356、395–401、483–495`
0631| - `src/worker/audit.worker.ts:166–173`
0632| 
0633| **输入构造**
0634| 
0635| ```csv
0636| symbol,session_date,timestamp,session,open,high,low,close,volume
0637| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0638| "
0639| ```
0640| 
0641| **本地 Worker 实测**
0642| 
0643| ```text
0644| manifest.intraday.rowCount = 1
0645| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
0646| SESSION INDETERMINATE
0647| counterEvidence RowRef = intraday:same:3
0648| ```
0649| 
0650| tokenizer 将最后一条错误记录恢复为 `cells=['']`，并携带错误。
0651| 
0652| 计数阶段：
0653| 
0654| ```ts
0655| if (isBlank(cells)) continue;
0656| ```
0657| 
0658| 实际处理阶段：
0659| 
0660| ```ts
0661| if (tokenized.error === undefined && isBlank(cells)) continue;
0662| ```
0663| 
0664| 同一条记录在两处受到不同处理。它进入了错误与被删证据，却没有计入 manifest 数据记录数。
0665| 
0666| **期望行为**
0667| 
0668| 依据 §7.4 的 manifest 行数与原始输入可追溯要求，计数阶段和实际记录处理阶段应采用一致的空记录标准。
0669| 
0670| 这里存在两条逻辑数据记录，其中一条解析失败。其他普通解析失败的数据行会被计入 rowCount。
0671| 
0672| **严重度说明**
0673| 
0674| 该例实际状态降级正确，但 manifest 对实际参与解析和错误报告的数据记录计数不完整。由于本项目以可核验审计证据为发布条件，列 P1。
0675| 
0676| **建议修复**
0677| 
0678| 统一 `isIgnorableRecord()` 判定，并用于数据行计数与逐行处理。增加仅含 `"`、空引用未闭合以及正常空行的对照回归。
0679| 
0680| ---
0681| 
0682| # 4. 新代码面审查
0683| 
0684| ## 4.1 单一 tokenizer
0685| 
0686| | 检查点 | 证据 | 结论 |
0687| |---|---|---|
0688| | 快速路径 | CSV:120–128 | 无引号、无 CR 时按 LF 分割，普通输入物理行号正确 |
0689| | 慢速路径 | CSV:130–214 | 正常引号字段、转义引号、分隔符处理集中于同一个状态机 |
0690| | 字段起始引号 | CSV:140–162 | 仅字段开头进入 quoted 状态 |
0691| | 字段内引号 | CSV:189–197；`repro-csv-quote-scan.test.ts:16` | C-02 语义成立，`AB"CD` 保留字面引号 |
0692| | 尾随畸形引号 | CSV:174–186；RC:50、60、75 | 单个错误可定位，下一记录继续解析 |
0693| | 未终止引号位于 EOF | CSV:164–172；RC:98、109 | 起始物理行正确 |
0694| | 未终止引号后仍有记录 | CSV:147–172 | **M-02，错误吞行** |
0695| | 多个错误字段可靠性 | CSV:167–180、450–456 | **M-01，只跟踪首个错误** |
0696| | 引号内 CRLF | CSV:152、165；RC:137 | 既有测试通过，后续物理行正确 |
0697| | CR-only | RC:129 | 通过 |
0698| | 空文件 | CSV:373–383 | 本轮实测 EMPTY_FILE，0 行 |
0699| | 仅表头 | CSV:392–401、483–487 | 本轮实测 0 行、无行级错误 |
0700| | BOM+CRLF | CSV:373、120–214 | 本轮实测两条数据 sourceRow 为 2、3，与 LF 快速路径一致 |
0701| | 未终止空字段计数 | CSV:398、487 | **M-07，计数和处理标准不一致** |
0702| 
0703| 关于字段超长：当前真正参与本轮实测的是 65 位整数字段上限，CSV:570。没有将整数长度限制扩大解释成所有文本字段都存在相同长度限制。
0704| 
0705| ### 负量分类观察
0706| 
0707| CSV:40 的整数正则为 `/^\d+$/`，所以 CSV 中的 `-1` 实际产生 INVALID_NUMBER，未到达 V:63–65 的负量确认分支。本轮实测如此。
0708| 
0709| 这与现有 CSV 测试和整数词法定义相符。`INVALID_VOLUME` 的确定性确认分支仍可处理由其他入口构造的负 bigint。
0710| 
0711| 因此本轮不另计 M 项。但建议冻结前明确文档中“负量确认”指已解析数值域，避免读者预期 `volume=-1` 的 CSV 必然输出 CONFIRMED。
0712| 
0713| ## 4.2 文件身份、anchorIssue 与导出
0714| 
0715| ### 实测身份组合
0716| 
0717| | prices | actions | intraday | 唯一映射 |
0718| |---|---|---|---|
0719| | `same.csv` | `same.csv` | `same.csv` | 通过 |
0720| | `same.csv` | `prices:same.csv` | `same.csv` | 通过 |
0721| 
0722| 第二组实际身份：
0723| 
0724| ```text
0725| prices:same.csv
0726| actions:prices:same.csv
0727| intraday:same.csv
0728| ```
0729| 
0730| 本轮额外执行了以下断言：
0731| 
0732| - 反序传入三个文件，manifest 顺序仍为 prices、actions、intraday。
0733| - 每个 supportingEvidence 和 counterEvidence 的 `RowRef.file` 恰对应一个 manifest 条目。
0734| - 三个身份均出现在 JSON、HTML 和 CSV 导出中。
0735| 
0736| 代码证据：
0737| 
0738| | 路径 | 位置 |
0739| |---|---|
0740| | 解析身份 | W:125–149 |
0741| | 原始文件名及 manifest | W:164–173 |
0742| | 无文件名 validation issue 重建身份 | E:392–397 |
0743| | 已有文件身份的 validation issue | E:376–390 |
0744| | JSON RowRef | `src/io/export.ts:53` |
0745| | CSV RowRef | `src/io/export.ts:167–172` |
0746| | HTML RowRef | `src/io/export.ts:212–213` |
0747| | UI 证据 | `src/ui/EvidenceInspector.tsx:18、25–26` |
0748| | UI manifest 原始文件名及角色 | `src/ui/Overview.tsx:46–52` |
0749| 
0750| **结论：Worker 产品路径未发现身份碰撞或导出身份不一致。**
0751| 
0752| 边界说明：直接调用核心 `runAudit` 并自行传入未规范化的 `sourceFile` 或 `issue.file`，E:377–390 会照用传入值。现有 `audit.test.ts:259、266` 也使用原始文件名。因而身份规范化保证建立在 Worker 输入契约上，不能据此宣称所有任意构造的核心输入均具有规范身份。
0753| 
0754| ## 4.3 Oracle 独立性与 parity
0755| 
0756| ### 独立性裁定：通过
0757| 
0758| `oracle/reference_math.py:11–18、41–58、555–575` 采用 Python 标准库 decimal、CSV/JSON 及文件读取逻辑。
0759| 
0760| 检查结果：
0761| 
0762| - 没有从 `expected.json` 获取计算答案。
0763| - 没有调用 TS 产品代码。
0764| - 没有 import 编译后的 TS 产物。
0765| - `fixture.json` 只提供声明配置。
0766| - 使用原始 CSV 重新构造价格、行动及 intraday 数学对象。
0767| 
0768| `tests/unit/oracle-parity.test.ts:20、41–46、157` 中，expected 文件由测试侧读取，现算 oracle 结果来自独立 Python 进程。
0769| 
0770| ### 新增四项 parity 的实际证明力
0771| 
0772| | 测试 | Oracle 路径 | TS 对照 | 裁定 |
0773| |---|---|---|---|
0774| | OP:174 锚点合并 | O:220–308 | TS hypotheses 的 candidate 与 window ratio | 真正现算对照，100→50→25 合并为 4:1 |
0775| | OP:195 INCLUDES | O:310–347 | TS ordinaryAmount、TOTAL multiplier | 真正现算对照 |
0776| | OP:225 双断链 | O:360–445 | TS cumulative theoretical、observed | 真正现算，第一组同时检查双方预期为空，第二组直接比较 0.9506 |
0777| | OP:280 同日多拆股 | O:161–208 | TS cumulative factor | 累计因子真正现算对照，窗口两个 ratio 主要由 oracle 侧断言 |
0778| 
0779| ### droppedRows 证明力缺口
0780| 
0781| **不能将当前 oracle parity 解释为 droppedRows 传播已经独立验证。**
0782| 
0783| 关键原因：
0784| 
0785| 1. O:555–575 直接读取原始 CSV，未实现 Worker 的两阶段 droppedRows 生命周期。
0786| 2. OP:225 的缺金额用例直接调用 `parseActionsCsv` 后将 `actions.rows` 传入 `checkDistributionEvents`，未通过 Worker 的 `validateActions` 删除及重建过程。
0787| 3. Oracle 的缺金额处理 O:340–347 可以模拟数学输入缺项，但没有覆盖错误 CSV 恢复字段可靠性。
0788| 4. 同日多拆股 parity 未逐项比较 TS 与 oracle 的全部窗口证据。
0789| 
0790| 未证明的范围包括：
0791| 
0792| - PARSE_DROPPED 与 VALIDATION_DROPPED 的等价传播。
0793| - 不可归属 symbol/date 的扩散范围。
0794| - 被删价格对拆股窗口及分配端点的影响。
0795| - 有效记录与被删记录之间的区间聚合。
0796| - 未识别行动仍可能是拆股的处理。
0797| - 具体报告状态、RowRef、missingEvidence、manifest 行数。
0798| 
0799| 建议为这些属性维护独立的输入—预期状态矩阵。无需让数学 oracle 再实现整个产品 CSV 解析器。
0800| 
0801| ## 4.4 loadSeq 共享代次
0802| 
0803| 核心实现：
0804| 
0805| - `App.tsx:70–75` 为每个角色递增代次。
0806| - `App.tsx:76–82` 检查当前代次并仅清理对应 loading。
0807| - `App.tsx:83–86` Remove 使旧代次失效。
0808| - `App.tsx:139–154` demo 按角色取得代次，完成时逐角色判断。
0809| - `ImportWizard.tsx:112–118` 手动读取提交前验证代次。
0810| - `App.tsx:271、294` Continue 和 Run 均受 loadingRoles 限制。
0811| 
0812| | 交错操作 | 静态追踪结果 |
0813| |---|---|
0814| | demo 读取中手动选择 prices | 手动 prices 代次更大，demo 仅能更新仍有效的 actions |
0815| | 手动读取中点击 demo | demo 取得更大代次，旧手动完成后无法写入 |
0816| | Remove 后旧 demo 完成 | Remove 递增相应代次，旧 demo 不得恢复该角色 |
0817| | 连续两次 demo | 第二次取得两个新代次，第一次完成时两项均过期 |
0818| | demo 完成后手动替换单槽位 | 仅替换该角色，其他角色保持 |
0819| | 旧代次先完成 | `endLoad` 检查 seq，不能提前取消新读取的 loading |
0820| | Run 前 | 当前 UI 按钮要求 loadingRoles.size 为 0 |
0821| 
0822| **静态裁定：未发现这五种交错下的新代次错误。**
0823| 
0824| 测试覆盖仍有一个明确限制：E2E:258–290 先延迟 demo，再选择手动文件，等待两秒之后重新点击 demo。第二次点击没有与未完成的手动读取交错。
0825| 
0826| 建议增加受控 Promise 的时序测试，明确验证旧读取先完成时 Continue 和 Run 仍然禁用。本轮未将这一补测建议独立计为缺陷。
0827| 
0828| ---
0829| 
0830| # 5. 回归抽查
0831| 
0832| ## 5.1 AA-01 至 AA-08 精确结果集合
0833| 
0834| `tests/unit/audit.test.ts:74–84、87–126` 定义精确 category/status 多重集合，并单独计数 CONFIRMED。
0835| 
0836| 本轮完整运行通过。
0837| 
0838| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
0839| |---|---|---|---:|
0840| | AA-01 | SPLIT CONSISTENT | 一致 | 0 |
0841| | AA-02 | SPLIT CONSISTENT | 一致 | 0 |
0842| | AA-03 | SPLIT SUSPECTED | 一致 | 0 |
0843| | AA-04 | DISTRIBUTION CONSISTENT | 一致 | 0 |
0844| | AA-05 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
0845| | AA-06 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
0846| | AA-07 | SESSION SUSPECTED | 一致 | 0 |
0847| | AA-08 | SESSION INDETERMINATE | 一致 | 0 |
0848| 
0849| **通过，8/8 精确集合一致，错误确认合计 0。**
0850| 
0851| 该套测试还逐条检查 supportingEvidence、counterEvidence、alternatives、missingEvidence 非空以及 RowRef 非空，见 `audit.test.ts:100–110`。
0852| 
0853| 范围限制是 fixture helper 直接构造核心输入，干净 fixture 的通过不能反证本轮组合缺陷。
0854| 
0855| ## 5.2 1000 扰动 Worker 路径
0856| 
0857| `tests/unit/worker.test.ts:138–180`：
0858| 
0859| - 固定种子 20261213。
0860| - 1000 次扰动。
0861| - 每次生成真实 CSV 字节。
0862| - 调用 `handleAuditRequest`。
0863| - 获取 RESULT 并筛选 SPLIT。
0864| - 每个 SPLIT 状态必须是 SUSPECTED 或 INDETERMINATE。
0865| - 另要求累计检测出的拆股假设大于 300，避免没有任何检测结果造成空通过。
0866| 
0867| 本轮测试实际通过。
0868| 
0869| **裁定：1000 次 Worker 路径中 0 CONFIRMED、0 CONSISTENT 的约束仍成立。**
0870| 
0871| 这里覆盖的是 Worker 请求处理函数全路径，未涉及浏览器跨线程消息调度。
0872| 
0873| ## 5.3 确定性序列化
0874| 
0875| | 属性 | 代码 | 测试 | 裁定 |
0876| |---|---|---|---|
0877| | 同输入、配置、createdAt 字节一致 | A:157–164；`export.ts:82–110` | `audit.test.ts:198–201` | 通过 |
0878| | createdAt 单独变化 | `export.ts:86` | `audit.test.ts:204–213` | 通过 |
0879| | findings 排序 | A:56–76、157 | `export.test.ts:154–160` | 有覆盖，主要验证行号排序 |
0880| | ID 分配 | A:157–158 | `audit.test.ts:124–126`；`export.test.ts:160` | 通过 |
0881| | manifest 顺序 | A:117–120、164 | `worker.test.ts:47`，本轮额外反序三文件测试 | 通过 |
0882| | JSON 顶层、summary、config、finding 键序 | `export.ts:82–110` | `export.test.ts:82–112、140` | 通过 |
0883| 
0884| `export.test.ts:154` 用例名称声称覆盖 category、symbol、event date 和首引用排序，但实际构造的是两条 VALIDATION issue，主要区分 row 3 和 row 9。
0885| 
0886| 建议补充多类别、多 symbol、同日期并列的排序回归，现有检查没有独立证明所有比较器分支。
0887| 
0888| ## 5.4 性能门禁证明力
0889| 
0890| `tests/privacy/perf.spec.ts:48–74、99–126`：
0891| 
0892| | 性能场景 | 当前断言 |
0893| |---|---|
0894| | 50000 日线 | manifest prices 精确等于 50000，限时 5 秒 |
0895| | 250000 intraday | manifest prices=2500、intraday=250000，限时 8 秒 |
0896| | 植入异常 | 250k 场景额外要求至少一个 SPLIT finding 可见 |
0897| 
0898| 当前断言确实比仅等待结果页面展示更强。
0899| 
0900| 但 W:166–173 使用的是：
0901| 
0902| ```ts
0903| pricesParsed.dataRowCount
0904| actionsParsed.dataRowCount
0905| intradayParsed.dataRowCount
0906| ```
0907| 
0908| CSV:395–401 在正式逐行解析和业务验证之前计算该数字。
0909| 
0910| 所以该门禁能证明文件中的逻辑数据记录规模，无法单独证明有多少有效记录实际经过核心聚合。M-07 还揭示某些 tokenizer 错误记录甚至存在计数不一致。
0911| 
0912| **明确意见：需要补有效行数断言。**
0913| 
0914| 建议保留现有 manifest 行数检查，再增加：
0915| 
0916| 1. 合成性能输入的解析错误和验证错误数量均为 0。
0917| 2. `pricesValidated.rows.length` 精确等于 50000 或 2500。
0918| 3. `intradayValidated.rows.length` 精确等于 250000。
0919| 4. performance fixture 的被删行数明确为 0。
0920| 5. 植入异常按预期 symbol、eventDate、category、status 精确匹配。
0921| 
0922| 可通过测试专用统计、独立 fixture 验证或 Worker 测试获取这些数据，不一定需要修改冻结报告 schema。
0923| 
0924| 当前性能用例只断言一个 SPLIT 可见，尚不能严密证明可见项就是预先植入的那一条。
0925| 
0926| 该项延续 R2 观察意见。本轮未重新测量实际耗时，也未额外计入 M 项。
0927| 
0928| ---
0929| 
0930| # 6. 已查无发现项
0931| 
0932| 以下路径已经实测或完成针对性代码审查，在列明范围内无需重复从零审查。
0933| 
0934| | 路径 | 范围及结论 |
0935| |---|---|
0936| | 拆股满窗位移 | 首行之前一天、末行之后一天均不会误降级 |
0937| | 拆股短窗 | 两侧可补入范围内的被删价格均会降级 |
0938| | 拆股隔离界 | 下一拆股日期不会污染上一事件窗口 |
0939| | 已知 symbol、日期的现金区间传播 | 同观察区间全部成员共享被删事实 |
0940| | 已知日期的被删拆股 | `(prevDate,exRowDate]` 左开右闭正确 |
0941| | 单一未知行动字符串 | 同时进入拆股及分配保守路径 |
0942| | 合成现金组结构 | 无有效现金行时仍有真实被删记录引用 |
0943| | 理论与观察累计链 | 缺金额断理论链，缺 Adj Close 单独断观察链 |
0944| | UNKNOWN priceBasis | 普通不匹配、重复计入及资本利得遗漏共用确认守卫 |
0945| | 整数不可解析 | `N/A`、`unknown`、65 位数字均按输入不足处理 |
0946| | 解析、验证行级通道 | 非数值和重复日期均能传播至拆股及分配 |
0947| | 无记录拆股 | 扰动及被删价格场景未产生 C/F |
0948| | CSV 正常物理行 | BOM、LF、CRLF、CR-only、合法引号内换行及字段内字面引号 |
0949| | 文件身份 | 三文件同名、字面冒号前缀、manifest 唯一映射 |
0950| | 导出身份 | JSON、HTML、CSV 均保留实际角色身份 |
0951| | Oracle 独立数学重算 | 未读 expected 答案，未调用 TS 产品代码 |
0952| | UI 共享代次 | 五种指定交错操作的代码路径未发现代次守卫遗漏 |
0953| | Findings 数量 | rendered/matching/total 计算与分页逻辑一致 |
0954| | 固定八个 fixture | 精确状态集合全部通过，错误确认 0 |
0955| | 确定性 | 固定 createdAt 序列化及既有键序测试通过 |
0956| 
0957| ---
0958| 
0959| # 7. 总评与发布建议
0960| 
0961| ## 7.1 缺陷统计
0962| 
0963| | 严重度 | 数量 | ID |
0964| |---|---:|---|
0965| | **P0** | **3** | M-01、M-02、M-03 |
0966| | **P1** | **2** | M-04、M-07 |
0967| | P2 | 2 | M-05、M-06 |
0968| | P3 | 0 | — |
0969| | **合计** | **7** | M-01–M-07 |
0970| 
0971| R-04、R-05、N-02、N-11、N-14 的 PARTIALLY_FIXED 与上述 M 项共享根因，不重复计入新缺陷总数。
0972| 
0973| ## 7.2 建议修复顺序
0974| 
0975| ### 第一优先级：消除错误结论方向
0976| 
0977| 1. **M-01：完整追踪所有不可靠 tokenizer 字段。**
0978| 2. **M-02：修复未闭合引用后的记录恢复及无法恢复时的保守传播。**
0979| 3. **M-03：将被删日线传播至 session 对照检查。**
0980| 
0981| 这三项均已有本地真实 Worker 行为反例，且能产生确定性的错误结论。
0982| 
0983| ### 第二优先级：补齐输入完整性证据
0984| 
0985| 4. **M-04：建立文件整体拒绝时的输入不可用传播。**
0986| 5. **M-07：统一 manifest 数据记录计数与正式解析的空记录条件。**
0987| 
0988| ### 第三优先级：收紧保守范围及呈现
0989| 
0990| 6. M-05：现金行动缺 symbol 时继续使用可靠日期进行区间排除。
0991| 7. M-06：区分区间内确定归属和无法排除归属。
0992| 
0993| ## 7.3 下一轮必须保留的回归断言
0994| 
0995| 建议 fix-3 至少固定以下属性：
0996| 
0997| - 同一 CSV 行两个及以上畸形字段，分别覆盖 symbol、日期、action_type。
0998| - 未终止引号后接同 symbol 和不同 symbol 的有效记录。
0999| - 冲突重复日线交换顺序后，session 均不允许 C/F。
1000| - 所有降级结果同时断言精确状态、角色身份、物理行号和 missingEvidence。
1001| - 同区间成员明确断言成员数量、各自日期及每个成员的精确状态。
1002| - 文件整体超限和行级错误分别检查。
1003| - 性能 fixture 验证实际有效行数。
1004| - demo 与手动读取双向真正交错，验证旧代次不得提前清除 loading。
1005| 
1006| ---
1007| 
1008| **最终裁定：NO-GO。**
1009| 
1010| fix-2 的主要架构改动有效，262 项现有单元测试全部通过。但本轮仍有 **3 个 P0、2 个 P1**。按照既定冻结条件，应继续 T013 修复及定向复审，清零 P0/P1 后再进入 T014。
1011| tokens used
````

## evidence/review/astra_final_round4.md (part 1/2)
SHA-256: 32ce36bfee3894d2f1b0e27c26fd3b11f2d65b41deb35fef28c87881ea5b0504
Bytes: 43316
Lines: 829
Part: 1/2, lines 1-512

````text
0001| # P048 ActionAudit — T013 Round 4 定向复审报告
0002| 
0003| **总评：NO-GO，暂不可进入发布冻结。**
0004| 
0005| 被审提交 `43f356b`，本轮发现 **P0 × 1、P1 × 2、P2 × 3、P3 × 0**。15 条复审项中，10 条 FIXED，5 条 PARTIALLY_FIXED，0 条 NOT_FIXED。
0006| 
0007| 最重要的残余问题是 **K-01：ragged 行与未终止引号同时出现时，逐字段可靠性契约仍可失效**。本地 Worker 行为测试已经复现错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。
0008| 
0009| 现有回归测试全部通过，包括 301 项单元测试、28 项 R3 迁移测试和 11 项 fix-3 新增测试。上述缺陷位于既有测试未覆盖的组合面。
0010| 
0011| ## 审查范围与证据口径
0012| 
0013| - 已核实 HEAD 为 `43f356b`。
0014| - 阅读了 R3 报告、FIX3_REPORT、BUILD_LOG 末两节、有关源码及回归测试。
0015| - 当前工作树未包含独立的 `PROJECT_BOOK.md` 和 `IMPLEMENTATION_PLAN.md`。冻结规格依据本地 `evidence/review/astra_output_round3.txt:839–1048` 保存的章节原文，以及 R3 各项裁定引用。未独立核对原始规格文件哈希。
0016| - 全程使用本地合成数据，调用实际 CSV 解析器及 `handleAuditRequest`，检查 Worker 报告和 `validateAuditReportShape`。组合测试脚本置于 `/tmp`，没有修改项目源码、测试或受版本控制的文档。
0017| - 项目实际枚举使用 `SUSPECTED_ANOMALY`。下文使用该名称，与冻结规格及源码保持一致。
0018| 
0019| ---
0020| 
0021| # 一、逐条裁定表
0022| 
0023| 为控制表格宽度，使用以下路径缩写。
0024| 
0025| | 缩写 | 当前源码或测试文件 |
0026| |---|---|
0027| | CSV | `src/io/csv.ts` |
0028| | SPL | `src/core/split-audit.ts` |
0029| | DIST | `src/core/distribution-audit.ts` |
0030| | SES | `src/core/session-audit.ts` |
0031| | AUD | `src/core/audit.ts` |
0032| | VAL | `src/core/validate.ts` |
0033| | EVD | `src/core/evidence.ts` |
0034| | WRK | `src/worker/audit.worker.ts` |
0035| | TYP | `src/core/types.ts` |
0036| | A | `tests/unit/repro-r3-astra.test.ts` |
0037| | C | `tests/unit/repro-r3-coordinator.test.ts` |
0038| | F | `tests/unit/fix3-regressions.test.ts` |
0039| 
0040| 测试评价中，**强**表示直接断言目标规格属性，**部分**表示断言覆盖目标属性的一部分，仍存在漏检可能。
0041| 
0042| | ID | 裁定 | 当前代码证据 | 回归测试位置与用例 | 理由 |
0043| |---|---|---|---|---|
0044| | M-01 | **FIXED** | CSV:170–172、201–205、223–226、528–536、543–573 | A:54、74 `second malformed field` 两变体；F:67 `two malformed fields are both unreliable` | tokenizer 保存全部错误索引，第二个畸形字段不再使用恢复值。F 为强断言，A 的非 CONSISTENT 断言较弱。 |
0045| | M-02 | **FIXED** | CSV:198–217、593–598 | A:95 `a swallowed conflicting bar must not leave the session CONSISTENT`；F:80 `an unterminated quote yields one dropped record per swallowed line` | 被吞物理行分别生成全不可靠 dropped 记录。F 强断言行号及归属，A 有冲突对照。首行自身的独立错位问题归 K-01。 |
0046| | M-03 | **FIXED** | WRK:230–235；AUD:155–158；SES:221–235、340–353、405–414、542–565 | A:129 `conflicting duplicate daily bars`；F:149 `a parse-dropped competing daily bar` | 解析及验证丢弃的日线均进入 session。双顺序、明确状态和 RowRef 均有强断言。 |
0047| | M-04 | **FIXED** | CSV:433–440、469–481、799；WRK:187–208；SPL:785–803；EVD:121–127 | A:148 `an over-limit actions file`；F:173 `an unavailable prices file` | 整文件拒绝已传递至相关检查。A 只检查 missingEvidence 正则，F 检查明确状态、错误码及结构。逐行删除后的记录存在性另计 K-02。 |
0048| | M-05 | **FIXED** | DIST:852–855、877–881 | A:170 `dropped cash row dated after the interval`；C:148 `dropped cash row after the interval` | 可靠日期用于 `(prevRow, exRow]` 筛选，两项均直接断言区间外仍 CONSISTENT。 |
0049| | M-06 | **FIXED** | DIST:353–356、604–613、705–716；SPL:272–275 | A:192 `missingEvidence does not claim the row is certainly inside the interval` | 单条不可归属行动已改用 may-fall。原测试仅排除旧字符串，未正向断言新措辞。混合确定性分组另计 K-05。 |
0050| | M-07 | **FIXED** | CSV:453–460、581–598 | A:214 `an unterminated lone quote counts as a data record`；F:195、209 `pure blank lines`、`an unterminated span` | 含错误的空记录不再被计数阶段忽略。计数和实际删除记录数均有强断言。 |
0051| | M-08 | **PARTIALLY_FIXED** | CSV:525–527、593–604 | C:75、96 `extra leading cell`、`extra date-like cell`；F:54 `a ragged record marks every attribution field unreliable` | 普通多列、缺列已修；未终止引号无条件豁免列数错位，额外列仍可能被信任。见 K-01。 |
0052| | M-09 | **FIXED** | DIST:485–489、965–992 | C:462 `theoretical cumulative breaks when an interval endpoint may be displaced`；C:210 `distribution confirmation downgrades to SUSPECTED` | 理论及观察累计链永久断裂，区间乘数仍用于本区间判断。累计测试只覆盖 TOTAL 理论值，观察链主要由代码核实。 |
0053| | M-10 | **FIXED** | CSV:44、670–684；VAL:63–64、113–123、169–170；EVD:430–439 | A:234 `volume=-1 ...`；F:221、236 `split_num=-2`、`volume=+5 ... volume=5.0` | 可选符号整数进入 bigint，再由验证层判域违反。负量、负比例、正号、非整数均有规格断言。 |
0054| | R-04 | **PARTIALLY_FIXED** | CSV:525–536；SES:518–534 | A:54、95；F:102 `a malformed session_date downgrades only its own symbol` | 普通畸形和吞行已覆盖，但 K-01 的错位 intraday 首行仍能使 X session 误 CONSISTENT。 |
0055| | R-05 | **PARTIALLY_FIXED** | CSV:525–527；DIST:836–849、862–881 | F:125 `a dropped cash row with reliable symbol but unreliable date`；C:303 `unattributable dropped action row` | 普通区间传播、日期过滤和合成组已修；K-01 可令被删现金行错误排除 X。 |
0056| | N-02 | **PARTIALLY_FIXED** | CSV:498–507、525–536、543–573；TYP:215–224 | C:345、366 `unterminated quote in the symbol field`、`malformed quote on the amount field`；F:54、67 | 日历合法性和多字段标记正常，组合错位仍直接违反归属可靠性契约。 |
0057| | N-11 | **PARTIALLY_FIXED** | CSV:198–232、525–527、583–599 | A:95；C:388 `BOM + CRLF + quoted CRLF keep physical row numbers`；F:80 | 独立吞并行恢复成功。未终止记录自身存在已可证明的错位时仍错误保留身份，属于同一恢复契约。 |
0058| | N-14 | **FIXED** | CSV:534–536、556–560；SPL:247–257；DIST:829–835 | A:74 `second malformed field (action_type) must not be trusted as known cash`；F:67 | 畸形 action_type 的恢复值不会再被识别为已知现金类型。额外列导致整体错位属于 K-01；未知类型的标志语义见 K-06。 |
0059| 
0060| ### 裁定汇总
0061| 
0062| | 裁定 | 数量 | ID |
0063| |---|---:|---|
0064| | FIXED | 10 | M-01–M-07、M-09、M-10、N-14 |
0065| | PARTIALLY_FIXED | 5 | M-08、R-04、R-05、N-02、N-11 |
0066| | NOT_FIXED | 0 | — |
0067| 
0068| 五条 PARTIALLY_FIXED 共用 K-01 根因，严重度统计只计一次。
0069| 
0070| ---
0071| 
0072| # 二、归属可靠性矩阵抽查
0073| 
0074| ## 2.1 输入构造与断言标准
0075| 
0076| 使用与 `A:16–22` 一致的明确口径配置。
0077| 
0078| - `priceBasis=UNADJUSTED`
0079| - `volumeBasis=UNADJUSTED`
0080| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`
0081| - `dividendsFieldSemantics=ORDINARY_ONLY`
0082| 
0083| 基础数据如下，X、Y 两个 symbol 分别构造相同对照。
0084| 
0085| | 基线 | 构造 | 实测基线 |
0086| |---|---|---|
0087| | S，记录型拆股 | 03-05 至 03-09 收盘 100、量 1；03-10 至 03-14 收盘 50、量 2；03-10 明确 2:1 拆股 | X、Y 均 CONSISTENT |
0088| | H，无记录假设 | 同 S 的日线，移除有效拆股记录 | X、Y 均 SUSPECTED_ANOMALY |
0089| | D，现金分配 | 03-09 Close=100、AdjClose=98；03-10 两者均为 100；现金分红 2 | X、Y 均 CONSISTENT |
0090| | T，session | 03-10 日线 OHLC 全 50、量 2；regular bar 与之相同 | X、Y 均 CONSISTENT |
0091| 
0092| 以下使用简写：
0093| 
0094| - `d` = `2026-03-10`，`o` = `2026-03-11`。
0095| - `V` = `50,50,50,50,50,2`，用于 prices。
0096| - `B` = `2026-03-10T10:00:00Z,regular,50,50,50,50,2`，用于 intraday。
0097| - `C` = CONSISTENT，`I` = INDETERMINATE，`S` = SUSPECTED_ANOMALY，`F` = CONFIRMED_INCONSISTENCY。
0098| - `p22`、`a4`、`i4` 分别表示相应角色文件的物理行号，Worker 使用 `role:fileName` 身份。
0099| - 四项断言顺序为 **方向 / 作用域 / 措辞 / RowRef 与 missingEvidence**。
0100| - `—` 表示该项不应产生降级证据，实际也未产生。对于 H，状态维持 S 仍须验证相关证据是否增加。
0101| 
0102| ## 2.2 实测矩阵
0103| 
0104| | # | 组合及追加关键行 | 预期 | 实际结果及路径 | 四项断言 / 判定 |
0105| |---|---|---|---|---|
0106| | 01 | T，symbol 畸形 `"Y"z,d,B` | X、Y 均 C→I | X、Y 均 I，i4 may belong。CSV:223–226、536 → SES:527–534、425–434 | ✓✓✓✓ 正确 |
0107| | 02 | T，日期坏 `X,bad,B` | X→I，Y 保持 C | X I 引 i4，Y C。CSV:498–507 → SES:527–534 | ✓✓✓✓ 正确 |
0108| | 03 | T，双坏 `,bad,B` | 跨 symbol 全降 I | X、Y 均 I，引 i4，归属未知。SES:517–534、325–338 | ✓✓✓✓ 正确 |
0109| | 04 | T，ragged 缺列 `Y,d,bad` | 全降 I | X、Y 均 I，引 i4。CSV:525–527、601–604 → SES:527–534 | ✓✓✓✓ 正确 |
0110| | 05 | T，ragged 多列 `Y,d,B,extra` | 全降 I | X、Y 均 I，引 i4，未按 Y 精确归属。CSV:525–527 → SES:527–534 | ✓✓✓✓ 正确 |
0111| | 06 | S+T，日线缺 symbol、日期命中 `,d,bad,50,50,50,50,2` | 两机制、两个 symbol 均 C→I | 四个检查均 I，均引 p22，may。SPL:239–246；SES:542–549 | ✓✓✓✓ 正确 |
0112| | 07 | S+T，缺 symbol、日期窗口内但 session 不命中 `,o,bad,50,50,50,50,2` | S 双降，T 双保留 | 两个 SPLIT 为 I 引 p22，两个 SESSION 为 C。SPL:202–214、239–246；SES:542–549 | ✓✓✓✓ 正确 |
0113| | 08 | S+T，缺 symbol、完整窗口外 `,2026-03-15,V` | S、T 均保持 C | 四个检查均 C，无误引。SPL:209–213；SES:545–548 | ✓✓—— 正确 |
0114| | 09 | S+T，可靠 X、日期坏 `X,bad,V` | X 两检查降 I，Y 均保持 C | X SPLIT、SESSION 均引 p22，Y 无降级。TYP:265–267；SPL:240–245；SES:545–549 | ✓✓✓✓ 正确 |
0115| | 10 | S+T，日线 OHLC 矛盾 `X,d,50,40,50,50,50,2` | X 两检查降 I，Y 不变 | X 两检查均 I，p22 确定覆盖；Y C。VAL:58–75 → WRK:54–73 → SPL:239–246、SES:542–549 | ✓✓✓✓ 正确 |
0116| | 11 | D，现金缺 symbol、区间内 `,d,cash_dividend,2,,` | X、Y 均 C→I | 双 I，a4，may fall。DIST:836–849、877–881、705–710 | ✓✓✓✓ 正确 |
0117| | 12 | D，现金缺 symbol、区间外 `,o,cash_dividend,2,,` | X、Y 均保持 C | 双 C，无降级证据。DIST:852–855、877–881 | ✓✓—— 正确 |
0118| | 13 | D，现金日期坏 `X,bad,cash_dividend,2,,` | X→I，Y 保持 C | X I 引 a4，Y C。DIST:877–881、705–710 | ✓✓✓✓ 正确 |
0119| | 14 | D，金额坏、归属可靠 `X,d,cash_dividend,bad,,` | X→I，确定覆盖 | X I，a4，`falls in the interval`；Y C。DIST:837–845、872–875、593–603 | ✓✓✓✓ 正确 |
0120| | 15 | S+D，类型畸形 `X,d,"cash_"dividend,2,,` | X 两机制降 I，Y 不变 | X 两机制 I，引 a4；未将恢复值作为可靠现金类型。CSV:534–536、556–560；SPL:251–257；DIST:829–845 | ✓✓✓✓ 正确，合成组另见 K-03 |
0121| | 16 | S+D，symbol 和类型均畸形 `"Y"z,d,"cash_"dividend,2,,` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。CSV:223–226、536；SPL:247–257；DIST:877–881 | ✓✓✓✓ 正确 |
0122| | 17 | S+D，双坏拆股 `,bad,stock_split,,2,1` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。SPL:247–257；DIST:887–898 | ✓✓✓✓ 正确 |
0123| | 18 | H，窗口内缺 symbol 拆股 `,d,stock_split,,2,1` | 两假设仍 S，增加归属不明证据 | 均 S，引 a2，may；仍有无记录断言。SPL:785–803、844–866、888–890 | ✓✓✗✗ **K-02** |
0124| | 19 | H，窗口外缺 symbol 拆股 `,2026-03-15,stock_split,,2,1` | 两假设保持 S，不附加该删除行 | 双 S，无 a2。SPL:202–214、844–852 | ✓✓—— 正确 |
0125| | 20 | H，验证删除 `X,d,stock_split,,-2,1` | X 保持 S，须说明存在不可用拆股记录 | X S，a2 确定落窗，同时称无拆股记录；Y S。VAL:113–123 → WRK:221–227 → SPL:785–803 | ✓✓✗✗ **K-02** |
0126| | 21 | D，确定现金行与未知现金行同现，a4=`X,d,cash_dividend,bad,,`，a5=`,bad,cash_dividend,2,,` | X 两行分别确定/可能，Y 仅可能 | X I 引 a4+a5，统一 may；Y I 引 a5。DIST:353–356、593–603、705–710 | ✓✓✗✓ **K-05** |
0127| | 22 | S+T，多出前导列且最后字段未闭合 `Y,X,d,50,50,50,50,50,"2` | X、Y 均降 I | X 两项仍 C，Y 两项 I，仅 Y 引 p22。CSV:525–527 → SPL:240、SES:545 | ✗✗✗✗ **K-01** |
0128| | 23 | D，错位且未闭合 `Y,X,d,cash_dividend,2,,"bad` | X、Y 均降 I | X C，Y I；X 未引 a4。CSV:525–527 → DIST:877–881 | ✗✗✗✗ **K-01** |
0129| | 24 | S，错位类型 `X,d,cash_dividend,stock_split,,2,"1` | 不能排除拆股，跨 symbol 降 I | X、Y 拆股均 C，错误排除为现金。CSV:525–527、556–560 → SPL:251–252 | ✗✗✗✗ **K-01** |
0130| | 25 | S，无跳变的明确拆股矛盾，同时追加 #22 | X、Y 均 F→S | X 仍 F，Y S；X 声称窗口完整。CSV:525–527 → SPL:239–246、410–419、441 | ✗✗✗✗ **K-01** |
0131| 
0132| ### 2.3 未终止记录首行专项
0133| 
0134| 单独构造相同日线、两条有效 intraday 基准行，然后追加：
0135| 
0136| ```csv
0137| Y,2026-03-10,"bad
0138| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
0139| ```
0140| 
0141| | 场景 | 预期 | 实际 | 判定 |
0142| |---|---|---|---|
0143| | 只有首行未闭合，无尾部 | Y 降 I，X 保持 C | X C；Y I，引 i4，确定归属 | ✓✓✓✓ |
0144| | 首行未闭合并吞下一行 | X、Y 均降 I | X I 引 i5；Y I 引 i4+i5 | 方向、范围、引用正确；Y 混合措辞见 K-05 |
0145| | 两个畸形字段再加未闭合字段，尾部 CRLF | 首行及尾部均保守传播，未终止 issue 一条 | X I，引 i3+i4；只有一条 `PARSE_UNTERMINATED_QUOTE` | ✓✓✓✓ |
0146| | 首行已经多出列，再遇未闭合字段，无尾部 | 首行整体不可靠 | X 保持 C，错误保留了 Y 身份 | K-01 |
0147| 
0148| 实现路径为 `CSV:198–217、525–536、593–598 → SES:518–534`。
0149| 
0150| **专项结论：**正常对齐时首行的精确归属没有吸收被吞行，尾部完整保守传播。偏离①只在首行对齐仍然成立时安全。当前代码把所有未终止记录都视为可以保留前缀，范围过宽。
0151| 
0152| ### 2.4 恢复值、验证标志及多检查传播
0153| 
0154| | 核查项 | 结论 | 证据 |
0155| |---|---|---|
0156| | 第二个畸形 symbol 的恢复值参与精确匹配 | 未发现 | CSV:534–547 逐错误字段排除；DIST:837–838 要求 symbol 和日期均可靠 |
0157| | `"cash_"dividend` 恢复为已知现金类型 | 未发现普通 tokenizer 恢复值误用 | CSV:556–560、570；SPL:251–252 |
0158| | 列错位造成表面合法的现金类型 | **有问题** | K-01，未终止分支豁免 ragged 保护 |
0159| | 验证段日线、intraday 归属可靠 | 成立 | CSV:606–611、645–649、690–693；WRK:54–73 |
0160| | 验证段 actions 三个字段可靠 | 成立 | CSV:750–764、696–711；WRK:221–227。必须先通过枚举、日期和 symbol 解析 |
0161| | 未识别 action_type 的解析删除标志 | **有问题** | CSV:556–560 对任意非空文本置可靠，见 K-06 |
0162| | 同一价格删除行同时命中 SPLIT 和 SESSION | 正常 | 矩阵 #06、#09、#10 |
0163| | 同一类型不明行动同时命中 SPLIT 和 DISTRIBUTION | 正常 | 矩阵 #15、#16、#17 |
0164| 
0165| ---
0166| 
0167| # 三、新代码面核查
0168| 
0169| ## 3.1 Tokenizer 吞并传播
0170| 
0171| **结论：有问题，主要为 K-01。物理行追踪本身通过。**
0172| 
0173| ### 行号与计数实测
0174| 
0175| | 输入情形 | dataRowCount | 已解析 | dropped 物理行 | 未终止 issue 锚点 |
0176| |---|---:|---:|---|---|
0177| | 文件首行即 `"bad`，后接 CRLF、CR 内容 | 0 | 0 | 无 | 1，整文件拒绝 |
0178| | 正常表头，第一数据行未闭合，后接 CRLF、CR | 3 | 0 | 2、3、4 | 2 |
0179| | 表头、有效数据行、未闭合行、两个被吞物理行 | 4 | 1 | 3、4、5 | 3 |
0180| | 有效行、纯空白行、独立 `"` | 2 | 1 | 4 | 4 |
0181| | 未闭合记录位于 EOF，无后续物理行 | 该记录计 1 | 0 个新增 | 首行自身 | 首行自身 |
0182| 
0183| 相关实现：
0184| 
0185| - `CSV:115–125` 将 CRLF 计为一次换行，独立 CR/LF 分别计一次。
0186| - `CSV:186–200` 正确推进引号内物理行。
0187| - `CSV:210–215` 尾部分隔符不额外生成空的 EOF 物理行。
0188| - `CSV:453–460、581` 对计数及处理采用一致的空记录判定。
0189| - `CSV:593–598` 只生成首行 issue，逐个添加被吞 dropped 记录。
0190| - `CSV:109–111` 多错误时未终止引号优先。
0191| 
0192| ### rowCount 恒等式的适用范围
0193| 
0194| 进入逐记录解析流程后，实测满足：
0195| 
0196| ```text
0197| dataRowCount = rows.length + droppedRows.length
0198| ```
0199| 
0200| 该等式**不能无条件扩展到整文件拒绝**。
0201| 
0202| 例如 `TOO_MANY_ROWS` 情形下，实际 `dataRowCount=10001`，`rows=[]`，`droppedRows=[]`。列结构拒绝也可能保留已统计的行数。对应 `CSV:453–481`。
0203| 
0204| 这符合整文件拒绝时保留逻辑输入规模、避免虚构逐行删除事实的设计。建议将该例外写入计数契约。未另计缺陷。
0205| 
0206| 表头未终止则由 `CSV:433–440` 直接整文件拒绝，未进入数据记录处理。该行为与数据区域未终止的处置应明确区分。
0207| 
0208| ## 3.2 被删日线传播至 session
0209| 
0210| **结论：正常归属路径正确，组合错位受 K-01 影响。**
0211| 
0212| | 情形 | 实际结果 | 判定 |
0213| |---|---|---|
0214| | 50 日线在前、70 日线在后，intraday=50 | I，引被删第 3 行 | 正确 |
0215| | 70 日线在前、50 日线在后 | I，引被删第 3 行 | 正确 |
0216| | OHLC 矛盾行在前，有效行在后 | I，引被删第 2 行 | 正确 |
0217| | 有效行在前，OHLC 矛盾行在后 | I，引被删第 3 行 | 正确 |
0218| | 非数值竞争日线 | I，引用解析删除行 | 正确 |
0219| | symbol 不可靠，日期命中 | 对相同 sessionDate 跨 symbol 降 I | 正确 |
0220| | symbol 不可靠，日期不命中 | 保持原状态 | 正确 |
0221| | 日期不可靠，symbol 可靠 | 只降该 symbol | 正确 |
0222| 
0223| 代码证据：
0224| 
0225| - `VAL:70–93` 无效日线不会占用唯一键，首个有效行胜出。
0226| - `WRK:215–235` 解析删除和验证删除汇入统一输入。
0227| - `AUD:155–158` 两路 dropped 输入均传给 `checkSessions`。
0228| - `SES:221–235` 对竞争日线直接判 I。
0229| - `SES:340–353、405–414` 输出 `SESSION.DROPPED_DAILY_BAR`、原始行引用及日线歧义/缺失说明。
0230| 
0231| **关于降级方向的口径差异：**用户概括中包含 CONFIRMED→SUSPECTED，但 M-03 原裁定及 `docs/DATA_DICTIONARY.md:262` 明确要求竞争日线导致 session INDETERMINATE。此处采用更具体的 M-03 冻结裁定，两种顺序均 I 为正确行为。
0232| 
0233| ## 3.3 文件级不可用
0234| 
0235| **结论：检查方向及报告结构正确，报告 limitations 存在 K-04。**
0236| 
0237| 全部下列 Worker 结果都成功返回，`validateAuditReportShape` 均为空数组。
0238| 
0239| | 输入 | 验证 finding | 相关检查 | limitations |
0240| |---|---|---|---|
0241| | actions 10001 行 | `TOO_MANY_ROWS` | 无记录假设 S，明确 `no usable ... unavailable: TOO_MANY_ROWS` | 只称该文件存在解析或验证错误 |
0242| | prices 字节 `FF` | `INVALID_UTF8` | SPLIT、DISTRIBUTION、SESSION 均 I；相关检查说明 prices 不可用 | 未区分整体拒绝和部分解析 |
0243| | intraday 首行未闭合 | `PARSE_UNTERMINATED_QUOTE` | 不产生虚构 SESSION；其他检查正常 | 只称 intraday 解析不完整 |
0244| | intraday 缺必要列 | `MISSING_REQUIRED_COLUMN` | 无 SESSION；保留验证结果 | 同上 |
0245| | prices 21 个 symbol | `TOO_MANY_SYMBOLS` | 依赖检查均 I，明确 prices 不可用 | 称存在未命名的输入错误 |
0246| | 只有超 symbol 限额的 prices | `TOO_MANY_SYMBOLS` | 只有验证发现，无可构造的业务事件 | 无具体文件级不可用说明 |
0247| 
0248| 代码追踪：
0249| 
0250| - 解析拒绝码 `CSV:325、422、430、439、466、471、479、799`。
0251| - 验证限额转不可用 `WRK:187–208`。
0252| - 拆股假设文件级措辞 `SPL:785–803`、`EVD:121–127`。
0253| - prices 不可用的证据 `SPL:420–424`、`DIST:690–695`、`SES:399–404`。
0254| - 结构化不可用事实未传播至 limitations，见 `AUD:98–114、175`。
0255| 
0256| 当前只有 prices 验证层具有 `TOO_MANY_SYMBOLS` 检查，见 `VAL:41–49`。actions 和 intraday 的超行数通常已经被解析层拦截，不能把 Worker 的通用分支存在视为所有角色均实际经过该验证分支。
0257| 
0258| ## 3.4 带符号整数
0259| 
0260| **结论：本轮范围内正确。**
0261| 
0262| | 关键值 | 解析及验证结果 | 判定 |
0263| |---|---|---|
0264| | `volume=-0` | `0n`，无 `INVALID_VOLUME` | 正确 |
0265| | `volume=+5` | `5n`，无验证错误 | 正确 |
0266| | `volume=-2` | `-2n`，进入 `INVALID_VOLUME` | 正确 |
0267| | `split_num=-2` | `INVALID_SPLIT_RATIO`，CONFIRMED | 正确 |
0268| | `split_den=-1` | `INVALID_SPLIT_RATIO` | 正确 |
0269| | `123456789012345678901234567891` | 完整 bigint，日线与 intraday 相同大整数时 SESSION 为 C | 正确 |
0270| | `5.0` | `INVALID_NUMBER` | 正确 |
0271| | `+` | `INVALID_NUMBER` | 正确 |
0272| | `--5` | `INVALID_NUMBER` | 正确 |
0273| | ` 5` | trim 后 `5n` | 符合已有 CSV 字段统一 trim 语义 |
0274| 
0275| 代码证据：
0276| 
0277| - `CSV:44、633–636、670–684` 可选单个符号、数字及 64 字符界限。
0278| - `VAL:63–64、113–123、169–170` 域检查。
0279| - `EVD:430–439` 域违反属于确定性验证矛盾。
0280| - `SES:122、148–152、189` 使用 bigint 聚合、字符串及 Decimal 比较。
0281| - `SPL:340–341、669–670、750–751` 从 bigint 进入 Decimal。
0282| - `src/core/decimal.ts:3–7` 使用 `new Decimal(value.toString())`，没有先转 JavaScript Number。
0283| 
0284| 精度边界需要明确：bigint 存储、求和及文本输出保留整数精度，后续 Decimal 比率运算采用项目既定 **28 位有效数字**。不能将其描述为所有后续算术均具有无限精度。未发现本轮整数修改引入 Number 转换或整数溢出。
0285| 
0286| ---
0287| 
0288| # 四、新发现
0289| 
0290| ## K-01 — Ragged 多列与未终止引号组合使错误身份重新可信
0291| 
0292| **严重度：P0，发布阻断。**
0293| 
0294| **位置**
0295| 
0296| - `src/io/csv.ts:525–527、528–536、543–573、593–604`
0297| - `src/core/split-audit.ts:239–257、410–419、441`
0298| - `src/core/distribution-audit.ts:836–849、877–881`
0299| - `src/core/session-audit.ts:518–534、542–549`
0300| 
0301| ### 根因
0302| 
0303| 当前实现为：
0304| 
0305| ```ts
0306| const alignmentUnreliable = detail?.swallowed === true
0307|   || (cells.length !== header.length
0308|     && detail?.tokenized?.unterminatedFieldIndex === undefined);
0309| ```
0310| 
0311| 存在未终止字段时，整个列数不等条件被豁免。
0312| 
0313| 未闭合引号可以解释后续分隔符被吞并导致的列数不足，却无法解释**已经在引号前出现的额外列**。当实际列数已经超过表头，固定索引提取出的 symbol、日期、类型仍可能只是错位文本。
0314| 
0315| ### 本地行为复现 A：拆股及 session
0316| 
0317| 使用矩阵 S+T 基线，在 prices 第 22 行追加：
0318| 
0319| ```csv
0320| Y,X,2026-03-10,50,50,50,50,50,"2
0321| ```
0322| 
0323| prices 有 8 列，该记录已经产生 9 个单元格，最后一个引号未闭合。
0324| 
0325| 通过实际 Worker 审计，结果为：
0326| 
0327| | 检查 | 应有 | 实际 |
0328| |---|---|---|
0329| | X SPLIT | INDETERMINATE | **CONSISTENT** |
0330| | Y SPLIT | INDETERMINATE | INDETERMINATE |
0331| | X SESSION | INDETERMINATE | **CONSISTENT** |
0332| | Y SESSION | INDETERMINATE | INDETERMINATE |
0333| 
0334| X 检查没有引用第 22 行，拆股 missingEvidence 甚至显示：
0335| 
0336| > The window and basis declarations are complete.
0337| 
0338| 对照组只去掉额外的未闭合引号，保留相同的前导错位列：
0339| 
0340| ```csv
0341| Y,X,2026-03-10,50,50,50,50,50,2
0342| ```
0343| 
0344| 四个检查全部正确降为 I，均引用第 22 行。
0345| 
0346| 这证明增加一个解析错误反而恢复了确定性结论。
0347| 
0348| ### 本地行为复现 B：错误 CONFIRMED
0349| 
0350| 将上述基线的拆股后价格改为 100，保留明确 2:1 拆股，使未受删除影响时产生确定性矛盾。
0351| 
0352| 追加同一未闭合错位行后：
0353| 
0354| - 期望 X、Y 均从 CONFIRMED 降为 SUSPECTED。
0355| - 实际 X 仍为 **CONFIRMED_INCONSISTENCY**。
0356| - Y 正确降为 SUSPECTED_ANOMALY。
0357| 
0358| ### 本地行为复现 C：现金分配
0359| 
0360| 矩阵 D 基线追加：
0361| 
0362| ```csv
0363| Y,X,2026-03-10,cash_dividend,2,,"bad
0364| ```
0365| 
0366| 实际 X 分配仍 **CONSISTENT**，Y 为 INDETERMINATE。X 没有引用删除行。
0367| 
0368| ### 本地行为复现 D：action_type 错位
0369| 
0370| 矩阵 S 基线追加：
0371| 
0372| ```csv
0373| X,2026-03-10,cash_dividend,stock_split,,2,"1
0374| ```
0375| 
0376| 实际 X、Y 拆股全部保持 CONSISTENT。代码将错位得到的 `cash_dividend` 视为可靠现金标签，直接排除了拆股传播。
0377| 
0378| ### 本地行为复现 E：intraday 自身错位
0379| 
0380| X 日线和有效 regular bar 均为 50，追加：
0381| 
0382| ```csv
0383| Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2
0384| ```
0385| 
0386| X SESSION 实际仍为 **CONSISTENT**。
0387| 
0388| ### 规格依据与修复方向
0389| 
0390| PROJECT_BOOK §6.2、§6.3、§6.4、§6.5、§7.4，IMPLEMENTATION_PLAN §0，以及 M-08 的逐字段可靠性裁定。
0391| 
0392| 至少应保证已超过表头列数的记录无条件全归属不可靠。未终止字段只能在前缀对齐仍成立时保留前缀可靠性。补齐上述五个 Worker 回归，并直接断言三标志、被删行 RowRef 和确切降级状态。
0393| 
0394| ---
0395| 
0396| ## K-02 — 已存在但被删除的拆股记录仍被描述成记录不存在
0397| 
0398| **严重度：P1，发布阻断。**
0399| 
0400| **位置**
0401| 
0402| - `src/core/split-audit.ts:785–803、844–866`
0403| - `src/core/evidence.ts:119–127、212–239`
0404| - `src/worker/audit.worker.ts:221–227`
0405| 
0406| ### 输入和复现
0407| 
0408| 使用矩阵 H 基线，actions 只有：
0409| 
0410| ```csv
0411| symbol,ex_date,action_type,cash_amount,split_num,split_den
0412| X,2026-03-10,stock_split,,-2,1
0413| ```
0414| 
0415| 本地通过 Worker 运行，获得：
0416| 
0417| - `INVALID_SPLIT_RATIO`，验证结论 CONFIRMED。
0418| - X 的 `SPLIT_LIKE_JUMP_NO_RECORD`，SUSPECTED。
0419| - `SPLIT.DROPPED_ROWS` 正确引用 actions 第 2 行。
0420| - 同一 finding 的反证却写：
0421| 
0422| > No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0423| 
0424| missingEvidence 同时声称：
0425| 
0426| > A corporate action record for the suspected split is missing.
0427| 
0428| 这些陈述与实际输入冲突。记录明确存在，缺少的是有效拆股比例。
0429| 
0430| 另以 `,2026-03-10,stock_split,,2,1` 运行，无法确定 symbol 的删除行也没有阻止绝对的无记录断言。
0431| 
0432| ### 期望
0433| 
0434| 依据 §6.2、§6.5、§7.4 和计划 §0：
0435| 
0436| - 可靠归属且已知为拆股的删除行，应说明已提供拆股记录但无法用于计算。
0437| - 可能属于该窗口的未知归属行动，应说明无法确定是否存在适用记录。
0438| - 只有输入和相关归属足以排除适用记录时，才能作确定的无记录陈述。
0439| 
0440| M-04 已经修复整文件拒绝分支，但未覆盖逐行删除这一独立通道。
0441| 
0442| ---
0443| 
0444| ## K-03 — action_type 不可靠时，合成分配组仍断言存在现金分配记录
0445| 
0446| **严重度：P1，发布阻断。**
0447| 
0448| **位置**
0449| 
0450| - `src/core/distribution-audit.ts:375–377、496–512、829–845`
0451| - `src/io/csv.ts:534–536、556–560`
0452| 
0453| ### 输入和复现
0454| 
0455| 使用矩阵 H 的价格基线，actions 唯一数据行为：
0456| 
0457| ```csv
0458| X,2026-03-10,"cash_"dividend,2,,
0459| ```
0460| 
0461| 本地 Worker 结果：
0462| 
0463| - `INVALID_CSV`。
0464| - 拆股假设 S。
0465| - 合成 DISTRIBUTION 为 I。
0466| - `DIST.ACTION_RECORD` 引用 actions 第 2 行，observed 为：
0467| 
0468| ```text
0469| cashDividend=0, ordinary=0, capitalGain=0,
0470| returnOfCapital=0, unknown=0
0471| ```
0472| 
0473| 解释为：
0474| 
0475| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
0476| 
0477| ### 问题与期望
0478| 
0479| 该行的 action_type 已被正确标为不可靠，实际无法确认它是现金分配。保守地将它纳入两条检查通道是正确的，但证据不能进一步断言其现金身份，更不能让全零聚合值看上去像已观测到的金额。
0480| 
0481| 依据 §6.3、§6.5、§7.4 和计划 §0，应明确区分：
0482| 
0483| - 有可靠现金类型，但金额缺失。
0484| - 行动类型未知，可能涉及现金分配。
0485| - 未提供可用现金金额，无法计算。
0486| 
0487| 建议对合成组增加来源分类，并在没有可靠现金记录时使用 unavailable/unknown 表述。
0488| 
0489| ---
0490| 
0491| ## K-04 — 整文件不可用事实在 limitations 中退化为普通解析错误
0492| 
0493| **严重度：P2。**
0494| 
0495| **位置**
0496| 
0497| - `src/core/audit.ts:98–114、136、175`
0498| - `src/core/validate.ts:21–23、46–49`
0499| - `src/worker/audit.worker.ts:161–165、187–208`
0500| - `src/core/evidence.ts:394–411`
0501| 
0502| ### 输入和复现
0503| 
0504| 分别运行以下本地 Worker 输入：
0505| 
0506| 1. actions 10001 行。
0507| 2. prices 含非法 UTF-8 字节 `FF`。
0508| 3. intraday 表头未终止或列不足。
0509| 4. prices 含 21 个不同 symbol。
0510| 
0511| 前三类均仅返回类似下面的 limitation：
0512| 
````

