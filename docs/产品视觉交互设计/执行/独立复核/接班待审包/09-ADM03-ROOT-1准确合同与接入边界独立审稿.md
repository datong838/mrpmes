# ADM03-ROOT-1 准确合同与接入边界独立审稿

2026-10-27，独立 A；只读实际当前合同和包，新增本 09 组文档/测试/JSON。旧 05 红、08 修复及其它原证据均不改；不改源码/公共/记忆/导航/Git，不开浏览器。准确指纹、33 个实际内层 business/result/data 文件与嵌入节点一致性、required 摘录和本次命令输出见 `09-ADM03-ROOT-1独立证据.json`。

## 实际问题：原 request 缺失先使预检抛错（P2）

`交互原型/src/domains/correctionRecovery/recoveryModel.js:8` 的 inputErrors 在 prior 存在时先取 `prior.request.business`，hold 则直接解构 `prior.request`。实际原结果的 request 缺失时，两者抛 TypeError。`CorrectionRecoveryWorkspace.jsx:18` 在组件渲染中无条件调用 inputErrors，因此不会先进入 packet 的安全完整性拒绝。这与合同要求原链残缺只读对账/完整性拒绝不符；没有第二次业务效力，但恢复页面会中断。

独立 `09-ADM03原请求缺失守卫.test.mjs` 先正常应用再仅删该原结果 request：packet 两支都安全给 `denied` / `hold_integrity`、newEffect=false；随后 inputErrors 两项均抛错，预期安全测试 0/2。准确异常和源 SHA 已保 JSON。这是本轮新增范围；不覆写此前 D01/D02/D03 修复通过截点。

最小修复：inputErrors 的 prior 分支先安全核必要原请求结构，缺失返回明确完整性错误、保原计数与事实，不将空对象当新输入，不补做 native/CAS；同时避免页面其它直接读取残缺原链字段抛错。复核应覆盖更正与两个 hold 入口的缺 request/必要子结构，模型拒绝和注入状态 SSR 均应安全。

## 准确来源与 B/R 核对

外层入口仍是 `UNIT515-daf10adcb59e27e53380d376 / AV458-c5dfa2adb8381257445e`。实际 integration465/contracts/correction459.business/logicalRequest/response/result/execution/apply/reconcile 对应本包 main[0]。外层 B 需要业务日、原因与 payload；payload 绑定计划版本、精确命令、有限 targetSubjects、typedPayloadRevision/digest、依赖摘要、命令/请求/响应/领域修订及显式 delegation。subject 版和真实 domain CAS 分开。R 分成功 applied/already_applied 与 not_applied；成功必须非空 scope 应用和两层原件引用，拒绝无已提交 native receipt/scope 应用，不能只凭 completed 写成功。

下表各行实际 business/result/data 三文件全部读取并逐节点比较一致，不因 commandCode 相同合并精确 AV；完整路径、unit 身份和各层 required 在 JSON 中逐行保存。

| AV458 后缀 | 本包代表和真实阶段 | R/B 接入必须保留 |
| --- | --- | --- |
| 8586d9b193d6bb0768cb | 独立补劳动30 | 原报告/control7→8，劳动追加；原产出/材料不动 |
| 4880551a17c57f6e3e22 | 独立60改45 | 原劳动终结与替代分开，不换报告 |
| 9643de71e897f9286b84 | 撤独立30 | 本报告另有20支撑recorded |
| 59d693c70f338d301218 | 补共享30 | actual60保留、allocated20→50 |
| 45446c4f79813ce40a7c | 共享40改30 | allocated60→50、另一报告20保留 |
| 50fc86312dcbfc4c2259 | 撤共享40 | allocated60→20、本报告独立20保留 |
| d55196efb3c6c773f5f0 | 工程A/E有限切换 | task8→9/4→5，实际appliedTaskIds；两scope一次native |
| a8d465d002a7d7c24b2b | 盘点当前90→85 | 原截点100/实盘95/后移动−10；capture、水位、比较审计与committedObjects不能删 |
| 428b6b1170d98dba2de6 | 核销反向20 | payment/allocation原技术版不推进；document12→13、可核销50→70；不退款 |
| 8a30e27e82f8a5511525 | 申诉依据+100草稿 | B额外appealContext；草稿4→5、责任6与原已付3000保，不发布工资 |
| b2326519258b440dfa29 | 普通−30草稿 | 不删历史/扣已付；与申诉AV分开；待独立发布 |

