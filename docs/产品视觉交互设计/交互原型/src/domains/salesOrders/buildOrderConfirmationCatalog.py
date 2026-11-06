from pathlib import Path
import json,hashlib,sys
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());S=H/'orderMaterializationCatalog.json';x=json.loads(S.read_text());m=json.loads((R/x['model']['path']).read_text());d={'scope':'order.confirm exact selected native fields and physical references; local candidate planning only','sourceCatalog':{'path':str(S.relative_to(R)),'sha256':hashlib.sha256(S.read_bytes()).hexdigest()},'confirm':x['identities']['confirm'],'tables':{m['tables'][i]['name']:{'pointer':'/tables/'+str(i),'definition':m['tables'][i]}for i in [24,25,331,403,649]},'model':x['model']};text=json.dumps(d,ensure_ascii=False,indent=2)+'\n';p=H/'orderConfirmationCatalog.json'
if '--check'in sys.argv:assert p.read_text()==text;print('PASS selected confirmation contract and five exact161 tables')
else:p.write_text(text)
