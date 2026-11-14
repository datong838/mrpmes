# 嵌套BOM完整来源读源证据

已新增独占buildNestedSourceContractCatalog.py及nestedSourceContractCatalog.json；按302实际角色登记提取，未改原Schema、已交审运行源码或共享文件。安全点WH01-NAV-WINDOW-20261027-A后停止原型源写入，只做--check、逐指针/SHA核对及本证据。

只读--check通过。另以分开的指针核对程序对19源pin、34完整投影及摘要/真实ref逐项核141项全部通过；12个登记source Schema与capture内嵌raw行去根元数据逐值同。本结果是读源/提取正确性，不是checker执行、正式治理、collector完整性、四稿齐或writer验收。

## 精确采用

入口为U21完整契约/U21工程五检查器签发与来源登记.json /checkers/2，checker_code=engineering_bom_graph、revision_code=7-formula；从此行的parameter_schema/capture_schema及/signing_artifacts准确SHA定位formula-group302，不按文件最大号。另沿formula_role_binding_path与其SHA加载公式工程发布正文与七映射角色登记，formalBom固定program-bound原内容，formula_source_roles固定12原source角色。

旧formalNested明确按原engineering-nested-design/bom_formal.content.schema.json；其完整对象逐值等capture /properties/derivedPlans/properties/bomClosure/properties/childNodes/items/properties/content，所以可证明采用旧nested内容，未偷换成程序版或只换标签。

## 可消费目录与指针

顶层schemas固定提供formalNested/formalProgram/bomRevisionSource/bomLineSource/resolutionSource/bomClosure/selectedBomEdges/parameters八约定键，另有capture完整根、capturedParameters、childNodes/childNode、旧/程序正式header/line/resolution、sourceStates、formulaArchives/formulaPrograms。registeredSourceSchemas另外完整保12角色。共22主Schema+12登记source，共34份manifest；每份记录原path/pointer/file SHA、原子树规范digest、resolved规范digest与实际ref trace。

原选定Schema已经全部inline，实际$ref计数为0，trace空是准确原文状态；不伪造外部依赖，也不把未解析ref当通过。提取器对未来引用会解析已登记URN或相对文件，遇未登记外部/递归/非pointer锚点明确失败。当前无ref不表示测试证明通用Schema解析器全部能力。

sha256固定原文件字节，originalSubtreeDigest为原Schema完整对象的排序规范JSON摘要，resolvedSubtreeDigest为解析视图摘要；不能拿raw文件SHA当BOM contentDigest或治理签发。登记capture/parameters的schema_digest与独立规范JSON计算核同。

## 原合同差异完整保留

capture childNodes.content const为bom.content.nested.1；formalProgram const为bom.content.program-bound.1。程序版多formula_program_revision_id/formula_program_digest/formula_binding_contract_code/formula_output_basis四列，固定量分支全NULL、公式分支全准确非空。旧nested业务line不允许这四列，不能把原raw行直接塞入旧content，也不能删raw列后冒完整原source。parent本域模型先限定固定量child时，须按旧nested精确投影业务字段，完整raw原件另留。

bomLineSource取302登记完整物理行，四程序列required但各自nullable、根无oneOf；仅raw形状不强制固定量时四列全NULL。该语义必须局部guard显式核，不能靠raw schema pass宣布。formalNested本身还保原fixed/formula两分支能力，本地fixed-only限制是本地有界案例，不改源Schema。

capture内嵌parameters.schemaVersion仍u21-engineering-checker.6；独立parameters是engineering_bom_graph.formula.7且必需formulaBindingContractCode=formula.binding.2。两者完整分名保留，不能让独立参数新版默替capture原内嵌语法。

## 关键字段与完整来源要求

bomClosure必需state(complete/incomplete)、rootDraftRevisionId、childNodes；每child必需bomRevisionId、contentSchemaRevisionId、contentSchemaDigest、contentDigest、content。正式头含id/tenant_id/route_revision_id/revision_no(int32)/structure_kind=fixed_nested/basis_quantity(正且恰六位)/basis_uom_id/quantity_policy_revision_id/content_schema_revision_id。正式lines至少1，每项line+resolution；所有tenant/BOM/line/route/material/uom归属及原digest服务核，Schema形状不证明跨对象一致。

