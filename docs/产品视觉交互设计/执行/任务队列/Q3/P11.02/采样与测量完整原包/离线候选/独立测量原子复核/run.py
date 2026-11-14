from pathlib import Path
import subprocess,json,concurrent.futures
out=Path(__file__).resolve().parent
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
tests=['fault:'+x for x in ['business_subject','quality_measurement_attempt','quality_measurement_attempt_control','quality_measurement_attempt_coverage','quality_measurement_attempt_piece','quality_measurement_attempt_resolution','quality_sample_piece_event','quality_sample_piece_control','command_receipt','command_receipt_fact','outbox_event','after_schemas','after_documents','local_snapshot','before_world_replace']]+['await:'+x for x in ['sourceRevokeRestore','rootRevokeRestore','inspection','issue','reason','end','throwNull','throwSymbol']]+['opaque','accessor','doubleEvent','lost']
def run(n):
 p=subprocess.run([node,'--max-old-space-size=3072',str(out/'review.mjs'),n],capture_output=True,text=True)
 (out/('stdout-'+n.replace(':','-')+'.txt')).write_text(p.stdout+p.stderr)
 print(json.dumps({'test':n,'exit':p.returncode}),flush=True)
 return {'name':n,'exit':p.returncode}
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as e:r=list(e.map(run,tests))
(out/'batch-results.json').write_text(json.dumps(r,indent=2))
