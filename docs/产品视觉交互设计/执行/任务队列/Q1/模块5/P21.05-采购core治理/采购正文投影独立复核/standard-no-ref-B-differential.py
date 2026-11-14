import hashlib,json,subprocess,functools
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker,validators,ValidationError
P=Path(__file__).parent;R=next(p for p in P.parents if(p/'HANDOFF.md').exists());D=R/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
cat=json.loads((D/'corePurchaseBodyCatalog.json').read_bytes());cases=json.loads((P/'待标准B差分样例.json').read_bytes())
@functools.lru_cache(maxsize=None)
def ecma(pattern,value):
 result=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','-e','let s="";for await(const c of process.stdin)s+=c;const [p,x]=JSON.parse(s);process.stdout.write(String(new RegExp(p,"u").test(x)));','--input-type=module'],input=json.dumps([pattern,value]),text=True,capture_output=True,check=True)
 assert result.stdout in ['true','false'];return result.stdout=='true'
def pattern(validator,patt,instance,schema):
 if isinstance(instance,str)and not ecma(patt,instance):yield ValidationError('ECMA original pattern failed')
V=validators.extend(Draft202012Validator,{'pattern':pattern});outputs=[]
for name,entry in cat['entries'].items():
 assert '$ref'not in json.dumps(entry['B'])and'$schema'not in entry['B'];Draft202012Validator.check_schema(entry['B'])
for case in cases:
 s=cat['entries'][case['action']]['B'];errors=list(V(s,format_checker=FormatChecker()).iter_errors(case['input']));actual=not errors;outputs.append({'name':case['name'],'action':case['action'],'independentStandardResult':actual,'actualProduct':case['actual'],'matches':actual==case['actual'],'errors':[e.message for e in errors]})
(P/'标准无ref-B独立差分.json').write_text(json.dumps({'scope':'Only exact three no-ref B schemas, Draft202012 structural/type/format validation with original ECMA pattern via Node; not T adoption/source/producer','catalogSha256':hashlib.sha256((D/'corePurchaseBodyCatalog.json').read_bytes()).hexdigest(),'schemasMetaChecked':3,'cases':outputs,'reds':sum(not x['matches']for x in outputs)},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'cases':len(outputs),'reds':sum(not x['matches']for x in outputs)}))
