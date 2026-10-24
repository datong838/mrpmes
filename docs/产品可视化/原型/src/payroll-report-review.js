const root='docs/system/新MES系统设计/';
export const payrollReportSources={
 components:{path:root+'347-U24D3工资计算与AI价格快照嵌套语义设计.md',sha256:'9a777644334bd04accb20600e7d86d167c1a613cd0e8df3dead5011ace656361'},
 liability:{path:root+'374-U24D2工资责任版本共享付款预算与银行现金证据合并前设计.md',sha256:'2506ed64bb784a6da14d184447f2d8dbf9c4f1375db33a94b8e7d120179c2feb'},
 adoption:{path:root+'505-工资人员任职纠正与申诉来源成组契约整合设计.md',sha256:'08118468743d2e65729b07294d171d5c93af849db85fc2489d870a5990b19583'},
 report:{path:root+'462-U24二十二输出154列现代粒度公式与来源统一设计.md',sha256:'ea4cba1b6b837f1988bf8b8a1c4e4fcb04a77f6926ee03224bd87f6b95875cb3'},
 cases:{path:root+'全波次设计附件/U24逐栏输出/payroll374/十八项责任替代共享付款退款与两币Decimal算例.csv',sha256:'8afa5395ed1e86a1909c7201c923c154ef663e23a00e76ab22a568c20fa5e368'}
};
export const payrollReportViews=[{id:'components',label:'项目与净效力',cases:[['complete','加项、扣项与非净项']]},{id:'liability',label:'责任与版本',cases:[['draft','仅更正草稿'],['replacement','替代版已独立发布'],['independent','独立差额5'],['absorbed','替代版已吸收差额5'],['overpaid','已发布责任60，净清偿70']]},{id:'payments',label:'清偿与原款',cases:[['complete','原分配、反向及真实收回']]}];
const money=n=>n===null?null:Number(n).toFixed(2); // All fixed design examples are small integer CNY, no arbitrary-money parsing or FX.
const row=(id,label,amount,effect,note,source,section)=>({id,label,amount:money(amount),effect:money(effect),note,source,section});
export function payrollReportExample(view,example,missing=false){
 const spec=payrollReportViews.find(v=>v.id===view);
 if(!spec||!spec.cases.some(c=>c[0]===example))return {valid:false,rows:[],facts:[],summary:[],prototypeOnly:true,formalEffect:false};
 let rows=[],facts=[],summary=[],formula='',note='',missingLabel='',currency='CNY';
 if(view==='components'){
  missingLabel='扣项依据缺项';
  rows=[row('add','加项',100,100,'固定项目版为加项；本例原金额100，只计一次。','components','payroll_source'),row('subtract','扣项',missing?null:10,missing?null:-10,missing?'扣项依据缺项，当前原金额和净效力未知；固定项目的扣法不能证明具体金额。':'nonnegative扣项原金额为正10，净效力为−10；不能再存成负10后重复减。','components','payroll_source'),row('not_net','非净项',50,0,'原金额50仍保留，但不进入净应付；排除不等于把原金额改0。','components','payroll_source')];
  summary=[['加项合计','100.00'],['扣项合计',missing?null:'10.00'],['非净项另列','50.00'],['净应付',missing?null:'90.00']];
  formula=missing?'扣项来源缺项 → 净应付未知':'100 − 10 = 90；非净项50另列';
  note='项目上不重复放整张工资单的支付额；paidAmount在项目粒度不适用。本组只解释项目净效力，不虚构实付或所有劳动/考勤来源。';
  facts=[['原案例','374的W15加100/扣10/非净50得90，W16扣项10净效力−10。'],['已知与排除','非净项原50和净效力0分列；缺扣项时不能把它当0来得出100。']];
 }
 if(view==='liability'){
  missingLabel='净清偿来源缺项';
  const current=example==='draft'?80:example==='overpaid'?60:85,paid=missing?null:70,remaining=paid===null?null:current-paid;
  rows=[row('original','原本金版',80,null,'原已发布工资单80保留；不是与每一张后继statement相加。','liability','statement_totals'),row('candidate',example==='draft'?'候选草稿':example==='independent'?'独立差额':'完整替代版',example==='independent'?5:example==='overpaid'?60:85,null,example==='draft'?'候选85未发布，仍不改变当前正式责任80。':example==='independent'?'本例沿原本金80保独立有效差额5，责任85；不是完整替代85。':example==='absorbed'?'替代85已明确吸收原差额5，不能85再加5。':example==='overpaid'?'本例已发布责任60，原已付70不消失；负剩余应保留。':'本例替代版85已独立发布，沿同稳定责任根替代原本金；不变成80＋85。','adoption','payroll_adjustment'),row('current','当前正式责任',current,null,'责任basis须固定实际本金版、独立/被吸收调整和同原根来源，不按最大日期或run编号猜当前。','liability','statement_totals'),row('paid','同根净已清偿',paid,null,'按同一责任根跨合法历史basis归约真实分配、反向和收回，不只取今天basis对应的付款。','report','statement_totals')];
  summary=[['当前正式责任',money(current)],['同根净已清偿',money(paid)],['有符号余责',money(remaining)]];
  formula=paid===null?'清偿依据缺项 → 余责未知':`${current} − 70 = ${remaining}`;
  note=missing?'净清偿来源缺项，保已知的当前责任，余责未知；完整例的70不能替本分支补证。':remaining!==null&&remaining<0?'超付10保负余责−10，不自动扣薪、退款或裁为0结案；实际收回需要独立资金事实。':example==='draft'?'草稿85还不是新的责任依据，当前仍80−70＝10。':'新责任仍沿原稳定根，已付70保留；责任期与本次计算期分别核，不能换run重开同一工资。';
  facts=[['原案例','374的W01—W03、W14；505明确草稿85未发布仍欠10，发布后欠15。'],['数值与来源','本例金额均沿原设计算例，不代表真实员工、真实责任basis、批准或银行明细。']];
 }
 if(view==='payments'){
  missingLabel='原反向匹配依据缺项';
  rows=[row('allocate','原真实款分配',70,70,'旧outgoing款A真实金额70，原工资分配70。这里只是设计案例标签，不生成payment身份。','liability','statement_totals'),row('reverse','有界反向原匹配',missing?null:10,missing?null:-10,missing?'原反向依据缺项，反向额和原款净消费未知；不能沿完整例的10自动释放余额。':'同原outgoing款A的错误匹配反向10，释放该原款用途10；不撤销银行支付。','liability','statement_totals'),row('refund','另一真实收回款',20,-20,'另一incoming款B真实金额20，并沿原责任确认收回20；不把它从旧outgoing款A消费中再减20。','liability','statement_totals')];
  summary=[['同责任净清偿',missing?null:'40.00'],['旧流出款A净工资消费',missing?null:'60.00'],['旧款A未归属余额',missing?null:'10.00'],['新流入款B收回认领','20.00']];
  formula=missing?'原反向依据缺项 → 净清偿与旧款余额未知':'责任净清偿 = 70 − 10 − 20 = 40';
  note=missing?'原反向依据缺项，不能沿完整例推成旧款净消费60或剩余10；新收回款不释放旧款的规则仍保留。':'原款消费 = 70−10＝60；新收回20不释放旧款，因此不能把旧款可再分配额写成30。原款用途余额也不是银行现金余额。';
  facts=[['原案例','374的W06净清偿40、W07收回不释放旧outgoing、W09有界反向释放10。本组合只演示这三条规则。'],['共享根假设','本合成例明确旧款A无其它往来或direct用途；真实原款必须读取全部跨域消费，未知不补0。新款B20全部被本次收回认领，余0仅该假设。']];
 }
 return {valid:true,view,example,rows,summary,formula,note,facts,missing,missingLabel,currency,prototypeOnly:true,formalEffect:false};
}
