# 能源21实际业务正文、结果与来源身份修订

MEM-0496；纯方案，尚未切换现行494完整角色。先读本篇→[21准确身份](能源21业务正文实际结果准确原身份目录496.json)→[完整正文与结果Schema](contracts/energy21-business-and-actual-results.bundle.schema.json)→[139处结果落点](能源21实际结果逐字段真实物理落点496.json)→[来源身份与旧绑定分责](能源来源身份与旧绑定分责完整差异提案496.json)。

## 1. 本轮完成的具体设计

沿495原21稳定身份，保原20个能源430业务正文及429分摊全部业务值与分支，新独立命名空间内形成21个B与21个具名实际结果，加共用类型合59定义。来源旧文件逐个列原指纹，未覆盖旧字节。不是运行API发行；新AV不另造，完整五角色/来源治理的联合采用仍待。

每个结果写明实际业务身份与本动作效力，不以通用created/changed空数组代表成功。21结果的139处字段逐一落到153真实表列；复合DocRef还要组装实际Schema/摘要并验证内容/发行用途，单个文档ID不证明这些都已齐。回执、outbox与实际事实必须同一事务，返回的已提交版本不是后续永久准入。

本轮读取与构造范围：完整复读424主文档；指定读取430 observation/configuration/reading/reversal与429 allocation业务结构及153对应表/列/键/CHECK。其余继承正文经程序完整解析和结构核对，未以此宣称作者本轮逐叶读透全部源码或企业隐藏原件。各固定原件中的reason/closure/withdrawal及epochEvidence仍须受准Schema与可信解释；不能把DocRef存在当语义已全知或授权。

## 2. 来源身份的真实差异与选定方案

旧业务正文sourceNamespace与sourceKey各128字符；读数锚和月载荷只有source_key varchar64，原唯一为tenant+source_key。当前模型没有证明这组输入可无损落地，不能靠截断或自行拼字符串。新独立物理差异提案：锚与载荷均增非空source_namespace varchar128，source_key扩128；全时间锚自然唯一改tenant+namespace+key，载荷反向组合FK与锚完整身份增加namespace。原id/created_at/月分区键不变。

命名空间由受准来源/人工登记路径绑定，不能客户端任意起名逃重复。同元组同规范原值回原观察；异值保原件并冲突，不覆盖或换键。同meter/read_at原唯一仍保，多个来源指向同物理时刻时先对账；本轮未决定允许多个正式累计观察，不擅删原约束。可信设备source_event_identity/capture沿其真实device+originSystem+eventKey保持，能源namespace不冒该全局身份；自动采集桥接须后续明确实际事件消费与业务subject，不能只凭字符串造设备或授主效力。

source namespace提案尚未进入153。该差异未整合前，496新观察正文不标可执行，也不能静默退回旧64字段。

## 3. 原观察、确认、数值与测量修订

rawObservation新增实际meterRevisionId、measurementKind(actual/estimated)和measurementEvidence，解决模型非空meter_revision_id/measurement_kind来源不明的问题。实际修订必须同meter/uom，真实覆盖readAt并符合当时受准配置；不能套今天倍率。外层meter/readAt/namespace/key与raw同值，源认证与值可信度分开。

原观察与确认版分层：原载荷actual对应原实测来源，确认正文measured描述确认方式；estimated必须真实有据，后续估算或纠正不倒改原观察类别。负rawDifference可能是真实回卷，保符号；正常累计值非负，未知/异常原始内容先留待核，禁止补0。495-03/04拟行约束仍需新模型整合；正则仅形状，精确numeric/bigint范围及实际单位、时间窗仍语义核。

channel code从原输入128按实际列收为64，本轮没有为了容忍无损问题随意放大所有代码列。观察结果必须带原readingCreatedAt；确认/更正结果带真实control/resolution/current revision，撤回结果确认版NULL，不让NULL被当成0。计数纪元不可变，无committedVersion字段。

## 4. 分摊、反向和调价的独立效力

保429分摊完整来源、真实目标、基数单位/归一权重、逐行计划、逐source与component未分摊、双尾差、前置草稿和规则原件。自审去掉其嵌套认证头重复：tenant/actor/entry/wire只在外层一次，纯业务内容继续完整保存。quantity_only量价金额/币种NULL，priced价0合法但须真实费用来源。

reverse新B只接受line_source分支；releaseUnallocated只接受unallocated且补真实reason，以满足实际反向表的非空原因。两个动作金额均非负，量/钱至少一维真大于0由精确Decimal守卫核；0字符串不同格式不能绕过。两者同原use/interval/真实净剩余，后者无虚假line。金额反向不恢复物理量，原账期与新纠正登记期分开。

amountDelta可正可负只留adjustValuation，必须按原份额真实前净额、新估值和实际经济根求差。quantityDelta从可写B移除；结果输出真实生成值0，对应现有STORED列。不能由负金额reverse冒调价，也不能调价顺便退款或再耗物量。

正式分摊结果给真实run/sourceUseIds/lineIds/inputArchive和量价，集合必须同run完整闭包，不靠数组长度相同证明。部分反向结果只返回真实反向分量，不未经新核对就报“余额可用”。边界分解结果给稳定control和真实revision/component，不能用新component行ID恢复额度。

## 5. 旧绑定与新产品唯一权威

复读配置正文及energy424.target：equipment主受益可以附当时departmentContext；department直接受益是另一分支。现代配置完整目标集冻结在channel_event.configuration_revision_id，物理段在energy_channel_segment，不存在独立energy_channel_target物理表。

energy_meter_binding的设备/部门XOR说明与上述context不能混用。21现代写入不再额外维护一份独立旧binding比例权威；旧接纳资料必须解释成完整受准配置候选，再批准发布，不能一边按旧比例算、一边按新目标再算。495-01/02成为保留该辅助表时的校验候选，不能因发现CHECK不足就给unused表增一个现代写入口。下一完整模型变更前核全部查询、导入、来源布局与引用，决定删除或限定归档；本轮不直接删除表/清数据。

## 6. 岗位、报表、知识与端云衔接

ENE01编辑业务值，云端读取真实来源/批准并作最终核查。按钮必须分别显示原观察已收、当前确认、标准用量以及限制；不以“保存成功”合并资格。ENE02展示完整来源分量/目标/未分摊与双尾差，反向/调价入口按固定类型分开，不能弹一个任意有符号金额框混做两类业务。

桌面与AI只用获准岗位DTO，不得收全源/IAM原始行。能源管理员、独立复核、部门和成本岗位分别见真实必要字段。原部门总量金额与差额解释继续覆盖，新的来源namespace/key与分区路由用于有权追溯；不在管理汇总泄露设备原始证据。Wiki按采集/复核/成本分库，保受准政策、生效范围与案例出处，旧企业比例不作为默认产品规则。

## 7. 核查、限制和下一步

[局部结构核查](496业务结果局部结构与原件保持核查.json)核准确21身份、59资源/本地全部引用、139字段列存在、原件保持及指定数值/分支；[22个人工预期](二十二人工业务与结果反例496.json)覆盖来源冲突/无损、类别、缺值、反向、量价、生成列和未知结果。不是完整JSONSchema引擎、SQL、并发或企业案例验收。

下一先将七项旧差异和新来源身份进行完整模型差异整合/写入者影响评审；继而为21补准确当前来源、必要已提交历史、批准/治理、完整协调根及锁内final，再联合五角色/原key/ENE两岗位与输出/Wiki。当前模型153、全局来源151和完整选择494保持，618/613、166候选/447原余不变，21尚未扣队列。十四要求全轮完成仍未证。
