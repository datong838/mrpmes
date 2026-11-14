"""Read-only original contract extraction and archive relationship mapping.
No business module import, owner, prefix, HTTP or UUID allocation.
"""
from pathlib import Path
from copy import deepcopy
import json,hashlib

HERE=Path(__file__).resolve().parent
REPO=next(p for p in HERE.parents if (p/'AGENTS.md').exists())
BASE=HERE.parent
sha=lambda b:hashlib.sha256(b).hexdigest()
pins={}
def read(p):
    p=Path(p);p=p if p.is_absolute() else REPO/p
    b=p.read_bytes();pins[str(p.relative_to(REPO))]=sha(b)
    return json.loads(b)
def pointer(x,p):
    for k in p.split('/')[1:]:
        k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
    return x
def write(name,value):
    p=HERE/name
    if p.exists():raise RuntimeError('preserve evidence '+name)
    p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
old=read(BASE/'准确合同读核/schema-catalog.json')
actual={};checked=[]
for uri,origin in old['origins'].items():
    resource=read(origin['path'])
    assert pins[origin['path']]==origin['sha256'],origin['path']
    node=deepcopy(pointer(resource,origin['pointer']))
    if '$defs' in node:
        node['$defs']={k:node['$defs'][k] for k in origin.get('retainedDefinitions',[])}
        if not node['$defs']:node.pop('$defs')
    assert node==old['registry'][uri],uri
    actual[uri]=node;checked.append({'uri':uri,**origin})
refs=[]
def walk(x,path=''):
    if isinstance(x,dict):
        if '$ref'in x:
            ref=x['$ref'];base,sep,fragment=ref.partition('#')
            assert base in actual,ref
            pointer(actual[base],fragment) if sep and fragment else None
            refs.append({'at':path,'ref':ref,'resolved':True})
        for k,v in x.items():walk(v,path+'/'+k.replace('~','~0').replace('/','~1'))
    if isinstance(x,list):
        for i,v in enumerate(x):walk(v,path+'/'+str(i))
for uri,node in actual.items():walk(node,uri)
write('schema-catalog.json',{'scope':'Exact currently read selected five roles/domain B/R/native +271 six roots. All operative properties and referenced definitions unchanged; only unused lexical $defs omitted as explicitly listed. Not a schema-engine execution or source admission.','registry':actual,'origins':checked,'references':refs,'unresolved':[],'sourceGuardAndBodyAdoptionComplete':False})
roles=read(BASE/'准确合同读核/完整五角色与B-R-native.json')
for group in [roles['fiveRoles'],{'business':roles['business'],'domainResponse':roles['domainResponse'],'actualNativeInput':roles['actualNativeInput']}]:
    for node in group.values():
        raw=read(node['path']);assert pins[node['path']]==node['sha256'];assert pointer(raw,node['pointer'])==node['node']
write('完整五角色与B-R-native.json',roles)
trace=read(BASE/'准确合同读核/准确选择追链.json')
for e in trace['trace']:
    if 'path' in e:
        raw=read(e['path']);assert pins[e['path']]==e['sha256']
        if 'node'in e:assert pointer(raw,e['pointer'])==e['node']
