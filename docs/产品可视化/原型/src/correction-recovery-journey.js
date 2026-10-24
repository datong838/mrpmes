import pins from './correction-recovery-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export function correctionRecoveryMatches(product){return stable(product?.model)===stable(pins.model)&&stable(product?.source)===stable(pins.productSource)&&pins.bindings.every(b=>{const a=product.actions.find(a=>a.unit===b.unit),p=product.pages.find(p=>p.pageId===b.page);return a?.av===b.av&&a?.code===b.code&&a?.caller===b.caller&&stable(a.source)===stable(b.source)&&stable(a.detail)===stable(b.detail)&&stable(p?.actualActions.find(x=>x.unit===b.unit))===stable(b.pageAction)});}
const node=(id,title,text,flow)=>({id,title,text,flow});
export const correctionRecoveryGraphs=[
 {id:'controlled',title:'受准纠正：有限范围，一次领域效力',intro:'已有影响计划、固定正文与独立批准，不表示现在一定可执行。只有原白名单的准确目标才能进入受准编排。',prose:2,
 tracks:[{title:'首次实际应用',nodes:[node('plan','固定原事实与影响','明确原对象、有限分量、下游闭包及已冻结正文；不是任意编辑库存或金额。'),node('approval','独立批准具体计划','批准真实载荷、依赖和范围，编制者不能代独立批准。'),node('current','最终重核当前条件','重核当前权源、期间、依赖和真实余额；预览不锁余额，旧批准不适用新正文。'),node('apply','只调用一次领域内核','计划、领域事实、应用链、回执和通知引用同事务处理；多个范围不逐个重调接口。')],labels:['固定影响与纯业务正文','批准同一份内容与范围','实际条件齐备才可应用']},
 {title:'来源变化或条件不足',origin:'从当前重核分支，回到影响准备；不是成功路径的下一步',nodes:[node('reprepare','保输入，重新准备','当前依赖或范围已变则阻断受影响动作，重新评估与批准；不静默套旧批准。')]},
 {title:'已有真实应用链',origin:'读取原计划与完整应用链，不再取得一次写资格',nodes:[node('already','返回原应用与原领域阶段','本次领域调用次数为零。可以有新的外层审计，但不改原应用归属与原结果。')]}]},
 {id:'unknown',title:'原结果核对：未知不是失败',intro:'只读教学职责图，不读取、创建、重键或替换任何已有未知尝试。',prose:2,
 tracks:[{title:'保原尝试逐步取证',nodes:[node('original','保留原对象、输入与原键','网络超时不能证明未执行；外部设备或银行也可能已有真实动作。'),node('resolution','按原回执和计划核对','核当前读取权、原外层结果、计划与稳定内层应用链；不能要求今天重新满足原写条件。'),node('known','分别解释明确结果','已应用、原已应用、未应用和不可见分别显示；请求处理结束不等领域已生效。')],labels:['原意图与原尝试，不换新键','结果与真实领域阶段共同判定']},
 {title:'未查到、无权或链缺口',origin:'从核对分支继续保留原事实，不自动转成未执行',nodes:[node('unresolved','继续待核或完整性拒绝','没有记录不授重做权；应用链残缺不通过补调执行器拼链。当前无权不暴露工资或商业正文。')]}]},
 {id:'successors',title:'看真实领域阶段，再交后继责任',intro:'受准计划已应用，只证明批准的领域职责已经发生；不表示所有经济、实物与协作后继均已完成。',prose:0,
 tracks:[{title:'先读原结果，再定位责任',nodes:[node('native','读取原领域结果与依据','外层和内层审计是两种身份，一次领域效力；审计通知不再应用一次库存或金额。'),node('stage','按实际阶段分流','工资调整草稿、核销反向、盘点维度、生产纠正及有限工程应用，各保原意。')],labels:['实际结果，不看统一绿色完成状态']},
 {title:'独立业务继续办理',origin:'根据实际结果分别进入本域；下面各卡互不构成必经直线',nodes:[node('payroll','工资调整草稿 → 独立发布','草稿已登记不改变已发布工资责任，也不代表工资已支付。','people'),node('allocation','核销反向 → 款项另核','撤核销恢复相应分配责任，不删除原付款、不发送退款。','finance'),node('stock','盘点实际维度 → 量测估值','仅件数调整保真实效果，重量或估值待办不能补零或冒已完成。','warehouse'),node('report','生产纠正 → 各轴分别承接','仅劳动不再写实物；物理更正保原事实和新正报告，薪资成本另有责任。','production'),node('engineering','工程有限应用 → 采用版另核','只在批准范围与时点生效，不追改历史商业或复活退役许可。','engineering')]}]},
 {id:'offline',title:'离线与重连：材料、准入、正式事实分层',intro:'正式离线低风险白名单仍为空。记录、照片、测量与草稿材料按获准范围保存，不默认取得放行、支付、库存过账或设备控制权。',prose:1,
 tracks:[{title:'来源材料逐层承接',nodes:[node('capture','来源端保存原事件','保稳定来源键、发生时刻、原载荷及证据；共享设备不让两台终端各造不同事件。'),node('receive','云端安全收件','只证明材料已收到，未表示当前合法、来源已准入或业务已过账。'),node('admit','领域用途与当前条件核验','按真实类型、来源政策、权限和期间承接；被拒材料保原件与原因，不换日期或来源键绕过。'),node('posted','真实领域回执再确认','仅有正式业务结果才能确认对应效力；接收、解析、模型输出都不能替代。')],labels:['恢复连接后按原来源防重','当前承接权与用途独立核','正式结果与原材料勾稽']},
 {title:'换人、撤权、重装与设备未知',origin:'按真实故障选择恢复职责，不从头重放整条业务',nodes:[node('isolation','保原归属与隔离恢复','退出员工不再被设备冒用，跨租户队列隔离；重装按原来源对账，不重采或自动重打。')]}]}
];
export const correctionRecoveryScenes=[
 {id:'ready',graph:'controlled',title:'批准计划待实际重核',text:'本例只展示具备计划的阅读位置；真实批准、余额和本次执行结果均未读取。'},
 {id:'changed',graph:'controlled',title:'批准后依赖已变化',text:'保原计划和输入，受影响实际应用被阻断；重新准备与批准，不把旧批准应用到新依赖。'},
 {id:'already',graph:'controlled',title:'原应用链完整',text:'按当前读取权限返回原应用，领域本次调用为零；新外层审计不替换原应用回执。'},
 {id:'not-applied',graph:'controlled',title:'请求已处理但没有应用',text:'明确未应用时，没有已提交的内层领域回执和范围应用；不能只看请求已结束。'},
 {id:'original-unknown',graph:'unknown',title:'超时后尚无明确结果',text:'保原对象、原输入和原键取证；未知不当失败，不换键重做。'},
 {id:'inaccessible',graph:'unknown',title:'计划不可见或未能查明',text:'当前没有读取资格或原证据不足，保持受限状态；既不泄露私有正文，也不推定原操作没发生。'},
 {id:'integrity',graph:'unknown',title:'原应用链不完整',text:'进入完整性待核，不靠补调领域执行器修复审计链，不重复产生领域效力。'},
 {id:'payroll-draft',graph:'successors',title:'工资调整只登记草稿',text:'原已应用结果仍是调整草稿登记；工资责任改变需要独立正式发布，付款仍是另一个事实。'},
 {id:'allocation-reverse',graph:'successors',title:'撤核销但没有退款',text:'真实核销分量反向不删除原付款，不生成银行退款；退款职责不由本回执推定。'},
 {id:'piece-pending',graph:'successors',title:'件数已调整，重量待量测',text:'实际已批准件数效果与重量、估值限制分开，未知不补零，不抹掉已发生件数事实。'},
 {id:'frozen',graph:'successors',title:'工资成本或期间已冻结',text:'按真实范围选择后期调整或获准重开；原事实、原发布与原期间快照保留，不直接覆盖。'},
 {id:'received',graph:'offline',title:'材料已安全接收',text:'安全收件没有产生正式库存、质量放行或资金事实；正式离线白名单仍为空。'},
 {id:'rejected',graph:'offline',title:'来源材料被拒或需补证',text:'保原事件、真实发生时刻及责任原因；补录或纠正保关联，不以新来源键、日期或单位重做。'},
 {id:'session-changed',graph:'offline',title:'换人与恢复原来源',text:'原员工材料隔离归属，设备按设备身份采集；重装或撤权后恢复不自动重放业务或打印。'}
];
export function correctionRecoveryReading(id){return correctionRecoveryScenes.find(x=>x.id===id)||correctionRecoveryScenes[0];}
