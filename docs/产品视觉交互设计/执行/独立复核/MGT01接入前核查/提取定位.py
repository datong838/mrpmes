# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,datetime,subprocess
ROOT=Path(__file__).resolve().parents[5];OUT=Path(__file__).resolve().parent
pins=[]
def read(p,pointer=''):
    f=ROOT/p;pins.append({'path':p,'pointer':pointer,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()});n=json.loads(f.read_text())
    for k in pointer.split('/')[1:]:n=n[int(k)] if isinstance(n,list) else n[k.replace('~1','/').replace('~0','~')]
    return n
m=read('docs/project-memory/10-当前设计状态.json');product=m[m['current_candidate_product_read_unification_key']];page=read(product['path'],'/pages/52');fields=[read(product['readBinding']['path'],'/fields/'+str(i))for i in [541,542]]
common={k:read(product['path'],'/'+k)for k in ['commonPermission517','commonOutput517','commonRecovery517']};model=[read(m['working_model']['path'],'/tables/'+str(i))for i in [190,686]]
domain=read('docs/产品视觉交互设计/领域/经营管理/MGT01视觉实现/准确范围字段与读源.json');rr=domain['readRoles'];reader={k:read(rr['path'],rr[k+'Pointer'])for k in ['request','response']}
sources=['docs/产品视觉交互设计/交互原型/src/domains/managementOverview/'+n for n in ['overviewModel.js','ManagementOverviewWorkspace.jsx','OverviewUI.jsx','reportCatalog.js']]+['docs/system/新MES系统设计/'+n for n in ['405-U22经营平台二十三页当前效力权限与读源详细复核.md','462-U24二十二输出154列现代粒度公式与来源统一设计.md','511-岗位报表知识与139读取统一候选设计.md']]
locations=[]
for p in sources:
    f=ROOT/p;pins.append({'path':p,'pointer':'','sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
    for i,line in enumerate(f.read_text().splitlines(),1):
        if any(t in line for t in ['另有30吨代管','export function comparison','metric.comparison.context','selected.parts.map','m.explanation','sourceSnapshot','前期','固定asOf和knowledge cut','辅助子集独立核权']):locations.append({'path':p,'line':i,'excerpt':line[:1200]})
(OUT/'准确517与161及源码定位.json').write_text(json.dumps({'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'只读源定位，非完整私有源/浏览器验收','page':page,'fields':fields,'common':common,'modelTables':model,'reader':reader,'pins':pins,'locations':locations},ensure_ascii=False,indent=2)+'\n')
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
commands=[[node,str(OUT/'独立语义反例.test.mjs')],[node,str(OUT/'子范围解释SSR复现.mjs')]]
for n in ['有限模型核查.mjs','有限SSR与隐私核查.mjs']:commands.append([node,str(ROOT/'docs/产品视觉交互设计/领域/经营管理/MGT01视觉实现'/n)])
results=[]
for cmd in commands:
    r=subprocess.run(cmd,cwd=ROOT,text=True,capture_output=True);results.append({'command':cmd,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr})
(OUT/'独立复现证据.json').write_text(json.dumps({'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':results,'businessFilesModified':False,'browserExecuted':False,'servicesStarted':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'pins':len(pins),'exitCodes':[x['exitCode']for x in results]},ensure_ascii=False))
