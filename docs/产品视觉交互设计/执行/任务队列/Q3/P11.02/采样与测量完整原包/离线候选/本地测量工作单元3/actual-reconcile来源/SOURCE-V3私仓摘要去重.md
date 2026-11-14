# source v3 私有不可变摘要去重

只新增actualReconciliationOriginalRegistry.v3.mjs，原f63 source2及Root02运行源保持原字节。API与public adapter仍为.2，不重签writer角色/公开frame/B。

seal已经通过真实issuer私仓WeakMap同plan验证；真实planUse返回deep-freeze的不可变plan。现在seal只计算一次planDigest，用同值同时填public approvalUsePlanRef和private frames proof；verifyConsumerFrame比公开值与私有已计算值，不再每次遍历约13MB计划全文。该值是不可变内容摘要，绝非来源/授权/审批结果缓存。

每次verify仍先核本factory owner/frame WeakMap和当前read/frame epoch，再核当前target及真实issuer.verifyUse原plan同对象；binding/target/snapshot引用比较不变。reportID仍从同一真实plan写入深冻结public ref，其原issuer/target当前检查也不变；没有给caller另造report/ref的通道。原f63未单独重复比较report字段，本v3不借性能任务重写其业务准入逻辑。真实writer不能生成被篡改的新品牌frame。

代码差异只有plan hash从frame字面内提到seal局部、存private proof、verify替用该private字符串。逆向这三个精确替换可逐字恢复f63 SHA；没有跨事件/await/source epoch/issuer epoch的资格缓存，也没有删除任何current/ForRoot/handler边界。

25项实跑仅为精确源码证明+独立synthetic-brand函数fixture：执行两版原verify函数正文，绑定专用测试WeakMap和明确synthetic current/issuer hooks，没有patch生产源码、没有从JSON制造实际owner、没有新增actual prefix。10次原验证hash全文10次，v3为0；两版current target和independent approval各仍10次。公开reference bytes/hash同值；deep-freeze防原plan/public report改写；clone/foreign owner/frame、旧epoch、当前target撤读、独立批准撤权、损坏digest/binding/snapshot引用均拒。测试不是真实source qualification/Root通过或实际CPU提速证明。

首结果、准确差异、源起止SHA分别见source-v3-private-digest-first.json、source-v3-private-digest-exact.patch.txt、source-v3-stable-point.json。旧Root02进程未操作。
