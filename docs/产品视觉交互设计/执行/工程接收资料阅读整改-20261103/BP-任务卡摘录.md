## BP-WH02：可用性核实与仓库库位完整定义呈现（2026-11-04）
来源：仓储任务结构WHW-PF06/10、五轴双轴三基准第2/3/5节，原完整InventoryWorkspace及inventoryModel的MASTER_FIELD/SAVE/PUBLISH/validate已读；BO父与独占CSS符合精确补丁/收据，HEAD干净。
入口与消费者：App inventory直挂InventoryWorkspace；inventory.session.v1唯一作者/消费者IndependentInventoryWorkspace，外层production源/办理区选择与首页/报工/质量返回消费者沿BO已核同源不改。Shared Values/DesignTool及existing inventory.css已读，新增CSS只作用定义卡/历史与缺源提示，不改同单退料。
原结果：原IAB11保BO八条库存记录/合计70kg，已实际新建仓库原草稿v1=DEMO-warehouse-T1，WH-DEMO-NEW/演示备料仓/raw，原因BP合成仓库定义：先保存原料仓备料用途。当前名称演示在制品备料仓、类别wip未保存；原v1保持，未发布。不从JSON复建，BM/BN原准备/结果不重放。
后岗：完整草稿→完整修订→现有独立校验/批准合成设定下原定义发布；发布采用原saved T并保转换，不搬库存、不转货权；其它现货父变化/历史asOf需另据完整影响，本例不新增能力。
权限：normal/known/ack/masterDirty/现有身份与已发布锁定、原submit/reducer全部不改；来源状态切换只是原DesignTool控件移出，原known及diagnostic回调不变，缺源业务提示仍就近可见。诊断不写可用根，更新不授质量资格；原模型known=false拒诊断也保留，不为展示改业务。
异常：原m.history.fields/reason各版单独显示，不拿当前fields回填旧版；未保存不能发布，已发布不能重发/改稿；NULL保管方为原明确空而非缺源/零。完整结果沿原对象字段，不造新warehouse_revision/location_revision。
写界：仅InventoryWorkspace.jsx呈现与新inventoryDefinitionPresentation.css；可用性来源开关包既有DesignTool，更新/诊断选项业务文案；保存/发布状态卡、原保存快照展开及完整修订历史复用Values。所有35回调、业务函数/hooks/Values/外层切换/模型/Shared组件不改；父原HEAD干净仅提交本次差异。
验收：原v1与当前未保存名/类别分开→未保存发布拒绝→保存v2/发布原v2；库位v1明确空与v2具名外部保管分别保历史→发布原v2；实物余额与BO8原记录不变。既有LOCAL诊断一次保原update记录；独立design页核known=false/unknown/missing保原尝试；宽屏，窄屏未验不动用户页尺寸；全目标active、五旧模块暂停。
首红：原因与select精确label定位无匹配，两次均未产生额外保存；新DOM确认原表单，textarea实际定位及select非精确业务标签后读回，只有一次原仓库v1保存。后续不对含选项/textarea值的标签强作exact。
BP-WH02前置段结束

BP收束：2026-11-04 BP：库存核实来源开关移DesignTool，更新/诊断用业务文案，缺源提示就近保留；仓库库位定义卡分当前修改/原保存/已发布，历史按各版原fields/reason展开。原11仓库v1原料仓→未保存wip拒发→完整v2在制品仓→发布T2；库位v1保管方明确空→v2具名A→发布T2，原v1分别保留且已发布锁定。原BO8历史不改，既有诊断另追加第9条，写可用根/实物均否，原更新第8条仍在；实物仍70kg。35回调、全部函数/hooks/Values/外层切换及6基线不改；1280实景与一次构建退出0，窄屏未验。独立15核缺源/unknown原键后关闭。仅LOCAL视觉/既有合成动作验证，全目标active，五旧模块暂停，费用未知。
补充首错：外部保管方宽标签又匹配原因textarea，strict mode在修改前拒绝；实际唯一select/textarea定位并读回，未多存版。此批三个标签定位错误保留，不能宣称防返工已完全有效。
三批回顾（BN/BO/BP）：三批直接推进主界面原收货/库存接力/定义完整历史及设计工具分离，旧输入/保存/结果联动实际核过，无复建消红；BO文字浮层挡勾选已以本域现有pointerThrough实改并鼠标核。BP标签匹配仍复发，后续对含选项/初始textarea值的表单用已观察的实际控件与结构限定，保存前读回断言；不以重复建例或宽度绿灯替代业务核查。没有尺寸试探，窄屏仍未验。下一转准确盘点实际任务，保全现有结果。
下一：继续盘点与差额处理实际界面，先读准确三基准/原观察与批准过账责任；保原11两类定义T2/各v1、库存9记录及BM/BN不同案例，不拼同单、不重放，不改业务模型；窄屏仍待可定向验证。
