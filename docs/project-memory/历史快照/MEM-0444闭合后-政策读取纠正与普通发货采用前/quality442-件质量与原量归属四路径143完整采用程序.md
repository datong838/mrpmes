# 件质量与原量归属：四个准确143路径

MEM-0442，2026-10-19。只设计，模型143字节和62重要根不改。四准确单元为quality.grantPieceRelease/restrictPieceRelease、material.prepareNativeAttributionPlan/applyNativeAttributionPlan。它们与普通质量三动作、普通/计件两发货分别采用，不能把本四完成写成全部43材料或608业务完成。

## 1. 四路径各自的效力

|命令|真实输入/最终条件|一次事务的结果|
|---|---|---|
|grantPieceRelease|严格检验/处置/免检三basis、真实件集合与独立范围提案、受准piece政策、真实当前独立批准|出生grant/control/initialized event、版1、真实限额；不发货、不搬库存、不创建kg权益|
|restrictPieceRelease|已有grant/control真实CAS、收窄/撤销影响与独立批准、完整全部use/反向和当前物理范围|追加当前门控事件/CAS，限额/状态变更；原grant/use/发货不重写，不回库/退款|
|prepareNativeAttributionPlan|同真实原issue/lot/UOM完整十九事实、全部在手节点与独立绝对测量、可编辑草稿或真实create|新/重准备draft revision及源/验证依赖、冻结计划；不写正式set/component/subject|
|applyNativeAttributionPlan|只选择获准冻结计划，不收另一套delta/before/after；独立量审批、当前完整头/物理范围与源未变|同一新set/全部component/subject/conversion/permanent claim、回执/outbox；不改变库存/件数/质量或经济权益|

纯业务和五角色保原完整字段/分支，采用明确新namespace与wire literal；private execution由后台产生，新增准备计划绑定四准确unit及其scope。一个handler、一个实际receipt，不套调用旧endpoint。actualNativeInput就是本四已定义的private execution，生产目录明确该模式；response全体与/result业务正文用不同Schema/指针，不拿response Schema去验证/result。

## 2. 真实143解码与十九事实闭合

来源行和raw统一引用layout439的143完整类型；新增custody/return/flow基准字段及预约NULL守卫等不能靠旧缺列codec补NULL。原量源正文、19表chunk分支、origin.scope requiredTables和current.projection共同19类：包括inventory_dimension_native_resolution、delivery_piece_source以及全部真实在手/use/退料/维护/归属事实。queryCoverage complete必须19表各恰一次完整观察，不从两节点/当次request列表猜全集。

execution.source同时保完整rawCapture和实际rawCaptureDocument、从它按已注册原issue选择器导出的materialSourceBody与原件DocRef。currentProjection.sourceRaw对应真实raw原件，同tenant/actor/AV/code/readView/模型/layout/原issue；19表型正文与投影事实/覆盖计数及chunk不可互相替代或不一致。范围compiledScope是实际受准程序及参数原件，不是客户端自由SQL。

分类流原native已知用一次；原NULL须完整native resolution前驱/整数resolution_no/实际有效头替代一次，缺头、分叉、撤回或未知不能伪0。custody有效量=417基值+全部正式归属delta−该custody计件实际native出账；stock真实出账已扣，不再第二次减。片/区段/同质池物理范围单独归约，0原量件实发仍使原冻结计划失效。

依赖input_watermark描述完整稳定事实，不含本次采集ID/时间、审批自己产生的行或草稿状态，避免自我失效；这些当前权源/审批/有效窗仍另核。before/proposedAfter投影只含已知节点和真实预计数量/物理状态，不含未来set/component/receipt ID。归属组正式出生后的新来源水位可变化，不使本次预计after永远无法匹配。

## 3. 件质量basis不是原量知识或库存

件集合member.selection只证明实际身份/区段或受准同质件池及覆盖；不要求把未知native填0才能申请质量。grant前按适用固定程序核当前真实物理选择及全部重叠grant/已使用范围，不能换文档/客户/pool key重复铸权，不能把同lot当同质性证明。

三basis逐一核真实检验/result set/accepted decision与方法/特性/采样/规格，或原不合格及允许处置/客户范围，或免检政策/依据/当前适用评价。原kg限额不能换算count再用一次；原拒收/用途限制不被新提案推翻。没有独立piece范围原件/批准就等待补证，不由AI给pass。

piece.decision固定proposed_piece_scope，只含已知原依据、拟范围、真实提案人/时态和受准criterion逐项结论，不内放本次未来approvalBinding或批准者。实际currentApproval、依赖/验证报告、原依据及准入政策来自143真实行/签发注册，审批完成后再真实引用；资料/权限/期限变化则重准备或重新批准。

