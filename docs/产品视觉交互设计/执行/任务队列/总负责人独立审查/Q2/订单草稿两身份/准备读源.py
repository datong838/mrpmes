from pathlib import Path
import json,hashlib
R=Path.cwd(); O=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q2/订单草稿两身份'
A=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单两身份完整原件接续'
c=json.loads((A/'orderDraftReadingCatalog.json').read_text()); cache={}; pins={}; nodes={}
def load(p):
 if p not in cache:
  b=(R/p).read_bytes();pins[p]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)}; cache[p]=json.loads(b)
 return cache[p]
def take(p,ptr):
 v=load(p)
 for k in ptr.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 nodes[p+'#'+ptr]={'path':p,'pointer':ptr,'sourceSha256':pins[p]['sha256'],'node':v};return v
for command,entry in c['identities'].items():
 for s in entry['selectionChain']:take(s['path'],s['pointer'])
 for role,m in entry['roles'].items():
  if role.startswith('historical'):continue
  take(m['path'],m['pointer'])
  for t in m['referenceTrace']:take(t['targetPath'],t['targetPointer'])
for n in ['content.order.schema.json','line.order.lines.schema.json']:
 take('docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/'+n,'')
take('docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/八族草稿固定正文与六类行内容Schema目录.json','/families/2')
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
m=load(model)
for i,t in enumerate(m['tables']):
 if t.get('name',t.get('table_name')) in ['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference','sales_order','sales_order_line','order_commercial_terms_revision']:take(model,'/tables/'+str(i))
sections={}
for name,ranges in {
 '94-U21领域单据工程与任务草稿详细契约.md':[(83,188),(1424,1440)],
 '144-U21工程规格政策编制发布与实际适用绑定设计.md':[(1,1000)],
 '114-U21订单商业条款与客户报价采纳部分撤销详细设计.md':[(1,1000)],
 '315-U22二十五岗位责任矩阵与销售六页详细设计.md':[(1,70)],
 '04-销售客户报价订单与交付承诺.md':[(1,45)],
 '岗位与域详细设计/04-销售订单岗位流程页面字段细化.md':[(1,85)]}.items():
 p='docs/system/新MES系统设计/'+name;b=(R/p).read_bytes();pins[p]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)};ls=b.decode().splitlines();sections[p]=[{'start':a,'end':min(z,len(ls)),'text':'\n'.join(ls[a-1:z])} for a,z in ranges]
for p in [A/'开工原范围与两身份定位.json',A/'原订单工作区.jsx.txt']:
 b=p.read_bytes();pins[str(p.relative_to(R))]={'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'role':'historical/read-only scope; not imported or executed'}
end={p:hashlib.sha256((R/p).read_bytes()).hexdigest() for p in pins}
result={'scope':'contract preparation only; runtimeExecuted false','allStable':all(v['sha256']==end[p] for p,v in pins.items()),'pins':pins,'endSha256':end,'nodeCount':len(nodes)}
(O/'准确所读节点.json').write_text(json.dumps(list(nodes.values()),ensure_ascii=False,indent=2)+'\n')
(O/'所读原文摘录.json').write_text(json.dumps(sections,ensure_ascii=False,indent=2)+'\n')
(O/'准确源起止pin.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'allStable':result['allStable'],'sourceCount':len(pins),'nodeCount':len(nodes),'runtimeExecuted':False},ensure_ascii=False))
