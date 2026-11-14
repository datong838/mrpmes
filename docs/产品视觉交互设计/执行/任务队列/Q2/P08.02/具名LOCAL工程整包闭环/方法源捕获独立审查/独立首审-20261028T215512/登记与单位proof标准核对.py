from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path.cwd();E=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/方法源捕获独立审查';run=Path((E/'当前目录.txt').read_text());a=json.loads((run/'完整独立原件.json').read_text());reg=a['registry']['registry'];n=0
canon=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
sha=lambda x:hashlib.sha256(canon(x).encode()).hexdigest()
for row in reg['schemas']:
 Draft202012Validator.check_schema(row['schema_document']);assert row['schema_digest']==sha(row['schema_document']);n+=2
schemas={r['id']:r for r in reg['schemas']}
for op,c in reg['commands'].items():
 assert c['request_digest']==sha(schemas[c['request_schema_id']]['schema_document']);assert c['manifest_digest']==sha(reg['manifest']);n+=2
p=a['unitProof'];r=p['birth'];assert len(p['row'])==9;assert p['row']==r['row'];assert p['history'][0]['requestDigest']==r['requestDigest'];n+=3
# New readonly proof must carry the complete exact producer registry and B/R/E, not schema-shaped IDs.
registry=r['registry'];schemaRows=registry['schemas'];s={v['id']:v for v in schemaRows};command=registry['commandRow']
for row in schemaRows:Draft202012Validator.check_schema(row['schema_document']);assert row['schema_digest']==sha(row['schema_document']);n+=2
for k in ['request','response','event']:Draft202012Validator(s[command[k+'_schema_id']]['schema_document'],format_checker=FormatChecker()).validate(r[k]);n+=1
assert r['requestDigest']==sha(r['request']);n+=1
out={'scope':'independent bounded registry/new unit proof schema and producer association review; not re-run old unit lifecycle suite','registeredMethodSchemas':len(reg['schemas']),'registeredMethodCommands':len(reg['commands']),'unitSchemaRows':len(schemaRows),'checkedRelations':n,'passed':True};(run/'登记与单位proof标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(run/'登记与单位proof标准核对.py').write_text(Path('/tmp/method-source-standard.py').read_text());print(out)
