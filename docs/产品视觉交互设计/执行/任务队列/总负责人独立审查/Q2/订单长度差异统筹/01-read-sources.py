import json,pathlib,hashlib,copy
R=pathlib.Path('/Users/ddt/work/projects/aiagent/mrpmes');O=pathlib.Path(__file__).parent;B=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单两身份完整原件接续';pins={};docs={};nodes=[]
def load(p):
 p=pathlib.Path(p);p=p if p.is_absolute()else R/p;k=str(p.relative_to(R))
 if k not in docs:pins[k]=hashlib.sha256(p.read_bytes()).hexdigest();docs[k]=json.loads(p.read_text())
 return docs[k]
def at(v,p):
 for k in p.strip('/').split('/')if p else[]:v=v[int(k)]if isinstance(v,list)else v[k.replace('~1','/').replace('~0','~')]
 return v
issue=load(B/'原生字段与物理长度差异待统筹.json');c=load(B/'orderDraftReadingCatalog.json');registry={}
# Original bundled IDs register lexical bases; no network or latest guessing.
for command,x in c['identities'].items():
 for role in ['nativeRequest','logicalRequest','execution','response','event','nativeResponse']:
  rec=x['roles'][role];d=load(rec['path']);assert pins[rec['path']]==rec['sha256'];raw=at(d,rec['pointer']);nodes.append({'kind':'selected-original-role','command':command,'role':role,'source':{k:rec[k]for k in ['path','pointer','sha256']},'node':raw})
  if role=='nativeRequest':assert raw==rec['schema'];assert raw['properties']['payload']['properties']['customerOrderNo']['maxLength']==2000;assert raw['properties']['payload']['properties']['lines']['items']['properties']['clientLineKey']['maxLength']==2000
 for chain in x['selectionChain'][:4]:
  d=load(chain['path']);assert pins[chain['path']]==chain['sha256'];nodes.append({'kind':'identity-selection','command':command,'source':chain,'node':at(d,chain['pointer'])})
 # Expanded field observations only; all source nodes/raw paths preserved above.
 for role in ['nativeRequest','logicalRequest','execution','response','event','nativeResponse']:
  found=[]
  def walk(v,p=''):
   if isinstance(v,dict):
    for k,val in v.items():
     if k in ['clientLineKey','customerOrderNo']:found.append({'pointer':p+'/'+k,'definition':val})
     walk(val,p+'/'+k)
   elif isinstance(v,list):
    for i,val in enumerate(v):walk(val,p+'/'+str(i))
  walk(x['roles'][role]['schema']);nodes.append({'kind':'expanded-affected-fields','command':command,'role':role,'fields':found})
modelpath='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=load(modelpath);assert pins[modelpath]==issue['physicalSourceSha256'];alltables=m['tables']
for i in [24,25,276,277,278,279,284,642]:nodes.append({'kind':'complete-physical-table','source':{'path':modelpath,'sha256':pins[modelpath],'pointer':'/tables/'+str(i)},'node':alltables[i]})
cols=[{'tableIndex':i,'table':t['name'],'columnIndex':j,'column':col}for i,t in enumerate(alltables)for j,col in enumerate(t['columns'])if col['name']in ['client_line_key','customer_order_no']]
inbound=[{'tableIndex':i,'table':t['name'],'foreignKeyIndex':j,'foreignKey':fk}for i,t in enumerate(alltables)for j,fk in enumerate(t.get('foreign_keys',[]))if fk['target']=='domain_draft_line'];columnFks=[x for x in inbound if 'client_line_key'in x['foreignKey']['target_columns']]
assert len(columnFks)==1 and columnFks[0]['table']=='production_source_origin'
nodes.append({'kind':'whole-model-name-and-direct-FK-enumeration','source':{'path':modelpath,'sha256':pins[modelpath]},'sameNamedColumns':cols,'allInboundDraftLineForeignKeys':inbound,'directClientKeyForeignKeys':columnFks,'wholeModelReCopied':False})
# Full selected content/line original schemas and registry family.
reading=load(B/'独立业务读源结论.json');reg=reading['contentRegistry'];rd=load(reg['path']);assert at(rd,reg['pointer'])==reg['original'];nodes.append({'kind':'registered-content-family','source':{'path':reg['path'],'pointer':reg['pointer'],'sha256':pins[reg['path']]},'node':at(rd,reg['pointer'])})
for rec in [reg['original']['content'],*reg['original']['lineRoles']]:
 d=load(rec['path']);assert pins[rec['path']]==rec['sha256'];nodes.append({'kind':'whole-original-content-or-line-schema','source':rec,'node':d})
