import pins from './rule-adoption-journey-sources.json';
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export const ruleAdoptionScenes=[['draft','只保存了编制草稿'],['assessment','结构通过，业务案例未齐'],['partial','只完成部分独立审核'],['released','已发布，业务仍须独立准入'],['changed','正文或适用范围后来变化'],['conflict','当前同层规则存在冲突'],['retired','到期已禁新用，后台状态尚未追上'],['revoked','能力或发行资格当前撤销'],['unknown','发布响应未知，先查原回执']];
const cuts={
 draft:{stop:'编制内容',message:'内容保存与正式生效分开',explain:'草稿保本族固定参数、完整适用范围和证据，尚无正式业务绑定。',next:'完成真实结构校验、独立业务模拟和范围冲突核对。',allowedNewUse:false},
 assessment:{stop:'完整评估',message:'结构通过不能替完整业务案例',explain:'已知失败与材料不完整分开；缺来源、缺必需案例或超预算保持不完整，不能挑旧通过报告。',next:'补齐准确固定套件和真实来源，保留原失败或缺项，不把未知填零。',allowedNewUse:false},
 partial:{stop:'独立审核',message:'部分批准仍未形成完整发布许可',explain:'本截点只有部分必需步骤同意，送审状态保留，完整批准绑定仍为空；HTTP处理完成不等全部批准。',next:'等待剩余真实独立步骤；不能借领域材料的出生批准替新参数批准。',approvalBinding:null,allowedNewUse:false},
 released:{stop:'业务准入',message:'已发布也要在每次业务时点重核',explain:'固定参数及绑定可供选择，实际使用还须权限、真实完整来源、时间、范围、期间及经济预算全部成立。',next:'只由准确领域动作采用获准规则；发布本身不发工资、不放行、不出库或付款。',allowedNewUse:null},
 changed:{stop:'重新评估',message:'改正文或范围，旧资格不能沿用',explain:'内容、算法、格式或适用范围实质变化，原当前校验、模拟与批准资格失效，旧报告和已发生事实仍保留。',next:'可编辑阶段按内容与流程两真实版本修订并重评；已发布版本不原地覆盖。',allowedNewUse:false},
 conflict:{stop:'范围冲突',message:'最高层不等价冲突，不能随意挑一条',explain:'按本族准确完整集合和合法组合核对，不取第一页，也不按更新时间、编号或看起来更具体自行选版。',next:'按受准冲突规则处理；质量必须义务不能靠优先级删去。',allowedNewUse:false},
 retired:{stop:'未来用途',message:'到期窗口生效不依赖后台改状态',explain:'本合成截点已经越过原批准退役截止；即使后台尚未写退休状态，新规定用途也被半开时间窗阻断。',next:'已有工资、订单和检验仍按原固定版本解释。规则没有任意取消退役入口，不借公式的独立能力互推。',allowedNewUse:false},
 revoked:{stop:'能力资格',message:'撤销阻新准入，不抹去过去事实',explain:'发行密钥、能力、算法或采纳当前失效，不能降级到旧宽配置；已发生事实保持原版本和真实来源。',next:'有权查缺项与治理责任，必要纠正另走真实业务路径，不能自动重算或回滚。',allowedNewUse:false},
 unknown:{stop:'原结果核对',message:'发布结果未知，保持原尝试',explain:'保原对象、原内容、原输入与原请求键查原回执。未观察到不证明未提交，不能新键重发发布。',next:'本图不建立尝试、不生成业务请求键，也不补造发布绑定或当前成功。',allowedNewUse:false},
};
export function ruleAdoptionReading(scene){const c=cuts[scene];return c?{...c,scene,synthetic:true,realWrites:0,actualBusinessExecuted:false,realResultRead:false}:null;}
export function ruleAdoptionFamily(product,id){if(product?.model?.path!==pins.modelSource.path||product.model.sha256!==pins.modelSource.sha256)return null;const f=pins.families.find(f=>f.parameterFamily===id),current=product?.rules?.find(r=>r.parameterFamily===id);if(!f||!current||stable(current)!==stable(f.guard))return null;const all=[...pins.actions,...f.authors];if(!all.every(pin=>product.actions?.some(a=>a.unit===pin.unit&&a.av===pin.av&&a.code===pin.code&&stable(a.source)===stable(pin.source))))return null;return f;}
export const ruleAdoptionFamilies=pins.families.map(f=>({id:f.parameterFamily,name:f.name,authorCount:f.authors.length}));
export const ruleAdoptionLanes=[
 {id:'foundation',title:'能力与用途先具备资格',role:'受控发行与能力治理',nodes:[['key','可信发行与算法','真实密钥、算法、内容格式及各自当前资格，不以名称或摘要自证。'],['profile','两种用途分别采纳','结构验证与业务模拟是不同能力用途，同一族不互授权限。'],['suite','固定必需案例','独立预期、比较算法与完整套件，不由AI修改预期来凑通过。']]},
 {id:'governance',title:'规则内容经历独立治理',role:'编制、评估、核准与发布分别负责',nodes:[['author','编制准确本族内容','完整参数、范围和原证据；材料转换与直接原生出生分别保真。'],['assessment','完整评估与范围冲突','结构、业务模拟、冲突报告各保原输入与完整性，不以多数通过代全部。'],['approval','冻结送审与独立审核','真实员工独立、完整必需步骤、准确原内容与发布用途共同绑定。'],['publish','发布形成实际业务绑定','同事务核当前条件与完整范围；通知异步，不以消息送达代发布事实。']]},
 {id:'consumer',title:'每次业务独立选择并采用',role:'实际领域责任岗与可信服务',nodes:[['scope','真实业务时点与范围','从原业务事实和日历选版，角色不冒员工或经营所有者，未知旧空值不授全范围。'],['source','重核完整当前来源','权限、期间、实物、质量及预算同时满足；无权和未采集不当空集。'],['effect','准确动作产生本域效力','沿单一原回执与原结果；保存、批准、发布与本次实际采用分别显示。']]}
];
export const ruleAdoptionEdgeLabels={foundation:['资格限定','固定用途'],governance:['内容与范围','冻结完整报告','限定批准'],consumer:['选版依据','本域准入']};
