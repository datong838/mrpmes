task: N59
# ADM-02 终端设备与内部通知 研究报告

- 检查项：N59（菜单15 / 来源：§7.1 菜单15·配置与终端）
- 左侧菜单：菜单15 · 配置与终端（路由：`terminal-governance`）
- 页段：ADM-02 ｜ 顶部业务链归属：platform（ADM-02 段）
- 前置节点 / 后置节点：前序 N58 ADM-02 主资料与受控导入（`master-imports`）；后置 N60 ADM-03 校验审批与能力治理（`configuration-governance`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「配置/规则型（兼办理/表单型）」；准备只读查 `/page/terminal-governance` 路由渲染、`terminal-governance-summary` 真口径、`terminal_identity`/`terminal_instance`/`source_device_*`/`energy_meter_binding`/`business_notice` 表行数与本地 `governanceModel`/`fixtures`/`actions`；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：配置/规则型（兼办理/表单型）
- 判断依据：本节点是平台治理「终端、设备来源与通知治理」页——登记受控终端软件实例、登记设备来源身份、建立终端设备绑定、受控撤销、发布内部业务通知（5 组办理动作，含验证签收/独立批准/原请求号回执），并展示现有设备台账与账户底数；属治理规则配置与受控办理。

## ① 有没有数据表/数据
- 结论：有账户与设备台账底数（账号 466、老库设备 100 台、临时设备 82 台），终端治理 6 张真表全 0。
- 实查证据：E1、E2（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`terminal_identity`、`terminal_instance`、`source_device_identity`、`source_device_binding`、`energy_meter_binding`、`business_notice`、`energy_meter`、`inbox_event`、`im_archive_message`、`im_archive_message_view`、`user_account`、`site`；老库 kind `legacy.full.pubsbxx`、`legacy.full.temp_sbxx`。
  - 行数 / 样本（E1/E2）：`terminal_identity` **0**、`terminal_instance` **0**、`source_device_identity` **0**、`source_device_binding` **0**、`energy_meter_binding` **0**、`business_notice` **0**、`inbox_event` **0**；`energy_meter` **1**（全库唯一 `LEGACY_DEFAULT_energy_meter` 迁移占位，`metersReal=0 / metersAnchor=1`，不是真表计）；`im_archive_message` **5** / `im_archive_message_view` **5**（IM 归档，不是本页内部通知）；`user_account` 466、`site` 旭德铝制品；老库 `legacy.full.pubsbxx` **100**、`legacy.full.temp_sbxx` **82**（不含 LEGACY 占位行，字段键 sbdm/sbmc/sbgg/syzt）。
  - 老库对照（E3）：`records_data` 中 `legacy.schema.energyMeterDevice` 1 条 schema 探针，无终端/设备绑定/内部通知类 kind。

