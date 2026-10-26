# PLN-04 余量重排、关闭与重开 · 独立视觉交互包

范围沿memory10明确161-integrated516、516/517和product `/pages/12`：**4准确身份、6字段**。29个独立具名合成任务，25份已有作用快照、17份固定独立批准；默认组件`ProductionRemainderWorkspace.jsx`无props，使用既有Provider。不是真实MES服务、完整协议或六端验收，不消费其它工作区的当前成功。

## 整件事怎样办理

事前路线：核原发布/作业及实际发生→按change/close/reopen目的捕获状态→准备固定候选或明确分量→独立审查/当前重核→分步产生准确效力→交现场、材料和新意图采纳岗位。路线、任务、页签、详情父入口支持hover/focus说明。四页签分别为办理、资源与材料、原关闭与新意图、结果及下一责任。

六个读取字段逐项呈现：已归属完成、累计原关闭、实际移出、原可处理余量、新恢复意图量及该意图实际已采纳量。原量与新量分别列，不将计划结束当报工完工。真实超产允许fulfilled>plan，已知remaining=max(plan-fulfilled-closed-transferred,0)；完整源缺失时四计算列全NULL，不用“没读到报告”填0。

原例计划100、完成40、累计关闭20、移出10，原可处理30。关10后累计关闭30、原余量20，完成仍40。重排20到新候选12＋8，旧移出变30、原余量10，旧完成/关闭/实际hold保留。原关闭20已恢复5，可再恢复不超15；恢复5形成新意图5、used0，旧closed仍20、旧remaining仍30。此前已有意图5已用3另列，不能再给它补成完整5可用。

## 准确动作与实际覆盖

|准确命令|可操作代表|有限边界与未覆盖|
|---|---|---|
|schedule.captureActionState|按三目的捕获；完整ready、缺完成/在外incomplete、真实超产仍known余量0；新快照SHA由本地原捕获内容生成|只保存作用证据，不自动批准或派工；缺源诊断有failureCode及diagnostic_record_only。未实现真实collector/全部来源归约/大范围分页|
|schedule.change|固定第三版候选12＋8；已批准20量移出并生成两新作业/两真实分配，旧发布仍有真实执行；正常与有据未来条件承诺可操作；换候选、量不守恒、新资源未知、人员失效、客户冻结、材料缺源、新快照无批、未知结果阻断|原未来booking及未耗reservation按具名分量处置，不清旧hold，不改旧日期/产量。未做任意多对多矩阵编辑或重写候选；正式新release的全真实并发和资格服务未实现|
|schedule.closeRemaining|关10、关全部30、完整无材料/预约副作用、旧人员停用仍可有权处理原余量；超35/拆20＋15/过期/错用途/捕获后新增实绩/incomplete/撤批阻断|只追加closure/item/capacity；不结束执行、清机、退料、撤工资或报完成。数量为正，本页不造“空关闭”或0量movement|
|schedule.reopen|原close20/reopened5，再恢复5；3＋2同原关闭输入合计归约为一新line/capacity5；原额度版本更新一次；超15和旧容量版本变动阻断|不减原closed、不加旧remaining、不复活旧booking。按161唯一(reopen_id,closure_item_id)一原关闭一新行；后续freeze/simulate/release消费3＋2是另一流程，本页不新增采纳动作|

每任务是独立已有来源，不把29项不同原件冒成同一案已顺序全办。12合法路径记录本步结果，17异常保原阻断。准确unit/AV、516/515来源、当前logical B、原native和真实R/附属层、6字段及161约束见`4准确身份来源与覆盖.json`，100定点节点不代全部语义读透。

## 当前B/R、附属层与业务投影

当前logical实际形状为依据：capture/close/reopen引用chain436（含可信元数据外层的business），change直接引用consumers444业务。产品目录中的历史businessMode标签不替代当前logical。界面编辑的是本动作业务投影，没有伪装完整transport/私有证明或调用旧native endpoint。

严格保原primary R：capture9个required，ready无failureCode，incomplete有failureCode；change保客户用途归档及分配/预约/材料处置计数；close、reopen不擅加数量/未来ID字段。数量效果另存独立postReadProjection，结果摘要说明其来源，不混入原R。

完整相关层另保sourceUsed、capture/close/reopen的effectDecision/diagnostic，以及change的normalQualityResult、equipmentMaterialUsed。普通质量映射指向本次真实新预约：旧未耗预留解除12公斤，新作业明确预留7与5公斤，两条质量consumer对应这两真实新reservation；不是造空consumer。材料预算为reservation_only、formalExecutionEffect=none，issueRoots为空、stockOrReservationEvidence有据；这不表示schedule.change没正式派工，只表示该材料预算层不冒新增实际耗用。未伪造外层真实签收或声称完整wire/Schema引擎验收。

## 固定批准与实际资源边界

25份原快照保当时目的、capturedAt/expiry/digest、原作业/关闭/资源与材料；17份独立批准固定完整命令/业务日/原因/量/版本/快照/候选/时点和依赖SHA。捕获时间10:40、原来源10:30、独立审查10:50、当前11:00；新增实绩10:58另列变化。新捕获/校验/读原件不生批准，没有prepare自动重新授予。修改输入、换候选、原源或原容量变化须新准确独立审查。

原实际hold始终active，原执行不被计划动作清除。未来booking原区间保持，只追加真实终结处置；有据未来条件承诺仍须开工前真正兑现。原材料预留50公斤/已履行20公斤，本例关闭仅释放具名未耗5公斤到45；重排释放12到38，再给新作业7＋5，总预留仍50。已领/在外20和实物100公斤不变。其它原预留责任有具名保留依据，未按主量比例自动全部退料或撤销。

旧人员停用不抹历史，也不当然阻止有权关闭未发生余量；新分配人员资格由change另核。重开只新意图，未发放未来人员/机器资格。所有实例政策只限合成例，不固化企业通用拆分、良率或物耗算法。

## 验证与未覆盖

有限业务脚本核29任务/25快照/17批准SHA、NULL/超产、量守恒、3＋2归约、旧hold/实物/完成保真、原关闭有界、旧批/UNKNOWN/重挂临时确认。12结果SSR、当前B payload字段、R required/可选分支、4个普通质量/材料附属投影、CSS/字号及Provider SSR见validation。没有浏览器，不把静态检查当真实端面验收。

尚未覆盖：任意多作业/多单位/完整多对多分配及全部typed深层分支；真实source签发/全谓词/现查权限/资源/客户/质量/材料、期间/路由/并发根锁/签收outbox；真实新booking/材料writer全部事务细节；新意图后续部分采纳/反向/纠正及跨域完整导航；全部六端。DEMO编号及部分源digest是教学投影，不能提交真实合同。未改公共App/其它包/原Schema/数据库模型/记忆/导航/Git，无网络、机器或真实审批操作。
