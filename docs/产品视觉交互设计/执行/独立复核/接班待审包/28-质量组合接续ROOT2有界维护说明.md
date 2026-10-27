# 28｜ROOT2 稳定后接口证据维护

结论：B 明确最终业务源码冻结后，独立核四内部接口和两条 Exemption 校正来源，28/28 通过；原38准确动作、原选四B/R、caller及原文边界未改。已刷新当前接口证据，`28-质量组合接续来源核查.py --check`通过。本次只维护28前缀，不重做全质量源审，也不声称ROOT2全部分支或外层服务已独立验收。

## 原截点与比较方式

`28-质量组合接续ROOT2前接口截点.json`保本次维护前完整28矩阵/来源及接口指纹，不覆旧证据。旧治理接口SHA为`86089ae0c765a9271dbf6e63da87aefcc746b44d775c0d2b9593d1fdf1f6fbe8`，最终稳定为`e1c23930e49a388b9cc6a359b2ba01b1737df898f5b4c284ea7d78ea90d94661`；其余所记原模块接口指纹不变。

旧28未保存完整治理源码字节，最近提交治理源码SHA为`793148ffb1db2779d8c0dcc7eea477e071ff66cf5c96265975985ac82fe7a888`，不等旧28截点。故本次保`28-质量组合接续ROOT2最近提交治理对照.txt`和`28-质量组合接续ROOT2治理接口差异.txt`，明确完整diff是最近已提交源码→最终稳定源码，不伪造为旧86089源码的完整diff。Git只show读取原件，未改暂存/分支/提交。旧28对接口及跨模块缺口的原观察还保在原文和旧矩阵中。

## 实际变化及影响

- 治理模块增加lifecycleFixtures/lifecycleContract/lifecycleModel分派、按原AV选择材料分支、旧Provider状态补槽；新60个具名材料case不增原42身份。新分支的独立实例不冒一份新稿连续自动全链。
- `f.lifecycle`分派独立源锚、当前许可/工作流和原分支回执；Suite材料validate限定为材料结构/必需模板，与native业务simulate分责。该变化不构成新的质量outer。
- 四quality内部case仍不是这些lifecycle材料分支。ordinary prepare/run仍检查`composed_internal_stage`并拒绝；`resumeComposition`仍显式以`composition:true`进入同prepare/commit封套。resumeComposition、commitPrepared、queryOriginal与最近提交对应导出函数行逐字节相等。质量受控路径的变化是补充来源校验，未改为人工提交。
- 两个Exemption内部case另立ROOT2合法独立原件：原`until_consumed + issuedStockLifetimeSeconds=1`违反原v3条件，现为null。verifyPackage读取原v3完整源Schema验证；同时核新producer/sourceDraft关联，既生修订核出生conversion/claim/subject/native/control和原材料批准同父。两个Obligation内部case与B保留的原ROOT1完整fixtures逐值相等。
- UI明确标“ROOT2校正独立原件”，仍只作来源诊断。四项真实SSR均没有“按本准确职责办理/演示原结果暂未知”内部按钮；不是仅搜索一个按钮名得出的结论。

## 两条新来源的独立核对

原v3来源为`docs/system/新MES系统设计/全波次设计附件/U21完整契约/quality-exemption-design/native-materialization291/rule.qualityExemptionScope.createDraft.request.schema.json`。当前sourceBodies中的展开Schema与此原件逐值相等。独立读取其parameters.allOf条件：`issuedStockUseLifetime=until_consumed`时秒数类型必须null。两条当前新原正文满足；归档旧两条为1，明确保非法旧示例，不重命名为已合法。

读取B的`ROOT2-A27两内部校正新案例来源.json`后，逐项另与当前fixtures及原ROOT1归档比对：新originalId、sourceDraft、revision、contentDigest、原请求key与producerKey确实另立；共享definition/profileRevision/adoption保持原根。物化新源birthOrigin为null，转换前不放未来出生ID；既生修订为另一独立native/control，实际composition来源匹配新conversion/claim/formalSubject，原材料批准引用同稿/同修订/同摘要和精确materialize目标。未把旧native的birth改写为新参数，也未把两条独立case说成同一连续任务。

两条准确AV仍分别为`AV460-eeacd8e29a4b10db6383`和`AV460-89c51339c138b7954b73`。新原稿及出生身份详B来源JSON与本包接口维护脚本，原38动作与四B/R的原source/pointer保持不变。

## 有限独立证据与未闭合边界

`28-质量组合接续ROOT2接口维护.mjs`输出`28-质量组合接续ROOT2接口维护结果.json`：四项各核ordinary拒绝、受控正常及仅draft效力、unknown保原包/失写仍有权读回、真实UI无内部按钮，共16项；原v3 Schema全值相等1项；两新源各3项；两Obligation原件不变2项；三个封套导出接口行不变3项；合计28/28。

源码完整diff已读，新增来源/分支影响如上。没有采用作者540/122或原5例作为本包独立通过数，不重审全部新分支、签名/服务/IAM/SQL。当前quality/inspection/ruleDrafts跨模块仍需显式同对象受权来源适配；module Map和固定fixture不是真实数据库事务或outer dispatcher。

根已在独立目录记录`ROOT-QPOL-COMPOSE-1原型接合决定.md`，这是新原型设计决定，未实现正式outer。28原文“所查选定源缺具名外层Unit/AV/B/R及同receipt映射”仍成立；不能用此新文档倒称原516/Schema/161已给该外层，不能把新材料分支/新独立来源等同outer已实现。原四项保持内部受控职责，原claim/出生/批准/回执边界继续保留。

复跑：可用Node执行本包ROOT2接口维护mjs；再执行`python3 28-质量组合接续来源核查.py --check`。原矩阵脚本现要求维护结果28/28且稳定来源文件指纹相等，才通过当前接口检查；不是只盲改SHA。维护完成后本包再次只读。
