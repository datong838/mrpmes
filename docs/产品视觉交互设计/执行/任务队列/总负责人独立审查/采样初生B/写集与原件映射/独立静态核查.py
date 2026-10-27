from pathlib import Path
from copy import deepcopy
from collections import Counter
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-008-采样集合初生B候选/写集与原R映射';O=Path(__file__).parent;pins=json.loads((O/'起点指纹.json').read_bytes());frozenMap={x['path']:O/'原字节'/f"{i:03}-{Path(x['path']).name}"for i,x in enumerate(pins)}
def frozenPath(p):return frozenMap.get(str(p.resolve()),p)
load=lambda p:json.loads(frozenPath(p).read_bytes());sha=lambda p:hashlib.sha256(frozenPath(p).read_bytes()).hexdigest()
for x in pins:assert sha(Path(x['path']))==x['sha256'],'source drift stop'
a=load(P/'逐列原子写集候选.json');m=load(P/'全成员与原完整R映射.json');src=load(P/'准确来源与原节点.json');model=load(R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');tables={t['name']:t for t in model['tables']};B=m['fullLogicalInput'];body=B['business']['business']['payload'];rows=a['rows'];bykey={r['key']:r['assignmentPlan']for r in rows};bytable=lambda t:[r['assignmentPlan']for r in rows if r['table']==t];checks=[]
def ck(name,b):assert b,name;checks.append({'name':name,'passed':True})
def eq(x,y):
 if type(x)is not type(y):return False
 if isinstance(x,dict):return x.keys()==y.keys()and all(eq(x[k],y[k])for k in x)
 if isinstance(x,list):return len(x)==len(y)and all(eq(a,b)for a,b in zip(x,y))
 return x==y
def pointer(d,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)]if isinstance(d,list)else d[k]
 return d
for key,x in src['exactSchemaClosure'].items():ck('准确Schema原节点 '+key,eq(pointer(pointer(load(R/x['source']['path']),x['source']['pointer']),x.get('fragment','')),x['node']))
for name,x in src['originalTables'].items():ck('准确161原表 '+name,eq(pointer(model,x['pointer']),x['definition']))
for r in rows:
 cols={x['name']for x in tables[r['table']]['columns']};ck('完整列义务 '+r['key'],set(r['assignmentPlan'])==cols and pointer(model,r['modelPointer'])['name']==r['table']and r['notRawRow']is True and r['actualWrite']is False)
ck('38行573列实际展开',len(rows)==38 and sum(len(r['assignmentPlan'])for r in rows)==573);ck('counts完整同当前rows',dict(Counter(r['table']for r in rows))==a['counts'])
undecided=[{'key':r['key'],'table':r['table'],'column':k,'reason':v['unresolved']}for r in rows for k,v in r['assignmentPlan'].items()if isinstance(v,dict)and'unresolved'in v];ck('79顶层未决保留',len(undecided)==79 and all(v['mayExecute']is False for r in rows for v in r['assignmentPlan'].values()if isinstance(v,dict)and'unresolved'in v))
# Full membership comparison is derived from original B, not trusting the hand-in count fields.
def members_ok(mm,rr):
 try:
  pieces={x['clientPieceKey']:x for x in mm['pieces']};wPieces={x['id']:x for x in rr if x['table']=='quality_sample_piece' for x in [x['assignmentPlan']]};uses=[x['assignmentPlan']for x in rr if x['table']=='quality_sample_use'];reqMap={x['criterionSourceId']:x for x in mm['requirements']}
  if set(pieces)!={x['clientPieceKey']for x in body['pieces']}or len(pieces)!=len(mm['pieces'])or len(wPieces)!=len(pieces):return False
  if set(reqMap)!={x['criterionSourceId']for x in body['requirements']}:return False
  for req in body['requirements']:
   mapped=reqMap[req['criterionSourceId']]
   if mapped['methodBindingId']!=req['methodBindingId']or [x['clientPieceKey']for x in mapped['uses']]!=req['samplePieceKeys']:return False
   for i,key in enumerate(req['samplePieceKeys'],1):
    u=next(x for x in uses if x['id']==mapped['uses'][i-1]['sampleUseId'])
    if u['requirement_id']!=mapped['requirementId']or u['piece_id']!=pieces[key]['pieceId']or u['requirement_sample_no']!=i or wPieces[u['piece_id']]['group_id']!=mapped['groupId']:return False
  return len(uses)==sum(len(x['samplePieceKeys'])for x in body['requirements'])and len({x['id']for x in uses})==len(uses)
 except Exception:return False
