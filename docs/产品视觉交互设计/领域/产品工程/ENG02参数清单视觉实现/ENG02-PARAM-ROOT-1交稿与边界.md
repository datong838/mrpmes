# ENG02-PARAM-ROOT-1 接入修复交稿

本波只改参数清单域及本领域交稿目录。三项准确Unit/AV、native B/R、四字段logical、发布result16字段与`receipt.resultKind=suite_published`保持；不新增外部业务命令、审批入口或第57工作区。默认组件仍为无参`ParameterProfilesWorkspace.jsx`，沿原Provider；App子路由`#engineering-parameters`及工程导航由根接入。

A30最终独立74/74已交（原71与同案例连续包3），原红/原expected/旧源码截点保持；结论为执行/独立复核/接班待审包/30-ENG02参数作者修后独立复核结论.md。作者60项当前核查、24项重入核查另列，不代独立验收。根已实办原21任务、同创建续修订/新稿发布拒及三动作合法unknown，客户端StrictMode与最终接入结论由根记录；P1替P2属于受控元数据反例，不能称其已由普通浏览器流程直接覆盖。

## 原能力与实际缺口修复

原21任务仍为8可有限办理、13明确阻断。五种草稿保存（含false/待改降低原值/结构空稿）与三种发布正控保留。旧`unknown`任务没有实际可信原包，仍只能保原定位待核，不能改成假成功。

- 当前工序/定义/政策等来源锚到独立固定原件，不用同时改sources和form自证另一原来源。新稿仍只保存，不生成本稿审核或批准。
- 独立`currentDraftHeads`保存本case当前头；初始或历史曾可信不等今天当前CAS。保存新修订后不能回退初始/历史head再以旧expectedVersion保存，旧修订及源行不清。
- 发布核实际draft.body摘要、完整原源行，实际report的草稿/修订/摘要/plan/guards与固定归档，以及实际dependency.comparison及摘要/原父链，不只核各ID与摘要标签。
- frame绑定完整实际native/logical请求、由history派生的本次原键、case身份、角色与当前权限、业务头及真实时点；确认后实际键或保护事实变化即失效。
- 日期窗按实际时区瞬间比较，`Z`与`+08:00`同瞬间等价；不按字符串先后错误拒绝合法窗口。
- 清单码64、稳定键128、原因2000按原B的Unicode码点计数。UI的UTF16 maxlength仅作宽松输入预算（相应两倍），最终仍按原上限核；未把原B合法emoji裁半，也不扩业务限额。
- `reader=false`时整个本任务业务面、source、原批准、未知定位、历史和结果均隐藏；模型source/history/read/query也核当前读取。没有清除历史。读权与写权分别判断，失写但有读权仍可读原结果。

## 合法提交未知与独立原包

在任一合法可办任务按原流程查阅、打开确认并勾核对后，确认框可选“办理一次，演示原结果未知”。其内部action是`submitUnknown`，也支持`submit {unknown:true}`；它们不是新增业务命令，原三B/R和实际key不变。

同一个有限处理器只办理一次，原请求、准确Unit/AV/command、原键、原actor、完整R/回执、正式内容/成员映射及前后业务头独立封存在模块私有Map。public `c.unknown`只保存原定位/输入及opaque token/digest，不包含未读取的R。完整结果不能由public hash重签；修改原key/identity/actor/input/token或跨包不能查到完成。

“读取这次冻结原结果”调用原`queryOriginal`，只读私有原包，不重新validate/save/publish、不按今天form/actor/历史长度重算原key，也不生成新的UUID/序号/效力。今天失写、换成受权查询岗位或原窗口过期不抹掉历史已完成结果；今天没有读取许可仍保未知。原请求中actor始终为原办理者，不换成今天读取者。

原业务头仍一致时还原原after一次。今天头/正文/来源/依赖等已真实变化，只登记原history，保今天头，不把旧after覆盖新指针；没有可信新当前头时只读待原来源，不从可变current补造权源。原创建/发布消费事实另有私有记录，清public history不能令同原稿再生。

旧静态unknown没有上述原包，“保留原未知定位（无原包）”仍不假查到，期间普通form/member/阶段修改锁定。新旧unknown都不因切换任务或mount清掉未决。

