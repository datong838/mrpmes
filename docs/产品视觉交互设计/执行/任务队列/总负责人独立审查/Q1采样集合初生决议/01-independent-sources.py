# coding: utf-8
from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;E=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/来源与风险核对/初生集合决议差额核对';cache={};pins={}
def read(p):
 if p not in cache:cache[p]=json.loads((R/p).read_text());pins[p]=hashlib.sha256((R/p).read_bytes()).hexdigest()
 return cache[p]
def node(p,ptr):
 v=read(p)
 for k in ptr.strip('/').split('/') if ptr else []:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
checks=[]
def ck(name,b):checks.append({'name':name,'passed':bool(b)});assert b,name
for p in json.loads((E/'读源SHA.json').read_text())['sources']:
 pins[p['path']]=hashlib.sha256((R/p['path']).read_bytes()).hexdigest();ck('M2 source SHA '+p['path'],pins[p['path']]==p['sha256'])
for x in json.loads((E/'精确约束与原Schema节点.json').read_text())['nodes']:ck('actual node '+x['source']['pointer'],node(x['source']['path'],x['source']['pointer'])==x['node'])
U='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/';s516=U+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';s515=U+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json';p2=U+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json';a=node(s516,'/entries/87');b=node(s515,'/entries/87');c=node(s515,b['localOverridePointer']);e=node(p2,'/entries/30');ck('selected exact identity and inheritance',a['inheritFrom']=={'source':'base515','pointer':'/entries/87'} and all(x['commandCode']=='quality.samplingCollection.record' and x['unitKey']=='UNIT515-bdbc8604f831ff3a861ecc0a' and x['actionVariantKey']=='AV458-fa03e581bdc03e43b8ed' for x in [a,b,c,e]) and c['selectedDetailedDesign']['pointer']=='/entries/30')
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=read(model);tables={x['name']:x for x in m['tables']};control=tables['quality_sampling_collection_control'];resolution=tables['quality_sampling_collection_resolution'];cols={x['name']:x for x in resolution['columns']}
ck('two proof columns genuinely NOT NULL without default',all(cols[k]['nullable'] is False and cols[k]['default_sql'] is None for k in ['impact_snapshot_id','approval_binding_id']))
ck('current resolution genuinely NOT NULL',next(x for x in control['columns'] if x['name']=='current_resolution_id')['nullable'] is False)
ck('exact current bridge includes control root and resulting version/status',any(f['columns']==['tenant_id','current_resolution_id','id','collection_id','inspection_id','version','status'] and f['target_columns']==['tenant_id','id','control_id','collection_id','inspection_id','after_version','after_status'] for f in control['foreign_keys']))
proofTargets={k:next(f for f in resolution['foreign_keys'] if k in f['columns']) for k in ['impact_snapshot_id','approval_binding_id']};ck('proofs require actual named parents',proofTargets['impact_snapshot_id']['target']=='business_impact_snapshot' and proofTargets['approval_binding_id']['target']=='approval_command_binding')
leaf=node(U+'native489/contracts/future139.entry.bundle.schema.json','/$defs/8e338d4a82047ca645fd4eb3/$defs/nff1b2187a8a9c997c1e6349c');business=read(e['exactBusinessContent']['path']);bp=business['properties']['business']['properties']['payload'];ck('actual business and native payload closed and no two proof inputs',leaf['properties']['payload']==bp and bp['additionalProperties'] is False and not any('impact' in k.lower() or 'approval' in k.lower() for k in bp['properties']))
# No automatic inference from closed DTO: keep generic private containers in evidence.
private=node(U+'native489/contracts/future139.entry.bundle.schema.json','/$defs/678119521404b36c751f95da');guard='docs/system/新MES系统设计/全波次设计附件/U21完整契约/operations437/contracts/guard.schema.json';source='docs/system/新MES系统设计/全波次设计附件/U21完整契约/operations437/contracts/source.context.schema.json';read(guard);read(source)
coverage=U+'coverage459/395动作404精确原父三角色及137对齐职责.json';semantic=node(coverage,'/variants/87');read(semantic['semanticDesign']['path']);
ck('current duties still say initial control/events without concrete created proof producer', 'quality_sampling_collection_control' in e['conditionalEffectEntities']['existingTables'] and 'quality_sampling_collection_resolution' not in e['conditionalEffectEntities']['existingTables'])
# Finite proposal witness, NOT actual rows, parent objects or SQL execution.
def birth(v):return v['action']=='created' and v['before']==0 and v['after']==1 and v['beforeStatus'] is None and v['previous'] is None and v['afterStatus']=='active'
def old_event(v):return v['action'] in ['quarantine','unquarantine','invalidate'] and v['before']>0 and v['after']==v['before']+1 and v['beforeStatus'] is not None and v['previous'] is not None and (v['beforeStatus']!='invalidated' or v['afterStatus']=='invalidated')
def B(v):return (birth(v) and not v['impact'] and not v['approval']) or (old_event(v) and v['impact'] and v['approval'])
base={'action':'created','before':0,'after':1,'beforeStatus':None,'previous':None,'afterStatus':'active','impact':False,'approval':False}
cases=[('exact birth both NULL',base,True),('birth only impact',{**base,'impact':True},False),('birth only approval',{**base,'approval':True},False),('birth both filled requires separate named branch, absent in strict B',{**base,'impact':True,'approval':True},False),('false birth at version2',{**base,'before':1,'after':2},False),('birth wrong state',{**base,'afterStatus':'quarantined'},False),('birth has previous',{**base,'previous':'present'},False)]
for action,status in [('quarantine','quarantined'),('unquarantine','active'),('invalidate','invalidated')]:
 v={'action':action,'before':1,'after':2,'beforeStatus':'active','previous':'present','afterStatus':status,'impact':True,'approval':True};cases.extend([(action+' retains two proofs',v,True),(action+' no impact',{**v,'impact':False},False),(action+' no approval',{**v,'approval':False},False)])
