# packet4纯数据缓存候选

新代码只在本独立目录，不改packet3/source4/Root e90/launcher/script/bundle/worker/tab7，未导入主线运行点。旧3copy、完整diff、各轮有限结果和当前SHA见delivery.json。runtime/wire的LOCAL packet.2/codec/provider保持原值，原因是完整产物字节不变；新的实现边界单独export reconciliationPacketCacheBoundary.version=LOCAL.QLT02.reconciliation-packet-cache.4，不能以wire不变冒旧实现实际采用。

## 缓存确切边界

每factory两个私有WeakMap，以tokens私仓中的x对象身份为key，entry同时持x和输入身份元组：B、ctx、frame、plan、projection、一次native output、私有prepare documents/schemas及五份实际role document对象。不是UUID/hash/caller JSON查找；token仍只能同factory WeakMap取得x，clone/fake/foreign拒。capsule必须executed；输出未执行或failed不可达。

prepare把自己已拷贝的B/ctx/projection/documents/schemas在完成生成后deep freeze，不freeze caller frame/plan。frame/plan/output及所有五role document必须本来就是deep-frozen、plain/nullproto/Array、own enumerable data、无环JSON；Proxy以node:util.types.isProxy无trap排除。可变frame/plan不缓存，仍逐次调用原build流程；若原当前检查发现正文变化仍拒。完整输出也必须同样不可变才可返回/缓存。immutableGraphs WeakSet只复用深冻数据图资格，不存任何source/approval/read/currenthead资格。

本文件还克隆三份固定Catalog/Raw/Approval161成私有deep-frozen合同快照，避免对外contracts对象被改后继续复用旧assembly；不freeze或改其他模块共享imports，不改变它们的任何源文件。旧01/02结果绑定加此防线前版本，03才绑定当前版，旧源码已备不覆盖。

每次packet/complete入口都先完整current(token)，cache hit仍重新查输入与五doc私有identity，返回前再次current(token)。首次走原buildPacket/buildComplete全文逻辑，仍有原本头尾current；首次完成所有准确R/event、原件正文/bytes/digest/schema/closure、原表行关系/批准消费、完整来源/目录fact/provider检查后才记缓存。首次失败不缓存半assembly。complete首次可复用已完整验证packet，但自身完整assembly检查仍实际执行一次。

projector89f每次read依旧before+after source/approval、五DocRef回调与原body/schema/bytes校验；没有缓存current读门或批准可用性。packet3私有doc查仓约束不变。handler前后/current、主writer firstawait后/最终fence/无回调发布规则完全没改。数据完全不变并不授权当前可用：撤权、epoch、currenthead变化仍由真实hook拒绝。缓存可以跨API调用存在，但不能跨权限检查直接取数据。

## 有限验证

03共20项通过，源起止一致：同capsule packet/完整assembly identity复用；六类wire规范text/digest/length全部对应原对象；完整docs body/schema bytes仍在；B/R/native/transport/event、complete全部canonical fingerprint与packet3完全相同；warm cache source/approval撤权、同值不同factory token、clone/fake/未执行、handler内撤权且失败capsule、跨microtask失权、恢复后较新epoch旧capsule均拒；mutable frame/plan回退不缓存，随后正文变动原capsule拒；私有固定schema closure不可改。20项不与旧检查加总。

测试只读取旧54MB归档为**结构素材**，明确压缩成synthetic fixture：去未使用递归plan副本、保四类使用到的raw表、保确切物理interval、用一个新synthetic原件承载完整原rows/policy/bodybytes/schema。原B和全部领域rows/contentdocs/schema保持；synthetic hooks只做本测试身份/current撤权，既不是实际producer批准，也没有恢复任何真实owner或新建Root。完整转换清单/B与rows摘要在结果fixture字段。

没有新actual prefix/实际Root/domain/SQL/global资格/浏览器采用，也没有任何端到端性能倍数。20例的elapsedMs只是逐例进度，不能当负载对比。当前cache会保完整packet和完整assembly两份冻结产物直到capsule可回收，未声称内存下降；只减少后续重复构造，不减全文证明。node:util使此版本明确为OFF Node候选，未给browser host加shim。
