# P15.02既有实现独立差距审阅

结论：现toolingCustody是明确标识的五任务/六动作合成视觉reducer，不是完整typed六命令运行包。它已把筹备/取消与两条实物腿、保管与技术资格/占用/寿命/财务分开，也保缺control不补版、原UNKNOWN不再签收的有界行为。但不能据此称完整B/R、五角色/source/current/独立批准、原回执与六端岗位已经交付。

只在本审阅目录写证。没有调用initialCustodyState/custodyReducer初始化或推进任务，没有创建实际业务owner、操作tab/服务、改live/shared/源Schema。局部实验只调用已封源码快照的纯issue/reviewToken，输入是手写DEMO DTO，不冒真实原件或writer。

## 取点与真实修复漂移

首轮完整读model为原d41f24b7d3a1135c56a40651654c609112737988edc84300f214a30c5453ba88；主线审中修严格日历到cb5e1fce49bec80afbb6ca1e568c1be724a346dfd7f4df86c8cef48489af8988。已从主线只读旧备份及当时live分别保存两份原字节；pure-issue-counterexamples-01只执行这两快照，不会偷跑后来变更的live。source-pins-first-snapshot明确是日历修后实取点，不回填作审查开始。旧非法日期红在cb5已拒，本文不把它贴为现源码未修。

shared-calendar-pin给实际依赖绝对路径/SHA。首次harness将路径多向上一层，MODULE_NOT_FOUND、尚未调用issue，保first-harness-path-error与原脚本；修的是测试URL，不是产品。一次Python节点提取编码失败不产生业务结果，随后只读提取成功；不算业务红。

## 五个cb5语义反例（不是正式服务越权）

完整手写输入、confirmation token与实际issue结果在pure-issue-counterexamples-01.json，代码证据按快照行而非漂移live行。

|反例|准确义务|cb5实际结果与最小修复|
|---|---|---|
|internal_move目标=原“模具库 A-01”|395§2第30行两个不同地点；161 /tables/703方向CHECK明确from<>to|prepare issue空串放行；按真实location ID比较并拒同地，保原位置与head，不生成无意义运输|
|loan_return控制位置在外伙伴08，输入伙伴99|395§2第30行归还需当前holder为原对方|prepare只核at_external，不核原holder；必须同实际原外部伙伴/原链，不能通过表单改伙伴冒原归还|
|prepared.sourceHead=A，当前control.head=B/v8，重新确认dispatch|395§2第28行原准备头变化即STALE_PLAN，须取消原prepared重建/批准|reviewToken确实绑定“现在”的control，但没核旧计划sourceHead；fresh ack后仍放行。旧确认直接变v99已能拒，不能拿那条作者测试当原计划父链已齐|
|原dispatch .000002，receive .000001|395§4第44行实际接收不得早于原发出，固定UTC6原精度|两个合法时刻Date.parse同毫秒，receive issue放行；使用准确整数时点比较，不以毫秒静默降精度|
|原control事件 .000002，新dispatch .000001|395真实头/时序以及现代码自己的“发出不早于原位置事件”约束|同样毫秒丢精度，dispatch放行；同一精确比较函数覆盖两个边界|

前两条与时间字段可由现有演示表单输入触发；STALE_PLAN为受控当前head变更DTO边界（现UI没有真正并发服务观察入口），不冒浏览器真实并发已重现。以上都是本地模拟语义缺陷，不声称已经写了真实DB或搬运。主线已接收并准备另版修；后续源码的修后结论须另取点，本文首红不覆盖。

## 准确合同与已做/缺口

已实际读manifest30个selection/detail/B/R/logical原节点，另读六身份各完整五角色，原SHA/pointer/完整节点见exact-six-identity-nodes.json；161保管三表/全部列FK/CHECK见model161-custody-table-nodes.json。395仅为历史设计解释，当前准确B/R叶为489，五角色为493new（不混历史mold493）。

六身份固定：prepare AV2383fd…、dispatch AV891b8e…、receive AVe96ca5…、cancelPrepared AVf40b64…、correct AV818885…、reconcile AV8e7a38…；unit/AV/code逐项原值在提取文件。receive的493 logical.originContext.submissionChannel和execution.trustedEntryChannel均仅interactive_desktop，其余五项另含authorized_assistant但不授任意AI/账号代办。现role selector无真实channel/IAM结构，README已经声明本页浏览器展示不等获准渠道，因此这属于实现缺口，不能假称现在移动端发生真实receive。

