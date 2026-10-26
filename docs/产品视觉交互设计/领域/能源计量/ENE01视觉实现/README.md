# ENE-01《表计绑定换表与读数》有限交互稿

默认无props `EnergyMeteringWorkspace.jsx`、独占meteringModel与emeter-局部CSS；须公共WorkspaceSessionProvider，复用shared/calendarTime.js时间守卫。全部对象、原件、已完成来源、批准和结果为本地合成，不依赖其它工作区；不发网络、不控制仪器、不建库，不授运行权限。

## 准确范围与任务

按记忆10明确submission516/source516/product517和当前page.actualActions核准确13身份：channel四项、counter两项、reading四项、usage三项。B/R准确energy496、五角色/原key准确energy499；usage三项仍ENE01，不挪ENE02，不补造旧registerMeterEvent/confirmReading按钮。逐Unit/AV及117采用/详细/B/R/五角色位置、19当前读字段和覆盖/未覆盖见来源映射。

十五件独立合成任务涵盖正常原观察→确认→标准用量、真实边界注册、已有完整T配置、实际epoch、replacement、reset、rollover、真0、倍率边界补读、有据估算、已净占用影响、已捕获事件承接、跨月关期、缺原值与原用量UNKNOWN。正常具名完整来源可操作，不以缺源代正常路径。任务各自保事实与草稿。

办理前五阶段路线/逐步条件/责任/后继，父级hover/focus概要与返回；实际表单/原观察/当前确认/物理标准量/净占用/历史结果分层，非泛介绍卡片。

## 具体业务与保护

- **计量对象**：channel是逻辑计量边界，meter/revision是真物理档案，epoch是不可变计数纪元，segment冻结倍率/UOM/半开窗。设备主受益附当时departmentContext不是两个份额。现代权威是完整受准配置；旧energy_meter_binding不另按比例双算。新channel只unknown，不造表计/配置/用量。
- **配置与T**：独立configuration任务预置真实已准备DEMO-BUSINESS-DRAFT-T-R5、内容/依赖/完整报告/批准、既有channel和全部segment/target/拓扑。倍率2与原窗固定，变化需新的真实T与批准，不沿旧T发布。新边界任务注册后没有其真实配置T，不假造；转独立已准备任务看正常发布。限制/退役保历史，退役仅本包已有实际闭合原件任务。
- **epoch/实际变换**：真实已有物理表B登记初值0与实际时刻，无假epoch CAS版本，不发清零。replacement不同表不同epoch，reset同表不同epoch，rollover同epoch；真实两端确认版有据。990→10保原差-980，模数1000/确证1次才20，不猜次数/负差置0。换表110与新初5不能直接相减，后继分别按各epoch分段。
- **原观察与确认**：原meterRevision/readAt/namespace/key/累计值/actual或estimated/原字节与方法原件不可变；observe只unconfirmed。manual不造device/event。readingId+createdAt锚路由载荷，不猜readAt月份。确认与更正保control/previousRevision、新不可变确认版和当前resolution，原raw不覆盖。withdraw当前confirmationRevisionId/value为NULL而非原累计0；旧确认/原值留存。
- **有据估算**：独立estimate任务预置方法R2/110原件和独立批准，原estimated与确认estimated显式，不能冒measured。其余任务无估算批准则阻断，不把缺数补0。原actual与确认measured的命名分层，不混字段。
- **标准用量**：真实原冻结倍率2下100→110=20；读数更正115后同原interval修订30，旧20/R/下游冻结原输入保留，不新铸重叠quota。倍率边界100→110×2、110→120×3=50；缺10点真读先待核，补真实原观察并独立确认后才正式确认，不按时长插值或今日倍率3算60。
- **真0/范围**：0→0的真实原观察和confirmed用量0可保存；缺值无观察，restricted量NULL不混0，后继formal run/source_use须正量。BigInt6位数量与输出numeric(20,6)有限范围核；原倍率8位形状保留来源，本代表只用冻结倍率2/3/1，不冒完整倍率引擎，负子段不能互抵凑正；本例单位相同/倍率是具名原件，不通用硬写企业公式。
- **影响与经济**：原20已净占15，更正端点103的候选量6低于已用，correctUsage阻断，先限制+完整影响，限制不释放15。原读取依赖变化时旧量只作历史、不当可执行额度。netConsumed含未分摊子集，只减一次。金额/币种/估值/成本NA不是0元；ENE02另核互斥边界/四预算/唯一expense经济谱系，不重复计量/成本，不付款退款。
- **采集一次效力**：capture任务预置真实device/binding/event/capture/nativeSchema/nativeDigest/原值与今日admit_existing_capture政策，B逐值匹配110@10，成功只一个reading及source_event_consumption，不嵌套capture、不第二主效力。历史签收与今日承接权分开；observe唯一approved_capture_adapter，另外12项仅原桌面/受权助手，不能推任意触摸/移动/通用导入许可。
- **时间/期间**：所有可编辑时刻先公共合法日历/时区守卫，再作真实顺序/原窗比较，非法2/29、4/31拒绝，不让Date.parse归一。新观察真实登记截点16:05；测量不早于原epoch、不晚于本截点；gap既有12点终端原载荷创建12:05。跨月任务原9月readAt、10月createdAt，原期已关缺有界重开，不能改period/readAt绕关。

## 原尝试与有限边界

UNKNOWN固定DEMO-USAGE-UNKNOWN-1015、原输入/epoch/窗口/segments，只查原回执；不新key、interval或补成功。工作区重挂清本轮sourceRead/confirmation，保合成事实/输入/原值/unknown；切责任/改输入旧确认失效。

13身份均有有限代表，不是完整13协议验收。每任务只一条当前候选读数；任意多读数选择/全部企业估算方法/复杂epoch多子段/全部配置/T生成/全部真实批准及跨期重开/受限回路历史纠正的全分支未实现，不因此删能力。缺源/缺边界的incomplete仅计算预览；原usage.confirm/correct R固定confirmed+非空quantity，本包不伪造incomplete成功。完整来源/物理/边界/质量/费用预算锁与真实服务签发仍在工程。

有限模型脚本、内存打包/Provider SSR/CSS解析和来源指纹核对通过；未开浏览器/公共build/Git，待协调者按操作脚本实际验收。图/索引/静态核查不代产品运行、全部端或完整协议验收。
