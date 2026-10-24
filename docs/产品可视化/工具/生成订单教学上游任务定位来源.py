# -*- coding: utf-8 -*-
"""Source-pinned navigation only; no business context crosses the story boundary."""
from pathlib import Path
import hashlib,json
V=Path(__file__).resolve().parents[1];R=V.parents[1]
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def resolve(ref):
 p=R/ref['path'];assert sha(p)==ref['sha256'];x=load(p)
 for k in ref.get('pointer','').split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');x=x[int(k)] if isinstance(x,list) else x[k]
 return x
p=load(V/'原型/public/data/product.json');forms=load(V/'原型/public/data/forms.json')['actions'];m=load(V/'原型/public/data/model.json')['source'];current=load(R/'docs/project-memory/10-当前设计状态.json')['working_model'];assert all(m[k]==current[k] for k in ['path','sha256']);resolve(m);selRef=p['source']['actions'];selection=resolve(selRef)
groups={
 'order':[('SAL-03','order.confirm','核对订单正式确认职责'),('SAL-03','order.publishCommercialTerms','核对固定商业条件职责'),('ENG-02','engineering.publishDraftBundle','核对工程整包发布职责')],
 'plan':[('PLN-01','production.releaseOrder','核对工单正式出生'),('PLN-02','schedule.freezeInputs','查看完整排程输入冻结'),('PLN-02','schedule.simulate','查看候选仿真职责'),('PLN-02','schedule.release','核对正式候选采纳'),('SHOP-01','production.startExecution','核对实际开工登记')],
 'report':[('SHOP-02','production.submitReport','核对人工实际报工')],
 'quality':[('QLT-02','inspection.submitResult','核对实际结果提交'),('QLT-03','quality.approveDisposition','核对不合格处置批准'),('QLT-03','quality.releaseQuantity','核对实际质量放行')],
 'ship1':[('WH-04','delivery.approveNotice','核对通知批准职责'),('WH-04','delivery.postShipment','核对首批实际发运职责')],
 'rework':[('SHOP-01','production.startExecution','另核实际返工执行来源'),('SHOP-02','production.submitReport','另核实际返工报工来源'),('QLT-02','inspection.submitResult','另核返工后的真实复验'),('QLT-03','quality.releaseQuantity','另核返工后的质量放行')],
 'ship2':[('WH-04','delivery.approveNotice','另核第二批通知批准'),('WH-04','delivery.postShipment','另核第二批实际发运')]
}
links=[]
for step,targets in groups.items():
 for pageId,code,title in targets:
  found=[a for a in p['actions'] if a['code']==code and a['caller']=='interactive_main'];assert len(found)==1,(step,code);a=found[0];unit=a['unit'];f=next(f for f in forms if f['unit']==unit);page=next(x for x in p['pages'] if x['pageId']==pageId);assert any(x['unit']==unit and x['exposedAsButton'] is True for x in page['actualActions']);assert code!='production.submitAutomatedReport'
  entry=resolve(a['source']);assert (entry['unitKey'],entry['actionVariantKey'],entry['commandCode'],entry['callerMode'])==(unit,a['av'],code,'interactive_main');assert entry.get('pageId',pageId)==pageId;resolve(f['rootSource']);assert (f['unit'],f['av'],f['code'])==(unit,a['av'],code)
  matches=[(i,e) for i,e in enumerate(selection['entries']) if (e['unitKey'],e['actionVariantKey'],e['commandCode'])==(unit,a['av'],code)];assert len(matches)==1;i,s=matches[0];assert s['pageId']==pageId and s['futureMode']=='interactive_main' and s['designCandidateSelected'] and s['newSubmissionAllowed'] and not s['runtimePermissionIssued']
  # Roots differ by exact source family. They are provenance pins, never a promise that all families use inline B.
  if 'exactBusinessContent' in entry:assert entry['exactBusinessContent']==f['rootSource']
  elif 'fiveSchemaRoles' in entry:
   logical=entry['fiveSchemaRoles']['logicalRequest'];assert (logical['path'],logical['sha256'])==(f['rootSource']['path'],f['rootSource']['sha256']),(code,logical,f['rootSource']);assert f['rootSource']['pointer']==logical.get('pointer','')+'/properties/business',(code,f['rootSource'])
  else:assert entry['nativeInput']['path']==f['rootSource']['path']
  links.append({'step':step,'pageId':pageId,'unit':unit,'av':a['av'],'code':code,'title':title,'caller':'interactive_main','actionSource':a['source'],'rootSource':f['rootSource'],'selectionSource':{**selRef,'pointer':'/entries/'+str(i)}})
refs=[]
for path in ['docs/system/新MES系统设计/54-全链路设计算例与异常结果推演.md','docs/system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md','docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse478/仓储交付业务链与收货退货分支恢复详细设计.md']:
 refs.append({'path':path,'sha256':sha(R/path)})
out={'revision':'VIS326','kind':'review_story_upstream_task_location_only_not_business_context','modelSource':m,'selectionSource':selRef,'references':refs,'links':links,'scope':'七上游教学截点的20职责定位，14准确人工任务；各按实际分支选择，不将列表视为自动顺序、返工新事实或运行准入。'}
assert len(links)==20 and len({x['unit'] for x in links})==14
(V/'原型/src/order-story-upstream-task-sources.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'links':len(links),'units':len({x['unit'] for x in links}),'businessCalls':0}))
