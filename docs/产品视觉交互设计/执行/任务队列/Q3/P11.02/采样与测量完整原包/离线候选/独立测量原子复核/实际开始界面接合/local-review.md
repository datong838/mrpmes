# actual-start live 界面接合有限独审

只读 PhysicalStartJourney.jsx / PhysicalMeasurementWorkspace.jsx / measurement-start-browser.bundle.mjs，以及主模块既有浏览器资料。只写本目录，未操作qtab、未改live/bundle/core/原件或原浏览器证据，没有新开agent。受控实例是独立Node实际Root3，不是浏览器6798b312 owner的恢复或替换。未重跑旧startExecution作者有限41；这些有限UI路径不累加为总41验收。

## 首实红与修后

`handler-history-01.json` 与 `history-first-input-01.json` 保独立首红：真正出生后打开历史，原packet有完整E而没有event，组件只取record.packet.event，导致“原领域事件与事务证据”显示事务而丢出生事件。完整实际B/R/E及当时displayed对象均保。

主模块仅UI补 `record.packet.event||record.packet.E`，不改原packet。修后02真实出生原件的E已能映射。最终新button版04在同一实际born→reserve→start根上逐个选三原包：record、reserve、start各自session.selected等实际key，B.idempotencyKey和R.receipt.idempotencyKey均等该key，三个事件均非空（包括birth E），当前attempt仍同id started/CAS2。recent按钮返回最新start原key，commands仍3。原E遗漏在新版已修，没有新增实质UI红。

## restore/query修后与正常路径

`handler-normal-01.json` 真正从组件事件完成采样、来源登记/准备、人工派工登记、独立开始观察登记、来源读取/确认和actual start；world3/history3/commands3，同一attempt control2、五piece control3、完成次数0。

`handler-lost-01.json` 使用同一实例真正完成reserved prefix和双原件，再lost提交actual start。公开仍为旧reserved attempt/control1/history2，历史读到reserve B/R，start待核key直接reader为unknown；notfound和offline均保key，不重发。

先UI全局撤读→恢复：完整R/来源不渲染；恢复结束时检查持久的session.state.pending已是完整kind=start描述符，不只是key，且尚未自动确认future head。再直接撤O3 source read（全局仍可读）→新渲染同样遮全部原包/人工派工原事实；UI restore之后，root事件先U.view取得真完整当前描述符，第一次query就确认同一原key/history3。没有旧descriptor拒绝、另key或第二次actual start。

这直接验证主模块此前browser首restore-query红的修法：root(event)先U.view，restore先恢复各source再最终U.view重新投影。原browser首红与修前JSX由主模块保在浏览器实操/实际开始完整任务，本目录不覆盖、不把修后冒原来就通过。

## 只读、历史与字段边界

normal/lost及新button04路径都切了web/touch/mobile/management/deviceSync/desktop。有权前三端可读完整历史但canAct按desktop限制；管理/设备摘要没有R、完整来源或人工派工原事实Json，回桌面回到同一私仓。noWrite仍可读已确认原R，动作/端切换不产生另一start，commands保持3。

组件外层在!readable/currentReadable=false时只保提示/原key/恢复按钮，session里原frame/manual/happened不会被这一分支渲染。冻结来源有明确历史说明，不冒当前可消费。真实人取新issuer政策grantee.employeeId；manual/started显式记录该LOCAL已知员工，命令actor和原实际员工分开，不用账号冒员工；整组同时开始在文字与來源中均明确为本LOCAL范围，不冒partial完整实现。

五角色显示props读真实packet.B/R/transport/privateExecution；领域事件/事务证据分别映射，不以T代transport。历史按钮仅commit selected，不改state/private root，不把历史B/R当当前头。PhysicalMeasurementWorkspace的actualStart分支lazy连接新组件，其他typed/old独立case仍分开命名。

摘要独立来源撤读的进一步字段用途并未被本次扩展成新的权限设计；没有修改被冻结core gate。当前结果只证明受控界面有权完整视图/摘要分支和撤读遮蔽，不冒所有角色/权限组合。

## 旧select现象与harness首误差

主模块实际browser旧select不能retain的证据保留，不以Node断言把它消掉。旧版受控onChange `handler-historySelect-02.json` 对真实key能写session.selected并重渲染，这是handler/状态路径事实，不能据此断言browser工具bug或真实DOM已好。

当前UI已换三history按钮+recent，最终结论用 `handler-buttons-04.json` 的新onClick闭包事件，不拿旧select结果冒当前UI。03首次新button测试失败是mock文本提取丢数字子节点{i+1}，所以找不到“1 · 实样登记”；真实button和handler均存在。保handler-buttons-03.json和check-start-ui-before-number-text.mjs；只改本目录str(number)后另04，未覆首、未改产品。04逐按钮所读B/R/E/current head均通过。

## 方法与精确版本

mockReact/mocked useWorkspaceState用于受控JSX handler实值树，esbuild只换hooks/session imports，领域调用封存actual bundle；不伪造owner/frame/after，不导入归档R。测试Json组件的value props及父级分支，不冒真实React scheduler/Provider生命周期/浏览器展开可见截图。

原95dec6200f346a681dbee5d095372034c14675c3f6f62396c8d527c57acc2f99组件（含query修复、缺E fallback、旧select）保PhysicalStartJourney.jsx；E修后select版另保PhysicalStartJourney-recheck02.jsx；最终button/E版保PhysicalStartJourney-recheck03.jsx，SHA d62230fd111cdf9ca6c97a2c300c365a837f6e8f92f36791e36a3dc2b4d58d14。未把这几版混报同SHA。

不可变bundle SHA725124329aaefa0fc17507d1315df2cafb5ade5af3ca61b14cfeaa06e0bf3981；Root3 e90e9e153643490e846adf336bf7d164e7f7dfcb50f0cfcd0147b70770002431；O3实际SHA53bdb500da17fb85327d66ced61e97dde8fe2e8e2d241de2de5719a29e2dabc7；startAction da38eb236c1be03e7560e8321e8cbcd48448e618de4a9941060bd75853a338d0；storage805affdce391a0ba5aeeab7d8e8eff07fc095dfec9ce0da8820289deeaeb8ad4；exec f2cb853bbb539f1e0f1eceb9cd112a553ee31847577815b7b341bc4e59fbc70c。Workspace635e3858795a751eb0993cc260dfd5b48257f5e8e4bbe5a0e41a2935185468f0。除主模块明确修改的live Journey，起止全同，见source-start/source-end/final-results。
