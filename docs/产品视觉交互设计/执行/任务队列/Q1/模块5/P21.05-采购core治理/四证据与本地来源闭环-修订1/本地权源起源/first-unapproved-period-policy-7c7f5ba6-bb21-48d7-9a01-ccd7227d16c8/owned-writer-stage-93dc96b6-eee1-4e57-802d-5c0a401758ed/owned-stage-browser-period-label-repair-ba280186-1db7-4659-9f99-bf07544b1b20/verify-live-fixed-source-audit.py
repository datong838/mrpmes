from pathlib import Path
import json,hashlib,collections,urllib.request,uuid
B=Path(Path('/tmp/m5-owned-stage-browser-dir').read_text().strip());p=B/'fixed-runtime';bind=json.loads((p/'bindings-complete.json').read_text());loaded=[json.loads(x) for x in (p/'loaded-files.jsonl').read_text().splitlines()];meta=[json.loads(x) for x in (p/'bound-metadata-reads.jsonl').read_text().splitlines()];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();counts=collections.Counter(x['canonical'] for x in loaded);checks=[]
for x in bind:checks.append({'canonical':x['canonical'],'sha256':x['sha256'],'frozenSHA256':sha(Path(x['frozen'])),'currentSHA256':sha(Path(x['canonical'])),'same':sha(Path(x['frozen']))==sha(Path(x['canonical']))==x['sha256']})
assert all(x['same'] for x in checks);assert len(loaded)==75 and all(n==1 for n in counts.values());assert len(bind)==76
html=next(x for x in bind if x['canonical'].endswith('/purchaseValidationReports.html'))
with urllib.request.urlopen('http://127.0.0.1:8826/') as response:body=response.read();status=response.status
assert hashlib.sha256(body).hexdigest()==html['sha256'];(B/'actual-http-page.html').write_bytes(body)
assert json.loads((p/'before-load.json').read_text())['runtimeGraphBeforeImport'] is True
out=B/('live-fixed-source-audit-'+str(uuid.uuid4())+'.json');out.write_text(json.dumps({'pid':53540,'port':8826,'fixedBindings':len(bind),'actualModuleLoads':len(loaded),'uniqueActualModules':len(counts),'duplicateLoads':{k:n for k,n in counts.items() if n!=1},'metadataReadCount':len(meta),'HTTPhtmlSHA256':hashlib.sha256(body).hexdigest(),'HTTPstatus':status,'checks':checks,'scope':'live process current and frozen source fingerprints after actual initialization, not process exit after-load or Browser behavior'},ensure_ascii=False,indent=2)+'\n');print(out);print(json.dumps({'fixed':len(bind),'loaded':len(loaded),'metadataReads':len(meta),'allCurrentFrozenSame':all(x['same'] for x in checks)}))
