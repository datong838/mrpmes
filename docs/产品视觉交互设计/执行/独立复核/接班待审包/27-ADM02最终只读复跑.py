# Independent review runner: writes only a new explicitly supplied A27 evidence path.
from pathlib import Path
import subprocess,json,hashlib,sys,datetime
root=Path(__file__).resolve().parents[5]
app=root/'docs/产品视觉交互设计/交互原型'
audit=Path(__file__).resolve().parent
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
output=audit/sys.argv[1]
assert output.name.startswith('27-ADM02') and not output.exists()
source=app/'src/domains/configurationGovernance'
def pins():
 return {str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(source.iterdir()) if p.is_file()}
before=pins();runs=[]
for name in ['27-ADM02稳定首审独立反例.test.mjs','27-ADM02审批与同父源扩展反例.test.mjs','27-ADM02固定时窗映射与停止正控.test.mjs','27-ADM02阶段原包与源锚独立回归.test.mjs','27-ADM02实际Provider分支SSR.test.mjs']:
 cmd=[node,'--test','--test-reporter=spec',str(audit/name)];r=subprocess.run(cmd,cwd=root,capture_output=True,text=True);runs.append({'script':name,'command':cmd,'exit':r.returncode,'stdout':r.stdout,'stderr':r.stderr});print(name,r.returncode,flush=True)
for name in ['verify-lifecycle.mjs','verify-lifecycle-render.mjs','verify-current.mjs','verify-render.mjs','verify-binding-io.mjs','verify-source.mjs']:
 cmd=[node,str(source/name)];r=subprocess.run(cmd,cwd=app,capture_output=True,text=True);runs.append({'authorScript':name,'command':cmd,'exit':r.returncode,'stdout':r.stdout,'stderr':r.stderr});print(name,r.returncode,flush=True)
after=pins();report={'kind':'A27 bounded independent source/model/actual Provider SSR plus separately identified author checks; no browser/service/SQL acceptance','capturedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'before':before,'after':after,'sourceStable':before==after,'runs':runs}
output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(output);sys.exit(0 if before==after and all(r['exit']==0 for r in runs) else 1)
