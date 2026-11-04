## BR-WH04：通知草稿、实际发运与关闭承接原记录呈现（2026-11-04）
来源：物流交付LOG-PF01—05/15、字段分量状态与交接第1/2/6/7节、首工作区逐身份有限覆盖；原ShippingWorkspace/shippingModel/shipping.css及sourceNoticeVersions段已读。BQ父与CSS符合精确补丁/收据，非未知新写入；本Shipping父HEAD干净。
入口与消费者：App shipping路由直挂ShippingWorkspace，shipping.session.v1仅此组件读写；原仓储/盘点/采购等不同合成数据不接入它。通知、实发、关闭、承接、运输和商业后继分责，不拼同单。实际读完原helpers/validate/reducer/handleShippedAt及Value递归，状态/长版/六位十进制保持。
原结果：原IAB11经发货入口新保存DEMO-NOTICE-DRAFT-1/v1、T-1-v1、100kg/交期2026-10-30/地址DEMO-DEST-v1，原因BR合成发货通知v1：100kg、原厂门地址版本。当前地址v2未保存；没有批准/通知/出库。原BQ盘点post等仍保留，不从JSON复建。
后岗：通知批准是许可，按稳定发运事件每次实物/原预约只扣一次；关闭只减旧许可，manual关闭尚余可承接、replacement精确覆盖到新T；新通知不回开旧行；客户签收/费用/结算回款另据。真实customerEligibilityArchive完整原档未实现的既有告知保留，不造SHA或扩大功能。
权限：normal/ack/draftDirty/原validate，合同/通知/实物/预约共同预算、原发生防重、同量新目标、源/目标两批准的合成守卫完全不改。unknown/missing既有恢复界面不露正常数量，原键只查，计件/原量缺源不伪成功。
写界：仅ShippingWorkspace.jsx及独占shippingPresentation.css；案例/范围工具移既有DesignTool、本域Tip pointerThrough；原保存草稿卡读draft.body/reason，选定原通知卡仅ship/close/change读实际n，历史原草稿/发运字段分组和每次h.result递归Value展开。无新状态/模型/函数/keys/hooks/回调/能力；Value、所有函数和处理条件不改。
异常：当前编辑、保存原值、转正式通知、实发原时间/凭据和原提交版本分别核；历史sourceNoticeVersions读h.result，不能用今日通知头版回填原close/reopen/change。关闭all_remaining不显示当前f.closeQuantity冒实际关闭量；空/未读取后继不补0。
验收：v1原门/未保存新门拒批→完整v2/100kg批准→实发60→关40→新T20承接→独立原事件实发20→余20另新通知承接→同量新T20替代未发新通知；原合同实发80、库存/原预约20，旧通知与原closure/carryover各版保历史。高风险超量/重复原发生/缺源计件与原量、unknown原键核；宽屏，窄屏未验不改用户尺寸。全目标active，五旧模块暂停，费用未知。
BR-WH04前置段结束

BR收束：2026-11-04 BR：发货案例/范围工具移出画布，原保存草稿、选定通知量和逐次原发运/办理记录分读。原11通知v1原门→未保存新门拒批→完整v2批准100kg→实发60→手动关40→新T承接20/独立实发20→余20另新通知承接→同量新T替代未发20；实际合计80、库存/原预约各20。五份草稿快照、两次实发和12次办理保留，原关闭提交版3与当前通知1头版5分开；编辑21不覆盖原20结果。超量/重复发运拒绝；独立18缺源/unknown原键及计件/原量阻断，无新记录后关闭。43回调、核心函数/hooks/Value/Sheet与6基线不改；1280实景和一次构建退出0，窄屏未验。仅LOCAL呈现及既有合成动作验证，全目标active、五旧模块暂停、费用未知。
联动核查：跨区返回BQ原调整前6/后5与BP已发布warehouse-T2/原保存原因准确，库存A40/B10/QA10/员工B10、净预约10各自保留；返回发货仍12条历史及当前未办21/事件02/14:00。它们是不同案例，不拼账。
首错与有限观察：前续关闭结果工具输出截断，续接沿原11读出已存在的scope_closed/提交版3，未重放关闭。第一次重复事件输出未保存可读，后于通知2有20kg剩余时实读原事件01拒绝，再用预定独立事件02/14:00执行第二次发运；非换key重发同一事件。返回后input[type=text]属性查询为空，实际input省略type，改按DOM属性读回21，不判断输入丢失；body Control+Home操作超时无业务变化，改点击已观察标题回顶，无反复尺寸试探。
未验：窄屏、完整计件/原量/多行群组/custody、真实客户资格原档/资格权限/并发撤读与运输商业后继，不冒WH04全验；现有customerEligibilityArchive缺口告知保留。
下一：接续运输、签收、退回与费用的实际产品面；先核真实delivery来源与独立合成案例边界、签收分量/退回/费用原记录，不把WH04独立ID拼成同单。不改模型或办理逻辑，保11原十二次发货与BQ/BP/库存/BM/BN原结果及16/17；窄屏仍待可定向核查。下批做BQ/BR/BS三批效果回顾。
本批是BN/BO/BP回顾后的第2批；原共享状态不改，产品原记录可读性直接推进，完整Goal未完。
