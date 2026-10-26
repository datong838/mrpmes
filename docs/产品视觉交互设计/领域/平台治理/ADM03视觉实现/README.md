# ADM03 · 受准更正与临时占用恢复

2026-10-27。独立包已制作；首审D01/D02/D03及本轮缺原请求/中文/当前组计数已修复。**ADM03-ROOT-1已由根有限源审、宽窄窗实办并接入；仍未完整工作区/typed/六端验收。** 最新见[根接入核查](../../../执行/ADM03-ROOT-1受准更正与临时占用接入有限核查.md)。本包以memory10现行161-integrated516、516准确采用、517工作区/读取选择为准；旧原件与模型未修改。不是新MES后端、真实权限、数据库、银行或设备实现。

组件为 `交互原型/src/domains/correctionRecovery/CorrectionRecoveryWorkspace.jsx`，default无props，Provider键 `adm03-correction-recovery-v1`。重挂只清确认、弹窗和临时错误；原结果、历史及原未知尝试保持应用寿命内，不写localStorage或网络。刷新重建合成应用，不代表真实业务撤销。

## 办整件事的界面

同一工作区分“执行受准更正”“恢复临时占用”。先看完整路线、原件和当前条件，再选具名独立已批原件；查看、准备和本人确认均不产生批准。正常办理面展示专业中文输入、实际原量/版本、当前未决与后继责任；技术标识、原始字段和摘要进入有权详情。窄窗采用单栏，弹窗有Esc、焦点圈和返回焦点；真实宽窄窗、触控与六端适用性仍待根浏览器核验。

更正的任务路线按五个家族分别展开：准确计划/载荷与scope → 当前真实来源及依赖 → 一次领域效力与两层审计 → 原结果和领域后继。临时占用路线：原观察版 → 独立会话结束与原命令终态 → 当前守卫与精确CAS → 按原operation对账并回原编辑任务。不能把步骤点击或已读当业务完成。

## 两个入口与十一准确目标

外层是 `UNIT515-daf10adcb59e27e53380d376 / AV458-c5dfa2adb8381257445e / correction.executeApproved`。不与FIN06同code另一AV合并。临时占用是 `UNIT515-10b6919f9004bc27e0337ecf / AV460-60a929d25b12b9cc3087 / businessLock.release`。

|内层准确AV|具名可办理代表|真实本地效果与保留边界|
|---|---|---|
|d55196efb3c6c773f5f0|工程A/E两项有限切换|work_operation 8→9、4→5，路线R3→R4；原商业/实绩历史保留|
|8586d9b193d6bb0768cb|补独立劳动30分钟|追加劳动，控制版7→8；原报告、产出和材料保留|
|4880551a17c57f6e3e22|独立劳动60改45|原劳动终结、新劳动替代；不改原报告身份|
|9643de71e897f9286b84|撤误记劳动30|本报告另有具名有效20分钟，保持recorded；不借别报告劳动|
|59d693c70f338d301218|补共享分配30|组actual60保留，allocated20→50|
|45446c4f79813ce40a7c|共享40改30|组actual60保留，allocated60→50，另一报告20保留|
|50fc86312dcbfc4c2259|撤共享40|组actual60保留，allocated60→20；本报告另有独立有效20，不混组分配|
|a8d465d002a7d7c24b2b|盘点原截点100、实盘95|截点后−10、当前90调85千克；支数NULL，估值/放行不补造|
|428b6b1170d98dba2de6|原核销再反向20元|原付款100、原正60/既反10保留，当前可核销及债务未清50→70；document12→13；付款/原allocation技术版不推进，不退款|
|8a30e27e82f8a5511525|申诉依据工资+100|仅调整草稿登记4→5，责任控制6、原已付3000与申诉保留，待独立发布|
|b2326519258b440dfa29|独立依据工资−30|仅负差调整草稿登记，不删历史、不扣已付款、不退款|

表中AV前缀均为AV458。六报工AV各自保留同一pure B三模式的准确身份；当前六代表都是labor_only，**不把某AV说成只能劳动模式，也不冒物理full/scoped分支已做完**。全部五类11目标都有动态任务、原件、结果和后继说明，但不是每个目标全部业务分支或六端验收。

