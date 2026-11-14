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
records=[]
for name in ['当前源01-v1完整原字节.json','当前源04-恢复同原键v2.json','当前源07-v3未加工原料实返原字节.json']:
    raw=(p/name).read_bytes();body=json.loads(raw);err=errors(body['request'],request_schema)
    assert not err,(name,err)
    assert body['business']is None and body['qualityIntent']is None and body['writeAdmission']is False
    records.append({'file':name,'sha256':hashlib.sha256(raw).hexdigest(),'result':'pass'})
v1=json.loads((p/records[0]['file']).read_text());v2=json.loads((p/records[1]['file']).read_text());v3=json.loads((p/records[2]['file']).read_text())
assert v1['request']['payload']['subcontractOrder']['expectedVersion']=='9007199254740993'
assert v2['request']['payload']['outputWeightKg']=='0'
assert v3['request']['payload']['sourceAllocations'][0]['physicalEffect']['kind']=='return_unprocessed'
assert v3['request']['payload']['outputLotId']!=v1['request']['payload']['outputLotId']
assert v3['projection']['newNegativeInputNative']=='0'
report={'result':'pass','scope':'实际三份native_only request按原Schema所达节点/DocRef格式/正量not/contains/原CAS与可选0重量有限核对；非通用Schema引擎/完整B/源资格/质量/治理/业务writer验收','contractSHA256':hashlib.sha256(contract.read_bytes()).hexdigest(),'records':records,'visitedPaths':len(visited)}
(p/'实际request原合同有限核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
