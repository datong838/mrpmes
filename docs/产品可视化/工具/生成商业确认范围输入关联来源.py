#!/usr/bin/env python3
"""Pin one selected actual-receipt input for read-only current-value review."""
import hashlib,json
from pathlib import Path
R=Path(__file__).resolve().parents[3]
OUT=R/'docs/产品可视化/原型/src/receipt-commercial-scope-input-sources.json'
E=R/'docs/产品可视化/核查/商业确认范围输入关联来源.json'
checks=[]
def require(ok,msg):
 if not ok:raise ValueError(msg)
 checks.append(msg)
def load(p):return json.loads((R/p).read_text())
def sha(p):return hashlib.sha256((R/p).read_bytes()).hexdigest()
def ptr(d,p):
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');d=d[int(k)] if isinstance(d,list) else d[k]
 return d
def checked(s):
 require(sha(s['path'])==s['sha256'],'original source SHA '+s['path']);return ptr(load(s['path']),s.get('pointer',''))
s=load('docs/project-memory/10-当前设计状态.json');checked(s['working_model']);require(s['working_model']['version']=='161-integrated516','explicit current161')
u='UNIT515-31690ccaa29d98ab9ea6b413';av='AV458-46505e5cd3ef22030ac3';c='receipt.confirmCommercialPrice'
f=next(f for f in load('docs/产品可视化/原型/public/data/forms.json')['actions'] if f['unit']==u)
require(f['av']==av and f['code']==c and f['selection']=='logicalRequest.business','exact current input identity')
require(not any(f.get(k) for k in ['selectedDeltas','overlayFields','semanticDelta']),'no unmaterialized overlay')
sel=s[s['current_candidate_submission_selection_key']];d=checked(sel);i=next(i for i,x in enumerate(d['entries']) if x['unitKey']==u);entry=d['entries'][i]
require(entry['actionVariantKey']==av and entry['commandCode']==c and entry['originalMode']=='interactive_main' and entry['pageId']=='WH-01','actual selected WH01 interactive identity')
require(entry['runtimePermissionIssued'] is False,'design selection not runtime permission')
root=checked(f['rootSource']);base=f['fields'][0]['source'];bref={**base,'pointer':base['pointer'].rsplit('/properties/',1)[0]};b=checked(bref);require(root=={'$ref':b['$id']},'selected logical root resolves exact original B')
positions=[]
def walk(o):
 for x in o.get('fields',[]):
  node=checked(x['source']);require(all(node.get(k)==v for k,v in x['constraints'].items()),'original projected constraints '+x['path']);require(all((k in node)==(k in x['constraints']) for k in ['const','enum']),'original const enum presence '+x['path']);positions.append(x)
 for branch in o.get('branches',[]):
  node=checked(branch['source'])
  require(node[branch['kind']]==branch['schema'],'original complete '+branch['kind']+' '+branch['at'])
  for v in branch.get('variants',[]):walk(v)
walk(f)
targets=[x for x in positions if 'pricingScope' in x['path']]
require(len(targets)==39,'exact39 original pricing scope positions')
context=['payload.lines[].receiptLine','payload.lines[].pricedQuantity','payload.lines[].priceUom','payload.lines[].clientLineKey']
positions=[x for x in positions if 'pricingScope' in x['path'] or any(x['path']==k or x['path'].startswith(k+'.') for k in context)]
readings=[]
for name,scope in [('354-U24D3需求实收计价辅料模具五接口与真实计量设计.md','固定需求、实收和价份额 section'),('全波次设计附件/U25整轮审查/warehouse478/仓储交付业务链与收货退货分支恢复详细设计.md','sections2-4: complete receipt responsibility and original scope/price branches'),('全波次设计附件/U25整轮审查/warehouse481/仓储39完整角色导入岗位输出与原键联合采用设计.md','sections2-4/7: B and trusted context, actual result/unknown and current purpose')]:
 p='docs/system/新MES系统设计/'+name;readings.append({'path':p,'sha256':sha(p),'actualReadScope':scope})
pin={'modelSource':s['working_model'],'form':{k:f[k] for k in ['unit','av','code','selection','rootSource','fields','branches']},'originalB':bref,'selectionSource':{**sel,'pointer':'/entries/'+str(i)},'positions':positions,'targetScopePositions':39,'actualReading':readings,'scope':'read_only_current_flat_trial_values_no_original_business_facts'}
OUT.write_text(json.dumps(pin,ensure_ascii=False,indent=2)+'\n')
E.write_text(json.dumps({'status':'FINITE_SOURCE_PINNING_NOT_UI_OR_RUNTIME_VALIDATION','finiteChecks':len(checks),'checks':checks,'positions':len(positions),'originalB':bref,'actualReading':readings,'output':{'path':str(OUT.relative_to(R)),'sha256':sha(str(OUT.relative_to(R)))},'schemaOrModelChanged':False,'browserExecuted':False,'buildExecuted':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':len(checks),'positions':len(positions)}))