## ② 页面是否符合该形态
- 页面实际调用的端点：`TerminalGovernanceWorkspace.tsx` 通过 `useTerminalGovernanceSummary` 调 `GET /api/tnet/page/terminal-governance-summary`（唯一真请求，1 处 fetch）；实返 `summary`：terminalIdentities 0 / terminalInstances 0 / sourceDeviceIdentities 0 / sourceDeviceBindings 0 / meterBindings 0 / meters 1（metersReal 0 / metersAnchor 1）/ businessNotices 0 / accounts 466 / legacyDevices 100 / legacyDevicesTemp 82 / siteName 旭德铝制品；`note` 自述「六张真表都没有记录……设备与账号都在，但没有一台被登记为受控终端来源、也没有一条设备绑定……登记、绑定、撤销与通知只在本页草稿完成，不签发令牌证书、不改设备状态、不落库」。
- 是否符合：**部分符合（有端面错位）**：页头 `TgRealSummary` 已如实展示真口径与「设备与账号在、无登记」的结论；但主办理区是本地合成——`governanceModel.ts` + `fixtures.json`（1,229 行、`"synthetic": true`、`DAY 2026-10-26`、收件人 3 个本地对象、`DRILL-TERM-*` 编号）+ `actions.json` **5 个命令**（`terminal.enrollAuthorized` 登记获准终端、`sourceDevice.registerAuthorized` 登记获准设备来源、`device.bindAuthorized` 建立获准绑定、`sourceIdentity.revokeAuthorized` 撤销指定身份或绑定、`notification.publishScoped` 发布范围内通知）+ 5 组（terminal/device/binding/revoke/notice）+ `useWorkspaceReducer('adm02-terminal-governance-v1')`；页底含 `<AiWorkspaceReview ws="terminal" ... />`。服务端**无任何终端/通知写端点**（grep 无 path）。
- 若「无数据」：为什么没数据（链路）：页面 → `terminal-governance-summary` 逐表 count → `terminal_identity` / `terminal_instance` / `source_device_identity` / `source_device_binding` / `energy_meter_binding` / `business_notice` 全 0；`energy_meter` 1 行是 LEGACY 占位（真表计 0）；设备台账 `legacy.full.pubsbxx` 100 台 + `temp_sbxx` 82 台与账号 466 是真数据但从未被登记为受控终端来源或建立绑定；无写端点可登记。

## ③ 前序→本节点状态衔接
- 上一节点：N58 ADM-02 主资料与受控导入（`master-imports`）；本域（platform）前序为 N56 规则参数编制、N57 质量完整材料编制。
- 上一节点结束态（状态字段/关联 id）：主资料真底（legal_entity 1 / site 1 / partner 648 / employee 4,030 / label 53）、四类暂存 47/1,692/1,051/82，但导入模板 0、导入草稿 0、退役 0；规则草稿 0、质量材料 8 项前置 0。
- 本节点能否读到：**能读到账号 466、设备台账 100 台、临时设备 82 台、场地名「旭德铝制品」**；读不到上游主资料导入模板/批次（0）与 N55 权限派任（`access_role_assignment` 0）——本页办理要求的「独立批准/验证签收/当前许可」在现有数据无对应记录；也读不到真实表计（energy_meter 仅 LEGACY 占位）；证据 E1/E2/E4。

## ④ 本节点→后节点结束态
- 下一节点：N60 ADM-03 校验审批与能力治理（`configuration-governance`）。
- 本节点办完应产出的可移交状态：终端身份/实例（`terminal_identity` / `terminal_instance`）、设备来源身份（`source_device_identity`）、终端设备绑定（`source_device_binding`，含方向/范围/原生结构/时窗）、受控撤销的结果、内部通知（`business_notice`，按收件人最小摘要）及各自原请求号/验证签收/独立批准回执。
- 现在是否有可读结束态：**无**——6 张治理表全 0、`inbox_event` 0、无写端点；页头也明写「登记、绑定、撤销与通知只在本页草稿完成，不落库」；证据 E1/E4/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有端面错位：真口径已接，5 组办理动作全本地 `fixtures.json synthetic:true`，治理表 6 张全 0、无写端点）
- 方案：
  1. **保留现有真口径与合成隔离**：`terminal-governance-summary` 与 `TgRealSummary` 不动；`fixtures.json` 明确为本地演练，不把 DRILL-TERM-* 写入真库；不把 LEGACY energy_meter 当真实表计（metersReal=0 保持）。
  2. **按 5 组动作建写端点**（后端 page 路由）：`terminal.enrollAuthorized`→`terminal_identity/terminal_instance`；`sourceDevice.registerAuthorized`→`source_device_identity`；`device.bindAuthorized`→`source_device_binding`；`sourceIdentity.revokeAuthorized`→受控撤销（保留原事件、撤销只停后续准入）；`notification.publishScoped`→`business_notice`（逐收件人范围+字段用途最小摘要）。每动作带幂等键/原请求号/版本 CAS/回执。
  3. **前置依赖**：可信验证签收与独立批准（页面路线第 3 步）需先有 N55 的账号/角色权限与审批记录（`access_*` 现 0）；表计绑定（`energy_meter_binding`）需先有真表计（N26/N27 报 energy_meter 仅 1 行 LEGACY、真 0 台）；设备来源登记依赖老库设备台账 100 台/临时 82 台的真实键映射（sbdm）。
  4. **口径标注**：账号 466（N55 已报）与设备 100/临时 82 为真实底数；「终端登记≠业务权限」「绑定≠允许采集打印」「撤销≠抹去历史」「通知≠任务完成」四条页面例外保持；IM 归档表 `im_archive_message` 5 条与本页内部通知无关须区分。
  5. **验证**：写一条终端登记 → `terminal-governance-summary` terminalIdentities 由 0 变 1；写一条通知 → businessNotices 由 0 变 1；研究阶段只写文档不改码。成本：5 组写端点后端约 1–1.5 人日 + 前端把本地 reducer `COMMIT` 改调接口约 0.5 人日；验签/审批前置依赖 N55 权限链（另立卡）。
