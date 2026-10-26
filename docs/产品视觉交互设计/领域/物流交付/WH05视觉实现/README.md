# WH05 运输签收退回与费用交接：20身份代表交互稿

状态：独立稿已交协调者审查；尚未经过协调者浏览器验收，不代表整个物流领域或P14视觉设计完成。2026-10-26。

## 本稿交付

入口组件：`../../../交互原型/src/domains/transportDelivery/TransportDeliveryWorkspace.jsx`，默认无props，依赖现行WorkspaceSessionProvider。仅独占transportDelivery与本目录；未改公共App、共享样式、记忆、导航或Git。

办理前路线→具体岗位任务→原对象/分量→表单→合成结果→原历史与下一责任，覆盖WH-05实际20身份。采购/仓储/运输/客户接受/真实退回/质量决定/费用/付款分效力。所有对象以DEMO明确标识，内部符号不是有效UUID，不是实际批准或服务执行。

运输9项共用一个独立既有100件delivery；退回与费用11项共用另一明确预置原对象，界面直接说明其与当前运输Session互不冒接。这是代表场景分组，不声称跨工作区真实业务集成。冻结Session键不变，原草稿、已发生历史及结果保留；弹窗、错误、原回执查询显示与阅读勾选重挂清除。

## 原型的关键分责

- 上游实际出库已完成；consignment承接唯一责任，route发布不是装货，event登记不是采用，运输任何动作不再扣库存。
- 装100→卸90→接受60/真实拒30，另10留在原装运段短少，不装成卸100或客户实收100。接受受损属于接受分量，不能又算拒收。
- 原件撤回只改变当前解释，原件与旧采用保留；存在下游先阻断，不腾虚假额度。车次completed仍保拒收/短少案件，并非运费/结算完成。
- 退回批准只发有限许可，真实退回才加隔离库存；20+10逐组标签、原ack/sourceProof独立分配，不用FIFO或比例假定；短少无实物不能返仓。原质量来源完整仍是隔离，pending来源不自动复生范围。处置只作用未处置原物，不第二次收货、不自动退款、不倒改当时客户接受。
- 运费核定150charge−50credit=100CNY；核费不造expense。另经完整费用T/批准物化真实费用100，之后才按原allocation采用。75/25可分两组采用；每组整体校验，不能先采用150再用credit补救越额。
- 原采用反向沿原application/原符号及有据下游处置：反charge50后净50；再反credit20净70。原credit反向不是再减费用，不能冲掉已付事实。

## 来源和边界

回读memory10明确model161/selection516，WH05 page.actualActions20与516逐Unit/AV交集；准确清单、五角色与by-key、原B/R pointers/SHA见`准确来源映射.json`。读取411运输责任与412完整契约主要章节，输出截断的末段不声明全文已读。20项B/R根均定点解引用；11项退回/费用payload、required/enum/oneOf及结果根做了定点细读，批准模式按warehouse479原职责矩阵。

局部WebCrypto计算实际保存合成正文的SHA256，草稿digest/解释档ref可回到真实本地字节；它不是正式canonical算法、有效SchemaRevision/真实issuer/审批签章。这里没有以假64位hash冒可信原件。未实现的输入/动态部分逐项列在`02-逐身份覆盖与未覆盖.md`，不能以代表稿宣称20个API全分支已实现。

## 核查

`verify-transport.mjs` 12组；`verify-finance-return.mjs` 13组；`verify-render.mjs` 内存打包、主工作区及11独立表单SSR通过。没有网络调用、数据库、真实许可/费用/库存写入，也没有浏览器验收。协调者按`03-浏览器操作脚本.md`集成后实际审验。


## 2026-10-26 WH05协调者集成与首轮主线核查

接入#transport-delivery及仓储子导航，现22个工作区的部分代表场景，非完整工作区或六端。根阅读README/操作脚本、运输模型关键段、工作面；回读479 event.record/admit B/R，receiveIsolated必需字段、数量来源accepted/unreceived及质量pending/resolve和R实际结果。receive长lines输出截断，未冒完整physicalSelection/全部深层源读透，运费全部B/R和20身份所有分支仍需根继续。

根改善界面：20项分为运输安排4、原件与行程5、客户实际退回3、费用交接8四折叠组，保全部动作及父概要；摘要6卡由5+1改3+3，大屏6卡；最小字号10/11升12，不用小字装下完整体系。

浏览器实际：承接100返回唯一consignment、inventoryEffect none；路线草稿与发布不装货；record装100后仍unadmitted/有效装0，admit后装100；record/admit卸90及客户回单接受60/拒30/原load短10，图与前序均可查，不重复出库、不冒全部实收。独立退回对象许可30/实返0，再准确R001—R020实际20与R021—R030实际10，累计许可30/实返30、pending质量仍隔离，无退款、不倒改接受历史。截图transport-accepted-refused-shortage.jpg与transport-return-two-batches.jpg。

有限运输12组、退回费用13组模型及静态SSR通过；最终公共build通过。尚未根浏览器验证运费核定→独立expense→整组/分次采用与原正负份额反向、退回处置、撤采用/迟到/unknown全路径、窄屏键盘；这些不以模型通过代浏览器或真实产品验收。下一优先继续WH05费用链，并审设备EQ01/02/03和HR01；SHOP02正式转换/更正、SHOP03、平台运营、统一跨域上下文及六端仍在完整目标内。

EQ03三身份与HR01十四身份完整有限包刚交，均明确待根审、未接入口。goal active；本地波次提交不暂停，未部署正式MES/数据库。

后续费用主线根浏览器核查见03最新记录：整组净100，反charge50后净50，反credit20后净70；付款未执行。非全部20身份验收。