resolution14必需键：id、tenant_id、bom_line_id、bom_revision_id、resolution_kind、child_bom_revision_id、child_content_digest、child_structure_kind、selection_policy_revision_id、conversion_policy_revision_id、terminal_policy_revision_id、material_spec_revision_id、parent_structure_kind。terminal_input要求terminalPolicy且child/selection/conversion相关NULL；fixed_child_bom要求child固定revision/digest/fixed_nested及两政策、terminalPolicy=NULL；material_spec可NULL但不是假已知。

selectedBomEdges各项必需fromNodeKind(draft/registered)、fromNodeId、toBomRevisionId、materialItemId、sourceLineKey、selectionPolicyRevisionId、toContentDigest、toContentSchemaRevisionId、conversionPolicyRevisionId、sourceLineId。draft边sourceLineId为NULL，registered边必须真实UUID。原derivedPlans.required未要求selectedBomEdges，局部完整材料仍须按业务谓词明确完整边集合，不借结构可省就宣称闭包已齐。

sources与sourceStates59表键全部required；原captureState=complete条件仅对24个sourceState施加complete|not_applicable，并要求授权verified、参数resolved、四body parsed及bomClosure complete。不是结构会替全部59集合做真实collector证明。complete sourceState含非NULL completeMemberCount/setDigest、无NA政策；incomplete这三项NULL；not_applicable必须0行/0成员、有digest和具名政策。计数与原源数组一致、完整empty与未知/无权分离均需guard。

302完整谓词59条按checker精准筛入目录：bom_revision须全部候选、所选精确版及全部递归节点/边闭包，不是一层/第一页/latest；resolution收每个已发布child全部bom_line对应事实，不是未来root输出；单位转换须同实际物料/用途/时点。公式按原行固定program→formula/control/profile/submission/publish/报告/文档闭包；engineering阶段evaluation/path明确非前提且数组空，不能为凑齐伪造执行。

最大深1—1000、node/edge 1—1000000是声明的受准预算边界，不证明实际图完整/无环或未截断。source raw签名数/NULL与正式positive fixed-six内容分开；scrap损耗口径、节点基准、单位/换算/舍入仍按准确政策，不从原raw宽类型猜统一算法。

## 最小局部守卫

- If a local child material is fixed-only, require fixed_qty positive and formula_revision_id plus all four raw program columns NULL; do not infer this from the permissive raw source grammar.
- Project exact old nested business fields from full raw rows, preserving all raw bytes separately; content tag remains nested.1 and schemaDigest comes from that whole original schema.
- Every formal line/resolution must have same tenant/BOM parent, exact line id, real route_step/material/uom and resolution.bom_line_id; require complete one-to-one resolution coverage, unique IDs and line ordinals.
- Each fixed child ref binds exact child revision/content digest/schema revision/schema digest and appropriate material/spec/use; no latest-head substitution.
- Build complete selected edges from root and all child resolution rows; draft edges have sourceLineId NULL, registered edges carry actual bom_line UUID; match sourceLineKey/parent/fromNodeKind/child/material/policies.
- Prove recursive reachable closure, no missing/extra child node, cycle, duplicate-edge ambiguity, budget truncation or incomplete candidate selection; declaration of a budget is not a measured proof.
- Positive basis_quantity is six-decimal fixed content; raw row shape allows broader signed/null values and needs domain guards. Scrap limits and scaling/loss/rounding require selected exact policy, not source shape alone.
- Keep sourceState complete/incomplete/not_applicable exact with counts/digests/policy IDs; unauthorized/truncated/unknown schema is incomplete, complete missing source is failed, legitimate empty stage is distinct.
- Engineering formula program closure requires fixed program/formula/control/profile/submission/publish/report/document sources. Do not fabricate evaluation/path: selected302 says these are non-prerequisites/empty at engineering stage.
- The local nested-only material does not supply the capture root four bodies, formal checker identity/authorization/59-source collector, governance issuance or quality; do not stamp captureState=complete or canCompose=true.

## 稳定产物

- `docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/buildNestedSourceContractCatalog.py`：`2f11b9d7c5f39ce0861d42ca67aa73be133b9c9c8b4afdfa892a1f39063e5a92`，14095字节。
- `docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/nestedSourceContractCatalog.json`：`5607fed3ecc37724e683189ac8b2d55d41eb51ee0e1375d2396532c7c430ea9d`，3354490字节。

精确19源路径/SHA、34 pointer与摘要、完整59条原谓词、关键required/分支概要、实际阅读范围及独立核对脚本在同名JSON；完整可用子树在catalog中。末次pin核同，原型源在安全点后无再写。
