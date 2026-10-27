# coding: utf-8
from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/采购正文注册完整候选';O=Path(__file__).parent;read=lambda n:json.loads((P/n).read_text());orig=read('exact-original-B-pins.json');pins=[]
for p in orig['sourcePins']:
 x=hashlib.sha256((R/p['path']).read_bytes()).hexdigest();pins.append({'path':p['path'],'expected':p['sha256'],'actual':x,'matches':x==p['sha256']})
checks=[]
for k,e in orig['entries'].items():
 p=e['businessPin'];v=json.loads((R/p['path']).read_text())
 for z in p['pointer'].strip('/').split('/'):v=v[int(z)] if isinstance(v,list) else v[z]
 checks.append({'phase':k,'Bexact':v==e['B']})
strip=lambda s:{k:v for k,v in s.items() if k not in ['$id','$schema','$comment','title']}
body=strip(read('body.source475.schema.json'));line=strip(read('line.source475.schema.json'));old=orig['entries']['create']['B']['properties']['payload'];assert body==strip(old);assert line==strip(old['properties']['lines']['items'])
localLine=strip(read('line.local.schema.json'));candidateLine=json.loads(json.dumps(line));candidateLine['properties']['clientLineKey']['maxLength']=128;candidateLine['properties']['clientLineKey']['pattern']='^[^\\u0000]*$';assert localLine==candidateLine
localBody=strip(read('body.local.schema.json'));candidateBody=json.loads(json.dumps(body));candidateBody['properties']['lines']['items']={'$ref':read('line.local.schema.json')['$id']};assert localBody==candidateBody
mp=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=json.loads(mp.read_text());excerpt=read('161注册草稿与供方准确原表.json');print('table type',type(excerpt['tables']).__name__)
rows=excerpt['tables'];rows=rows.values() if isinstance(rows,dict) else rows;model=[]
for x in rows:
 table=x.get('definition',x);ptr=x.get('pointer');actual=m['tables'][int(ptr.split('/')[-1])] if ptr else next(t for t in m['tables'] if t['name']==table['name']);model.append({'name':table['name'],'exactModelValue':table==actual})
assert all(x['exactModelValue'] for x in model)
after={x['file']:hashlib.sha256((P/x['file']).read_bytes()).hexdigest() for x in read('最终交审SHA.json')['files']};assert all(after[x['file']]==x['sha256'] for x in read('最终交审SHA.json')['files']);r={'scope':'独立原B/SHA和source2000→local128唯一Schema差异核证，不改原B或59源采用','originalPins':pins,'originalBusinessValues':checks,'sourceBodyExactlyOriginalCreatePayload':True,'sourceLineExactlyOriginal475Line':True,'localLineDifferenceOnly128AndNulPattern':True,'localBodyDifferenceOnlyLocalLineRef':True,'original161Tables':model,'finalCandidateFilesStable':after,'pass':all(x['matches'] for x in pins) and all(x['Bexact'] for x in checks)};(O/'06-原B源与明确表示差异.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print('source pins',len(pins),'Bvalues',len(checks),'pass',r['pass']);assert r['pass']
