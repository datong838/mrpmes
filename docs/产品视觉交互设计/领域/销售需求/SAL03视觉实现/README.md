# SAL-03 订单与批次交付 · 有限交互稿

默认无props `SalesOrdersWorkspace.jsx`，独占orderModel/orderApprovals/CSS；sorder-前缀，公共Provider/calendarTime只读。准确5身份、16当前字段、13独立具名任务；不依其它会话，不网络/真实审批/订单/履约/数据库操作。公共App、其它包、原Schema/模型、记忆/费用/nav/Git未改。

## 准确范围与来源

按记忆10明确516/源516/产品517，page.actualActions为order.createDraft/reviseDraft/materializeDraft/confirm/publishCommercialTerms，均interactive_main，516entries14—18。当前pure B沿chain436，与旧native请求分责：confirm的engineeringApprovalRef/creditApprovalRef/capacityCommitmentRef/sourceContext交可信当前准备，不让岗位手填，不删工程/信用/能力/客户用途责任。业务保真实order/line/CAS与固定commercialTermsRevisionId、各commitmentBatch、policy原件/effectiveAt。准确Unit/AV/源指针/SHA及有限覆盖见映射。

## 完整任务与分层

办理前五步：完整订单内容→独立物化批准→真实订单/全部行/条款映射→逐批商业承诺→真实履约及受控后继。

- 两行新稿：型材100支，8位单位价32.12345678/piece；支架50支固定总额1500，规格未提供但原item不要求规格。客户/法人/厂区、PO-R3、日期、原币与真实政策完整。可保存和完整修订，不能用新稿直接形成订单。
- 原R7物化：独立已存在的完整正文/T/实际SHA、报告/依赖与孟远独立批准，准确materialize命令。返回真实order、两lineMappings及两commercialTermsMappings，hasMore=false。state=draft，不冒confirmed；没有这个新对象的确认批准，不自动调用confirm。
- 批次确认：独立真实ORDER-MY-030 v12、line v5、固定termsR4、原100支量及客户/工程/信用/能力原件。两个正常任务分别有已批40＋60的不同交期与同交期方案；同日两个clientBatchKey仍分别产生series/commitment，不合并身份。新承诺F/C真实0，不冒已履约。
- 商业条款：单位价33.12345678/piece与固定总额3000两独立已批任务，实际scope100支、previousTermsR4和lineCAS固定。单位模式只priceUom/unitPrice/pricePolicy，固定总额只total/amountPolicy。R只返回terms版/号和line新版本，原承诺/接受/历史条款不回写，不确认订单。
- 真实履约：独立历史active Q100，发货60−错误反向10−实际获准return_reopen5＝F45，关闭20−恢复5＝C15，R40。普通实际退回8单独保留，不再自动减F。retired历史Q30仍可读但不计当前可执行。R不是库存/质量/发货许可。
- 异常：新R8与R7批准不符、头变13、批准撤销、客户用途hold、来源缺页、原确认UNKNOWN分别有独立任务，不以无服务只做缺源。缺源/UNKNOWN当前余量未知，保原对象/输入/key，只查询。

## 批准必须准确绑定

orderApprovals.js只有五份深冻结、具名、独立已完成合成原件：materializeR7、confirmTwoDates、confirmSameDate、unitTerms、fixedTerms。各自保准确command/business、frozenIntentDigest真实SHA、原报告、依赖ID/摘要和独立审核人；物化还保sourceT及sourceDraftBody真实SHA。没有表单authority开关，也没有新稿批准生产者。

bindingIssue逐项核准确命令、完整业务、原draft/T/摘要、报告/依赖和当前撤销/对象头；改任何获准量配比、交期、生效时刻、原因、价/税/模式/范围或目标版本后，保存和重新查阅不恢复旧批准。新create/revise的原文归档SHA只证明内容，不是批准。原件是本地合成fixture，不冒真实签发服务或canonical凭据。

未知原key固定DEMO-ORDER-CONFIRM-UNKNOWN-01和原40＋60、两个batch、原terms及effectiveAt；原件相符也不授重发。Provider保原事实/草稿/结果/unknown，重挂、换演示责任或输入改变清本轮read/confirmation。只读角色禁编，演示角色不是真实IAM授权。

## 显示与有限核查

窄栏任务＋两行订单/两批次编辑表＋原terms/原QFCR/实际映射结果。父节点hover/focus提示、全路线/前提/后继、原批准范围对照；Portal避免滚动裁切，详情Esc和焦点回归，显式>=12px、表格局部滚动/窄屏重排。浏览器由根核查。

有限模型通过5动作、5原批准SHA/冻结性，任意新稿与已保存改稿均不能物化；100=40+60及同日两series；改41/59仍等100也因批准不符拒绝，日期/effectiveAt/原因与原头/撤权/客户hold另拒；完整两条款映射、unit/fixed_total互斥、QFCR/普通退回/retired、原key及重挂。内存bundle/Provider SSR/CSS/字号通过，不代全部协议或产品验收。

## 诚实未覆盖

5协议全部typed分支/真实原件ACL/并发claim/全局锁和六端；任意多行/多单位/复杂计价量和重量换算；大映射游标/大量series；客户资格所有条件和客户工程应用细节；全部商业条款未来范围/结算追溯；实际发货/关闭/重开/变更不在本页5身份中，未新增按钮。本代表固定支单位精度0，数字保持6位数量/8位价/4位额与BIGINT字符串，不把实例政策写成平台通则。

UUID/DocRef等字段为DEMO投影标签（部分摘要为占位引用）；仅冻结业务/草稿真实SHA已计算，不可把这些标签直接提交真实契约。当前准确B/R和本地投影分别保留，未修改Schema或模型。没有浏览器、公共build或Git操作。

## 中文呈现与窄屏返修（2026-10-26）

依据《中文与易懂办事界面规范》及根实际浏览器反馈，仅修呈现，不改业务模型、批准原件、权限和契约。主页面、步骤、阻断与结果用中文业务说明，保持专业表达；技术编号、原字段及完整返回收进“查看原始记录与字段说明”。确认结果显示订单版本、两批数量和交期，其他动作分别说明结果与后继责任。

orderModel.js与orderApprovals.js的SHA和初交一致。有限业务脚本通过；Provider SSR 7917字符，六种结果摘要SSR通过（新草稿、修订、形成正式订单、两批确认、单位价条款、固定总额条款）。主摘要无原技术字段，详情保留完整原记录。CSS解析通过，显式最小字号12px。原记录summary纳入详情焦点圈并加焦点轮廓。

根测530px视口结果受540px表格最小内容宽撑开；本轮main→editor→history→result收缩链加min-width:0，history改minmax(0,1fr)，只让本地表格横向滚动，无整页隐藏裁切。几何仍待根浏览器复验；本子agent未开浏览器，未扩大五身份/十三任务有限范围。
