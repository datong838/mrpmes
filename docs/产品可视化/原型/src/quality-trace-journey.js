import pins from './quality-trace-journey-sources.json';
export const qualityTraceLanes=[{id:'quality',title:'质量方案、处置与许可',role:'质量编制、独立质量负责人'},{id:'laboratory',title:'真实采样、保管与测量',role:'采样、实验室保管、真实测量人'},{id:'successor',title:'下游与客诉独立责任',role:'使用岗位、措施责任人、独立验证人'}];
export const qualityTraceNodes=[
 ['plan','quality','固定质量方案','原标准来源、解析与逐来源选择完整','质量编制岗'],['method','quality','方法固定版与当前可用性','固定内容与当前方法控制分别核','方法编制及独立批准岗'],['inspection','quality','正式检验任务','任务出生不证明已采样、测量或合格','检验任务责任岗'],['nonconformance','quality','登记真实不合格','保负事实与准确范围，不改原检测值','质量事实记录岗'],['disposition','quality','独立处置决定','让步、返工、报废等批准不代真实执行','独立质量负责人'],['ordinary','quality','普通数量与用途放行','检验或处置依据、真实物量和用途一起核','有放行权的质量岗'],['exempt','quality','准确免检范围放行','依据额度与已放行范围两账独立，不造合格检测','免检独立许可及放行岗'],['piece','quality','必要的独立件质量权利','有据件范围不等原量知识或发运资格','独立件范围批准岗'],['restrict','quality','限制或撤回新使用资格','保已用历史，不自动返库、退款或复活旧权利','质量限制与风险责任岗'],
 ['sample','laboratory','实际采集与真实样件','原义务、物理件和各用途对应，不造占位样件','真实采样人'],['custody','laboratory','样件保管与交接','物理状态和保管状态独立，延期不复活已耗件','实验室实际保管人'],['reserve','laboratory','预留一次测量尝试','只排他准备，不证明设备已开始','受权测量安排岗'],['start','laboratory','记录真实开始','保实际人和发生证据，不重复发仪器指令','真实测量人及受控记录岗'],['outcome','laboratory','逐件真实物理效果','失败也可能损坏；部分未知不能释放未核件','真实测量及效果记录岗'],['raw','laboratory','原值、来源与本集选择','原值提交不等合格，完整判定另核；缺测不补零','原值录入与独立结果选择责任'],['cancel','laboratory','确证未开始才取消','须阻止后续派发，租约到期不是未开始证明','受控取消与现场确认责任'],['reconcile','laboratory','未知只核原尝试','原键、设备及现场证据取证，不重新测一遍','原尝试对账责任'],
 ['prepare','successor','适用目标的质量选择准备','仅准确目标可用，报告不执行业务；新报工不复用旧公开准备','仓储、现场与交付各自责任岗'],['issue','successor','真实领料与质量范围归属','领用不是实际耗用，已放行范围随真实来源关联','仓储领用责任岗'],['production','successor','真实生产耗用与产出','新增使用当前核权，产出不自动继承输入质量许可','现场报工与实际耗用责任'],['shipment','successor','真实发货与客户用途','交付另核真实物量、当前范围与客户许可','仓储交付与销售责任岗'],['pieceShipment','successor','必要件路径的真实交付','独立件范围与真实原量各核，不与普通路径重复发货','受权件交付责任岗'],['case','successor','客诉追溯与真实登记','引用原交付和质量历史，不改过去为未发生','客诉调查与客户协同责任岗'],['measure','successor','完成原措施','认准原项及真实完成时点，不另造同描述新行','原措施责任人'],['verify','successor','独立验证实际效果','有效、未达效、无法定论均保真，不由措施人自验','真实独立验证人'],['close','successor','完整义务齐才关闭原案','请求子集不能删义务，退货折让清账各自办理','客诉关闭批准及客户责任岗'],
].map(([id,lane,title,text,role])=>({id,lane,title,text,role}));
export const qualityTraceEdges=[
 ['plan','inspection','reference','固定方案引用'],['method','inspection','reference','方法与时窗引用'],['inspection','sample','evidence','真实采样义务'],['sample','custody','physical','真实样件交接'],['custody','reserve','permission','当前样件可用性'],['reserve','start','physical','真实开始证据'],['start','outcome','physical','逐件实际效果'],['reserve','cancel','permission','确证未开始且封锁派发'],['outcome','reconcile','history','未知原尝试取证'],['outcome','raw','evidence','原效果与真实原值关联'],['reconcile','raw','evidence','仅有真实新证据才补充记录'],['raw','nonconformance','evidence','真实负事实及范围'],['nonconformance','disposition','permission','独立处置批准'],['raw','ordinary','permission','完整检验或处置依据'],['disposition','ordinary','permission','准确允许用途与分量'],['exempt','prepare','permission','独立免检范围及额度'],['ordinary','prepare','permission','当前普通许可与真实物量'],['piece','pieceShipment','permission','准确件范围与原量完整准入'],['restrict','prepare','history','当前限制阻新用，历史保留'],['ordinary','issue','permission','当前普通许可及真实来源重核'],['exempt','issue','permission','原免检范围随真实领用归属'],['ordinary','production','permission','新报工内部质量工厂当前重核'],['exempt','production','permission','新增使用按真实免检份额同事务核'],['prepare','shipment','permission','准确目标的报告仍不代本次实际交付'],['issue','production','physical','领用与耗用分别记，不相加重复算'],['raw','case','history','原观察与检验追溯'],['shipment','case','history','原真实交付引用'],['pieceShipment','case','history','原真实件交付引用'],['case','measure','evidence','原案与原措施责任'],['measure','verify','permission','独立人及实际验证范围'],['verify','close','permission','完整有效验证与客户义务'],
].map(([from,to,type,label],index)=>({id:'quality-edge-'+(index+1),from,to,type,label,number:index+1}));
export const qualityTraceScenes=[['complete','来源齐全且满足本例判据'],['partial_fail','已知不满足，但完整来源未齐'],['missing','缺样或缺测'],['rejected','来源齐全且有不满足'],['unknown','测量物理结果未知'],['unavailable','样件今天不可复用'],['cancelled','确证未开始后的取消'],['record_only','只有记录，没有判据'],['exemption','独立免检范围，不造合格检测'],['restricted','许可受限，但已耗历史还在'],['inconclusive','措施完成，独立验证无法定论']];
export function qualityTraceDecision({complete,knownFail,hasCriterion,allSatisfied}){if(complete!==true)return 'incomplete';if(knownFail===true)return 'rejected';if(knownFail!==false)return 'incomplete';if(hasCriterion===false)return 'recorded';if(hasCriterion!==true)return 'incomplete';return allSatisfied===true?'accepted':'incomplete';}
export function qualityTraceScene(key='complete'){
 const scene=qualityTraceScenes.some(([k])=>k===key)?key:'complete';
 const d={scene,prototypeOnly:true,independentSnapshot:true,actualResultRead:false,actualQualification:null,commandsExecuted:[],originalSyntheticAttemptKey:'DEMO-QUALITY-TRACE-ATTEMPT-Q1',inspectionDecision:null,originalValue:'本例未设置具体实测数值',sample:'样件及当前保管资料另核',verification:'本截点未读取客诉验证',canCloseCase:null,canRepeatUnknownAttempt:false,changesPastUse:false,focus:[],notes:[]};
 const set=(x)=>Object.assign(d,x);
 if(scene==='complete')set({inspectionDecision:qualityTraceDecision({complete:true,knownFail:false,hasCriterion:true,allSatisfied:true}),sample:'本例原物理效果与保管来源均有据',focus:['plan','method','inspection','sample','reserve','start','outcome','raw','ordinary','prepare'],notes:['本例只说明一种完整、有判据且满足的检验结论；不是所有入口都返回可接受。','可接受仍不等数量或用途已放行，更不等已领料、生产或发货。']});
 if(scene==='partial_fail')set({inspectionDecision:qualityTraceDecision({complete:false,knownFail:true,hasCriterion:true,allSatisfied:false}),originalValue:'原已知失败证据保留，其它来源仍缺',focus:['raw','nonconformance'],notes:['已知不满足与来源未齐同时存在时，整体仍不完整，不能删除失败证据或据此挑合格片段。','不完整不是零失败，也不应伪成已经完成全部判定。']});
 if(scene==='missing')set({inspectionDecision:'incomplete',originalValue:'真实缺测；不能填0、否或不适用',sample:'没有真实物理样件时不造piece、用途或尝试占位',focus:['inspection','sample','raw'],notes:['有样件但缺结果，与确实没有物理样件是不同原来源。','不适用须受准政策，不能拿它掩盖未知物理效果或强制必检缺口。']});
 if(scene==='rejected')set({inspectionDecision:'rejected',originalValue:'本例来源已齐，保真实不满足',focus:['raw','nonconformance','disposition'],notes:['完整已知失败才是本例拒绝判定。登记不合格不自动批准返工、让步或报废。','处置批准不搬库存；实际执行及后续准确用途放行分别负责。']});
 if(scene==='unknown')set({sample:'原尝试可能已发生；逐件效果或身份未证实',originalValue:'没有可靠原值，不补0或none',focus:['reserve','start','outcome','reconcile'],notes:['只按本例原尝试键与现场证据核对，不能换键或再测一次补回执。','未核件不释放；真实测量失败也可能已经消耗或损坏样件。']});
 if(scene==='unavailable')set({sample:'本例物理已消耗；即使保管在库也不可再用',focus:['custody','reserve'],notes:['物理状态和保管状态是两条轴：未破坏但已转出或仍在操作中也不能复用。','延长留样仍已消耗，解除集合隔离不释放未知件；不据今天状态重算过去检验。']});
 if(scene==='cancelled')set({sample:'本例已确证未开始，并封锁后续派发',focus:['reserve','cancel','custody'],notes:['只有真实未开始证据才可取消准备，不凭数据库仍预留或租约到期推断。','取消不证明样件已归还保管，也不产生一份成功测量。']});
 if(scene==='record_only')set({inspectionDecision:'recorded',originalValue:'本例合法只记录，未设置判据',focus:['raw','ordinary'],notes:['来源齐全但仅记录或合法全排除且无判据时，是仅记录而受限制，不以空谓词当合格。','本截点不授普通放行或下游新使用。']});
 if(scene==='exemption')set({focus:['exempt','piece','prepare'],notes:['本例只解释独立免检依据、准确客户/工序/用途及数量权利，不伪造accepted检验。','普通义务是否适用仍有据核；免检与普通许可、必要件范围和客户限制取真实适用交集。','依据额度与已放行范围两本账分开，后续移动耗用不再扣一次依据额度。']});
 if(scene==='restricted')set({focus:['restrict','ordinary','exempt','prepare','case'],notes:['限制或撤销只按原政策与当前强制门控阻止不合法新增，保过去真实放行、使用和已耗事实。','不自动回库、退款或全部追回；恢复许可额度不复活已取消scope、已耗库存或过期许可。']});
 if(scene==='inconclusive')set({verification:'本例独立验证无法定论',canCloseCase:false,focus:['case','measure','verify','close'],notes:['措施实际完成不等验证有效；真实独立验证人不能由措施责任人自验。','无法定论保原结论继续处理，不把请求中的少数ID当原案完整关闭义务。','原措施完成结果所需真实版本仍按现行正文核，不能补常量或假装共享响应已物化。']});
 return d;
}
const sourceSame=(a,b)=>a?.path===b?.path&&a?.sha256===b?.sha256&&(a?.pointer||'')===(b?.pointer||'');
export function qualityTraceReference(product,key){const ref=pins.references.find(r=>r.key===key);if(!ref||product?.model?.version!==pins.modelSource.version||!sourceSame(product.model,pins.modelSource)||!sourceSame(product?.source?.product,pins.productSource))return null;const a=product.actions?.find(a=>a.unit===ref.unit&&a.av===ref.av&&a.code===ref.code&&a.caller===ref.caller&&sourceSame(a.source,ref.source)),page=product.pages?.find(p=>p.pageId===ref.pageId),binding=page?.actualActions?.find(r=>r.unit===ref.unit&&r.av===ref.av);return a&&binding&&Boolean(binding.exposedAsButton)===ref.exposedAsButton?ref:null;}
export function qualityTraceNavigate(product,key,onNavigate){const ref=qualityTraceReference(product,key);if(!ref)return false;onNavigate?.('workspace',ref.pageId);return true;}
// Orthogonal visibility grid: every segment is checked against every card,
// including cards between lanes. Endpoints are the only allowed card contacts.
export function qualityTraceSegmentIntersects(a,b,r){
 if(a.x===b.x)return a.x>r.left&&a.x<r.right&&Math.max(a.y,b.y)>r.top&&Math.min(a.y,b.y)<r.bottom;
 if(a.y===b.y)return a.y>r.top&&a.y<r.bottom&&Math.max(a.x,b.x)>r.left&&Math.min(a.x,b.x)<r.right;
 return true;
}
export function qualityTraceConnector(a,b,context={}){
 if(!a||!b)return '';
 const all=Object.values(context.rects||{a,b}),clearance=12;
 const obstacles=all.map(r=>({left:r.left-clearance,right:r.right+clearance,top:r.top-clearance,bottom:r.bottom+clearance}));
 const ports=r=>{const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;return [
  {end:{x:r.left,y},x:r.left-clearance,y},{end:{x:r.right,y},x:r.right+clearance,y},
  {end:{x,y:r.top},x,y:r.top-clearance},{end:{x,y:r.bottom},x,y:r.bottom+clearance}];};
 const starts=ports(a),ends=ports(b),xs=[...new Set([...obstacles.flatMap(r=>[r.left,r.right]),...starts.map(p=>p.x),...ends.map(p=>p.x)])].sort((a,b)=>a-b),ys=[...new Set([...obstacles.flatMap(r=>[r.top,r.bottom]),...starts.map(p=>p.y),...ends.map(p=>p.y)])].sort((a,b)=>a-b),width=xs.length;
 const point=i=>({x:xs[i%width],y:ys[Math.floor(i/width)]}),index=p=>ys.indexOf(p.y)*width+xs.indexOf(p.x),blocked=p=>obstacles.some(r=>p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom),clear=(a,b)=>!obstacles.some(r=>qualityTraceSegmentIntersects(a,b,r));
 const heap=[],dist=new Map(),previous=new Map(),origin=new Map();
 const push=v=>{heap.push(v);let i=heap.length-1;while(i){const j=(i-1)>>1;if(heap[j][0]<=v[0])break;heap[i]=heap[j];i=j;}heap[i]=v;};
 const pop=()=>{const head=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(last[0]<=heap[j][0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return head;};
 starts.forEach((p,k)=>{if(blocked(p))return;const state=index(p)*3;dist.set(state,clearance);origin.set(state,k);push([clearance,state]);});
 const goals=new Map(ends.filter(p=>!blocked(p)).map(p=>[index(p),p]));let finish=null;
 while(heap.length){const [cost,state]=pop();if(cost!==dist.get(state))continue;const i=Math.floor(state/3),direction=state%3,p=point(i);if(goals.has(i)){finish=state;break;}
  const col=i%width,row=Math.floor(i/width),neighbors=[col>0?i-1:null,col+1<width?i+1:null,row>0?i-width:null,row+1<ys.length?i+width:null];
  for(const ni of neighbors){if(ni===null)continue;const q=point(ni);if(blocked(q)||!clear(p,q))continue;const dir=p.x===q.x?2:1,next=ni*3+dir,value=cost+Math.abs(q.x-p.x)+Math.abs(q.y-p.y)+(direction&&direction!==dir?22:0);if(value<(dist.get(next)??Infinity)){dist.set(next,value);previous.set(next,state);origin.set(next,origin.get(state));push([value,next]);}}
 }
 // No unsafe straight-line fallback: an impossible geometry remains explicit.
 if(finish===null)return {d:'',points:[],unroutable:true,labelX:0,labelY:0};
 const vertices=[];let cursor=finish;while(cursor!==undefined){vertices.push(point(Math.floor(cursor/3)));cursor=previous.get(cursor);}vertices.reverse();vertices.unshift(starts[origin.get(finish)].end);vertices.push(goals.get(Math.floor(finish/3)).end);
 const points=[];for(const p of vertices){if(points.length&&points.at(-1).x===p.x&&points.at(-1).y===p.y)continue;while(points.length>=2){const q=points.at(-1),r=points.at(-2);if((p.x===q.x&&q.x===r.x)||(p.y===q.y&&q.y===r.y))points.pop();else break;}points.push(p);}
 const candidates=[];for(let i=1;i<points.length;i++){const p=points[i-1],q=points[i],length=Math.abs(p.x-q.x)+Math.abs(p.y-q.y);if(length<24)continue;for(let j=1;j<=Math.floor(length/5);j++){const f=j/(Math.floor(length/5)+1);candidates.push({x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,length});}}
 const used=context.labels||[],label=candidates.sort((a,b)=>b.length-a.length).find(p=>!all.some(r=>p.x>r.left-10&&p.x<r.right+10&&p.y>r.top-10&&p.y<r.bottom+10)&&!used.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<23))||candidates[0]||points[0];
 used.push(label);return {d:points.map((p,i)=>(i?'L ':'M ')+p.x+' '+p.y).join(' '),points,labelX:label.x,labelY:label.y,unroutable:false};
}
export function qualityTraceRoutes(rects){const labels=[];return Object.fromEntries(qualityTraceEdges.map(e=>[e.id,qualityTraceConnector(rects[e.from],rects[e.to],{rects,labels})]));}
