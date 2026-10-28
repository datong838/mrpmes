# -*- coding: utf-8 -*-
import json,hashlib,re
from pathlib import Path
from decimal import Decimal,getcontext
getcontext().prec=60
R=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists());O=Path(__file__).resolve().parent;B=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/完整净量来源接续';C=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand/demandNetLedgerCatalog.json').read_text());checks=[]
def ck(n,p):checks.append({'name':n,'pass':bool(p)})
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
raw=(R/C['source']).read_bytes();archive=R/('docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/资源成员退出复归/原字节快照/'+C['source']);ck('whole161 current and previous original SHA',hashlib.sha256(raw).hexdigest()==C['sha256']==hashlib.sha256(archive.read_bytes()).hexdigest());M=json.loads(raw)
for n,d in C['tables'].items():
 t=M
 for k in d['pointer'].lstrip('/').split('/'):t=t[int(k)] if isinstance(t,list) else t[k]
 ck('actual complete161 table '+n,t==d['definition']);(O/'准确161完整节点').mkdir(exist_ok=True);(O/'准确161完整节点'/f'{n}.json').write_text(json.dumps(t,ensure_ascii=False,indent=2))
paths=sorted(B.glob('浏览器最终修复后-*-完整四表读取.json'))+[B/n for n in ['浏览器最终修复后504腿只取500.json','浏览器最终修复后504腿补全.json','浏览器最终修复后504腿撤读恢复重读.json','浏览器最终关闭重开整表未取.json']];frames=[];row_count=0
for p in paths:
 x=json.loads(p.read_text());f=x['frame'];res=x['result'];ck(p.name+' independent fullframe digest',hashlib.sha256(canon(f).encode()).hexdigest()==x['frameDigest']);ck(p.name+' no business admission',res['canConvert'] is False and res['availableToConvert'] is None and res['sourceCompleteForBusiness'] is False)
 rows=0
 for n,table in f['tables'].items():
  cols={c['name']:c for c in C['tables'][n]['definition']['columns']}
  for row in table:
   rows+=1;ck(p.name+':'+n+':'+str(rows)+' exact column set',set(row)==set(cols))
   for k,v in row.items():
    col=cols[k]
    if v is None:ck(p.name+':'+str(rows)+':'+k+' null allowed',col['nullable']);continue
    typ=col['type'];ok=True
    if typ=='numeric(20,6)':ok=isinstance(v,str) and re.fullmatch(r'-?(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?',v) is not None
    elif typ=='bigint':ok=isinstance(v,str) and re.fullmatch(r'[1-9][0-9]*',v) is not None and int(v)<=9223372036854775807
    elif typ=='uuid':ok=isinstance(v,str) and re.fullmatch(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}',v) is not None
    elif typ.startswith('varchar('):ok=isinstance(v,str) and len(v)<=int(re.search(r'\d+',typ)[0])
    ck(p.name+':'+str(rows)+':'+k+' physical type subset',ok)
 row_count+=rows
 if res['totals'] is not None:
  t=f['tables'];head=t['demand_request'][0];cur=next(r for r in t['demand_request_revision'] if r['id']==head['current_revision_id']);cn=t['demand_conversion'];cl=t['demand_closure_movement'];summ=lambda rows:sum((Decimal(r['quantity']) for r in rows),Decimal(0));q=Decimal(cur['quantity']);forward=summ([r for r in cn if r['reverses_id'] is None]);reverse=summ([r for r in cn if r['reverses_id'] is not None]);closed=summ([r for r in cl if r['kind']=='close']);reopened=summ([r for r in cl if r['kind']=='reopen']);values={'original':q,'forward':forward,'reverse':reverse,'netConverted':forward-reverse,'closed':closed,'reopened':reopened,'netClosed':closed-reopened,'remaining':q-forward+reverse-closed+reopened};ck(p.name+' independent Decimal all totals',all(Decimal(res['totals'][k])==v for k,v in values.items()))
 frames.append({'path':str(p.relative_to(R)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'state':res['state'],'rows':rows,'remaining':res['totals']['remaining'] if res['totals'] else None})
first=json.loads((B/'浏览器最终修复后504腿只取500.json').read_text());full=json.loads((B/'浏览器最终修复后504腿补全.json').read_text());rest=json.loads((B/'浏览器最终修复后504腿撤读恢复重读.json').read_text());ck('504 first500 unknown full expected count',len(first['frame']['tables']['demand_conversion'])==500 and first['result']['totals'] is None and first['result']['state']=='incomplete' and first['frame']['coverage']['demand_conversion']['expectedCount']==504);ck('504 full includes final original reverse',len(full['frame']['tables']['demand_conversion'])==504 and full['frame']['tables']['demand_conversion'][-1]['reverses_id'] is not None and full['result']['totals']['remaining']=='497.500000');ck('504 restored reread original frame/digest exactly unchanged',full==rest)
result={'scope':'19 final archived fourtable projections, exact columns/basic types and independent Decimal arithmetic; not full SQL or external FK','pass':sum(x['pass'] for x in checks),'fail':sum(not x['pass'] for x in checks),'checks':checks,'frames':frames,'frameCount':len(frames),'projectedRowCount':row_count,'modelPin':{'path':C['source'],'sha256':C['sha256'],'previousWholeArchive':str(archive.relative_to(R)),'fullSemanticReview':False,'actualTables':list(C['tables'])}};(O/'独立原件Decimal首跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'pass':result['pass'],'fail':result['fail'],'frames':len(frames),'rows':row_count,'failed':[x for x in checks if not x['pass']][:10]},ensure_ascii=False))
assert not result['fail']
