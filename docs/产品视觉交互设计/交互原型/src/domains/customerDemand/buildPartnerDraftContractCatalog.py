"""Partner two identities, native B and selected detailed domain R retained.
The full428 request/response metadata is not removed in favour of bind464
ancestor response.sourceRole. Current509 and428 replay roles remain separate.
"""
from pathlib import Path
import json,hashlib,sys
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[5]
SOURCE=HERE.parents[3]/'执行/任务队列/Q2/P07.01/准确合同与原件接续/demandPartnerContractCatalog.json';x=json.loads(SOURCE.read_text())
out={'revision':'Q2-P07.01-partner-draft-local-1','scope':'Two inner business identities; 509 projection, 428 receipt metadata and local source artifacts are distinct; not formal schema registration or writer','readingCatalog':{'path':str(SOURCE.relative_to(ROOT)),'sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest()},'identities':{}}
roles=['pureBusiness','logicalRequest','historicalLogical428','nativeRequest','nativeResponse','nativeBusinessResult','response']
for mode in ['create','revise']:
 e=x['identities']['master.partner.'+mode+'Draft'];out['identities'][mode]={'identity':e['identity'],'selectionChain':e['selectionChain'],'currentFiveRoleSelections':e['currentFiveRoleSelections'],'roles':{r:e['roles'][r]for r in roles}}
shared=x['sharedReferenceSchemas'][0];out['draftCommittedObject']={k:v for k,v in shared.items()if k!='schema'};out['draftCommittedObject']['pointer']='/$defs/domain_draft';out['draftCommittedObject']['schema']=shared['schema']['$defs']['domain_draft']
s=json.dumps(out,ensure_ascii=False,indent=2)+'\n';p=HERE/'partnerDraftContractCatalog.json'
if '--check' in sys.argv:assert p.read_text()==s;print('PASS two partner exact native and separate509/428 projections')
else:p.write_text(s);print('Wrote',len(s.encode()))
