# MES机制当前状态

仅辅助合成LOCAL演示稿。用户未再次明确批准前，产品改动暂停。

| 机制 | 可运行部分 | 尚未证明的部分 |
|---|---|---|
| Anchor Injection | `anti_rework.py` 会话锚点，含完整范围摘要及暂停边界 | 当前聊天真实回调 |
| Demo-First Gate | `delivery_gate.py` 拒绝缺失/过期证据或丢失现场的声明；带协议标记的无效收据已由当前会话Stop真实拦截 | 实际演示与视觉正确性、无标记声明的自动识别 |
| Project Guard | 明确路径检查、暂停目录补丁拒绝（含已取得绝对cwd时的相对路径）；少数可明确解析的直接Bash写命令在目标为原型绝对路径时拒绝；`run_check.py`启动前检查及退出码保留 | 缺少cwd的相对路径、复杂shell、脚本内部及其他写入覆盖 |
| Anti-Isolation Gate | 收据要求主App路由、非纯designChecks源码及观察证据 | 真正挂载和完整跨岗验收，不能靠URL或哈希推断 |
| 现场保全 | 收据明确原现场句柄、观察状态及只可另建独立新案例的重建政策；`scene_monitor.py` 为当前受保护标签提供事件驱动的清单/接口状态元数据与接续摘要 | 新PostToolUse真实回调、当前实时存活及原owner恢复；脚本不执行重建 |
| 十轮镜像 | `progress_mirror.py` 指纹、去重、会话锁、十轮消息及后续一次投递；当前会话Stop记录实际增长 | 真实第十次报告及注入；文件变化不是业务进展 |

`impact_scan.py --source <src下相对路径> [--key <共享键片段>]` 只读列出直接静态导入语句及同一键字面量候选；目标不存在时明确报未检查。当前会话的产品补丁仍处暂停拒绝，拒绝前扫描所有可识别产品源码路径，并从补丁和现有目标源码中识别 `useWorkspaceState`、`useWorkspaceSnapshot`、`useWorkspaceReducer` 的字面键及简单本地变量赋值；真实探针已在未改键名的补丁中从 `caseKey` 识别结果键，找到采样、质量处置等候选。最多扫描16个识别出的键并标明未扫描数；单项候选超过4条、文件或键超过8项标出省略数，非src原型目标及不存在文件明确未检查。别名、变量遮蔽、跨文件变量、动态拼接、未识别键、权限、业务原结果及实际挂载可能漏检或误报，候选不代表验收。

扫描列出从目标文件反向到 `App.jsx` 的至多三条可识别源码引用链及每级具体导入语句；先展示可找到的App静态导入，再展示动态导入。最多探索2000个节点、收集32条候选，达到上限或还有候选未展示时标明截断；无链显示未知而非未挂载。真实 `TaskJourney` 探针同时列出了App直引 `TaskUnavailable` 和经 `TaskJourneyView` 的另一条路径。排序不代表路由优先级，链中的条件、实际页面、完整符号使用和业务是否成立仍须人工实核；未列出其他路径不等于不存在。

目标源码或补丁出现 `producerKey`、`samplingKey`、`preparationKey` 交接字段时，也搜索通过同名字段调用 `useWorkspaceSnapshot` 的候选；真实结果页探针找到了质量处置接收页。同名字段不证明同一交接对象，必须核作者、键和权限；其他字段、计算属性、跨行或其他读取方式可能遗漏。相同文件与行去重，避免重复提示。

当中间入口同时满足“按字面键读取到简单变量、默认导入消费者、以同名属性把该变量传给消费者”，额外列出交接桥候选；真实样本可从结果交接键定位到 `QualityEntry` 再到质量处置接收。只依据静态语句，不证明运行时条件、同单身份或权限；解构、别名、间接传参等可漏报。普通同字段候选仍单独保留，避免未识别桥被误当不存在。

`check` 的隔离测试包含假设解除暂停分支：输出前置候选，扫描自身抛异常时拒绝。用户当前尚未授权，正式桥接始终调用默认暂停分支；假设分支只经内存测试、并未对真实产品补丁放行。以后若用户明确批准，须按当时范围单独接通并实测，不能把假设测试当成已授权或生产就绪。

