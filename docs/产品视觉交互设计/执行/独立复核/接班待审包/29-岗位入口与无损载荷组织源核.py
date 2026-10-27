from pathlib import Path
import json,csv,re,hashlib,sys
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent;APP=ROOT/'docs/产品视觉交互设计/交互原型';hashes={}
def read(rel):
 p=ROOT/rel;b=p.read_bytes();hashes[rel]=hashlib.sha256(b).hexdigest();return json.loads(b)
m=read('docs/project-memory/10-当前设计状态.json');selected=m[m['current_candidate_product_read_unification_key']]['path'];product=read(selected)
d=read('docs/产品视觉交互设计/交互原型/src/domains/roleTaskHome/roleViews.json');assert d['source']['currentProduct']['path']==selected;assert d['source']['currentProduct']['sha256']==hashes[selected]
cp=d['source']['candidate']['path'];b=(ROOT/cp).read_bytes();hashes[cp]=hashlib.sha256(b).hexdigest();assert d['source']['candidate']['sha256']==hashes[cp];candidates=list(csv.DictReader(b.decode('utf-8-sig').splitlines()));assert len(candidates)==len(d['roles'])==25
sourcepages={p['pageId']:(i,p) for i,p in enumerate(product['pages'])};links={};roles=[]
for c,r in zip(candidates,d['roles']):
 assert (r['id'],r['name'],r['viewId'],r['goal'],r['preparation'],r['boundary'])==tuple(c[k]for k in ['roleId','岗位','现行组织视图','首个办事目标候选','开始前重点','必须保持的效力边界'])
 expected=[p['pageId']for p in product['pages']if r['viewId']in p['roleViews']];assert [p['id']for p in r['pages']]==expected==c['现行关联工作区'].split(';')
 for p in r['pages']:
  i,original=sourcepages[p['id']];assert p['name']==original['name'];assert p['href'].startswith('#');links[p['id']]=p
 roles.append(dict(role=r['id'],view=r['viewId'],name=r['name'],pages=expected,organizationOnly=True,candidateTaskNotAssigned=True))
expected=[p['pageId']for p in product['pages']if not p['roleViews']];assert [p['id']for p in d['unassignedPages']]==expected==['FIN-07']
for p in d['unassignedPages']:links[p['id']]=p
assert len(links)==56;assert sum(len(r['pages'])for r in roles)==80
apprel='docs/产品视觉交互设计/交互原型/src/App.jsx';s=(ROOT/apprel).read_text();hashes[apprel]=hashlib.sha256(s.encode()).hexdigest();imports=dict(re.findall(r"const (\w+) = lazy\(\(\) => import\('([^']+)'\)\)",s));expr=s[s.index('const DomainView='):s.index('[route];')];routes={a or b:c for a,b,c in re.findall(r"(?:'([^']+)'|([\w-]+)):(\w+)",expr)}
routeRows=[]
for pageId,p in links.items():
 route=p['href'][1:];component=routes.get(route);i,orig=sourcepages[pageId]
 if pageId=='PLN-02':
  assert route=='planning' and "const isPlanning=route==='planning'"in s;module=apprel;component='App规划内置分支'
 else:
  assert component in imports;module=str((APP/'src'/imports[component]).relative_to(ROOT))+'.jsx';assert (ROOT/module).is_file()
 b=(ROOT/module).read_bytes();hashes[module]=hashlib.sha256(b).hexdigest()
 routeRows.append(dict(pageId=pageId,pageName=p['name'],href=p['href'],component=component,module=module,source=dict(path=selected,pointer=f'/pages/{i}'),note='ADM02主入口承主资料；原115身份另含现有子路由'if pageId=='ADM-02'else'真实组件路由，不由菜单文案推定动作覆盖'))
assert len({p['href']for p in routeRows})==56
assert routes['workbench']=='RoleTaskHome';assert 'TaskEntryCard'not in s
journeyrel='docs/产品视觉交互设计/交互原型/src/shared/TaskJourney.jsx';journey=(ROOT/journeyrel).read_bytes();hashes[journeyrel]=hashlib.sha256(journey).hexdigest()
result=dict(status='FINITE_SOURCE_ROUTE_REVIEW',roles=roles,organizationLinks=80,workspaceRoutes=routeRows,unassignedPersonalPages=d['unassignedPages'],sourceHashes=hashes,authority='现行517组织与P02候选只整理导航，不构成IAM/端许可/本人待办；真实组件路径和页面ID映射在此明示，组件业务完整性另验')
p=OUT/'29-岗位入口与无损载荷准确组织与路由.json'
if '--check'in sys.argv:
 old=json.loads(p.read_text())
 for x in [old,result]:x['sourceHashes'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result
else:p.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,roles=25,links=80,uniqueWorkspaceRoutes=56,unassigned=['FIN-07']),ensure_ascii=False))
