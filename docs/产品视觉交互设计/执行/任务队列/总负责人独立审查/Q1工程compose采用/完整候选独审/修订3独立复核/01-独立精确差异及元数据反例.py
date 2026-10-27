# coding: utf-8
from pathlib import Path
import json, hashlib, copy, difflib
from jsonschema import Draft202012Validator
r=Path.cwd(); o=Path(__file__).resolve().parent
b=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001'; c=b/'完整候选-修订3'; a=b/'完整候选'; prev=b/'完整候选-修订2'
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ptr(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k]
 return x
idx=c/'修订3全部文件SHA.json'; index=load(idx); before={str(p.relative_to(r)):sha(p) for p in [idx,*[c/x['file'] for x in index['files']],b/'修订3负责人精确差异复核.json']}
(o/'02-审前pin.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n')
checks=[]
def ck(name,value,detail=None):checks.append(dict(name=name,status='pass' if value else 'fail',detail=detail))
ck('69载荷索引准确SHA',sha(idx)=='6e733fc8b3cdf5ceba52513ba24ad85846627f97293baf00d6ee64854146d94e')
ck('69唯一文件且实际字节与摘要全部相符',len(index['files'])==69==len(set(x['file'] for x in index['files'])) and all(sha(c/x['file'])==x['sha256'] and (c/x['file']).stat().st_size==x['bytes'] for x in index['files']))
x1,x2,x3=[load(p/'source.schema.json') for p in [a,prev,c]]; report=load(b/'修订3负责人精确差异复核.json'); paths=report['restored14FullSubschemasMatchR1']; expected=copy.deepcopy(x2)
for p in paths:
 ck('完整非spec子Schema恢复R1 '+p,ptr(x3,p)==ptr(x1,p)); target=expected
 for k in p.split('/')[1:-1]:target=target[k]
 target[p.split('/')[-1]]=copy.deepcopy(ptr(x1,p))
expected['properties']['candidateAmendment']['const']=3
ck('完整source只有14槽恢复及amendment3',x3==expected)
for file in report['other13SchemaBytesUnchanged']:ck('其它Schema字节不变 '+file,(c/file).read_bytes()==(prev/file).read_bytes())
for file in ['出生逐列赋值接口.json','161出生字段与约束.json']:ck('物理赋值/约束逐字节不变 '+file,(c/file).read_bytes()==(prev/file).read_bytes())
oldresolver=(prev/'spec-observation-resolver.mjs').read_text(); expectedResolver=oldresolver.replace("folder's amendment2 source","folder's amendment3 source").replace('source.candidateAmendment!==2','source.candidateAmendment!==3')
ck('resolver仅注释与amendment入口2转3',(c/'spec-observation-resolver.mjs').read_text()==expectedResolver)
m=load(r/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'); names={t['name']:i for i,t in enumerate(m['tables'])}
plan=load(c/'非spec原件槽教学计划.json')['cases']; witnesses=[]
for item in plan:
 p,t=item['sourcePointer'],item['table']; sample=dict(table=t,modelPointer='/tables/'+str(names[t]),canonicalRowBytes='{}',rowDigest='a'*64); validators=[Draft202012Validator(ptr(z,p)) for z in [x1,x2,x3]]; accepted=[v.is_valid(sample) for v in validators]
 ck('真实模型表元数据形状恢复 '+t+' '+p,accepted==[True,False,True]); witnesses.append(dict(pointer=p,input=sample,r1Accepted=accepted[0],r2Accepted=accepted[1],r3Accepted=accepted[2],rolePhysicalBindingProven=item['rolePhysicalBindingProven'],notQualifiedRawRow=True))
 for label,edit in [('table类型错误',lambda z:z.update(table=1)),('pointer空串',lambda z:z.update(modelPointer='')),('缺摘要',lambda z:z.pop('rowDigest')),('额外字段',lambda z:z.update(extra=True)),('错误摘要格式',lambda z:z.update(rowDigest='z'*64))]:
  bad=copy.deepcopy(sample);edit(bad);ck('非法元数据拒绝 '+p+' '+label,not validators[2].is_valid(bad))
ck('保留7槽物理角色未证而非职责语义正控',sum(not z['rolePhysicalBindingProven'] for z in plan)==7)
sv=Draft202012Validator(ptr(x3,'/properties/specOriginal')); good=dict(table='product_spec',modelPointer='/tables/17',canonicalRowBytes='{}',rowDigest='a'*64)
ck('spec准确表和pointer保留',sv.is_valid(good) and ptr(x3,'/properties/specOriginal')==ptr(x2,'/properties/specOriginal'))
for k,v in [('table','formula_revision'),('modelPointer','/tables/18')]:
 bad=copy.deepcopy(good);bad[k]=v;ck('spec错'+k+'拒绝',not sv.is_valid(bad))
for file in c.glob('*.schema.json'):
 try:Draft202012Validator.check_schema(load(file));ok=True
 except Exception as e:ok=False
 ck('14Schema本地元结构 '+file.name,ok)
after={p:sha(r/p) for p in before}; ck('审前审后全部71输入pin稳定',before==after)
(o/'03-原r2误拒与修后元数据对照.json').write_text(json.dumps(witnesses,ensure_ascii=False,indent=2)+'\n')
result=dict(scope='targeted amendment3 independent exact-byte delta and envelope metadata shape review; no issuer/raw row CHECK/FK or runtime qualification',checks=checks,total=len(checks),passed=sum(z['status']=='pass' for z in checks),failed=sum(z['status']=='fail' for z in checks),sourceComplete=False,runtimeAdopted=False,before=before,after=after)
(o/'04-独立结果与审后pin.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:result[k] for k in ['total','passed','failed']}));assert not result['failed']
