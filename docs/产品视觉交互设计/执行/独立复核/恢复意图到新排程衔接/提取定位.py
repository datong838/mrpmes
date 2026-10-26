from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[5];HERE=Path(__file__).resolve().parent
P2='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json';CUR='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';pins=[]
def read(p):return json.loads((ROOT/p).read_text())
def at(d,ptr):
 for k in ptr.split('/')[1:]:d=d[int(k)]if isinstance(d,list)else d[k.replace('~1','/').replace('~0','~')]
 return d
def pin(p,ptr=''):
 item={'path':p,'pointer':ptr,'sha256':hashlib.sha256((ROOT/p).read_bytes()).hexdigest()};
 if item not in pins:pins.append(item)
 return item
wanted={'schedule.freezeInputs','schedule.simulate','schedule.release','schedule.captureActionState','schedule.change','schedule.closeRemaining','schedule.reopen','production.startExecution','production.changeExecutionPhase','production.finishExecution'}
entries=[];p2=read(P2);cur=read(CUR)
for i,e in enumerate(p2['entries']):
 if e['commandCode']not in wanted:continue
 j,ce=next((j,c)for j,c in enumerate(cur['entries'])if c['unitKey']==e['unitKey']and c['actionVariantKey']==e['actionVariantKey'])
 refs=[e['exactBusinessContent'],e['nativeInput'],e['resultPrimaryShape']['source']]+list(e['selectedFiveRoles'].values())
 for r in refs:pin(r['path'],r.get('pointer',''))
 entries.append({'command':e['commandCode'],'unit':e['unitKey'],'av':e['actionVariantKey'],'caller':e['callerMode'],'selected':pin(CUR,f'/entries/{j}'),'detail':pin(P2,f'/entries/{i}'),'business':e['exactBusinessContent'],'payloadShape':e['payloadShape'],'resultPrimaryShape':e['resultPrimaryShape'],'resultInstancePath':e['primaryResultInstancePath'],'layers':e['fullResponseLayerLocations'],'nativeInput':e['nativeInput'],'employmentAndTemporalPurpose':e['employmentAndTemporalPurpose'],'conditionalEffectEntities':e.get('conditionalEffectEntities'),'businessDuties':e.get('businessDuties')})
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';d=read(model);tables=[]
for i,t in enumerate(d['tables']):
 if t['name']in ['schedule_assignment','schedule_candidate_assignment','schedule_candidate_resource','schedule_candidate_material','schedule_release','schedule_release_item','schedule_input_snapshot','schedule_input_task','schedule_input_reopen','schedule_closure_item','schedule_closure_capacity','schedule_reopen','schedule_reopen_line','schedule_reopen_capacity','schedule_reopen_consumption','schedule_remaining_balance','resource_execution','resource_execution_phase','resource_live_hold','schedule_assignment_resource','schedule_assignment_material']:
  tables.append({'pin':pin(model,f'/tables/{i}'),'definition':t})
reader='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';r=read(reader);readers=[]
for page in ['PLN-02','PLN-03','PLN-04','SHOP-01']:
 for k in ['fea29dbe742980f4b127d356','255f7be65bd2f3a1f6369e00']:
  ptr=f'/$defs/{k}/$defs/{page}';readers.append({'page':page,'role':'request'if k.startswith('fea')else'response','pin':pin(reader,ptr),'schema':at(r,ptr)})
(HERE/'准确动作表与模型读取定位.json').write_text(json.dumps({'status':'只读研究，非跨页实现或完整验收','entries':entries,'tables':tables,'readers':readers,'pins':pins},ensure_ascii=False,indent=2)+'\n')
print('located',len(entries),'actions',len(tables),'tables',len(readers),'reader roles',len(pins),'pins')