- 待用户决策：D-66（已同步登记 `Q0-待用户决策.md`）：5 组动作（登记终端/设备来源/绑定/撤销/通知）哪些先落写端点及岗位/时限；可信验证签收与独立批准的来源（现表 0）；`terminal_identity` 与 `terminal_instance` 职责区分；内部通知与 `im_archive_message`/腾讯 IM 群的关系（页面写「不发邮件、短信或微信」）；表计绑定需等 N26 真表计；`fixtures.json` 合成案例是否清空/隔离；`business_notice` 收件人范围与已读回执口径。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：页面路线与例外写明「登记/绑定核指定可信验证签收，四类身份动作独立批准；普通新候选不能自批」「撤销核全部关联绑定」「通知逐收件人按范围和字段用途给最小摘要」——天然多岗接力（终端与设备管理岗登记→设备来源登记岗登记→验证签收岗→独立批准岗→撤销岗→通知发布岗）；6 张表全 0 且无写端点，单表表达不了独立批准/验证签收/逐收件人范围；设备 100 台、账号 466 已在册，登记与绑定必须留痕。
- Q2 若需要，协同怎么建模：发起＝终端与设备管理岗/设备来源登记岗（按 5 组动作建申请）；承接＝可信验证签收岗、独立批准岗（不得与申请人同一自然人）、撤销复核岗、通知发布岗；前置＝原件完整（终端/设备版本、自然身份、完整受影响集合、当前政策与读取权限）、验证签收有效、独立批准匹配同一原稿；时限＝**无真源不编，待用户决策（D-66）**；证据＝验证签收记录、独立批准原件、登记/绑定/撤销回执（原请求号、原输入）；关闭＝本节点以登记/绑定/撤销/通知原回执为结束态，未知只按原请求号查、不重做；业务执行许可/任务完成由对端岗位另办。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待验证签收」「待独立批准」「待核原尝试」「待读通知」待办（`PlatformTodo` 的 TGOV_TODO_META 已按真口径显示 0 条与状态）；`business_notice` 是「内部业务通知」，它是通知不是待办，已发不等已读/完成；交接面=管理岗→批准岗→撤销/后继岗位；撤销只停后续准入、保留既往事件与正式事实。
- Q4 与腾讯 IM 群关系：**本页口径明确「不发邮件、短信或微信」**（内部通知仅落 `business_notice`/内部队列，页面自称「已进入内部队列，尚无送达或已读证据」）。若未来要推腾讯 IM 群/部门群，须在 D-66 单独立项（推送范围、认领、回执）；当前研究只登记需求，不改页面口径。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/规则型兼办理型：应有终端登记/设备来源/绑定/撤销/通知各自列表或待办清单（页面已有 `PlatformTodo` 与 5 组页签），以及可派任账号/设备底数清单。
- 实际是否有数据列表：**无真实列表**——6 张治理表全 0，摘要只以文本口径展示（`TgRealSummary`）；`PlatformTodo` 行来自 `TGOV_TODO_META` 模板 + 真 count（0）；5 组页签内对象为本地 `fixtures.json`（`synthetic: true`，收件人 3 个本地对象）；无真实记录可列表。
- 列表入口/位置：页头 `TgRealSummary`（文本口径）；`PlatformTodo`（待办 5 组）；5 组页签（终端登记/设备来源登记/终端设备绑定/受控撤销/内部业务通知）；`aside` 侧栏「当前办理与下一步」。
- 数据来源端点：`GET /api/tnet/page/terminal-governance-summary`（页面实际调用，唯一真请求）；无写端点（全库无 terminal/source_device/business_notice 写路由）；关联但未接：`inbox_event` 0、`im_archive_message` 5（IM 归档，与本页通知不是同一回事）。
- 真实数据探查（E1/E2/E3）：`terminal_identity` 0、`terminal_instance` 0、`source_device_identity` 0、`source_device_binding` 0、`energy_meter_binding` 0、`business_notice` 0、`inbox_event` 0；`energy_meter` 1（LEGACY 占位，metersReal 0）；`user_account` 466；`legacy.full.pubsbxx` 100、`legacy.full.temp_sbxx` 82；`im_archive_message` 5 / view 5。
- 是否有行内点选/详情入口：**有**（5 组页签切换、表单弹层、历史与原记录 `Original` 展开），但对象是本地合成 case（`DRILL-TERM-*`、`TERM-SITE-01` 等），非真记录。
- 若「应有而无」或「有端面无数据」：为什么没数据——治理 6 表全 0 + 无写端点，页面只在本地草稿推进；设备台账 100 台/账号 466 有真数据但没有登记记录。缺口方案（只写文档）：①建 5 组写端点并接前端；②补验证签收/独立批准前置（依赖 N55 权限链）；③真表计到位后再做 `energy_meter_binding`；④`fixtures.json` 合成案例隔离，真实列表为空时按空态展示。

