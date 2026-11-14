# 完整需求草稿新UI独立首审

模型首55及两个补例全部通过后，本轮另审新UI；不将UI红混作模型55首红，不重跑55。实际离线SSR正常输入1通过、两个畸形可选引用输入均真实抛错，首源码、合法API设置的原bodyText、模型saveIssue、React错误及完整脚本保同名JSON。未操作浏览器或改产品。

受审UI `DemandDraftWorkspace.jsx` SHA256 `5d769015b51554b9b841ae9fee2aef02c72bc3f3dfc9de994e99f55d1009f19f`；实际外部私有模型仍`4a331379...12071b5`。harness内存编译实际JSX并导出原DemandDraftCase、用实际WorkspaceSessionProvider；模型external引用同一实际模块WeakMap，非假的模拟owner。正常输入能完整SSR渲染。测试准备首次data URL无法解析外部绝对文件路径，未进入业务渲染；该harness原脚本/错误单独保《完整需求草稿UI测试准备首错.json》，改file URL后才形成这次真实首输出。

## 两项真实错误输入红

合法initial context/session后，以真实updateDemandDraftInput仅更新bodyText：

- 保原完整quantity/source/item/policy，增加`partner={id:本源客户ID,expectedVersion:{bad:true}}`。
- 保原完整quantity/source/item/policy，增加`specRevision={id:本源规格ID,expectedVersion:{bad:true}}`。

模型正确给出引用不符saveIssue且无保存。UI的renderable只确认顶层非数组object、quantity/source存在且typeof object；不能阻止上述引用对象进入结构化片区。两个版本摘要直接插入`body.partner?.expectedVersion||'未核'`与`body.specRevision?.expectedVersion||'未核'`，实际将对象作React child，SSR报`Objects are not valid as a React child (found: object with keys {bad})`。用户通过“完整需求内容JSON”可输入这种合法JSON，模型保留原输入本来正确，但页面崩溃使修复入口不可用。

最小建议为完整结构可呈现判型，畸形整片保原JSON与修复提示；避免静默过滤字段、将非法值改空/0或重建作者。具体格式/引用合法性仍交模型saveIssue，UI只保证不会将任意对象当文字/控件值渲染。原红不覆盖，修后另截点验证两个原反例、其他非结构JSON与正常/未知原键。

## 旧入口保全与静态正向边界

另存《完整需求草稿入口保全静态旁证.json》。当前CustomerDemandWorkspace只有四处合法挂载差异：新组件import、fullOpen hook、条件返回/回原页、入口卡片；机械删除这四处后逐字等《旧需求工作区原字节.json》原UI。旧demandModel.js/customerDemand.css仍逐SHA同原档。不能把读源catalog早先旧UI保护pin套当前挂载叫合同漂移；17准确原源不变。

静态新UI将实际source context/原public state引用存独立workspace键，未自行clone后传业务mutation。输入走私有update，读取/确认在setter外调用模型，unknown用实际view.pending传原键读，固定历史只存key后逐render用当前ACL读。reuse原R由当前sourceReuse提供，不缓存旧raw绕撤权；原owner结束给显式新来源组入口，不从归档bootstrap。组/事项选择与busy阻换组，源/权限变化交模型epoch守卫。以上是源码旁证，不代表真实浏览器流程验收。

本包仍是本地完整草稿。没有真实上传、source passed、企业批准、授权需求余额或订单写入，旧11与P07.01报价/订单等38身份原范围不缩。
