## BQ-WH03：盘点原范围、观察与整批差额呈现（2026-11-04）
来源：仓储任务结构WHW-PF11—14、五轴双轴三基准第4/5节及count441六阶段指针；完整StocktakeWorkspace/stocktakeModel/stocktake.css已读。BP两次精确补丁末稿/收据一致，未以路径免审；目标Stocktake父HEAD干净。
入口与消费者：App stocktake路由直挂StocktakeWorkspace；stocktake.session.v1仅此组件读写，原model/所有相邻仓储事实不共用此状态。本11原库存/仓库库位结果保持，盘点是独立原6kg/基线8kg案例，不据库存70kg反填。
原结果：原IAB11经实际入口保存DEMO-COUNT-DRAFT/v1，计划2026-10-26T09:00、A位/snapshot、原因BQ合成盘点：A位快照范围，保实际测量与原移动证据。当前勾选A+B尚未保存，原v1A不变，尚未开盘/观察/调整。datetime初始受控值与A/snapshot已读回，不重放旧结果。
后岗：真实实盘与不可变复盘、独立review和当前整批post分开；C0=Cm−M0m、D=C0−B0、after=current+D，预约不是移动。数量调整不代质量/估值。
权限：normal/posted/ack、原validate及完整scope/previous/唯一观察/发现待证/review集合/hold守卫完全不改；未知沿原key，不重造cutoff。空白不等0，0是实测，unresolved可留观察但不批准过账；发现不盘盈。
写界：仅StocktakeWorkspace.jsx与独占stocktakePresentation.css：案例与范围移DesignTool、任务副标题/等宽、本域Tip pointerThrough、保存范围与原采用观察卡；提取原结果JSX为只读CountResultFields复用历史，原循环字段/结果均不改；历史显示每版范围计划时间与原原因、每次观察员工/时点/前序/证据、每次办理原结果。已posted只读原因按当前动作最后原history.reason显示，当前编辑f.reason不写回。无新业务状态/模型/函数/keys/hooks/办理回调，新增函数仅原显示循环提取。
异常：输入、保存原值、选定原观察、批准/过账原结果和返回旧动作同屏核；不拿当前输入冒旧测量，原观察卡明确编号。初盘0及低于hold拒post；复盘改集合后旧review不能套；独立未决/发现及零差原结果分别核，不为凑完成删发现或恢复旧源。
验收：原A范围与未保存B分开，未保存/不完整范围拒开；完整v2A→开盘→初盘0→原review/hold拒差额→追加有据复盘5→重新独立批准→原6实际5；原0及两次review保历史。独立未决/发现阻后续、独立零差no_change无分录与unknown原键；实际宽屏，窄屏未验不动用户尺寸。全目标active，五旧模块暂停，费用未知。
BQ-WH03前置段结束

BQ收束：2026-11-04 BQ：盘点案例/范围工具移出画布，任务卡业务副标题等宽、原保存范围/采用观察及原结果分读；历史补各版计划/范围/原因、测量员工/时点/前序/证据和逐次完整结果。原11 A范围v1/未保存B拒开→v2A开盘→0kg初盘/旧review/hold拒post→追加5kg复盘/清旧review→新review7→盘差-1实际6至5；0/5两观察与8办理历史保留。独立16零差6至6无库存分录；17未决/空白/待证发现及防重阻断、unknown原键/缺源核过，各原现场保留。31回调与核心函数/hooks、原结果循环提取/6基线不改，已过账返回旧动作读其原原因；宽屏1280与一次构建退出0，窄屏未验。仅LOCAL视觉/既有合成动作验证，全目标active，五旧模块暂停，费用未知。
实景反例：未保存/无B基线、空白、hold、复盘后无review、unresolved、待证发现/重复稳定键分别沿原规则拒绝；未删观察或换key。已posted返回approve/post原原因准确；17保五条历史无review/post，16保no_change原结果，不因ID模板相同拼同单。
下一：接续发货通知与实际出库产品面，先核通知/批准/实际分批出库和原预约/质量职责；保原11盘点6至5、16零差、17待证发现及库存/定义/BM/BN不同案例，不拼同单、不重放；不改业务模型，窄屏仍待可定向验证。
本批为BN/BO/BP回顾后的第1批；沿前次纠偏用结构限定控件与受控值读回，未再发生exact标签失败/尺寸试探；完整Goal未完。
