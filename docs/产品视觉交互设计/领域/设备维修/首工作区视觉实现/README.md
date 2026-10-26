# EQ-01 设备能力与预防维护：首工作区有限交互稿

本包是正式产品视觉交互设计中的一个设备工作区，沿协调者选定的视觉家族实现。默认导出 `EquipmentCareWorkspace.jsx`，无 props；须位于公共 `WorkspaceSessionProvider` 内。全部资料、人员、标识和结果均为本地合成演示，不请求真实接口，不控制机器，不签发业务批准。尚未由本子任务执行浏览器验收。

## 准确范围与业务结构

依据记忆10明确采用516、当前产品目录 EQ-01 的 page.actualActions 交集，准确9身份。逐项 Unit/AV、caller、渠道、原B/R与logical路径、指针和SHA，以及有限覆盖和未覆盖见《9准确身份来源与覆盖.json》。实际阅读含设备13总体与岗位正文、equipment484关键正文、设备准备包及51个准确来源节点；索引/哈希只作定位证据，不表示全部设备域已读透或验收。

九动作分别办理：设备草稿登记、草稿修订、正式定义发布、生产资源登记、独立容量池登记、有限窗容量发布、工作日历发布、实际投用事实、Scope资格限制。页面的六个具体任务覆盖新设备、既有共享能力、资格限制、缺源、版本变化、原日历未知。任务队列按实际合成结果派生状态，不沿初始标签冒待办。

办理前路线将核身份、草稿/正式版、资源/容量/日历、投用/限制、后继验收逐步展开。父级节点和动作均有概要提示，详情有返回与键盘焦点处理。定义、资源、容量、日历、技术事实、历史分成实际表单与独立结果，避免一个“通过”按钮承包全部责任。

## 必须保留的分轴

- 设备定义ID与production_resource ID不同。publishedRevisionId等真实sourceDraftRevisionId（冻结domain_draft_revision T），不另造equipment_revision。NULL参数与真实0/单位配对分别保留。
- 生产资源新登记actualState仍unknown，不自动资源可用、idle、容量或日历；容量池只登记池，不自动登记成员。
- 设备每小时产能不同于共享同时容量。容量/日历有明确父版、单位、时区、有限窗和原班次来源；发表计划能力不清现实hold、现实占用或派工许可。
- 实际投用采用独立冻结投用输入，非默认复用设备定义草稿；本例new_install记录为commissioning_recorded_pending_qualification，资格unknown。它不完成双类验收，不发机器指令、不二次领料。
- 限制保明确Scope与原安全观察。未初始化与current资格选择分别说明，未初始化不补假control/version；真实服务需锁父对象核absence。本例结果restricted，不擦投用历史。
- EQ02真实维修作业、EQ03验收/有限恢复、能源和费用保后继责任。本页名称含“预防维护”，不表示日历维护段已实际维修，更不添加同名泛API。

## 暂存确认与渠道

公共会话保存合成事实、输入草稿和unknown原key；每次工作区重挂清本轮sourceRead及动作confirmation。切角色/编辑输入使旧动作确认失效；同版输入摘要核过才展示独立执行。演示责任视图不授运行权限。原logical声明interactive_desktop/authorized_assistant须按逐项证据解释，不能借此推出Web/触摸/移动均许可，authorized_assistant亦不代替本人或物理行为。

## 重要未覆盖与待裁定

《原契约分支待核.json》保留原B路径、准确required/not原节点和三项分支问题：独占容量、独占日历、共享非工作/不允许hold分支。未改原Schema。界面保留exclusive/非working输入与阻断理由；仅实现可表达的shared_quantity、working、holdAllowed=true、班次来源单段代表。有限代表不表示删除其它能力或已解决冲突，由协调者回读裁定。

完整区间集合、manual来源、维修来源日历、容量变更全部实际影响、完整Schema校验、真实并发锁、权限/代理授权、设备控制和真实接口均未实现。缺源/变化分支保原事实并阻断正式动作；UNKNOWN只查原日历回执，不新增key或再次发布。

## 验证与交接

《有限业务核查.mjs》检查九动作分层与关键负例；另外执行JSX/JS内存打包、Provider内SSR与CSS解析，结果和代码指纹写入来源映射。此为有限模型/静态检查，不代浏览器、六端验收或产品运行验收。协调者按《操作脚本与待验收.md》集成后检查实际键盘、提示、焦点、窄屏与状态保留。


## 2026-10-26 EQ01设备定义资源投用主线集成

接入#equipment与设备资源主导航，现23个工作区的部分代表场景，非23完整工作区/六端。根回读模型/操作脚本及484 recordCommissioning B/R、483定义publish B/R、484 productionResource.register B/R，容量/日历两payload及正文§7已在前轮核差异；没有声称九身份全深层source/writer读透。

浏览器：新设备参数空白草稿v1，产能改真实0修订v2；正式发布publishedRevisionId/sourceDraftRevisionId同R2，无生产资源/资格。独立登记resource且身份不同，actualState仍unknown；共享有限窗容量6，再同父容量工作日历work6/hold2；技术岗独立投用后commissioning_recorded_pending_qualification/qualification unknown，现实占用未知及原hold保留，无开停机指令/再次领料。截图equipment-commissioned-awaits-qualification.jpg。未走池登记/Scope限制/全部缺源未知或窄屏键盘浏览器，不能按有限模型代全部原型验收。

修正日期parser：带时区且真实日历合法，拒2027-02-30/无时区，接受2028闰日；有限脚本已加入并通过，公共build exit0。最小9/10/11号升12，投用效力用通俗中文而非直接堆协议字段。独占及非工作日历分支仍保能力与已确认局部差异提案，提示改为“冲突已单列、尚未采用修订”，未改原Schema/161。

下一审EQ02实际维修、EQ03复验有限恢复与HR01；SHOP02正式转换/更正、SHOP03、销售工程/平台运营/统一上下文/全六端及已有工作区剩余分支继续。goal active，本地波次提交不暂停。
