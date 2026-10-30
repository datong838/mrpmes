# coding:utf-8
from pathlib import Path
import subprocess,json
r=Path('/Users/ddt/work/projects/aiagent/mrpmes'); p=r/'docs/产品视觉交互设计/交互原型/src/domains/execution'
changes={'ReworkMaterialIssue.jsx':[(' · 后续耗用未接',' · 累计出库历史；当前耗用见本批报工')],'ReworkLifecycle.jsx':[('这不代表本批返工已报工或质量已通过。','本段仅记录现场执行与占用；实际耗用、返工产出和新复检分别见后续。'),('下一责任：生产岗登记实际耗用与返工产出，再交质量岗办理新的复检。','后续办理：本批生产报工与质量新复检，当前进度见下方。')]}
parser=r/'docs/产品视觉交互设计/交互原型/node_modules/.pnpm/@babel+parser@7.29.9/node_modules/@babel/parser/lib/index.js'
for name,pairs in changes.items():
 s=(p/name).read_text()
 for old,new in pairs:
  assert old in s;s=s.replace(old,new)
 tmp=Path('/tmp')/('report-fixed-'+name);tmp.write_text(s)
 subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','-e','const fs=require("fs");require(process.argv[1]).parse(fs.readFileSync(process.argv[2],"utf8"),{sourceType:"module",plugins:["jsx"]});',str(parser),str(tmp)],check=True)
 (p/name).write_text(s)
print('2 JSX parsed before live write')
