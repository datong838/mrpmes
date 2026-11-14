# coding: utf-8
from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');base=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/方法semantic-view发行候选/静态代码与Schema修后';run=Path((base/'独立源码副本/当前目录.txt').read_text());d=run/'完整运行依赖/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle';text=(d/'localEngineeringMethodSemanticViews.js').read_text();start=text.index('export function projectLocalEngineeringMethodSemanticView');end=text.index('\n}\nfunction encodeMode',start)+2;projection=text[start+7:end];canon=(d/'localEngineeringCodec.js').read_text().split('export const engineeringCanonical=')[1].split(';\n')[0];cases=[]
def ok(name,value):
 if not value:raise AssertionError(name)
 cases.append(name)
def dg(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
for scenario in ['normal','attack']:
 reg=json.loads((run/(scenario+'-实际发行登记.json')).read_text())['registration'];proof=json.loads(gzip.decompress((run/(scenario+'-真实view.json.gz')).read_bytes()));ok(scenario+'_actual_projection_full_source',reg['codec']['projectionSource']==projection);ok(scenario+'_actual_canonical_module_binding_source',reg['codec']['canonicalizationSource']==canon);ok(scenario+'_not_standalone_eval',reg['codec']['standaloneEvaluation']is False);ok(scenario+'_mode_full_manifest',reg['mode']['publisher_manifest_digest']==dg(reg['manifest']));ok(scenario+'_frozen_schema_matches_old_preimage',not list(Draft202012Validator(reg['schema']['schema_document'],format_checker=FormatChecker()).iter_errors(proof['semanticView'])));ok(scenario+'_original_profile',reg['schema']['schema_document']['properties']['profile']['const']=='engineering.method.fixed-content.local.1');ok(scenario+'_actual_source_text_digest',reg['codec']['projectionDigest']==dg(projection)and reg['codec']['canonicalizationDigest']==dg(canon))
indices=[]
for p in run.glob('*.json.gz'):
 data=p.read_bytes();raw=gzip.decompress(data);indices.append({'path':str(p),'gzipSHA':hashlib.sha256(data).hexdigest(),'rawSHA':hashlib.sha256(raw).hexdigest(),'gzipBytes':len(data),'rawBytes':len(raw)})
(run/'代码绑定与Schema真实性定向标准自测.json').write_text(json.dumps({'role':'implementation author finite correction checks, not independent audit','checks':len(cases),'cases':cases,'allPass':True,'originals':indices},ensure_ascii=False,indent=2));(run/'代码绑定与Schema真实性定向标准自测.py').write_text(Path(__file__).read_text());print({'checks':len(cases),'allPass':True})
