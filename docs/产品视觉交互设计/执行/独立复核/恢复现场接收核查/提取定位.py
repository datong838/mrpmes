# -*- coding: utf-8 -*-
"""Only reads authoritative sources; writes research snapshots in this directory."""
from pathlib import Path
import json, hashlib, datetime
ROOT = Path(__file__).resolve().parents[5]
OUT = Path(__file__).resolve().parent
pins=[]
def read(path,pointer=''):
    p=ROOT/path
    pins.append({'path':path,'pointer':pointer,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
    n=json.loads(p.read_text())
    for k in pointer.split('/')[1:]:
        k=k.replace('~1','/').replace('~0','~')
        n=n[int(k)] if isinstance(n,list) else n[k]
    return n
m=read('docs/project-memory/10-当前设计状态.json')
selection=m[m['current_candidate_submission_selection_key']]
chosen=read(selection['path']);model=read(m['working_model']['path'])
source=read('docs/产品视觉交互设计/领域/生产现场/SHOP01视觉实现/准确来源映射.json')
actions=[]
for a in source['actions']:
    selected=next((i,e) for i,e in enumerate(chosen['entries']) if e['unitKey']==a['unit'] and e['actionVariantKey']==a['av'])
    detail=read(a['detail']['path'],a['detail']['pointer'])
    read(selection['path'],'/entries/'+str(selected[0]))
    actions.append({'code':a['command'],'unit':a['unit'],'av':a['av'],'selectedEntry':selected[1],
        'business':{'source':a['business'],'node':read(a['business']['path'],a['business']['pointer'])},
        'primaryResult':{'source':a['result'],'node':read(a['result']['path'],a['result']['pointer']),'instancePath':a['resultInstance']},
        'employmentAndTemporalPurpose':detail['employmentAndTemporalPurpose'],
        'nativeInputSource':detail['nativeInput'],'nativeInputRootKeys':list(read(detail['nativeInput']['path'],detail['nativeInput']['pointer']).get('properties',{})),
        'effectTables':detail['conditionalEffectEntities'],'exactRootPaths':detail['exactCurrentRootPaths']})
names={'employee','production_resource','resource_team_member','operator_qualification','schedule_assignment','schedule_assignment_resource','schedule_assignment_material','resource_booking','resource_actual_state','resource_actual_observation','resource_execution','resource_execution_end','resource_live_hold','resource_live_hold_booking','resource_execution_phase','resource_execution_phase_end','resource_hold_phase_fact','resource_hold_phase_booking','resource_start_condition','resource_constraint_impact'}
tables=[]
for i,t in enumerate(model['tables']):
    if t['name'] in names:
        read(m['working_model']['path'],'/tables/'+str(i))
        tables.append({'index':i,'name':t['name'],'columns':t['columns'],'rules':t.get('rules'),'checks':t.get('check_constraints'),'unique':t.get('unique'),'indexes':t.get('indexes'),'foreignKeys':t.get('foreign_keys')})
for name in ['120-U21正式派工材料预约现场开工与实际占用闭环设计.md','121-U21实际执行阶段占用量历史与资源转换详细设计.md','442-U22生产排程资源工资二十二入口任职来源与时态守卫设计.md','444-U22二十二入口二十七精确契约与136当前来源承接设计.md']:
    p='docs/system/新MES系统设计/'+name
    pins.append({'path':p,'pointer':'','sha256':hashlib.sha256((ROOT/p).read_bytes()).hexdigest()})
for p in ['docs/产品视觉交互设计/交互原型/src/domains/execution/executionModel.js','docs/产品视觉交互设计/交互原型/src/shared/recoveryPlanningModel.js','docs/产品视觉交互设计/交互原型/src/shared/recoveryTaskRead.js']:
    pins.append({'path':p,'pointer':'','sha256':hashlib.sha256((ROOT/p).read_bytes()).hexdigest()})
result={'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'只读准确三B/R与161定位；未改业务源码/Schema/模型/记忆/Git，非浏览器或真实执行验收','baseline':m['working_model'],'actions':actions,'tables':tables,'pins':pins}
(OUT/'准确三动作与161定位.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'ok':True,'actions':len(actions),'tables':len(tables),'pins':len(pins)},ensure_ascii=False))
