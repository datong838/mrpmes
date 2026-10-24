const root='docs/system/新MES系统设计/';
export const fundsBillSources={report:{path:root+'462-U24二十二输出154列现代粒度公式与来源统一设计.md',sha256:'ea4cba1b6b837f1988bf8b8a1c4e4fcb04a77f6926ee03224bd87f6b95875cb3'},pages:{path:root+'全波次设计附件/U25整轮审查/financeRoles514/P1-结算票据日息端云岗位/19入口端云事件与FIN岗位联合设计514.md',sha256:'043cb18b2519e1a84491577b736ecd72ea7f8d38fe22b562dcff764a189b682e'},bills:{path:root+'439-U22票据任职因果投影与财务薪资模型候选联合复核.md',sha256:'0853651e15f0fc45ff482ea5a27f134a7b10abc360c44f3b0d0bd6c9051f0777'}};
export const fundsBillViews=[{id:'cash',label:'资金读取口径',variants:[['book','账面期初与变动'],['observed','银行观察余额'],['missing','账面期初缺项'],['negative','真实负余额说明']]},{id:'lineage',label:'拆票与当前叶',variants:[['unsplit','尚未拆分'],['draft','只有拆票草稿'],['split','完整拆票已生效'],['external','子票乙已背书在外'],['incomplete','拆票成员来源缺项']]},{id:'maturity',label:'观察与当前准入',variants:[['observed','已记录实收80，尚未准入'],['zero','已知实收0，尚未准入'],['unknown','银行结果未知'],['admitted','实收80已独立当前准入']]}];
const row=(id,label,value,role,note,section,source='pages')=>({id,label,value,role,note,section,source});
export function fundsBillExample(view,variant){
 const spec=fundsBillViews.find(v=>v.id===view);if(!spec||!spec.variants.some(v=>v[0]===variant))return {valid:false,rows:[],cards:[],nodes:[],formalEffect:false};
 let rows=[],cards=[],nodes=[],formula='',note='',ledger={};
 if(view==='cash'){
  const missing=variant==='missing',negative=variant==='negative',observed=variant==='observed',opening=negative?100:1000,movement=negative?-150:150,balance=missing?null:opening+movement;
  ledger={bookBalance:balance,observedBalance:1120,selectedBalance:observed?1120:balance};
  rows=[row('opening','明确账面期初',missing?null:opening+' CNY','仅账面口径使用','真实期初必须带明确balanceAt/ledgerBasis及同原币；缺期初不能从0开算。','cash_basis','report'),row('movement','期初后净变动',movement+' CNY','唯一实际账面变动归约','一般例收入200、支出50净150；负余额例只有支出150。payment来源引用不再额外加一次同源movement。','cash_payment','report'),row('observed','独立银行观察','1120 CNY','另一种口径，不与账面相加','银行观察1120是独立合成值，不能替账面1150或取平均；差异需核对真实日期/在途/来源，本例不猜原因。','cash_basis','report')];
  cards=[['所选口径',observed?'银行观察':'明确账面'],['本例所选余额',ledger.selectedBalance===null?null:ledger.selectedBalance+' CNY']];formula=observed?'银行观察1120单独读，不加账面余额':missing?'期初缺项 → 账面余额未知':`${opening} ${movement<0?'− 150':'+ 200 − 50'} = ${balance} CNY`;
  note='资金账户/现金库余额与票据叶是不同口径，不汇成一个可用现金数。负账面余额保负，不裁0；本例不等银行流动性或付款准入。';
 }
 if(view==='lineage'){
  const pending=variant==='draft',original=['unsplit','draft'].includes(variant),incomplete=variant==='incomplete',external=variant==='external';
  ledger={face:incomplete?null:100,held:incomplete?null:external?60:100};
  nodes=[{id:'parent',label:'母票A',amount:'100 CNY',role:original?'当前有效叶':incomplete?'历史原票，当前全集待核':'只作谱系，不重复计',detail:original?'母票尚未被正式完整拆分，本例当前叶仍是A。草稿不产生正式子票。':'本例是整票换开成60/40的完整拆分，父票只供谱系，不再加100；不据此省略真实批次、原控制或已用分量核对。'},
   {id:'childA',label:'子票甲',amount:variant==='unsplit'?'未产生':(pending?'拟 ':'')+'60 CNY',role:original?'未计正式票面':incomplete?'已知子量，完整性待核':'当前有效叶 · 本方持有',detail:'合成子量60不是独立额外收入；子身份必须真实、原币一致，完整成员和总额守恒由原批次证明。'},
   {id:'childB',label:'子票乙',amount:variant==='unsplit'?'未产生':incomplete?null:(pending?'拟 ':'')+'40 CNY',role:original?'未计正式票面':incomplete?'来源缺项，不补0':external?'有效叶 · 在外持有':'当前有效叶 · 本方持有',detail:external?'背书在外后，本方持有额不再含乙40；有效叶票面与本方持有分别读。背书不自动清债、兑付或多一笔现金。':'原子票40只有具完整真实批次/头/持有方依据才可归入当前叶；缺原件不能补0凑守恒。'}];
  if(variant==='unsplit')nodes=nodes.filter(n=>n.id==='parent');
  rows=nodes.map(n=>row(n.id,n.label,n.amount,n.role,n.detail,'bill_split', 'bills'));
  cards=[['当前有效叶票面',ledger.face===null?null:ledger.face+' CNY'],['本方持有叶余额',ledger.held===null?null:ledger.held+' CNY']];
  formula=incomplete?'拆票来源缺项 → 当前叶合计未知':original?'当前只计母票100；拟子票不入正式合计':external?'有效叶60 + 40 = 100；本方持有仅60':'当前叶60 + 40 = 100；不再加母票100';
  note='图线表示票据谱系，不是资金流或新的收入。只穿过有效、完整拆票批次，按准确叶身份去重；当前控制头不是按最新事件时间猜。草稿、观察与正式事实分开。';
 }
 if(view==='maturity'){
  const unknown=variant==='unknown',admitted=variant==='admitted',observed=unknown?null:variant==='zero'?0:80;
  ledger={observed,admitted,remaining:admitted?20:null,newBankInstruction:false};
  rows=[row('observation','银行观察记录',observed===null?null:observed+' CNY',unknown?'原结果未知':'本例已知观察，不自动准入',unknown?'未知不代表未发生或实收0；按原观察/原key对账，不重新发银行指令。':variant==='zero'?'本例已知实收0可记录，但不制造零付款或零资金分量；观察成功不推进当前控制。':'本例实收80是银行观察；它本身不推进控制或再造收入，独立准入状态另列。','bill_event'),row('admission','独立当前准入',admitted?'本例已准入':'尚未完成',admitted?'重核原观察/当前源/预算后':'另一个准确任务，未自动调用','准入只承接真实已有银行事实与资金用途；失败保观察，不补0或删除真实款。票币与付款币也不因相同数字就强等。','bill_event'),row('remaining','准入后的剩余票面',admitted?'20 CNY':'未产生 / 尚未当前准入',admitted?'原100 − 已准入80':'未据观察计算新余额','本例100部分实收80，准入后剩20；不能按票面补足20或一概全额兑付。此值不是现金账户余额。','bill_event','bills')];
  cards=[['本例银行观察',observed===null?null:observed+' CNY'],['当前准入阶段',admitted?'独立准入已具备':'未完成 / 待核']];formula=admitted?'票面100 − 本例已准入80 = 20 CNY':unknown?'结果未知，不补成0或重发':'观察'+observed+'已记录 ≠ 当前准入完成';
  note='这里没有登记实际款、发银行命令或核销债务。观察、当前准入、真实付款关联与账户movement分别读取，不按一条观察再增一份现金。';
 }
 return {valid:true,view,variant,rows,cards,nodes,formula,note,ledger,formalEffect:false,prototypeOnly:true,assumption:'全部金额为独立合成例，CNY仅本例原币；现金例、拆票例、到期例不互相加账。未核真实票据自然身份/批次全集/控制头、付款或经济来源，未开展资金或银行操作。'};
}
