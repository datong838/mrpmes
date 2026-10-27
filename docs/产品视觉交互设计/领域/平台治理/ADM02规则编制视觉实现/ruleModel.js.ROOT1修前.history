import catalog from './schemaCatalog.json';import {examples,familyInfo,variantExamples,I,R,referenceName,refCatalog} from './ruleExamples.js';import{canonical,digest}from'./ruleHash.js';import{schemaIssues,putAt,getAt}from'./ruleSchema.js';import{isOffsetDateTime}from'../../shared/calendarTime.js';
export{canonical,digest,familyInfo,referenceName};export const entries=catalog.entries;
export const families=Object.keys(familyInfo);const clone=x=>JSON.parse(JSON.stringify(x));
export const entryOf=c=>entries.find(e=>e.family===c.family&&e.phase===c.mode);
const domains=['qualityObligation','qualityExemptionScope'];const isDomain=f=>domains.includes(f),isTrust=f=>f==='trustGovernance';
const uuid=n=>`ad021000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const dateBasis={credit:'order_confirmed',demand:'event_date',wageSharing:'payroll_period',engineeringSpec:'engineering_effective_at',equivalence:'engineering_effective_at',route_required:'engineering_effective_at'};
function scopeOf(s,f){const o={};for(const[k,z]of Object.entries(s?.properties||{})){
 if('const'in z)o[k]=z.const;else if(z.type==='array')o[k]=k==='legalEntityIds'?[I('华星法人')]:k==='siteIds'?[I('华星一厂')]:[];
 else if(z.type==='null')o[k]=null;else if(z.type==='integer')o[k]=10;
 else if(k==='legalEntityId')o[k]=I('华星法人');else if(k==='siteId')o[k]=I('华星一厂');else if(['startsAt','validFrom'].includes(k))o[k]='2026-11-01T00:00:00.000000Z';else if(['endsAt','validUntil'].includes(k))o[k]='2027-11-01T00:00:00.000000Z';else if(k==='matchingDateBasis')o[k]=dateBasis[f]||'event_date';else if(z.anyOf)o[k]=null;
 }return o;}
function makePayload(e){const f=e.family,p=clone(examples[f]);if(isTrust(f))return p;const s=e.payloadSchema.properties;
 const payload={definition:{id:I(f+'具名规则定义'),expectedVersion:'9'},parameters:p,scope:scopeOf(s.scope,f),sourceEvidenceRevisionIds:[I(f+'企业制度原件')]};
 for(const k of ['parameterFamily','ruleKind'])if(s[k]?.const)payload[k]=s[k].const;
 for(const k of ['profileAdoptionId','profileRevisionId','engineManifestRevisionId','engineAlgorithmRevisionId','simulationAdoptionId'])if(s[k])payload[k]=I(f+'原'+k);
 return payload;
}
function referencePaths(value,path='',out={}){if(typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value))(out[path]??=[]).push(value);else if(Array.isArray(value))value.forEach(v=>referencePaths(v,path+'[]',out));else if(value&&typeof value==='object')Object.entries(value).forEach(([k,v])=>referencePaths(v,path+'/'+k,out));return out;}
function permittedReferences(family,payload){const candidates=[payload];for(const[key,values]of Object.entries(variantExamples)){if(!key.startsWith(family+'.'))continue;const field=key.split('.')[1];for(const value of Object.values(values)){const p=clone(payload);if(field==='payload')candidates.push(value);else{if(field==='parameters'||field==='calculationKind')p.parameters=clone(value);else if(field==='noticeTolerance')p.parameters.commitmentTolerance.noticeTolerance=clone(value);else if(field==='requiredInspectionScope')p.parameters.entries[0].requiredInspectionScope=clone(value);else Object.assign(p.parameters,clone(value));candidates.push(p);}}}const out={};for(const p of candidates)for(const[path,ids]of Object.entries(referencePaths(p)))out[path]=[...new Set([...(out[path]||[]),...ids])];return out;}
function authoredBody(family,payload,source,origin,businessDate,receiptId){return isTrust(family)||isDomain(family)?{body:payload,businessDate:businessDate}:{parameterFamily:family,definitionId:payload.definition.id,profileAdoptionId:payload.profileAdoptionId,...(family==='shipmentPolicy'?{engineAlgorithmRevisionId:payload.engineAlgorithmRevisionId,simulationAdoptionId:payload.simulationAdoptionId}:{engineManifestRevisionId:payload.engineManifestRevisionId}),parameters:payload.parameters,scope:payload.scope,sourceEvidenceRevisionIds:payload.sourceEvidenceRevisionIds,origin,schemaVersion:family==='shipmentPolicy'?'mes.policy.authoring.body.design.436.1':family==='engineeringSpec'?'native.authoring-body.customer.3':'native.authoring-body.2',contentSchemaRevisionId:source.contentSchemaId,lastAuthoringCommandRevisionId:source.commandId,lastAuthoringReceiptId:receiptId,requestBusinessDate:businessDate,baselineRevision:payload.baselineRevision||null};}
function initialCase(e,index){const payload=makePayload(e),revising=e.phase==='reviseDraft';const target=revising?{id:uuid(index*100+1),version:'8',revisionId:uuid(index*100+2),controlId:uuid(index*100+3),controlVersion:'5',revisionNo:3,phase:isDomain(e.family)||isTrust(e.family)?'draft':'validated',activeApproval:false,body:clone(payload),contentDigest:digest(payload),origin:isDomain(e.family)||isTrust(e.family)?null:{kind:'direct_native',sourceCommandRevisionId:I(e.family+'原出生合同版'),sourceRequestSchemaId:I(e.family+'原出生结构版'),creationReceiptId:uuid(index*100+4)},oldReports:[{name:'此前核查原记录',id:uuid(index*100+5),currentUsable:true}]}:null;
 const source={complete:true,authority:true,definitionVersion:'9',definitionId:payload.definition?.id||null,adoption:payload.profileAdoptionId||payload.profileRevisionId||null,profileEnabled:true,kind:familyInfo[e.family][4],allowedRuleKinds:familyInfo[e.family][4]?[familyInfo[e.family][4]]:[],dateBasis:payload.scope?.matchingDateBasis||null,unit:I('千克计量单位'),scopeLegal:I('华星法人'),scopeSite:I('华星一厂'),contentSchemaId:I(e.family+'原正文Schema'),commandId:I(e.family+e.phase+'原合同版'),requestSchemaId:I(e.family+e.phase+'原请求结构'),qualifiedReferenceBindings:permittedReferences(e.family,payload),enabledCurrencies:['CNY'],nativeSequenceNextRevisionNo:4,view:'华星一厂具名编制来源',actor:'企业规则编制 · 陈博',readAt:'2026-10-26T09:00:00.000000Z'};
 if(target){target.archivedIntent=authoredBody(e.family,payload,source,target.origin,'2026-10-25',uuid(index*100+4));target.contentDigest=digest(target.archivedIntent);}
 return {key:e.av,family:e.family,mode:e.phase,payload,template:clone(payload),target,source,originalSource:clone(source),published:{name:familyInfo[e.family][0]+'既存正式参考',state:'released',body:clone(payload),bindingId:uuid(index*100+6)},businessDate:'2026-10-26',reason:'按华星一厂制度拟定下一版参数，仅保存草稿。',sourceRead:false,ack:false,error:'',notice:'',history:[],priorBodies:[],scenario:'normal',unknown:null,seed:index+1};}
const BASE=Object.fromEntries(entries.map((e,i)=>[e.av,initialCase(e,i+1)]));
// Source metadata are independent named synthetic records; no UI control registers a capability or issues authority.
export function initialRuleState(){return{selected:entries[0].av,cases:clone(BASE),query:'',group:'all',routeOpen:true,panel:null};}
export const current=s=>s.cases[s.selected];
function authorPayload(c){const p=clone(c.payload),t=c.target;if(c.mode==='reviseDraft'){
 if(isTrust(c.family)){p.draft={id:t.id,expectedVersion:t.version};p.contentDigest=t.contentDigest;}
 else if(isDomain(c.family)){p.draft={id:t.id,expectedVersion:t.version};p.previousDraftRevisionId=t.revisionId;}
 else{p.ruleRevision={id:t.id,expectedVersion:t.version};p.ruleControl={id:t.controlId,expectedVersion:t.controlVersion};}
 }return p;}
export function request(c){const e=entryOf(c),s=e.requestSchema,key=`华星-${c.family}-${c.seed}-${c.history.length+1}`,payload=authorPayload(c);if(c.family==='shipmentPolicy'){const bs=s.properties.business;return{schemaVersion:s.properties.schemaVersion.const,actionVariantKey:e.av,commandCode:e.command,business:{schemaVersion:bs.properties.schemaVersion.const,businessDate:c.businessDate,reason:c.reason,payload},idempotencyKey:key};}
 return{schemaVersion:s.properties.schemaVersion.const,idempotencyKey:key,businessDate:c.businessDate,reason:c.reason,payload};}
export function parameterSchema(c){return entryOf(c).parameterSchema;}
function shapeErrors(c){return schemaIssues(entryOf(c).requestSchema,request(c));}
export function validate(c){
 if(c.unknown)return'原保存结果未知，请保留原键核原回执，不换键再新建规则。';
 if(!c.source.authority)return'当前编制权限未获准或已撤销，请由有权编制岗接续；历史报告不能代本次授权。';
 if(!c.source.complete)return'本族原定义、采纳或制度来源未齐，不能用空集合或同名另一族代替。';
 if(!c.source.profileEnabled)return'本族固定能力或其当前许可不可用；不能换宽松旧合同编制。';
 if(c.mode==='createDraft'&&c.target)return'本任务已保存草稿，请继续修订该稿，不重复出生。';
 if(c.mode==='reviseDraft'&&(!c.target||!['draft','validated','returned','withdrawn','rejected'].includes(c.target.phase)||c.target.activeApproval))return'原稿处于冻结或活动审批阶段，不能就地修改；请回原治理流程处理。';
 if(c.mode==='reviseDraft'&&[c.target?.version,...(!isDomain(c.family)&&!isTrust(c.family)?[c.target?.controlVersion]:[])].some(v=>/^[1-9]\d*$/.test(v||'')&&BigInt(v)>=9223372036854775807n))return'原并发版本已到数据库整数上界，不能越界或自动舍入保存。';
 if(c.scenario==='stale')return'原规则或控制版本已变化，请先核当前原件与差异，不覆盖新稿。';
 if(c.payload.definition&&(c.payload.definition.id!==c.source.definitionId||c.payload.definition.expectedVersion!==c.source.definitionVersion))return'本次定义及读取版本与原具名来源不同，不能只改版本号继续。';
 if(c.payload.definition&&!(c.source.allowedRuleKinds||[]).includes(c.source.kind))return'定义大类与固定采纳允许集合不匹配，不按族名称猜大类。';
 if(Object.entries(referencePaths(c.payload)).some(([path,ids])=>ids.some(id=>!c.source.qualifiedReferenceBindings[path]?.includes(id))))return'所引原件未在本任务具名来源中核准，请补齐准确来源，不能只填有效身份编号。';
 const issues=shapeErrors(c);if(issues.length)return{path:issues[0].path,code:issues[0].code};
 const p=c.payload.parameters||c.payload;let badCurrency=false;function currencies(v){if(v&&typeof v==='object')for(const[k,x]of Object.entries(v)){if(k==='currencyCode'&&!c.source.enabledCurrencies.includes(x))badCurrency=true;currencies(x);}}currencies(p);if(badCurrency)return'本次币种尚无已启用来源，不按代码格式或页面语言推断货币资格。';
 const scope=c.payload.scope;if(scope){
  const from=scope.validFrom||scope.startsAt,to=scope.validUntil??scope.endsAt;if(isOffsetDateTime(from)&&to!==null&&to!==undefined&&isOffsetDateTime(to)&&Date.parse(to)<=Date.parse(from))return'生效结束必须晚于开始；范围是半开窗口，到期不含终点。';
  if(scope.matchingDateBasis&&scope.matchingDateBasis!==c.source.dateBasis)return'选版日期依据固定于该定义，不能自行挑更宽日期；请选准确来源。';
  if(scope.siteIds?.some(id=>id!==c.source.scopeSite)||scope.siteId&&scope.siteId!==c.source.scopeSite)return'工厂范围超出本次具名权源，请回原范围办理。';
  if(scope.legalEntityIds?.some(id=>id!==c.source.scopeLegal)||scope.legalEntityId&&scope.legalEntityId!==c.source.scopeLegal)return'法人范围超出本次有权来源，不能跨主体编制。';
 }
 let positiveIssue=false;function positives(n,v){if(!v)return;if(n.description?.includes('严格大于0')&&typeof v==='string'&&/^0(?:\.0+)?$/.test(v))positiveIssue=true;if(n.properties)for(const[k,z]of Object.entries(n.properties))positives(z,v[k]);if(n.items&&Array.isArray(v))v.forEach(x=>positives(n.items,x));}
 positives(parameterSchema(c),p);if(positiveIssue)return'数量、最小单位或倍率必须严格大于0，不能把缺源或无上限填成零。';
 if(c.family==='equivalence'&&/^0(?:\.0+)?$/.test(p.quantityRatio))return'等价量比必须为正，不能零换算。';
 if(c.family==='interestCommission'&&p.calculationKind==='commission'&&c.source.kind!=='commission')return'当前具名定义是计息大类；提成须选择其自己的定义和固定采纳，不能只换参数分支。';
 if(c.family==='sampling_sharing'&&p.sharingMode==='compatible_shared'&&!['methodRevisionId','batchId','uomId','timeWindowKey','destructive'].every(x=>p.requiredEqual.includes(x)))return'相容共享仍须核方法、批次、单位、时窗与破坏性；企业选择不能关闭必需维度。';
 if(c.family==='engineeringSpec'&&p.requiredDefinitionRevisionIds.some(id=>p.optionalDefinitionRevisionIds.includes(id)))return'同一定义修订不能同时列必填和可选，请核完整成员。';
 return '';
}
export function frame(c){return digest({mode:c.mode,payload:c.payload,target:c.target,source:c.source,businessDate:c.businessDate,reason:c.reason});}
function stampResult(c,input){const e=entryOf(c),s=e.responseSchema,old=c.target,version=old?String(BigInt(old.version)+1n):'1',control=old?String(BigInt(old.controlVersion)+1n):'1',base=c.seed*1000000+c.history.length*10000,id=old?.id||uuid(base+1),controlId=old?.controlId||uuid(base+2),revisionId=uuid(base+3),receiptId=uuid(base+4),payload=clone(c.payload),origin=old?.origin||{kind:'direct_native',sourceCommandRevisionId:c.source.commandId,sourceRequestSchemaId:c.source.requestSchemaId,creationReceiptId:receiptId};
 const whole=authoredBody(c.family,payload,c.source,origin,c.businessDate,receiptId);
 let result,affected;
 if(isTrust(c.family)){result={draftId:id,draftVersion:version,draftRevisionId:revisionId,contentDigest:digest(whole),draftType:'rule.trustGovernance',state:'draft'};affected=[{objectType:'domain_draft',objectId:id,revisionRef:{kind:'cas',committedVersion:version}}];}
 else if(isDomain(c.family)){result={draftId:id,draftRevisionId:revisionId,version,definitionId:payload.definition.id,contentDigest:digest(whole),schemaRevisionId:I(c.family+'原正文Schema'),ruleKind:payload.ruleKind};affected=[{objectType:'domain_draft',objectId:id,committedVersion:version}];}
 else{result={ruleRevisionId:id,ruleVersion:version,ruleControlId:controlId,controlVersion:control,revisionNo:old?.revisionNo||c.source.nativeSequenceNextRevisionNo,definitionId:payload.definition.id,profileAdoptionId:payload.profileAdoptionId,parameterFamily:c.family,ruleKind:c.source.kind,contentDigest:digest(whole),scopeDigest:digest(payload.scope),state:'draft'};for(const[k,z]of Object.entries(s.properties.result.properties))if('const'in z)result[k]=z.const;affected=[{objectType:'business_rule_revision',objectId:id,revisionRef:{kind:'cas',committedVersion:version}},{objectType:'rule_revision_control',objectId:controlId,revisionRef:{kind:'cas',committedVersion:control}}];}
 const receipt={receiptId,commandCode:e.command,idempotencyKey:input.idempotencyKey,completedAt:'2026-10-26T09:30:00.000000Z',replayed:false};for(const[k,z]of Object.entries(s.properties.receipt.properties))if('const'in z)receipt[k]=z.const;
 if(c.family==='shipmentPolicy'){receipt.requestSchemaRevisionId=I(c.family+'原逻辑Schema');receipt.requestDigest=digest(input);}else receipt.affectedObjects=affected;
 const response={status:'completed',receipt,result};for(const[k,z]of Object.entries(s.properties))if('const'in z)response[k]=z.const;
 return{response,target:{id,version,revisionId,controlId,controlVersion:control,revisionNo:result.revisionNo||null,phase:'draft',activeApproval:false,body:payload,archivedIntent:whole,contentDigest:result.contentDigest,origin,oldReports:(old?.oldReports||[]).map(r=>({...r,currentUsable:false}))},whole};}
export function ruleReducer(s,a){
 if(a.type==='mount')return{...s,panel:null,cases:Object.fromEntries(Object.entries(s.cases).map(([k,c])=>[k,{...c,sourceRead:false,ack:false,error:''}]))};
 if(a.type==='select'&&s.cases[a.key])return{...s,selected:a.key,panel:null,cases:{...s.cases,[a.key]:{...s.cases[a.key],sourceRead:false,ack:false,error:''}}};
 if(a.type==='query')return{...s,query:String(a.value).slice(0,80)};if(a.type==='group')return{...s,group:a.value};if(a.type==='route')return{...s,routeOpen:!s.routeOpen};if(a.type==='close')return{...s,panel:null};
 const c=clone(current(s)),put=()=>({...s,cases:{...s.cases,[s.selected]:c}}),clear=()=>{c.ack=false;c.sourceRead=false;c.error='';};
 if(a.type==='edit'){putAt(c.payload,a.path,clone(a.value));clear();return{...put(),panel:null};}
 if(a.type==='header'&&['businessDate','reason'].includes(a.key)){c[a.key]=a.value;clear();return{...put(),panel:null};}
 if(a.type==='variant'){const id=c.family+'.'+a.field,example=variantExamples[id]?.[a.value];if(example){if(a.field==='payload')c.payload=clone(example);else if(a.field==='parameters')c.payload.parameters=clone(example);else if(a.field==='noticeTolerance')c.payload.parameters.commitmentTolerance.noticeTolerance=clone(example);else if(a.field==='requiredInspectionScope')putAt(c.payload,a.path,clone(example));else if(a.field==='calculationKind')c.payload.parameters=clone(example);else{const p=c.payload.parameters;if(a.field==='limitKind'){delete p.maximumQuantity;delete p.maximumAmount;delete p.currencyCode;}if(a.field==='lifeMeasure'){delete p.maximumMassKg;delete p.maximumCycles;}if(a.field==='sharing')delete p.weightPolicyRevision;Object.assign(p,clone(example));}}clear();return{...put(),panel:null};}
 if(a.type==='source')return{...s,panel:{kind:'source'}};if(a.type==='read'){c.sourceRead=true;return{...put(),panel:null};}if(a.type==='ack'){c.ack=!!a.value;return put();}
 if(a.type==='history')return{...s,panel:{kind:'history',index:a.index}};
 if(a.type==='editSaved'&&c.target){c.mode='reviseDraft';c.source.commandId=I(c.family+'reviseDraft原合同版');c.source.requestSchemaId=I(c.family+'reviseDraft原请求结构');c.originalSource.commandId=c.source.commandId;c.originalSource.requestSchemaId=c.source.requestSchemaId;c.payload=clone(c.target.body);clear();return{...put(),panel:null};}
 if(a.type==='scenario'){
  c.scenario=a.value;c.source=clone(c.originalSource);c.unknown=null;
  if(a.value==='stale')c.source.observedDefinitionVersion='10';
  if(a.value==='missing')c.source.complete=false;if(a.value==='revoked')c.source.authority=false;if(a.value==='disabled')c.source.profileEnabled=false;if(a.value==='unknown')c.unknown={key:`华星-${c.family}-原保存尝试`,intentDigest:digest(c.payload),note:'尚未核原结果；不重复出生或改写原键。'};
  clear();return{...put(),panel:null};
 }
 if(a.type==='queryOriginal'){c.notice='本原型仅保留原键与原意图，尚未连接原回执查询；不假判成功、失败或重发。';return put();}
 if(a.type==='open'){const issue=validate(c);if(issue){c.error=issue;return put();}if(!c.sourceRead){c.error='请先查阅本轮具名定义、采纳和制度来源；查阅不是批准。';return put();}c.ack=false;return{...put(),panel:{kind:'confirm',frame:frame(c)}};}
 if(a.type!=='save')return s;const issue=validate(c);if(issue){c.error=issue;return{...put(),panel:null};}if(!c.sourceRead||!c.ack||s.panel?.frame!==frame(c)){c.error='本轮输入或查阅已变化，请重新核对；旧确认不授动作。';return{...put(),panel:null};}
 const input=request(c),entry=stampResult(c,input);if(c.target)c.priorBodies.push(clone(c.target));c.history.push({command:entryOf(c).command,input,response:entry.response,previous:clone(c.target),archivedIntent:entry.whole});c.target=entry.target;clear();c.notice='草稿已保存；已发布规则与原业务事实不变，当前旧报告不再作为新稿可用资格。';return{...put(),panel:{kind:'result'}};
}
