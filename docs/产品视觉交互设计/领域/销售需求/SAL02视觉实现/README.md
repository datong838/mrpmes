# SAL-02 报价编制与审价 · 有限交互稿

默认无props `QuotationWorkspace.jsx`，局部quotationModel/CSS，quote-前缀；Provider/calendarTime沿公共冻结模块。仅独占新目录，无网络、真实审批/客户消息/订单/金融/数据库操作。未改公共/旧包/原Schema/记忆/Git。

## 准确身份与现行合同

据记忆10明确516/当前源516/产品读取517，page.actualActions精确10身份/9字段：quote.createDraft、reviseDraft、publish、recordAcceptance、repriceBatch、retire、supersede、reverseAcceptance、syncProcessSalesPrices九个interactive_main；processPrice.publishTerms一个interactive_subtask。准确Unit/AV/B/R/来源/SHA见映射，不从名称加“审价批准”API。

报价九项当前logical.business沿chain436纯业务原完整字段；processPrice当前logical内封闭business。旧native489证明/批准与纯业务不可混；可信source/guard/当前批准不让岗位填写passed。原作者actualAuthorEmployeeId与quotedAt独立于当前操作者，真实任职原件按原时刻核。当前logical未声明具体终端，不授任意移动/触摸/设备写权。

## 19个独立具名任务

- 编制与修订两类价格：型材fixed_unit/per_piece/bounded100支，单位价32.12345678；独立检测manual_total/fixed_total/service，无量总额1000。known与pending用互斥字段，pending不补0/NULL价，固定总额不除件数。条件specified/any/not_applicable/pending保原含义，单位重量pending不补0。任意保存稿无独立批准，不能自动发布。
- 发布：独立既有完整R7/原报告/依赖/孟远独立审价批准，林岚办理。完整两行返回stable/quoteLine/capacity映射和scope；新容量实际已用0，原R8对R7批准拒绝；不向客户发送、不默认接受。发布后原草稿不普通修改。
- 接受：真实订单按20支/固定terms；服务只接受同business_partner客户、法人和币的amount_only既有债务200元，不造第二笔债务；员工工资/报销目标拒绝。原报价源剩80支与目标真实terms净剩50支独立核，服务源900元与目标500元独立核。接受时刻须在原有效半开窗。
- 零承诺：独立真实0价服务原件，接受0后按原状态fully_reversed闭合；不换key重复0接受/0撤销，非零原接受不能登记0撤销。量仍NULL，无假1件。
- 反向：原订单40支、服务400元各有独立原快照；原净/税/毛、原单位/税/币保留。部分按原分量，最后一笔吸收原快照剩余尾差；R.restoredQuoteBasisAmount在unit订单分支NULL，在manual_total服务为实际原basis恢复金额。实际下游处置回执缺失/UNKNOWN阻断；反向不付款退款，不复活retired/superseded scope。
- 调价：MY/HZ两个真实报价组，unit_delta（increase）与market_refresh代表。每支价差不能直接加到HZ每kg，per_quote保一generated一rejected，atomic整组拒绝。MY精确32.12345678＋1.00000001＝33.12345679。市场刷新具名2026-10-25原观察，演示注册程序DEMO-POLICY-MARKET-PLUS-PRESS-R2采用20.99999999＋组件12.12345678＝33.12345677；这是案例受准程序，不是所有企业统一公式。market_refresh每selection有marketInputs，非市场法不带。结果是新草稿/行映射，原报价/接受/订单条款不变。
- 生命周期：retire停止未来采用，supersede仅真实已发布相容R6；保既有20支接受和原snapshot，恢复容量也不自动开放原scope。
- 同步：准确quote.syncProcessSalesPrices的atomicity只能atomic，R所有items与顶层同completed或同rejected，目标冲突整组拒绝，绝不发明部分成功。只到销售工艺价，不改工资价/订单价。
- 工艺条款：独立customer-sales/manual/unit/bounded100支、原target/previousTerms、真实批准；基价12.12345678与件附加费0.5/add各自保存，返回独立pieceSurchargeId，不把它并入基价。
- 缺源、旧批准、不同客户/员工目标、原发布UNKNOWN都有独立任务。UNKNOWN保DEMO-QUOTE-PUBLISH-UNKNOWN-01及原完整2行输入，只查询，当前容量/生效未知不冒0或“未发布”。

## 任务交互与会话

办理前五阶段全路线；窄栏任务、具体表单、价格口径表、独立源/目标容量、原接受与净分量、分组草稿差异、原结果及后继责任。父节点hover/focus通俗提示，Portal避免队列裁切，Esc先撤提示再关详情，内容切换焦点重置，关闭返回仍存在触发点。显式字号>=12px，长表局部滚动、窄屏重排。

Provider保合成原事实/草稿/结果/原unknown；mount/换角色/内容变化清本轮查阅与确认，旧勾选不持续授动作。只读角色表单禁编，服务实际ACL/独立批准另核；销售组件不是底价成本，masked不得0/NULL。演示未实现生产ACL。

## 有限核查与诚实剩余

有限模型覆盖10动作代表、8位价/4位额、pending互斥、原作者、独立发布、两目标量纲与源/目标上限、真实0闭合、原价税尾差、分组原子性/市场缺源、生命周期不复活、atomic同步、独立件附加费、UNKNOWN及重挂。内存bundle/Provider SSR/CSS/字号核查，不代浏览器或产品验收。

未覆盖：10协议全部深层分支/真实批准/并发锁/原件ACL/六端；任意市场公式/全部价格条件/多币与复杂换算；factor/total_replacement及全部组组合；全部manual_total bounded订单分配、真实结算绑定释放与大额最后尾差；processPrice的supplier-purchase/quote_component/fixed_total/service/unbounded全分支。未实现新草稿生成真实报告/批准，不通过前端自造；正常发布用独立已完成原件，不拿缺源替代正常路径。所有UUID/摘要为具名合成投影标签，不可直接当canonical请求。原Schema未改，静态发现不确定之处交协调者。

## 根审后返修：反向分量须先可见

根浏览器已完成同任务订单接受20，发现接受任务也可反向，但默认10未在办理前显示。本次仅局部确认层修正：`ReversalPreparation`先列原acceptance身份/价格快照/当前版本、原净未撤分量及order量/service_debt金额量纲，提供本次可编辑量或金额；明确展示“本次将撤多少”，无原接受则不展示可办分量。修改沿原edit清read/confirmation，先前勾选不能沿新数量继续办。代表当前明确操作本任务第一笔原接受，不宣称任意多原接受选择器已实现。

已回读准确reverse B的两互斥量纲和原R，未改合同/模型业务语义。有限模型验证同任务接受20→撤10→再撤10：净原接受20→10→0，报价源余量80→60→70→80，目标余量50→30→40→50；原8位价格及原净税毛总分量守恒。新增对修改反向量清查阅/确认的断言。

内存bundle及Provider SSR通过；直接渲染实际确认内容的有限SSR核了订单接受20时原ID/20支/可编辑value10，撤后10支、再撤后0支；服务接受200时原ID/200 CNY/可编辑value50，且没有数量输入。主页SSR仍7755字符，CSS/最小12px通过。没有浏览器复测；根须继续当前确认层键盘/办理验收，不能将静态SSR当浏览器通过。
