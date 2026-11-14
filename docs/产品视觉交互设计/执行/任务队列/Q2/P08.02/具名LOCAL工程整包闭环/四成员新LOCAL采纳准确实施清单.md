# 四成员新LOCAL采纳准确实施清单

只读实施依据，executed=false，不是已实现/准入结论。准确路径、SHA、完整required和typed引用清单见同名JSON；沿既有139/302/309/M5修订3复核，没有改原Schema或产品。

## 1. 完整输入与原行集合

M5 source.schema.json SHA215be353…b2d0，四create指针是 `/properties/members/items/oneOf/{0,1,2,3}/properties/decodedBody/anyOf/0`，依次spec/route/bom/quality。BOM此处再anyOf/0=nested.2、/1=program-bound.1；原revise另在外层anyOf/1，不凭body同形猜command/Schema，也不把旧revise控制字段无记录地塞进新create。

|成员|完整typed与真实行|关键保真|
|---|---|---|
|spec|所有内建字段、parameters、drawingRevisionIds、两政策；parameters全部为flat行|原parameters无clientLineKey；新LOCAL元数据key规则须实际登记并映射，不能给原参数对象偷加key；false、负数、可省字段/NULL保原|
|route|全部steps(flat)及每步全部parameters/profile与predecessorKeys|step稳定key唯一、完整DAG；旧key是业务连边，不是未来formal ID；specDraft/specRevision按原选择分支|
|bom|全部lines(flat)，每行完整componentResolution与量纲/基准/损耗/政策|fixed/formula严格互斥；fixed-child实际child CAS不是revision_no；不丢可选materialSpec；公式必须完整program/hash/binding.2/outputBasis|
|quality|全部group root与每组所有standard child|inspect/exempt完整；跨组同standard key合法，同组不重复；standard raw原259不含clientLineKey，group LOCAL raw无groupKey/standards，键只在元数据；同tenant/revision真实父|

四member均须实际十槽：role/draftObservation/sourceCommandRevision/sourceSchemaRevision/draft/revision/allLines/allReferences/decodedBody/sourceState。原161表276—279完整列、实际revision→command/Schema复合父链、同tenant与全typedJsonb/codec必须核，不能以四hash/旧UI观察替代。

## 2. 引用三mode与来源

161表279/check_constraints/0：cas有实际正业务expected_version，两个content列NULL；immutable_identity三列全NULL；content expected=NULL且真实SchemaID+contentDigest同时有值。字段语义/真实原Schema/codec决定mode，不能按UUID外形归类或给固定行造CAS1。

- CAS：新spec.spec、新四稿相互DocRef、operationType、BOM基准/行uom/material/formulaRevision/childBomRevision、quality characteristic/uom及DocRef政策。版本来自真实目标业务root，不取business_subject.row_version替代。
- 固定内容：definitionRevision、图纸、各revision政策、parameterProfile、quality characteristicRevision/全部证据/方法/evidence policy、实际formulaProgram等，须有真正原文/Schema/hash及独立当前control许可。原id-only定义/uom等若仅固定身份引用，保immutable_identity并另核当前生命周期；不能无依据改成content/CAS。
- predecessorKeys、routeStepKey、group/standard技术key是完整本地键联结，按结构与namespace解析；不生未来route_step/method_binding等UUID。每个实际引用path唯一；主体桥按(tenant,kind,object_id)真实复用，不能删多路径refs。

## 3. 新根采纳必须留下的责任

1. 实际读取所有原owner/今天头/已收固定原件与完整材料闭包；未知未收头不得采纳。新product_spec是新ID/真实出生CAS1（以后按实际当前CAS），旧9007/4/6/3/5仅谱系；旧B/R、原Schema/codec/digest不重签。
2. 对每个变更/新增/删除字段存准确JSON pointer、old/new值、目标种类/真实ID/revision/CAS/Schema/digest与具名理由；其余字段逐值不变、数组顺序保留，false/0/空/缺省不互换。全body diff覆盖根spec、四稿父链、参数/定义/单位/profile/政策/材料/child/质量/方法/证据，不能只换spec标签。
3. generic LOCAL material.subject/control不自动等于物理operation_type/uom/definition根。可明确选择local_observed_ref分支：保原private native观察ID/4/6/3/5，配真实LOCAL完整受控解释、admission与独立review，仅供本LOCAL消费，原M5/global/SQL目标FK资格仍false。如果另改指新domain ID/CAS1，则必须实际生该target全列root/revision与正确桥，不只把观察说明改名。
4. 独立review绑定完整变换计划、全部原source frame/当前材料admission、目标product_spec实际CAS、四输出body/行/ref/registry/codec。任一source/input/权限ABA使旧准备失效；活跃/暂缓/退役分责不由approved布尔替代。
5. 新四draft/revision、全行/ref/subjects/登记、采纳原件/回执一次末围栏后原子提交；四头分配新ID真实v1。unknown保私有原locator、未收新头不可见；失败不留半个采纳。新正文算新LOCAL摘要，旧原请求摘要/正文摘要仍留原用途。

## 4. 七正式映射留给后继publish

161表573：spec_parameter→engineering_parameter_value；route_step→route_step；bom_line→bom_line；bom_resolution→bom_component_resolution；quality_group→quality_plan_set_member；quality_group_plan→quality_plan_revision；quality_standard→quality_plan_item。每行typed目标恰一，source role/kind/父、BOM/quality context与实际mapping父链齐；exempt不造plan/standard，七kind不等于每包强凑七个非空集。标准聚合可共item但各source仍保criterionSource/selection/resolution和完整methodBindings。不能另造第八route_parameter/method_binding kind。

本层native→LOCAL采纳映射须另名；不得提前伪造这七类formal UUID或称正式转换。302§3/5：任一公式行需完整实际programPremises，不能未来evaluation倒证；fixed-only N/A须整个BOM已知完整。139 compose只生prepared固定意图；309的validate/submit/review/publish仍各负报告/目标发布修订/独立批准/客户义务职责，最终四formal+永久claim+七映射+回执/outbox原子发布。当前不宣称M5 codec互认或整包治理完成。

父当前选择上述local_observed_ref分支：新product_spec和四draft真实新根1，其余原观察保持原身份，不套generic root UUID。完整采纳意图/review逐项证明原观察归属、全部定义/量纲、政策适用新根及body变化；不冒旧历史出生或全原M5资格。FULL_LOCAL原型闭环不天然等同SQL/global部署；后续完整LOCAL任务集中由根独审，不因未声称SQL就一概停为准备页。
