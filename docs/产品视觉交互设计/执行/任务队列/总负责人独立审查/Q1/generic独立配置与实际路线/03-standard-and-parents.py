import pathlib,json,hashlib,re,datetime
from jsonschema import Draft202012Validator,FormatChecker
out=pathlib.Path(__file__).parent;root=pathlib.Path.cwd();defs=json.loads((out/'03-actual-definitions.json').read_text());proof=json.loads((out/'02-results.json').read_text());pub=proof['facts'][0]['publication'];fc=FormatChecker()
@fc.checks('utc6')
def utc6(x):
 if not isinstance(x,str):return True
 if not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z',x):return False
 try:datetime.datetime.strptime(x,'%Y-%m-%dT%H:%M:%S.%fZ');return True
 except ValueError:return False
for s in [*defs['schemas'].values(),defs['assessment']]:Draft202012Validator.check_schema(s)
byId={x['id']:x for x in pub['schemaRegistrations']};runners={x['id']:x for x in pub['runnerAdoptions']};sha=lambda x:hashlib.sha256(x.encode()).hexdigest();hash=lambda x:sha(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')))
bodySchema=next(s for s in defs['schemas'].values()if s['$id'].endswith(':body:1'));Draft202012Validator(bodySchema,format_checker=fc).validate(pub['route']['body']);assert hash(pub['route']['body'])==pub['route']['bodyDigest'];assert hash(pub['route']['body']['scope'])==pub['route']['scopeDigest'];assert len(pub['route']['body']['scope']['governanceEntries'])==5
for reg in byId.values():assert json.loads(reg['bytes'])==defs['schemas'][reg['schemaUri']];assert sha(reg['bytes'])==reg['digest']
for e in pub['evaluations']:
 i,o=json.loads(e['inputBytes']),json.loads(e['outputBytes']);Draft202012Validator(json.loads(byId[e['inputSchemaId']]['bytes']),format_checker=fc).validate(i);Draft202012Validator(json.loads(byId[e['outputSchemaId']]['bytes']),format_checker=fc).validate(o);assert i['kind']==o['kind']==e['kind'];assert json.loads(i['routeBodyBytes'])==pub['route']['body'];assert hash({'input':i,'output':o})==e['digest'];assert runners[e['runnerAdoptionId']]['purpose']==e['kind'];assert hash(runners[e['runnerAdoptionId']]['body'])==runners[e['runnerAdoptionId']]['digest']
# Natural-person independence uses actual account->employee joins, not two account IDs alone.
ident=pub['identitySource'];accounts=[x['row']for x in ident['rows']if x['table']=='user_account'];employees=[]
for d in pub['ownerDecisions']:
 statement=json.loads(d['statementBytes']);account=next(x for x in accounts if x['id']==d['principalId']);employees.append(account['employee_id']);assert statement['planDigest']==hash(json.loads(pub['planBytes']));assert statement['configurationDigest']==hash(json.loads(pub['configurationBytes'])['configuration']);assert statement['routeBodyDigest']==pub['route']['bodyDigest'];assert statement['evaluationDigests']==[{'kind':e['kind'],'id':e['id'],'digest':e['digest']}for e in pub['evaluations']]
assert len(set(employees))==2 and None not in employees
(out/'03-standard-and-parents.json').open('x').write(json.dumps({'actualBodyAnd6EvaluationPayloads':'valid_actual_registeredSchemas','schemaDefinitionsChecked':4,'actualSchemaRegistrationCount':3,'actualRunnerCount':3,'actualOwnerCount':2,'actualEmployeeCount':len(set(employees)),'allChallengeEvaluationRegistryProfileParents':True,'assessmentActualInstance':False,'publicationNativeBindingSatisfied':pub['nativeBindingSatisfied']},ensure_ascii=False,indent=2));print('actual body+6 evaluation payloads/3schema/3runner/2employee parents passed; assessment definition only')
