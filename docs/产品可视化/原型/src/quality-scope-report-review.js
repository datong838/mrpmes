const root='docs/system/新MES系统设计/';
export const qualityScopeSources={normal:{path:root+'406-QS404普通放行许可限制四对象与两操作完整设计.md',sha256:'cc9447609fc46de5914a029cafaad667620f0595875d85dfcbb990e30c385ef1'},lineage:{path:root+'407-QS404普通放行八组来源解码与二十二入口联合准入设计.md',sha256:'f9e632ef717a8b03ec16a5a630d6f2ff4994054254e33ed004a40d99a8d6bf23'},report:{path:root+'462-U24二十二输出154列现代粒度公式与来源统一设计.md',sha256:'ea4cba1b6b837f1988bf8b8a1c4e4fcb04a77f6926ee03224bd87f6b95875cb3'}};
export const qualityScopeCases=[['disjoint','本例许可互不重叠'],['overlap','同一实物同时有两类许可'],['restriction_union','两条限制覆盖部分相同实物'],['new_hold','新增限制，实物仍在'],['unreleased','实物尚无放行/许可来源'],['unknown','许可身份交集证据不足']];
export const qualityScopeFilters=[['all','全部实物'],['ordinary','普通许可'],['scope','范围许可'],['overlap','双许可重叠'],['held','限制并集'],['pending','待处置']];
const union=(...sets)=>new Set(sets.flatMap(s=>[...s]));
export function qualityScopeExample(caseId,physicalKind='stock'){
 if(!qualityScopeCases.some(c=>c[0]===caseId)||!['stock','custody'].includes(physicalKind))return {valid:false,tiles:[],formalEffect:false};
 let ordinary=[0,1,2,3,4,5],scope=[6,7],restrictions=[[8]];
 if(caseId==='overlap')scope=[4,5,6,7];
 if(caseId==='restriction_union'){ordinary=[0,1,2,3,4];scope=[3,4,5,6];restrictions=[[7,8],[8,9]];}
 if(caseId==='new_hold'){ordinary=[0,1,2,3,4];scope=[6,7];restrictions=[[5],[8]];}
 if(caseId==='unreleased'){ordinary=[];scope=[];restrictions=[];}
 const intersectionKnown=caseId!=='unknown',normal=new Set(ordinary),specific=new Set(scope),held=union(...restrictions),admissible=union(normal,specific),both=new Set([...normal].filter(x=>specific.has(x))),pending=new Set(Array.from({length:10},(_,i)=>i).filter(i=>!held.has(i)&&!admissible.has(i)));
 const counts=intersectionKnown?{physical:100,ordinary:normal.size*10,scope:specific.size*10,overlap:both.size*10,admissible:admissible.size*10,held:held.size*10,pending:pending.size*10,restrictionSum:restrictions.reduce((n,r)=>n+r.length*10,0)}:{physical:100,ordinary:60,scope:40,overlap:null,admissible:null,held:10,pending:null,restrictionSum:10};
 const tiles=Array.from({length:10},(_,index)=>({index,label:'示意片段'+String(index+1).padStart(2,'0'),quantity:10,ordinary:intersectionKnown?normal.has(index):null,scope:intersectionKnown?specific.has(index):null,held:intersectionKnown?held.has(index):null,pending:intersectionKnown?pending.has(index):null,restrictionNames:intersectionKnown?restrictions.flatMap((r,i)=>r.includes(index)?['限制'+(i+1)]:[]):null}));
 let formula,note;
 if(!intersectionKnown){formula='身份交集未知 → 许可并集和待处置量未知';note='各许可量可分别已知，但彼此身份交集尚未证明，不能沿示意片段分配位置或补0。本图仅画已知实物，不高亮许可位置。';}
 else if(caseId==='unreleased'){formula='实物100 − 限制/许可并集0 = 待处置100 kg';note='本例明确无其它许可和限制，故全100待处置；不是说所有未放行根都没有其它约束。没有quality_scope_account行也不能漏掉真实实物。';}
 else if(caseId==='restriction_union'){formula='限制20与20有10重叠 → 并集30 kg，不是40';note='同一实物片段可被两条限制覆盖，按并集只计一次；普通与范围许可也有20交叠，不能把许可/限制数列直接求和当总实物。';}
 else if(caseId==='overlap'){formula='普通60 + 范围40 − 重叠20 = 许可并集80 kg';note='双许可是同一实物的两种用途权利，不是多出20 kg；待处置=100−限制与准入许可的并集90=10 kg。';}
 else if(caseId==='new_hold'){formula='新增限制后普通许可60→50，实物仍100 kg';note='本例限制从10到20，原普通片段10不再许可，但并未自动退料/移库/召回或删除历史事实。实际处置需原准确动作与真实来源。';}
 else{formula='本例60普通 + 20范围 + 10限制 + 10待处置 = 100 kg';note='仅本例已经证实互不重叠才可这样核对；不能把这条等式变成所有企业质量报表的固定加总规则。';}
 return {valid:true,caseId,physicalKind,intersectionKnown,counts,tiles,formula,note,uom:'kg',formalEffect:false,prototypeOnly:true};
}
export function qualityTileMatches(tile,filter){if(filter==='all')return true;if(filter==='overlap')return tile.ordinary===true&&tile.scope===true;return tile[filter]===true;}