write('准确选择追链.json',trace)
model_path='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
model=read(model_path)
write('161结果集全表原节点.json',{'source':model_path,'sha256':pins[model_path],'tables':[{'pointer':'/tables/'+str(i),'node':model['tables'][i]} for i in [53,54,287,289,290,291,292,295,296,297,298,299,582,583,591,597,598,599,600,601,605,606,607]]})
physical_path=BASE/'联合受理-01/result-continuation-live-physical-context.json'
export=read(physical_path);ctx=export['context'];labels={x['pieceId']:x['label'] for x in export['labels']}
received_path=BASE/'联合受理-01/fixed-method-bridge-04/actual-received-original.json'
received=read(received_path)
items={x['measurement']['physicalOrigin']['attemptPieceId']:{'inputRevisionId':received['original']['id'],'inputReceiptId':received['receipt']['receiptId'],**x} for x in received['original']['body']['items']}
rows=[];uses=[]
for i,f in enumerate(ctx['facts']):
    label=labels[f['pieceId']];kind='measured' if f['physicalSourceEligible'] else 'missing'
    slot=items.get(f['attemptPieceId'])
    assert bool(slot)==f['physicalSourceEligible']
    row={'label':label,'physicalExportPointer':'/context/facts/'+str(i),'physicalFact':f,'plannedObservationKind':kind,
         'existingReceivedCandidate':slot,'candidateIsNotAutomaticallySelected':True,
         'submitLocalKeyProposal':'submit-'+label,'sampleNoProposal':slot['measurement']['sampleNo'] if slot else {'S2':4,'S3':5}[label],
         'missingRequiredMaterial':[] if slot else ['actualResponsibleEmployeeId','responsibleRoleId','actual attemptedAt','reasonCode/reason from controlled original or genuine manual declaration','missing-purpose identity and current permission'],
         'noNewUUIDAllocated':True}
    for c in f['coverage']:
        uses.append({'label':label,'observationKind':kind,'sampleUseId':c['sampleUseId'],'criterionSourceId':c['criterionSourceId'],'requirementId':c['requirementId'],'requirementSampleNo':c['sampleUse']['requirementSampleNo'],'attemptCoverageId':c['attemptCoverageId'],'attemptPieceId':f['attemptPieceId'],'pieceOutcomeId':f['pieceOutcomeId'],'selectionActionProposal':'initial' if kind=='measured' else 'record_missing','clientObservationKeyProposal':'submit-'+label,'previousChoiceProposal':None,'selectionApprovalBindingProposal':None,'nullsAreConditionalProposalsNotIssuedPolicy':True})
    rows.append(row)
assert len(rows)==5 and len(uses)==7 and len({u['sampleUseId'] for u in uses})==7
assert [r['label'] for r in rows if r['plannedObservationKind']=='measured']==['S1','S4','S5']
write('本次五件七用途映射.json',{'source':str(physical_path.relative_to(REPO)),'sourceSHA256':pins[str(physical_path.relative_to(REPO))], 'serializedContextHasNoAuthority':True,'worldRevision':ctx['worldRevision'],'inspectionVersion':ctx['inspectionVersion'],'attemptStatus':ctx['attemptStatus'],'rows':rows,'allSevenChoices':uses,'prospectiveCountsOnly':{'observations':5,'measuredChildren':3,'missingChildren':2,'modernMeasuredLinks':4,'linkedUnmeasuredOrigins':3,'choices':7,'NA':0},'notAReadyRequest':True,'notSubmitted':True})
for p in ['docs/system/新MES系统设计/271-U21现代检验结果提交人工来源缺样与选择完整契约.md','docs/dbmodule/新MES数据库模型方案/201-U21检验提交来源映射选择回执与完整消费边界.md',str((BASE/'receivedMeasurementOriginals.v2.mjs').relative_to(REPO)),str((BASE/'measurementPhysicalReader.v3.mjs').relative_to(REPO)),str((BASE/'fixedMethodOriginalBridge.mjs').relative_to(REPO))]:
    b=(REPO/p).read_bytes();pins[p]=sha(b)
    if p.endswith('.md'):(HERE/Path(p).name).write_bytes(b)
end={p:sha((REPO/p).read_bytes()) for p in pins}
write('source-pins.json',{'before':pins,'after':end,'stable':pins==end,'registryResources':len(actual),'resolvedRefs':len(refs),'newOwnerOrPrefix':False,'sourceOrModelChanged':False,'noSchemaEngineOrSubmitExecutionClaimed':True})
print(json.dumps({'resources':len(actual),'refs':len(refs),'pieces':len(rows),'uses':len(uses),'sourceStable':pins==end}))
