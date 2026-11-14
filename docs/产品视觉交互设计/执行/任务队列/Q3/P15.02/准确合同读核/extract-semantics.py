from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parent
while not (ROOT/'AGENTS.md').exists():
 if ROOT.parent==ROOT: raise RuntimeError('project root unavailable')
 ROOT=ROOT.parent
O=Path(__file__).parent
def load(p):return json.loads((ROOT/p).read_text())
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def write(n,v):(O/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def node(p,po,x):return {'path':p,'sha256':sha(p),'pointer':po,'node':x}
base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
codes={x['commandCode']for x in load('docs/产品视觉交互设计/领域/模具/MOLD02视觉实现/6准确身份来源与覆盖.json')['actions']}
result=[]
for suffix,key in [('mold492/23准确来源原生规则批准与根final目录492.json','programs'),('mold492/146原职责准确消费者与阶段绑定492.json','rows'),('mold491/模具23批准内容主体实际写集与恢复程序491.json','programs')]:
 p=base+suffix;j=load(p)
 if key not in j: key=next((k for k,v in j.items()if isinstance(v,list)and v and isinstance(v[0],dict)and 'commandCode'in v[0]),None)
 if key:
  result.extend(node(p,f'/{key}/{i}',x)for i,x in enumerate(j[key])if x.get('commandCode')in codes)
write('六动作原生义务与阶段原节点.json',result)
m=load('docs/project-memory/10-当前设计状态.json');p=m['candidate_product_read517']['path'];j=load(p)
page=next((i,x)for i,x in enumerate(j['pages'])if x['pageId']=='MOLD-02')
write('517岗位及公共读取边界.json',{'page':node(p,'/pages/'+str(page[0]),page[1]),'common':{k:node(p,'/'+k,j[k])for k in ['commonRecovery517','commonPermission517','commonOutput517','commonKnowledge517']},'noRuntimeAuthorityFromPage':True})
p=base+'finalReview517/P3-数据库复杂度与技术边界/对象目录最小差异与27宽引用审查517.json';j=load(p)
write('161主体kind准确来源.json',{'entries':[node(p,'/typedRegistrationMap/'+str(i),x)for i,x in enumerate(j['typedRegistrationMap'])if x['subjectKind'].startswith('mold')],'moldCustodySpecificKindExists':any(x['subjectKind']in ['mold_custody_control','mold_custody_transfer','mold_custody_event']for x in j['typedRegistrationMap'])})
p=base+'mold503/模具原始未知复验资源维修事实纠正与139联合准入程序.json';j=load(p)
selected={k:node(p,'/'+k,j[k])for k in ['scope','sourceAndProofOrder','unknownCustodyAndAbsence','correctionAndVersions','transactionsAndProduct','fullRecursiveDocRefClosure','all597SemanticAdoption','runtimeAdmission']}
supp=[]
for p in [str(x.relative_to(ROOT))for x in (ROOT/(base+'mold503/contracts')).glob('*.json')]+['docs/system/新MES系统设计/全波次设计附件/U22岗位页面/custody396/contracts/absenceOfControlEvidence.schema.json','docs/system/新MES系统设计/全波次设计附件/U22岗位页面/custody396/contracts/documentRef.schema.json']:
 if (ROOT/p).exists():supp.append(node(p,'',load(p)))
p=base+'mold503/26引用模具原父槽复验资源与原件精确采用表.json';j=load(p)
selected['binding']= [node(p,'/bindings/'+str(i),x)for i,x in enumerate(j['bindings'])if x.get('commandCode')in codes]
write('503未知保管与补充角色原文.json',{'scope':'503 is an explicit supporting semantic lineage, not a replacement of selected493new five roles or an issued runtime producer','selected':selected,'originalSupplementalSchemas':supp,'notClaimingRecursiveDocRefBodyClosure':True})
catalog=json.loads((O/'schema-catalog.json').read_text());old=catalog['registry']['urn:mrpmes:moldParents493:row.business_subject'];model=load(m['working_model']['path']);current=next(t for t in model['tables']if t['name']=='business_subject')
write('当前161与493来源差额.json',{'selectedSourceModelSHA':catalog['registry']['urn:mrpmes:moldJoint493:source']['properties']['modelSha256'],'currentModel':m['working_model'],'sourceBusinessSubjectNode':{'origin':catalog['origins']['urn:mrpmes:moldParents493:row.business_subject'],'node':old},'currentBusinessSubjectColumns':current['columns'],'sourceNamespaceKey':{'selectedB':'prepare payload sourceNamespace/sourceKey only minLength1, no max','actual161':'mold_custody_transfer.source_event_namespace varchar64 / source_event_key varchar128, trimmed nonempty CHECK','rule':'reject declared oversize candidate boundary or new adopted codec; do not truncate original or silently normalize Schema'},'selectedOriginalSchemaChanged':False,'runtimeCompatibilityProven':False})
paths=['docs/system/新MES系统设计/395-U22保管六动作初始化原结果与MOLD02岗位合同设计.md','docs/system/新MES系统设计/396-U22保管投影V2完整来源与维护开工恢复联合准入设计.md','docs/system/新MES系统设计/397-U22模具全部写入路径旧借还边界与十八动作来源收敛设计.md','docs/system/新MES系统设计/503-模具未知保管维修证据与独立复验联合准入设计.md',base+'mold492/模具153准确来源治理与最终提交合同详细设计.md',base+'mold493new/模具22完整接口原键导入岗位与履历输出联合采用设计.md']
(O/'原技术正文').mkdir(exist_ok=True)
for p in paths:(O/'原技术正文'/Path(p).name).write_bytes((ROOT/p).read_bytes())
write('正文阅读来源与行范围.json',[{'path':p,'sha256':sha(p),'lineRange':[1,len((ROOT/p).read_text().splitlines())]}for p in paths])
live=['docs/产品视觉交互设计/交互原型/src/domains/'+f for f in ['toolingCustody/custodyModel.js','toolingCustody/custodyTime.js','tooling/toolingModel.js','toolingLifecycle/lifecycleModel.js']]
write('现成实现有界定位.json',{'scope':'bounded read-only file inspection; not claiming repository-wide proof of nonexistence','files':[{'path':p,'sha256':sha(p)}for p in live],'observedCustody':'public reducer uses DEMO control/head/transfer keys, names and sourceRead/confirmation flags; no privately owned source/body/schema/receipt registry in this file','existingControlledMoldCustodyProducerLocated':False,'independentApprovalCreated':False,'instanceStarted':False})
print('semantic evidence written')
