import json,hashlib,datetime
from pathlib import Path
R=Path('/Users/ddt/work/projects/aiagent/mrpmes'); O=Path(__file__).resolve().parent
pins={}; excerpts=[]
def read(p):
 b=(R/p).read_bytes(); pins[p]={'path':p,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)}; return b.decode()
def at(p,ptr):
 x=json.loads(read(p))
 for k in ptr.split('/')[1:]: x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 excerpts.append({'path':p,'pointer':ptr,'value':x}); return x
def lines(p,a,b):
 s=read(p).splitlines();excerpts.append({'path':p,'lines':[a,b],'text':'\n'.join(s[a-1:b])})
base='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
sel=base+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
for i in [30,31,32,33,75,76,428,429,430]:at(sel,f'/entries/{i}')
p515=base+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json'
for i in [113,114,115,147,148]:at(p515,f'/overrides/{i}')
p1=base+'domainReview515/P1-需求订单工程75/75准确入口业务来源写者岗位精简目录515.json'
for i in [59,60,61]:at(p1,f'/entries/{i}')
p2=base+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json'
for i in [18,19]:at(p2,f'/entries/{i}')
event=base+'eventAdopt502/618入口仅48事件角色修正设计选择502.json'
for i in [75,76,428,429,430]:
 row=at(event,f'/entries/{i}')
 for role,v in row['selectedFiveSchemaRoles'].items():
  s=v.get('sourceRole',v)
  if s.get('path') and s.get('pointer'):at(s['path'],s['pointer'])
product=base+'finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json'
pg=at(product,'/pages/7');at(pg['pin']['path'],pg['pin']['pointer'])
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
for i in [18,21,26,233,276,277,278,279,574]:at(model,f'/tables/{i}')
quality='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-nested-design/quality_workflow_set.v4.body.schema.json'
for ptr in ['/properties/specBinding','/properties/routeBinding','/properties/groups/items/oneOf/0/properties/operationType','/properties/groups/items/oneOf/1/properties/operationType']:at(quality,ptr)
seed='docs/system/新MES系统设计/全波次设计附件/U21完整契约/engineering-nested-design/U21固定引用模式符号准入种子.json';at(seed,'')
orig=base+'native489/contracts/future139.entry.bundle.schema.json';at(orig,'/$defs/cf2ddc12c43696b85a98d5d7')
support='docs/system/新MES系统设计/全波次设计附件/U22岗位页面/support460/新增任务精确输入响应事件字段及原生版本目录.json';at(support,'/variants/25')
for name in ['139-U21工程组包全包校验与受权读取专用合同.md','140-U21工程整包审批撤回取消与原子发布详细合同.md','222-U21质量十标准模式工程行键与分组草稿一致性设计.md','228-U21固定引用模式真实目标桥与准入登记整合.md','238-U21工程主数据维护责任与完整发布事务算法.md','309-U21客户确认工程四操作同版发布与原结果设计.md']:
 p='docs/system/新MES系统设计/'+name;s=read(p);excerpts.append({'path':p,'lines':[1,len(s.splitlines())],'text':s})
S='docs/产品视觉交互设计/交互原型/src/domains/'
for p,a,b in [('productSpecification/specDraftSessionModel.js',125,156),('engineeringBundle/routeSessionModel.js',166,179),('engineeringBundle/operationTypeSessionModel.js',1,181),('engineeringBundle/localEngineeringQuality.js',1,74),('engineeringBundle/localEngineeringReferencePlan.js',1,39),('engineeringBundle/localEngineeringCohortSource.js',63,122),('engineeringBundle/localEngineeringNativeCandidates.js',1,100)]:lines(S+p,a,b)
for p in ['docs/project-memory/10-当前设计状态.json','docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/Quality真实writer与七路径接续/真实未决与下一写界.json']:read(p)
sealed=R/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/真实质量来源聚合集成候选/同批具名账号Method与Quality联动候选/最终可信时刻重核修后/开发源码/完整运行依赖'
for name in ['localEngineeringQualityNativeDraftSources.js','localEngineeringQualityNativeReferences.js']:
 f=next(sealed.rglob(name));p=str(f.relative_to(R));s=read(p);excerpts.append({'path':p,'lines':[1,len(s.splitlines())],'text':s})
# Original selected fork is retained with its exact refs; no schema rewritten or mode inferred from allowance alone.
result={'scope':'P08.02 parent drafts + native operation source, static independent reading only','capturedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'executed':False,'sources':list(pins.values()),'excerpts':excerpts,'limitations':['Full Method chain not run','No runtime permissions/identity issued','No changes to live/sealed58/shared/old results','Role source refs are preserved, not substituted by historical428 or schema numbering']}
(O/'准确原源索引与完整选段.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
# Detect source drift while reading.
drift=[p for p,v in pins.items() if hashlib.sha256((R/p).read_bytes()).hexdigest()!=v['sha256']]
(O/'读前后指纹核对.json').write_text(json.dumps({'sourceCount':len(pins),'changed':drift,'allSame':not drift,'executedBusiness':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'sources':len(pins),'excerpts':len(excerpts),'changed':drift,'output':str(O)},ensure_ascii=False))