## 一次调用、固定批准与原结果

每个固定具名原件有自己的准确命令、native business、原计划/typed payload版本和真实JSON字节SHA、依赖、scope及独立审核者。审批不随运行时输入重造。修改原因、日期、金额、分钟、实盘、工程时点或scope后，原批准不匹配；重新查看/确认不补批。目录观察1与实际domain CAS分开。

一次native_apply生成不同的外层/内层回执、实际nativeData、独立业务投影、scope应用及本地绑定；多个scope不多调内核。真实结果对象映射保在effectApplications，不从调用方显示文字猜未来身份。原生R主字段不塞业务投影。业务效果和应用记录仅在本地接收成功时变为确定事实。

原已应用读解不需要今天仍满足原写批准、期间或执行权；它保原applicationOuterReceiptId、native receipt和结果原件，native调用0。当前输入与原已应用输入不同则拒绝，不把旧链认作新输入已执行。原应用链残缺只留完整性拒绝，不补调内核。撤权隐藏工资/资金/员工/原件字段；知道plan或key不授读取权。

提交后unknown保原对象、输入、外层key和稳定内层key。原key暂未查得不是未执行，不能换键重做。模拟查询接回原包，调用计数不增加；原生调用已尝试一次与结果尚未知分别展示。历史与原结果不因切页清空。

## 临时占用的三个结果路径

两个独立占用原件分别是“编辑会话已核结束+原命令已完成”和“孤立应用操作会话已核结束+原命令已确定拒绝”。二者均须固定批准、观察版、当前subject guard，精确比较释放一次。不解SQL/advisory锁、不终止事务、不清tenant/期间/质量围栏、不重发原命令。

1. 本次实际模拟released：注册表调用1；再次查该原结果只给readResolution=already_released，原nativeResult.outcome仍released，历史不改。
2. 独立具名历史原件outcome=already_released：条件面选择“独立原件：原结果为已释放”，读取保存的原operation及完整绑定证据，不做CAS。它不是因为注册表条目消失就猜成功。
3. CAS后持久结果未知：先计一次可能已发生的比较释放，保原operation；暂未查得继续未知，查询取得原结果不再CAS。

到期、owner未知、原命令unknown/not_found、注册表重启、观察版变化、guard拒绝和批准无效均不释放。审计F405-085/086对应161 audit_event_data前/后摘要nullable；无领域变更摘要时保NULL，不用相同hash或空串补造。读取摘要不授薪资/银行原文权。

## 来源、差异和未闭合边界

已读458五类/两层审计、459十一专用输入/原结果/重放、126劳动当前状态/共享/工资成本/提交顺序与506临时占用；161实际读233六列目录、252审计nullable及计划/载荷/scope/application/binding、报告/劳动/共享、工程与财务根。94项定点pin含516/517准确选择、B/R、所需子引用、模型表及正文；pin只是定位与指纹，不代全部深层正文已读透。

保留原合同差异：integration465 native.result固定147/current147SourceUsed；506 hold typed固定139与旧typed rows，而现516/161要求真实六列目录及domain根；outer logical465与receipt.requestSchemaVersion459亦不一致。没有改原Schema、模型或把SHA换161冒相容。

本包是准确业务字段和原nativeData的有限本地承接。nativeArchive与sourceArchive明确partialNativeTypedContent=true；完整选中原生response、当前161 typed source/签发/外层封装及事务源码尚未实现，不冒全wire或完整Schema闭合。盘点已补输入/结果的截点、复核、预检捕获、水位向量、比较审计和实际已提交对象字段，但这不把本地语义capture冒为原441完整typed collector。

尚未覆盖：六报工物理full/scoped、任意多劳动矩阵、其它盘点lineKind/piece-only/新发现桶、其它三币种汇率尾差、全部工资申诉深层proof/全时源、任意工程计划、全部当前typed私有证明/真实并发与outbox。各代表合法正常流程已可演示，不以缺后端把所有正常情况都做成缺源。

## 可复跑的作者有限检查

