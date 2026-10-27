from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.04/独立转换完整编制';O=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();manifest=json.loads((P/'本段交付指纹与读源.json').read_bytes());paths=[p for p in P.iterdir()if p.is_file()and p.suffix!='.png']
for x in manifest['changed']+manifest['sources']:
 p=R/x['path'];assert sha(p)==x['sha256'],('source mismatch',str(p));paths.append(p)
paths += [D/'shared/WorkspaceSession.jsx',D/'shared/localDigest.js',D/'shared/calendarTime.js',D/'domains/materialConversion/conversionLedgerModel.js',R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/protocol477/contracts/twenty-one-five-roles-source-admission.bundle.schema.json']
paths=sorted(set(paths));rows=[{'path':str(p),'sha256':sha(p)}for p in paths];(O/'起点指纹.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');snap=O/'原字节';snap.mkdir(exist_ok=True)
for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
print({'inputs':len(rows),'handoffPinsMatch':True})
