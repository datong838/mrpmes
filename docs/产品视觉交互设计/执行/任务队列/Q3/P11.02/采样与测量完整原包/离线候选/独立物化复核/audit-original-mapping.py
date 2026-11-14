import json,pathlib,hashlib
here=pathlib.Path(__file__).resolve().parent
root=here.parent/'物化'
c=json.loads((root/'physicalRawContracts.json').read_text());model_path=pathlib.Path(c['model']['path']);m=json.loads(model_path.read_text());h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
rows=[]
for name,t in c['tables'].items():
 matches=[(i,x)for i,x in enumerate(m['tables'])if x['name']==name]
 assert len(matches)==1,name
 i,v=matches[0];assert t==v,'table differs '+name
 rows.append({'table':name,'modelPath':str(model_path),'modelSHA':h(model_path),'pointer':'/tables/'+str(i),'originalNodeEqual':True,'columns':len(t['columns']),'allColumnNames':[q['name']for q in t['columns']],'nullable':[q['name']for q in t['columns']if q['nullable']],'generated':[q for q in t['columns']if q.get('generated')],'checks':t['check_constraints'],'foreignKeys':t['foreign_keys']})
roles=[]
for n,v in c['roles'].items():
 p=pathlib.Path(v['path']);text=p.read_text();assert h(p)==v['sha256'];assert json.loads(text)==v['schema'];assert text==v['bytes'];roles.append({'role':n,'path':str(p),'sha256':h(p),'schemaNodeEqual':True,'bytesEqual':True})
report={'scope':'independent original model/role node and byte equality; not SQL or business admission','contractSHA':h(root/'physicalRawContracts.json'),'modelSHA':h(model_path),'modelSHAEqualsDeclared':h(model_path)==c['model']['sha256'],'tables':rows,'roles':roles}
(here/'原列角色独立映射核查.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'tablesEqual':len(rows),'rolesEqual':len(roles),'modelSHAEqualsDeclared':report['modelSHAEqualsDeclared']}))
