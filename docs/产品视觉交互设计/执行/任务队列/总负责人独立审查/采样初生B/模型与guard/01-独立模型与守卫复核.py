# coding: utf-8
from pathlib import Path
from copy import deepcopy
import json,hashlib,sys,subprocess,importlib.util,ast
sys.dont_write_bytecode=True
r=Path.cwd();o=Path(__file__).resolve().parent;c=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-008-采样集合初生B候选';m=c/'模型与镜像';g=c/'语义守卫/sampling_birth_guard.py'
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
idx=c/'静态候选交审SHA.json';ix=load(idx);source=load(m/'source-pins.json');reg=load(m/'mirror-registry.json');modelp=r/load(m/'model-delta.json')['baseModelPin']['path'];before={str(p.relative_to(r)):sha(p) for p in [idx,*[c/x['path'] for x in ix['files']],*[r/p for p in source['pins']]]}
(o/'02-审前pin.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n');checks=[]
def ck(name,v,detail=None):checks.append(dict(name=name,status='pass' if v else 'fail',detail=detail))
ck('准确封包SHA',sha(idx)=='22b74216c21afb82f5adbb263d5c2ed7e9108af570c7d4ea2e7d93c425c69acf')
ck('47载荷原字节',len(ix['files'])==ix['payloadCount']==47 and all(sha(c/x['path'])==x['sha256'] and (c/x['path']).stat().st_size==x['bytes'] for x in ix['files']))
management='docs/多对话框多Agent协作机制.md';technical={p:h for p,h in source['pins'].items() if p!=management}
ck('26技术源独立实际SHA',len(technical)==26 and all(sha(r/p)==h for p,h in technical.items()))
raw=(r/management).read_bytes();old=source['pins'][management];ck('旧8703字节管理前缀SHA准确',hashlib.sha256(raw[:8703]).hexdigest()==old);ck('管理全文SHA确漂移',sha(r/management)!=old)
ck('仅后续追加第9节',raw[8703:].decode().lstrip().startswith('## 9．合成产品闭环与正式业务分责'))
(o/'03-管理旧前缀原字节.md').write_bytes(raw[:8703]);(o/'03-管理当前原字节.md').write_bytes(raw)
delta=load(m/'model-delta.json');model=load(modelp);patched=deepcopy(model)
for op in delta['operations']:
 keys=op['path'].split('/')[1:];n=patched
 for k in keys[:-1]:n=n[int(k)] if isinstance(n,list) else n[k]
 k=keys[-1]
 if op['op']=='replace':assert n[k]==op['old'];n[k]=op['value']
 else:assert op['op']=='add' and k=='-';n.append(op['value'])
ck('三操作准确限制603两nullable及一CHECK',len(delta['operations'])==3 and [x['path'] for x in delta['operations']]==['/tables/603/columns/12/nullable','/tables/603/columns/13/nullable','/tables/603/check_constraints/-'])
ck('其它全部表无改',all(x==model['tables'][i] for i,x in enumerate(patched['tables']) if i!=603))
ct=load(m/'candidate-model-tables.json')['tables'];fkcount=0
for i,x in ct.items():
 i=int(i);new=x['definition'];oldtable=model['tables'][i];ck('完整候选表逐值重建 '+str(i),new==patched['tables'][i]);fkcount+=len(new['foreign_keys'])
 for k in ['foreign_keys','unique','primary_key','indexes']:ck('保原约束 '+str(i)+' '+k,new[k]==oldtable[k])
 ck('旧CHECK原序完整保留 '+str(i),new['check_constraints'][:len(oldtable['check_constraints'])]==oldtable['check_constraints'])
