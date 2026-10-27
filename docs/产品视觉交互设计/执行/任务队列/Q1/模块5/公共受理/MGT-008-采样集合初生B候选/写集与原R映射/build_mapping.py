# coding: utf-8
"""Offline assignment PLAN, not SQL/raw rows/writer/issued response. Stdlib only."""
import json, hashlib, uuid, copy, sys, re
from pathlib import Path
P=Path(__file__).resolve().parent
R=next(p for p in P.parents if (p/'HANDOFF.md').is_file())
Q='docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/'
S='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/'
U='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
MP='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
cache={};pins={};checks=[]
def load(p):
 if p not in cache:
  b=(R/p).read_bytes();pins[p]=hashlib.sha256(b).hexdigest();cache[p]=json.loads(b) if p.endswith('.json') else b.decode()
 return cache[p]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'passed':True})
def at(v,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
def unknown(reason):return {'unresolved':reason,'mayExecute':False}
def is_unknown(x):return isinstance(x,dict) and 'unresolved'in x
f=load(Q+'跨模块对接/M2-record固定输入与原件.json');b=f['B'];body=b['business']['business']['payload'];src=f['source'];tpl=src['resolved']['recordContentTemplates']
load(Q+'跨模块对接/QLT02-COLLECTION-CREATED-ORIGIN-01.md')
load('docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1采样集合初生决议/04-根候选方向裁定.md')
for p in ['251-U21采样方法实物集合观察固定内容与摘要规范.md','258-U21标准方法绑定两回执模型与采样内容来源角色整合.md','266-U21现场采样物理尝试样件保管复测与结果消费详细方案.md','267-U21样件生命周期十三实体逐件效果与真实控制桥整合.md','268-U21物理来源全字段封闭内容与实际检测人未知设计.md','269-U21采样物理尝试与样件处置十一公开契约设计.md']:
 load('docs/system/新MES系统设计/'+p)
for p in ['181-U21采样固定内容字段包含排除与原时点定位.md','199-U21采样公开字段回执原子边界与全目标禁止导入.md']:load('docs/dbmodule/新MES数据库模型方案/'+p)
load('docs/system/新MES系统设计/231-U21参数清单质量来源判定采样完整内容规范.md')
sortManifest=load(S+'content-codecs/固定内容签发候选目录.json')
load(S+'标准方法两回执模型与角色整合候选目录.json')
for p in ['boundary509/五Schema装配防重摘要与单领域工作单元程序.json','boundary509/纯业务当前原生重投影与直接请求私有字段去向.json','snapshot427/逻辑原键纯意图完整响应与实际结果无环装配程序.json','snapshot427/141真实快照列约束与五角色保存身份映射.json']:load(U+p)
m=load(MP);tables={t['name']:(i,t)for i,t in enumerate(m['tables'])};ck('selected161 exact SHA',pins[MP]=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63')
enc=load(Q+'合同读源/encoding-contracts.json')[0];cat=load(Q+'合同读源/schema-catalog.json');trace=load(Q+'合同读源/来源追踪.json');reg=cat['registry'];av=b['actionVariantKey'];recordTrace=trace['rows'][0]
ck('exact record Unit AV and command',enc['unit']=='UNIT515-bdbc8604f831ff3a861ecc0a' and enc['av']==av=='AV458-fa03e581bdc03e43b8ed' and enc['command']==b['commandCode']=='quality.samplingCollection.record')
for meta in trace['pins'].values():
 load(meta['path']);ck('trace original pin '+meta['path'],pins[meta['path']]==meta['sha256'])
# Traverse only this command's original Schema closure, parse each original once.
visited=set();resources={}
def visit(ref,base=''):
 u,_,frag=ref.partition('#');u=u or base;key=u+'#'+frag
 if key in visited:return
 visited.add(key);meta=cat['sources'][u];original=at(load(meta['path']),meta['pointer']);ck('original pin '+key,pins[meta['path']]==meta['sha256']);target=at(original,frag) if frag else original
 ck('retained node '+key,at(reg[u],frag)==target if frag else {k:v for k,v in reg[u].items()if k!='$defs'}=={k:v for k,v in original.items()if k!='$defs'})
 resources[key]={'uri':u,'fragment':frag,'source':meta,'node':target if frag else {k:v for k,v in original.items()if k!='$defs'}}
 def scan(x):
  if isinstance(x,dict):
   if '$ref'in x:visit(x['$ref'],u)
   for k,v in x.items():
    if k!='$defs':scan(v)
  elif isinstance(x,list):
   for v in x:scan(v)
 scan(target)
for role in ['logical','response','event']:visit('urn:mrpmes:envelope428:'+role+'-'+av)
for p in ['content-codecs/collection.content2.schema.json','content-codecs/group.content.schema.json','physical-lifecycle-design/roles/piece_event.details.schema.json','physical-lifecycle-design/roles/quality_sample_piece_event.source84.schema.json','physical-lifecycle-design/roles/quality_sample_piece_control.source84.schema.json','physical-lifecycle-design/roles/quality_sampling_collection_control.source84.schema.json','physical-lifecycle-design/roles/quality_sampling_collection_resolution.source84.schema.json']:load(S+p)
ck('M2 payload exactly source body',body==src['body'])
ck('M2 is explicitly non-runtime',f['actualR'] is None and f['domainWrites'] is False and src['sourceGuardAndBodyAdoptionComplete'] is False)
byteObjects=[]
def verify_bytes(x,path=''):
 if isinstance(x,dict):
  if all(k in x for k in ['body','bodyBytes','bodyDigest']):
   ok=json.loads(x['bodyBytes'])==x['body'] and hashlib.sha256(x['bodyBytes'].encode()).hexdigest()==x['bodyDigest'];ck('M2 actual supplied bytes/digest '+path,ok);byteObjects.append({'pointer':path,'sha256':x['bodyDigest'],'utf8ByteLength':len(x['bodyBytes'].encode())})
  for k,v in x.items():verify_bytes(v,path+'/'+k)
 elif isinstance(x,list):
  for i,v in enumerate(x):verify_bytes(v,path+'/'+str(i))
verify_bytes(f)
# These IDs are local teaching IDs only. They are never issuer/database evidence.
ns=uuid.UUID('a266e6cb-1cfb-5f6b-a9c3-4c3c99491808')
def ident(k):return str(uuid.uuid5(ns,'MGT008.assignment.local.1/'+pins[Q+'跨模块对接/M2-record固定输入与原件.json']+'/'+k))
tenant=b['business']['tenantId'];actor=b['business']['actorId'];inspection=body['inspection']['id'];cid=ident('collection');cc=ident('collection-control');cr=ident('collection-created');receipt=ident('receipt');snap=ident('snapshot');binding=ident('execution-binding');outbox=ident('outbox');lot=src['input']['body']['lotId']
audit=unknown('actual server recording time; observedAt is NOT completedAt/commit time')
completed=unknown('actual receipt completed_at UTC six microseconds, not M2 observedAt')
rows=[];by={}
def row(table,key,values,origin):
 i,t=tables[table];names=[c['name']for c in t['columns']];ck('no invented column '+key,set(values)<=set(names));v={}
 for c in t['columns']:
  n=c['name']
  if n in values:v[n]=values[n]
  elif n=='id':v[n]=ident(key)
  elif n=='tenant_id':v[n]=tenant
  elif n in ['created_at','updated_at']:v[n]=copy.deepcopy(audit)
  elif n=='created_by':v[n]=actor
  else:v[n]=unknown('no proved assignment for '+table+'.'+n+'; no implicit NULL/default')
 rec={'table':table,'modelPointer':'/tables/'+str(i),'key':key,'operation':'insert_candidate_only','assignmentPlan':v,'valueOrigins':origin,'notRawRow':True,'actualWrite':False};rows.append(rec);by[key]=rec
 return v
common={'collection_id':cid,'inspection_id':inspection};rids={x['criterionSourceId']:ident('requirement/'+x['criterionSourceId'])for x in body['requirements']};gids={x['key']:ident('group/'+x['key'])for x in tpl['groups']};pids={x['clientPieceKey']:ident('piece/'+x['clientPieceKey'])for x in body['pieces']};pcids={k:ident('piece-control/'+k)for k in pids};peids={k:ident('piece-created/'+k)for k in pids}
collection=row('quality_sampling_collection','collection',{'id':cid,'inspection_id':inspection,'lot_id':lot,'plan_revision_id':body['planRevisionId'],'source_input_revision_id':body['sourceInputRevisionId'],'schema_revision_id':unknown('registered collection.content.2 Schema UUID; input schema UUID is a DIFFERENT role'),'collected_at':body['collectedAt'],'actual_collector_id':body['actualCollectorId'],'source_system':body['sourceSystem'],'source_key':body['sourceKey'],'receipt_id':receipt,'content_digest':unknown('full collection.content.2 canonical bytes after all actual IDs/Schema and complete parents; no public body digest substitution'),'source_input_receipt_id':src['input']['receiptId']},{'B':'/B/business/business/payload','lot':'/source/input/body/lotId','originalReceipt':'/source/input/receiptId'})
collectionCtl=row('quality_sampling_collection_control','collection-control',{'id':cc,**common,'version':'1','status':'active','current_resolution_id':cr,'formal_subject_id':ident('subject/collection-control'),'formal_subject_kind':'quality_sampling_collection_control'},{'branch':'04 ordinary created, genuine birth version not fixed identity CAS'})
collector=src['originals'][-1]['body']['actors']['collector'];ck('candidate collector mapping matches, not issuer proof',collector['accountId']==actor and collector['employeeId']==body['actualCollectorId'])
resolution=row('quality_sampling_collection_resolution','collection-created',{'id':cr,**common,'control_id':cc,'before_version':'0','after_version':'1','before_status':None,'after_status':'active','action':'created','impact_snapshot_id':None,'approval_binding_id':None,'source_input_revision_id':body['sourceInputRevisionId'],'receipt_id':receipt,'occurred_at':unknown('actual created resolution event time; do not silently use sampling or observation time'),'actual_operator_id':collector['employeeId'],'reason':b['business']['business']['reason'],'previous_resolution_id':None},{'ordinaryTwoNulls':'04 new local branch ONLY; current161 NOT NULL remains','operator':'/source/originals/4/body/actors/collector/employeeId; independently authenticate in real writer'})
camel=lambda n:re.sub('_([a-z])',lambda m:m[1].upper(),n)
requirements=[];groups=[];pieces=[];uses=[];reqMappings=[];pieceMappings=[]
for ti,t in enumerate(tpl['requirements']):
 s=t['criterionSourceId'];inputR=next(x for x in body['requirements']if x['criterionSourceId']==s);gid=gids[t['plannedGroupKey']];vals={'id':rids[s],**common,'lot_id':lot,'group_id':gid}
 for col in tables['quality_sampling_requirement'][1]['columns']:
  n=col['name'];k=camel(n)
  if k in t:vals[n]=t[k]
 vals['method_control_observed_version']=t['methodControlObservedVersion']
 rr=row('quality_sampling_requirement','requirement/'+s,vals,{'template':'/source/resolved/recordContentTemplates/requirements/'+str(ti),'selected':'/B/business/business/payload/requirements/'+str(body['requirements'].index(inputR))});requirements.append(rr)
 mapping={'criterionSourceId':s,'methodBindingId':inputR['methodBindingId'],'requirementId':rids[s],'groupId':gid,'uses':[]}
 for no,key in enumerate(inputR['samplePieceKeys'],1):
  useid=ident('use/'+s+'/'+key);ur=row('quality_sample_use','use/'+s+'/'+key,{'id':useid,**common,'requirement_id':rids[s],'group_id':gid,'piece_id':pids[key],'requirement_sample_no':no},{'sourceRequirement':s,'sourcePieceKey':key,'ordinalRule':'candidate writer assigns actual per-requirement sample ordinal from this fixed explicit key list, not global pieceNo'});uses.append(ur);mapping['uses'].append({'clientPieceKey':key,'sampleUseId':useid,'requirementSampleNo':no})
 reqMappings.append(mapping)
for gi,g in enumerate(tpl['groups']):
 vals={'id':gids[g['key']],**common,'lot_id':lot,'content_digest':unknown('full group content/requirementIds/pieceIds canonical SHA; not client compatibility_digest')}
 for c in tables['quality_sample_group'][1]['columns']:
  k=camel(c['name'])
  if k in g:vals[c['name']]=g[k]
 gr=row('quality_sample_group','group/'+g['key'],vals,{'template':'/source/resolved/recordContentTemplates/groups/'+str(gi)});groups.append(gr)
for pi,piece in enumerate(body['pieces']):
 key=piece['clientPieceKey'];g=next(g for g in tpl['groups']if key in g['pieceKeys']);gid=gids[g['key']];no=g['pieceKeys'].index(key)+1;pid=pids[key];pc=pcids[key];pe=peids[key];custody=piece['custody'];ck('fixed custody is confirmed_storage '+key,custody['kind']=='confirmed_storage')
 pr=row('quality_sample_piece','piece/'+key,{'id':pid,**common,'lot_id':lot,'group_id':gid,'piece_no':no,'sample_code':piece['sampleCode'],'collected_at':piece['collectedAt'],'collected_by_id':piece['collectedById']},{'piece':'/B/business/business/payload/pieces/'+str(pi),'pieceNo':'candidate fixed group key order, unrelated requirement sample ordinal'});pieces.append(pr)
 ctl=row('quality_sample_piece_control','piece-control/'+key,{'id':pc,**common,'piece_id':pid,'lifecycle_version':'1','physical_status':'available','custody_status':'in_storage','handling_policy_revision_id':piece['handlingPolicyRevisionId'],'active_attempt_id':None,'keeper_id':custody['keeperId'],'storage_location_id':custody['storageLocationId'],'retention_until':src['resolved']['retentionByPiece'][key],'completed_physical_attempts':0,'current_event_id':pe,'formal_subject_id':ident('subject/piece-control/'+key),'formal_subject_kind':'quality_sample_piece_control'},{'custody':'confirmed evidence must be read, UUID alone insufficient','retention':'/source/resolved/retentionByPiece/'+key+'; source policy/time must be independently rechecked'})
 details={'schemaVersion':'quality.sample-piece.event-details.1','action':'created','handlingPolicyRevisionId':piece['handlingPolicyRevisionId'],'keeperId':custody['keeperId'],'storageLocationId':custody['storageLocationId'],'sourceInputRevisionId':custody['handoverInputRevisionId'],'retentionUntil':ctl['retention_until']}
 row('quality_sample_piece_event','piece-created/'+key,{'id':pe,**common,'piece_id':pid,'control_id':pc,'action':'created','before_version':'0','after_version':'1','before_physical_status':None,'after_physical_status':'available','before_custody_status':None,'after_custody_status':'in_storage','attempt_id':None,'source_input_revision_id':custody['handoverInputRevisionId'],'actual_operator_id':unknown('actual created/custody event operator from handover original, cannot silently copy collector/created_by'),'occurred_at':unknown('actual created/custody event time from original handover; not automatic collectedAt'),'approval_binding_id':None,'receipt_id':receipt,'typed_details':details,'content_digest':unknown('piece event digest exact canonical role/preimage not established by generic jsonb/source mirror'),'attempt_piece_id':None,'piece_outcome_id':None,'previous_event_id':None},{'createdDetails':'original piece_event.details oneOf/0 closed; proposed original source is that piece handoverInput','mappingStatus':'candidate producer choice; all five original handover rows still required, no issuer proof'})
 pieceMappings.append({'clientPieceKey':key,'pieceId':pid,'groupId':gid,'pieceNo':no,'controlId':pc,'controlVersion':'1'})
for key,control in [('collection-control',collectionCtl)]+[('piece-control/'+k,by['piece-control/'+k]['assignmentPlan'])for k in pids]:
 row('business_subject','subject/'+key,{'id':control['formal_subject_id'],'row_version':'1','subject_kind':control['formal_subject_kind'],'object_id':control['id']},{'strongBridge':'tenant/formal_subject_id/formal_subject_kind/control.id -> tenant/id/subject_kind/object_id, never collection/piece fixed id'})
resultBody={'collection':{'collectionId':cid,'controlId':cc,'version':'1','status':'active'},'originInputRevisionId':body['sourceInputRevisionId'],'originInputReceiptId':src['input']['receiptId'],'contentDigest':collection['content_digest'],'requirements':reqMappings,'pieces':pieceMappings}
affected=[{'objectType':'quality_sampling_collection_control','objectId':cc,'revisionRef':{'kind':'cas','committedVersion':'1'}}]+[{'objectType':'quality_sample_piece_control','objectId':pcids[k],'revisionRef':{'kind':'cas','committedVersion':'1'}}for k in pids]
docref=lambda role:{'id':unknown(role+' actual document revision ID'),'contentSchemaRevisionId':unknown(role+' registered exact Schema UUID'),'contentDigest':unknown(role+' actual canonical bytes SHA')}
native={'status':'completed','receipt':{'receiptId':receipt,'commandCode':b['commandCode'],'idempotencyKey':b['idempotencyKey'],'resultKind':'sampling_collection_recorded','completedAt':completed,'replayed':False,'affectedObjects':affected},'result':resultBody}
sourceUsed=docref('sourceUsed actual post-effect frozen source/guard and input identities; no future response hash')
domain={k:v['const']for k,v in enc['domainResponseSchema']['properties'].items()if 'const'in v};domain.update({'tenantId':tenant,'actorId':actor,'nativeResult':{'schemaVersion':'u22-operations437.b2c33bcb.1','commandCode':b['commandCode'],'profileCode':'quality.samplingCollection.record--b2c33bcb','nativeResponse':native,'sourceUsed':sourceUsed,'effectDecision':'allowed_domain_effect','diagnostic':None},'sourceUsed':sourceUsed,'effectReceipt':{'kind':'committed_domain_effect','actualReceiptId':receipt,'actualResultSnapshotId':unknown('exact provider binding of conceptual actualResultSnapshotId: candidate 641 identity must be explicitly adopted; no blind equivalence to 848/document ID')},'native137RoleBindings':docref('actual published native role bindings')})
fullR={'schemaVersion':'mes.command-response.design.428.1','actionVariantKey':av,'status':'completed','receipt':{'receiptId':receipt,'commandCode':b['commandCode'],'idempotencyKey':b['idempotencyKey'],'requestSchemaVersion':b['schemaVersion'],'requestSchemaRevisionId':unknown('registered exact logical request Schema UUID'),'requestSchemaUri':enc['logicalSchema']['$id'],'requestDigest':unknown('mes.command-envelope.1 full L SHA; not source.bodyDigest'),'completedAt':completed,'replayed':False,'commandOutcome':'posted'},'result':domain}
row('command_receipt','receipt',{'id':receipt,'row_version':'1','command_code':b['commandCode'],'idempotency_key':b['idempotencyKey'],'payload_digest':fullR['receipt']['requestDigest'],'actor_id':actor,'outcome':'posted','completed_at':completed},{'oneReceipt':'single dispatcher transaction only, not old endpoint plus new receipt'})
row('command_receipt_snapshot','snapshot',{'id':snap,'receipt_id':receipt,'command_revision_id':unknown('registered actual command revision UUID'),'command_code':b['commandCode'],'idempotency_key':b['idempotencyKey'],'payload_digest':fullR['receipt']['requestDigest'],'actor_id':actor,'receipt_outcome':'posted','completed_at':completed,'request_schema_id':fullR['receipt']['requestSchemaRevisionId'],'response_schema_id':unknown('registered full R Schema UUID'),'canonicalization_code':'mes.command-envelope.1','request_json':b,'response_json':fullR,'response_digest':unknown('full initial R canonical SHA after actual provider refs, NOT native result only')},{'input':'full B/L includes original key','output':'full original R first replayed=false, never current reconstructed result'})
row('command_execution_binding','execution-binding',{'id':binding,'receipt_id':receipt,'actor_id':actor,'payload_digest':fullR['receipt']['requestDigest'],'command_revision_id':by['snapshot']['assignmentPlan']['command_revision_id'],'canonicalization_code':'mes.execution-context.1'},{'obligation':'actual transport/private input absent in fixed M2 file, all remaining original columns explicitly unresolved, cannot fake empty context'})
eventSchema=reg[enc['selectedEventRef']];event={k:v['const']for k,v in eventSchema['properties'].items()if 'const'in v};event.update({'tenantId':tenant,'actorId':actor,'nativeEvent':{'schemaVersion':'u22-operations437.b2c33bcb.1','commandCode':b['commandCode'],'profileCode':'quality.samplingCollection.record--b2c33bcb','nativeEvent':{'eventId':outbox,'eventType':b['commandCode']+'.completed','schemaVersion':'u22-operations437-native.design.1.native464','receiptId':receipt,'sequence':unknown('actual allocated positive sequence, not hardcoded one'),'occurredAt':completed,'result':resultBody,'requestSchemaVersion':b['schemaVersion'],'requestSchemaUri':enc['logicalSchema']['$id'],'requestSchemaRevisionId':fullR['receipt']['requestSchemaRevisionId']},'sourceUsed':sourceUsed,'effectDecision':'allowed_domain_effect','diagnostic':None},'sourceUsed':sourceUsed,'effectReceipt':domain['effectReceipt'],'native137RoleBindings':domain['native137RoleBindings']})
row('outbox_event','outbox',{'id':outbox,'row_version':'1','event_key':unknown('registered event identity key format/dedup scope'),'aggregate_type':'quality_sampling_collection_control','aggregate_id':cc,'aggregate_version':'1','event_type':b['commandCode']+'.completed','payload':event,'occurred_at':completed,'status':unknown('actual dispatcher/outbox initial enum and producer binding'),'published_at':None},{'event':'complete original event Schema; result exactly same native result; no external publish performed','aggregate':'candidate control root binding, explicit new writer mapping requires review'})
# Required document chain is represented per role, but no fabricated issued DocRef/raw bytes.
documentObligations=[]
for role in ['source_used','committed_objects','transaction_evidence']:
 plans={}
 for n in ['document_revision','command_result_document','command_result_document_data']:
  values={c['name']:unknown('exact '+role+' provider assignment needed for '+n+'.'+c['name']+'; no automatic default or NULL')for c in tables[n][1]['columns']}
  values['tenant_id']=tenant
  if 'receipt_id'in values:values['receipt_id']=receipt
  if 'created_at'in values:values['created_at']=audit
  if 'created_by'in values:values['created_by']=actor
  if 'role_code'in values:values['role_code']=role
  if 'canonicalization_code'in values:values['canonicalization_code']='mes.execution-context.1'
  plans[n]=values
 documentObligations.append({'role':role,'condition':'source_used mandatory where original sourceUsed returned; other two only exact published profile requires them, not universal fake writes','tables':['document_revision','command_result_document','command_result_document_data'],'columnAssignmentObligations':plans,'exactBodySchemaAndDocumentParent':unknown('profile-specific registered role/provider, document parent, bytes and digest needed'),'canonicalization':'mes.execution-context.1 for848/849 bytes per original474; no response/sourceUsed self hash','sameTransactionRequired':True})
selectedNames={r['table']for r in rows}|{'document_revision','command_result_document','command_result_document_data'}
schemaCollection=load(S+'content-codecs/collection.content2.schema.json');schemaGroup=load(S+'content-codecs/group.content.schema.json')
def project(v,s):return {k:v[k]for k in s['properties']}
fixedContent={'schemaVersion':'quality.sampling-collection.content.2','collection':project(collection,schemaCollection['properties']['collection']),'requirements':[project(v,schemaCollection['properties']['requirements']['items'])for v in requirements],'groups':[project(v,schemaCollection['properties']['groups']['items'])for v in groups],'pieces':[project(v,schemaCollection['properties']['pieces']['items'])for v in pieces],'uses':[project(v,schemaCollection['properties']['uses']['items'])for v in uses]}
uuidbytes=lambda s:uuid.UUID(s).bytes
fixedContent['requirements'].sort(key=lambda x:uuidbytes(x['id']))
fixedContent['groups'].sort(key=lambda x:(x['group_no'],uuidbytes(x['id'])))
fixedContent['pieces'].sort(key=lambda x:(uuidbytes(x['group_id']),x['piece_no'],uuidbytes(x['id'])))
fixedContent['uses'].sort(key=lambda x:(uuidbytes(x['requirement_id']),x['requirement_sample_no'],uuidbytes(x['id'])))
groupContents=[{'schemaVersion':'quality.sample-group.content.1','group':project(g,schemaGroup['properties']['group']),'requirementIds':sorted((r['id']for r in requirements if r['group_id']==g['id']),key=uuidbytes),'pieceIds':sorted((p['id']for p in pieces if p['group_id']==g['id']),key=uuidbytes)}for g in groups]
def validate_members(reqs,ps,gs):
 keys=[x['clientPieceKey']for x in ps];sources=[x['criterionSourceId']for x in reqs]
 if len(keys)!=len(set(keys))or len(sources)!=len(set(sources)):return False
 used=set()
 for q in reqs:
  ks=q['samplePieceKeys']
  if len(ks)!=len(set(ks))or not set(ks)<=set(keys):return False
  used.update(ks)
 if used!=set(keys):return False
 groupkeys=[k for g in gs for k in g['pieceKeys']]
 if len(groupkeys)!=len(set(groupkeys))or set(groupkeys)!=set(keys):return False
 return all(sum(s in g['criterionSourceIds']for g in gs)==1 for s in sources) and set(s for g in gs for s in g['criterionSourceIds'])==set(sources)
ck('actual two requirement member lists derive exact uses',len(uses)==sum(len(r['samplePieceKeys'])for r in body['requirements']))
ck('fixed full-member mapping',validate_members(body['requirements'],body['pieces'],tpl['groups']))
negative=[]
for name,mut in [('missing piece',lambda r,p,g:p.pop()),('duplicate piece key',lambda r,p,g:p.append(copy.deepcopy(p[0]))),('unknown use key',lambda r,p,g:r[0]['samplePieceKeys'].append('MISSING')),('duplicate use key',lambda r,p,g:r[0]['samplePieceKeys'].append(r[0]['samplePieceKeys'][0])),('orphan piece',lambda r,p,g:p.append({**p[0],'clientPieceKey':'ORPHAN'})),('duplicate requirement source',lambda r,p,g:r.append(copy.deepcopy(r[0]))),('missing group member',lambda r,p,g:g[0]['pieceKeys'].pop()),('missing group requirement',lambda r,p,g:g[0]['criterionSourceIds'].pop())]:
 rr,pp,gg=copy.deepcopy((body['requirements'],body['pieces'],tpl['groups']));mut(rr,pp,gg);ok=not validate_members(rr,pp,gg);ck('negative '+name,ok);negative.append({'name':name,'rejectedByFiniteMembershipCheck':ok,'input':{'requirements':rr,'pieces':pp,'groups':gg}})
for rec in rows:ck('every original column accounted '+rec['key'],set(rec['assignmentPlan'])=={c['name']for c in tables[rec['table']][1]['columns']})
ck('true subject targets all and only6 controls',len([r for r in rows if r['table']=='business_subject'])==len(pids)+1 and all(by['subject/'+k]['assignmentPlan']['object_id']==by[k]['assignmentPlan']['id']for k in ['collection-control']+['piece-control/'+k for k in pids]))
ck('current initial resolution exact same root/version/state',collectionCtl['current_resolution_id']==resolution['id'] and all(collectionCtl[k]==resolution[k]for k in ['collection_id','inspection_id'])and collectionCtl['version']==resolution['after_version']and collectionCtl['status']==resolution['after_status'])
ck('current161 still rejects ordinary twoNULL',all(not c['nullable']for c in tables['quality_sampling_collection_resolution'][1]['columns']if c['name']in ['impact_snapshot_id','approval_binding_id']))
ck('native R no schemaVersion',set(native)==set(enc['nativeResponseSchema']['properties']) and 'schemaVersion'not in native)
ck('all original public B keys unchanged',set(body)==set(enc['payloadSchema']['properties']))
ck('result and event all membership identical',event['nativeEvent']['nativeEvent']['result']==native['result'])
ck('fixed content excludes self and current receipt, retains input receipt', 'content_digest'not in fixedContent['collection']and'receipt_id'not in fixedContent['collection']and fixedContent['collection']['source_input_receipt_id']==src['input']['receiptId']and all('content_digest'not in g for g in fixedContent['groups']))
ck('251 exact use sort retained',sortManifest['arraySorts']['collection.uses']=='requirement_id字节序/requirement_sample_no整数/id')
def ordinary_created(c,r):
 return c['current_resolution_id']==r['id'] and c['id']==r['control_id'] and all(c[k]==r[k]for k in ['tenant_id','collection_id','inspection_id']) and c['version']==r['after_version']=='1' and c['status']==r['after_status']=='active' and r['before_version']=='0' and r['before_status']is None and r['previous_resolution_id']is None and r['action']=='created' and r['impact_snapshot_id']is None and r['approval_binding_id']is None
ck('ordinary birth finite gate',ordinary_created(collectionCtl,resolution))
birthNegatives=[]
for name,part,key,value in [('single impact','r','impact_snapshot_id',ident('not-proof')),('single approval','r','approval_binding_id',ident('not-proof')),('both proofs not ordinary','r','approval_binding_id',ident('not-proof')),('false birth version','r','before_version','1'),('wrong root','r','collection_id',ident('wrong-root')),('wrong current','c','current_resolution_id',ident('wrong-current')),('wrong state','r','after_status','quarantined'),('previous at birth','r','previous_resolution_id',ident('past'))]:
 c,r=copy.deepcopy((collectionCtl,resolution));(c if part=='c'else r)[key]=value
 if name=='both proofs not ordinary':r['impact_snapshot_id']=ident('other-proof')
 ck('birth negative '+name,not ordinary_created(c,r));birthNegatives.append({'name':name,'control':c,'resolution':r,'ordinaryGate':False})
external=[];internal=[]
for rec in rows:
 for fk in tables[rec['table']][1]['foreign_keys']:
  vals=[rec['assignmentPlan'][c]for c in fk['columns']]
  if any(v is None for v in vals):continue
  candidates=[r for r in rows if r['table']==fk['target']]
  entry={'from':rec['key'],'columns':fk['columns'],'target':fk['target'],'targetColumns':fk['target_columns'],'values':vals,'existenceProven':False}
  if not candidates or any(is_unknown(v)for v in vals):external.append(entry);continue
  def normalize(v,col):
   typ=next(c['type']for c in tables[fk['target']][1]['columns']if c['name']==col)
   return str(uuid.UUID(v)) if typ=='uuid' else v
  # The same target table can include this transaction's newborn receipt AND
  # the independently existing input receipt. Do not force the latter into it.
  if 'id'in fk['target_columns']:
   suppliedId=vals[fk['target_columns'].index('id')]
   if not any(normalize(suppliedId,'id')==normalize(t['assignmentPlan']['id'],'id')for t in candidates):external.append(entry);continue
  match=any(all(not is_unknown(t['assignmentPlan'][col]) and normalize(v,col)==normalize(t['assignmentPlan'][col],col)for v,col in zip(vals,fk['target_columns']))for t in candidates)
  ck('internal exact FK '+rec['key']+' -> '+fk['target']+' '+str(fk['columns']),match);entry['candidateTuplesMatch']=match;internal.append(entry)
for p,h in pins.items():ck('source bytes remain stable '+p,hashlib.sha256((R/p).read_bytes()).hexdigest()==h)
status={'candidateName':'SamplingCollectionBirthAssignment.local.1','Unit':enc['unit'],'AV':av,'newPublicUnit':None,'newAV':None,'formalExecution':False,'birthAdmission':'incomplete','issuerProven':False,'actualR':None,'domainWrites':False,'reportAuthorized':False,'schemaEngineRun':False,'fullSQLChecksRun':False}
out={
 '准确来源与原节点.json':{'pins':[{'path':p,'sha256':h}for p,h in sorted(pins.items())],'exactSelectedTrace':recordTrace,'record509PrivateMap':next(x for x in load(U+'boundary509/纯业务当前原生重投影与直接请求私有字段去向.json')['directOrKnownIntent']if x['actionVariantKey']==av),'exactSchemaClosure':resources,'originalTables':{n:{'pointer':'/tables/'+str(tables[n][0]),'definition':tables[n][1]}for n in sorted(selectedNames)},'suppliedM2BytesVerified':byteObjects},
 '逐列原子写集候选.json':{**status,'representation':'assignmentPlan can contain explicit unresolved descriptors; NOT raw DTO or valid complete R','idSemantics':'UUIDv5 reproducible local teaching identities only, not allocated DB or issuer evidence','rows':rows,'counts':{n:sum(r['table']==n for r in rows)for n in sorted({r['table']for r in rows})},'internalCandidateFKTuples':internal,'externalParentObligations':external,'documentWriteObligations':documentObligations,'atomicity':'one caller transaction; all roots/members/control/current heads/true subjects/receipt/full snapshot/binding/outbox plus required document bytes, rollback all on any failure'},
 '全成员与原完整R映射.json':{**status,'fullLogicalInput':b,'nativeResponseAssignmentTemplate':native,'fullResponseAssignmentTemplate':fullR,'eventAssignmentTemplate':event,'requirements':reqMappings,'pieces':pieceMappings,'groupMembership':[{'groupId':gids[g['key']],'criterionSourceIds':g['criterionSourceIds'],'pieceKeys':g['pieceKeys']}for g in tpl['groups']],'returnedAffectedObjects':affected,'notAValidIssuedR':'unresolved descriptors are design placeholders, not permitted original R field values; never expose to caller'},
 '251-258固定内容投影与未决.json':{**status,'collectionProjectionAssignmentTemplate':fixedContent,'groupProjectionAssignmentTemplates':groupContents,'canonicalBytes':None,'contentDigest':None,'ordering':sortManifest['arraySorts'],'orderingSource':S+'content-codecs/固定内容签发候选目录.json#/arraySorts','byteAlgorithmBoundary':'251/258沿JSON-v1/231，真实UUID小写/可空明示/UTC6微秒；仅做字段与原排序投影，未知Schema/真实ID/父集前不计算正文摘要，更不改用采购codec或468替代原JSON-v1','unresolved':['registered collection content Schema UUID','all real newly allocated IDs and complete source parent sets','JSON-v1 exact byte algorithm binding if actual content digest to be issued','piece event digest role/preimage','full logical/response canonical mes.command-envelope.1 explicit escape binding remains separate issue','actualResultSnapshotId exact profile provider binding, not inferred from conceptual table name','sourceUsed and roleBindings registered typed immutable docs; full document/anchor/payload write membership','current IAM, actor and actual operator, custody origins, CAS locks, full source, issuer and final shared budget']},
 '有限独立核查与反例.json':{**status,'checks':checks,'checkCount':len(checks),'membershipNegativeCases':negative,'ordinaryBirthNegativeCases':birthNegatives,'notCovered':'not full Schema validation, SQL/CHECK engine, concurrent writer, native adoption, actual issued parent or runtime success'}
}
for name,v in out.items():
 data=(json.dumps(v,ensure_ascii=False,indent=2)+'\n').encode()
 if '--check'in sys.argv:assert (P/name).read_bytes()==data,'generated drift '+name
 else:(P/name).write_bytes(data)
print(json.dumps({'finiteChecks':len(checks),'sourcePins':len(pins),'candidateRows':len(rows),'requirements':len(requirements),'groups':len(groups),'pieces':len(pieces),'uses':len(uses),'admission':'incomplete','checkMode':'--check'in sys.argv},ensure_ascii=False))
