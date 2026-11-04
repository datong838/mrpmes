## BO-WH02：原成员库存接力与结果阅读（2026-11-04）
来源：仓储任务结构WHW-PF05—10、五轴双轴三基准第2/3/5节；完整InventoryWorkspace/inventoryModel/actions/inventory.css及SameOrderMaterialReturn已读。BN父与新CSS逐字符合精确补丁末稿，已核收据，非未知新来源。
入口：App inventory路由直接挂InventoryWorkspace，先显示本生产单余料退库；本会话无原报工/受领来源，实际禁办，不补造。用户点击库存移位、领退与定义后挂IndependentInventoryWorkspace；inventory.session.v1仅其读写。inventory.source.mode.v1另由首页/报工/质量返回切换，外层键与选择回调不改，不将独立成员拼成本单余料。
原结果：原IAB11本会话新进入独立库存任务，原70kg/7成员、30kg预约；真实点击原按钮使U01/U02共20kg由员工A staged受领，DEMO-ISSUE-TXN-1/DEMO-CUSTODY-1，无canonical耗用/新报工/工资；本次原结果保留，不重放。原BM/BN采购准备和独立收货4历史保持。
后岗：保管转交A→B与撤回只在真实尚未后继子集，退QA隔离不恢复旧质量/预约；未预约移位成对，预约/释放不增实物，核实/诊断不冒质量放行。不办真实服务、生产耗用或正式主数据。
权限：normal/known/ack/candidates/validate、同父预约/原转交子集、direct/direct_remainder缺源守卫原样；不新增/改模型、办理函数、keys、hooks或回调。Tip仅传既有pointerThrough展示参数，使纯文本提示不挡实际控件；定义发布不搬货，先保完整保存及原T。
异常：当前选择/原因不覆盖原history.selected/reason/result；原结果全字段通过既有Values逐项读，不拿当前总量反推历史。未知只查原编号，不新键重领或重移。
写界：InventoryWorkspace.jsx只改任务卡业务副标题、技术code替当前库存任务、原定义入口native details、原history卡增加当次成员/原因/实物效力/既有Values原结果展开、已有结果摘要及scope按钮移DesignTool；新inventoryTaskPresentation.css。父当前HEAD干净，可仅提交本次差异；SameOrder/模型不动，CSS选择器不影响同单退料内容。
验收：原20kg受领后转交20→撤回U01/10→U01退QA10，U02仍B持有且不可重复退；原其它成员移位/预约/释放/核实按各原条件办理，保原结果和合计实物70。当前编辑不改历史，跨办理区返回原记录保持。宽屏实景，窄屏未验，不调用影响用户页的尺寸工具；全目标active、五旧模块暂停、费用未知。
BO-WH02前置段结束
BO首红与布局补正：核实可用根的checkbox鼠标check未改变状态，截图确认ContextHint文字浮层盖到勾选；原控件Space后读回true再办理一次，无重放。已完整读ContextHint，改本域Tip传既有pointerThrough（纯文本提示不拦鼠标），不改共享组件/业务；inline-flex覆盖display:flex使菜单宽度随文案不齐，独占CSS width100%补齐。此前构建退出0，因本次两项呈现补正再做一次最终构建，不能报全程只运行一次。

BO收束：2026-11-04 BO：库存任务卡改业务副标题并等宽，定义入口折叠，已有结果摘要与历史原成员/原因/实物效力/结果详情分别可读；本域纯文本提示透传鼠标，不改共享组件。原11独立七成员70kg沿既有8动作：U01/02受领20→转交B20→撤回U01/10→退QA10；U04移B10；U05预约10/原预约释放10；完整可用根核实。现A40/B位10/QA10/B在手10，净预约10/free30；原8历史保留，当前原因不改原记录。direct及direct_remainder缺源仍拒绝。35回调、办理函数/hooks/Values/外层来源切换及6基线不改，宽屏1280已核；窄屏未验。呈现补正前后两次构建各退出0；主父原HEAD干净可提交本次差异，混合依赖未整包采用。全目标active、五旧模块暂停、费用未知。
当前断点：11 inventory独立区/reconcile known/update、8历史，当前原因BO未保存...仍未办；issue route direct、returnOrigin direct_remainder的缺源拒绝保原逻辑。定义折叠入口实际能开原warehouse表单，未创建定义。回warehouse时details关闭导致saved header innerText为空，展开后实读35.000001，不能当丢失或重建理由。
下一：接续库存可用性核实的来源条件工具与更新/诊断呈现、仓库/库位保存修订发布原值阅读；复用11当前8历史/原受领及BM/BN原记录，不新增模型或办理逻辑；窄屏仍待可定向核查。
本批为BN后的第2批，下批做三批实际效果回顾。
