# coding: utf-8
from pathlib import Path
from copy import deepcopy
import json,hashlib,datetime,re,subprocess
from jsonschema import Draft202012Validator,FormatChecker,validators,exceptions
r=Path.cwd();o=Path(__file__).resolve().parent;b=r/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/跨模块对接'
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
def canon(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))
manifest=load(b/'M2-record补料来源与稳定指纹.json');paths=[b/'M2-record补料来源与稳定指纹.json',*[b/p for p in manifest['files']],*[r/x['path'] for x in manifest['readSources']],r/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/采样初生B/根有限采用与运行后继.md']
for n in [231,251,258,268,269]:paths+=list((r/'docs/system/新MES系统设计').glob(str(n)+'-*'))
fixed=load(b/'M2-record固定输入与原件.json');supp=load(b/'M2-record交接与初事件补充.json');paths.append(r/supp['rawContract']['modelPath']);before={str(p.relative_to(r)):sha(p) for p in paths}
(o/'02-审前pin.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n')
for p in [b/'M2-record固定输入与原件.json',b/'M2-record交接与初事件补充.json',b/'M2-record交接与初事件补充说明.md',b/'M2-record补料来源与稳定指纹.json']:(o/('审初原字节-'+p.name)).write_bytes(p.read_bytes())
checks=[]
def ck(n,v,detail=None):checks.append(dict(name=n,status='pass' if v else 'fail',detail=detail))
ck('封包所列8文件准确SHA',all(sha(b/p)==h for p,h in manifest['files'].items()));ck('列明5实际来源准确SHA',all(sha(r/x['path'])==x['sha256'] for x in manifest['readSources']))
ck('原固定B/source包准确原SHA',sha(b/'M2-record固定输入与原件.json')=='c1a45676a6792390c56530f9cf84e739909083410fc3607e2dfc68ca102b6ce7')
ck('五旧original逐件完整复用非重新签发',supp['originals'][:5]==fixed['source']['originals'])
ck('新5份完整ID双射原B',len(supp['handovers'])==5 and {x['id'] for x in supp['handovers']}=={x['custody']['handoverInputRevisionId'] for x in fixed['B']['business']['business']['payload']['pieces']})
ck('新ID原先无完整input证据',not any(x['id'] in {z['id'] for z in fixed['source']['originals']} for x in supp['handovers']))
for x in supp['originals']+supp['handovers']:
 ck('正文/原字节/摘要对应 '+x['id'],json.loads(x['bodyBytes'])==x['body'] and canon(x['body'])==x['bodyBytes'] and digest(x['bodyBytes'])==x['bodyDigest'])
new={x['role']:x for x in supp['originals']};declaration=new['LOCAL.QLT02.source-schema-declaration.1']['body'];ck('Schema字节与规范摘要实际前像',canon(declaration['schema'])==declaration['schemaBytes'] and digest(declaration['schemaBytes'])==declaration['schemaDigest'])
bridge=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';before[str(bridge.relative_to(r))]=sha(bridge)
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';proc=subprocess.Popen([node,str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,p,x,s):
 if not isinstance(x,str):return
 proc.stdin.write(json.dumps(dict(pattern=p,value=x))+'\n');proc.stdin.flush();a=json.loads(proc.stdout.readline());assert a['ok']
 if not a['matched']:yield exceptions.ValidationError('actual Node Unicode RegExp failed')
cls=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time']);cls.check_schema(declaration['schema']);validator=cls(declaration['schema'],format_checker=fc)
ps=fixed['B']['business']['business']['payload'];actor=fixed['B']['business']['actorId'];identity=next(x for x in supp['originals'] if x['role']=='SYN-QLT02-identity.1')['body'];collector=identity['actors']['collector'];handling=next(x for x in supp['originals'] if x['role']=='SYN-QLT02-handling.1')['body'];assignment=new['LOCAL.QLT02.storage-observer-assignment.1']['body'];grant=new['LOCAL.QLT02.storage-observation-field-grant.1']['body'];same=new['LOCAL.QLT02.storage-same-person-role-statement.1']['body'];scope={k:collector[k] for k in ['tenantId','legalEntityId','siteId','partnerId','itemId']}
model=load(r/supp['rawContract']['modelPath']);table=next(t for t in model['tables'] if t['name']=='quality_input_evidence_revision');ck('rawContract十列逐值当前161',supp['rawContract']['columns']==table['columns'] and len(table['columns'])==10 and sha(r/supp['rawContract']['modelPath'])==supp['rawContract']['modelSha256'])
eventp=r/next(x['path'] for x in manifest['readSources'] if x['path'].endswith('piece_event.details.schema.json'));ev=cls(load(eventp),format_checker=fc)
def t(s):
 assert re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z',s);return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
lineage=[]
for hand in supp['handovers']:
 h=hand['body']['handover'];ob=hand['body']['initialStateObservation'];raw=hand['raw'];receipt=hand['receipt'];em=hand['initialEventMapping'];body=hand['body'];piece=next(x for x in ps['pieces'] if x['custody']['handoverInputRevisionId']==hand['id']);key=piece['clientPieceKey']
 ck(key+'完整body实际2020-12/Node形状',validator.is_valid(body),[e.message for e in validator.iter_errors(body)])
 ck(key+'完整raw十列与非NULL',set(raw)=={x['name'] for x in table['columns']} and all(v is not None for v in raw.values()))
 ck(key+'本件定位和原record source分层',body['subject']==dict(clientPieceKey=key,sampleCode=piece['sampleCode'],inspectionId=ps['inspection']['id'],planRevisionId=ps['planRevisionId'],lotId=next(x for x in supp['originals'] if x['role']=='SYN-QLT02-inspection.1')['body']['inspection']['lotId'],recordSourceInputRevisionId=ps['sourceInputRevisionId'],recordSourceSystem=ps['sourceSystem'],recordSourceKey=ps['sourceKey']))
 ck(key+'完整raw和local receipt四重归属',raw['id']==hand['id']==receipt['inputRevisionId']==h['inputRevisionId'] and raw['receipt_id']==receipt['id'] and raw['content_digest']==receipt['contentDigest']==hand['bodyDigest'] and raw['schema_revision_id']==declaration['schemaRevisionId'] and (raw['source_system'],raw['source_key'])==(receipt['sourceSystem'],receipt['sourceKey']))
 ck(key+'事件源与typedDetails准确同件',em['source_input_revision_id']==em['typedDetails']['sourceInputRevisionId']==ob['sourceInputRevisionId']==ob['confirmedHandoverInputRevisionId']==hand['id'] and em['clientPieceKey']==key and ev.is_valid(em['typedDetails']))
 expected={'accountId':collector['accountId'],'employeeId':collector['employeeId'],'personId':collector['personId']}
 ck(key+'账号员工自然人非互代',h['actualDepositor']==h['actualReceiver']==expected and raw['created_by']==actor==expected['accountId'] and raw['actual_inspector_id']==expected['employeeId']==em['actual_operator_id']==ob['actualOperatorId'] and ob['actualOperatorAccountId']==expected['accountId'] and ob['actualOperatorPersonId']==expected['personId'] and any(all(z[k]==expected[k] for k in expected) for z in identity['personRelations']))
 ck(key+'handling和专用位置逐原B同父',h['keeperId']==piece['custody']['keeperId']==ob['keeperId']==em['typedDetails']['keeperId'] and h['storageLocationId']==piece['custody']['storageLocationId']==ob['storageLocationId']==em['typedDetails']['storageLocationId']==handling['storage']['id'] and h['policyRevisionId']==piece['handlingPolicyRevisionId']==ob['handlingPolicyRevisionId']==em['typedDetails']['handlingPolicyRevisionId']==handling['handling']['id'])
 ck(key+'采集交接初观察受理完整时序',t(piece['collectedAt'])<=t(h['physicallyReceivedAt'])<=t(h['confirmedAt'])<=t(ob['occurredAt'])<=t(body['receivedAt'])<=t(fixed['observedAt']) and raw['created_at']==receipt['receivedAt']==body['receivedAt'])
 ck(key+'operator与时点从独立观察映射',em['occurred_at']==ob['occurredAt'] and em['occurred_at']!=ps['collectedAt'] and ob['action']=='created' and ob['physicalStatus']=='available' and ob['custodyStatus']=='in_storage' and h['confirmed'] is True)
 ck(key+'留样按真采集时点与原policy',t(ob['retentionUntil'])==t(piece['collectedAt'])+datetime.timedelta(seconds=handling['handling']['retentionSeconds']) and em['typedDetails']['retentionUntil']==ob['retentionUntil'])
 ck(key+'本地scope assignment grant和发生/受理观察窗',body['scope']==scope and all(z[k]==scope[k] for z in [assignment,grant,same] for k in scope) and assignment['actor']==expected and grant['accountId']==expected['accountId'] and assignment['state']==grant['state']=='effective' and all(t(z['validFrom'])<=t(st)<t(z['validUntil']) for z in [assignment,grant] for st in [h['confirmedAt'],ob['occurredAt'],body['receivedAt'],fixed['observedAt']]))
 ck(key+'同人不冒双签且原record职责保持',same['samePerson'] is True and same['independentTwoPersonSignature'] is False and assignment['independentTwoPersonSignature'] is False and collector['duties']==['record'])
 lineage.append(dict(key=key,handoverInputRevisionId=hand['id'],recordSourceInputRevisionId=ps['sourceInputRevisionId'],receiptKind=receipt['kind'],receiptId=receipt['id'],raw=raw,initialEventMapping=em,confirmedAt=h['confirmedAt'],observedAt=ob['occurredAt'],receivedAt=receipt['receivedAt']))
# Independent shape negative probes only: these do not claim a consumer implementation.
for name,edit in [('漏actualReceiver',lambda x:x['handover'].pop('actualReceiver')),('额外未来pieceId',lambda x:x['subject'].update(pieceId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')),('错误UTC尾LF',lambda x:x['initialStateObservation'].update(occurredAt=x['initialStateObservation']['occurredAt']+'\n'))]:
 bad=deepcopy(supp['handovers'][0]['body']);edit(bad);ck('独立Schema负控 '+name,not validator.is_valid(bad))
ck('grant覆盖八字段固定目的非正式租户授权',set(grant['fields'])=={'handover.body','handover.raw','handover.receipt','initialStateObservation','identity.accountEmployeePerson','assignment','handlingPolicy','storageLocation'} and grant['purpose']==assignment['purpose']=='local.quality.physical.record' and grant['formalTenantPermissionIssued'] is False)
ck('明确local source receipt非成功业务回执',all(x['receipt']['kind']=='local_source_received' for x in supp['handovers']) and supp['boundary']['issuedCommandReceipt'] is False and supp['boundary']['domainWrites'] is False)
proc.stdin.close();assert proc.wait()==0
(o/'03-五件精确谱系与本地raw.json').write_text(json.dumps(lineage,ensure_ascii=False,indent=2)+'\n')
after={p:sha(r/p) for p in before};changes={p:dict(before=h,after=after[p]) for p,h in before.items() if h!=after[p]};ck('所审输入前后稳定',not changes,changes)
res=dict(scope='independent supplemental five-material static byte/shape/relationship review; no source issuer or owner runtime test',total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,pinCount=len(before),after=after,changes=changes,actualLocalRegistrationVerified=False,enterpriseIssuerVerified=False,birthQualified=False)
(o/'04-独立结果与末pin.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed','pinCount']}));assert not res['failed']
