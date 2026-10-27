from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/06-多接受绑定与有界释放';load=lambda p:json.loads(p.read_bytes());pins=load(O/'起点指纹.json')
for x in pins:assert hashlib.sha256(Path(x['path']).read_bytes()).hexdigest()==x['sha256'],'source drift stop'
model=load(R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json');tables={t['name']:t for t in model['tables']};checks=[]
def ck(n,b):assert b,n;checks.append({'name':n,'passed':True})
def eq(a,b):
 if type(a)is not type(b):return False
 if isinstance(a,dict):return a.keys()==b.keys()and all(eq(a[k],b[k])for k in a)
 if isinstance(a,list):return len(a)==len(b)and all(eq(x,y)for x,y in zip(a,b))
 return a==b
for t in load(P/'准确五表只读摘录.json'):ck('161完整原五表 '+t['name'],eq(t,tables[t['name']]))
for t in load(P/'服务与basis三父表只读摘录.json')['tables']:ck('161原三父表 '+t['name'],eq(t,tables[t['name']]))
schemaPath=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json';schema=load(schemaPath)
for key,value in load(P/'准确两动作原定义.json').items():ck('510原准确B/R '+key,eq(schema['$defs'][key],value))
p=load(P/'准确释放写者protocol2.json');ck('513原protocol2准确同值',eq(load(R/p['path'])['protocols'][2],p['protocol']))
x=load(P/'两动作512来源谓词回读.json');ck('512原pin',hashlib.sha256((R/x['path']).read_bytes()).hexdigest()==x['sha256'])
# Selected model constraints distinguish true zero identity and applicable NULL.
allocation=tables['billing_acceptance_allocation'];ck('零桥部分唯一原件保留',any('service_basis_amount' in json.dumps(u)and'0'in json.dumps(u)for u in allocation['partial_unique_indexes']))
ck('原unit接受basis明确NULL',any('NULL' in c.get('description','')and'manual_total'in c.get('description','')for c in tables['quote_acceptance_price_snapshot']['columns']))
(O/'独立准确源结果.json').write_text(json.dumps({'scope':'exact original nodes and selected model constraints only, no SQL','total':len(checks),'checks':checks},ensure_ascii=False,indent=2)+'\n');print({'sourceAssertions':len(checks)})
