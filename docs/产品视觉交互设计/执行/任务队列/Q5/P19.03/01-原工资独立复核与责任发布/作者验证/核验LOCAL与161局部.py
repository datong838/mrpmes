"""Run from repository root; standard LOCAL/378 checks and narrowly scoped 161 column checks."""
import json
import sys
import hashlib
from copy import deepcopy
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource
here=Path(__file__).resolve().parent
input_file=Path(sys.argv[1]) if len(sys.argv)>1 else here/'Node独立新会话完整发布原件.json'
out_dir=Path(sys.argv[2]) if len(sys.argv)>2 else here
bundle=json.loads(input_file.read_text())
schema=json.loads((here/'LOCAL发布codec.schema.json').read_text())
effect=bundle['original']['effect']
checks=[]
for part,body in [('result',effect['result']),('trace',effect['traceBody']),('receipt',effect['receipt'])]:
    validator=Draft202012Validator({**schema,'$ref':'#/$defs/'+part},format_checker=FormatChecker())
    errors=[{'path':list(e.path),'message':e.message} for e in validator.iter_errors(body)]
    checks.append({'part':part,'passed':not errors,'errors':errors})
(out_dir/'LOCAL发布标准Schema核验.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
# Original full business B and exact three-field ordinary identity, not a local substitute.
io=json.loads((here.parent/'普通发布完整原IO.json').read_text())
parent_dir=Path('docs/system/新MES系统设计/全波次设计附件/U21完整契约/contracts440/contracts')
business_registry=Registry()
parent_sources=[]
for name in ['parent-codec-1a41739c364d.schema.json','parent-codec-1bdec5a36c57.schema.json']:
    path=parent_dir/name
    raw=path.read_bytes();doc=json.loads(raw)
    business_registry=business_registry.with_resource(doc['$id'],Resource.from_contents(doc))
    parent_sources.append({'path':str(path),'sha256':hashlib.sha256(raw).hexdigest()})
validator=Draft202012Validator(io['business'],registry=business_registry,format_checker=FormatChecker())
errors=[{'path':list(e.path),'message':e.message} for e in validator.iter_errors(bundle['original']['business'])]
identity=io['identity']
for field in ['commandCode','unitKey','actionVariantKey']:
    if effect['traceBody'][field]!=identity[field] or effect['receipt'][field]!=identity[field]:errors.append({'identity':field})
if effect['objects']['approval_instance']['command_code']!=identity['commandCode']:errors.append({'identity':'approval_instance.command_code'})
business_check={'passed':not errors,'errors':errors,'source':identity['business'],'parentSchemas':parent_sources,'exactIdentity':{k:identity[k] for k in ['commandCode','unitKey','actionVariantKey']},'scope':'complete original business schema and exact identity only; native outer/source execution gates remain false'}
(out_dir/'完整原B与三身份标准核验.json').write_text(json.dumps(business_check,ensure_ascii=False,indent=2))
assert business_check['passed']

# Validate all fourteen publicationSource fields with the original378 refs, including liability.target.
contracts=Path('docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts')
registry=Registry()
for path in contracts.glob('*.json'):
    doc=json.loads(path.read_text())
    if '$id' in doc:registry=registry.with_resource(doc['$id'],Resource.from_contents(doc))
source_schema=json.loads((contracts/'payroll.publication.source.schema.json').read_text())
validator=Draft202012Validator(source_schema,registry=registry,format_checker=FormatChecker())
errors=[{'path':list(e.path),'message':e.message} for e in validator.iter_errors(bundle['review']['proposal']['sourceBody'])]
source_check={'part':'original378 publicationSource and target refs','passed':not errors,'errors':errors,'scope':'document structure only, not formal producer or execution SourceUsed'}
(out_dir/'378完整发布来源标准核验.json').write_text(json.dumps(source_check,ensure_ascii=False,indent=2))
model=json.loads((here.parent/'161发布五表完整原节点.json').read_text())
objects=effect['objects'];column_checks=[]
for table,node in model.items():
    rows=objects[table] if isinstance(objects[table],list) else [objects[table]]
    cols={c['name']:c for c in node['columns']};errors=[]
    for row in rows:
        if set(row)!=set(cols):errors.append({'id':row['id'],'missing':list(set(cols)-set(row)),'extra':list(set(row)-set(cols))})
        for name,col in cols.items():
            if row.get(name) is None:
                if not col['nullable']:errors.append({'id':row['id'],'field':name,'error':'NULL forbidden'})
            elif col['type']=='integer' and (not isinstance(row[name],int) or isinstance(row[name],bool)):errors.append({'id':row['id'],'field':name,'error':'integer'})
    for keys in node.get('unique',[]):
        values=[tuple(str(row[key]) for key in keys) for row in rows]
        if len(values)!=len(set(values)):errors.append({'unique':keys})
    column_checks.append({'table':table,'rows':len(rows),'columns':len(cols),'passed':not errors,'errors':errors,'scope':'exact columns, required nullability, integer and within-new-write-set unique only; not full SQL/FK/formal writer acceptance'})
(out_dir/'161五表原列与非空唯一局部核验.json').write_text(json.dumps(column_checks,ensure_ascii=False,indent=2))
negative=[]
for part,path,value in [('result',['sourceContextUsed'],None),('receipt',['currentSourceUsed'],None),('trace',['controlAfter',0,'row_version'],9007199254741994),('trace',['paidOriginalUnchanged','liabilityControls',0,'paidNet'],None),('trace',['formalIssuerIssued'],True),('trace',['unregisteredNativeOrigin'],{})]:
    body=deepcopy(effect[{'result':'result','receipt':'receipt','trace':'traceBody'}[part]])
    parent=body
    for key in path[:-1]:parent=parent[key]
    parent[path[-1]]=value
    validator=Draft202012Validator({**schema,'$ref':'#/$defs/'+part},format_checker=FormatChecker())
    rejected=not validator.is_valid(body)
    negative.append({'part':part,'path':path,'rejected':rejected})
(out_dir/'LOCAL标准拒绝六项.json').write_text(json.dumps(negative,ensure_ascii=False,indent=2))
assert all(row['rejected'] for row in negative)
print(json.dumps({'localSchemas':checks,'source378':source_check,'columns161':column_checks},ensure_ascii=False))
assert all(c['passed'] for c in checks+column_checks+[source_check])
