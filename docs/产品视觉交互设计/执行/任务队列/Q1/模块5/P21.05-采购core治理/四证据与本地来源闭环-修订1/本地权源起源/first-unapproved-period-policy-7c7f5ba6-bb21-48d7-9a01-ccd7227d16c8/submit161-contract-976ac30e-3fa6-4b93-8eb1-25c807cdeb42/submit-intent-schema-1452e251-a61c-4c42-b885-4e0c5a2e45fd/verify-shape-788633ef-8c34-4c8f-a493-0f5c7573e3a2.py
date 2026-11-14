from pathlib import Path
import json,copy,uuid,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');s=r/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';d=Path(Path('/tmp/m5-submit-intent-schema-proof-dir').read_text());schema=json.load(open(d/'schema-export.json'));c=json.load(open(s/'corePurchaseSubmit161ContractCatalog.json'));registry=Registry().with_resources((x['uri'],Resource.from_contents(x['schema'],default_specification=DRAFT202012)) for x in c['resources']);Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema,registry=registry,format_checker=FormatChecker());uid=lambda n:f'00000000-0000-4000-8000-{n:012d}';B={'businessDate':'2026-10-29','reason':'Synthetic shape-only original submit request','payload':{'draft':{'id':uid(4),'expectedVersion':'1'},'contentDigest':'a'*64,'validationReportId':uid(6)}};L={'schemaVersion':'purchase-logical.design.477.1','actionVariantKey':'AV458-87af8b134681142b35dc','commandCode':'purchase.submitRequestDraft','idempotencyKey':'shape-only','business':B};ids=['tenantId','actorId','selectedCommandRevisionId','logicalSchemaRevisionId','businessSchemaRevisionId','draftId','draftRevisionId','validationReportId','dependencySnapshotId','reportSourceNamespaceId'];b={'namespace':'LOCAL-PURCHASE-SUBMIT-FROZEN-INTENT.1',**{k:uid(i+1) for i,k in enumerate(ids)},'draftVersion':'1','eventDate':'2026-10-29','idempotencyKey':'shape-only','logicalRequest':L,'businessRequest':B,**{k:'a'*64 for k in ['logicalRequestDigest','businessRequestDigest','contentDigest','reportFactDigest','authorizationBodyDigest','sourceBindingDigest']},'authorizationOriginal':{'id':uid(20),'contentSchemaRevisionId':uid(21),'contentDigest':'b'*64},'purposeCode':'purchase.request.submission.LOCAL.1'};results=[]
def test(name,mut,expect):
 x=copy.deepcopy(b);mut(x);errs=list(v.iter_errors(x));actual=not errs;results.append({'name':name,'expected':expect,'actual':actual,'pass':actual==expect,'errors':[{'path':list(e.absolute_path),'validator':e.validator,'message':e.message} for e in errs[:2]]});assert actual==expect,(name,errs)
test('synthetic_shape_only_complete',lambda x:None,True)
test('max_int64',lambda x:x.update(draftVersion='9223372036854775807'),True)
test('int64_overflow',lambda x:x.update(draftVersion='9223372036854775808'),False)
test('zero_not_positive',lambda x:x.update(draftVersion='0'),False)
test('leading_zero',lambda x:x.update(draftVersion='01'),False)
test('number_not_bigint_string',lambda x:x.update(draftVersion=1),False)
test('negative',lambda x:x.update(draftVersion='-1'),False)
test('decimal',lambda x:x.update(draftVersion='1.0'),False)
test('exponent',lambda x:x.update(draftVersion='1e2'),False)
test('19digit_less_than_max',lambda x:x.update(draftVersion='9223372036854775806'),True)
test('20digit',lambda x:x.update(draftVersion='10000000000000000000'),False)
test('unknown_approvalRef',lambda x:x.update(approvalRef={'id':uid(1)}),False)
test('missing_report_source',lambda x:x.pop('reportSourceNamespaceId'),False)
test('wrong_logical_role',lambda x:x['logicalRequest'].update(schemaVersion='mes.command-response.design.428.1'),False)
test('business_not_transport',lambda x:x['businessRequest'].update(intentRef={}),False)
test('unknown_authorization_field',lambda x:x['authorizationOriginal'].update(passed=True),False)
test('wrong_purpose',lambda x:x.update(purposeCode='purchase.draft.author'),False)
test('bad_calendar',lambda x:x.update(eventDate='2026-02-30'),False)
test('digest_LF',lambda x:x.update(reportFactDigest='a'*64+'\n'),False)
test('schema_does_not_prove_B_equality',lambda x:x.update(businessRequest={**x['businessRequest'],'reason':'different but shape-valid B'}),True)
# Check every integer-string prefix around the actual bound, not implementation-mirrored samples alone.
for n in [1,9,10,10**18-1,10**18,2**63-2,2**63-1,2**63,9*10**18,10**19-1]:
 test('integer_boundary_'+str(n),lambda x,n=n:x.update(draftVersion=str(n)),n<=2**63-1)
o={'kind':'standard_Draft202012_shape_only','schemaDefinitionValid':True,'resourceRoots':len(c['resources']),'fragmentResolution':'original purchase475 business parent and original477 logical resources; no injected URI or fragment rewrite','probeCount':len(results),'results':results,'syntheticInput':b,'sourceExistenceQualified':False,'equalityDigestCurrentnessQualified':False};p=d/f'standard-shape-{uuid.uuid4()}.json';p.open('x').write(json.dumps(o,ensure_ascii=False,indent=2)+'\n');print(p);print(len(results),'passed')
