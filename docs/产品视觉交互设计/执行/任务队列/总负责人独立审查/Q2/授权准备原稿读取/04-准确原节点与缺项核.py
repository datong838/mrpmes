# coding: utf-8
from pathlib import Path
import json,hashlib
r=Path.cwd();o=Path(__file__).resolve().parent;b=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/授权转单完整来源接续';d=r/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand';load=lambda p:json.loads(p.read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();idx=load(b/'授权转单完整来源读源索引.json');cat=load(d/'demandAuthorizationContractCatalog.json');checks=[];pins={};nodes=[];cache={}
def ck(n,v,detail=None):checks.append(dict(name=n,status='pass' if v else 'fail',detail=detail))
def at(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
for item in idx['sources']:
 p=r/item['path'];h=sha(p);pins[item['path']]=h;ck('准确来源全文SHA '+item['path'],h==item['sha256'])
for mode,z in cat['identities'].items():
 for role in ['nativeRequest','nativeResponse','nativeBusinessResult']:
  entry=z['roles'][role];p=entry['path']
  if p not in cache:cache[p]=load(r/p)
  raw=at(cache[p],entry['pointer']);nodes.append(dict(path=p,pointer=entry['pointer'],sha256=pins.get(p,sha(r/p)),value=raw));ck('准确内层required不增删 '+mode+role,raw.get('required')==entry['schema'].get('required'))
 for chain in z['selectionChain']:
  p=chain['path']
  if p not in cache:cache[p]=load(r/p)
  nodes.append(dict(path=p,pointer=chain['pointer'],sha256=sha(r/p),value=at(cache[p],chain['pointer'])))
a=cat['identities']['authorize']['roles']['nativeRequest']['schema'];c=cat['identities']['convert']['roles']['nativeRequest']['schema'];ck('authorize根独立approval必需','approvalRef'in a['required']);ck('authorize四payload槽全必需',set(a['properties']['payload']['required'])=={'draft','contentDigest','dependencySnapshotId','validationReportId'});ck('convert必须真实既有订单','existingOrder'in c['properties']['payload']['required']);ck('convert行可省','existingOrderLine'not in c['properties']['payload']['required'])
archive=load(b/'161授权转单守恒与行映射原表.json');mp=r/archive['modelPath'];raw=mp.read_bytes();ck('只读当前161全文SHA等已归档模型',hashlib.sha256(raw).hexdigest()==archive['modelSha256']);model=json.loads(raw);del raw
for name in ['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference','draft_dependency_snapshot','draft_validation_report','approval_command_binding','draft_materialization_claim']:
 entry=archive['tables'][name];actual=at(model,entry['pointer']);ck('已归档准确原表 '+name,actual==entry['original']);nodes.append(dict(path=archive['modelPath'],pointer=entry['pointer'],sha256=archive['modelSha256'],value=actual))
report=archive['tables']['draft_validation_report']['original'];cols={x['name'] for x in report['columns']};ck('报告真实区分原创建与正式目标合同',{'source_command_revision_id','command_revision_id','target_schema_revision_id','schema_revision_id','dependency_snapshot_id','draft_revision_id'}<=cols)
for n in [129,130]:
 p=next((r/'docs/system/新MES系统设计').glob(str(n)+'-*'));nodes.append(dict(path=str(p.relative_to(r)),sha256=sha(p),readScope='full relevant report/approval semantics text',value=p.read_text()))
# Existing archive, no new fake rows and no new full model copy.
(o/'05-所读准确节点与原表.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n');after={p:sha(r/p) for p in pins};ck('所核来源前后SHA稳定',after==pins);res=dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,before=pins,after=after,fullModelArchivedAgain=False,readScope='only selected roles/8 exact physical tables/report129130; hashes of48 sources are not full semantic reading');(o/'06-准确来源缺项实际结果.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed']}));print(json.dumps([x for x in checks if x['status']=='fail'],ensure_ascii=False))
