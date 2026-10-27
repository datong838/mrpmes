"""Independent standard DTO shapes and minimal-delta integrity. No guard/WU.
This folder only; --check recomputes exact evidence without writing artifacts.
"""
from pathlib import Path
from copy import deepcopy
import hashlib,json,re,subprocess,sys
from jsonschema import validators,FormatChecker,exceptions
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').exists());load=lambda p:json.loads(p.read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
reg=load(HERE/'mirror-registry.json');source=load(HERE/'source-pins.json');modelpin=load(HERE/'model-delta.json')['baseModelPin'];model=load(ROOT/modelpin['path']);candidate=load(HERE/'candidate-model-tables.json')['tables'];delta=load(HERE/'model-delta.json');checks=[]
def check(name,ok):assert ok,name;checks.append({'name':name,'passed':True})
for p,h in source['pins'].items():check('original pin '+p,sha((ROOT/p).read_bytes())==h)
# Apply exact candidate operations in RAM, never overwrite model.
patched=deepcopy(model)
for op in delta['operations']:
 path=op['path'].split('/')[1:];n=patched
 for k in path[:-1]:n=n[int(k)]if type(n)is list else n[k]
 key=path[-1]
 if op['op']=='replace':assert n[key]==op['old'];n[key]=op['value']
 else:assert op['op']=='add'and key=='-';n.append(op['value'])
check('only table603 model structure changes',all(t==model['tables'][i]for i,t in enumerate(patched['tables'])if i!=603))
for item in candidate.values():
 pointer=item['sourcePin']['pointer'];i=int(pointer.rsplit('/',1)[1]);check('candidate full table '+str(i),patched['tables'][i]==item['definition'])
 old=model['tables'][i];new=item['definition'];check('all FK retained '+str(i),new['foreign_keys']==old['foreign_keys']);check('all unique/index retained '+str(i),all(new[k]==old[k]for k in ['unique','primary_key','indexes']));check('all original CHECK retained '+str(i),new['check_constraints'][:len(old['check_constraints'])]==old['check_constraints'])
check('two nullable deltas plus one CHECK exactly',len(delta['operations'])==3)
for i in [595,598,602]:
 t=patched['tables'][i];generated=next(c for c in t['columns']if c['name']=='formal_subject_kind');check('generated immutable kind '+str(i),generated['generated']=='STORED'and generated['input_writable']is False and generated['generation_expression']=="'"+t['name']+"'")
