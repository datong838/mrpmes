from pathlib import Path
import hashlib,json,re
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');base=r/'docs/产品视觉交互设计/执行/任务队列';src=base/'Q4/P12.05/WH01导航接收候选';out=base/'总负责人独立审查/WH01域内接收与链接'
manifest=json.loads((src/'域内替换前置与结果.json').read_text());files=[]
for f in manifest['files']:
 for k,pin in [('target','beforeSha256'),('candidate','afterSha256')]:
  p=r/f[k];assert hashlib.sha256(p.read_bytes()).hexdigest()==f[pin];files.append(p)
files += list(src.glob('*'))
files += [base/'WH01价格导航接口与集成窗口合同.md',base/'Q1/模块5/公共受理/WH01价格导航补丁候选/修订2/taskRoute.candidate.mjs',base/'Q1/模块5/公共受理/WH01价格导航补丁候选/修订2/App.candidate.jsx',r/'docs/产品视觉交互设计/交互原型/src/shared/WorkspaceSession.jsx',r/'docs/产品视觉交互设计/交互原型/src/domains/procurement/purchaseTaskGuideModel.js',r/'docs/产品视觉交互设计/交互原型/src/shared/taskRoute.js',r/'docs/产品视觉交互设计/交互原型/src/App.jsx']
files=sorted(set(p for p in files if p.is_file()));snap=out/'起点源字节';snap.mkdir(exist_ok=True)
rows=[]
for i,p in enumerate(files):
 b=p.read_bytes();(snap/f'{i:03}-{p.name}').write_bytes(b);rows.append({'path':str(p),'sha256':hashlib.sha256(b).hexdigest()})
(out/'起点指纹.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
# Pure read-only original assertions: import path only; no original writes.
s=(src/'原11断言仅换候选import.mjs').read_text().replace("'./receivingModel.navigation-candidate.mjs'",repr(str(src/'receivingModel.navigation-candidate.mjs')))
(out/'原11仅定位复跑.mjs').write_text(s)
# Existing real Provider checks: source read directory fixed, evidence destinations only redirected.
s=(src/'verify-navigation-provider.mjs').read_text().replace("path.join(out,'receivingModel.navigation-candidate.mjs')",repr(str(src/'receivingModel.navigation-candidate.mjs'))).replace("path.join(out,'ReceivingWorkspace.navigation-candidate.jsx')",repr(str(src/'ReceivingWorkspace.navigation-candidate.jsx')))
(out/'原Provider断言仅输出隔离.mjs').write_text(s)
# Prove patch produces exactly candidate bytes without applying to any file.
patch=(src/'域内接收与链接候选.patch').read_text().splitlines(keepends=True);i=0;results=[]
while i<len(patch):
 if not patch[i].startswith('--- a/'): i+=1;continue
 target=patch[i][6:].strip();i+=2;old=(r/target).read_text().splitlines(keepends=True);pos=0;new=[]
 while i<len(patch) and not patch[i].startswith('--- a/'):
  h=re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',patch[i]);assert h;start=int(h[1])-1;new+=old[pos:start];pos=start;i+=1
  while i<len(patch) and not patch[i].startswith(('@@','--- a/')):
   line=patch[i];i+=1
   if line.startswith('\\'):continue
   if line[0] in ' -':assert old[pos]==line[1:],(target,pos);pos+=1
   if line[0] in ' +':new.append(line[1:])
 new+=old[pos:];data=''.join(new).encode();f=next(x for x in manifest['files'] if x['target']==target);assert data==(r/f['candidate']).read_bytes();results.append({'target':target,'exactCandidate':True})
(out/'补丁内存重建核查.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print({'pinned':len(rows),'patchExact':len(results)})
