import json,hashlib
from pathlib import Path
base=Path('docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/原值接续/结果集接续读核');out=base/'初次结果事务投影'
raw=json.loads((base/'161结果集全表原节点.json').read_text());names=['quality_input_evidence_revision','quality_result_set_revision','quality_observation','inspection_result','quality_missing_observation','quality_sample_observation_link','quality_unmeasured_observation_origin','quality_sample_result_choice','inspection']
tables={t['node']['name']:t for t in raw['tables'] if t['node']['name']in names};schemas={}
for name,t in tables.items():
 props={}
 for c in t['node']['columns']:
  typ=c['type'];p={'type':'string','format':'uuid'} if typ=='uuid' else {'type':'string','format':'date-time'} if typ=='timestamptz' else {'type':'integer','minimum':-2147483648,'maximum':2147483647} if typ=='integer' else {'type':'string','pattern':'^[1-9][0-9]{0,18}$'} if typ=='bigint' else {'type':'boolean'} if typ=='boolean' else {'type':'string','pattern':r'^-?(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$'} if typ.startswith('numeric') else {'type':'object'} if typ=='jsonb' else {'type':'string'}
  if typ.startswith('varchar'):p['maxLength']=int(typ.split('(')[1].split(')')[0])
  if c['nullable']:p={'anyOf':[p,{'type':'null'}]}
  props[c['name']]=p
 schemas[name]={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:local:mrpmes:p11-02:initial-result-raw.1:'+name,'type':'object','additionalProperties':False,'properties':props,'required':list(props)}
d=json.loads((base/'完整五角色与B-R-native.json').read_text());response=next(x for x in d['nativeInnerRoles'] if '.response.'in x['path']);req=next(x for x in d['nativeInnerRoles'] if '.request.'in x['path']);sr=Path('docs/system/新MES系统设计/全波次设计附件/U21完整契约/operations437/contracts/source.rows.schema.json');source=json.loads(sr.read_text());p=json.loads((base/'u22规范输入具名LOCAL提案/proposal-and-source-deltas.json').read_text())
contracts={'scope':'read-only source nodes plus LOCAL complete-column projection schemas; not SQL CHECK/FK or original criterion schema adopted','tableSource':{'path':raw['source'],'sha256':raw['sha256']},'tables':tables,'rawColumnSchemas':schemas,'nativeResponse':response,'nativeRequest':req,'nativeResultSchema':response['node']['properties']['result'],'protocolAnchors':p['exactProtocolAnchors'],'criterionSource':{'sourcePath':str(sr),'sha256':hashlib.sha256(sr.read_bytes()).hexdigest(),'pointer':'/$defs/inspection_result/properties/criterion_snapshot','node':source['$defs']['inspection_result']['properties']['criterion_snapshot'],'originalSchemaKey':'inspection_result.criterion_snapshot.v1','exactTypedBodyLocated':False,'localProjectionRequired':True},'mappingDifference':{'path':str(base/'现代结果来源桥与逐用途选择完整列投影.json'),'field':'quality_sample_result_choice.origin_kind','mappingDescription':'unmeasured_origin','actual161CHECK':'unmeasured_link','chosen':'unmeasured_link','originalUnchanged':True}}
(out/'initialResultContracts.json').write_text(json.dumps(contracts,ensure_ascii=False,indent=2)+'\n')
