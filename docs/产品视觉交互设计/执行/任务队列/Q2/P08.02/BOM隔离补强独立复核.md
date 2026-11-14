# BOM隔离补强独立复核

2026-10-27。只读原实现和补强实现，原6红保留在 `BOM隔离补强首轮反例.json`。此次不改业务代码、路线冻结文件或总负责人证据。

本次实际运行新BOM封存源码SHA：model `5faecc7523ed90040eedbe9cdd7b108a2f0f15eaf71116054c12e8a17d3b0ecf`；UI `f46fcab51d10f2e3e02bbfce0f068d3733d283a8403b3d6b08e4f986634c2739`。前后SHA一致。执行封存源码data URL时仅把相对import改指实际冻结route/draft文件，未恢复或修改运行代码。

26项独立Node有限检查25通过，逐项在同名JSON。没有浏览器或正式IAM验收：

- 两次SHA await各更改日期、原因、完整body、投递模式、动作、当前draft，12项全部拒绝提交。
- 两次await分别撤销并恢复BOM权限epoch、路线读取epoch，仍拒绝旧在途提交。
- 两次await期间升级路线再尝试重绑，inflight重绑拒绝，原提交也拒绝；不会以新head偷偷解释旧引用。
- init来源pack三次SHA期间路线epoch变化，全部不创建owner。
- 旧true状态/clone不能恢复BOM私有撤读；显式恢复后旧denied epoch不撤新授权。
- P1不丢P2，公开unknown=null仍可从私有helper取得P2；requestDigest改写拒绝并保真实locator，之后原key读取与独立摘要重算一致。
- pending期间分支切换和重绑拒绝。
- 正常固定第1版→公式第2版→unknown child第3版→明确重绑路线第2版后BOM第4版通过；revise输入为前一head.digest，结果为本次新内容digest。

唯一新红：合法保存路线/BOM后只撤销路线读权，routeForBom已拒读，但BOM历史原包仍暴露完整routeSource.body，绕过被撤的路线原件读取权。BOM自身的输入和原结果是否继续可见应依本域当前权限；其中复制的完整跨源路线正文须独立重核/遮蔽。已反馈主实现，修复回核另保，不覆新红。

冻结路线实际SHA仍为model `341141675f9f599c7dfbd9bc70c5be06a9908342a523dd84e5c8ba5b23d6c678` / UI `20ce6a2e6cf084e2832f2a3af3b00cf6510a253c7d06f8c1ab984b821070b869`。完整137来源、正式五角色与writer、真实nested子闭包及整波验收未覆盖。
