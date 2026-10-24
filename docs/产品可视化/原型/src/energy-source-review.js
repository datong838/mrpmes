const root='docs/system/新MES系统设计/';
export const energyExampleSources={
 chronology:{path:root+'423-BP405能源确认时序标准用量共同预算与反向详细设计.md',sha256:'4871500b6bbc5454da46053e76507d4bdd3aaf2f144760c2148b4ede4470e709'},
 boundary:{path:root+'424-BP405能源完整契约来源互斥预算与模型整合设计.md',sha256:'2fbd7837b62bacab1084360e1434430a1bfe7448049aeca798fad39441576d24'},
 adoption:{path:root+'全波次设计附件/U25整轮审查/energy499/能源21完整接口原key岗位输出联合设计.md',sha256:'f13231a9bc08cf0efaa4ab8b0172f6bdfda87bc81350953ab604b60f453229c6'}
};
export const energyExampleScenes=[
 {id:'segments',label:'倍率分段',variants:[['complete','两段真实边界齐全'],['missing','中间边界缺项']]},
 {id:'rollover',label:'回卷缺证',variants:[['complete','确证一次回卷'],['missing','回卷次数未知']]},
 {id:'boundary',label:'总表与分表',variants:[['parent','总表作唯一来源'],['children','分表作来源'],['components','互斥分量含残差'],['missing','分表乙缺项']]},
 {id:'budget',label:'原量与净量',variants:[['original','原分摊与保留'],['reverse','部分数量反向'],['release','部分未分摊释放'],['money','仅金额调整'],['reduced','确认量少于已占']]}
];
const node=(id,label,value,detail,source='chronology',sections=[])=>({id,label,value,detail,source,sections});
export function energySourceExample(scene,variant){
 const spec=energyExampleScenes.find(s=>s.id===scene);
 if(!spec||!spec.variants.some(v=>v[0]===variant))return {known:false,formalEffect:false,nodes:[],title:'请选择明确算例',summary:'未选择受支持的设计算例，不补0。',facts:[]};
 let nodes=[],summary='',title='',formula='',facts=[],known=true,source='chronology';
 if(scene==='segments'){
  known=variant==='complete';title='沿当时倍率逐段算，保留同一个物理用量根';
  nodes=[node('first','第一段',known?'100 → 110 · 倍率2':'100 → 未知 · 倍率2',known?'原读数及固定倍率齐全时，第一段标准量为(110−100)×2＝20。这里只展示设计数值，不生成读数修订。':'中间边界读数缺项，第一段的结束读数与第二段的开始读数都未知，不能保留原完整例的110或20。','chronology',['meter_reading','usage_revision_source']),node('second','第二段',known?'110 → 120 · 倍率3':'中间读数未知 · 倍率3',known?'第二段(120−110)×3＝30；不以今天倍率覆盖第一段。':'本例未提供受准估算方法，不按时间均分，也不假定中间读数110。','chronology',['meter_reading','usage_revision_source']),node('usage','同一覆盖根',known?'标准量 50':'标准量未知',known?'两段20＋30＝50；迟到中间读数只细化原覆盖根的segments，不能另建重复预算。':'缺真实边界且无受准估算依据，当前用量不能确认为已知；不取最新倍率乘总差。','chronology',['usage_revision_source'])];
  formula=known?'20 + 30 = 50':'缺边界 → 未知，不默认插值';summary=known?'把最新倍率3乘整个差值会得到60，错误覆盖第一段历史倍率。':'原观察仍保留；没有受准估算方法时不生成“已确认”的50或60。';
  facts=[['数值来源','423第4节原设计算例；无单位转换，未指定实际企业或表计。'],['覆盖责任','一个物理覆盖根，两个配置子段；没有新增一份可分摊额度。']];
 }
 if(scene==='rollover'){
  known=variant==='complete';title='回卷次数要有证据，负差不能裁成零';
  nodes=[node('start','原起点','累计 990','保原起点及同一计数纪元，实际读数版本、表计及测量时刻须核。','chronology',['meter_reading','usage_revision_source']),node('transition','原回卷依据',known?'模数1000 · 一次':'模数1000 · 次数未知',known?'本例确证一次回卷；并非任意负读数差都可默认一次。':'虽有模数和两个端点，回卷次数不明时仍不可算标准量。表计历史事件只能辅助解释，不替实际端点。','chronology',['meter_event','usage_revision_source']),node('end','原终点','累计 10','回卷在同一epoch；清零或换表需要新epoch及真实两端，不能把两只表的累计值直接相减。','chronology',['meter_reading','usage_revision_source']),node('usage','标准用量',known?'20':'未知',known?'10−990＋1×1000＝20；本例倍率1且无单位转换，仅为设计算例。':'不假设次数，不把−980取绝对值或置0，也不产生可用预算。','chronology',['usage_revision_source'])];
  formula=known?'10 − 990 + 1 × 1000 = 20':'回卷次数未知 → 标准量未知';summary='换表、清零与回卷分别保原计数身份和真实转换依据，不能用新编号绕过原物理预算。';facts=[['数值来源','423第4节原设计算例；倍率1是本演示的显式无缩放条件。'],['事件与端点','表计事件列表不证明某区间的两端和全部回卷次数已齐。']];
 }
 if(scene==='boundary'){
  source='boundary';known=variant!=='missing';title='一个真实计量边界，只选择一套互斥来源';
  const parent=variant==='parent',children=variant==='children',missing=variant==='missing';
  nodes=[node('parent','总表 100',parent?'可分摊源 100':'核对依据 · 不重复加入',parent?'本分支仅选总表100作来源；分表甲乙只作基数或核对，不能再加40和50。':'总表100作为本边界的核对及排除依据，本分支不把总表全量加入来源；完整分量、覆盖和归属仍须核。','boundary',['usage_revision_source']),node('childA','分表甲 40',parent?'基数 / 核对':missing?'已知40 · 分解待核':'可分摊分量 40','分表甲物理范围与分表乙须经核验互不重叠，完整同窗同单位；本算例的数字不证明拓扑或批准已齐。','boundary',['usage_revision_source']),node('childB','分表乙',missing?'未知':parent?'50 · 基数 / 核对':'可分摊分量 50',missing?'缺分表乙，不能套用原算例50，也不能把总分差额默认成损耗。':'保分表乙准确覆盖和量版；不得用另一个channel别名再生成相同物理量。','boundary',['usage_revision_source']),node('residual','总分差额',missing?'未知':variant==='components'?'互斥残差 10':'10 · 待解释，未作源',variant==='components'?'100−40−50＝10。只有完整排除子集、物理归属及受准分解均成立，才能把该残差作为互斥分量。':'总分差额本身不产生一份独立额度；不能自动归为损耗或分给部门。','boundary',['usage_revision_source','energy_allocation'])];
  formula=missing?'来源缺项 → 不形成完整分解':parent?'唯一来源 = 100':children?'来源分量 = 40 + 50 = 90':'来源分量 = 40 + 50 + 10 = 100';
  summary='不能把总表100、分表40/50及残差10相加成200。切换模式只是阅读设计分支；存在净占用时，正式变更还须反向或受控迁转。';
  facts=[['数值来源','424第2节原设计算例。分表来源模式的90与总表100差额10保留待解释。'],['正式边界','本图未核真实拓扑、单位转换、覆盖完整性、全部已占集合或受准分解，不授分摊权。']];
 }
 if(scene==='budget'){
  source='adoption';title='原始分摊不重写，净额另算，未分摊保留只减一次';
  const reversed=variant==='reverse'?10:0,released=variant==='release'?5:0,confirmed=variant==='reduced'?50:100;
  const originalAllocated=40,originalReserved=20,netAllocated=originalAllocated-reversed,netReserved=originalReserved-released,netConsumed=netAllocated+netReserved,available=confirmed-netConsumed;
  known=available>=0;
  nodes=[node('original','原始记录','分摊40 · 保留20','本例数字为说明原量/净量构造，原始总占用60。后续反向、释放或调价不覆盖原run/line的quantity。','adoption',['energy_allocation']),node('net','当前净占用',String(netConsumed),`净分摊${netAllocated}＋净保留${netReserved}＝${netConsumed}。未分摊是已占的子集，不能把它再从剩余额中减一遍。`,'adoption',['energy_allocation','usage_revision_source']),node('available','当前剩余',known?String(available):'不足 '+String(-available),known?`确认${confirmed}−净已占${netConsumed}＝${available}。仅金额调整不恢复物理量；真实数量反向或未分摊释放才恢复对应额度。`:'新确认量50小于净已占60，必须限制并处理完整影响，不能把−10裁成可用0后继续分摊。','chronology',['usage_revision_source'])];
  formula=known?`${confirmed} − ${netConsumed} = ${available}`:'50 − 60 = −10，限制后续准入';
  summary=variant==='money'?'仅金额调整：本例没有数量反向，净物量仍60，剩余仍40。金额沿真实费用/估值另核，不在图中伪造。':variant==='reverse'?'合成例：原分摊40保持，数量反向10后净分摊30；净保留20，净已占50，剩余50。':variant==='release'?'合成例：未分摊原保留20保持，释放5后净保留15；净分摊40，净已占55，剩余45。':variant==='reduced'?'合成例：确认量更正为50时，仍保原已发生的60及其责任；没有自动删除、释放或补成0。':'合成例：确认量100，净已占60中含未分摊保留20，剩余40；不是再减20得到20。';
  facts=[['原量 / 净量',`原分摊40，原保留20；当前净分摊${netAllocated}，当前净保留${netReserved}。`],['量价分开','本例原始仅物量模式，原金额不适用；仅金额调整分支假设后续有据计价，但未赋造金额，也不改变物理量。'],['数值来源','100已占60沿423共同预算例；40/20拆分及反向10、释放5、更正50为本地合成说明，不是企业政策或原回执。']];
 }
 return {scene,variant,title,nodes,formula,summary,facts,known,formalEffect:false,source};
}
