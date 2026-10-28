from pathlib import Path
import json,hashlib,difflib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).resolve().parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/materialization-source-87ccb3aa-60b5-4e41-8f7b-56b010c60fd5';E=P/'来源接入报告作者有界候选-330a72f7-447c-4058-97af-b422d8f3cac9.json';H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();assert H(E)=='3855b269aa216226021f4889a9b5507b5661635201cacdcee2cf0a65597d891b';entry=json.loads(E.read_text());pins={str(E.relative_to(R)):H(E)};checks=[]
for x in entry['evidence']:
 p=Path(x['path']);checks.append({'path':str(p.relative_to(R)),'expectedSHA':x['sha256'],'actualSHA':H(p),'same':H(p)==x['sha256']});pins[str(p.relative_to(R))]=H(p)
for n in ['fixed-coreLocalPurchaseMaterializationSource.js','fixed-corePurchaseMaterializationSourceCatalog.json','fixed-coreLocalPurchaseNamedChecker.js','NamedChecker-before-materialization-integration.js']:
 (O/n).write_bytes((P/n).read_bytes())
(O/'交审入口固定.json').write_bytes(E.read_bytes());before=(P/'NamedChecker-before-materialization-integration.js').read_text();after=(P/'fixed-coreLocalPurchaseNamedChecker.js').read_text();(O/'checker准确增量.diff').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='old-cb6c14ec',tofile='fixed-b763101c')))
# Read Q1-owned actual creator only; not executing or granting anything.
creator=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalPurchaseWritePlan.js';pins[str(creator.relative_to(R))]=H(creator);text=creator.read_text();(O/'Q1当前creator只读截点.js').write_text(text)
source=(P/'fixed-coreLocalPurchaseMaterializationSource.js').read_text();catalog=json.loads((P/'fixed-corePurchaseMaterializationSourceCatalog.json').read_text());print('catalog keys',list(catalog));
sourceAnchors=[]
for p,s in [(P/'fixed-coreLocalPurchaseMaterializationSource.js',source),(P/'fixed-coreLocalPurchaseNamedChecker.js',after),(creator,text)]:
 terms=['permanentDraftBindings','function snapshot','function pure','ownedLedgerQueryComplete','sourceUniverse','function commit','state = immutableNext','openOwner(','let state =','materializationSource:live','prior_materialization_claim:','materializationSource=null','function current(','function capture','enrollDraft','nonemptyRowsSupported','function observe','reader:{capture']
 sourceAnchors.append({'path':str(p.relative_to(R)),'SHA':H(p),'lines':[{'line':i+1,'text':s}for i,s in enumerate(s.splitlines())if any(t in s for t in terms)]})
(O/'准确源码职责定位.json').write_text(json.dumps(sourceAnchors,ensure_ascii=False,indent=2));(O/'源入口与原证SHA独立核.json').write_text(json.dumps({'entrySHA':H(E),'artifacts':checks,'allMatch':all(x['same']for x in checks),'noAuthorSuiteRerun':True,'noOwnerOrServiceCreated':True},ensure_ascii=False,indent=2));(O/'起pin.json').write_text(json.dumps(pins,ensure_ascii=False,indent=2));print('pins',len(pins),'artifactsSame',all(x['same']for x in checks))
