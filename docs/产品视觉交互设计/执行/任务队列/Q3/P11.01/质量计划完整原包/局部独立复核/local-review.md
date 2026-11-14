# P11.01 草稿/修订局部独立复核

2026-10-27。只读检查六实现文件与本包准确catalog，仅在本目录写反例/结果。不做浏览器、不修改代码/源/公共/Git。发布按已受理来源差额保持incomplete，不用此草稿复核判发布或整波通过。

## 首红保留

- **等待期间撤销确认仍写成功**。`first-results.json` 两例：ack(false)，以及false→true重新确认，都使旧executePlan成功v1。原frame未含确认观察。作者增加confirmationEpoch后，同例 `recheck-confirmation-results.json` 已阻断，原首红不覆盖。
- **StrictMode同一set事件二次reducer误报旧观察**。首跑同state/同event两次执行，第二次出现旧界面错误。作者加私有transition去重后，同例复核已绿；此项是误告，不冒重复领域写入。
- **步骤错父仍准保存**。`source-variants-first.json` 只将`route.steps[0].routeRevisionId`改为另一真实UUID，实际executePlan成功v1、issues=[]。步骤key/operation匹配不足以证明归属于所选routeRevision，应重核该真父。首跑尚未修。
- **证据布尔标记用truthiness**。同文件将原证据`uploaded='false'`或`readable='false'`字符串分别注入，均实际保存v1。精确原标记应要求`===true`，避免无效来源被当已上传/可读。首跑尚未修。
- **首await后使用外部可变event**。`event-await-first.json`：beforeCommit把原合法event.at改为`invalid-offset-time`，成功R.receipt.completedAt也非法；改event.id，则finish不能清私有inFlight，下一正常revise仍卡“处理中”。入口验证和captured.event克隆都存在，但实际response/finish仍引用外部e。应从首await前私有event快照读取id/at贯穿后续，或变更即拒且清原inFlight。首跑尚未修。

`first-results.json`保当时六文件SHA和实际首结果；`source-variants-first.json`保基源SHA/变体SHA/实际守卫与结果；`event-await-first.json`保对应session SHA与实际回包后果。`first-source-snapshot.json`是稍后读取的原文快照：session已被作者修过，matchesFirst=false已如实记录，不声称该项是首跑字节；其余五项当时字节匹配首SHA。反例脚本在本目录，源变体仅esbuild内存覆盖、未改原源。

## 已完成的有限核对

- 首次create完整十typed，真实12行（2组+10标准），组counts=2/1/1；revision与group真父关系一致。
- revise原B.contentDigest保旧固定稿；新R对应新正文摘要和v2；历史只读不回退私有当前头。
- 旧state删history、换generation/body/session，以及公开draft/head/reader返回值改写，不能改私有事实；未知owner不bootstrap。
- pending仅公开key/kind/requestDigest，未公开未来R/afterDraft；篡descriptor不确认真结果；P1旧pending不能清P2。
- notfound/offline保unknown同key；撤读时旧state的rawreader forbidden、planView无body，恢复同owner可确认原key。
- await改变actor/end/mode/写权/原因/读权均阻断；beforeCommit所得B/source副本篡改不影响私有原件。同event/同帧/同options并发调用只执行一次、同key/revision。
- 显式`expectedBoolean=false`、`required=false`、`expectedText=''`保入完整B和raw标准行。父int64 max+1、字符串false、双default、多余判据字段、重复组键、sampleSize错类型均拒绝真实execute。
- source反例中编制过期、自然人关系错employee、readGrant法人错/撤回、retired方法、SOP字节错摘要均阻断真实写入。
- create/revise的完整外B/R按准确catalog含refs做独立有限关键字检查，四项绿。不是完整JSONSchema引擎验收。
- `frames-ssr-recheck.json`：真实默认WorkspaceSessionProvider与真实UI做SSR，只在内存initialPlan入口注入旧state；正常显示私有当前v2，撤读遮掉完整B/R/来源/头，恢复仍读v2。7/7绿。首`frames-ssr-first.json`baseline把当前已revise错误期待成create；`frames-ssr-diagnosis.json`保完整诊断，这是一条**测试期望错误，非产品缺陷**，已另档纠正。
- publish受当前未供原件阻断，未生成新成功R、publication或pending；该结论仅是不绕门，不是发布准入通过。

## 本轮recheck

`recheck-confirmation-results.json` 11/11绿，仅证明对应SHA上确认epoch与同event reducer修复及这批有限回归。`frames-ssr-recheck.json`7/7、`adjacent-results.json`11/11、`typed-immutability-results.json`8/8。待作者修后，步骤错父/证据精确布尔/外部event可变原反例应单列新recheck，不能覆首红。

## 修后最终局部复核（追加，首红不改）

作者通知修复后，原三项source变体及两项外部event变体已同法重核：`source-variants-recheck.json` 9/9绿，错父拒绝；上传/读取字符串false均拒；`event-await-recheck.json`2/2绿，外部at突变不改原合法R，外部id突变不阻下一正常v2。旧红依旧作为首跑事实。

继续补相邻 `options-final-results.json`6/6绿，保当时六源码SHA：同event替换beforeCommit函数拒复用，但原已捕获函数正常完成；真实正文await改动拒；独立当前头await推进拒并保观测v2，readHead后正常修订v3可用；event多余字段入口拒绝。没有发现这组相邻例的新实质红。

本轮已定位产品红均有对应修后有限反例通过；不据此覆盖浏览器/跨组件实际交互、完整JSONSchema引擎、真实服务并发或正式发布验收。parent转述根已裁定未来独立admission local1选择6.5并以独立consumer target/purpose承接，由M5制作首包；该后续来源决策不修改当前两draft事实，不把native证明塞入logical，publish仍incomplete无成功R。