## 证据
```text
$ sed -n '935,938p' client/renderer/src/routes/domains.tsx
    path: '/page/terminal-governance',
    title: '终端设备与内部通知',
    render: () => <TerminalGovernanceWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/terminalGovernanceVisual | cut -c1-160
client/renderer/src/pages/d/terminalGovernanceVisual/useTerminalGovernanceSummary.ts:54:    fetch('/api/tnet/page/terminal-governance-summary', { headers: { Accept: 'application/json' } })
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/terminal-governance-summary"
{"summary":{"terminalIdentities":0,"terminalInstances":0,"sourceDeviceIdentities":0,"sourceDeviceBindings":0,"meterBindings":0,"meters":1,"metersReal":0,"metersAnchor":1,"businessNotices":0,"accounts":466,"legacyDevices":100,"legacyDevicesTemp":82,"siteName":"旭德铝制品"},"note":"终端身份 0 个、终端实例 0 个、设备来源身份 0 个、设备绑定 0 条、仪表绑定 0 条、内部通知 0 条 —— 这六张真表都没有记录；能源表计真表 0 台（energy_meter 全库另有 1 行 LEGACY_DEFAULT 迁移占位，不是表计）...现有设备台账是真的（设备信息 100 台、临时设备 82 台）、可登录账号 466 个 —— 设备与账号都在，但没有一台被登记为受控终端来源、也没有一条设备绑定。本页的登记、绑定、撤销与通知只在本页草稿完成，不签发令牌证书、不改设备状态、不落库。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'terminal_identity',count(*) from terminal_identity union all select 'terminal_instance',count(*) from terminal_instance union all select 'source_device_identity',count(*) from source_device_identity union all select 'source_device_binding',count(*) from source_device_binding union all select 'business_notice',count(*) from business_notice union all select 'inbox_event',count(*) from inbox_event union all select 'im_archive_message',count(*) from im_archive_message union all select 'im_archive_message_view',count(*) from im_archive_message_view"
terminal_identity|0
terminal_instance|0
source_device_identity|0
source_device_binding|0
business_notice|0
inbox_event|0
im_archive_message|5
im_archive_message_view|5
$ psql ... -Atc "select kind,count(*) from records_data where kind in ('legacy.full.pubsbxx','legacy.full.temp_sbxx') group by 1; select count(*) from energy_meter; select count(*) from energy_meter_binding"
legacy.full.pubsbxx|100
legacy.full.temp_sbxx|82
1
0
$ python3 -c "import json; d=json.load(open('client/renderer/src/pages/d/terminalGovernanceVisual/actions.json')); print(len(d), [a['code'] for a in d])"
5 ['terminal.enrollAuthorized', 'sourceDevice.registerAuthorized', 'device.bindAuthorized', 'sourceIdentity.revokeAuthorized', 'notification.publishScoped']
$ python3 -c "import json; d=json.load(open('client/renderer/src/pages/d/terminalGovernanceVisual/fixtures.json')); print('synthetic',d.get('synthetic'),'day',d.get('day'),'recipients',len(d.get('recipients',[])))"
synthetic True day 2026-10-26 recipients 3
$ grep -n "DRILL-TERM" client/renderer/src/pages/d/terminalGovernanceVisual/governanceModel.ts | cut -c1-120
（DRILL-TERM-BINDING- / DRILL-TERM-NEW-REGISTERED / DRILL-TERM-NEW-SOURCE / DRILL-TERM-NOTICE- / DRILL-TERM-RECEIPT- 等 7 处）
$ grep -rn "path: '.*terminal\|path: '.*source_device\|path: '.*business_notice" cloud/server/src/page/*.ts | head -6
(仅 page/terminal-governance-summary 存在，无写端点)
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：终端登记→授权→绑定→可信签收/内部通知的受控链，终端权限≠业务权限。
- **为什么这样设计**：终端登记≠权限、绑定须可信验证与独立批准（14 §7）。
- **对业务的强化与提升**：5 组动作分组清晰；账号 466/设备 100/临时 82 真底数。
- **边界与约束**：治理表 6 张全 0；5 组合成 fixtures 隔离；签收/批准依赖 N55 权限链。
- **旧系统痛点 → 本设计回应**：终端治理 6 表全 0、5 组动作全是本地合成；新设计确立「终端登记≠业务权限」，登记→授权→绑定→可信签收→撤销走受控链，权限仍由平台权限链判定，终端接入可控可撤。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §3–§4（权限与委托含终端、数据交换与通知含广播）；`128-U21` 终端设备契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`terminal-governance-summary`；5 组动作本地 `synthetic:true`；`terminal_*` 6 表 0；设备 100、临时 82。
- **审查结论与补强**：方案成立。补强：按 5 组动作建写端点（幂等键/原请求号/版本 CAS/回执），先做终端登记与内部通知；验签批准后置。
- **Q0 建议 ★最佳复核**：D-66 维持 ★A（先建 5 组写端点，每动作幂等/原请求号/版本 CAS/回执，验签与独立批准依赖 N55，合成隔离）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 28px / 行高 1.65；surface 5 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——治理 6 表全 0 + 无写端点，页面只在本地草稿推进；设备台账 100 台/账号 466 有真数据但没有登记记录。缺口方案（只写文档）：①建 5 组写端点并接前端；（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前序 N58 ADM-02 主资料与受控导入（master-imports）；后置 N60 ADM-03 校验审批与能力治理（configuration-governance）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真口径；补治理 6 表与 5 组写端点；清 fixtures synthetic；顶部「设备台账 → 登记 → 通知 → 治理」节点条；紧凑表格。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N59-终端设备与内部通知-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。
