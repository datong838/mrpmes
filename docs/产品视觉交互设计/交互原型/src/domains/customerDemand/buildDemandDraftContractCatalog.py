"""Project two exact draft identities from the separately preserved eight-role reading.
No schema repairs or public contract registration. Does not edit the old workspace.
"""
from pathlib import Path
import hashlib,json,sys
HERE=Path(__file__).resolve().parent
DESIGN=HERE.parents[3]
SOURCE=DESIGN/'执行/任务队列/Q2/P07.01/准确合同与原件接续/demandPartnerContractCatalog.json'
x=json.loads(SOURCE.read_text())
roles=['pureBusiness','logicalRequest','nativeRequest','nativeResponse','nativeBusinessResult']
out={'revision':'Q2-P07.01-demand-draft-runtime-1','scope':'exact two inner draft identities; not a trusted five-role writer','readingCatalog':{'path':str(SOURCE.relative_to(HERE.parents[5])),'sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest()},'identities':{}}
for mode in ['create','revise']:
 cmd='demand.'+mode+'Draft';entry=x['identities'][cmd]
 out['identities'][mode]={'command':cmd,'unit':entry['identity']['unitKey'],'av':entry['identity']['actionVariantKey'],'selectionChain':entry['selectionChain'],'roles':{r:entry['roles'][r] for r in roles}}
text=json.dumps(out,ensure_ascii=False,indent=2)+'\n';dest=HERE/'demandDraftContractCatalog.json'
if '--check' in sys.argv:
 assert dest.read_text()==text;print('PASS exact two demand draft inner projections')
else:dest.write_text(text);print('Wrote',dest,len(text.encode()))