grant可以在原量知识未知时完成真实件质量覆盖，不表示可发运或可生产；发运实际native effect仍必须已知。收窄/撤销保已用历史，若新限额低于既有净使用，不删除use补平，只阻止新增不合法使用并显示超限影响；返回实物、撤销使用或退款须原领域独立真实路径，不由restrict自动发生。

## 4. 原量计划与独立审批

节点必须真实仍在手，2—1000非零delta分量，同原issue/lot/UOM；after=真实before+delta>=0、全组SUM(delta)=0。总和0只证明守恒，不证明绝对量真实；每个after对应独立测量目标，同件/范围/方法/时点/签发关系可核。禁止理论米重、历史比例、成本或数量配平制造物量。

审批纠正量为Σpositive(delta)，[-1,+1]是1，不是0或2；部分批准不能删分量执行，须新完整计划。固定产品程序控制同源/真实测量/净零/非负/完整源，企业只在受准独立数量审批政策下配置职责/限额/有效窗，不能关闭这些底线或使用作者自审例外。

frozen.plan删除早期设计工具用的tableProposalDigest常量，改以真实model/layout和material.attribution-inhand.442.1解释协议绑定；不把一份文档合并报告hash当企业业务字段。业务全部测量/源/头/目标/原因保留。prepare首次无业务draft时允许create；准备结果的frozen plan不是prepare请求，也不是apply的选择对象。

[五普通生命周期绑定](原量归属五普通生命周期442冻结正文绑定.json)列出准确ordinary五AV、同draftKind、frozen.plan实际Schema/指纹、target apply logical及source/projection/decoder。仅扩这个已登记子类型，不选择同名quality-policy变体，不改既有三个模拟草稿类型。validate/submit/review解码完整冻结正文，不拿apply selector验证计划；撤回/cancel保原claim/批准生命周期。原五根公开Schema不需复制一套，但未来注册器/编译器必须同时采用该准确子类型包，不靠draft_kind字符串放行；本包未签发真实运行注册。

## 5. 最终准备、幂等与写入顺序

四动作按62真实重要根与固定全序准备，selectedUnitKey、predicateScopePlan和实际source AV/code对应；准入仍核每个域全部必要根/否定谓词，62不是全writer配方齐全。grant还没有真实control时不造CAS1作输入，初始化版1只来自实际事务出生；restrict核真实当前control CAS和完整旧use，历史event FK存在不代当前有效性。

归属apply保护原issue和全部相关custody/flow、当前无head/全部后继谓词，不能只锁本次两节点。与领退/生产use/维修/委外/发运共用完整预算和同父协调；尚未兼容路径不能与新归属同时准入。source_changed必须重新准备和独立审批，不锁后悄改delta沿用旧批准。

same key先读原结果；不同key仍受同plan_document_revision_id全时间唯一、draft永久claim、真实同issue组序号/前驱唯一。复制计划或换审批文档也须当前真实测量目标，不能重复旧delta。历史组/分量不可UPDATE/DELETE，反向是新的有据测量净零计划；旧量已经耗用导致after<0不能假负量补平。

实际receipt/snapshot先于即时FK执行绑定/结果文档；归属set/component之后才可生指向set的subject，conversion/claim和原草稿converted/批准消费同事务；grant/control/event循环按实际deferred关系；restrict追加event推进control。所有真实结果/用源/批准消费/outbox一起提交，失败全回滚。来源/计划/批准已在锁外准备，事务中不等AI、人工、下载或对象存储；unknown只查原key，不换key再应用/授权。

## 6. 结果、岗位、报表和知识

质量岗显示拟件范围、真实已授权、当前限额/限制和已用事实，不能把质量成功显示成已发货。WH-04归属核对显示全部节点基础量/归属净额/有效量/测量目标、单位与资料缺口，prepare仅草稿，apply才真实组；独立审核/测量见证/仓管编制分责。最新头变化明确引导重新准备，未知结果只对账。

冻结报告保当时原量/物理/质量/来源与策略版；归属成功不增加库存、发货、收入或成本，件质量成功不推定成本0或货款已结。域岗Wiki解释basis条件、未知native仍可质量覆盖但不发货、净零不等测量真实、源变更和原key恢复。AI可比对异常与建议，不签测量/独立批准，也不把文档中的说明当实时使用权。

## 7. 自审范围与后续

本波明确重解码143及19源/chunk/scope/projection、四准备/五角色、冻结计划和准确ordinary5绑定；修生命周期原绑定取空风险、/result类型误用整response及receipt旧逻辑版本。只做资源/字段/分支/算术有限核查，未完整Schema引擎、SQL/并发、真实政策/测量/企业验收。

材料专题18指定单元设计采用、余25明确单元；普通质量三、普通/计件两发运及生产/委外/维修/更正/用途继续。其余565未专题审阅，全writer兼容、岗位—22输出—Wiki联合和十四要求终审仍待。不能用本四切版或资源数量代全目标完成，也不再次为四条路径重复造包装。
