from pathlib import Path
import json,hashlib,re,copy
from decimal import Decimal
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).resolve().parent;Q=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02';P=Q/'辅料实返与待核补核任务/D-AUX-NATIVE-RESERVATION-OBS-001';pins={};h=lambda b:hashlib.sha256(b).hexdigest()
def read(p):b=p.read_bytes();pins[str(p.relative_to(ROOT))]=h(b);return json.loads(b)
modelp=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';m=read(modelp);assert pins[str(modelp.relative_to(ROOT))]=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';table=m['tables'][47];assert table['name']=='inventory_reservation';(O/'161预约完整原节点.json').write_text(json.dumps({'model':str(modelp.relative_to(ROOT)),'sha256':pins[str(modelp.relative_to(ROOT))],'pointer':'/tables/47','node':table},ensure_ascii=False,indent=2))
for n in ['实际161原约束与现行源缺口.json','最小原生预约来源修订提案.json','native-reservation-budget.candidate.schema.json']:
 d=read(P/n);(O/n).write_bytes((P/n).read_bytes())
assert read(P/'实际161原约束与现行源缺口.json')['checkConstraints']==table['check_constraints']
sourceRows=[]
for key,manifest in [('122639',Q/'辅料实供完整任务/当前源与证据SHA.json'),('bb8595',Q/'辅料实供历史B修订-完整集成闭包/稳定manifest.json'),('351dd1',Q/'辅料跨任务岗位显示修订/稳定manifest.json')]:
 d=read(manifest);rows=d.get('liveCore',[])+d.get('dependencies',[])if 'liveCore'in d else d['files'];entry=next(x for x in rows if x['path'].endswith('/subcontractAuxSupplyModel.js')and not x['path'].startswith('修前'))
 f=ROOT/entry['frozen']if 'frozen'in entry else manifest.parent/entry['path'];b=f.read_bytes();pins[str(f.relative_to(ROOT))]=h(b);assert h(b)==entry['sha256'];s=b.decode();lines=[{'line':i+1,'text':line}for i,line in enumerate(s.splitlines())if 'reservation_basis' in line or 'decimal(r.released_qty)'in line];assert lines
 sourceRows.append({'packet':key,'path':str(f.relative_to(ROOT)),'sha256':h(b),'excerpts':lines,'basisQuantity':"reservation_basis:'quantity'"in s,'threePieceNull':all(k+':null'in s for k in ['initial_piece_count','fulfilled_piece_count','released_piece_count']),'releasedZero':"released_qty:'0.000000'"in s});(O/(key+'-固定SupplyModel.js')).write_bytes(b)
# Re-evaluate the specified CHECK predicates only; not a SQL implementation, no FK issuance.
def checks(r):
 q=Decimal(r['reserved_qty']);f=Decimal(r['fulfilled_qty']);vals=[r[k]for k in ['initial_piece_count','fulfilled_piece_count','released_piece_count','released_qty']];a,b,c,rel=vals;basis=r['reservation_basis'];count=sum(v is not None for v in vals)
 return {'check4_qty':f>=0 and f<=q and ((basis in [None,'native']and q>0)or(basis=='piece'and q>=0 and a is not None and a>0)),'check5_sourceXOR':(r['sales_order_line_id']is None)!=(r['work_operation_id']is None),'check6_group':count in [0,4],'check7':a is None or (r['uom_id']is not None and a>0 and b>=0 and c>=0 and b+c<=a and Decimal(rel)>=0 and f+Decimal(rel)<=q and ((r['status']=='active'and(b+c<a or f+Decimal(rel)<q))or(r['status']=='fulfilled'and b==a and f==q and c==0 and Decimal(rel)==0)or(r['status']=='released'and b+c==a and f+Decimal(rel)==q and(c>0 or Decimal(rel)>0)))),'check9_basis':basis in [None,'native','piece']}
old={'reserved_qty':'20.000000','fulfilled_qty':'0.000000','released_qty':'0.000000','initial_piece_count':None,'fulfilled_piece_count':None,'released_piece_count':None,'reservation_basis':'quantity','sales_order_line_id':'actual-foreign-row-not-proven-here','work_operation_id':None,'uom_id':'actual-uom-not-proven-here','status':'active'};cases=[]
for n,patch in [('old_seed',{}),('basis_only_native',{'reservation_basis':'native'}),('native_all_four_null',{'reservation_basis':'native','released_qty':None}),('null_basis_all_four_null',{'reservation_basis':None,'released_qty':None}),('piece_all_null',{'reservation_basis':'piece','released_qty':None}),('native_all_null_noSource',{'reservation_basis':'native','released_qty':None,'sales_order_line_id':None})]:
 r={**old,**patch};cases.append({'case':n,'raw':r,'actualPredicates':checks(r),'notSQLOrFKPass':True})
assert not cases[0]['actualPredicates']['check6_group']and not cases[0]['actualPredicates']['check9_basis'];assert not cases[1]['actualPredicates']['check6_group'];assert all(cases[2]['actualPredicates'].values());assert all(cases[3]['actualPredicates'].values())
# Read actual archived browser B/R/source strings; no owner reconstruction or source manufacture.
archives=[];R=ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/辅料实供任务独审/根8816实景'
for f in [R/'首30原件页面原字节.json',R/'修后8834/首30五原件原字节.json']:
 d=read(f);src=next(x['pre'][0]for x in d if '完整执行来源'in x['label']);v=json.loads(src);res=next(x['pre'][0]for x in d if '原结果字节'in x['label']);rr=json.loads(res);raw=[]
 def walk(x,p=''):
  if isinstance(x,dict):
   if 'reservation_basis'in x:raw.append({'pointer':p,'row':x})
   for k,v in x.items():walk(v,p+'/'+k)
  elif isinstance(x,list):
   for i,v in enumerate(x):walk(v,p+'/'+str(i))
  elif isinstance(x,str)and x[:1]in ['{','[']:
   try:walk(json.loads(x),p+'/@json')
   except Exception:pass
 walk(v);archives.append({'archive':str(f.relative_to(ROOT)),'fileSHA':pins[str(f.relative_to(ROOT))],'sourceExactStringSHA':h(src.encode()),'RExactStringSHA':h(res.encode()),'sourceUsed':rr['sourceUsed'],'sourceKeys':list(v),'factsStockSet':v['facts']['stockSet'],'fullRawRowsLocated':raw,'scope':'这两个真实source仅保id/quantity/uomId摘要，不能反推raw五字段的实际SQL核验'})
(O/'独立原约束与固定源结果.json').write_text(json.dumps({'sourceRows':sourceRows,'predicateCases':cases,'archivedSource':archives,'noOwnerOrServiceTouched':True,'noSQLExecution':True},ensure_ascii=False,indent=2));(O/'起pin.json').write_text(json.dumps(pins,ensure_ascii=False,indent=2));print(json.dumps({'fixedPackets':len(sourceRows),'allOldInvalid':all(x['basisQuantity']and x['threePieceNull']and x['releasedZero']for x in sourceRows),'predicateCases':len(cases),'actualArchives':len(archives),'archiveFullRawHits':[len(x['fullRawRowsLocated'])for x in archives],'sourcePins':len(pins)},ensure_ascii=False))
