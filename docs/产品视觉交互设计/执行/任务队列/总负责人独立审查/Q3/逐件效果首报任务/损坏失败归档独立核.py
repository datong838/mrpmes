from pathlib import Path
import json,hashlib
R=Path.cwd();O=Path(__file__).resolve().parent;p=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选/独立测量原子复核/实际效果分支复核/original-failedDamaged-01.json';b=p.read_bytes();x=json.loads(b);checks=[]
def ck(name,c):
 assert c,name
 checks.append({'name':name,'ok':True})
s=x['sourceReport'];res=x['R']['result']['nativeResult']['nativeResponse']['result'];ck('损坏失败原件明确not_received空数组非0值',s['rawValueAvailability']=='not_received' and s['measurementInputRevisionIds']==[] and s['measurementFailed'] is True)
ck('无physicalUnknown但measurementFailed导致failed不冒completed',res['attempt']['status']=='failed' and res['attempt']['version']=='3' and len(res['outcomes'])==5 and all(o['physicalEffect']!='unknown' for o in res['outcomes']))
ck('损坏不可用及所有known完成次数1',any(r['physical_status']=='unusable' for r in x['currentRawControls']) and all(r['completed_physical_attempts']==1 and r['active_attempt_id'] is None and r['lifecycle_version']=='4' for r in x['currentRawControls']))
rr=x['rows']['insert']['quality_measurement_attempt_resolution'][0];ck('主report与5原逐件输入恰对应而不互换',rr['source_input_revision_id']==x['sourceInputTuple']['id'] and len(x['rows']['insert']['quality_measurement_attempt_piece_outcome'])==5 and all(o['source_input_revision_id']!=rr['source_input_revision_id'] for o in x['rows']['insert']['quality_measurement_attempt_piece_outcome']))
(O/'损坏失败归档独立首证.json').write_text(json.dumps({'archive':{'path':str(p.relative_to(R)),'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)},'checks':checks,'scope':'existing bounded failedDamaged actual archive only; no new runtime dispatch'},ensure_ascii=False,indent=2));print('checks',len(checks))
