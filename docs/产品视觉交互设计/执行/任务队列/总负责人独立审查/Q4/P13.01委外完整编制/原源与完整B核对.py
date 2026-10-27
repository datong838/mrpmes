import pathlib,json,hashlib,datetime
from jsonschema import Draft202012Validator,FormatChecker
root=pathlib.Path('.');out=pathlib.Path(__file__).resolve().parent;u=pathlib.Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查')
paths=['docs/project-memory/10-当前设计状态.json','docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',str(u/'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'),str(u/'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json'),str(u/'eventAdopt502/618入口仅48事件角色修正设计选择502.json'),str(u/'purchase475/contracts/twenty-one-business-and-result.bundle.schema.json'),str(u/'protocol477/二十一完整五角色来源守卫及原键目录477.json'),str(u/'protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json'),str(u/'protocol477/二十一采购完整接口来源事务导入与岗位联合采用设计.md'),str(u/'commercial473/申请计价单位与普通委外商业原值完整承接设计.md'),str(u/'sourcePhase485/contracts/purchase-private-source-execution-phase.schema.json'),str(u/'sourcePhase485/来源两读取阶段固定核对及六十入口修正设计.md')]
pins=[];nodes=[];checks=[]
for p in paths:
 b=(root/p).read_bytes();q=out/'原字节快照'/p;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(b);pins.append({'path':p,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)})
load=lambda p:json.loads((root/p).read_text())
sel=load(paths[2]);base=load(paths[3]);events=load(paths[4]);defs=load(paths[5])['$defs'];catalog=load(paths[6]);av=['AV458-eb3096133eeba72d1c09','AV458-9f4b9a0af5ae1eac7749','AV458-32de5f40e1653f0e674d']
for i,a in zip(range(148,151),av):
 for p,j in [(paths[2],sel),(paths[3],base),(paths[4],events)]:
  row=j['entries'][i];assert row['actionVariantKey']==a;nodes.append({'path':p,'pointer':f'/entries/{i}','original':row})
 row=events['entries'][i]
 for role,ref in row['selectedFiveSchemaRoles'].items():
  b=(root/ref['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==ref['sha256'];target=json.loads(b)
  for k in ref['pointer'].strip('/').split('/'):target=target[k.replace('~1','/').replace('~0','~')]
  nodes.append({'path':ref['path'],'pointer':ref['pointer'],'original':target});checks.append({'name':a+' selected '+role+' exact pin/pointer','pass':True})
 for k in ['business.'+a,'result.'+a]:nodes.append({'path':paths[5],'pointer':'/$defs/'+k,'original':defs[k]})
 n=next(n for n,x in enumerate(catalog['entries']) if x['actionVariantKey']==a);nodes.append({'path':paths[6],'pointer':f'/entries/{n}','original':catalog['entries'][n]})
model=load(paths[1]);names=['uom','business_partner','work_operation','subcontract_order','supplier_agreement_revision','subcontract_commercial_revision','subcontract_receipt']
for i,t in enumerate(model['tables']):
 if t['name'] in names:nodes.append({'path':paths[1],'pointer':f'/tables/{i}','original':t})
for row in load(str(out.relative_to(root.resolve())/'独立完整B样本.json') if False else str(out/'独立完整B样本.json')):
 a=av[0 if row['phase']=='create' else 1];issues=[{'path':list(x.path),'message':x.message}for x in Draft202012Validator(defs['business.'+a],format_checker=FormatChecker()).iter_errors(row['business'])];checks.append({'name':row['case']+' '+row['phase']+' actual475 completeB','pass':not issues,'issues':issues})
for t,c,ty in [('supplier_agreement_revision','unit_price','numeric(20,8)'),('subcontract_commercial_revision','unit_price','numeric(20,4)'),('subcontract_commercial_revision','tax_rate','numeric(12,6)'),('subcontract_order','quantity','numeric(20,6)')]:
 table=next(x for x in model['tables'] if x['name']==t);col=next(x for x in table['columns'] if x['name']==c);checks.append({'name':t+'.'+c+' actual161 type','pass':col['type']==ty})
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourcePins':pins,'checks':checks,'pass':sum(x['pass'] for x in checks),'fail':sum(not x['pass'] for x in checks),'limits':'完整B引擎验证与15选定角色原pin读取；没有装配完整477response或source/issuer运行实例，不声称全ref递归闭合/SQL执行。'}
(out/'原源准确节点.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n');(out/'原源与完整B首证.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k not in ['checks','sourcePins']},ensure_ascii=False));assert not result['fail']
