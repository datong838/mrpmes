# coding: utf-8
from pathlib import Path
import json,hashlib
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源';out.mkdir(exist_ok=True);sources={}
def read(path,pointer='',scope='full file'):
 p=root/path;b=p.read_bytes();sources.setdefault(path,{'path':path,'sha256':hashlib.sha256(b).hexdigest(),'readScopes':[]})['readScopes'].append({'pointer':pointer,'scope':scope});j=json.loads(b) if p.suffix=='.json' else b.decode()
 if pointer:
  for k in pointer.lstrip('/').split('/'):j=j[int(k)] if isinstance(j,list)else j[k.replace('~1','/').replace('~0','~')]
 return j
S='docs/system/新MES系统设计/';A=S+'全波次设计附件/';C=A+'U21完整契约/';D='docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/';model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';tables={}
for i in [12,50,104,105,107,108,221,233,278,279,282,283,287,507,508,516,517,571,572,573,578,582,583,584,592]:
 t=read(model,'/tables/'+str(i),'all columns/checks/unique/FKs');tables[t['name']]={'pointer':'/tables/'+str(i),'definition':t}
selected516=read(A+'U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json','/entries','entries75/76 and exact inheritance only');selection=[]
p515=A+'U25整轮审查/domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json';detail=A+'U25整轮审查/domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json'
for i,oi,di in [(75,147,18),(76,148,19)]:
 e=read(detail,'/entries/'+str(di),'complete selected detailed entry');selection.append({'516Pointer':'/entries/'+str(i),'516Entry':selected516[i],'515Entry':read(p515,'/entries/'+str(i)),'515Override':read(p515,'/overrides/'+str(oi)),'detailPointer':'/entries/'+str(di),'detail':e})
 for role,desc in e['selectedFiveRoles'].items():
  r=desc.get('sourceRole',desc);read(r['path'],r['pointer'],'selected current '+role+' subtree only; not all other identities')
 read(e['nativeInput']['path'],e['nativeInput']['pointer'],'selected native fork subtree only')
 read(e['exactBusinessContent']['path'],e['exactBusinessContent']['pointer'],'complete pure business and payload')
localSources={}
for n in ['localEngineeringQuality.js','localEngineeringQualityBodySchema.json','localEngineeringQualityRows.js','localEngineeringReferencePlan.js','localEngineeringCohortSource.js','localEngineeringBundleChecks.js','localEngineeringCriteriaResolution.js','localEngineeringBundleValidation.js','localEngineeringMethodLifecycle.js','localEngineeringMethodPublication.js','localEngineeringUnitRoots.js','localEngineeringCharacteristicRoots.js','localEngineeringSourceAdoption.js']:
 localSources[n]=read(D+n,scope='complete source; interfaces and source/control/canonical responsibilities; static reading only')
for n in ['248-U21采样方法固定修订真实许可与实际样件来源设计.md','251-U21采样方法实物集合观察固定内容与摘要规范.md','253-U21采样方法编制发布与可用性处置原子职责方案.md','259-U21标准允许方法编制固定采样计划与发布映射契约.md','260-U21工程质量检查器方法原来源与无未来身份草稿计划.md','139-U21工程组包全包校验与受权读取专用合同.md','309-U21客户确认工程四操作同版发布与原结果设计.md']:
 read(S+n,scope='full document; precise relevant section recorded in conclusions')
schemas={}
for name,path in {'standardRaw':C+'engineering-nested-design/quality_standard.sampling-methods.line_payload.schema.json','draftMethodPlan':C+'engineering-nested-design/quality_draft_method_bindings_plan.schema.json','methodSemantic':C+'engineering-policy-capabilities/sampling-source-design/content-codecs/method.content.schema.json','qualityParameters':C+'formula-group302/engineering_quality_standard.formula7.parameters.schema.json','qualityCapture':C+'formula-group302/engineering_quality_standard.formula7.capture.schema.json'}.items():
 j=read(path);schemas[name]={'path':path,'schema':j}
m5='docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001/完整候选-修订3/source.schema.json';member=read(m5,'/properties/members/items/oneOf/3','full quality ten-slot subtree and full decodedBody create/revise branches');schemas['m5QualityMember']={'path':m5,'pointer':'/properties/members/items/oneOf/3','schema':member}
(out/'完整选中与表字段子树.json').write_text(json.dumps({'executed':False,'tables':tables,'selectionTrace':selection,'schemas':schemas},ensure_ascii=False,indent=2))
(out/'读源指纹与范围.json').write_text(json.dumps({'executed':False,'sources':list(sources.values()),'allSourcesUnmodified':True,'sourceSelection':'516 entries75/76 → 515 entries75/76 overrides147/148 → P2 entries18/19, current sourceRole; historical envelope428 remains separate','limitations':['No dynamic behavior executed','No full native139 source role closure beyond selected quality/method fields','No public runtime or enterprise registration proved']},ensure_ascii=False,indent=2))
print({'sources':len(sources),'tables':len(tables),'selectionCount':len(selection),'output':str(out)})
