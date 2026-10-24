# coding: utf-8
"""VIS328 pins for an isolated HTML exercise, never a command producer."""
import json,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];VIS=ROOT/'docs/产品可视化'
OUT=VIS/'原型/src/engineering-bundle-task-review-sources.json';PROOF=VIS/'核查/工程整包任务演练来源验证.json'
def read(p):return json.loads((ROOT/p).read_text())
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def pin(p,pointer=''):return {'path':p,'sha256':sha(p),'pointer':pointer}
def resolve(r):
 assert sha(r['path'])==r['sha256'];d=read(r['path'])
 for k in r.get('pointer','').split('/')[1:]:d=d[int(k)] if isinstance(d,list) else d[k.replace('~1','/').replace('~0','~')]
 return d
state=read('docs/project-memory/10-当前设计状态.json');product=read('docs/产品可视化/原型/public/data/product.json');forms=read('docs/产品可视化/原型/public/data/forms.json')['actions'];guides=read('docs/产品可视化/原型/public/data/result-guides.json')['actions'];bindings=[]
for code in ['engineering.composeDraftBundle','engineering.validateDraftBundle']:
 a=next(a for a in product['actions'] if a['code']==code);entry=next(e for e in product['entries'] if e['unitKey']==a['unit']);pg=next(p for p in product['pages'] if p['pageId']=='ENG-02');surface=next(e for e in pg['actualActions'] if e['unit']==a['unit']);assert surface['exposedAsButton'] and a['caller']=='interactive_main';s=resolve(surface['selectedPosition']);assert s['unitKey']==a['unit'] and s['actionVariantKey']==a['av'];resolve(a['source']);bindings.append({'action':a,'entry':entry,'surface':surface})
a=bindings[0]['action'];assert a['unit']=='UNIT515-4cd527a897c3902b39cf12a0' and a['av']=='AV458-9e3285faecd590269f11'
f=next(f for f in forms if f['unit']==a['unit']);g=next(g for g in guides if g['unit']==a['unit']);B=resolve(f['rootSource']);R=resolve(g['rootSource']);assert f['branches']==[] and R['properties']['state']['const']=='prepared' and R['properties']['checkerEvidenceMode']['const']=='planned'
positions=[]
for field in f['fields']:
 raw=resolve(field['source']);assert field['constraints']=={k:raw[k] for k in ['const','enum','format','pattern','minLength','maxLength','minimum','maximum','additionalProperties'] if k in raw};positions.append({'key':'input:'+field['path'],'path':field['path'],'reference':field['source'],'schema':raw})
def walk(node,ref,path):
 positions.append({'key':'result:'+path,'path':path,'reference':ref,'schema':node})
 for k,v in node.get('properties',{}).items():walk(v,{**ref,'pointer':ref['pointer']+'/properties/'+k},(path+'.' if path else '')+k)
walk(R,g['rootSource'],'')
prose=[('docs/system/新MES系统设计/139-U21工程组包全包校验与受权读取专用合同.md','§1完整组包、§3固定正文/当前控制、§4受权读取、§5原回执/重放；本轮全文§1–7已读，历史模型不作现行'),('docs/system/新MES系统设计/316-U22工程计划与现场十类页面详细设计.md','§2 ENG02完整专业路径/四角色/独立职责，本轮精读'),('docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','§2/4/6本轮回读，业务/当前证明分责、原key、compose不冒校验/批准'),('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P1-需求订单工程75/需求订单客户工程75入口收口方案515.md','§2工程40–44及§3/5本轮回核；此前全文读；按516现行选择不按最大编号')]
data={'revision':'VIS328-independent-bundle-task-exercise','modelSource':product['model'],'bindings':bindings,'form':f,'guide':g,'businessSchema':B,'resultSchema':R,'positions':positions,'prose':[dict(pin(p),section=s) for p,s in prose],'notRuntime':True,'actualOutputAllowed':False}
serialized=json.dumps(data,ensure_ascii=False,indent=2)+'\n';evidence={'revision':data['revision'],'passed':True,'exactUnits':2,'inputFieldPositions':len(f['fields']),'allSourcePositions':len(positions),'B':f['rootSource'],'R':g['rootSource'],'selectedSources':[b['surface']['selectedPosition'] for b in bindings],'actualReading':data['prose'],'generatorSha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),'outputSha256':hashlib.sha256(serialized.encode()).hexdigest(),'limits':['纯HTML匿名别名教学，不生成UUID/receipt/批准/规范摘要','不写原input/key/storage/unknown；不执行validate','仅所列当前来源与语义，不代运行/企业验收']}
for p,s in [(OUT,serialized),(PROOF,json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')]:
 if '--check' in sys.argv:assert p.read_text()==s,str(p)
 else:p.write_text(s)
print(json.dumps({'passed':True,'inputPositions':len(f['fields']),'totalPositions':len(positions),'checkOnly':'--check' in sys.argv}))