ck('48FK与原resolution7CHECK保',fkcount==48 and len(model['tables'][603]['check_constraints'])==7)
head=next(x for x in model['tables'][602]['columns'] if x['name']=='current_resolution_id');ck('current_resolution_id仍非NULL',head['nullable'] is False)
ck('current头控制版本状态强FK保留',any(x['columns']==['tenant_id','current_resolution_id','id','collection_id','inspection_id','version','status'] and x['target_columns']==['tenant_id','id','control_id','collection_id','inspection_id','after_version','after_status'] for x in patched['tables'][602]['foreign_keys']))
for i in [595,598,602]:
 col=next(x for x in patched['tables'][i]['columns'] if x['name']=='formal_subject_kind');ck('生成subject kind不可写 '+str(i),col['input_writable'] is False and col['generated']=='STORED')
sp=importlib.util.spec_from_file_location('a_birth_target',g);target=importlib.util.module_from_spec(sp);sp.loader.exec_module(target)
for item in reg['resources']:
 p=m/item['file'];s=load(p);t=next(x['definition'] for x in ct.values() if x['definition']['name']==item['table']);cols={x['name']:x for x in t['columns']}
 ck('4完整mirror准确原字节 '+item['table'],sha(p)==item['fileSHA256']);ck('60列全集闭合无漏 '+item['table'],set(s['properties'])==set(s['required'])==set(cols) and s['additionalProperties'] is False)
 target._VALIDATOR.check_schema(s);ck('标准2020-12元结构 '+item['table'],True)
 for key,col in cols.items():
  nullok=target._VALIDATOR(s['properties'][key],format_checker=target.FormatChecker()).is_valid(None);ck('物理nullable投影 '+item['table']+'.'+key,nullok==col['nullable'])
first=load(m/'独立守卫复核/独立首轮结果.json');base=deepcopy(first['checks'][0]['case']);outputs=[]
def run(name,case,expect):
 orig=deepcopy(case)
 try:res=target.inspect_resolution(**case);error=None
 except Exception as e:res=None;error=type(e).__name__+':'+str(e)
 ok=not error and res['structuralStatus']==expect and res['admission'] in ['incomplete','rejected'] and res['actualR'] is None and not res['actualWriterAuthorized'] and not res['historicalProofSuccessProven'] and case==orig
 ck(name,ok,dict(expected=expect,result=res,error=error));outputs.append(dict(name=name,input=orig,expected=expect,result=res,error=error))
for n in [1,2,3]:
 p=m/f'独立守卫复核/首红-{n}.json';x=load(p);(o/f'04-旧首红{n}原字节.json').write_bytes(p.read_bytes());run('旧首红独立重放 '+x['name'],deepcopy(x['case']),'rejected')
run('完整连续后续分支正控',deepcopy(base),'passed')
for action,status in [('quarantine','quarantined'),('unquarantine','active'),('invalidate','invalidated')]:
 x=deepcopy(base);x['resolution'].update(action=action,after_status=status);x['after_control']['status']=status;run('后续完整双真引用 '+action,x,'passed')
 for key in ['impact_snapshot_id','approval_binding_id']:
  z=deepcopy(x);z['resolution'][key]=None;run('后续缺证明拒 '+action+'.'+key,z,'rejected')
