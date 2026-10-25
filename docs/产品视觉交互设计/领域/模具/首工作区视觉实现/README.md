# MOLD-01 模具身份、试模验收与适配：首工作区有界视觉实现

组件为 `交互原型/src/domains/tooling/ToolingWorkspace.jsx`，default、无props；局部toolingModel.js/tooling.css自引，类名tooling-前缀。使用冻结WorkspaceSessionProvider，不改公共模块、路由、其它领域或技术模型。首包仅一个工作区代表任务，不是整个模具域完成。

## 准确身份与读源

由memory10明确516/517、实际产品目录page.actualActions与516精确交集，首个模具页确认为 **MOLD-01《模具身份试模验收与适配》**，共4身份：mold.accept一主任务，master.mold.createDraft/reviseDraft/publishDraft三个另授主数据子任务。模具全域23中的其它19未纳本包写实现。

本次回读模具设计准备README、关键任务/端边界、NULL资格日期，08当前模具主文、mold493new联合正文§1—3、mold489验收§5；按所选B/R追mold489→mold488准确ref，逐节点核对4项选择/详细/B/R/logical共26节点。补读488 `/$defs/master.fields`、489 `/$defs/acceptance.basis.selection`、ordinary/typed文档结构的相关引用。精确路径、pointer、SHA和逐项未覆盖见 `4准确身份来源与覆盖.json` 及读源记录。

原B：主数据fields必须含siteId/code/itemId/ownerPartnerId/cavityCount/receivedOn；三个可空身份/日期保显式NULL，真实正腔数不能凭默认1。publish输入保draft/contentDigest/dependencySnapshot/effectiveAt/validationReport，不自造业务字段。验收保真实inspection、trialReportIds、guaranteeRevisionId、decision、evidenceRevisionIds、requestedCompatibilityScope typed原件及qualificationBasisSelection。负结论可trial=[]/guarantee=NULL，仍必须有真实inspection，不伪无lot/无inspection的台架扩展已完成。

## 代表办理链与分支

四个独立合成任务：新模具从定义到首次资格、试模/保证缺源的负结论、维修后的复验、原accept UNKNOWN。每项有五步完整办前路线、各岗前提/完成证据/边界，父级hover和键盘概要提示，详情返回，动态表单及按真实本地结果派生的任务状态。

1. 新定义：实际腔数初始空白；未知只保编制，不能保存默认1。登记草稿、修改并保存新版本、另授发布人查看同修订资料后发布。原R publicationEffect=created_pending_qualification、technicalQualificationGranted=false，不能当验收或接收。
2. 首次验收：引用同原定义修订/检验/试模/保证及Scope，另由获权技术视图核资料并记真实结论；accepted→granted_initial/ready，但custodyChanged/financialPaymentEffect均false。ready不等到位、空闲、任意机台适用或开机许可。
3. 负结论：保证NULL/试模缺失阻断accepted，仍能有据记录rejected→not_granted或restricted；不补造试模/保证UUID。当前inspection保真实合成引用。
4. 维修复验：basis固定同maintenance/current event，不能改成initial绕维修；accepted只能awaiting_maintenance_restore，资产仍repair。restoreQualified及当前位置/占用/hold/交接/质量/独立责任由MOLD03另办。
5. UNKNOWN：固定原mold.accept输入/basis/版本/key。查询仍未知，不改原输入或再验收；界面把原最后可证状态与本次效力待核分开，不能冒当前ready或失败。

五轴分别显示技术资格、真实保管位置、寿命、维修和费用；占用/hold另在位置栏明确待核，不能把它省成idle。寿命期初/完整累计未齐不补0；无读取权费用不当未收费/0或unknown；本accept不产生支付。定义receivedOn保date或NULL，不补午夜，不代表MOLD02实际receive。相关人员资格valid_to真实NULL代表无期限，保原date粒度按工厂日历；不等当前IAM/任职/独立责任已通过。

## 保管两腿与后继边界

MOLD02六动作不属于本4身份，本页只有后继任务说明/详情，没有借还写按钮。图示prepare只prepared；dispatch是真发出和在途，receive须同transfer/originalDispatchEventId，由真实接收责任本人办理；归还也重走两实际腿。维修案例已提供的DEMO返厂dispatch/receive是既有合成资料，不是本页新生成。

receive当前准确logical enum仅interactive_desktop，不能因Web/触摸/移动展示同页默认准入，AI/管理员不能代签。本4身份logical主要enum为interactive_desktop/authorized_assistant，createDraft另有approved_import_adapter；这些是原渠道约束，不是已授六端权限、任意代理或通用导入授权。接收强限制指针保在本领域准备包及4项映射说明，协调者负责跨域端面裁定。

## 查阅确认、事实与未覆盖

sourceRead和confirmation(phase+原修订/原对象版本+basis+表单)只为本挂载周期查阅。编辑/换角色清确认；跨根路由重挂清全部案例查阅，不清草稿、正式定义、验收、版本历史、原unknown key或未提交编制输入。应用内会话状态非数据库持久化，刷新不冒真实业务恢复。对象未物化前不填假正式版本。

本包4项各为有限分支；未实现既有target的definition_only修订周期、reactivation、technical_observation、全部typed Scope/相容/质量门/保证试模治理、真实批准/IAM/设备绑定、全部来源/锁内final、MOLD02实物交接、MOLD03使用寿命/恢复/维护/费用。真实必要条件由原方案承担，不因演示确认过资料就宣称服务已核验。无网络、真实审批、实物动作、MES后端、建库或部署。

## 核查

`有限业务核查.mjs` 验证正腔数/NULL、草稿版本、定义不授资格、首次正效力不改保管/支付、负结论、维修accepted不restore、Scope、未知原key、重挂与版本确认。代码内存联编、冻结Provider首屏React SSR、CSS解析有限通过；未开浏览器、未公共build/Git。实际布局/提示层/焦点/流程验收交协调者，见操作脚本。

协调者审稿返修：腔数格式改为最多10位规范正整数，再按原B <=2147483647核范围，支持真实int32最大值，不接受2147483648或非整数/科学计数法/舍入。有限边界脚本通过；视觉代码指纹同步。

协调者首次浏览器代表链已走通后，结果显示改为“技术结论/资格效力/资产技术状态”，以通俗中文解释枚举、括号保原码；五轴ready/repair/pending与占用、寿命、付款也补中文。仅改显示，不改decision/effect/state/Scope或原B/R；本次快速JSX解析通过，浏览器复测由协调者负责。
