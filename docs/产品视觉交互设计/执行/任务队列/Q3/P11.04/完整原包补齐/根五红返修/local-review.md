# 根五红返修 · 局部独立复核

2026-10-27。只读读取总负责人`P11.04完整原包补齐独审`的首审结论及脚本，没有运行会覆盖其原首红JSON的原脚本，没有改该只读目录。只在本新返修子目录建立独立脚本和证据；代码、源Schema、shared、Git及浏览器均未修改/操作。

## 截点与方法

本轮实际检查前后三个代码SHA稳定：

- nonconformanceModel.js：e2f67c41224199e3d4e652c0b46028062102277361b0217ce753e862118ef508
- qualityOriginals.js：be76b8eb3a421d687c2e2597654073f03851fcb4aa1d77762b85644cea01df92
- NonconformanceWorkspace.jsx：4d604c7f23d4704e650801aa6fc3de61d214d17cc8028b726f167bf5a298e824

`local-independent.mjs`为本地独立入口，实际加载当前模型/私有仓/默认Workspace/真实WorkspaceSessionProvider；来源变体及Provider seed仅在esbuild内存中，未改原文件。`local-independent-first.json`记录20项全部通过。最初七个来源用例实际提交的是register（用例名中的register/create是该来源类别描述），另`local-create-source-negatives.json`专门对同七变体实际create，7项全部拒绝，无history。

## 逐项根红修复复核

1. **身份必需值**：自然人personId为null/空串、关系原件ID空/空白、无employee、缺account identity_subject、employee错租户，均不解析为合法人；approvedOK不通过，实际register及补充create均拒绝。合法默认人与同人别名账号的负例保持。
2. **真实微秒UTC半开窗**：24:00跨日、2月30日、分秒越界、尾随换行均拒绝；单独构造仅2微秒宽的真实关系窗，from前拒、from和中间微秒接受、等于until拒。不是Date.parse有限加字符串词法近似。
3. **私有当前读观察**：先合法保存原包，再经实际reducer撤readAllowed或mode=revoked；旧同owner状态的originalFor也forbidden，真实默认Provider用旧状态seed仍不显示原receipt、完整响应或已批稿。通过实际field观察恢复后，同一旧原包内容保持不变，未换owner/未重封R。
4. **完整active descriptor**：分别篡pending的requestDigest/kind/ownerBound或加额外字段，query不确认、history仍空、pending恢复为私有真描述符；再查询真描述符才能确认一次。
5. **P1/P2/P3绑定**：P2 unknown时替换完整已完成P1描述符，不清P2、不重复安装P1；恢复真P2后确认v2。原P2同一state同一query事件双reducer均确认同v2且不重复历史，然后P3可继续。P3 unknown时再塞旧P2描述符，同样恢复真P3而不消费旧原包。

另核丢失owner不会bootstrap新仓，实际submit拒绝；无旧history fallback。检查中没有新增已复现实质红项。

## 结论限制

本轮局部复核支持上述五个具体根红的修复行为。20项主检查和7条额外create路径分别保留，不相加作业务覆盖率；旧根首红/源码快照和旧原B/R不动。Provider检查是实际组件的有限SSR，不是浏览器、焦点或运行React StrictMode effect验收；双求值只证同state同固定事件的reducer幂等。真实企业IAM/producer发行、字段ACL、六端、跨域和SQL并发仍不在本结论内，主负责人另作修后独立复跑。
