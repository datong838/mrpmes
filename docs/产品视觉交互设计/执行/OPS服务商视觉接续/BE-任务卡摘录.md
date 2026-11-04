## BE-OPS：服务商任务首页与开通阶段视觉（2026-11-04，新接班）

- 来源：服务商运营运维专项00、02、03；00要求独立Web工作空间，平台身份、商业权益、客户业务、部署路由与AI额度分权；03的32场景仅设计预期。商业30万元包含首年、第二年起1万元/年；起算/许可/SLA/资源限额待确认，不补造。准确设计选择已按10核MEM-0518的161/516/517键，无模型采用变化。
- 输入与入口：现有概念图及候选OPS01/03。独立合成视觉案例，无既有OPS业务原件；原结果不适用的理由为当前没有providerOperations源、路由或开通办理，不能拿新案例冒恢复旧结果。
- 权限与后岗：商业运营、运维、安全独立批准、客户授权管理人的职责分开呈现；客户普通MES菜单不增加平台权限。阶段证据交付客户验收，但本波仅阅读与视图切换，不产生后岗接收或验收事实。
- 异常：部署成功不冒初始权源完成，维护到期不冒停产；缺源/未决显示待确认，未知原请求仅保留查询说明，不发起请求、建租户、授权、部署或充值。
- 主入口审查：App 106—110解析hash，125—151包含全部顶层hooks，162开始客户壳；taskRoute原样返回任意route但具名task仅支持原四路由。候选在全部hooks之后、客户壳之前接独立服务商壳；保留taskUnavailable拒绝语义，不加普通租户导航，不改taskRoute及共享WorkspaceSession。后续须先核完整App差异及未跟踪依赖，再精确patch前置。
- 本次实际有界推进：完成来源/接入约束审查，未写产品代码。HEAD ff7a70bc、main；接班基线保存.git/codex-antirework/handoff-baseline-20261104.txt，113 tracked变更、28212未跟踪，含本次两处Hook ID迁移。无整体暂存。
- Hook：两处SESSION改新ID；10项相关单测退出0；真实不存在目标patch被PreToolUse拒绝，真实只读getState后PostToolUse更新时间04:27:34Z。新聊天IAB空清单不证明旧owner结束。Stop与SessionStart真实注入尚待核，不冒六机制全部通过。
- 费用未知；本批不增加263完成数、不声明产品增量已验。下一动作：核剩余真实Hook事件，准备OPS01/03纯呈现精确写界和前置卡，再接主产品观察；三批回顾从本BE算起，不补造BD之后历史。

BE-OPS精确写界：仅src/App.jsx的独立入口导入与全部hooks后的条件呈现，新增src/domains/providerOperations/ProviderOperations.jsx、providerOperations.css。消费者为当前hash入口，不写WorkspaceSession、taskRoute、模型或任何既有业务事件。仅组件局部view/collapsed/stage/note用于阅读，退出不产生业务结果；无fetch、存储、办理调用。App起始tracked差异为空，两新增目标不存在。
BE-OPS首红：新增懒加载声明位于React导入前，Vite转换报Cannot access lazy before initialization；仅移动到既有RoleTaskHome声明前，不改业务逻辑。
BE-OPS前置段结束

BE实际收束：2026-11-04 BE：新聊天01a1a4cd接班，Goal active无预算；Hook真实Pre/Post/Stop已观察，SessionStart在迁移前发生未观察。OPS01任务首页/OPS03阶段阅读已接主App #provider-operations，纯视觉交互、无业务办理。有限观察及首错见执行/OPS服务商视觉接续/BE-有限观察.json；390/弹层焦点/原任务拒绝/返回客户工作台核过，完整OPS及六端全队列仍未验。费用未知，原结果不重建。
标准构建最终退出0，保留大分包警告；纯呈现变更完整diff人工核，无网络/持久化/办理逻辑调用新增。精确patch与前置历史位于.git/codex-antirework；App仅2行增量，模型与taskRoute未改。历史执行记录不整体暂存，归档本BE片段供复核。三批回顾尚未到期。
