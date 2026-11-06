"""One exact native demand.importPreview projection; preserves source role pins."""
from pathlib import Path
import hashlib,json,sys
HERE=Path(__file__).resolve().parent
SOURCE=HERE.parents[3]/'执行/任务队列/Q2/P07.01/准确合同与原件接续/demandPartnerContractCatalog.json'
x=json.loads(SOURCE.read_text());e=x['identities']['demand.importPreview']
out={'revision':'Q2-P07.01-demand-import-local-1','scope':'One exact inner identity, not public importBatch read.2 or a trusted writer','readingCatalog':{'sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest()},'identity':e['identity'],'selectionChain':e['selectionChain'],'roles':{r:e['roles'][r]for r in ['pureBusiness','logicalRequest','nativeRequest','nativeResponse','nativeBusinessResult']}}
s=json.dumps(out,ensure_ascii=False,indent=2)+'\n';p=HERE/'demandImportContractCatalog.json'
if '--check' in sys.argv:assert p.read_text()==s;print('PASS import preview exact five inner projections')
else:p.write_text(s);print('Wrote',p,len(s.encode()))