truth=[{'name':name,'proposalB':B(v),'expected':expect,'fieldsNotRows':v} for name,v,expect in cases];ck('16 strict B finite cases match; no raw UUID or real parents created',len(truth)==16 and all(x['proposalB']==x['expected'] for x in truth));ck('current161 would reject exact B birth on NOT NULL',not base['impact'] and not base['approval'] and all(not cols[k]['nullable'] for k in proofTargets))
for p,h in pins.items():ck('source remains stable '+p,hashlib.sha256((R/p).read_bytes()).hexdigest()==h)
result={'scope':'Independent exact-source/static-model and finite candidate-B truth table, no SQL/writer/source fabrication or whole613 nonexistence proof','pins':pins,'checks':checks,'selectedTrace':{'516':a,'515':b,'override':c,'detail':e},'tables':{n:tables[n] for n in ['quality_sampling_collection_control','quality_sampling_collection_resolution','business_impact_snapshot','approval_command_binding']},'actualBusinessPayload':bp,'actualNativeLeaf':leaf,'privateCurrentProofContainers':{k:private['properties'][k] for k in ['businessIntent','current137Source','current137Guard','native137RoleBindings']},'genericGuard':read(guard),'genericSource':read(source),'originalSemanticProfile':semantic['semanticDesign'],'proofFK':proofTargets,'BfiniteWitnesses':truth,'conclusion':'Created proof assembly is not concretely established in reviewed exact adoption closure; DTO absence alone is not evidence of impossible server assembly. A needs actual typed source mapping; strict B is new model/source branch design, current161 unchanged.'}
(O/'02-独立准确源与16分支有限见证.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('checks',len(checks),'passed',sum(x['passed'] for x in checks),'sourcepins',len(pins),'Bcases',len(truth))
