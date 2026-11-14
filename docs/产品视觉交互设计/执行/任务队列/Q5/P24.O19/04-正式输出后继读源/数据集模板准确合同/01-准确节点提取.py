# coding: utf-8
import json,hashlib
from pathlib import Path
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=Path(__file__).parent
paths={
'selection':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json',
'delta':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/三组必要字段来源及协议差异516.json',
'detail':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/P2-文件知识输出52/52准确入口来源事务岗位与159承载目录516.json',
'B':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json',
'R':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/version.fork.bundle.schema.json',
'roles':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json',
'event502':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/eventAdopt502/contracts/48-native-event-effect-and-envelope.bundle.schema.json',
'model':'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'}
cache={};records={}
def load(p):
 if p not in cache:
  raw=(root/p).read_bytes();cache[p]=json.loads(raw);records[p]={'sha256':hashlib.sha256(raw).hexdigest(),'nodes':[]}
 return cache[p]
def node(p,ptr):
 n=load(p)
 for key in ptr.strip('/').split('/') if ptr else []: n=n[int(key)] if isinstance(n,list) else n[key.replace('~1','/').replace('~0','~')]
 if ptr not in records[p]['nodes']:records[p]['nodes'].append(ptr)
 return n
sel=load(paths['selection']);det=load(paths['detail']);entries=[]
for i in range(31,38):
 e=node(paths['detail'],f'/entries/{i}');nodes={}
 for k in ['actualB','actualR','actualEvent']:
  ref=e[k];nodes[k]={'path':ref['path'],'pointer':ref['pointer'],'node':node(ref['path'],ref['pointer'])}
 for k,ref in e['fiveRoles'].items():nodes[k]={'path':ref['path'],'pointer':ref['pointer'],'node':node(ref['path'],ref['pointer'])}
 entries.append({'index':i,'entry':e,'nodes':nodes})
 node(paths['selection'],f'/entries/{i+310}');node(paths['selection'],f'/overrides/{i+22}')
result={'families':{k:node(paths['detail'],'/familyRules/'+k) for k in ['F09','F10']},'proposalOutputOnly':node(paths['detail'],'/minimalProposals/0'),'proposalNumeric':node(paths['detail'],'/minimalProposals/1'),'proposalModernTemplate':node(paths['detail'],'/minimalProposals/3'),'entries':entries}
(out/'02-七入口完整B_R_event与五角色节点.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
model=load(paths['model']);tableNames=['domain_draft','domain_draft_revision','draft_conversion','report_dataset_revision','report_definition_revision','label_template_revision','report_output_job','report_data_snapshot'];tables={}
for i,t in enumerate(model['tables']):
 if t['name'] in tableNames:tables[t['name']]={'pointer':f'/tables/{i}','node':node(paths['model'],f'/tables/{i}')}
(out/'03-当前161八表完整字段约束原节点.json').write_text(json.dumps(tables,ensure_ascii=False,indent=2))
refs=set()
def walk(n):
 if isinstance(n,list):
  for x in n:walk(x)
 elif isinstance(n,dict):
  if '$ref'in n:refs.add(n['$ref'])
  for x in n.values():walk(x)
for e in entries:walk(e['nodes'])
(out/'04-初始引用与读源清单.json').write_text(json.dumps({'sources':records,'refs':sorted(refs)},ensure_ascii=False,indent=2))
print(json.dumps({'nodeSizes':[(e['index'],e['entry']['commandCode'],{k:len(json.dumps(v['node'])) for k,v in e['nodes'].items()}) for e in entries],'refs':sorted(refs),'tables':[(k,len(t['node']['columns'])) for k,t in tables.items()]},ensure_ascii=False))
