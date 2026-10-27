from pathlib import Path
from copy import deepcopy
import json,hashlib,subprocess
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/完整作者命令角色候选-修订2';O=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';B=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/采购命令摘要逐字符绑定';OLD=P.parent/'完整作者命令角色候选';F=P.parent/'采购正文注册完整候选';load=lambda p:json.loads(p.read_bytes());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(P/'交审SHA.json')=='cce369014444ff54f555bf57d8b41f0fc275e592c03fa27267a064d3b04d2fa9'
paths=[P/'交审SHA.json',B/'根本地绑定采用决定.json',B/'根有限采用与历史边界.md',B/'独立向量结果.json',B/'起点指纹.json',B/'终点指纹.json']
for x in load(P/'交审SHA.json')['files']:
 p=P/x['file'];assert sha(p)==x['sha256'];paths.append(p)
for folder,mf in [(OLD,'交审SHA.json'),(F,'最终交审SHA.json')]:
 paths.append(folder/mf)
 for x in load(folder/mf)['files']:
  p=folder/x['file'];assert sha(p)==x['sha256'];paths.append(p)
cat=load(D/'corePurchaseContractCatalog.json')
paths+=[D/n for n in ['corePurchaseContractCatalog.json','corePurchaseAuthorCatalog.json','corePurchaseAuthorCodec.js','corePurchaseCodec.js','corePurchaseBody.js','corePurchaseBodyCatalog.json','corePurchaseSourceRows.js','verify-core-purchase-author-codec.mjs','localDigest.js']]
for x in cat['sourcePins']:
 p=R/x['path'];assert sha(p)==x['sha256'];paths.append(p)
for x in load(B/'起点指纹.json'):assert sha(Path(x['path']))==x['sha256'],'old byte vector input drift'
paths+=[Path(x['path'])for x in load(B/'起点指纹.json')];paths += [P.parent/'隔离标准Schema工具/node-pattern-bridge.mjs',O.parent/'两冲突独立首证.json'];paths=sorted(set(paths));before=[{'path':str(p),'sha256':sha(p)}for p in paths]
if not(O/'起点指纹.json').exists():
 (O/'起点指纹.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');snap=O/'原字节';snap.mkdir(exist_ok=True)
 for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
else:assert before==load(O/'起点指纹.json'),'source drift stop'
# Build the registered standard resolver only. Do not traverse unchanged 13180 old edges or run author output writers.
env={'__file__':str(P/'verify_command_roles.py'),'__name__':'independent_R2'};exec(compile((P/'verify_command_roles.py').read_text().split('for name, schema in new.items():')[0],str(P/'verify_command_roles.py'),'exec'),env);valid=env['valid'];new=env['new'];checks=[]
oldRegistry=env['registry'].with_resources((d['$id'],env['Resource'].from_contents(d))for d in (load(p)for p in OLD.glob('*.schema.json')))
def ck(name,b):
 checks.append({'name':name,'passed':bool(b)})
def mutate(value,fn):x=deepcopy(value);fn(x);return x
for name,s in new.items():
 env['cls'].check_schema(s,format_checker=env['fc']);ck('new meta '+name,True);ck('new role resource isolation '+name,s['$id'].startswith('urn:mrpmes:local-candidate:purchase-author-command:2:'))
# Only new schema edges must resolve in the combined exact registry.
edges=[]
def refs(x,base):
 if isinstance(x,dict):
  base=x.get('$id',base)
  if '$ref'in x:env['registry'].resolver(base).lookup(x['$ref']);edges.append({'base':base,'ref':x['$ref']})
  for v in x.values():refs(v,base)
 elif isinstance(x,list):
  for v in x:refs(v,base)
