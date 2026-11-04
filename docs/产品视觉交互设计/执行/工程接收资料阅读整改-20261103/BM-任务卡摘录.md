## BM-WH01：同单采购资料与到货准备呈现（2026-11-04）
来源：仓储作业《任务结构与页面族》首个收货任务/WHW-PF01/02/15、五轴双轴三基准第1/5节，采购PF10；完整PurchaseArrivalPreparation、ReceivingWorkspace采购段及InspectionRoot/采购回读守卫已读。BL三源哈希当前一致；镜像两路径为已授权12a1f61c差异，近10轮文件计数不代实际入口验收。
入口与消费者：App warehouse路由直接挂ReceivingWorkspace；其唯一挂PurchaseArrivalPreparation。receiving.purchase-arrival-preparation.v1由该子组件保原fingerprint/draft/saved/result，PurchaseOrderWorkspace与InspectionRoot只读；核完整purchase.id/version/supplier/lines/snapshot与准确order/line唯一匹配。receiving.session.v1为下方独立收货案例，不接用本单固定结果。本批不改任何键/判据/办理函数。
原结果：原IAB11活核DEMO-PO-026/版本1、完整草稿v3两行100kg/20kg，供方版3；沿原入口到warehouse，非从JSON恢复。实际保存本单L01到货准备35.000001kg、交接2026-10-30T09:20、批次BM-SYN-LOT-01、库位合成隔离区A-01、送货SYN-DEL-026-01、合成凭据文本，尚未称重并留原因。当前输入36.000001尚未保存，原saved仍35.000001且模拟按钮disabled，尚无本单模拟暂收结果。
后岗：保存准备不登记收货/库存；仅验证既有LOCAL模拟按钮的保存→保留本次原结果→质量资料只读路径。原BL下一步只读计划延伸为现有合成能力验证，不增加收货功能、不操作真实暂收/库存/服务。数量确认、质量放行、计价与应付/付款继续各自有据；独立采样案例不代本批检验。
权限：same/usable的供方、原行/单位与唯一性守卫，complete/dirty/ack/已有result的按钮条件全部保持；文字输入与勾选不冒真实原件、批准和权限。输入日期时间回读后再保存，不以工具返回成功代字段生效。
异常：签发数量不代实际到货、不据本行签发量推未交；未测不是0；保存记录只读work.saved，未保存编辑不覆盖；已有模拟结果仍读原preparation，不随当前draft变化或再产生一次。本单与下方独立收货作者及历史原质量现场严格分别保留，原质量28未知不恢复。
写界：ReceivingWorkspace.jsx采购资料由table改可读行卡，原匹配/身份缺件原句保留；PurchaseArrivalPreparation.jsx仅表单分组/所选采购参考/保存记录逐项显示，原simulate/result分支保持。新增独占purchaseArrivalPresentation.css，不改模型、helper、hooks、回调或业务能力。父7增3减WIP、子未跟踪，不整体暂存，归档自身精确patch，新CSS可提交。已读receiving.css的purchase表520px最小宽、原form/row/context和arrival作用域；改卡片避免全局tr固定高，仍实核长内容。
验收：原11同单/行/单位及35.000001保存与36.000001输入分开；还原原35.000001后沿既有LOCAL模拟并保结果，未保存新值不覆盖，质量只读同批资料后返回；不办理正式确认/检验/财务。普通1280/390核实际字段/卡片，原4/9/12保留。费用未知，全目标active。
首红：datetime-local fill后回读为空，保存仍disabled；本批脚本虽打印canSave=false仍尝试点击被拒，尚未保存。用同原输入的ArrowUp/ArrowDown/Tab触发原生输入，交接2026-10-30T09:20在其它字段重渲染后保持，再明确核canSave才保存。没有改onChange/onInput、重建owner或重复保存。以后先用运行时断言阻止无效点击，保本次自动化错误。
BM-WH01前置段结束

BM收束：2026-11-04 BM：同单仓储采购资料改行卡，到货准备按来源、交接、称重分组；已保存记录逐项读原saved，未保存36.000001kg不覆盖35.000001kg。原11沿既有LOCAL模拟暂收一次，质量只读同批35.000001后返回，原结果保留且不重复办理。38+13回调、原函数/hook与5模型/消费者不改，1280宽屏实景及一次标准构建退出0；窄屏未验。尺寸工具曾影响用户页7，立即reset恢复582×655，后续不再试探。父子混合WIP不整体采用，仅精确patch与独占CSS；全目标active无预算，费用未知。
实景：保存35.000001后编辑36.000001，恢复35.000001并按既有LOCAL勾选/模拟一次，再编辑36.000001；质量页只读原35.000001与同批号后返回，原暂收结果文本相同。未创建本批检验任务或质量放行，未形成真实库存/应付/付款。窄屏验收计划未达成，不以CSS或宽度推算冒验过。
三批回顾（BK/BL/BM）：三批均推进了主产品呈现：采购编制入口、采购单保存/完整签发、仓储已保存准备与后岗读取。日期控件读回和尺寸目标误判仍复发，不能靠记录消除；接下来先断言受控值、停用无法定向的尺寸工具，保留原结果，继续实际仓储任务，不新增隔离候选凑进展。BL既有FIELD(error)反馈缺口仍未修；模型逻辑不动。
下一：保留11同单原准备/模拟结果及4/9/12；继续仓储实际收货任务视觉核对，先区分本单只读资料与下方独立收货案例，不新增办理逻辑；BM窄屏待可定向且不影响用户页时核。
