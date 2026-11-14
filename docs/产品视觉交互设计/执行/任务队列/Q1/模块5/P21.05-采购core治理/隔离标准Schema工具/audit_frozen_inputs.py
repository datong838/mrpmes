"""Rehash all frozen sources, including provenance files not themselves resources."""
from pathlib import Path
import hashlib,json
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
DOMAIN=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
Q2=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001/完整候选'
sha=lambda b:hashlib.sha256(b).hexdigest();checks=[]
pins={}
for name in ['coreDraftCatalog.json','corePurchaseContractCatalog.json']:
 data=json.loads((DOMAIN/name).read_text())
 for pin in data['sourcePins']:pins[pin['path']]=pin['sha256']
for role,obj in json.loads((DOMAIN/'corePurchaseCheckerCatalog.json').read_text())['inputs'].items():pins[obj['pin']['path']]=obj['pin']['sha256']
for group,entries in [('main-originals',pins),('Q2-all-frozen-source-files',json.loads((Q2/'冻结原源.json').read_text())['pins'])]:
 for path,expected in entries.items():
  actual=sha((ROOT/path).read_bytes());checks.append({'group':group,'path':path,'expectedSha256':expected,'actualSha256':actual,'matched':actual==expected})
report={'scope':'read-only exact whole-file hashes, not content semantics','checks':checks,'summary':{'mainSourceFiles':sum(x['group']=='main-originals'for x in checks),'Q2SourceFiles':sum(x['group']=='Q2-all-frozen-source-files'for x in checks),'mismatches':sum(not x['matched']for x in checks)}}
(HERE/'冻结输入全源复核.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report['summary']));assert report['summary']['mismatches']==0