for x in new.values():refs(x,x['$id'])
ck('all NEW actual refs resolved',bool(edges))
# Finite original physical checker has no write outside main(). Use definitions, not its generated counts.
proof=P/'物理接缝正反例/prove_physical_seam.py';e={'__file__':str(proof),'__name__':'independent_physical_definitions'};exec(compile(proof.read_text(),str(proof),'exec'),e);evaluate=e['evaluate'];peer=load(P/'物理接缝正反例/physical-positive-witness.json');oldEvidence=load(O.parent/'两冲突独立首证.json');details=[]
# Full actual codec output for L: no source qualification is claimed.
js=(D/'verify-core-purchase-author-codec.mjs').read_text().split('const results = [];')[0]+"console.log(JSON.stringify({create:run(fixture()),revise:run(revised(fixture()),'revise')}));"
outputs=json.loads(subprocess.check_output(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--input-type=module','--eval',js],cwd=D,text=True))
for action,w in peer['actions'].items():
 full=evaluate(w);ck(action+' full physical positive actual CHECK/FK finite verifier',full['passed']);details.append({'action':action,'case':'fullPhysical','checkCount':full['checkCount'],'failed':full['failed']})
 for role,field in [('logical','logical'),('transport','transport'),('execution','execution'),('business-result','result'),('response','response')]:
  value=w['response']['result']if field=='result'else w[field];ck(action+' full preexisting witness '+role,valid(action+'.'+role,value))
 event={'schemaVersion':'purchase-author.event.local.2','authorRevision':'Q1-PURCHASE-AUTHOR.local.1','action':action,'eventId':w['receiptRow']['id'],'tenantId':w['receiptRow']['tenant_id'],'receiptId':w['receiptRow']['id'],'businessResultDocument':{'id':w['receiptRow']['id'],'contentSchemaRevisionId':w['snapshotRow']['response_schema_id'],'contentDigest':'a'*64},'sourceUsedDocument':{'id':w['receiptRow']['id'],'contentSchemaRevisionId':w['snapshotRow']['response_schema_id'],'contentDigest':'b'*64},'createsSecondBusinessEffect':False}
 ck(action+' event interface only',valid(action+'.event',event));ck(action+' event cannot create second effect',not valid(action+'.event',mutate(event,lambda x:x.update(createsSecondBusinessEffect=True))))
 ck(action+' actual codec L exact new interface',valid(action+'.logical',outputs[action]['projections']['L']));ck(action+' codec remains preimage only',outputs[action]['actualFixedContentDigest']is None and not outputs[action]['authorSourcesComplete'])
 # Old R accepted by exact old schema; normalize only version to isolate the structural error.
 old=next(x['candidate']for x in oldEvidence['responseConflict']if x['action']==action);oldSchema=load(OLD/(action+'.response.schema.json'));oldV=env['cls'](oldSchema,registry=oldRegistry,format_checker=env['fc']);ck(action+' preserved old posted valid OLD schema',not list(oldV.iter_errors(old)))
 oldWire=deepcopy(old);oldWire['schemaVersion']='purchase-author.response.local.2';ck(action+' old posted still rejected NEW independent of version',not valid(action+'.response',oldWire))
 newAsOld=deepcopy(w['response']);newAsOld['schemaVersion']='purchase-author.response.local.1';ck(action+' completed nested still rejected OLD independent of version',bool(list(oldV.iter_errors(newAsOld))))
 for label,fn in [('posted',lambda x:x.update(status='posted')),('no receipt',lambda x:x.pop('receipt')),('wrong code',lambda x:x['receipt'].update(commandCode='OTHER')),('UTC no fraction',lambda x:x['receipt'].update(completedAt='2026-10-28T00:00:00Z')),('offset instead UTC6',lambda x:x['receipt'].update(completedAt='2026-10-28T08:00:00.123458+08:00')),('invalid calendar',lambda x:x['receipt'].update(completedAt='2026-02-30T00:00:00.123458Z')),('only result',lambda x:x.clear())]:
  wrong=mutate(w['response'],fn);ck(action+' response negative '+label,not valid(action+'.response',wrong))
 for label,fn in [('future intent',lambda x:x.update(intentRef={'draftId':w['response']['result']['draftId']})),('private authority',lambda x:x.update(execution_json={}))]:ck(action+' transport rejects '+label,not valid(action+'.transport',mutate(w['transport'],fn)))
 wrong=deepcopy(w['execution']);wrong['oldObservation']=peer['actions']['revise']['execution']['oldObservation']if action=='create'else None;ck(action+' old observation branch',not valid(action+'.execution',wrong))
 wrong=deepcopy(w['execution']);wrong['evidence']['authorization']=deepcopy(wrong['evidence']['current_source']);ck(action+' evidence role swap',not valid(action+'.execution',wrong))
 wrong=deepcopy(w['execution']);wrong['receiptId']=w['receiptRow']['id'];ck(action+' execution own future receipt denied',not valid(action+'.execution',wrong))
 objects=w['response']['result']['committedBusinessObjects'];ck(action+' complete17 four types preserve exact model versions',len(objects)==17 and sorted({x['objectType']for x in objects})==['domain_draft','domain_draft_line','domain_draft_reference','domain_draft_revision'] and sum(x['versionKind']=='physical_column'for x in objects)==1 and all(x['versionKind']=='no_independent_version'and'version'not in x for x in objects if x['objectType']!='domain_draft'))
 wrong=deepcopy(w['response']['result']);next(x for x in wrong['committedBusinessObjects']if x['objectType']=='domain_draft_line').update(version='1');ck(action+' immutable result fake version refused',not valid(action+'.business-result',wrong))
 # Physical relationships require more than Schema validity, never claim exact17 is static Schema-only.
 for label,fn in [('missing one committed',lambda x:x['response']['result']['committedBusinessObjects'].pop()),('duplicate identity',lambda x:x['response']['result']['committedBusinessObjects'].__setitem__(1,deepcopy(x['response']['result']['committedBusinessObjects'][0]))),('receipt true persisted',lambda x:x['response']['receipt'].update(replayed=True))]:
  bad=deepcopy(w);fn(bad)
  if label=='receipt true persisted':
   bad['snapshotRow']['response_json']=deepcopy(bad['response']);bad['digests']['responseDigest']=e['digest'](bad['response']);bad['snapshotRow']['response_digest']=bad['digests']['responseDigest'];bad['digestPreimages']['responseDigest']=e['canonical'](bad['response'])
  r=evaluate(bad);ck(action+' physical reject '+label,not r['passed'])
  if label=='receipt true persisted':ck(action+' original replay false CHECK explicitly refuses',any('641/check_constraints/6' in x['name']for x in r['failed']))
  details.append({'action':action,'case':label,'failed':r['failed']})
 # Delivery may be replayed; stored initial snapshot may not.
 wire=deepcopy(w['response']);wire['receipt']['replayed']=True;ck(action+' delivery replay true allowed by wire interface',valid(action+'.response',wire))
 # All three receipt tuple hashes changed together: FK equality can survive; full preimage recomputation must not.
 bad=deepcopy(w);wrongHash=bad['digests']['authorLocalL'];bad['receiptRow']['payload_digest']=wrongHash;bad['snapshotRow']['payload_digest']=wrongHash;bad['executionBindingRow']['payload_digest']=wrongHash;bad['digests']['payloadDigest']=wrongHash;r=evaluate(bad);ck(action+' shared wrong authorL tuple still satisfies FK-only',all(x['passed']for x in r['checks']if x['kind'].startswith('finite tuple match')));ck(action+' recomputation rejects all-table same authorL',not r['passed'] and any('whole canonical payloadDigest'in x['name']for x in r['failed']));details.append({'action':action,'case':'allSameAuthorLWrong','failed':r['failed']})
 for field,col,table in [('responseDigest','response_digest','snapshotRow'),('transportDigest','transport_digest','executionBindingRow'),('executionDigest','execution_digest','executionBindingRow')]:
  bad=deepcopy(w);bad['digests'][field]='0'*64;bad[table][col]='0'*64;r=evaluate(bad);ck(action+' full raw recompute '+field,not r['passed']and any('whole canonical '+field in x['name']for x in r['failed']))
 # Fresh wrappers do not acquire evidence/issuer/current source capability.
 ck(action+' all teaching/qualification negatives preserved',w['actualFixedContentDigest']is None and w['actualScopeDigest']is None and not w['authorSourcesComplete']and not w['issuerProven']and not w['realRowsAllocatedOrWritten'])
# Publisher declaration stays an interface, not a signed or complete consumer.
reg=load(P/'role-registry.candidate.json');oldreg=load(OLD/'role-registry.candidate.json');ck('all14 new IDs isolated old set',not({s['$id']for s in new.values()}&{x['code']for x in oldreg['schemas']}));ck('new role metadata remains unissued',all(x['actualSchemaRevisionId']is None for x in reg['schemas'])and all(not x['runtimeRegistered']and x['actualCommandRevisionId']is None for x in reg['commands']))
for cmd in reg['commands']:
 for role,uri in cmd['roles'].items():ck('role exact '+cmd['action']+' '+role,uri==new[cmd['action']+'.'+role]['$id'])
for pin in reg['schemas']:
 ck('publisher exact Schema digest '+pin['file'],e['digest'](load(P/pin['file']))==pin['schemaDigest'])
manifestBody={'manifestVersion':'PurchaseAuthorPublisherManifest.local.2','publisherCode':'TEACHING-NOT-ISSUED','productRelease':'TEACHING-R2','issuedAt':'2026-10-28T00:00:00.123456Z','issuerTrustOriginal':{'role':'issuer_trust','schemaCode':reg['issuerTrustProfileNotYetIssued'],'original':{'id':peer['actions']['create']['receiptRow']['id'],'contentSchemaRevisionId':peer['actions']['create']['snapshotRow']['response_schema_id'],'contentDigest':'a'*64}},'authorRevision':'Q1-PURCHASE-AUTHOR.local.1','codecProfile':'q1.purchase.author.canonical.local.1','schemaDeclarations':[{'code':p['code'],'schemaDigest':p['schemaDigest']}for p in reg['schemas']],'commandDeclarations':[{'action':c['action'],'commandCode':c['identity']['command'],'unit':c['identity']['unit'],'av':c['identity']['av'],'roles':{role:{'schemaCode':uri,'schemaDigest':next(p['schemaDigest']for p in reg['schemas']if p['code']==uri)}for role,uri in c['roles'].items()}}for c in reg['commands']]}
ck('complete declared publisher interface shape only',valid('publisher-manifest',manifestBody));ck('publisher cannot add self digest/allocated schema IDs',not valid('publisher-manifest',mutate(manifestBody,lambda x:x.update(manifestDigest='a'*64))));ck('publisher trust role cannot relabel source',not valid('publisher-manifest',mutate(manifestBody,lambda x:x['issuerTrustOriginal'].update(role='current_source'))))
# This deliberately remains only a declaration Schema. Completeness/real trust are unimplemented consumer obligations.
manifestLimit=deepcopy(manifestBody);manifestLimit['commandDeclarations'][1]=deepcopy(manifestLimit['commandDeclarations'][0]);details.append({'case':'duplicate command declaration retains structural validity','schemaAccepts':valid('publisher-manifest',manifestLimit),'meaning':'explicitly unimplemented complete-manifest consumer; not evidence of authority'})
for f in ['adopted','actualRowsCreated','writerImplemented','sourceOrIssuerProven']:ck('packet boundary false '+f,load(P/'交审SHA.json')[f]is False)
rootDecision=load(B/'根本地绑定采用决定.json');ck('binding adopted but new role schemas not adopted',rootDecision['localBindingEffective']and not rootDecision['newRoleSchemasAdoptedByThisDecision']and not rootDecision['original306CompleteCompatibilityProven'])
ck('old 24 proposal-only still untouched',load(F/'create.local.result.schema.json')['properties']['effect']['const']=='proposal-only-not-executed'and load(F/'revise.local.result.schema.json')['properties']['effect']['const']=='proposal-only-not-executed')
env['bridge'].stdin.close();assert env['bridge'].wait()==0
out={'scope':'new R2 schema interfaces and exact preexisting teaching witness seams; no issuer/source/writer or full old closure rerun','checks':checks,'total':len(checks),'passed':sum(x['passed']for x in checks),'newRefEdges':edges,'physicalDetail':details,'reusedByteVectorEvidence':str(B/'独立向量结果.json')};(O/'独立有限结果.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');fails=[x for x in checks if not x['passed']]
if fails and not(O/'独立首红.json').exists():(O/'独立首红.json').write_text(json.dumps(fails,ensure_ascii=False,indent=2)+'\n')
after=[{**x,'afterSha256':sha(Path(x['path'])),'stable':sha(Path(x['path']))==x['sha256']}for x in before];assert all(x['stable']for x in after),'source drift stop';(O/'终点指纹.json').write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n');print({'total':len(checks),'passed':sum(x['passed']for x in checks),'failures':fails,'newRefEdges':len(edges),'pinsStable':len(after)})
