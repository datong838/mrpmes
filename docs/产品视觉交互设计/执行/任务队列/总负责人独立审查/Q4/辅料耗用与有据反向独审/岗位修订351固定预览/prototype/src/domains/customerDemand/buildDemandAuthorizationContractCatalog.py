"""Exact two remaining demand business branches; no source/approval issuance."""
from pathlib import Path
import json,hashlib,sys
H=Path(__file__).resolve().parent;S=H.parents[3]/'执行/任务队列/Q2/P07.01/准确合同与原件接续/demandPartnerContractCatalog.json';x=json.loads(S.read_text());out={'revision':'Q2-P07.01-demand-authorize-convert-reading-1','readingCatalogSha256':hashlib.sha256(S.read_bytes()).hexdigest(),'identities':{}}
for name in ['authorize','convert']:
 cmd='demand.'+('authorizeDraft'if name=='authorize'else'convertToOrder');e=x['identities'][cmd];out['identities'][name]={'identity':e['identity'],'selectionChain':e['selectionChain'],'roles':{r:e['roles'][r]for r in ['pureBusiness','logicalRequest','nativeRequest','nativeResponse','nativeBusinessResult']}}
s=json.dumps(out,ensure_ascii=False,indent=2)+'\n';p=H/'demandAuthorizationContractCatalog.json'
if '--check'in sys.argv:assert p.read_text()==s;print('PASS exact authorize/convert inner projections')
else:p.write_text(s);print('Wrote',len(s.encode()))