ck('2需求5件7uses全覆盖共享S1/S2不复制',members_ok(m,rows));ck('1完整group所有piece/clientKey',len(m['groupMembership'])==1 and set(m['groupMembership'][0]['pieceKeys'])=={x['clientPieceKey']for x in body['pieces']})
for b in body['pieces']:
 p=next(x for x in m['pieces']if x['clientPieceKey']==b['clientPieceKey']);physical=next(x for x in bytable('quality_sample_piece')if x['id']==p['pieceId']);control=next(x for x in bytable('quality_sample_piece_control')if x['id']==p['controlId']);event=next(x for x in bytable('quality_sample_piece_event')if x['piece_id']==p['pieceId']);ck('逐件原输入定位 '+b['clientPieceKey'],physical['sample_code']==b['sampleCode']and event['source_input_revision_id']==b['custody']['handoverInputRevisionId']==event['typed_details']['sourceInputRevisionId']and control['current_event_id']==event['id']);ck('逐件operator/time不可借采样字段 '+b['clientPieceKey'],isinstance(event['actual_operator_id'],dict)and'unresolved'in event['actual_operator_id']and isinstance(event['occurred_at'],dict)and'unresolved'in event['occurred_at'])
controls=[('quality_sampling_collection_control',x)for x in bytable('quality_sampling_collection_control')]+[('quality_sample_piece_control',x)for x in bytable('quality_sample_piece_control')];subjects=bytable('business_subject')
ck('六真subject桥指control不指fixed件',len(subjects)==6 and all(any(s['id']==c['formal_subject_id']and s['subject_kind']==t and s['object_id']==c['id']and s['tenant_id']==c['tenant_id']for s in subjects)for t,c in controls))
resolution=bytable('quality_sampling_collection_resolution')[0];collection=bytable('quality_sampling_collection')[0];control=bytable('quality_sampling_collection_control')[0];ck('初resolution同父与当前头确实纳写集',control['current_resolution_id']==resolution['id']and resolution['control_id']==control['id']and resolution['collection_id']==collection['id']and resolution['inspection_id']==control['inspection_id'])
ck('初resolution无未来处置证明',resolution['action']=='created'and resolution['before_version']=='0'and resolution['after_version']=='1'and resolution['before_status']is None and resolution['previous_resolution_id']is None and resolution['after_status']=='active'and resolution['impact_snapshot_id']is None and resolution['approval_binding_id']is None)
newIDs={r['assignmentPlan']['id']for r in rows};ck('封闭B无本次生成UUID输入',all(x not in json.dumps(B)for x in newIDs))
receipt=bytable('command_receipt')[0];snapshot=bytable('command_receipt_snapshot')[0];binding=bytable('command_execution_binding')[0];outbox=bytable('outbox_event')[0];NR=m['nativeResponseAssignmentTemplate'];FR=m['fullResponseAssignmentTemplate'];EV=m['eventAssignmentTemplate'];nativeResult=NR['result']
ck('单receipt贯通全头/事件/snapshot/binding',len(bytable('command_receipt'))==1 and all(x['receipt_id']==receipt['id']for t in ['quality_sampling_collection','quality_sample_piece_event','quality_sampling_collection_resolution','command_receipt_snapshot','command_execution_binding']for x in bytable(t)))
ck('snapshot存完整L/R不是native简化',eq(snapshot['request_json'],B)and eq(snapshot['response_json'],FR));ck('全R根/schema角色完整',set(FR)=={'schemaVersion','actionVariantKey','status','receipt','result'}and set(FR['result'])=={'schemaVersion','profileCode','entryCode','tenantId','actorId','nativeResult','sourceUsed','effectReceipt','native137RoleBindings'})
ck('native准确嵌套完整result',eq(FR['result']['nativeResult']['nativeResponse'],NR)and 'schemaVersion'not in NR and set(FR['result']['nativeResult'])=={'schemaVersion','commandCode','profileCode','nativeResponse','sourceUsed','effectDecision','diagnostic'})
ck('event全层保留同业务结果',eq(EV['nativeEvent']['nativeEvent']['result'],nativeResult)and eq(outbox['payload'],EV)and {'sourceUsed','effectReceipt','native137RoleBindings'}<=set(EV));ck('公开业务R来自B全部成员',eq(nativeResult['requirements'],m['requirements'])and eq(nativeResult['pieces'],m['pieces']))
ck('六affected对象仅新control版1',len(NR['receipt']['affectedObjects'])==6 and {(x['objectType'],x['objectId'])for x in NR['receipt']['affectedObjects']}=={(t,c['id'])for t,c in controls}and all(x['revisionRef']=={'kind':'cas','committedVersion':'1'}for x in NR['receipt']['affectedObjects']))
ck('原input receipt与本次record receipt分离',nativeResult['originInputReceiptId']!=receipt['id']and nativeResult['originInputRevisionId']==body['sourceInputRevisionId'])
for role,doc in [('outer sourceUsed',FR['result']['sourceUsed']),('native sourceUsed',FR['result']['nativeResult']['sourceUsed'])]:ck('完整三元DocRef义务 '+role,set(doc)=={'id','contentSchemaRevisionId','contentDigest'})
ck('文件义务三角色不造现成文档',len(a['documentWriteObligations'])==3 and {x['role']for x in a['documentWriteObligations']}=={'source_used','committed_objects','transaction_evidence'})
ck('无提前成功/执行资格',a['actualR']is None and m['actualR']is None and a['birthAdmission']=='incomplete'and not a['domainWrites']and not a['formalExecution']and not a['issuerProven'])
# Independent mapping counterexamples: test these relational obligations, not the other reviewer's runtime guard.
negative=[]
for label,change in [('drop use',lambda mm,rr:rr.pop(next(i for i,x in enumerate(rr)if x['table']=='quality_sample_use'))),('duplicate use identity',lambda mm,rr:next(x for x in rr if x['table']=='quality_sample_use')['assignmentPlan'].update(id='DUPLICATE-NO-MATCH')),('wrong shared piece',lambda mm,rr:next(x for x in rr if x['table']=='quality_sample_use')['assignmentPlan'].update(piece_id=mm['pieces'][-1]['pieceId'])),('drop physical piece',lambda mm,rr:rr.pop(next(i for i,x in enumerate(rr)if x['table']=='quality_sample_piece'))),('drop client mapping',lambda mm,rr:mm['pieces'].pop()),('swap method binding',lambda mm,rr:mm['requirements'][0].update(methodBindingId=mm['requirements'][1]['methodBindingId']))]:
 mm=deepcopy(m);rr=deepcopy(rows);change(mm,rr);ok=members_ok(mm,rr);ck('映射反例拒 '+label,not ok);negative.append({'label':label,'rejected':not ok})