# Original conversion B/R/event alongside selected successor metadata; do not claim issued writer.
for role in ['request','response','event']:
 p='docs/system/新MES系统设计/全波次设计附件/U21完整契约/schemas/order.materializeDraft.'+role+'.schema.json';nodes.append({'kind':'original-materialize-role-not-current-selected-wrapper','source':{'path':p},'node':load(p)})
nodes.append({'kind':'selected-next-metadata-from-reading','source':'independent reading artifact; current exact selected detail separately pinned','node':reading['nextIdentityMetadataOnly']['16']})
# Current exact materialize detail directly selected by 516/515.
sel=load('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json');base=load(sel['base515']['path']);e=sel['entries'][16];be=at(base,e['inheritFrom']['pointer']);override=at(base,be['localOverridePointer']);detailpin=override['selectedDetailedDesign'];detail=at(load(detailpin['path']),detailpin['pointer']);assert detail['commandCode']=='order.materializeDraft';nodes.append({'kind':'current-selected-materialize-detail','source':detailpin,'node':detail})
# Original passages in bounded documents, not entire huge model.
for name,begin,end in [('94-U21领域单据工程与任务草稿详细契约.md','## NEW-DRAFT-03','## NEW-DRAFT-05'),('95-U21草稿正式转换与审批处置详细契约.md','## NEW-CONVERT-02','## NEW-CONVERT-03')]:
 p=R/'docs/system/新MES系统设计'/name;raw=p.read_text();pins[str(p.relative_to(R))]=hashlib.sha256(p.read_bytes()).hexdigest();start=raw.index(begin);stop=raw.index(end,start);nodes.append({'kind':'full-read-section','source':str(p.relative_to(R)),'section':begin,'text':raw[start:stop]})
for name in ['114-U21订单商业条款与客户报价采纳部分撤销详细设计.md','436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','222-U21质量十标准模式工程行键与分组草稿一致性设计.md']:
 p=R/'docs/system/新MES系统设计'/name;pins[str(p.relative_to(R))]=hashlib.sha256(p.read_bytes()).hexdigest();nodes.append({'kind':'full-read-document','source':str(p.relative_to(R)),'text':p.read_text()})
p=R/'docs/dbmodule/新MES数据库模型方案/366-销售工程计划当前源编码与草稿内容及BIGINT版本设计.md';pins[str(p.relative_to(R))]=hashlib.sha256(p.read_bytes()).hexdigest();nodes.append({'kind':'full-read-document','source':str(p.relative_to(R)),'text':p.read_text()})
# Actual long sample is evidence of typed local preservation, not physical birth.
long=load(B/'浏览器组1事项6-long_keys-完整原件.json');nodes.append({'kind':'long-sample-shape-only','source':str((B/'浏览器组1事项6-long_keys-完整原件.json').relative_to(R)),'topKeys':list(long),'physicalBirthClaim':False})
(O/'实际读取节点.json').open('x').write(json.dumps(nodes,ensure_ascii=False,indent=2));end={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in pins};assert end==pins;(O/'源pin.json').open('x').write(json.dumps({'start':pins,'end':end,'stable':True,'scope':'bounded exact nodes and model direct-reference enumeration; no whole model copy, no runtime writer or PG execution'},ensure_ascii=False,indent=2));print(json.dumps({'sources':len(pins),'readNodes':len(nodes),'inboundDraftLineFKs':len(inbound),'directClientKeyFKs':columnFks,'sameNamedColumns':len(cols)},ensure_ascii=False))
