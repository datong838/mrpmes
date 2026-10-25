# BUY-02 采购单发布与跟进：独立交互交付

2026-10-26。B组按3准确身份制作，默认无props导出`交互原型/src/domains/purchaseOrder/PurchaseOrderWorkspace.jsx`；`orderModel.js`是本地UI模型，CSS新增类均po-前缀。沿已选窄栏协同风格复用surface/button/facts等，未改App、公共样式、公共路由、记忆、费用或Git，未开浏览器。

入口应处在协调者已冻结`WorkspaceSessionProvider`内。`purchase-order.session.v1`通过useWorkspaceReducer保本次应用生命周期的正常案例输入、完整草稿修订历史、报告及采购结果；不是持久业务存储、网络恢复或授权。SSR须将组件和Provider置于同一模块图，不能各bundle一个私有Context。

可操作的三个阶段分别为：填写逐行/逐分量完整内容并创建草稿；保原草稿观察版和新完整正文保存修订；逐稳定行键选唯一价格、核当前完整意图并一次签发所有行。行选择只切查看对象，不签subset。创建/修订会保存有身份的草稿对象及修订，但不创建正式采购单；签发结果给逐行数量版/商业版/报价采用映射，无库存效力/供应商消息。

[逐身份覆盖与未覆盖](逐身份覆盖与未覆盖.md) / [准确来源映射](准确来源映射.json) / [浏览器操作脚本](操作脚本.md)。

有限检查：JSX语法、内存bundle、同一Provider包裹React SSR通过，0 warning；本地模型核查通过：精确kg/t、零量/越限、逐分量精度、报告失效、保存历史及结果映射。未运行真实接口/数据库/浏览器，不冒运行验收或整供应端完成。

集成返修：组件重挂在布局effect清除panel/error/ack/queried临时状态，避免恢复旧弹窗或沿用旧查阅勾选；form/saved/history/report/released仍保应用内状态。确认仅临时查阅，不是长期授权。根已独立实测创建v1→单位t+第二行→修订v2→全量签发0.1t+20kg，本组不冒浏览器执行。