- **B/R与五角色**：现事件仅command/transfer/eventId/eventKind等DEMO摘要，无准确businessDate/reason/payload完整B，没有493 logical/authorizationSelection/dependencySelection、真实outerIntent draft/revision/T与approval/dependency父链、transport.intentRef、private readyFrame/source/plan/final、canonical response/receipt/snapshot/used/event。六个R要求moldId/subjectId/完整control/完整transfer或NULL/真实event/financialEffect=false/technicalEligibilityEffect=unchanged。现state/history不是这些R，也没有实际原Schema读证明。来源清单覆盖“已读准确节点”不等运行生成通过。
- **control/head/两腿**：prepare/cancel保持原control/head不动、event=NULL；dispatch/receive有独立event和transfer版本，归还有新transfer/两腿且保旧表，符合代表语义。缺真实mold/subject/control/transfer不同ID授权及当前CAS，未形成161实际完整行/FK/原source head/current head与相位同父证明。现只在transfers数组替换当前任务，history不可变领域原件/回执仓尚无。STATE_PLAN红说明token不能代根源约束。
- **自然人/批准**：赵/王名字、role/selfProof勾选和DEMO证据只代表预置视觉材料；没有账号→员工→稳定自然人、外部person原件、职责scope/时窗、当次command/draft/report/dependency/binding、独立批准/合法同人例外。395§4及493§1/2要求逐动作真实批准，不能把prepare创建批准借给dispatch/receive/correct。文档已明确模拟不授真实认证，列缺口不捏造权限事故。
- **unknown**：固定DEMO-RECEIVE-UNKNOWN-503及原transfer/dispatch/input保住；所有编辑/再次receive/prepare均拒，query只改queried/提示，始终unknown。没有真实byKey命令修订/tenant/current-purpose/schema/snapshot/原R、processing/not_found/拒绝/成功分支，不能宣称原键闭环或读取实际旧Schema。unknown“响应未明”与物理位置unknown要分责。
- **纠正/核对**：existing演示追加corrected/reconciled而不运输、不初始化control，且不绕未决transfer。完整typed correctedPosition/observedPosition、originalEvent与current previous head两条不同关联、原错误/影响全集/本次独立批准/现场确认仍未建；unknown原key/未决transfer的实际关联也未接。absence场景正确拒bootstrap，不得为了补齐流程填control/version0/1或把列表缺页/无权读当真零。
- **端岗**：现仅同一网页工作区、role与表单，没有扫码source、移动草稿接力/原intent版本/本人认证、触摸定位/离线队列/原key读取，也无端内当前用途reader。P15要求同步承接现场/移动，不能拖到总收敛再说；但准确receive仍须desktop办理。移动/触摸可先做原来源观察、草稿/材料接力、回desktop同原意图核验，不能别名为interactive_desktop或开放receive签认。

## 证据工具与21场景不能当完成数

有限业务核查脚本确有五任务、六动作主代表路径、取消不抹发出、仅角色不能受领、unknown不复写、absence不补control、existing纠正核对、旧token版本与重挂清旗标。但它调用本地DEMO reducer，未生成Schema有效UUID/完整原包/真实权限或服务。README协调者集成浏览器说明有限移库主线/跨路由，且明说非六端/全异常。本轮未重跑作者脚本或浏览器，不把旧SSR/build/CSS解析升级为运行通过。6准确身份来源与覆盖.json里的visualArtifactFingerprints是当时点，主线已经改model，不能据旧SHA宣称今天三文件同点。

scene21-coverage-review逐21原ID保处置建议：prepared/in_transit/received/cancelled/unknown在本包有局部代表；custody_unknown/source_changed只部分；partial全集证明缺。重量未知、次数、迟到计量、估算修订主要P15.03；维修失败/不完整/外部开工/复验/恢复/停止/再评估主要P15.04；expense主要P15.05，retired残余保管跨P15.01/04。这些不能机械算本P15.02全部未实现红，也不能从五任务推出21/21完成。原CSV的“尚未设计/待处置”未改，本审阅映射不是正式验收销项。

## 最小有界增量建议

先修以上五个既有模拟守卫并另版复核，继续保合成标识；这一步不授实际运行资格。接着建议首个真正原包包只做 **既有合法native_control的一次internal_move prepare→dispatch→desktop receive**，不同时扩维修/外部person/bootstrap/纠正/unknown终局/全部21。

其供料至少：具名真实本地合成既有mold/subject/control/原event/两库位/同tenant scope、原holder/无未决完整集、账号员工自然人/责任政策/当前读写字段与时窗；完整body/bytes/Schema/来源受理receipt/当前reader，明确LOCAL非正式全局issuer。每个动作分别产真实外层冻结意图、dependency/report/独立批准/command binding及准确五角色，不能只放UUID/passed或未来domainID。typed B/R保false/NULL/UTC6及原head/版本，首次领域ID只由实际writer成功准备分配；prepare/cancel无custody event、dispatch不补receive、receive必须原dispatch和本人/独立确认。

使用同private root/world、当前原头、真实CAS、两腿source/current指针、原key幂等与after-await/final fence，receipt/outbox/批准消费/领域行同一暂存next后原子安装；避免历史读门借current消费head导致递归/unknown不能查询。新原回执reader先当前用途/字段权，再读原Schema/原bytes，unknown只原key不重发。移动/触摸先提供明确只读/材料接力或缺源，不伪desktop签收；未能供上述源时保持分支incomplete，不堵所有其它只读任务也不补假0/NULL/批准。

首包完成后再单独扩loan/loan_return原holder链与unknown真实原键、existing纠正/核对完整独立批准，最后才讨论有真absence的bootstrap及维修联合门。所有增量都要跟准确6身份逐条登记能力边界，不把一个prepare或三步主线冒整个P15.02/21场景关闭。