六报工的 pure B 仍含 full_reversal_and_replace/scoped_adjustment/labor_only 三模式，本包代表只做 labor_only；不是 AV 限制成劳动专用。各内层 `native.result` 还要求 nativeData 外的 recipientOutcome、appealContextUsed/appealMutated、current147SourceUsed、physicalModelSha256、效力阶段、独立工资发布/银行退款/secondDomainEffect 等完整包装；本包只构造有限 nativeData 与 partialNativeTypedContent 原件，没有完成整个 result/response。

hold 准确身份 `UNIT515-10b6919f9004bc27e0337ecf / AV460-60a929d25b12b9cc3087`。实际 native489/contracts/future139.entry.bundle.schema.json 的 `/$defs/a3db4c789392bde52055ec21` 是 B、`/$defs/618917d191f83791b84f9e64` 是 R。B 含 schemaVersion/key/reason/approval/payload；R 含 receipt/hold/previousRegistryVersion/outcome/sourceUsed 与两个 false 域事实/重发标记。506 第5节要求独立会话结束和原命令 completed/rejected 两终态、当前 subject guard/政策/必要批准、精确 holdId+观察版 CAS。expire/not_found/restart 均不证明 released。actual released、独立原件 already_released、CAS 后 unknown 不能合并。

## root 接入必须保留

1. default 无 props 与 `adm03-correction-recovery-v1` 应用寿命内状态；只清 transient，不因切页/重挂重置结果、原键和 unknown。不要将此原件包改成接收任意外来 plan/target/JSON 的共享执行器。
2. 固定具名批准只能读取，SELECT/prepare/确认不生成批准；改变任一实际载荷/范围/日期/原因/金额/分钟/来源后不复用原批准。固定 actor 与独立审核者分开。原已应用读解只核今天读权限和原链，不强求历史写权/批准/来源今天仍有效；新输入不借旧链通过。
3. 两不同receipt、原applicationOuterReceiptId/稳定内层key、真实scope/binding关系保留；新只读外层审计不重挂旧binding。一个目标全部scope一次调用，不能两层回执当两次库存/工资/资金效力。
4. unknown 冻结原 command/target/key/operation/input/packet；not_found保未知；只按原包查询receive，不补执行。域读、任务读、audit用途分开，结果页与全部原件出口保用途白名单。管理员页可见不授工资/银行正文读取权。
5. field shape 通过不等完整 wire/current161 兼容：147/139 typed源到161、outer logical465与receipt459字面量仍未闭。不可替换原SHA/UUID冒当前兼容；本包声明应继续可见。工资发布、银行退款、成本归属/质量解除均是独立后继。

## 本截点验证与准确限制

原独立14本次14/14仍过；作者完整性387本次独立运行退出0；verify-source本次70形状/18867访问/94pins/16引用退出0。94 pins逐文件SHA实际无漂移。memory10已更新，但它不是旧94pins直接expected中的一项；当前脚本按它读取现行模型/516/517并核其各自实际SHA，本次未失败。没有改expected，也没有因父通知推断全源失效。

新增缺request两项红是明确未闭问题；作者绿数不能覆盖它。原始合同458第2/3/5/7及459第1—6与同波自审、506第5已实际重读。未重新穷尽各内层所有私有typed证明/所有分支/真实并发。没有浏览器、真实IAM/服务/数据库或六端验收结论；root 页面接入及浏览器仍由 root 完成。
