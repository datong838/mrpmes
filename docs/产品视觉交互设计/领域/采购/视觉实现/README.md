# BUY-01代表工作区：采购任务与商业审核

2026-10-25，B组独立HTML交互组件交付。默认无props导出：`交互原型/src/domains/procurement/ProcurementWorkspace.jsx`；独立引入`procurement.css`，新增类均buy-前缀，复用现有surface/button/facts/inline-note/link。协调者接入公共导航、App和路由；本组未改这些文件。

本包是现行窄栏协同风格下的一个代表工作区，不是整供应端完成，也不裁定六端准入。数据与操作完全本地合成，无网络、数据库、真实批准、消息发送、采购、库存或付款效力。

界面包含：五段办理前路线与逐步详情；两类任务队列和搜索空态；需求A/B行下钻与部分核准表单；新来价/现行许可对照、指定修订approve/reject审核；本地结果与分责交接；来源不完整处理；unknown只查固定原尝试；父节点hover/focus概要和Escape关闭；模态焦点循环与返回。

[来源映射](来源映射.json) / [覆盖与未覆盖](覆盖与未覆盖.md) / [操作脚本](操作脚本.md)。

有限验证：esbuild JSX transform、只读内存bundle及React SSR通过，均0 warning；SSR包含两类任务标签，未落公共构建产物；读取约定源路径并解引用两准确B/R节点，指纹附映射。未开浏览器、未检查实际布局、未集成公共应用、未执行Git；实际浏览器审查归协调者。不把语法检查等同交互或运行验收。
