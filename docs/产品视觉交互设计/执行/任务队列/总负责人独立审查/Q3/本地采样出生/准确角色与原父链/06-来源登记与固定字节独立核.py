# coding: utf-8
from pathlib import Path
import json,hashlib
p=Path(__file__).resolve().parent;data=json.loads((p/'03-独立实际出生与完整原件.json').read_text());checks=[]
def ck(n,x):checks.append(dict(name=n,status='pass' if x else 'fail'))
def encoded(n,x):
 b=x['canonicalText'].encode();ck(n+'实际正文/bytes/SHA',json.loads(x['canonicalText'])==x['body'] and list(b)==x['utf8Bytes'] and len(b)==x['byteLength'] and hashlib.sha256(b).hexdigest()==x['digest'])
first=data['originals'][0];f=first['source'];reg=f['record']['registration'];s=f['record']['schema'];ck('实际本地record schema生命周期active3',s['state']=='active' and s['version']=='3' and reg['adapterSchemaId']==s['id'] and reg['adapterSchemaVersion']==s['version']);ck('实际登记record依赖全部5handover',reg['state']=='registered' and len(reg['dependencyRegistrationIds'])==5 and set(reg['dependencyRegistrationIds'])=={h['source']['registration']['id'] for h in f['handovers']});ck('同帧记录source读权/期望输入对应',f['current']['accountId']==first['record']['B']['business']['actorId'] and f['record']['incomingOriginal']['id']==first['record']['B']['business']['business']['payload']['sourceInputRevisionId'])
for hand in f['handovers']:
 h=hand['source'];schema=h['schema'];ck(hand['clientPieceKey']+'登记原件/schema同父',h['registration']['state']=='registered' and schema['state']=='active' and h['registration']['originId']==h['original']['raw']['id']);
 for key,digest in [('schemaBytes','schemaDigest'),('rawSchemaBytes','rawSchemaDigest'),('receiptSchemaBytes','receiptSchemaDigest')]:ck(hand['clientPieceKey']+key+'实际SHA',hashlib.sha256(schema[key].encode()).hexdigest()==schema[digest])
for item in data['originals']:
 r=item['record'];pkt=r['packet'];c=r['aggregate']['localBirthOriginals']['content'];encoded(item['kind']+'collection固定内容',c['collection'])
 for group in c['groups']:encoded(item['kind']+'group固定内容',group)
 for piece in r['aggregate']['pieces']:encoded(item['kind']+piece['clientPieceKey']+'事件固定内容',piece['createdEventContent'])
 for key,obj in [('Bbytes',r['B']),('Rbytes',pkt['R']),('Ebytes',pkt['E']),('transportBytes',pkt['transport']),('executionBytes',pkt['privateExecution'])]:
  v=pkt[key];ck(item['kind']+key+'真实完整前像',json.loads(v['canonicalText'])==obj and hashlib.sha256(v['canonicalText'].encode()).hexdigest()==v['digest'])
 ck(item['kind']+'archive/snapshot不偷换provider',pkt['archive']['id']==pkt['R']['result']['effectReceipt']['actualResultSnapshotId'] and pkt['localSnapshot']['formal641Row'] is False and pkt['localReceipt']['formal161CommandReceipt'] is False)
out=dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,scope='explicit local lifecycle and exact bytes, no global issuer permission');(p/'07-来源与固定字节结果.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print({k:out[k] for k in ['total','passed','failed']})