for row,key,val in [('resolution','collection_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('after_control','current_resolution_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('subject','subject_kind','quality_sample_piece_control'),('subject','object_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('before_control','version','1'),('previous_resolution','after_version','1')]:
 x=deepcopy(base);x[row][key]=val;run('同父/CAS反控 '+row+'.'+key,x,'rejected')
for row,key in [('resolution','before_version'),('resolution','after_version'),('after_control','version'),('before_control','version'),('previous_resolution','before_version'),('previous_resolution','after_version')]:
 x=deepcopy(base);x[row][key]+='\n';run('实际Node尾LF拒 '+row+'.'+key,x,'rejected')
for ref in ['previous_resolution_id']:
 for value in [base['previous_resolution']['id'].upper(),base['resolution']['id'].upper()]:
  x=deepcopy(base);x['previous_resolution'][ref]=value;run('已知SQL同UUID自/两行cycle拒 '+value,x,'rejected')
x=deepcopy(base)
for row,key in [('resolution','control_id'),('before_control','current_resolution_id'),('subject','object_id')]:x[row][key]=x[row][key].upper()
run('SQL UUID合法大小写同一父正控',x,'passed')
born=deepcopy(base);born.pop('before_control');born.pop('previous_resolution');born['mode']='ordinary_new_birth';born['resolution'].update(before_version='0',after_version='1',before_status=None,after_status='active',action='created',impact_snapshot_id=None,approval_binding_id=None,previous_resolution_id=None);born['after_control'].update(version='1',status='active');run('普通created双NULL完整结构正控',deepcopy(born),'passed')
for field in ['impact_snapshot_id','approval_binding_id']:
 x=deepcopy(born);x['resolution'][field]='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';run('单NULL出生拒 '+field,x,'rejected')
x=deepcopy(born);x['resolution'].update(impact_snapshot_id=base['resolution']['impact_snapshot_id'],approval_binding_id=base['resolution']['approval_binding_id']);run('普通writer不得选择历史双真',deepcopy(x),'rejected');x['mode']='historical_head_read';run('历史双真仅结构不造历史成功',x,'passed')
for k,v in [('before_version','1'),('after_version','2'),('before_status','active'),('after_status','invalidated'),('previous_resolution_id',base['resolution']['id'])]:
 x=deepcopy(born);x['resolution'][k]=v;run('伪created拒 '+k,x,'rejected')
for mirror in target.MIRROR_PINS:
 original=target.MIRROR_PINS[mirror];target.MIRROR_PINS[mirror]='0'*64;run('固定mirror pin不接受替代 '+mirror,deepcopy(born),'rejected');target.MIRROR_PINS[mirror]=original
(o/'05-独立有限输入与实际结果.json').write_text(json.dumps(outputs,ensure_ascii=False,indent=2)+'\n')
commands=[]
for name in ['build_sampling_birth_mirrors.py','verify_sampling_birth_mirrors.py']:
 p=m/name;proc=subprocess.run([sys.executable,'-B',str(p),'--check'],cwd=r,text=True,capture_output=True);commands.append(dict(command=[sys.executable,'-B',str(p.relative_to(r)),'--check'],exitCode=proc.returncode,stdout=proc.stdout,stderr=proc.stderr));ck('原--check确因管理旧pin失败 '+name,proc.returncode!=0 and (management in proc.stderr if name.startswith('verify_') else "('candidate output changed', 'source-pins.json')" in proc.stderr))
# Execute generator in RAM with its sole output sink replaced; original bytes/files untouched.
builder=m/'build_sampling_birth_mirrors.py'; tree=ast.parse(builder.read_text()); captured={}
for i,node in enumerate(tree.body):
 if isinstance(node,ast.FunctionDef) and node.name=='output':
  tree.body[i]=ast.parse('def output(n,v):\n captured[n]=v\n').body[0]
ns={'__file__':str(builder),'__name__':'independent_generator_in_memory','captured':captured};oldargv=sys.argv;sys.argv=[str(builder),'--check']
try:exec(compile(ast.fix_missing_locations(tree),str(builder),'exec'),ns)
finally:sys.argv=oldargv
expected=deepcopy(source);expected['pins'][management]=sha(r/management)
ck('原generator全部输出差异仅source-pins管理SHA',captured['source-pins.json']==expected and all(load(m/n)==v for n,v in captured.items() if n!='source-pins.json'))
for p in [g,m/'model-delta.json',m/'candidate-model-tables.json',*[m/x['file'] for x in reg['resources']]]:(o/('快照-'+p.name)).write_bytes(p.read_bytes())
(o/'06-原check失败原始输出.json').write_text(json.dumps(commands,ensure_ascii=False,indent=2)+'\n')
after={p:sha(r/p) for p in before};ck('候选/技术源/当前管理审前审后字节稳定',before==after)
res=dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,pinCount=len(before),after=after,managementSealedPinDrift=True,technicalPinsStable=26,sourceComplete=False,actualBirthQualified=False,writerAuthorized=False)
(o/'07-独立核查与审后pin.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed','pinCount']}));assert not res['failed']
