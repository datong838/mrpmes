# 受保护目录窄接合

本文件夹是新增隔离候选，只接主来源`moldDirectoryOrigin.mjs`与已有固定kind纯函数。源408e2db4a28dfd7e5a7aa32efffe8f2bed1c4191af99c0db00c78593f3d271ac、纯resolver87f3d518af5922dd76f8ff3cca9951e7ea735ef90a0eb442564c790d87fde676均在wrapper调用前后核pin；当前模型由主verifier逐次核。没有创建保管业务owner、交接、批准或actualprefix。

```js
import {protectedDirectoryJoin, verifyProtectedDirectoryJoin} from './protectedDirectoryJoin.mjs';
const context = {tenantId, moldId};
const joined = protectedDirectoryJoin(actualReader, actualFrame, context);
verifyProtectedDirectoryJoin(actualReader, joined, context);
```

wrapper硬import主verifier，不接受客户端verify回调、purpose覆盖或verified布尔。先核主frame真实WeakMap品牌、同reader、当前窗口/epoch/revoke/generation和固定`custody_preparation`目的，再把该私仓实际mold/6列目录数据交纯resolver；返回前再核主verifier及源码pin。context的proxy/accessor在读取前拒绝。所有错误传播，不当absence/structure-only成功回退。

join结果由新私仓WeakMap持有同reader/frame/context，clone、另reader、调用者拼`protectedDirectoryJoinVerified:true`都不能通过重验。结果对象冻结，但对象仍在内存不代表资格持续有效；每次使用须调用verify，撤权、过期、epoch或source generation变化都会拒旧结果。跨await/最终业务提交仍须由真实业务工作单元重新核源及其它全部义务，本wrapper没有实现该工作单元。

仅`protectedDirectoryJoinVerified=true`表示**具名LOCAL捕获观察仓**中的受保护目录关联在该次读检查成立；不表示企业真实mold已正式发布。actorIdentityVerified、parentFKVerified、full493Compatibility、currentQualificationGranted、directoryVersionIsBusinessCAS、global139、SQL全false，custodyReadiness=not_evaluated。目录登记版与mold业务版分列，不能替control/transfer CAS。

本地来源使用synthetic捕获行实际登记，产生真实本地不可变document/opaque reader/frame；并非企业人员身份或site/item/partner FK已核。不能把actor UUID或准备目的误当receive本人权源，不能把同tenant/object存在关联当全部493采集/治理/批准/两腿完整准入。

`verify-protected-join.mjs`在新进程实际运行21项LOCAL反例，结果见`protected-join-first-result.json`。修后主来源原26项的独立新进程结果在`本地保管来源/独立读核/修后01/`；旧6cd的23/3首红保留，未覆盖。均非保管领域执行或全Schema引擎验收。
