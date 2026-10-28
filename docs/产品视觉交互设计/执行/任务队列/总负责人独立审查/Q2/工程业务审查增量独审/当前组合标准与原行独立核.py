from pathlib import Path
import json,hashlib,ast,collections,subprocess
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
R=Path.cwd();O=Path(__file__).resolve().parent;HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest()
toolpins=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(R)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-q5-delta-'+version)(validators.extend(cls,{'pattern':node_pattern}))
from referencing import Resource

P=O/'当前完整组合/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle';catalog=json.loads((P/'localEngineeringBundleCatalog.json').read_text());resultSchema=json.loads((P/'localEngineeringReviewResultSchema.json').read_text());checks=[];formats=FormatChecker(formats=['uuid','date','date-time']);modelPath=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';modelRaw=modelPath.read_bytes();assert sha(modelRaw)=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';model=json.loads(modelRaw);savedNodes={}
def ck(name,n,value,expected=True):
 n={'$schema':'https://json-schema.org/draft/2020-12/schema',**n};cl=validators.validator_for(n);cl.check_schema(n);errors=list(cl(n,format_checker=formats).iter_errors(value));assert (not errors)==expected,(name,[e.message for e in errors]);checks.append({'name':name,'expected':expected,'valid':not errors,'errors':[{'path':list(e.path),'validator':e.validator}for e in errors]})
for name in ['approve','stale-return']:
 d=json.loads((O/('当前组合'+name+'完整原件.json')).read_text());r=d['review'];command=r['commandRows']['review'];schemas={s['id']:s['schema_document']for s in r['registryRows']}
 for role,value in [('request',r['request']),('response',r['response']),('event',r['event'])]:ck(name+'实际注册'+role,schemas[command[role+'_schema_id']],value)
 ck(name+'实际LOCAL完整business',catalog['businessSchemas']['review'],r['request']['business']);ck(name+'实际LOCAL完整result',resultSchema,r['result'])
 # preserve actual original native B, do not silently call LOCAL additions formal native acceptance
 ck(name+'原native business',catalog['nativeBusinessSchemas']['review'],r['request']['business'])
 for e in r['encodedRows']+d['evidence']['encodedRows']:
  pointer=e['modelPointer'];index=int(pointer.split('/')[-1]);t=model['tables'][index];assert t['name']==e['table'];row=json.loads(e['canonicalRowBytes']);assert sha(e['canonicalRowBytes'].encode())==e['rowDigest'];cols={c['name']:c for c in t['columns']};assert set(row)==set(cols),(name,t['name']);assert all(v is not None or cols[k]['nullable']for k,v in row.items());savedNodes[t['name']]={'pointer':pointer,'node':t}
  checks.append({'name':name+t['name']+'实际原列/NULL/原行字节SHA','valid':True})
 if name=='approve':
  assert len(r['binding'])==17
  wrong=deepcopy(r['result']);wrong['state']='published';ck('批准不能冒已发布result',resultSchema,wrong,False)
 else:
  assert not any(e['table']=='approval_step'for e in r['encodedRows']);assert not any(e['table']=='engineering_bundle_approval_binding'for e in r['encodedRows'])
 b=deepcopy(r['request']['business']);del b['payload']['draftVersions']['quality'];ck(name+'不能缺第四头',catalog['businessSchemas']['review'],b,False)
BRIDGE.close();(O/'当前组合标准与原行独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'modelSha256':sha(modelRaw),'fullNativeOrEnterpriseQualified':False},ensure_ascii=False,indent=2));(O/'准确161所读原节点.json').write_text(json.dumps({'path':str(modelPath),'sha256':sha(modelRaw),'tables':savedNodes},ensure_ascii=False,indent=2));print('current standard/row checks',len(checks),'patterns',BRIDGE.calls)
