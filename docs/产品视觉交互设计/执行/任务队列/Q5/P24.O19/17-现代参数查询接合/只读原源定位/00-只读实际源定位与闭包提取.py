from pathlib import Path
import json,hashlib
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=root/'docs/产品视觉交互设计/执行/任务队列/Q5/P24.O19/17-现代参数查询接合/只读原源定位';out.mkdir(parents=True,exist_ok=True)
paths={'state':'docs/project-memory/10-当前设计状态.json','selection':'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json','report':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/22输出154列现行粒度公式类型与完整性统一合同.json','roles':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/22主行59辅助与参数来源分片角色目录.json','bundle':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/22输出完整本地角色依赖与旧输出接口采用包.json','parameter':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/contracts/parameters.schema.json','rules':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/reports462/22数据集参数词表权限封存与当前输出合同生效规则.json','old339':'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/archives339/RPT-019.parameters.schema.json','model':'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json','registry':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/U21当前完整查询Schema登记.json','begin':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/read-context/readContext.begin.request.schema.json','beginResponse':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/read-context/readContext.begin.response.schema.json','oldRequest':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/queries-detail/payrollRun.list.request.schema.json','oldResponse':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/queries-detail/payrollRun.list.response.schema.json','oldArguments':'docs/system/新MES系统设计/全波次设计附件/U21完整契约/read-context/payrollRun.list.arguments.schema.json','doc339':'docs/system/新MES系统设计/339-U24报表参数与六类归档固定解析合同设计.md','doc462':'docs/system/新MES系统设计/462-U24二十二输出154列现代粒度公式与来源统一设计.md','doc105':'docs/system/新MES系统设计/105-U21跨域查询共享快照与恢复详细协议.md'}
def sha(p):return hashlib.sha256((root/p).read_bytes()).hexdigest()
pins={k:{'path':p,'sha256':sha(p)} for k,p in paths.items()};data={k:json.loads((root/p).read_text()) for k,p in paths.items() if p.endswith('.json')}
def refs(x,ptr=''):
 r=[]
 if isinstance(x,dict):
  if '$ref'in x:r.append({'pointer':ptr+'/$ref','value':x['$ref']})
  for k,v in x.items():r+=refs(v,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(x,list):
  for i,v in enumerate(x):r+=refs(v,ptr+'/'+str(i))
 return r
def save(n,x):(out/n).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def node(k,ptr):
 v=data[k]
 for t in ptr.strip('/').split('/') if ptr else []:v=v[int(t)] if isinstance(v,list) else v[t.replace('~1','/').replace('~0','~')]
 return {'source':pins[k],'pointer':ptr,'node':v,'refs':refs(v,ptr)}
selected=[node('state','/candidate_product_read517'),node('state','/working_model'),node('selection','/reports/18'),node('report','/reports/18'),node('roles','/schemas/82'),node('bundle','/localSchemas/84'),node('parameter','/$defs/RPT-019'),node('old339',''),node('model','/tables/266'),node('model','/tables/273')]
save('02-当前选择参数与161两查询表完整原节点.json',selected)
registry=data['registry'];base=Path(paths['registry']).parent;scanned=[];hits=[]
for i,q in enumerate(registry['queries']):
 for role in ['request_schema','response_schema']:
  p=str(base/q[role]);x=json.loads((root/p).read_text());row={'queryCode':q['queryCode'],'role':role,'source':{'path':p,'sha256':sha(p)},'id':x.get('$id'),'title':x.get('title'),'refCount':len(refs(x))};scanned.append(row)
  if any(s in json.dumps(x,ensure_ascii=False) for s in ['RPT-019','urn:mrpmes:reports462:parameters','genericQuery','generic.query']):hits.append(row)
queries=data['begin']['properties']['queries']['items']['oneOf'];payrollBranches=[{'pointer':'/properties/queries/items/oneOf/'+str(i),'node':q} for i,q in enumerate(queries) if q.get('properties',{}).get('queryCode',{}).get('const')=='payrollRun.list']
save('03-282目录与564请求响应文件定向身份扫描.json',{'registrySource':pins['registry'],'registryStatus':registry['status'],'queryCount':len(registry['queries']),'scannedRoleCount':len(scanned),'modernRPT019orNamedGenericHits':hits,'scope':'全文JSON定向字符串/身份/ref数量扫描，不是564合同语义审查或运行登记校验','scanned':scanned,'modernReportCodeQueryEntries':[{'pointer':'/queries/'+str(i),'node':q} for i,q in enumerate(registry['queries']) if any(s in q['queryCode'].lower() for s in ['rpt','dataset','generic'])]})
save('04-已有查询与共享计划对照原文不是现代generic.json',{'examples':[node(k,'') for k in ['oldRequest','oldResponse','oldArguments','beginResponse']],'beginSource':pins['begin'],'beginRootSummary':{'id':data['begin'].get('$id'),'title':data['begin'].get('title'),'properties':list(data['begin']['properties']),'required':data['begin']['required'],'branchCount':len(queries),'queryCodes':[q['properties']['queryCode']['const'] for q in queries]},'payrollRunBranches':payrollBranches,'qualification':'已有工资列表/共享计划，仅机制对照，不是RPT019 generic请求响应选择，不注册/改名/捏造URN'})
save('01-全部实际源pins与读取范围.json',{'pins':pins,'fullSemanticNodes':['MEM0518当前读选择及模型选择节点','517/reports/18、462/reports/18','reports462参数角色两入口及RPT-019完整13字段节点','161 contract_query_revision与read_context_query完整列/CHECK/FK/rules','339正文§1/§3、462正文§输出合同当前生效、105正文§1/§4','payrollRun.list request/response/arguments对照全文'],'boundedInventoryOnly':['282目录564请求响应JSON身份定向扫描','readContext.begin 204互斥计划分支queryCode枚举和payrollRun.list分支；不审其余203内容'],'networkUsed':False,'newUUIDsCreated':False,'sourceModified':False,'sourcePinsUnchanged':all(sha(p)==pins[k]['sha256'] for k,p in paths.items())})
print(json.dumps({'parameterURI':data['parameter']['$id']+'#/$defs/RPT-019','parameterRefs':refs(data['parameter']['$defs']['RPT-019']),'queryCount':len(registry['queries']),'roles':len(scanned),'modernHits':hits,'beginBranches':len(queries),'queryFields':[c['name'] for c in data['model']['tables'][266]['columns']],'pins':{k:v['sha256'] for k,v in pins.items() if k in ['parameter','model','registry','selection']}},ensure_ascii=False,indent=2))
