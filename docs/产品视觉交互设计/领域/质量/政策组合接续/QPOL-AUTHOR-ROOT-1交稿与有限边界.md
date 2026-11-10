# ROOT5：完整质量材料编制第一段

## 2026-11-10 质量材料助手事项纠偏

- 入口：质量完整材料编制的 AI 辅助核对区。
- 来源：当前材料族、已有来源状态及原结果待核状态。
- 下游：配置岗编制，材料检查、独立审核和转换由后续岗位分别办理。
- 权限：沿页面已有读取条件显示，不增加读取或办理权限。
- 异常：待核时提示先核原尝试，缺源时提示先核来源，不虚称完成。
- 原结果：不改变材料、历史及原尝试；公共提示不依赖待核结果实际值。
- 写界：仅助手文字及已有只读状态参数，不改业务模型、事件、服务或办理逻辑。
<!-- QPOL 质量材料助手事项纠偏结束 -->

- 本次观察：独立构建退出0（有大包提示）；独立360展开助手，强制质量义务显示义务及不可豁免重点，切免检范围与额度后显示免检范围、额度及原义务重点。未保存或查询；缺源、待核、失读和窄屏未核。目标文件含既有未提交工作，本次产品改动保留工作树，不整体提交；AI技术债保持开放。

本段实现两族独立新材料的完整编制、同稿修订和原保存结果读取。它沿 ROOT-QPOL-V3-ADOPT-1 的明确原型决定建立新分支，不改旧 candidate.1、旧 ruleDrafts 的保存正文、回执或摘要；本地身份的 publicUnit/publicAV 均为 null，不冒当前选定公共任务。

业务源码已冻结交 A32 独立审及根新客户端；作者模型 35/35、同模块图真实 Provider SSR 11/11。本次绑定来源 Reader 为 fdc914010188f57c4ff93c801a384328e85e2b36441f907cc063deb7cd496021，来源前置由 A32 原15与完整194独立复验通过；随后新增来源时间精度独立11项有9红，B正修时间 codec/比较，故该SHA只是本次作者截点，不是来源终态验收。来源修后须重跑必要组并另存证据，不覆盖本截点。作者证据仍不能代独立复核或真实企业信任。最终指纹见本包 JSON。先期模型临时证据保留，不覆写。

## 实际入口与合同

`交互原型/src/domains/qualityPolicyMaterials/QualityPolicyMaterialsWorkspace.jsx` 默认导出工作区，并导出同模块 `QualityPolicyMaterialsView`。根接线为 `#quality-policy-materials`，配置治理子导航“质量完整材料编制”；本页不增加原56工作区的来源身份。

`materialModel.js` 提供 initialMaterialState、materialReducer、prepareSources、readAccess、sourceView、requestFor、validation、readCurrentMaterial、readSavedMaterial、readOriginalSaveResult。读取函数只读；pending 原键返回 unknown_original，不替调用方执行 QUERY_ORIGINAL。历史原结果与当前头分别列示；pending 时历史仍是已确认历史，isCurrent=null，不宣称今天真实头。

真实命令由 OPEN_CONFIRM→ACK→SAVE 或 SAVE_UNKNOWN 形成；CONTINUE_REVISION 沿本 owner 实际已保存同 draft 继续；QUERY_ORIGINAL 按当前原键读取私有已封存原结果。READ_PERMISSION/WRITE_PERMISSION 是明确本地合成情形，不是 IAM。source/actor 元数据也不是权证；界面没有切换人员授予能力的入口。

291 四个编制合同的八份原 B/R 均按原路径与原始字节 pin 封装于 schemaCatalog.json。buildSchemaCatalog.mjs --check 对原字节及 decodedSchema 逐一复核。每次实际 B 与 R 均依该族和 createDraft/reviseDraft 的原 Schema 核验。R 的 schemaRevisionId 取来源登记的本次 request Schema 记录；version 保十进制字符串，affectedObjects 恰一 domain_draft。修订保实际 draft expectedVersion 和 previousDraftRevisionId。原 Unit/AV 元数据不进入封闭 R。

## 来源、内容与原包

来源仅消费 sources/sourceReader.js 的 author_v3 实际返回，不插入已批准材料 fixture。前置定义、固定采纳、能力、引擎、Schema 登记及具名来源保原记录。来源异步安装绑定该会话、族、字段、源 epoch、权限观察、当前头与序列；旧完成结果不能跨变化安装。source.scope 是模板，授权上限来自独立 scopeAuthorization：本案固定主体与厂区，其他若干维度明确 NULL，工序可 NULL 或实际包装工序，窗口不得越具名上限或自行开放结束时间。

企业检验义务原件不能换成客户、法规、产品或工序来源；其可辨认中文名称由已核 kind 投影，原 title/code/ID/正文仍保来源详情。办理 actor 冻结实际 authorActorObservation 的 account/employee/department 与 sourcePackageDigest；identity_subject 不等自然人，人员关系沿 employee。没有来源不能凭同形 DocRef 当已齐。

producerContentDigest 按根具名规范 qpol.v3.original-request-content.local.1 对最终完整 B 计算，包括最终原键、原因、日期、全部 payload，修订含真实双关联；requestDigest 另外计算 commandCode+B。UTF16 键序、数组顺序及字符串原文保真，严格拒重复键、孤立 surrogate、非有限数、非安全整数、访问器、隐藏字段及不支持的对象。没有把旧 body/businessDate 摘要冒新规范。

私有 owner 登记当前状态与读写观察；caller clone/stale 不能登记或恢复读权。状态冻结；StrictMode 同一 state/action 的完整值重复求值不重复消费保存、原键或 pending。P1/P2 分别保私有原包，旧键不能读取或清除当前 P2。unknown 公共状态没有未来 after/R/attempt token；失写仍可读实际原包，失读整页与 API 遮蔽；合法本地恢复仍读原事实。固定 state.now=2026-10-27T02:30:00.000000Z 是合成时点，不是服务器实时。

## 界面与有限验证

两族 typed 表单保291完整字段、免检四新参数及全部合法分支；本案缺真实来源的支明确拒绝，不造外部原件。原因保2000字符和表情，不用浏览器 UTF16 maxlength 截断。内联确认是 region，确认、结果、未知提示以实际 ref 聚焦并滚入可见；返回检查回原按钮。SSR 仅核结构、实际 Provider 与 owned/clone/失读呈现，不证明客户端焦点、布局或 StrictMode effect；这些由根新会话实际验。

作者命令（在交互原型目录，使用项目 Node）：

```sh
node src/domains/qualityPolicyMaterials/buildSchemaCatalog.mjs --check
node src/domains/qualityPolicyMaterials/verify-author-model.mjs --final
node src/domains/qualityPolicyMaterials/verify-author-render.mjs --save
```

未实现材料五动作、审批原件、组合 journal、物化、业务放行；lifecycleSourcesComplete=false。所有 reader qualification 均明示未检查、未送审、未批准、未原生出生，不将新稿已保存称为材料检查通过。
