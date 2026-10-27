"""Recheck independent preserved witnesses and new caller-built cases only.
Never imports author tests. Only this independent directory is written.
"""
from pathlib import Path
from copy import deepcopy
import hashlib,json,importlib.util,sys
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').exists());GUARD=HERE.parent.parent/'语义守卫/sampling_birth_guard.py';load=lambda p:json.loads(p.read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
raw=GUARD.read_bytes();guard_sha=sha(raw);spec=importlib.util.spec_from_file_location('independent_repair_target',GUARD);target=importlib.util.module_from_spec(spec);spec.loader.exec_module(target)
first=load(HERE/'独立首轮结果.json');checks=[];inputs=[]
def run(name,case,expected):
 before=json.dumps(case,sort_keys=True)
 try:result=target.inspect_resolution(**case);crash=None
 except Exception as e:result=None;crash=type(e).__name__+': '+str(e)
 assert before==json.dumps(case,sort_keys=True),'mutated input'
 matched=crash is None and result['structuralStatus']==expected
 negative_qualification=crash is None and result['admission']in ['incomplete','rejected']and not result['actualWriterAuthorized']and not result['historicalProofSuccessProven']and result['actualR']is None
 checks.append({'name':name,'expected':expected,'result':result,'crash':crash,'matched':matched,'qualificationRemainedNegative':negative_qualification});inputs.append({'name':name,'case':case,'teachingOnly':True})
for c in first['checks']:run('preserved independent first round: '+c['name'],deepcopy(c['case']),c['expectedStructuralStatus'])
base=deepcopy(first['checks'][0]['case']);u=lambda n:'a008abcd-00ab-40ab-80ab-'+str(n).zfill(12)
for key,value,label in [('previous_resolution_id',base['previous_resolution']['id'].upper(),'predecessor self-cycle using SQL UUID equivalent PK'),('previous_resolution_id',base['resolution']['id'].upper(),'known two-row previous/current cycle'),('action','unquarantine','previous action cannot contradict quarantine result')]:
 c=deepcopy(base);c['previous_resolution'][key]=value;run(label,c,'rejected')
# A distinct baseline newborn built from the independently constructed row, no
# current/historical fixtures or author code reused.
r=deepcopy(base['previous_resolution']);r.update(before_version='0',after_version='1',before_status=None,after_status='active',action='created',impact_snapshot_id=None,approval_binding_id=None,previous_resolution_id=None)
c=deepcopy(base['before_control']);c.update(version='1',status='active',current_resolution_id=r['id'])
born={'mode':'ordinary_new_birth','resolution':r,'after_control':c,'subject':deepcopy(base['subject'])}
run('independent full newborn double NULL only',deepcopy(born),'passed')
for proof in ['impact_snapshot_id','approval_binding_id']:
 case=deepcopy(born);case['resolution'][proof]=u(99);run('newborn single proof '+proof,case,'rejected')
case=deepcopy(born);case['resolution'].update(impact_snapshot_id=u(98),approval_binding_id=u(99));run('ordinary writer cannot select dual-proof history',deepcopy(case),'rejected');case['mode']='historical_head_read';run('history shape retains dual-proof but qualification stays incomplete',case,'passed')
for field,value in [('before_version','1'),('after_version','2'),('before_status','active'),('previous_resolution_id',u(88)),('after_status','invalidated')]:
 case=deepcopy(born);case['resolution'][field]=value;run('fake newborn '+field,case,'rejected')
case=deepcopy(born);case['before_control']=deepcopy(born['after_control']);run('no birth over existing control',case,'rejected')
for row in ['resolution','after_control','subject']:
 case=deepcopy(born);case[row]['admission']='passed';run('closed internal raw row cannot add admission '+row,case,'rejected')
for value in [None,[],{},'caller-unparsed-row']:
 for row in ['resolution','after_control','subject']:
  case=deepcopy(born);case[row]=deepcopy(value);run('malformed JSON '+row+' '+repr(value),case,'rejected')
case=deepcopy(base)
for row,key in [('resolution','control_id'),('resolution','previous_resolution_id'),('before_control','current_resolution_id'),('subject','object_id'),('subject','id')]:case[row][key]=case[row][key].upper()
run('multi-field SQL UUID uppercase equivalence across rows',case,'passed')
# Subject row_version belongs to bridge lifecycle, not target control CAS.
case=deepcopy(born);case['subject']['row_version']='9007199254740993';run('large bridge lifecycle independent of target CAS1',case,'passed')
for token in ['0','01','-1','9223372036854775808','9\n',9,True]:
 case=deepcopy(born);case['subject']['row_version']=token;run('invalid bridge signed64 lifecycle '+repr(token),case,'rejected')
for action,status in [('quarantine','quarantined'),('unquarantine','active'),('invalidate','invalidated')]:
 case=deepcopy(base);case['resolution'].update(action=action,after_status=status);case['after_control']['status']=status;run('independent continuous later '+action,case,'passed')
 case=deepcopy(base);case['resolution'].update(action=action,after_status=status,impact_snapshot_id=None);case['after_control']['status']=status;run('later missing actual proof '+action,case,'rejected')
for row,key in [('resolution','before_version'),('resolution','after_version'),('after_control','version'),('before_control','version'),('previous_resolution','before_version'),('previous_resolution','after_version')]:
 case=deepcopy(base);case[row][key]+='\n';run('ECMA tail LF all version locations '+row+'.'+key,case,'rejected')
assert sha(GUARD.read_bytes())==guard_sha,'guard changed during review'
for p,h in first['targetPins'].items():
 if p.endswith('.schema.json'):assert sha((ROOT/p).read_bytes())==h,'mirror changed'
report={'scope':'independent repaired guard check; first10 reused from our preserved independent inputs, further own teaching cases, no author tests or authorized source/WU','guardSHA256':guard_sha,'firstRoundGuardSHA256':next(v for k,v in first['targetPins'].items()if k.endswith('sampling_birth_guard.py')),'checks':checks,'passed':sum(c['matched']and c['qualificationRemainedNegative']for c in checks),'failed':sum(not(c['matched']and c['qualificationRemainedNegative'])for c in checks),'scriptSHA256':sha(Path(__file__).read_bytes()),'allSourceIssuerWriterQualificationStillUnproven':True}
outputs={'修后独立复核结果.json':report,'修后独立教学输入.json':{'teachingOnly':True,'cases':inputs}}
for name,obj in outputs.items():
 text=json.dumps(obj,ensure_ascii=False,indent=2)+'\n';p=HERE/name
 if '--check'in sys.argv:assert p.read_text()==text
 else:p.write_text(text)
if '--check'not in sys.argv:
 p=HERE/('修后guard原字节-'+guard_sha+'.py')
 if p.exists():assert p.read_bytes()==raw
 else:p.write_bytes(raw)
print(json.dumps({'cases':len(checks),'passed':report['passed'],'failed':report['failed'],'guardSHA256':guard_sha,'failures':[x for x in checks if not x['matched']]},ensure_ascii=False))
assert report['failed']==0,'independent repair counterexample(s)'
