from pathlib import Path
import json,hashlib,re
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
S=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');I=Path(Path('/tmp/m5-submit-intent-dir').read_text().strip());p=I/'bounded-repaired-originals.json';p=p if p.exists() else I/'bounded-actual-originals.json';d=json.loads(p.read_text());c=json.loads((S/'corePurchaseSubmit161ContractCatalog.json').read_text());registry=Registry().with_resources((x['uri'],Resource.from_contents(x['schema'],default_specification=DRAFT202012)) for x in c['resources']);checks=[]
for name,value in [('intent',d['intent']['body']),('authorization',d['permission']['body'])]:
 schema=d['schemas'][name];Draft202012Validator.check_schema(schema);errors=list(Draft202012Validator(schema,registry=registry,format_checker=FormatChecker()).iter_errors(value));assert not errors,[e.message for e in errors];checks.append(name+' actual schema and meta valid')
cat=json.loads((S/'corePurchaseSourceRowCatalog.json').read_text());rows=d['reportRows'];count=0;fk=0
for table,values in rows.items():
 definition=cat['tables'][table]['definition'];props={}
 for col in definition['columns']:
  t=col['type'];shape={}
  if t=='uuid':shape={'type':'string','format':'uuid'}
  elif t=='timestamptz':shape={'type':'string','format':'date-time','pattern':r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$'}
  elif t=='bigint':shape={'type':'string','pattern':r'^-?(0|[1-9][0-9]*)$'}
  elif t in ['integer','smallint']:shape={'type':'integer'}
  elif t=='boolean':shape={'type':'boolean'}
  elif t=='date':shape={'type':'string','format':'date'}
  elif t.startswith('numeric'):shape={'type':'string','pattern':r'^-?[0-9]+(?:\.[0-9]+)?$'}
  elif t.startswith('varchar'):shape={'type':'string','maxLength':int(re.search(r'\((\d+)\)',t)[1])}
  elif t=='text':shape={'type':'string'}
  elif t!='jsonb':raise AssertionError(t)
  props[col['name']]={'anyOf':[shape,{'type':'null'}]} if col['nullable'] else shape
 schema={'type':'object','additionalProperties':False,'properties':props,'required':list(props)};validator=Draft202012Validator(schema,format_checker=FormatChecker())
 for row in values:
  errors=list(validator.iter_errors(row));assert not errors,(table,[e.message for e in errors]);count+=1
  for key in definition.get('foreign_keys',[]):
   if key['target'] not in rows:continue
   v=[row[x] for x in key['columns']]
   if any(x is None for x in v):continue
   parents=[r for r in rows[key['target']] if [r[k] for k in key['target_columns']]==v];assert len(parents)==1,(table,key['target'],v);fk+=1
b=d['intent']['body'];canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'));sha=lambda x:hashlib.sha256(x.encode()).hexdigest();assert b['businessRequest']==b['logicalRequest']['business'];assert b['logicalRequestDigest']==sha(canon(b['logicalRequest']));assert b['businessRequestDigest']==sha(canon(b['businessRequest']));assert d['intent']['bodyBytes']==canon(b);assert d['intent']['reference']['contentDigest']==sha(canon(b));assert b['authorizationOriginal']==d['permission']['original'];assert b['authorizationBodyDigest']==sha(canon(d['permission']['body']));assert b['reportFactDigest']==sha(canon(d['fact']['observation']));assert b['selectedCommandRevisionId']==d['fact']['observation']['report']['command_revision_id'];assert b['logicalSchemaRevisionId']==d['fact']['observation']['report']['target_schema_revision_id'];q=I/'bounded-actual-standard-relations.json';q.write_text(json.dumps({'actualInput':str(p),'checks':checks,'actualRowsStandardShape':count,'actualInternalNonNullFKs':fk,'closedColumnsAndOriginalDigestRelations':True,'externalParentsOrSQLChecksQualified':False},indent=2));print('actual standard',len(checks),'rows',count,'internal FK',fk)