check('collection current resolution strongly bound to current version/status',any(f['columns']==['tenant_id','current_resolution_id','id','collection_id','inspection_id','version','status']and f['target_columns']==['tenant_id','id','control_id','collection_id','inspection_id','after_version','after_status']for f in patched['tables'][602]['foreign_keys']))
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';BRIDGE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';bridge=subprocess.Popen([NODE,str(BRIDGE)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pattern,instance,schema):
 if type(instance)is not str:return
 bridge.stdin.write(json.dumps({'pattern':pattern,'value':instance})+'\n');bridge.stdin.flush();r=json.loads(bridge.stdout.readline());assert r['ok'],r
 if not r['matched']:yield exceptions.ValidationError('Node ECMA Unicode pattern mismatch')
cls=validators.extend(validators.Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time'])
schemas={};validators_by={}
for entry in reg['resources']:
 raw=(HERE/entry['file']).read_bytes();check('mirror exact SHA '+entry['file'],sha(raw)==entry['fileSHA256']);s=json.loads(raw);check('exact actual2020 dialect '+entry['table'],s['$schema']=='https://json-schema.org/draft/2020-12/schema');cls.check_schema(s,format_checker=fc);check('standard check_schema '+entry['table'],True);schemas[entry['table']]=s;validators_by[entry['table']]=cls(s,format_checker=fc)
 # No external references are invented here.
 check('standalone no fake refs '+entry['table'],'"$ref"'not in raw.decode())
u=lambda n:'d0080000-0000-4000-8000-'+str(n).zfill(12)
stamp='2026-10-28T00:00:00.123456Z'
def sample(s):
 if 'const'in s:return deepcopy(s['const'])
 if 'anyOf'in s:return sample(s['anyOf'][0])
 if 'enum'in s:return s['enum'][0]
 t=s.get('type')
 if t=='null':return None
 if t=='integer':return max(0,s.get('minimum',0))
 if s.get('format')=='uuid':return u(1)
 if s.get('format')=='date-time':return stamp
 return '1'
fixtures={name:{k:sample(s)for k,s in schema['properties'].items()}for name,schema in schemas.items()}
for i,name in enumerate(fixtures):fixtures[name]['id']=u(10+i)
piece=fixtures['quality_sample_piece_control'];piece.update(physical_status='available',custody_status='in_storage',active_attempt_id=None,lifecycle_version='9007199254740993')
fixtures['quality_measurement_attempt_control'].update(status='reserved',version='9007199254740993')
control=fixtures['quality_sampling_collection_control'];control.update(status='active',version='1',current_resolution_id=u(13))
resolution=fixtures['quality_sampling_collection_resolution'];resolution.update(control_id=control['id'],collection_id=control['collection_id'],inspection_id=control['inspection_id'],before_version='0',after_version='1',before_status=None,after_status='active',action='created',impact_snapshot_id=None,approval_binding_id=None,previous_resolution_id=None)
cases=[];case_inputs=[]
def run(name,table,row,expected,meaning='DTO shape only'):
 errors=list(validators_by[table].iter_errors(row));actual=not errors;assert actual is expected,(name,[e.message for e in errors[:2]])
 cases.append({'name':name,'table':table,'expectedValid':expected,'actualValid':actual,'matched':True,'meaning':meaning,'errors':[{'path':list(e.path),'schemaPath':list(e.schema_path),'message':e.message[:250]}for e in errors[:2]]});case_inputs.append({'name':name,'row':deepcopy(row),'teachingOnly':True,'issuerOrSourceQualified':False})
for table,row in fixtures.items():
 run('full complete read DTO '+table,table,row,True)
 for field in schemas[table]['required']:
  bad=deepcopy(row);bad.pop(field);run('missing '+table+'.'+field,table,bad,False)
 bad=deepcopy(row);bad['futureProofInput']=u(99);run('closed no future public-proof field '+table,table,bad,False)
 if table.endswith('_control'):
  bad=deepcopy(row);bad['formal_subject_kind']='foreign_kind';run('wrong generated kind '+table,table,bad,False)
  version='lifecycle_version'if'life'in schemas[table]['properties']else('lifecycle_version'if'lifecycle_version'in row else'version')
  for value in ['0','-1','01','9223372036854775808','1\n',1,True]:
   bad=deepcopy(row);bad[version]=value;run('bad CAS '+table+' '+repr(value),table,bad,False)
  bad=deepcopy(row);bad[version]='9223372036854775807';run('MAX BIGINT '+table,table,bad,True)
for field in ['current_resolution_id']:
 bad=deepcopy(control);bad[field]=None;run('no null current head '+field,'quality_sampling_collection_control',bad,False)
for impact,approval,expected in [(None,None,True),(u(21),None,False),(None,u(22),False),(u(21),u(22),True)]:
 bad=deepcopy(resolution);bad.update(impact_snapshot_id=impact,approval_binding_id=approval);run('created proof pair '+str((impact is not None,approval is not None)),'quality_sampling_collection_resolution',bad,expected,'physical shape allows dual-proof history but no historical source or admission proven')
for field,value in [('before_version','1'),('after_version','2'),('before_status','active'),('previous_resolution_id',u(99)),('after_status','quarantined')]:
 bad=deepcopy(resolution);bad[field]=value;run('fake created '+field,'quality_sampling_collection_resolution',bad,False)
for action,after in [('quarantine','quarantined'),('unquarantine','active'),('invalidate','invalidated')]:
 later=deepcopy(resolution);later.update(action=action,before_version='1',after_version='2',before_status='active',after_status=after,previous_resolution_id=u(24),impact_snapshot_id=u(21),approval_binding_id=u(22));run('later '+action+' dual-proof shape','quality_sampling_collection_resolution',later,True)
 for field in ['impact_snapshot_id','approval_binding_id','previous_resolution_id','before_status']:
  bad=deepcopy(later);bad[field]=None;run('later '+action+' missing '+field,'quality_sampling_collection_resolution',bad,False)
 bad=deepcopy(later);bad['after_version']='4';run('explicit unexpressed cross-field CAS '+action,'quality_sampling_collection_resolution',bad,True,'Shape intentionally cannot prove arithmetic after=before+1; main fixed relationship guard MUST reject')
bad=deepcopy(resolution);bad.update(action='unquarantine',before_version='1',after_version='2',before_status='invalidated',after_status='active',previous_resolution_id=u(24),impact_snapshot_id=u(21),approval_binding_id=u(22));run('invalidated cannot revive','quality_sampling_collection_resolution',bad,False)
for field,other in [('keeper_id',None),('storage_location_id',None)]:
 bad=deepcopy(piece);bad[field]=other;run('in_storage missing '+field,'quality_sample_piece_control',bad,False)
for edit,name in [({'physical_status':'reserved','active_attempt_id':None},'reserved missing attempt'),({'custody_status':'disposed','physical_status':'available'},'disposed available'),({'completed_physical_attempts':-1},'negative physical attempt count')]:
 bad=deepcopy(piece);bad.update(edit);run(name,'quality_sample_piece_control',bad,False)
# Compare schema string range to exact Python int over representative boundaries.
for table in ['quality_sample_piece_control','quality_measurement_attempt_control','quality_sampling_collection_control']:
 key='lifecycle_version'if table=='quality_sample_piece_control'else'version'
 for value in ['1','9','10','99','100','999999999999999999','1000000000000000000','8999999999999999999','9223372036854775806','9223372036854775807','9223372036854775808','9999999999999999999']:
  bad=deepcopy(fixtures[table]);bad[key]=value;run('range representative '+table+' '+value,table,bad,0<int(value)<=9223372036854775807)
bridge.stdin.close();assert bridge.wait()==0
for p,h in source['pins'].items():assert sha((ROOT/p).read_bytes())==h
outputs={'mirror-teaching-fixtures.json':{'teachingOnly':True,'rows':fixtures,'caseInputs':case_inputs,'actualHistoryOrProofObjects':False},'mirror-verification.json':{'scope':'standard full read DTO shape/meta, exact minimal model delta and original structural FK/UNIQUE preservation only; no source/guard/WU admission','staticChecks':checks,'schemaCases':cases,'staticPassed':len(checks),'schemaCasesPassed':len(cases),'sourceComplete':False,'issuerProven':False,'writerImplemented':False,'historicalDualProofQualified':False,'toolPins':{'scriptSHA256':sha(Path(__file__).read_bytes()),'nodeBridgeSHA256':sha(BRIDGE.read_bytes())},'formats':['uuid','date','date-time'],'regex':'bundled Node new RegExp(pattern,u), process-local dialect extension, not Python regex conformance'},'historical-dualproof-status.json':{'physicalCandidateCanRepresentBothProofs':True,'teachingShapeOnly':True,'namedActualHistoricalVersionAndPurpose':None,'actualImpactOriginal':None,'actualApprovalOriginal':None,'historyReaderAdmission':'incomplete','historicalQualifiedPositiveNotSupplied':True,'sourceGap':'Accurate reviewed original closure did not supply a named real created dual-proof history. Do not fabricate or assume absence, erase proofs, or expose caller switch.'}}
for name,obj in outputs.items():
 text=json.dumps(obj,ensure_ascii=False,indent=2)+'\n';p=HERE/name
 if '--check'in sys.argv:assert p.read_text()==text,('mirror verification drift',name)
 else:p.write_text(text)
print(json.dumps({'staticPassed':len(checks),'schemaCasesPassed':len(cases),'historyOrIssuerQualified':False},ensure_ascii=False))
