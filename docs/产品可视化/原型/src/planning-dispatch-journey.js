import refs from './planning-dispatch-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const planningDispatchLanes=[{id:'origin',title:'需求与生产来源',role:'计划编制／独立审核'},{id:'simulation',title:'冻结、仿真与正式释放',role:'计划员／独立批准／领域服务'},{id:'dispatch',title:'已有派工与当前承诺',role:'计划交接／仓储／现场读取'},{id:'remaining',title:'未发生余量与新意图',role:'计划调整／独立审核'}];
const n=(id,lane,col,title,text,page,codes,authority,kind='business')=>({id,lane,col,title,text,page,codes,authority,kind});
export const planningDispatchNodes=[
n('demand','origin',0,'真实需求与时点齐套','当前需求、有效供给和缺口分列；建议可部分采用，手工与合法例外保留。','PLN-01',[],'overview','reference'),
n('draft','origin',1,'编制全部生产来源','订单分量与备货意图逐行固定，量纲明确；保存草稿不授生产许可。','PLN-01',['production.order.createDraft','production.order.reviseDraft'],'source'),
n('order','origin',2,'整单批准后生产发布','固定规格、路线、BOM及完整来源同批准；唯一物化，出生来源与当前分配分开。','PLN-01',['production.releaseOrder'],'current'),
n('operations','origin',3,'真实工单及完整工序','正式工序和来源映射成立后才供排程；生产发布不自动派工或开工。','PLN-01',[],'workspace','read_only'),
n('freeze','simulation',0,'冻结完整真实输入','工程、需求、能力日历、人员、材料、预约及现场范围全捕获；新行谓词也核。','PLN-02',['schedule.freezeInputs'],'freeze'),
n('simulate','simulation',1,'原输入上的候选仿真','固定算法、权重、种子与原候选；无解、超预算、不完整分别保留。','PLN-02',['schedule.simulate'],'freeze'),
n('approve','simulation',2,'准确候选与独立批准','批准覆盖真实候选和用途；编辑副本不能沿用原批准，权限变化须重核。','PLN-02',[],'dispatch','precondition'),
n('release','simulation',3,'重核当前条件后释放','只采纳真实候选，当前源、集合、权限、资格、材料再核；全笔原子形成承诺。','PLN-02',['schedule.release'],'dispatch'),
n('assignment','dispatch',0,'读取已发布派工','正式任务、释放项及原候选可追；本页没有重复派工命令。','PLN-03',[],'workspace','read_only'),
n('resources','dispatch',1,'完整资源预约与条件','设备、模具、人员或池按真实量纲；纯人工不造设备，预约不等现实已空闲。','PLN-03',[],'dispatch','read_only'),
n('materials','dispatch',2,'完整材料预留与来源','所有权、批次、质量及余额同源；预留不是领料，不扣实物库存。','PLN-03',[],'dispatch','read_only'),
n('site','dispatch',3,'交现场核实当前开工条件','条件兑现、当前占用和人员材料由现场分别核；接收或打印都不等已开工。','SHOP-01',[],'dispatch','boundary'),
n('capture','remaining',0,'捕获作用范围与真实余量','原释放、归属完成、在外、预约、预留及已发生保护完整；缺源余量未知。','PLN-04',['schedule.captureActionState'],'remaining'),
n('change','remaining',1,'仅重排可分离未发生量','源到新真实候选逐量分配守恒，旧执行、工资、已领与在外事实不改。','PLN-04',['schedule.change'],'remaining'),
n('close','remaining',2,'关闭原可归属余量','追加原关闭事实与额度；只处置明确未来承诺，不计完工、不清机退料。','PLN-04',['schedule.closeRemaining'],'remaining'),
n('reopen','remaining',3,'原关闭恢复为新意图','消耗原关闭未恢复额度，旧关闭不减、新意图单列；重新冻结仿真释放。','PLN-04',['schedule.reopen'],'remaining')];
const e=(from,to,type,label)=>({from,to,type,label});
export const planningDispatchEdges=[e('demand','draft','reference','显式选择来源；不强制先有建议'),e('draft','order','approval','完整同版来源及整单限定批准'),e('order','operations','handoff','正式出生映射与完整工序'),e('operations','freeze','source','真实任务、工程及需求来源'),e('freeze','simulate','source','同一完整输入及规范摘要'),e('simulate','approve','approval','真实候选和同版结论'),e('approve','release','current','原批准有效且当前重核'),e('release','assignment','handoff','原子发布后的真实结果'),e('assignment','resources','source','逐资源预约、人员及条件全读取'),e('assignment','materials','source','逐材料余额和预留全读取'),e('resources','site','current','未来条件须实际兑现'),e('materials','site','current','材料当前用途资格另核'),e('assignment','capture','source','原任务和已发生事实全范围'),e('capture','change','branch','可分离未发生量才可重排'),e('capture','close','branch','有据余量与批准才可关闭'),e('close','reopen','quota','独立选择原关闭额度；不是必做步骤'),e('simulate','change','source','新真实候选是重排前提，仍核原余量与批准'),e('reopen','freeze','loop','新意图额度重新捕获并有界采纳')];
export const planningDispatchScenes=[['normal','正常责任路线'],['partial_adoption','建议部分采用与晚到'],['source_missing','生产来源不完整'],['freeze_incomplete','冻结缺源或超预算'],['simulation_conflict','仿真硬约束冲突'],['candidate_changed','候选变化与旧批准'],['conditional_hold','有据未来条件承诺'],['actual_unknown','现场占用未知或超期'],['manual_resource','纯人工或资源池'],['release_unknown','正式释放结果未知'],['cutover_pending','释放已登记，尚未到切换时点'],['snapshot_expired','作用快照已过期'],['remaining_incomplete','余量归属资料不全'],['close_over_limit','关闭量超过可处理量'],['reopen_partial','部分恢复再分次采纳'],['reopen_over_limit','恢复或再采纳超额']];
const cuts={
normal:{focus:'demand',summary:'按职责箭头阅读：每层都须真实证据成立。本图没有实际需求、批准、仿真、派工或现场结果。',marks:{}},
partial_adoption:{focus:'demand',summary:'独立推演：部分转单须保逐源已采用与未采用量；重算识别已有供给，晚到另列时点缺口，不重复抵扣或另下同效力单。取消建议不取消已发单。',marks:{demand:['pending','本例部分采用／晚到待核'],draft:['conditional','只编制明确选择的来源']}},
source_missing:{focus:'draft',summary:'合成截点：订单分量、备货理由或原出生来源未完整。没有当前分配不证明备货，不造客户或授权；未知来历不得发布或称无客户范围。',marks:{draft:['pending','本例完整来源待核'],order:['blocked','不能据缺源发布'],freeze:['blocked','不补假正式任务']}},
freeze_incomplete:{focus:'freeze',summary:'合成截点：集合或必用父源缺失，或者捕获行数、字节、时长超预算。保存可解释的不完整，不以第一页、零来源或空任务冒准备齐全。',marks:{freeze:['pending','本例冻结不完整'],simulate:['conditional','可保存不完整结论'],release:['blocked','不得据此正式释放']}},
simulation_conflict:{focus:'simulate',summary:'合成截点：硬约束冲突或无解。求解结束不等可行；超时、不完整、缺模型与真实零分不同，能耗预测不冒实测或成本。',marks:{simulate:['blocked','本例硬约束未满足'],approve:['blocked','不授予候选通过'],release:['blocked','不能以优化分数绕约束']}},
candidate_changed:{focus:'approve',summary:'合成截点：候选内容已变化。编辑副本须重新冻结、仿真并取得准确批准；旧可行结论和旧批准不覆盖今日新内容。',marks:{simulate:['warning','原候选结论保历史'],approve:['blocked','旧批准不适用新副本'],release:['blocked','当前候选仍待完整准入']}},
conditional_hold:{focus:'resources',summary:'合成截点：只有明确归属、未超期且有准政策和可证预计清空的占用，才可能形成未来条件承诺。预计到点不清现实占用；现场开始前须兑现且重核新占用。',marks:{release:['conditional','未来承诺须逐条件有据'],resources:['pending','真实条件仍待兑现'],site:['conditional','本次开工另核现状']}},
actual_unknown:{focus:'site',summary:'合成截点：现场未知、过期观察、未归属或超时占用，不能伪空闲或未来条件容量。取消预约不清机，清掉最后已知占用仍须新完整闲置观察。',marks:{resources:['warning','未知不填零容量'],site:['blocked','当前开始条件未证'],release:['conditional','必须按实际范围重新核']}},
manual_resource:{focus:'resources',summary:'独立资源形态：纯人工或资源池可以没有主设备。真实人员、资格、容量与量纲仍须完整，班组人数不代资格；不填一台假设备凑字段。',marks:{resources:['conditional','按真实资源形态读取'],assignment:['definition','主设备仅导航，不强制补造']}},
cutover_pending:{focus:'release',summary:'独立截点：本例仅比较释放已登记、获准切换时点尚未到的责任。登记不等现在已可执行；须核原切换声明、承诺模式和实际当前资格，不以到点自动兑现条件、清掉占用或开工。未读取任何真实时间或回执。',marks:{release:['conditional','登记与切换时点分别核'],assignment:['definition','原释放身份保留'],resources:['pending','条件与实际占用仍待核'],site:['blocked','未证当前已可开工']}},
snapshot_expired:{focus:'capture',summary:'独立截点：本例作用快照曾标就绪，但已超过其原到期时点。旧就绪不长期授权变更、关闭或恢复；保留原快照及其历史，重新捕获准确用途与完整当前来源，并重核原意图、依赖及批准。没有自动续期，也不改旧未知尝试。',marks:{capture:['pending','旧快照过期，须重新捕获'],change:['blocked','不能沿用过期作用快照'],close:['blocked','不能按旧就绪关闭'],reopen:['blocked','不能按旧就绪恢复']}},
release_unknown:{focus:'release',summary:'合成截点：正式释放提交结果未知。只沿真实原键、原候选和原回执取证；未查到不授权换键重派。本图不创建、读取或修改任何真实或既有教学键。',marks:{release:['unknown','本例原释放结果未知'],assignment:['unknown','没有确定已发布结果'],site:['blocked','不能凭未知认已派可开工']}},
remaining_incomplete:{focus:'capture',summary:'合成截点：完成归属、反向或已领在外来源不全。余量为未知而非零；没有完整作用截点不关闭、不恢复，不拿实物重量和支数混算主量。',marks:{capture:['pending','本例余量未知'],change:['blocked','不能归属未发生量'],close:['blocked','不能以零遮蔽'],reopen:['blocked','原关闭额度须完整证据']}},
close_over_limit:{focus:'close',summary:'独立原文算例：计划100、归属完成40、关闭20、移出10，同主单位可处理30；再关35拒绝。真实超产保留，关闭不记完工，不清实际占用、退料或撤工资。',marks:{capture:['definition','原文示例可处理三十'],close:['blocked','本例拟关闭三十五超额']}},
reopen_partial:{focus:'reopen',summary:'独立原文算例：原关闭20恢复5，旧关闭仍20；全局有效取消15，新意图5单列。新释放可分次采纳3＋2；原预约不复活，当前条件和批准重新核。',marks:{close:['definition','原关闭事实保持'],reopen:['conditional','本例新意图只可用五'],freeze:['pending','新意图进入新完整捕获']}},
reopen_over_limit:{focus:'reopen',summary:'独立原文算例：原关闭20，两请求各恢复12不能均成功；恢复5被新采纳3＋2后再派1拒绝。守恒跨不同请求键，旧关闭减量再加新意图会重复恢复，禁止。',marks:{reopen:['blocked','本例越过原未恢复或未采纳额度'],release:['blocked','新候选不能重复消费额度']}}
};
export function planningDispatchJourney(scene='normal'){const c=cuts[scene];if(!c)return null;return {scene,focus:c.focus,summary:c.summary,nodes:planningDispatchNodes.map(n=>({...n,tone:c.marks[n.id]?.[0]||'definition',observation:c.marks[n.id]?.[1]||'职责定义 · 实际结果未读'})),edges:planningDispatchEdges.map(e=>({...e})),localOnly:true,actualResultRead:false,actualApproval:null,actualAssignments:null,actualRemaining:null,actualStartEligible:null,generatedKey:null,networkRequests:0,externalExecutions:0};}
export function planningDispatchMatches(product){const g=refs.guard;if(!product||product.revision!==g.revision||product.businessRevision!==g.businessRevision||stable(product.source)!==stable(g.source)||stable(product.model)!==stable(g.model))return false;if(!g.pages.every(p=>stable(product.pages?.find(x=>x.pageId===p.pageId))===stable(p)))return false;return refs.anchors.every(p=>{const a=product.actions?.find(x=>x.unit===p.unit);return a&&a.av===p.av&&a.code===p.code&&a.caller===p.caller&&stable(a.source)===stable(p.source)&&stable(a.detail)===stable(p.detail);});}
export function planningDispatchAnchors(node){return refs.anchors.filter(a=>a.pageId===node?.page&&node.codes?.includes(a.code));}
export function planningDispatchTimingReferences(node){return (refs.timingSources||[]).filter(r=>r.node===node?.id);}
