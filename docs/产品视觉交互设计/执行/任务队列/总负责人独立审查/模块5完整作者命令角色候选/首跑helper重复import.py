from pathlib import Path
import json,hashlib,subprocess,re
from copy import deepcopy
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/完整作者命令角色候选';O=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';load=lambda p:json.loads(p.read_bytes());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();M=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
manifest=load(P/'交审SHA.json');paths=[P/'交审SHA.json',M,P.parent/'完整作者命令角色候选-独审首红.json',R/'docs/system/新MES系统设计/306-U21客户工程确认端云操作原归档与有权读取完整契约.md',R/'docs/system/新MES系统设计/468-原执行上下文与实际回执强关联整体设计.md']
for pin in manifest['files']:
 p=P/pin['file'];assert sha(p)==pin['sha256'];paths.append(p)
for n in ['corePurchaseAuthorCodec.js','corePurchaseAuthorCatalog.json','corePurchaseCodec.js','corePurchaseBody.js','corePurchaseBodyCatalog.json','corePurchaseSourceRows.js','corePurchaseContractCatalog.json','verify-core-purchase-author-codec.mjs','localDigest.js']:paths.append(D/n)
cat=load(D/'corePurchaseContractCatalog.json')
for pin in cat['sourcePins']:
 p=R/pin['path'];assert sha(p)==pin['sha256'];paths.append(p)
for p in (P.parent/'采购正文注册完整候选').iterdir():
 if p.is_file():paths.append(p)
paths.append(P.parent/'隔离标准Schema工具/node-pattern-bridge.mjs');paths=sorted(set(paths));before=[{'path':str(p),'sha256':sha(p)}for p in paths]
if not (O/'起点指纹.json').exists():
 (O/'起点指纹.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');s=O/'首红源字节';s.mkdir(exist_ok=True)
 for i,p in enumerate(paths):(s/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
else:assert before==load(O/'起点指纹.json'),'source drift stop'
# Reuse only resource/validator construction, never run author's full 53 or overwrite it.
env={'__file__':str(P/'verify_command_roles.py'),'__name__':'independent_narrow_review'};prefix=(P/'verify_command_roles.py').read_text().split('for name, schema in new.items():')[0];exec(compile(prefix,str(P/'verify_command_roles.py'),'exec'),env);valid=env['valid'];bridge=env['bridge']
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';prefix=(D/'verify-core-purchase-author-codec.mjs').read_text().split('const results = [];')[0]
js=prefix+"\nimport{coreCanonical}from'./corePurchaseCodec.js';import{createHash}from'node:crypto';const outputs={create:run(fixture()),revise:run(revised(fixture()),'revise')};console.log(JSON.stringify(Object.fromEntries(Object.entries(outputs).map(([a,o])=>[a,{out:o,plainLogicalSha:createHash('sha256').update(coreCanonical(o.projections.L)).digest('hex'),localRoleEnvelope:coreCanonical({codec:'q1.purchase.core.canonical.1',role:'L',projection:{profile:o.profile,value:o.projections.L}})}]))));"
outputs=json.loads(subprocess.check_output([NODE,'--input-type=module','--eval',js],cwd=D,text=True));model=load(M);tables={str(i):model['tables'][i]for i in [221,641,847]};(O/'准确221-641-847全文.json').write_text(json.dumps(tables,ensure_ascii=False,indent=2)+'\n');assert tables['641']['name']=='command_receipt_snapshot';checks=tables['641']['check_constraints'];assert "='completed'" in checks[5]['expression']and '{receipt,receiptId}'in checks[5]['expression'];assert '{receipt,replayed}'in checks[6]['expression'];assert '[0-9]{6}Z$'in checks[7]['expression']
u='a5100000-0000-4000-8000-000000000001';h='a'*64;observations=[];digest=[]
def physical_receipt_projection(x,identity,key):
 r=x.get('receipt',{});return x.get('status')=='completed'and r.get('receiptId')==u and r.get('commandCode')==identity['command']and r.get('idempotencyKey')==key and r.get('replayed')is False and isinstance(r.get('completedAt'),str)and bool(re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z',r['completedAt']))and r['completedAt']=='2026-10-28T00:00:00.123458Z'
for action,data in outputs.items():
 o=data['out'];L=o['projections']['L'];assert o['status']=='candidate-preimages-computed'and o['actualFixedContentDigest']is None;assert valid(action+'.logical',L)
 committed={'objectType':'domain_draft','objectKey':{'tenant_id':u,'id':u},'versionKind':'physical_column','version':'9007199254740995','versionColumn':'version'}
 result={'draftId':u,'draftVersion':'9007199254740995','currentRevisionId':u,'contentDigest':h,'formalObjectsCreated':False,'committedBusinessObjects':[committed],'authorRevision':'Q1-PURCHASE-AUTHOR.local.1','action':action,'bodySchemaRevisionId':u,'lineSchemaRevisionId':u,'scopeDigest':h}
 response={'schemaVersion':'purchase-author.response.local.1','authorRevision':'Q1-PURCHASE-AUTHOR.local.1','action':action,'status':'posted','receiptId':u,'snapshotId':u,'completedAt':'2026-10-28T00:00:00.123458Z','replayed':False,'result':result}
 assert valid(action+'.response',response)
 changed=deepcopy(response);changed['status']='completed';changed['receipt']={'receiptId':u,'commandCode':L['identity']['command'],'idempotencyKey':L['idempotencyKey'],'replayed':False,'completedAt':'2026-10-28T00:00:00.123458Z'}
 row={'action':action,'candidateValid':True,'expected641Compatible':True,'actual641Compatible':physical_receipt_projection(response,L['identity'],L['idempotencyKey']),'physicalRelevantShapeControl':physical_receipt_projection(changed,L['identity'],L['idempotencyKey']),'changedPhysicalShapeAcceptedByCandidate':valid(action+'.response',changed),'candidate':response,'changedPhysicalShape':changed};assert not row['actual641Compatible']and row['physicalRelevantShapeControl']and not row['changedPhysicalShapeAcceptedByCandidate'];observations.append(row)
 envelope=data['localRoleEnvelope'];assert hashlib.sha256(envelope.encode()).hexdigest()==o['candidateDigests']['L'];assert data['plainLogicalSha']!=o['candidateDigests']['L'];digest.append({'action':action,'localLogicalDigestL':o['candidateDigests']['L'],'plainCompleteLogicalCanonicalSha':data['plainLogicalSha'],'localRolePreimage':envelope,'actualLogical':L,'different':True,'meaning':'actual local role/profile preimage hash differs from canonical full logical request hash; not a completed mes.command-envelope implementation or writer'})
bridge.stdin.close();assert bridge.wait()==0
report={'scope':'root-directed narrowed independent static two-conflict confirmation; no full53/allRefs rerun or SQL/writer','responseConflict':observations,'digestDomainConflict':digest,'acceptedBodyCodec24Revoked':False,'sourceOrIssuerProven':False};(O/'两冲突独立首证.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
after=[{**x,'afterSha256':sha(Path(x['path'])),'stable':sha(Path(x['path']))==x['sha256']}for x in before];assert all(x['stable']for x in after),'source drift stop';(O/'终点指纹.json').write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n');print({'responseConflictConfirmed':len(observations),'digestDomainSeamConfirmed':len(digest),'pinsStable':len(after),'sqlExecuted':False})
