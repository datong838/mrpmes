# coding: utf-8
import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');folder=Path(__file__).parent/'私有FX作者原件-历史绑定修后'
native=root/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';bundle=json.loads(native.read_text());fork=bundle['$defs']['8e338d4a82047ca645fd4eb3'];registry=Registry().with_resource(fork['$id'],Resource.from_contents(fork,default_specification=DRAFT202012));b=Draft202012Validator(fork['$defs']['nf16d8ddeaa5bddb2ebe670f4'],registry=registry,format_checker=FormatChecker());matchPath=root/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts/payroll.match.result.schema.json';match=Draft202012Validator(json.loads(matchPath.read_text()),format_checker=FormatChecker());checks=[]
for name in ['02-USD3-CNY21完整原件.json','04-GBP1-CNY9退款完整原件.json','05-原USD1.7143-CNY12反向完整原件.json']:
 x=json.loads((folder/name).read_text())
 for role,value,v in [('B12',x['business'],b),('match13',x['effect']['result']['matches'][0],match)]:
  errors=[{'path':list(e.absolute_path),'message':e.message} for e in v.iter_errors(value)];checks.append({'original':name,'role':role,'fieldCount':len(value),'passed':not errors,'errors':errors})
result={'scope':'Actual private FX Node three-command complete B12 and per-match13 structure/format only; does not validate native fullR source authority or issuer','frozenNativeBundleSHA256':hashlib.sha256(native.read_bytes()).hexdigest(),'exactNativePointer':'/$defs/8e338d4a82047ca645fd4eb3/$defs/nf16d8ddeaa5bddb2ebe670f4','matchSchemaSHA256':hashlib.sha256(matchPath.read_bytes()).hexdigest(),'checks':checks,'nativeSourceUsedGatesPassed':False};(folder.parent/'FX私有三操作B12与分项13原标准核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False));assert all(v['passed'] for v in checks)
