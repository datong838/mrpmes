"""Selected161 four-table raw shapes for local read-only quantity examples."""
from pathlib import Path
import json,hashlib,sys
H=Path(__file__).resolve().parent;R=H.parents[5];M=R/'docs/project-memory/10-当前设计状态.json';m=json.loads(M.read_text());P=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';sha=hashlib.sha256(P.read_bytes()).hexdigest();assert sha=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';x=json.loads(P.read_text());names=['demand_request','demand_request_revision','demand_conversion','demand_closure_movement'];out={'revision':'Q2-P07.01-demand-net-local-1','scope':'four-table exact row shape and bounded local arithmetic, no authorized/posted source issuance','source':str(P.relative_to(R)),'sha256':sha,'tables':{}}
for i,t in enumerate(x['tables']):
 if t['name']in names:out['tables'][t['name']]={'pointer':'/tables/'+str(i),'definition':t}
assert len(out['tables'])==4;s=json.dumps(out,ensure_ascii=False,indent=2)+'\n';p=H/'demandNetLedgerCatalog.json'
if '--check'in sys.argv:assert p.read_text()==s;print('PASS selected161 exact four net-ledger tables')
else:p.write_text(s);print('Wrote',len(s.encode()))
