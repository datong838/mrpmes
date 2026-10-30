# 方法原Schema角色校验有限核查

依据MEM-0518、记忆10准确161/516及254/255/260方法契约。本批仅合成HTML产品内部纯校验模块，无正式MES后端/SQL执行/部署/真实业务。

承74755917新增samplingMethodJsonRoles161纯内容角色校验，按当前161完整wire行与每行原Schema ID读取草稿正文、器具行、检查器参数、历史采集、历史比较/结果及绑定变更来源。原Schema需同租户、validated/已发布、2020-12元Schema及原摘要相符；AJV不强转、不补默认、不删字段。显式原ID优先，同URI后续版本不得偷换历史根；缺闭包/错角色/错摘要拒绝。实际新建/修订草稿两组原件及参数/归档合成类型见证共21项核查通过；见证不冒实际历史报告来源。独立SSR与完整工作树build通过，源前后同。本批没有页面变更、来源完整性证明、权限准入或新校验报告/审批签发；工具尚待接受信来源采集服务，不把内容合法当checker passed。263=6/190/67、56部分0全验、LOCAL23不增；Goal active、五模块暂停，备用MD同步未移交。下一接实际49来源采集及13守卫、SOP准确原发布与窗口参数，再接方法送审独审签发和标准publisher；58/59不回填，57未知独立对账仍待。

## 范围与原角色

显式映射六表七字段：domain_draft_revision.payload、domain_draft_line.line_payload、draft_validation_dependency_set.parameters、validation_checker_capture.capture_body、validation_checker_outcome.comparison_body/result_body、rule_resolution_binding_transition.scope_source_body。每字段沿原schema FK，已定义原内容digest的字段另比摘要；不把scope_digest擅当scope_source_body摘要。其它JSONB列不凭名字套草稿Schema。

同一原Schema ID必须唯一，同租户，原文摘要吻合、可编译。根ID已明确时按该根版本，后来的同URI不同原件不能替代；引用闭包中非根URI冲突拒绝。缺远程引用不联网猜取，不把当前新版本用作旧归档修补。整个传入Schema闭包均检查状态、摘要、元Schema；无来源真实性担保。

SQL NULL缺正文与JSON字面null保留区分。验证未补默认、未转数值、未删字段。未知角色拒绝。返回contentValidated只表示传入内容符合已供原Schema；sourceCompletenessAsserted/authorizationEstablished/checkerPassed/publicationCreated始终false。空集合不宣称完整。

## 实际核查与限制

21项记录见角色与反例核查.json：真实保存的create/revise原件各核正文及器具；缺Schema、跨租户、错摘要/状态/角色、非法正文、重复ID、缺引用拒绝；同URI后续根不影响旧稿而选新ID会要求新字段。四种参数/历史归档/变更角色以合成完整列类型见证分别正反测试；它们不是实际业务归档、权限或关系闭包。原方法、27份原结果及新稿2份结果不改。

新模块尚未导入专用checker服务，独立SSR执行才覆盖它；完整工作树构建仅证明当前全站可构建，不冒干净HEAD复现或UI验收。本批未热改私有草稿owner模块、未操作浏览器，没有新增截图/视觉结论。下一必须接实际受信来源采集，不能停在反复纯工具检查。
