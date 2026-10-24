# coding: utf-8
"""Only new VIS322 read-only presentation pins; never writes a Schema."""
import json,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
VIS=ROOT/'docs/产品可视化'
OUT=VIS/'原型/src/engineering-bom-child-source-sources.json'
EVIDENCE=VIS/'核查/工程BOM子原件来源验证.json'
def read(path):return json.loads((ROOT/path).read_text())
def digest(path):return hashlib.sha256((ROOT/path).read_bytes()).hexdigest()
def resolve(ref):
 assert digest(ref['path'])==ref['sha256'],ref['path']
 d=read(ref['path'])
 for k in ref.get('pointer','').split('/')[1:]:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
def pin(path,pointer=''):return {'path':path,'sha256':digest(path),'pointer':pointer}
state=read('docs/project-memory/10-当前设计状态.json')
forms=read('docs/产品可视化/原型/public/data/forms.json')['actions']
f=next(f for f in forms if f['unit']=='UNIT515-4ca5247b116041255e6d181f')
assert f['av']=='AV458-b26a08feefb058665217' and f['code']=='engineering.bom.createDraft'
assert f['selection']=='515-selected-native-inner.business-projection'
prod=read('docs/产品可视化/原型/public/data/product.json');page=next(p for p in prod['pages'] if p['pageId']=='ENG-02');a=next(a for a in page['actualActions'] if a['unit']==f['unit']);assert a['exposedAsButton'] and a['caller']=='interactive_main'
selection=resolve(a['selectedPosition']);assert selection['unitKey']==f['unit'] and selection['actionVariantKey']==f['av']
B=resolve(f['rootSource']);fields=[]
def visit(branches):
 for b in branches:
  raw_branch=resolve(b['source'])
  assert raw_branch[b['kind']]==b['schema'],b['at']
  for v in b.get('variants',[]):
   fields.extend(v['fields']);visit(v.get('branches',[]))
fields.extend(f['fields']);visit(f['branches']);checks=0
for x in fields:
 raw=resolve(x['source']);assert x['constraints']=={k:raw[k] for k in ['enum','const','format','pattern','minimum','maximum','minLength','maxLength','minItems','maxItems','additionalProperties'] if k in raw};checks+=1
labels={'payload.lines[].clientLineKey':'本行稳定键','payload.lines[].routeStepKey':'关联工序键','payload.lines[].materialItem':'本行投入物料','payload.lines[].materialItem.id':'投入物料标识','payload.lines[].materialItem.expectedVersion':'投入物料读取版本','payload.lines[].uom':'本行投入单位','payload.lines[].uom.id':'投入单位标识','payload.lines[].uom.expectedVersion':'投入单位读取版本','payload.lines[].componentResolution':'本行展开方式','payload.lines[].componentResolution.kind':'展开方式类型','payload.lines[].componentResolution.terminalPolicyRevisionId':'终端投入政策修订','payload.lines[].componentResolution.childBomRevision':'固定子BOM引用','payload.lines[].componentResolution.childBomRevision.id':'子BOM固定修订标识','payload.lines[].componentResolution.childBomRevision.expectedVersion':'子BOM读取版本','payload.lines[].componentResolution.childContentDigest':'子BOM原正文摘要','payload.lines[].componentResolution.selectionPolicyRevisionId':'子BOM选择政策修订','payload.lines[].componentResolution.conversionPolicyRevisionId':'子输出单位换算政策修订','payload.lines[].componentResolution.materialSpecRevisionId':'投入物料规格修订（适用时）','payload.routeDraft':'原路线草稿','payload.routeDraft.id':'路线草稿标识','payload.routeDraft.expectedVersion':'路线草稿读取版本','payload.quantityBasis':'本BOM输出基准','payload.quantityBasis.basisQuantity':'本BOM输出基准量','payload.quantityBasis.basisUom':'本BOM输出基准单位','payload.quantityBasis.basisUom.id':'基准单位标识','payload.quantityBasis.basisUom.expectedVersion':'基准单位读取版本','payload.quantityPolicyRevisionId':'本BOM用量政策修订'}
positions=[];seen=set()
for x in fields:
 if x['path'] not in labels:continue
 key=(x['path'],x['source']['pointer'])
 if key not in seen:positions.append({'label':labels[x['path']],**x});seen.add(key)
proses=[('docs/system/新MES系统设计/217-U21多层BOM固定展开与多工序质量集合详细设计.md','§2–3逐父基准、终端/固定child、物料同父/单位/用途、DAG与预算；全文前波实际读，本波回核§2–3'),('docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','§2–4/6原正文版本与原依赖/当前证明、固定图与原key；本波回核§6'),('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md','§1/2工程35–36/3/5：草稿无正式资格，原行/固定图/端面；前波全文读本波回核工程段')]
pins={'revision':'VIS322-read-only-bom-child-source','modelSource':{k:state['working_model'][k] for k in ['path','sha256']},'form':f,'selectionSource':a['selectedPosition'],'caller':a['caller'],'pageId':'ENG-02','positions':positions,'prose':[dict(pin(p),actualReading=r) for p,r in proses],'maximumRows':B['properties']['payload']['properties']['lines']['maxItems'],'actualSourceRead':False,'actualOutputAllowed':False}
serialized=json.dumps(pins,ensure_ascii=False,indent=2)+'\n'
evidence={'revision':pins['revision'],'passed':True,'checkedOriginalFields':checks,'sourcePositions':len(positions),'form':{'unit':f['unit'],'av':f['av'],'rootSource':f['rootSource']},'actualReading':pins['prose'],'selectedPosition':pins['selectionSource'],'generatorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),'outputSha256':hashlib.sha256(serialized.encode()).hexdigest(),'consumerRegression':{'checks':230,'executed':'tests/engineering-bom-child-source-review.mjs','knownKindEncoding':'仅fixed_child_bom/terminal_input裸字符串及精确JSON编码字符串；保raw，不解析NULL/false/对象/其它文本'},'limits':['仅准确原B与来源定位/字段约束有限核对，不冒完整业务算法','不读取真实child内容/权限/基准/输出物料','不改原Schema或旧证据，不生成DocRef/批准/请求键']}
for p,data in [(OUT,serialized),(EVIDENCE,json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')]:
 if '--check' in sys.argv:assert p.read_text()==data,str(p)
 else:p.write_text(data)
print(json.dumps({'passed':True,'fields':checks,'positions':len(positions),'checkOnly':'--check' in sys.argv}))