模块寿命/重载是明确边界：私有scope、current头和原包不落本地持久化。旧Provider数据保留，但没有本轮私有原锚时只读并明确待原来源，不能用当前可变状态初始化可信锚；旧unknown封套丢失后保未知。根已另开新页签办理，不将旧状态迁成新事实。

## StrictMode及连续原包

保留React.StrictMode。submit/submitUnknown仅在**同一before对象、同一action对象且两者完整摘要未变**时复用第一次已核计算结果。缓存私有克隆，调用者改state/action不沿旧授权；另一次同形动作或克隆before不视作同一次求值，不重办已推进头。

query保留原包和已读标记，可用新的`{type:'queryOriginal'}`按同原pending/key只读重放，不能因第一次清临时pending令第二次回到无可恢复UI。已存在后来当前头时，旧查询不推进旧head。

作者后续还保留了同case连续包首红：P1已读，P2未决，若整体把public unknown替成旧P1，旧判断可能清P2标记。末修仅两处：有active pending时token必须精确等本次；删除也只删等本token的标记。无active才允许resolved旧包重放。P1不能解锁P2，恢复真正P2仍能读其R；旧P1历史可有权查看，且不回退新头。原首红、末修前模型字节、A30新三项原证据分开保留。

## UI与准确API

默认`ParameterProfilesWorkspace`、展示`ParameterProfilesView`、`ProfileSources`、`ProfileResult`均保留。核心API为`initialProfileState/current/validate/request/frame/profileReducer`。

- 确认后原正常`submit`保持。
- `submitUnknown`或`submit {unknown:true}`：同一原请求一次处理，投递未知。
- `queryOriginal`：当前读许可下读取精确原封套。
- `observeWrite {value:false}`：“演示本次写职责撤回（保读取）”。
- `observeRead {value:false}`：“演示当前读取许可撤回”。

两个观察动作仅模拟可信上下文已撤回，不从界面恢复或新增授权。身份下拉仍是既存岗位预览，不是真实IAM服务。sourceRead与ack只是本轮查阅/核对，不是审批或业务承责命令。

## 当前可复跑入口

在仓库根运行Node；本机runtime路径为`/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`。

```sh
node docs/产品视觉交互设计/领域/产品工程/ENG02参数清单视觉实现/ENG02-PARAM-ROOT-1当前有限核查.mjs
node docs/产品视觉交互设计/领域/产品工程/ENG02参数清单视觉实现/ENG02-PARAM-ROOT-1重入有限核查.mjs
node docs/产品视觉交互设计/领域/产品工程/ENG02参数清单视觉实现/ENG02-PARAM-ROOT-1当前结构与来源核查.mjs
node docs/产品视觉交互设计/领域/产品工程/ENG02参数清单视觉实现/ENG02-PARAM-ROOT-1连续包替换作者首红.mjs
```

前两入口为作者60/24；第三保原21视图/8R、精确SQL line、三formal content及来源结构核查。记忆10的日常接入状态会变化，因此当前入口核其真实161/516/517选择路径与SHA，其他冻结来源仍保原SHA；没有直接换SHA宣称来源闭合。原`有限模型核查.mjs`与`原结构与呈现核查.mjs`及原首跑输出保留，后者是原全记忆SHA截点核查，公共记忆变化后应使用当前入口并说明差异。

原源码四文件、Strict修前模型、连续包修前模型和作者首红均已独立归档。当前末修指纹为`ENG02-PARAM-ROOT-1连续包修后源码指纹.json`。原三身份来源定位脚本及原输出最后由根执行/同步，作者未并发写它们。

## 未覆盖与下一责任

真实SQL隔离/序号并发、完整41表947列可信采集与38比较、实际IAM/当前字段purpose、正式共用审批服务、跨模块对象接合、后端持久原结果/网络重试和六端仍未验收。新增模块私有封存不等生产原回执服务；原包与当前头相同/变化分别处理是本包有限可复核行为。

A30独立结果与根浏览器/源主审分开。根负责公共记忆、来源定位最终输出、导航和Git；作者源码保持只读，不提交或推送、不写公共模块。
