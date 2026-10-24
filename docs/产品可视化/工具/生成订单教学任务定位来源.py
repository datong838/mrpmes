# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib
V=Path(__file__).resolve().parents[1];R=V.parents[1]
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def resolve(ref):
 p=R/ref['path'];assert sha(p)==ref['sha256'];x=load(p)
 for k in ref.get('pointer','').split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x
product=load(V/'原型/public/data/product.json');forms=load(V/'原型/public/data/forms.json')['actions'];model=load(V/'原型/public/data/model.json')['source'];current=load(R/'docs/project-memory/10-当前设计状态.json')['working_model'];assert all(current[k]==model[k] for k in ['path','sha256']);resolve(model);selectionRef=product['source']['actions'];selection=resolve(selectionRef)
expected=[('settle','FIN-01','UNIT515-029bde207a390d698ae0b91c','AV458-7ed712f1e937cfca8766','settlement.confirmSources','确认结算来源与价税'),('receive1','FIN-04','UNIT515-757bdb499c2556faad586463','AV458-6a45e8c56c534f98bc31','payment.registerActual','登记已实际发生的收款'),('receive2','FIN-04','UNIT515-757bdb499c2556faad586463','AV458-6a45e8c56c534f98bc31','payment.registerActual','登记已实际发生的收款'),('allocate1','FIN-03','UNIT515-69875a39763caee5d22d321d','AV458-63433c9e155a12dc1973','payment.allocate','核销原款与债务'),('allocate2','FIN-03','UNIT515-69875a39763caee5d22d321d','AV458-63433c9e155a12dc1973','payment.allocate','核销原款与债务')]
links=[]
for step,pageId,unit,av,code,title in expected:
 a=next(a for a in product['actions'] if a['unit']==unit);f=next(f for f in forms if f['unit']==unit);assert (a['av'],a['code'],a['caller'])==(av,code,'interactive_main');assert (f['av'],f['code'])==(av,code)
 page=next(p for p in product['pages'] if p['pageId']==pageId);assert any(x['unit']==unit and x['exposedAsButton'] is True for x in page['actualActions']);entry=resolve(a['source']);assert (entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['pageId'],entry['callerMode'])==(unit,av,code,pageId,'interactive_main');assert entry['business']==f['rootSource'];resolve(f['rootSource']);matches=[(i,e) for i,e in enumerate(selection['entries']) if e['unitKey']==unit and e['actionVariantKey']==av and e['commandCode']==code];assert len(matches)==1;idx,s=matches[0];assert s['pageId']==pageId and s['futureMode']=='interactive_main' and s['designCandidateSelected'] and s['newSubmissionAllowed'] and not s['runtimePermissionIssued']
 links.append({'step':step,'pageId':pageId,'unit':unit,'av':av,'code':code,'title':title,'caller':'interactive_main','actionSource':a['source'],'rootSource':f['rootSource'],'selectionSource':{**selectionRef,'pointer':'/entries/'+str(idx)}})
refs=[{'path':'docs/system/新MES系统设计/54-全链路设计算例与异常结果推演.md','sha256':'12aea26959454367de83068c0e57aefc805b09a294a2dbb266516091ed34ff34'},{'path':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeRoles514/P1-结算票据日息端云岗位/19入口端云事件与FIN岗位联合设计514.md','sha256':'043cb18b2519e1a84491577b736ecd72ea7f8d38fe22b562dcff764a189b682e'}]
for ref in refs:assert sha(R/ref['path'])==ref['sha256']
out={'kind':'review_story_task_location_only_not_business_context','modelSource':model,'selectionSource':selectionRef,'references':refs,'links':links,'scope':'5财务教学截点只定位3准确人工任务，不带教学对象/金额/来源/批准，不自动打开或执行。'}
(V/'原型/src/order-story-task-sources.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'links':5,'units':3,'currentModel':current['version'],'businessCalls':0}))
