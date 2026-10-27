"""Independent bounded teaching inputs; does not import/run author tests.
Only this independent review folder is written, and first-red files are never overwritten.
"""
from pathlib import Path
from copy import deepcopy
import importlib.util,json,hashlib,sys
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').exists());PACK=HERE.parent.parent
GUARD=PACK/'语义守卫/sampling_birth_guard.py';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();load=lambda p:json.loads(p.read_text())
pins={str(GUARD.relative_to(ROOT)):sha(GUARD)}
for p in HERE.parent.glob('*.schema.json'):pins[str(p.relative_to(ROOT))]=sha(p)
spec=importlib.util.spec_from_file_location('independent_guard_target',GUARD);target=importlib.util.module_from_spec(spec);spec.loader.exec_module(target)
u=lambda n:'a008abcd-00ab-40ab-80ab-'+str(n).zfill(12)
T='2026-10-28T08:00:00.123456Z';CONTROL='quality_sampling_collection_control'
def chain():
 common={'tenant_id':u(1),'created_at':T,'created_by':u(2)}
 # Predecessor is itself a non-initial immutable quarantine event at version2.
 p={**common,'id':u(10),'collection_id':u(3),'control_id':u(4),'inspection_id':u(5),'before_version':'1','after_version':'2','before_status':'active','after_status':'quarantined','action':'quarantine','impact_snapshot_id':u(6),'approval_binding_id':u(7),'source_input_revision_id':u(8),'receipt_id':u(9),'occurred_at':T,'actual_operator_id':u(11),'reason':'independent predecessor','previous_resolution_id':u(12)}
 r={**deepcopy(p),'id':u(13),'before_version':'2','after_version':'3','before_status':'quarantined','after_status':'active','action':'unquarantine','previous_resolution_id':p['id'],'reason':'independent current'}
 old={**common,'id':u(4),'collection_id':u(3),'inspection_id':u(5),'version':'2','status':'quarantined','current_resolution_id':p['id'],'formal_subject_id':u(14),'formal_subject_kind':CONTROL}
 current={**deepcopy(old),'version':'3','status':'active','current_resolution_id':r['id']}
 subject={'id':u(14),'tenant_id':u(1),'created_at':T,'row_version':'9','subject_kind':CONTROL,'object_id':u(4)}
 return {'mode':'disposition','resolution':r,'after_control':current,'before_control':old,'previous_resolution':p,'subject':subject}

def run(name,case,expected):
 before=json.dumps(case,sort_keys=True);result=target.inspect_resolution(**case);assert json.dumps(case,sort_keys=True)==before,'input mutated'
 assert result['admission']in ['incomplete','rejected']and result['actualWriterAuthorized']is False and result['actualR']is None and result['historicalProofSuccessProven']is False
 record={'name':name,'expectedStructuralStatus':expected,'actualStructuralStatus':result['structuralStatus'],'matched':result['structuralStatus']==expected,'case':case,'result':result,'targetPins':pins}
 if not record['matched']:
  file=HERE/('首红-'+str(sum(1 for p in HERE.glob('首红-*.json'))+1)+'.json')
  file.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
 return record
checks=[]
checks.append(run('independent continuous chain baseline (qualification remains incomplete)',chain(),'passed'))
bad=chain();bad['previous_resolution']['before_version']='0';checks.append(run('predecessor noncreated before0 with before status/previous nonNULL violates old161CHECK',bad,'rejected'))
bad=chain();bad['previous_resolution']['before_version']='1\n';checks.append(run('predecessor SQL bigint token trailing LF must not pass Python dollar-pattern',bad,'rejected'))
bad=chain();bad['previous_resolution']['before_version']='1';bad['previous_resolution']['after_version']='4';bad['resolution'].update(before_version='4',after_version='5');bad['before_control']['version']='4';bad['after_control']['version']='5';checks.append(run('predecessor own CAS jump1to4 impossible under actual original CHECK',bad,'rejected'))
bad=chain();bad['resolution']['id']=bad['previous_resolution']['id'].upper();bad['after_control']['current_resolution_id']=bad['resolution']['id'];checks.append(run('same SQL immutable resolution PK cannot be both previous and new different row',bad,'rejected'))
for key in ['control_id','collection_id','inspection_id','tenant_id']:
 bad=chain();bad['previous_resolution'][key]=u(99);checks.append(run('predecessor wrong '+key,bad,'rejected'))
bad=chain();bad['resolution']['control_id']=bad['resolution']['control_id'].upper();bad['subject']['object_id']=bad['subject']['object_id'].upper();checks.append(run('SQL UUID equivalent uppercase accepted',bad,'passed'))
for p,h in pins.items():assert sha(ROOT/p)==h,'target drift'
report={'scope':'independent caller-built finite chain probes only; no author fixtures/tests reused, no qualified source/writer proof','targetPins':pins,'checks':checks,'passed':sum(x['matched']for x in checks),'failed':sum(not x['matched']for x in checks),'allQualificationBitsStayedNegative':True}
p=HERE/'独立首轮结果.json';assert not p.exists(),'do not overwrite original first round';p.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'cases':len(checks),'matched':report['passed'],'red':report['failed'],'redNames':[x['name']for x in checks if not x['matched']]},ensure_ascii=False))
