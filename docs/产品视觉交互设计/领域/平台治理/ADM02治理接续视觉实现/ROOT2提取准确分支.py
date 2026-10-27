# -*- coding: utf-8 -*-
# Read only original ROOT1 extraction helpers; do not re-run its output section.
from pathlib import Path
import json,hashlib
old=Path(__file__).with_name('提取准确合同.py').read_text();exec(compile(old.split('def selected(')[0],str(__file__),'exec'))
base=json.loads((OUT/'contracts.json').read_text());branches=[]
for d in manifest['details']:
 if not d['commandCode'].startswith('draft.'):continue
 bp=d['businessOriginal'];rp=d['responseOriginal'];br=load(bp['path']);rr=load(rp['path']);bs=pointer(br,bp['pointer']);rs=pointer(rr,rp['pointer'])
 if 'oneOf'in bs:
  for i,(b,r)in enumerate(zip(bs['oneOf'],rs['oneOf'])):
   if i==1:continue
   name=['core','suite','profileAdoption','trustGovernance','routeParameterProfile','samplingMethod','samplingMethodAvailability'][i]
   branches.append({'baseKey':d['actionVariantKey'],'branch':name,'code':d['commandCode'],'Bpin':dict(bp,branchIndex=i),'Rpin':dict(rp,branchIndex=i),'B':expand(b,(br,bp['path'])),'R':expand(r,(rr,rp['path']))})
 else:branches.append({'baseKey':d['actionVariantKey'],'branch':'qualityExemptionScope','code':d['commandCode'],'Bpin':bp,'Rpin':rp,'B':expand(bs,(br,bp['path'])),'R':expand(rs,(rr,rp['path']))})
paths={
'core':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/schemas/master.site.createDraft.request.schema.json',
'profileAdoption':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/schemas/rule.profileAdoption.createDraft.request.schema.json',
'routeParameterProfile':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-nested-design/route_parameter_profile.draft.body.schema.json',
'samplingMethod':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/method.draft.body.schema.json',
'samplingMethodAvailability':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-policy-capabilities/sampling-source-design/availability.draft.body.schema.json'}
bodies={}
for name,p in paths.items():
 x=load(p);used[p]=hashlib.sha256(Path(p).read_bytes()).hexdigest();bodies[name]={'path':p,'schema':expand(x,(x,p))}
# Trust and quality are exactly the previous independently expanded historical typed producers, not Suite bodies.
prior=json.loads((OUT/'sourceBodies.json').read_text());bodies['trustGovernance']=prior['trust'];bodies['qualityExemptionScope']=prior['qualityExemptionScope']
(OUT/'lifecycleBranches.json').write_text(json.dumps({'branches':branches,'bodies':bodies},ensure_ascii=False,indent=2)+'\n')
(DOC/'ROOT2原分支与正文来源.json').write_text(json.dumps({'branches':[dict(x,B=None,R=None)for x in branches],'sources':[{'path':p,'sha256':h}for p,h in used.items()],'boundary':'仅原oneOf展开/原正文定位；不改基线，不代表运行服务'},ensure_ascii=False,indent=2)+'\n')
print(len(branches),'exact additional branch/action pairs')
