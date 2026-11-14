from pathlib import Path
import json
p=Path(__file__).resolve().parent
out=[]
for f in sorted(p.glob('original-*-01.json')):
 x=json.loads(f.read_text());scenario=f.name[len('original-'):-len('-01.json')];r=x['R']['result']['nativeResult']['nativeResponse']['result'];rows=x['rows'];outcomes=rows['insert']['quality_measurement_attempt_piece_outcome'];events=rows['insert']['quality_sample_piece_event'];pc=rows['update']['quality_sample_piece_control'];ac=rows['update']['quality_measurement_attempt_control'][0];res=rows['insert']['quality_measurement_attempt_resolution'][0];main=x['B']['business']['business']['payload']['sourceInputRevisionId'];checks=[]
 def yes(name,v):checks.append({'name':name,'passed':bool(v)})
 yes('actual resolution/result/current control tuple',res['id']==r['resolutionId'] and ac['current_resolution_id']==res['id'] and ac['attempt_id']==r['attempt']['attemptId'] and ac['version']==r['attempt']['version'])
 yes('state resolution and events main source',res['source_input_revision_id']==main and all(e['source_input_revision_id']==main for e in events))
 for o in r['outcomes']:
  row=next(q for q in outcomes if q['id']==o['pieceOutcomeId']);evt=next(q for q in events if q['piece_outcome_id']==row['id']);ctl=next(q for q in pc if q['id']==evt['control_id']);e=next(q for q in x['B']['business']['business']['payload']['pieceEffects']if q['attemptPieceId']==o['attemptPieceId']);n=0 if o['physicalEffect']=='unknown' else 1
  yes('outcome member/piece/resolution/report tuple '+o['pieceId'],row['attempt_piece_id']==o['attemptPieceId'] and row['piece_id']==o['pieceId'] and row['attempt_id']==r['attempt']['attemptId'] and row['resolution_id']==res['id'] and row['source_input_revision_id']==e['originInputRevisionId'] and row['source_input_revision_id']!=main)
  yes('count and lock raw update '+o['pieceId'],ctl['completed_physical_attempts']==n and ctl['active_attempt_id']==(r['attempt']['attemptId']if n==0 else None))
  yes('event/current pointer/receipt tuple '+o['pieceId'],evt['attempt_piece_id']==row['attempt_piece_id'] and evt['attempt_id']==row['attempt_id'] and ctl['current_event_id']==evt['id'] and evt['before_version']=='3' and evt['after_version']==ctl['lifecycle_version']=='4' and row['receipt_id']==evt['receipt_id']==x['R']['receipt']['receiptId'])
 out.append({'scenario':scenario,'scope':'offline exact committed record row/R association audit; no fresh reader call or runtime replay','checks':checks,'passed':all(q['passed']for q in checks)})
(p/'committed-record-audit.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps([{'scenario':q['scenario'],'passed':q['passed'],'checks':len(q['checks'])}for q in out],ensure_ascii=False))
