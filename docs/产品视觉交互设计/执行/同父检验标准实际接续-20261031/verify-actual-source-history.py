# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib
r=Path.cwd();d=r/'docs/产品视觉交互设计/执行/同父检验标准实际接续-20261031';x=json.loads((d/'五依据十五动作原文.json').read_text());before=json.loads((d/'五依据草稿与实际委托原文.json').read_text());canonical=lambda v:json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'));digest=lambda v:hashlib.sha256(canonical(v).encode()).hexdigest();roles=x['delegation']['roles'];assert len(set(roles.values()))==3;assert len(x['sources'])==5 and len(x['sourceHistory'])==15
originals={v['kind']:v for v in before['sources']}
for v in x['sources']:
 assert v['state']=='issued' and v['current'] and v['control']=={'state':'active','version':'1'}
 assert v['body']==originals[v['kind']]['body'] and v['revisionId']==originals[v['kind']]['revisionId'] and v['draftId']==originals[v['kind']]['draftId']
 assert digest(v['body'])==v['contentDigest']==v['review']['contentDigest']
 assert v['review']['actorId']==roles['reviewer'] and v['issuance']['actorId']==roles['issuer']
 history=[h for h in x['sourceHistory'] if h['document']['kind']==v['kind']];assert len(history)==3
 assert [h['command'] for h in history]==['local.quality-method.source.draft','local.quality-method.source.review','local.quality-method.source.issue']
 assert [h['actorId'] for h in history]==[roles['author'],roles['reviewer'],roles['issuer']]
 assert all(h['document']['body']==v['body'] and h['document']['revisionId']==v['revisionId'] and h['sourceScope']==x['delegation']['scope'] for h in history)
 assert v['origin']==x['delegation']['scope']['origin']
assert len(set(h['receiptId'] for h in x['sourceHistory']))==15
sampling=next(v for v in x['sources'] if v['kind']=='sampling_policy');assert sampling['body']['sampleSizeMinimum']==sampling['body']['sampleSizeMaximum']==5 and sampling['body']['sharingMode']=='independent'
coverage=next(v for v in x['sources'] if v['kind']=='coverage_policy');assert [s['routeStepKey'] for s in coverage['body']['steps']]==['S1','S2'] and all(s['inspectionRequirement']=='inspect' for s in coverage['body']['steps'])
assert x['delegation']['scope']['origin']['specDraft']['id']=='5f4e7792-4072-40a0-81e5-3c86464f45d2';assert x['delegation']['scope']['methodId']=='67b00a77-7a80-474a-a43a-081609638e28'
out={'passed':True,'documents':5,'actualSourceActions':15,'scope':'actual visible LOCAL source history: same original body and revision through independent review and issuance, exact parent/method/actor identity and receipt uniqueness; not enterprise signing or whole product validation','origin':x['delegation']['scope']['origin'],'methodId':x['delegation']['scope']['methodId'],'methodContentDigest':x['delegation']['scope']['methodContentDigest'],'inputFileSha256':hashlib.sha256((d/'五依据十五动作原文.json').read_bytes()).hexdigest()};(d/'五依据独立原文核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps(out,ensure_ascii=False))
