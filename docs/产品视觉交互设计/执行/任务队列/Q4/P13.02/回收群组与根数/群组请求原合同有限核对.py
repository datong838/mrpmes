# -*- coding: utf-8 -*-
"""对实际native_only request沿原Schema节点有限核对；不是通用JSON Schema实现。"""
from pathlib import Path
import json,re,uuid,datetime,hashlib
root=Path(__file__).resolve().parents[7]
base=root/'docs/system/新MES系统设计/全波次设计附件'
contract=base/'U25整轮审查/integration465/contracts/subcontract454.business-AV458-bd5b17dff730a7581c3b.schema.json'
doc=base/'U21完整契约/equivalence447/contracts/document.ref.schema.json'
request_schema=json.loads(contract.read_text())['properties']['request']
doc_schema=json.loads(doc.read_text())
visited=set()
def errors(x,s,p='$'):
    visited.add(p)
    out=[]
    if '$ref' in s:
        assert s['$ref']=='urn:mrpmes:equivalence447:document.ref',s['$ref']
        return errors(x,doc_schema,p)
    typ=s.get('type')
    good={'object':isinstance(x,dict),'array':isinstance(x,list),'string':isinstance(x,str),'null':x is None,'boolean':isinstance(x,bool)}
    if typ and not good[typ]:return [p+':type']
    if 'const'in s and x!=s['const']:out.append(p+':const')
    if 'enum'in s and x not in s['enum']:out.append(p+':enum')
    if isinstance(x,str):
        for k,op in [('minLength',lambda n:len(x)<n),('maxLength',lambda n:len(x)>n)]:
            if k in s and op(s[k]):out.append(p+':'+k)
        if 'pattern'in s and not re.search(s['pattern'],x):out.append(p+':pattern')
        if s.get('format')in ['uuid','date','date-time']:
            try:
                if s['format']=='uuid':uuid.UUID(x)
                elif s['format']=='date':datetime.date.fromisoformat(x)
                else:assert datetime.datetime.fromisoformat(x.replace('Z','+00:00')).tzinfo is not None
            except (ValueError,AssertionError):out.append(p+':format')
    if isinstance(x,dict):
        props=s.get('properties',{})
        out += [p+':required:'+k for k in s.get('required',[])if k not in x]
        if s.get('additionalProperties')is False:out += [p+':extra:'+k for k in x if k not in props]
        for k,v in x.items():
            if k in props:out+=errors(v,props[k],p+'/'+k)
    if isinstance(x,list):
        if len(x)<s.get('minItems',0)or len(x)>s.get('maxItems',float('inf')):out.append(p+':length')
        for i,v in enumerate(x):
            if 'items'in s:out+=errors(v,s['items'],p+'/'+str(i))
        if 'contains'in s:
            count=sum(not errors(v,s['contains'],p+'/contains')for v in x)
            if count<s.get('minContains',1):out.append(p+':contains')
    if 'oneOf'in s and sum(not errors(x,b,p+'/choice')for b in s['oneOf'])!=1:out.append(p+':oneOf')
    for b in s.get('allOf',[]):out+=errors(x,b,p+'/allOf')
    if 'not'in s and not errors(x,s['not'],p+'/not'):out.append(p+':not')
    if 'if'in s:
        branch=s.get('then',{})if not errors(x,s['if'],p+'/if')else s.get('else',{})
        out+=errors(x,branch,p+'/conditional')
    return out
p=Path(__file__).resolve().parent
rows=json.loads((p/'作者八目标请求.json').read_text());records=[]
for row in rows:
    e=errors(row['request'],request_schema)
    assert not e,(row['mode'],row['pattern'],e)
    records.append({'mode':row['mode'],'pattern':row['pattern'],'result':'pass'})
report={'result':'pass','scope':'作者八份群组请求按原Schema所达字段有限核对；非完整Schema引擎/真实源资格/完整B/业务验收','records':records,'visitedPaths':len(visited)}
(p/'作者八目标原合同有限核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
