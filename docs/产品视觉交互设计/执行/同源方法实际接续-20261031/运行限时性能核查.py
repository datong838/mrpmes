from pathlib import Path
import subprocess,json,time
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');d=root/'docs/产品视觉交互设计/执行/同源方法实际接续-20261031';base=['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--experimental-loader','/tmp/mes_json_import_loader.mjs','/tmp/mes_method_source_perf.mjs'];results=[]
for mode in ['baseline','with_native25']:
 at=time.monotonic()
 with (d/('来源性能-'+mode+'.log')).open('w') as f:
  try:p=subprocess.run(base+[mode],cwd=root,stdout=f,stderr=subprocess.STDOUT,timeout=55);result={'mode':mode,'exitCode':p.returncode,'elapsed':time.monotonic()-at,'timeout':False}
  except subprocess.TimeoutExpired:result={'mode':mode,'exitCode':None,'elapsed':time.monotonic()-at,'timeout':True}
 results.append(result);print(json.dumps(result),flush=True)
(d/'独立来源性能结果.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
