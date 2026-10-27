# 两动作原B、结果、当前读取和事件消费映射

2026-10-28共享窗口内只读核查。510准确B/R、514目录两条/岗位两条及共性读源摘录另存；516准确条目设计已选但runtimePermissionIssued=false。此文为可交开发设计映射，不声明实际事件总线、端准入或全部功能已实现。

## 固定粒度与原包

FIN-01主粒度为financial_document_line.id。billing_source九来源各保目标，先按来源原键及原capacity归约allocation/release，再回连金融行；不能一对多join后重复SUM同父net/tax/gross。当前容量与历史R分列；原响应只说明当次原件，不据旧R填今天版本。

绑定B保持全部bindings，R.allocationIds逐个对应真实billing_acceptance_allocation；capacityResults[]完整对应acceptance snapshot/capacity/version，不能只拿第一项当所有接受结果。R不带金额，不能给它补0或新债。bill financialLine.row_version可保持原观察版，不能凭相同版号吞掉另一个新绑定事实。

释放B固定原allocation/expectedVersion、接受capacity版、credit snapshot/容量版和实际先前下游完成依据。R.releaseId指真实release；allocationVersion/State及双capacity推进版逐项映射。restoredQuoteBasisAmount字段必有，原not_applicable时保NULL，原manual_total零则真实0。金融量、贷项量和原商业取消量分别读取，不从贷项金额猜退货已完成。

## 五角色和恢复

Transport保持完整typed business及原Unit/AV/code/commandRevision/key128、真实批准绑定；tenant/actor来自受准会话。不能把private preparation/source/held/final混入纯B。页面本地确认不签发行者、批准或Final。读历史沿原身份/键、原requestDigest、原responseDigest和snapshot；command_receipt_snapshot.id不是document_revision.id，不造新effect文档冒真实结果。

unknown、deny、incomplete、reprepare都不造成功R。原P1已知不得清P2未知；not_found不授权换键；失owner不从公开state/归档补签。当前撤读独立于旧state；失写保读按实际权限，恢复必须具名重新核源/准备，不能旧确认复活。

## 事件与输出

两个准确event type分别为settlement.bindAcceptanceProvenance.domain_action.completed和settlement.releaseAcceptanceAllocation.domain_action.completed。前者aggregate为B原financialLine，后者为B原allocation；各按自身当前版本，不造version=1。event最小投影按514显式字段，完整原R从受权原snapshot解码，不重复塞入整个payload。

同eventKey重投使用inbox(tenant,consumer_code,event_key)去重。consumer只令有权FIN-01缓存失效并重读，不再执行业务端点；同版本不同真实事实不能被版本过滤吞掉。consumerBinding仍candidate且notClaimedRuntimeRegistration=true，不能把本地读回当已注册总线。

RPT-015按原债/未应用贷项及allocation/reversal各粒度先归约；绑定/来源释放不新建债、不直接改应收剩额，不把折让批准、税票或银行观察当新借贷事实。截止/法人/币及真实来源完整性须显式保留，历史账龄不能套今天全量状态。未完成封存生成/打印/下载，留后续P24.O15。

KB-D08/KB-R17/KB-C01/C02仅当前ACL与字段目的交集内的脱敏获准SOP、规则和异常解释；event不直接把原业务数据/工资/银行原件chunk入知识库。AI可解释来源缺项/原尾差、准备原纯B建议，不猜证明、不补零、不自动执行；实际逐段引用与撤权复核留知识专题，不以页面一句说明代通过。

## 六端适用性与未验收

专业桌面负责密集原桥/原容量对照、逐分量准备和键盘办理；Web仅同对象已获权且准确渠道允许的审阅/适用编制。车间触摸/移动不得因页面能缩到444宽就授绑定/释放提交权；现场补证与业务批准分开，所有准确submissionChannel仍须回读，未证则不展示成可办。经营/大屏只获权口径/截止/完整性及异常安全下钻；设备同步仅真实绑定/收件/处理状态，无本动作人工按钮或离线队列。正式离线白名单空，不因本地模拟offline就可正式离线写。

当前没有两个动作的六端完整交互证据，端岗矩阵只能标待核，不能标六端完成。下一次运行实施需补原成员政策/nullable、真实浏览器两动作、同源后继受领和上述不扩权条件，根窗口收口前保持源只读。


## 512来源谓词回读补充

绑定Q3必须对每capacity取齐全部allocation及其release，并另对bill金融行取全部allocation，按id去重后分别核quantity/service/quote/net/tax/gross；不是只读本次选中接受或页面已显示历史。释放Q2要求allocation全release与credit capacity全release双向取齐；Q3的原order完成证明要核原schema/issuer/用途/范围，不能以本次将来的release receipt代先前返还。

两动作Q4都要求受准命令kind内全规则候选、九维及半开时窗、最高优先和同优先冲突，caller不能只挑一个policy UUID。当前模型只有具名有限本地sourceComplete及固定本例政策，尚未实现完整企业候选collector，不能因private head能防clone伪源就称来源全集真实齐全。来源查询/内存版本和真实DB强根保护分开；首次capacity缺行需真实父锚/唯一保护，不以查询暂无行自签新capacity。root/source/write-set/七治理接合仍按本准确AV，不造rank或新增公开接口。