m2Path=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/跨模块对接/M2-record固定输入与原件.json';m2=load(m2Path)
ck('完整L逐值等原M2 B',eq(B,m2['B']))
for x in src['suppliedM2BytesVerified']:
 record=pointer(m2,x['pointer']);raw=record['bodyBytes'].encode('utf8');ck('M2供应原bytes正文 '+x['pointer'],eq(json.loads(raw),record['body'])and hashlib.sha256(raw).hexdigest()==record['bodyDigest']==x['sha256']and len(raw)==x['utf8ByteLength'])
ck('三DocRef保角色未决不冒资格',set(FR['result']['native137RoleBindings'])=={'id','contentSchemaRevisionId','contentDigest'}and all(isinstance(v,dict)and 'unresolved'in v for v in FR['result']['native137RoleBindings'].values()))
handovers=[]
for piece in body['pieces']:
 ident=piece['custody']['handoverInputRevisionId'];found=[]
 def find(obj,path=''):
  if isinstance(obj,dict):
   if obj.get('id')==ident:found.append({'path':path,'keys':list(obj)})
   for k,v in obj.items():find(v,path+'/'+str(k))
  elif isinstance(obj,list):
   for i,v in enumerate(obj):find(v,path+'/'+str(i))
 find(m2['source']);handovers.append({'clientPieceKey':piece['clientPieceKey'],'handoverInputRevisionId':ident,'matchingOriginalObjectsInFrozenM2':found,'operatorAndTimeRemainUnresolved':True})
(O/'五件交接原件有界定位.json').write_text(json.dumps(handovers,ensure_ascii=False,indent=2)+'\n')
# Stable missing-source inventory never fills another role's time or operator.
(O/'79顶层未决定位.json').write_text(json.dumps(undecided,ensure_ascii=False,indent=2)+'\n');(O/'独立有限结果.json').write_text(json.dumps({'scope':'write obligations/full R-event/source mapping only; no model delta/guard adoption','total':len(checks),'checks':checks,'counterexamples':negative,'tableCounts':dict(Counter(r['table']for r in rows)),'rawColumns':sum(len(r['assignmentPlan'])for r in rows),'topUnresolved':len(undecided)},ensure_ascii=False,indent=2)+'\n');end=[{**x,'afterArchiveSha256':sha(Path(x['path'])),'archiveStable':sha(Path(x['path']))==x['sha256'],'currentLiveSha256':hashlib.sha256(Path(x['path']).read_bytes()).hexdigest(),'liveStable':hashlib.sha256(Path(x['path']).read_bytes()).hexdigest()==x['sha256']}for x in pins];assert all(x['archiveStable']for x in end);(O/'终点指纹.json').write_text(json.dumps(end,ensure_ascii=False,indent=2)+'\n');print({'assertions':len(checks),'archivePinsStable':len(end),'liveDrift':sum(not x['liveStable']for x in end),'rows':len(rows),'columns':573,'topUnresolved':len(undecided)})