在仓库cwd执行bundled Node下五个脚本：

```sh
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/交互原型/src/domains/correctionRecovery/verify-model.mjs
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/交互原型/src/domains/correctionRecovery/verify-integrity.mjs
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/交互原型/src/domains/correctionRecovery/verify-missing-request.mjs
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/交互原型/src/domains/correctionRecovery/verify-render.mjs
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/交互原型/src/domains/correctionRecovery/verify-source.mjs
```

当前模型473、完整性专项387、缺请求/错误结构585断言；实际Provider默认SSR加注入状态SSR674断言（含全部11目标六出口审计用途裁剪、缺请求安全呈现、计数跨组及中文状态）；源核70形状例、18867次递归检查访问、16实际子引用文件及94项pin。次数不是唯一字段数或完成率。递归匹配检查required/额外字段/引用/分支/类型/有限字面量，DEMO标识明确豁免UUID格式；不是完整2020-12 Schema引擎，也不证明当前typed source语义、真实权限/服务或浏览器。`verify-source --write`只重建本包准确源记录；`buildFixtures.mjs`只在制作时生成具名合成原件，不能在运行时当重新批准按钮。

## 独立首审后的实质修复

A首审保留在执行/独立复核/接班待审包，原14项中13红和原审计结果SSR未覆写。早先作者473/183/70绿只覆盖较窄范围，未能证明这些守卫。当前修复后作者回归证据单列于`修复后作者回归.json`；`作者交稿验证.json`仍是修复前首交稿历史，不冒新代码指纹。

- **D01**：真实原结果核两层receipt不同且准确、plan/payload/native身份、scopeApplications/实际effectApplications、bridgeArchive双回执与scope关系、native/source/readAuthorization归档引用及真实本地字节SHA，另核首应用留存包SHA。hold核原request/key/hold观察版、registryOperation、释放前后取证与sourceArchive字节；不凭结果对象存在或scenario开关认完整。缺链只读not_applied/integrity_error，不补调native/CAS。原写批准/期间今天失效不抹历史。
- **D02**：unknown提交独立保存原command、准确target、原key、内层key/registryOperation、完整原输入和冻结packet SHA；query重新核完整冻结包/实际链，不因completed回显直接receive。变异原计划/原报告/hold/key/operation/包保持unknown，原调用数不增加。读原结果不强求今天写权限或今天来源版仍相同。
- **D03**：audit=false只返回显式标量业务摘要白名单；不返回request/nativeData/nativeResult原文、innerKey、各archive、readAuthorization、effectApplications或capture原件。result/original/payload及其余出口均核，pending原始定位展开也受audit用途限制；领域合法工资草稿/不退款等事实仍保可读摘要。

新`recordIntegrity.js`的同步SHA与WebCrypto/Node标准UTF8字节结果对照；它用于本地留存一致性，不是服务端签名、权限许可、完整typed适配或防恶意客户端证明。

### ADM03-ROOT-1缺请求与根浏览器显示修复

后续独立09两项发现：inputErrors在packet完整性路由前解构缺失prior.request，可能令Workspace渲染中断。现预检先安全判原request、business/payload和hold观察结构；缺失、null、数组或标量均给中文“原链完整性待核”，不抛TypeError、不补调native/CAS。原结果条目丢失但留存seal仍在时也保已发生语义，不能误当从未执行重做。

根浏览器另发现两项展示问题，已按原语义修复：主结果/受限最小状态用已应用、原已应用、未应用、已释放、原已释放、原链待核等中文标签，技术原值保详情；本次计数按当前group分责，更正只显示当前target的native数且CAS0，hold显示native0及当前hold的CAS数，切组不删除历史。payment→hold→payment交叉SSR已核。

证据单列`ROOT1缺请求与显示修复后作者回归.json`，原09及原D01/D02/D03红记录不覆写。作者重跑原09两项通过不冒A已复核、根真实浏览器通过或全端验收。

本子agent未开浏览器、未启服务、未改App/公共组件、其它域、项目记忆/索引/费用/导航或Git。根负责实际集成、独立源审、宽窄窗操作、注册/导航和最后验收。
