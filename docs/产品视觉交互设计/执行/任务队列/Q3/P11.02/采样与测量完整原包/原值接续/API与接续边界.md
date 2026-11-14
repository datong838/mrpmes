# 原值接续：同world物理来源与下一步受理

本包仍属于P11.02。准确结果提交命令是 `inspection.submitResult`，516 entry98，AV458-89068fbf8cdd1fbf5671，UNIT515-8302c0dde39d23d627ff026d。P11.03后继选择和结果集不因物理来源可读而完成。

271完整契约明确允许 `manual_entry`；普通人工不要求每个值预先上传文件。`received_input` 必须以真实 inputRevisionId 和 recordKey 精确读取原条目，不能取第一条、按时间猜配或重建原受理回执。原物理outcome输入、本次结果规范输入和外部原值输入属于不同职责，不能强等ID/receipt。

## 物理来源reader

`createMeasurementPhysicalReader(state, birthKey)` 只接受实际私有Root可读的原初生键。读取与校验都调用Root的完整当前读门。`readMeasurementPhysicalContext(reader)` 返回不可变帧，保同Root/tenant/collection/inspection/attempt/执行键、控制版本、完整成员和每成员全部coverage/use/义务，绑定具体当前pieceOutcome。`verifyMeasurementPhysicalContext(reader, frame)` 只认可私有WeakMap内该reader签发的原帧；JSON归档、复制和跨reader均不取得资格。

原物理unknown、not_started、未确认实际员工或缺真实起止区间均保阻断。实际检测员工不由登录账号、派工责任或报告人代填。已消耗/损坏是已发生的物理事实；是否可消费原值还须方法、当时校准、实际measurer及原规则核验，不能简单按当前样件是否available判断。

首版保留调用方state引用的缺陷已由独审纯反例复现。首版实际运行10项通过不能关闭该首红，原源码与记录保留。修后版 `measurementPhysicalReader.v2.mjs` 固定捕获一次真实opaque owner并冻结自己的最小Root包装；实际物理reader-02已自然exit0、11项通过、源稳定。真实反例将调用方owner换成另一个真正但空world的Root后，该reader仍绑定原Root。JSON/跨reader拒绝及撤读恢复旧帧不复活也已实核。

## 保真的原值合同

沿516→515 entry98→override170→P2 entry41的准确业务B中，measurements已内联271现代字段。原wholeDomainContentAdopted=false和producer adoption pending保留；完整结构不是已发行producer。

数值是十进制定点原字符串：numericValue非负或signedNumericValue二选一，最多14位整数和6位小数；不转JS number、不舍入超精度、不将空或缺测补0。text、boolean、evidence分支保原互斥，false是真值；非numeric不带uomId，仪器和校准必须成对。原测量时间measuredAt与检验/采样/受理时间分开。

physicalOrigin的attemptCoverageIds必须是此观测所用指标/方法/样件对应的完整集合；characteristicRevisionId、methodRevisionId从真实coverage/use/固定原方法读取，不让客户端添加拷贝列或未来link/measurement/choice UUID。同一实样多用途仍逐use选择，不按attempt数计样本数。

缺测须准确责任员工/岗位、原因、时点与按来源的unmeasuredOrigins。no_physical_sample没有use/attempt/outcome，不造choice。NA只允许真正不适用的no_physical来源并核原政策/批准；不以missing/NA绕过mandatory义务。

## 本包继续的完整链

先完成固定owner的真实来源reader及当前读门撤回/恢复，再接全类型原值与精确received条目、方法/单位/校准/实际测量人读源，保缺测/NA和全部来源声明。其后由准确结果提交职责原子生成规范输入、observations、links、choices和结果集；任何资格失败都不重测早已发生的物理事实。unknown只查该次原键。

本reader不生成原值、不签发批准、不创建结果集，不修改实际Root e90、原模型或原Schema；当前浏览器原host3保持。完整41子波、六端岗位及原18门仍逐项推进。

`originalValueDraftCodec.mjs` 提供六原角色的JSON草稿编解码，按准确原文件名唯一取root，不按数组序号猜角色。当前已跑measurement的23个有限边界，其他五角色实例仍待独立补核。独立 `originalValueSchema.mjs` 从既有finite engine复制并补原Schema实际使用的not/dependentRequired，不改旧物理引擎；仍不是完整标准JSON Schema引擎。

271规范 `result_submission.input` 的原const仍是quality.result-submission.input.1 / u21-physical-result.1。当前u22真实请求若要形成新规范input须具名映射及新LOCAL角色，不改原const或把u22已执行请求伪报u21。该codec对规范input只作结构草稿核对，不提前签发其ID或受理receipt，也不是原值receiver。
