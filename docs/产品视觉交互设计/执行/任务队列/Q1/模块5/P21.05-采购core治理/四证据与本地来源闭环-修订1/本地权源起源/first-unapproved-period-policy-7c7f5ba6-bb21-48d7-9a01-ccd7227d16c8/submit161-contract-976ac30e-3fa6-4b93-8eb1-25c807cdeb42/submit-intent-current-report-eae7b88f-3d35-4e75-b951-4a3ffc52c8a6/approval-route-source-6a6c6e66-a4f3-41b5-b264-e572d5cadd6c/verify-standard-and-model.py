from pathlib import Path
import json,uuid,hashlib
from jsonschema import Draft202012Validator,FormatChecker
D=Path(Path('/tmp/m5-approval-row-source-dir').read_text());S=Path(Path('/tmp/m5-approval-row-product-dir').read_text());schema=json.load(open(S/'corePurchaseSubmitApprovalRows.schema.json'));cat=json.load(open(S/'corePurchaseSubmitApprovalRowCatalog.json'));Draft202012Validator.check_schema(schema)
for n in cat['tables']:Draft202012Validator.check_schema({'$schema':schema['$schema'],'$defs':schema['$defs'],**schema['$defs'][n]})
v=Draft202012Validator(schema,format_checker=FormatChecker());a=json.load(open(next(D.glob('finite-node-*.json'))));results=[]
for x in a['inputs']:
 obj={'namespace':cat['namespace'],'table':x['table'],'row':x['row']};errors=list(v.iter_errors(obj));standard=not errors;results.append({'name':x['name'],'jsDecoded':x['jsDecoded'],'standardShape':standard,'errors':[{'path':list(e.absolute_path),'validator':e.validator} for e in errors[:2]],'differenceMeaning':'supported cross-column CHECK/UUID semantic comparison is intentionally additionally checked by JS; schema alone does not prove all CHECKs' if standard!=x['jsDecoded'] else None})
 if x['jsDecoded'] and not standard:raise AssertionError((x['name'],errors))
 if x['name'] in ['missing_column','extra_column','wrong_enum','step_zero','row_version_zero','bigint_number','bigint_overflow','calendar_invalid','NUL','route_XOR_both_NULL','route_XOR_both_present','binding_report_but_NULL_draft','binding_report_but_NULL_snapshot','adoption_NULL_strong_execution','adoption_NULL_profile','adoption_wrong_generated_kind'] and standard:raise AssertionError('standard false green '+x['name'])
# Pin every closure definition, not only names or a seed count.
repo=Path.cwd();model=json.load(open(repo/cat['model']['path']));gen=__import__('runpy').run_path(str(S/'buildCorePurchaseSubmitApprovalRows.py'));digest=gen['digest'];assert len(model['tables'])==911
for n,t in cat['tables'].items():
 i=int(t['pointer'].split('/')[-1]);assert model['tables'][i]['name']==n;assert t['definition']==model['tables'][i];assert digest(t['definition'])==t['definitionDigest'];assert digest(t['definition']['columns'])==t['columnsDigest']
lookup={t['name']:t for t in model['tables']};assert all(f['target'] in cat['tables'] for t in cat['tables'].values() for f in t['definition'].get('foreign_keys',[]))
o={'kind':'standard_schema_and_exact_model_closure_finite_only','rootSchemaMetaValid':True,'rowMetaValid':len(cat['tables']),'modelTableCount':911,'closureTables':cat['tableCount'],'allFullDefinitionsColumnsDigestsPointersExact':True,'allForeignKeyTargetsRepresentedAsMetadata':True,'fixtureShapeComparisons':results,'SQLorFKQualification':False,'typedJsonbQualification':False};p=D/('standard-and-model-'+str(uuid.uuid4())+'.json');p.open('x').write(json.dumps(o,ensure_ascii=False,indent=2)+'\n');print(p);print('row meta',len(cat['tables']),'fixtures',len(results),'differences',sum(x['standardShape']!=x['jsDecoded'] for x in results))
