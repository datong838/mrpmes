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
business_schema=json.loads(contract.read_text())
outcome_schema=json.loads(contract.with_name('subcontract454.outcome-AV458-bd5b17dff730a7581c3b.schema.json').read_text())
result_schema=json.loads(contract.with_name('subcontract454.result-AV458-bd5b17dff730a7581c3b.schema.json').read_text())
committed_schema=json.loads((base/'U25整轮审查/integration462/contracts/committed.objects.schema.json').read_text())
visited=set()
def errors(x,s,p='$'):
    visited.add(p)
    out=[]
    if '$ref' in s:
        ref=s['$ref']
        if ref=='urn:mrpmes:equivalence447:document.ref':return errors(x,doc_schema,p)
        if ref=='urn:mrpmes:integration465:subcontract454.outcome-AV458-bd5b17dff730a7581c3b':return errors(x,outcome_schema,p)
        if ref=='urn:mrpmes:layout462:committed.objects':
            key=x['objectType'];assert {'$ref':'#/$defs/'+key}in committed_schema['oneOf']
            return errors(x,committed_schema['$defs'][key],p)
        raise AssertionError(ref)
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
files=['实际08-原键恢复预约部分释放与三行出生.json','实际09-全释放且同位置existing不重复出生.json','实际11-目标child_availability_create办理原结果.json','实际12-目标availability_create办理原结果.json','实际13-目标all_existing办理原结果.json','最新源20-预约释放及子可用出生原结果.json']
records=[]
for name in files:
    body=json.loads((p/name).read_text());b=body['nativeBusinessCandidate'];r=body['nativeResultCandidate'];be=errors(b,business_schema);oe=errors(r['outcome'],outcome_schema);resultErrors=errors(r,result_schema)
    assert not be,(name,be)
    assert not oe,(name,oe)
    assert resultErrors==['$/sourceUsed:type'],(name,resultErrors)
    assert body['nativeAdmission']is False
    records.append({'file':name,'result':'pass_selected_B_outcome_committed','nativeFullResult':'sourceUsed_incomplete_expected','nativeResultErrors':resultErrors,'nativeSourceUsed':None})
report={'result':'pass','scope':'六实际本地任务B/outcome/typed committed所达字段有限核对，完整native R预期sourceUsed欠证；非通用Schema引擎/原native来源及政策兼容验收','records':records,'visitedPaths':len(visited)}
(p/'六实际B-R字段及明确欠源有限核对.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
