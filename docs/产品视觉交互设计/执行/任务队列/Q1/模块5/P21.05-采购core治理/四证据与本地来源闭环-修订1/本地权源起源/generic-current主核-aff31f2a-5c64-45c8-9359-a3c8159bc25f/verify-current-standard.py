from pathlib import Path
import json,hashlib,sys
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
p=Path(__file__).resolve().parent;e=json.loads((p/sys.argv[1]).read_text());defs=json.loads((p/'current-schema-definitions.json').read_text());resources={sc['$id']:sc for sc in [*defs['schemas'].values(),*defs['providers'].values(),defs['employment']]}
for sc in resources.values():Draft202012Validator.check_schema(sc)
reg=Registry().with_resources((u,Resource.from_contents(sc,default_specification=DRAFT202012)) for u,sc in resources.items());checker=FormatChecker();results=[]
def check(name,sc,value):
 issues=list(Draft202012Validator(sc,registry=reg,format_checker=checker).iter_errors(value));results.append({'name':name,'valid':not issues,'errors':[x.message[:200] for x in issues]})
for k,rows in e['observation']['sets'].items():check('actual current '+k,defs['schemas'][k],{'namespace':'LOCAL-GENERIC-DRAFT-CURRENT-AUTHORITY-SOURCE.1','setCode':k,'rows':rows})
for a in e['setup']['employmentConfiguration']['assignments']:check('actual explicit employment '+a['id'],defs['employment'],a)
for a in e['shortLeaseSetup']['employmentConfiguration']['assignments']:check('actual short lease employment '+a['id'],defs['employment'],a)
# Each captured row uses the same canonical object keys as its fixed typed source.
# For byte integrity compare original rowBytes directly to SHA256, never reserialize it.
byte_rows=[]
for name,rows in e['observation']['sets'].items():
 for row in rows:byte_rows.append({'setCode':name,'sourceName':row['sourceName'],'sourceKey':row['sourceKey'],'bytesHashMatches':hashlib.sha256(row['rowBytes'].encode()).hexdigest()==row['rowDigest']})
assert all(x['bytesHashMatches'] for x in byte_rows)
out={'scope':'14 definitions including6original providers; actual seven current set carriers and explicit jobs; finite data checks,not full validator/current IAM equivalence','proof':sys.argv[1],'sourceSHA256':e['sourceSHA256'],'commonSHA256':e['commonSHA256'],'fixtureSHA256':e['fixtureSHA256'],'definitionsChecked':len(resources),'actualPayloadsChecked':len(results),'sourceRowBytesSHA256Checked':len(byte_rows),'rows':results,'byteRows':byte_rows,'failed':[x for x in results if not x['valid']]};f=p/('standard-'+Path(sys.argv[1]).stem+'.json');f.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in out.items() if k not in ['rows','byteRows']}));assert not out['failed']
