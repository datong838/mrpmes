# ROOT2-A27 十一反例与源/结果引导修复

业务源码已冻结交根、A27、C28核；本文是作者说明，不代独立通过或根验收。全部原独立脚本、首红、原expected与原ROOT1/ROOT2证据保持原字节。

## 五类实际守卫

1. 工序参数清单、采样方法、质量豁免材料的 **validate/submit/approve** 核实际当前 `registered.keyActive/profileActive`，撤销不能产新passed/资格。`verifyPackage`取本次真实current.lifecycleSource作固定原包验证，不只取f上旧观察。取消、原pending撤回、return/reject不因为这两个当前许可被收窄而一概拒绝；原对象/阶段/父链/职责仍核。availability resume同样不能借停止用途N/A绕许可。
2. 暂停只允许active→suspended；resume只suspended→active；retire可active/suspended→retired。suspend/retire依原stopUsePolicyCode仍可在SOP撤回、器具停用、旧窗口映射缺失时限制新用途，四用途guard保持N/A，控制同父/CAS与授权/完整性不免。
3. 生命周期路径将当前reviewWorkflow完整原件锚到具名all/partial两个固定来源。改requiredSteps/approvedOtherSteps/任一步骤身份不能借partial授完整binding。
4. 顺查60新case原R，tenant字段仅在core的8个`affectedObjects[].objectKey.tenant_id`出现；生成器统一归具名合成tenant。其他R不加tenant业务字段。运行时再核所有既有tenant字段与本case上下文一致。原coreR角色与字段形状不改。
5. samplingMethod与availability resume的固定windowPolicyCode→windowAlgorithmRevisionId逐值锚原件；另一有效UUID也拒绝。availability具名原方法补明确固定code `DEMO-FIXED-ONE-HOUR`，不是表单重签或替当前旧映射猜同名实现。停止两行动仍可真实缺映射；完整255发行摘要/算法IO与全49源未冒运行验收。

原十一红保持：6许可、1暂停、1步骤全集、1同tenant、2窗口。作者补充 `verify-permission-repair.mjs` 143项，含限制正控、全部60case既有tenant关系、部分审核、固定映射；不改独立反例expected。

## 仅两个内部 Exemption 使用新校正独立案例

原ROOT1 v3 source中until_consumed配seconds=1不合法。修前完整字节保存于 `ROOT2-A27质量源修前ROOT1fixtures原字节.json`，原ROOT2修前fixtures保存于 `ROOT2-A27同父修前fixtures原字节.json`。

本波没有在同一不可变原件身份上改正文冒原历史。只对以下原Unit/AV提供**新的具名ROOT2独立案例**（准确B/R与caller不变）：

|准确AV|准确命令|当前原件区别|
|---|---|---|
|AV460-eeacd8e29a4b10db6383|rule.qualityExemptionScope.materializeNativeDraft|新原稿/修订/报告依赖/限定批准/原请求键；原正文until_consumed+seconds=null；未转换的sourceCase.birthOrigin明确null，实际结果才给出生|
|AV460-89c51339c138b7954b73|rule.qualityExemptionScope.reviseNativeDraft|另一既有原生实例、原稿/修订、转换/claim/subject与出生材料批准身份另立；不把校正正文回填原native birth|

逐值旧/新original、draft、revision、规则/control、composition、摘要、批准、键与出生关系见 `ROOT2-A27两内部校正新案例来源.json`。公开的固定definition/profile/adoption及验证根可作为原有效共享来源；没有新客户端命令或新outer Unit。

新出生来源与当前native双CAS分别记录。修订分支的具名实例是已经存在、当前观察版7/13的独立案例，未演示从出生到当前的全部历史事件，也未冒完整SQL父链运行。校正出生snapshot摘要与原稿摘要分列，不改旧归档。新增sourceCase只是本原型的来源旁路，不增primaryR业务字段；scope和原typed合同不改。

`verifyPackage`对这两Exemption原正文按原 `sourceBodies.qualityExemptionScope` v3 Schema实际核。旧非法归档源重新注入仍拒绝；两当前原件均通过；无人工阶段执行按钮。`verify-quality-source-repair.mjs` 5项明确检查仅这两个fixture改变、新身份/出生关联、旧坏源拒绝与新源正控。ROOT2新60材料本来就是null，它们不作为旧内部源有效证明。

离线`repairQualitySources.mjs`只从归档构造新的固定独立合成案例，不被UI或prepare调用，不是运行时重签批准/数据迁移。正常验证入口不应运行fixture构造器覆盖既有审计截点。

## 当次结果与原历史

当前结果区只在 `last.fixtureKey==当前case`、`last.effect==当前具名original`且**无pending**时显示，明确称“本任务原办理结果”并标原键。新任务拒绝、另一独立原件或新unknown不会把旧成功挂成当次完成；last/history数据不清。

同任务已知原回执仍能查；不同任务或旧原件的有权查看从历史进入，弹窗明确“历史原办理结果”、原任务名/Unit/AV/原键。遗留result弹窗也核当前case/原件/无pending，避免绕过当前区隔离。今天无读权时原结果仍全部隐藏。`verify-result-isolation.mjs` 7项SSR涵新任务拒绝、同任务新unknown、同任务原键查阅、跨任务/遗留弹窗、历史授权和同AV另一原件。

模块HMR会丢失私有seal，补新槽不等恢复seal；根将在新会话办理，旧unknown保未知，不伪迁移。

## 当前复跑及证据

在仓库根用Node运行同域文件：

```sh
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-permission-repair.mjs
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-quality-source-repair.mjs
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-result-isolation.mjs
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-lifecycle.mjs
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-lifecycle-render.mjs
node docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/verify-lifecycle-source.mjs
```

本窗口作者最终：540模型、122分支SSR、143补充守卫、5校正源、7结果隔离、67新来源全部通过；原212模型/86SSR/21声明IO/42来源复跑通过。最终复跑总览/摘要及新完整补充证据独立存档；旧143之前的139/34和旧6项SSR均不删改。源码SHA见 `ROOT2-A27修后源码稳定指纹.json`。

core仍只typed工厂材料有限代表，校验incomplete，送审/approve缺真正passed仍阻断；其余35/36类型不冒完成。模拟三draftType原wire差异、完整collector/SQL/ACL、质量outer接合及六端/完整分支仍由原后继任务承接。根负责实际浏览器/源主审/接入结论；A27/C28负责独立复核与接口指纹，不以作者测试冒独立通过。
