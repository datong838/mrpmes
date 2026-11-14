# initial reserve 私有执行与完整包候选

`reserveExecution.mjs` 仅五件共享组/七use、initial、专业桌面、当前已准实际出生来源。通过可信同步sourceVerifier接实际源，主工作单元仍负责当前源/权限/世界/CAS最终复核、真实raw写集及所有原件同事务激活。模块无IO、无共享写、无领域提交、无自动激活，不导入出生adapter、core、raw或source实现；测试才读取现有085/f0/b063实际接口。

## API

```js
import {createReserveExecutionAdapter} from './reserveExecution.mjs';
const adapter = createReserveExecutionAdapter(actualFrame =>
  trustedSource2.verifyCurrentFrame(actualFrame)); // 必须同步返回同一个对象
const context = adapter.prepare(B, actualFrame, ctx);
const output = adapter.execute(context, B, actualFrame, ctx,
  ({B: actualNativeProjectedB, frame, ctx}) => ({
    result: internalProjection.result,
    affectedObjects: internalProjection.affectedObjects,
    evidence: {before, after, rows, rawContent} // 主writer内生纯候选；不接受UI自报
  }));
const executionOriginals = adapter.read(context, B, actualFrame, ctx);
const packet = adapter.packet(context, B, actualFrame, ctx);
```

每个工厂独立WeakMap。create传入的验证器属于主writer可信注入能力，UI/其它工厂不能借自己的fake verifier让其context被本实例接受。prepare/execute/read/packet均核sourceVerifier返回对象严格同actualFrame，并绑定该对象、完整frame摘要、完整B与ctx。clone context、跨工厂context、相同内容的新frame对象、改B/ctx均拒。接口没有caller ready/registered/selfproof开关。

execute仅准同步handler一次：从已冻结准确nativeInput.nativeRequest投影回完整B，并严格比较原B/原key，再调用handler。正常、抛错、Schema/父关系失败、Promise返回均花掉该context，不能二次执行；异步原子围栏由主工作单元承担。handler输入B/ctx是冻结副本、frame是原对象。返回值严格三个字段 `{result,affectedObjects,evidence}`，不得有getter/undefined/Promise/任意额外资格字段。read/packet只用私存的已执行输出，调用端改副本不能改后续包。

ctx必需：`nonce,key,at,tenantId,actorId,end:'desktop',executeAllowed:true,receiptId,requestSchemaRevisionId,resultArchiveId,eventId,transactionId,sequence`；UUID/UTC6/正int64序号严格核。B tenant/account/当前源时点同父，initial的retestOfAttemptId/retestApproval为NULL。ctx额外数据也完整冻结并纳同帧匹配，不赋予权限。B合法pieceControls/sampleUseIds重排仅在源集合比较中归一，原B字节/数组不改。

handler的result先核准确原Schema，再逐件核完整五member/真实piece+control/当前前版+1/保原custody；七coverage完整且唯一、use→真实piece→attemptMember准确关联。affectedObjects精确等新attempt控制及五件实际推进control的CAS集合；不允许漏成员、错误父或同shape新UUID。evidence完整保存为主模块的行/前后帧证明，不伪装为本adapter已执行任意SQL/全列约束；主writer必须核其内生raw行与结果同帧一致。

## 原角色与原件

`reserveExecutionContracts.json`实际由选定AV `AV458-c17d0aca95b14f0cffe5`五根抽取：logical/transport/execution/response/event，递归完整引用闭包10资源/69refs，不改原ref/const。每资源保原path/pointer/SHA与实际文件SHA一致检查。精确命令 `quality.measurementAttempt.reserve`，native根为reserve自身选中分支，native/inner/event常量从原Schema提取，没有套record常量。有限fail-closed validator不称完整标准引擎。

prepare产实际新的私有context与以下待主事务激活原件：冻结纯B.business正文及draft元数据、command-policy/definition、current-native-source/guard、projection-manifest、native-role-bindings、准确transport/privateExecution/native、对应完整Schema proposals与原闭包。纯intent排技术key/receipt，payloadDigest含完整L与key，transportDigest封真实T，manifestDigest封实际manifest文档。文档/Schema均保完整body/bytes/UTF8/SHA、准确Schema UUID及工作单元父引用。

新 `LOCAL.QLT02.fixed-initial-reserve-policy.1` 仅明示本固定初次准备分支的transport NULL政策，不扩retest/补录、不从出生resolution NULL借资格。globalApprovalPolicyResolved=false、global139Issued=false保留；集中采用前不能称原global免批已存在。source/guard包含实际来源登记/原收件/完整原头、当前观察与根，来源授权由可信verifier实际核，不由这些文档布尔值自授。

## packet 的字段与主事务边界

packet返回 `B,transport,privateExecution,R,event,transactionEvidence`，各具名字节/SHA，10 documents、14 schemaRecords、intentDraft/commandDefinition、完整handlerOutput、LOCAL archive/receipt/snapshot。`event`是真领域事件，不借它冒privateExecution；transactionEvidence另名。R及nativeResponse结构按原准确合同（nativeResponse无schemaVersion）。所有响应/event业务结果取私存handler一次结果。

`archive.providerVersion='LOCAL.QLT02.reserve-result-archive.1'`；effectReceipt.actualResultSnapshotId指该实际待提交archive身份，绝不等同641。localSnapshot/formal641Row=false、localReceipt/formal161CommandReceipt=false。父原收件与当前command receipt分列，sourceUsed等正文不含父完整R摘要或自身digest，避免摘要自指。

整个packet仍 `phase='allocated_uncommitted_local_packet'`、`commitEligible=false`、domainCommitted=false，schema/definition全checked_pending_atomic_activation。原R的posted/completed和effectReceipt字面值只是准备提交的准确原角色形状；主工作单元真实一次world替换前不能向reader确认、投递event或宣称成功。activate后应投影实际active schema/command元数据及已提交doc元数据，保body/原bytes/hash不改。主unit继续负责原键/unknown恢复和最终源重核，模块没有冒这些能力已完成。

## 有限作者证据与首红

`verify-reserve-execution.mjs`从085来源+f0出生root真正完成birth、登记并读取reserve opaque frame，以b063纯投影作handler；没有reserve domain提交。first12/12保原。新增三个同shape错父/affected反例首15项12过3红保 `verification-adjacent-first.json`，随后增加逐件/use/CAS/affected实际父比较，原15/15；最终新增Promise拒绝/无getter执行、缺成员、错版和合法重排共19/19，前后依赖SHA均稳定，详见 `verification-final.json`。

最终模块SHA `b6de5c2c3913802f9b95019c935921e2eeefb70fd93b25e5143668adf90e95e2`，闭包 `a13a6d280bf406d9c1d64c1ff3aa443696452a1697639df519a748c2e00b3e27`。测试handler证据仍保原raw commitCandidate=NULL及原差额，没有拿编码绿冒source2/完整raw已准。无live/UI/浏览器/SQL/global或整波验收声明。
