# MGT02-ROOT-1 十五入口独立主审

2026-10-27，独立 A；只新增16组。准确路径为 `交互原型/src/domains/improvementCases/`。不改作者/旧审计/源码/expected/共享/记忆/导航/Git，不开浏览器。原型不显示未知提交成功，本身不是问题；本轮审的是原签收读回语义与原链完整性。

## 实际问题与独立复现

### P2-01 原未知解析重新执行今天写守卫，且原键未绑定

`caseModel.js` resolveOriginal 清 pending 后调用 runAction，后者以今天 cases/environment 再走 perform；并先以当前version/cycle与原提交相等作为读取必要条件。未知提交没有保存已经核实的原结果包。它不是从原key读冻结响应。

普通UI可达：CASE-C填原关闭理由→选提交后未知→关闭→仅把“原域观察示例”改成unknown/restricted/reversed→查原键。三种都按今天close条件拒绝，不能取得当时已核的原关闭结果。当前actor仍有原回执读取权；观察今天不齐不证明原请求没有确定结果。417§4/8、418§6、425§5及516§6要求同准确原key/原wire读原不可变响应，不拼今天摘要或另做原业务。

受控变异：pending.key改成OTHER，其他冻结字段不动，resolveOriginal仍清未知并发布；resolvedOriginalKey称OTHER，实际新增history.key却是runAction按history计数重新生成的原键。fingerprint没有key，两个身份被混认。另受控模拟未知后已有后来closed/version19/reviewRequired和新标题，旧查询因版本不同拒读；原回执应可独立读取且不覆盖今天19版/复核原因/当前标题。

准确测试：`16-MGT02原键原结果与链完整性.test.mjs` 的原键及三环境项红；`16-MGT02原回执与今天头分离.test.mjs` 一红。输出/原源码SHA分别在 `16-MGT02独立首审红证据.json` 与 `16-MGT02今天头变化独立首审红.json`。

最小修复：未知提交有界冻结实际原请求/准确key/command/actor/任务身份与当时已核原结果；查询核原绑定并只接回该原包，不调用runAction/perform。当前读权仍必须核；今天写权、领域当前证明与后来任务头不能被拿来重执行原请求。当前头已变时只能呈原回执/历史并保今天头，不用旧投影盖今天事实。单键只读回一次，不新增原领域效力。

### P2-02 已留领域关联的关键身份变异仍可送验

readiness只核link.result、targetSubject、validity及environment，未实核原profile/command revision/receipt/snapshot/response digest/resultKey/subResult与该措施原结果。完整CASE-P正常发布→接受→三措施→准确关联→standard比较后，分别仅改已留link.original的这七项任一为OTHER，submitForVerification仍进入awaiting_verification，错误内容被新的input摘要冻结为完整输入。不是因为最终CASE-C固定关闭批准也会拒绝，就等于送验/独立验证前已有完整原链。

七项为受控留存链变异，不称普通UI能自由编辑原件。417§4/5、418§4、425§3—4及516§3要求真实强父/原响应摘要/准确原子和完整输入；一条effective字符串不能代替。准确七红同上主测试，首次总12项1绿11红。

最小修复：在关联及readiness/送验/verify使用处核本具名原件的实际响应与摘要、准确全身份、同plan/measure/latest result及冻结target/profile；坏链保完整性拒绝，不补执行车次。不把本代表扩成任意JSONPath/八域通用decoder，也不只给新字符串加格式检查。

## 准确15与13字段

已实际按memory10当前517 /pages/53与精确516 /entries/376—390核15 unit/AV/command；逐读native489对应15 B/R根properties/required，全与交稿一致。具体完整节点和guard/effect保 `16-MGT02准确15入口13字段与原样检查.json`。13字段仍是543—555：quality/maintenance两个原状态在本车次闭包不涉及，明确不造值；其余11保任务/号/版本/周期/state/计划/主责/验证/复核与准确link快照/resultKey。两原域状态不能因本案NA而从产品范围删掉。

| 准确动作 | 本次源核及正常有限覆盖 |
| --- | --- |
| register | 已有source才登记，首task/event，不索未来ID |
| createPlanDraft / revisePlanDraft | 完整目标/边界/criteria/指标/三mandatory与旧义务；新修订不改当前正式头，无新批准不能发布 |
| publishPlan | 固定原稿/task CAS/cycle/内容/报告/依赖/范围/旧义务摘要；CASE-P首版current，CASE-T新稿staged |
| offer / accept / declineResponsibility | offer不切旧头；本人accept切计划+责任并release旧主责；拒接保旧责任 |
| submitMeasureResult | 四claim分开，三mode分开；申报不是原域成功，原子已挂后新增申报关联继承明确阻断 |
| linkDomainResult | 一份IMP-DOM-01准确车次原件，拒同code另一修订/历史；留存使用处仍有上述P2 |
| recordMetricComparison | 三固定独立样本；20/1000→12/1200为下降1个百分点/相对50%；不同班次不可比，缺分母NULL/incomplete，不冒因果 |
| submitForVerification / verify | 全mandatory/最新结果/当前最后比较；pass/fail/inconclusive分开，真实employee独立性。坏link误入是本轮P2 |
| close / cancel / reopen | 本意图固定批准；close另核当前pass和完整性；cancel保义务不计成功；reopen cycle+1清三头，旧验证/结果/期限保 |

独立正控制另存 `16-MGT02交接独立人与未知样本正控制.test.mjs` / 对应JSON，2/2通过：实际CASE-T staged→本人接收后，给verify角色分别同旧主责EMP-ZHOU、新主责EMP-CHEN和提出者EMP-LIN，均按自然人排除；真正EMP-WANG可pass。这比只用ownerAlt缺verify职责证明独立性更直接。受控不存在样本拒绝，不添比较事实；普通UI仍仅三固定选项，不宣称任意企业指标编辑完成。

## 原响应、批准及作者检查的限度

实际全文读417/418/425、516本域收口§3/6/7，读15原B/R节点及transport412 close完整response。固定TRANSPORT_RESPONSE的根/全部result成员、UUID叶和ORIGINAL resultKey/responseSchema/SHA一致，canonical responseDigest由该固定完整字面量计算；历史原Schema没改。完整DocRef字节档案、domainManifestUsed、真实签发/current collector未物化，交稿已明确；本轮不因缺真实后台拒掉所有正常代表，也不把摘要相同称原DocRef签名真实。

APPROVALS在模块载入按具名已有原件冻结，不在prepare/查看/表单变化时重造；发布/关闭/取消/重开实改意图应安全拒绝。有限固定NOW在批准窗内，不冒真实运行时到期服务。原车次关闭不推库存/运费/付款成功，本页所有record均domainCommandsExecuted=false/domainFactsReversed=false。

原作者模型与42 SSR/隐私脚本由A先核无写副作用后原样运行，都退出0、0构建警告；14源pin逐SHA本截点无漂移，model执行前后SHA一致。它们未覆盖本轮12红，不能据作者绿数关闭本审问题。

本次未重读八域所有decoder/382表codec或全私有proof，也未浏览器、真实ACL/签名/SQL/并发/企业验收。root负责修复、集成及浏览器；本16是修前独立主审截点，修后必须另存新证据，原红不覆盖。
