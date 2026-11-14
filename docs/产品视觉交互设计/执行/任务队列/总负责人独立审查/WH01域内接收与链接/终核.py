from pathlib import Path
import json,hashlib,subprocess
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=r/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/WH01域内接收与链接';node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';results=[]
for name in ['原11仅定位复跑.mjs','原Provider断言仅输出隔离.mjs','独立反例.mjs']:
 p=subprocess.run([node,str(out/name)],cwd=r,text=True,capture_output=True);results.append({'script':name,'exitCode':p.returncode,'stdout':p.stdout,'stderr':p.stderr});assert p.returncode==0
(out/'最终命令结果.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
rows=json.loads((out/'起点指纹.json').read_text());final=[]
for x in rows:
 h=hashlib.sha256(Path(x['path']).read_bytes()).hexdigest();final.append({**x,'afterSha256':h,'stable':h==x['sha256']})
(out/'终点指纹.json').write_text(json.dumps({'total':len(final),'stable':all(x['stable'] for x in final),'files':final},ensure_ascii=False,indent=2)+'\n');assert all(x['stable'] for x in final)
print({'sourcesStable':len(final),'commandsPassed':len(results)})
