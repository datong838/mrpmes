# coding: utf-8
"""VIS324 independent read-only route pins; original design is never modified."""
import json,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
VIS=ROOT/'docs/产品可视化'
OUT=VIS/'原型/src/route-draft-step-source-sources.json'
EVIDENCE=VIS/'核查/路线工序关联来源验证.json'
def read(p):return json.loads((ROOT/p).read_text())
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def pin(p,pointer=''):return {'path':p,'sha256':sha(p),'pointer':pointer}
def resolve(r):
 assert sha(r['path'])==r['sha256'],r['path']
 d=read(r['path'])
 for k in r.get('pointer','').split('/')[1:]:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
state=read('docs/project-memory/10-当前设计状态.json');form=next(f for f in read('docs/产品可视化/原型/public/data/forms.json')['actions'] if f['unit']=='UNIT515-4aa8cc194af07a6ac2b45917')
assert form['av']=='AV458-3e016a2fc4176a72cddc' and form['code']=='engineering.route.createDraft' and form['selection']=='515-selected-native-inner.business-projection'
prod=read('docs/产品可视化/原型/public/data/product.json');page=next(p for p in prod['pages'] if p['pageId']=='ENG-02');surface=next(a for a in page['actualActions'] if a['unit']==form['unit']);assert surface['caller']=='interactive_main' and surface['exposedAsButton'];selection=resolve(surface['selectedPosition']);assert selection['unitKey']==form['unit'] and selection['actionVariantKey']==form['av']
B=resolve(form['rootSource']);fields=list(form['fields']);branch_checks=[]
def visit(branches):
 for b in branches:
  raw=resolve(b['source']);assert raw[b['kind']]==b['schema'];branch_checks.append(b['source'])
  for v in b.get('variants',[]):fields.extend(v['fields']);visit(v.get('branches',[]))
visit(form['branches'])
for f in fields:
 raw=resolve(f['source']);assert f['constraints']=={k:raw[k] for k in ['enum','const','format','pattern','minimum','maximum','minLength','maxLength','minItems','maxItems','additionalProperties'] if k in raw};assert f['description']==(raw.get('title') or raw.get('description') or '')
labels={'payload':'本次路线内容','payload.specRevision':'所选正式规格修订','payload.specRevision.id':'正式规格修订标识','payload.specRevision.expectedVersion':'正式规格读取版本','payload.specDraft':'所选规格草稿','payload.specDraft.id':'规格草稿标识','payload.specDraft.expectedVersion':'规格草稿读取版本','payload.routeCode':'路线编码','payload.steps':'完整工序集合','payload.steps[]':'本工序原行','payload.steps[].clientLineKey':'本工序稳定键','payload.steps[].operationType':'工序类型引用','payload.steps[].operationType.id':'工序类型标识','payload.steps[].operationType.expectedVersion':'工序类型读取版本','payload.steps[].predecessorKeys':'本工序前序键集合','payload.steps[].predecessorKeys[]':'一项原前序键','payload.steps[].standardMinutes':'候选标准分钟','payload.steps[].yieldRatio':'候选良率','payload.steps[].allowSubcontract':'允许委外的试填意图','payload.steps[].parameterProfileRevisionId':'固定参数配置修订'}
positions=[{'label':labels[f['path']],**f} for f in form['fields'] if f['path'] in labels]
prose=[('docs/system/新MES系统设计/316-U22工程计划与现场十类页面详细设计.md','本波§1/2 ENG01–03/3，重点ENG02真实节点和前序边，不代完整校验'),('docs/system/新MES系统设计/238-U21工程主数据维护责任与完整发布事务算法.md','本波全文§1–6，重点§3完整真实step/profile与§4正式排序、§5失效/恢复；历史模型数字不作现行'),('docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','本波§6，前波§2–4及阶段终核已读；局部图不冒完整路线'),('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md','前波全文，本波工程33–34及§3/5回核，规格正式/草稿恰一与完整steps/依赖/参数来源')]
result={'revision':'VIS324-route-draft-steps','modelSource':{k:state['working_model'][k] for k in ['path','sha256']},'form':form,'surface':surface,'selectionSource':surface['selectedPosition'],'positions':positions,'prose':[dict(pin(p),actualReading=r) for p,r in prose],'limits':{'maxRows':B['properties']['payload']['properties']['steps']['maxItems'],'maxPredecessors':B['properties']['payload']['properties']['steps']['items']['properties']['predecessorKeys']['maxItems']},'rowEncoding':{'rowPrefix':'rowN:','scalarArray':'rowN:payload.steps[].predecessorKeys[i]','scalarText':'Scalar free-text input returns raw text, not JSON.stringify enum; no trimming or JSON decoding','source':pin('docs/产品可视化/原型/src/form-array-state.js')},'actualSourceRead':False,'actualOutputAllowed':False}
serialized=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
evidence={'revision':result['revision'],'passed':True,'originalFieldChecks':len(fields),'wholeBranchChecks':len(branch_checks),'displayPositions':len(positions),'selectionSource':result['selectionSource'],'B':form['rootSource'],'actualReadProse':result['prose'],'generatorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),'outputSha256':hashlib.sha256(serialized.encode()).hexdigest(),'limits':['只核准确结构/当前选择和所列正文语义，非完整Schema引擎','不读真实源或判正式无环/可达/准入','原Schema/模型及BOM322只读未改']}
for p,data in [(OUT,serialized),(EVIDENCE,json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')]:
 if '--check' in sys.argv:assert p.read_text()==data,str(p)
 else:p.write_text(data)
print(json.dumps({'passed':True,'fields':len(fields),'branches':len(branch_checks),'positions':len(positions),'checkOnly':'--check' in sys.argv}))