`session_bridge.py`仅处理当前聊天ID；唯一自动配置入口是 `/Users/ddt/.codex/hooks.json`，已删除本轮创建的重复项目层hooks.json。新对话不会自动继承此ID授权范围，须明确配置和审核。用户完成设置后，本会话已真实观察到PreToolUse拦截与放行、Stop无效收据拦截及Stop镜像记录；这不能证明全工具覆盖或全程自动防护。

自测：

```
/usr/bin/python3 .codex/hooks/run_check.py --cwd /Users/ddt/work/projects/aiagent/mrpmes -- /usr/bin/python3 -m unittest discover -s .codex/hooks -p 'test_*.py' -v
```

`delivery_gate.py`接受JSON对象字段：`scope=local_demo_increment`；`task_record={path,anchor}`；`entry_url`；`source_sha256`与`evidence_sha256`路径到SHA256的映射；`entry_observation_evidence`为证据映射中的路径；`action`、`observed_result`、`unverified`、`next_action`；`scene={state:observed_live,handle,rebuild_policy:isolated_new_case_only}`。

`completion_gate.py`已接当前用户层桥接的Stop：仅检查独立一行 `MES-DEMO-RECEIPT: <无空格绝对路径>` 的明确声明；缺失或无效时最多请求纠正一次，`stop_hook_active`时只报告，其他讨论和Interrupt不续跑。不带标记的自然语言声明不能自动识别。当前聊天的无效收据受控探针已真实触发纠正；真实有效业务收据尚未验证。

拒绝决定直接返回，统计镜像故障不能覆盖该决定；二十九组测试通过。当前版本已在本会话部分真实触发，六项尚未整体完成。

现场观察器仅在本会话对受保护tab28执行约定的 `getState`/`getTab` 后，记录标签号、provider句柄、清单/接口状态及UTC观察时间到 `.git/codex-antirework/protected-scene-28.json`；不保存页面正文、标题或截图，不自动轮询/刷新/恢复。用户审核新PostToolUse后，真实 `getState` 已自动记录本次 `not_listed`；相同清单再次读取只更新时间、不重复提醒。状态变化时提示核原句柄而不判丢失；未列出内置浏览器与未列出标签分开。清单未列出不等于丢失；标签号可读也不能证明provider或原业务记录。SessionStart只引用上次状态和时间，不称当前实时。该功能目前仅认固定的本会话、tab28和两种明确代码形式，不是全浏览器自动保全，也不会恢复原owner。

真实对照中成功的 `getState` 触发PostToolUse，而原tab句柄未找到的失败 `getTab` 未观察到该回调。现在对约定形式的原句柄查询，PreToolUse先记录 `result_not_reported`；只有收到可识别后置结果才变为 `result_observed`，接续摘要同时保留旧观察与最后查询状态，避免旧可读状态冒当前结果。真实失败探针已留下 `result_not_reported`，它表示机制没有收到结果，不单独判定丢失、运行中或恢复成功。

当前会话浏览器工具执行前，若代码的独立一行含可识别的 close/reload/goto/navigate/goBack/goForward 调用，会注入非阻断的原现场保护提示。真实受控探针将该调用放在 `if(false)` 中，实际触发提示但没有执行页面操作；普通字符串探针未提示。它无法识别全部语法、隐含导航、页面崩溃或外部关闭，可能提示未执行的死代码；未提示不代表安全，也不替代用户明确指令。

产品暂停期间，Bash守门仅识别不含换行、管道、重定向、命令替换等复杂语法的直接 `rm`、无选项 `touch`/`mkdir`/`rmdir`、无选项 `cp`/`mv`，且只检查原型目录绝对路径；cp读出源文件不拦，mv的源和目的都检查。真实不存在路径的 `rm -f` 探针被拦，原型只读计数放行；28组测试通过。命令串联、相对路径、脚本语言、更多命令及其他工具未覆盖；无拦截不是授权，也不表示安全。

路径相对项目根；收据由实际观察者据实提供。脚本不会自行浏览页面，也不会判定观察陈述真实。退出0只表示证据结构和指纹一致，1表示拒绝该声明，2表示未检查；没有通过不能报成通过。当前没有真实产品收据，测试数据只在临时目录，不可用于客户演示验收。
