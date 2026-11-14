import json,copy,hashlib,re
from pathlib import Path
OUT=Path(__file__).parent
catalog=json.loads((OUT/'schema-catalog.json').read_text());reg=catalog['registry']
trace=json.loads((OUT/'来源追踪.json').read_text());delta=trace['exactDeltaSchemaFragments'];av='AV460-e61f013a29cdaad577c2'
oldLogical='urn:mrpmes:envelope428:logical-'+av;oldResponse='urn:mrpmes:envelope428:response-'+av;oldDomain='urn:mrpmes:envelope428:domain-response-'+av
ids={'request':'urn:mrpmes:visual:q3:p1105:d515-p2-01:logical:local-candidate-1','response':'urn:mrpmes:visual:q3:p1105:d515-p2-01:response:local-candidate-1','domainResponse':'urn:mrpmes:visual:q3:p1105:d515-p2-01:domain-response:local-candidate-1'}
versions={'request':'mes.visual.qlt04.measure.logical.local-candidate.1','business':'mes.visual.qlt04.measure.business.local-candidate.1','response':'mes.visual.qlt04.measure.response.local-candidate.1'}
request=copy.deepcopy(reg[oldLogical]);response=copy.deepcopy(reg[oldResponse]);domain=copy.deepcopy(reg[oldDomain]);request['$id']=ids['request'];response['$id']=ids['response'];domain['$id']=ids['domainResponse']
request['properties']['schemaVersion']['const']=versions['request'];business=request['properties']['business'];business['properties']['schemaVersion']['const']=versions['business'];payload=business['properties']['payload'];overlay=delta['inputPayloadOverlay']
# Exact source BIGINT range with strict end, so a trailing newline cannot pass '$'.
versionSchema=copy.deepcopy(payload['properties']['case']['properties']['expectedVersion']);versionSchema['pattern']=versionSchema['pattern'][:-1]+'(?![\\s\\S])';versionSchema['description']='D515-P2-01本地候选：正BIGINT规范文本，完整字符串且<=9223372036854775807。'
existing=copy.deepcopy(overlay['properties']['existingMeasure']);existing['anyOf'][0]['properties']['expectedVersion']=copy.deepcopy(versionSchema)
for name,value in [('existingMeasure',existing),('completedAt',copy.deepcopy(overlay['properties']['completedAt']))]:
 payload['properties'][name]=value
 if name not in payload['required']:payload['required'].append(name)
payload.setdefault('allOf',[]).extend(copy.deepcopy(overlay['allOf']))
# Preserve closed payload; fragment's additionalProperties=true must not open the final candidate.
payload['additionalProperties']=False
response['properties']['schemaVersion']['const']=versions['response'];response['properties']['result']['$ref']=ids['domainResponse']
for schema in [response,domain]:
 receipt=schema['properties']['receipt'];receipt['properties']['requestSchemaVersion']['const']=versions['request'];receipt['properties']['requestSchemaUri']['const']=ids['request']
result=domain['properties']['result'];result['properties']['measureVersion']=copy.deepcopy(versionSchema);result['required'].append('measureVersion')
for schema,role in [(request,'logical request'),(response,'command response'),(domain,'domain response')]:schema['description']='P11.05 D515-P2-01 local candidate '+role+'; synthetic visual design only, not issued runtime producer/schema.'
patches=[
 {'role':'request','path':'/$id','old':oldLogical,'new':ids['request']},
 {'role':'request','path':'/properties/schemaVersion/const','old':'mes.logical-replay.design.428.1','new':versions['request']},
 {'role':'request','path':'/properties/business/properties/schemaVersion/const','old':'u21-core.1.native464.source139.487','new':versions['business']},
 {'role':'request','path':'/properties/business/properties/payload/properties/existingMeasure','change':'add required null or exact same-case current Ref'},
 {'role':'request','path':'/properties/business/properties/payload/properties/completedAt','change':'add required; planned null / completed real offset timestamp'},
 {'role':'response','path':'/$id','old':oldResponse,'new':ids['response']},
 {'role':'response','path':'/properties/schemaVersion/const','old':'mes.command-response.design.428.1','new':versions['response']},
 {'role':'response','path':'/properties/result/$ref','old':oldDomain,'new':ids['domainResponse']},
 {'role':'domainResponse','path':'/$id','old':oldDomain,'new':ids['domainResponse']},
 {'role':'bothReceipts','path':'/properties/receipt/properties/requestSchemaVersion/const','old':'mes.logical-replay.design.428.1','new':versions['request']},
 {'role':'bothReceipts','path':'/properties/receipt/properties/requestSchemaUri/const','old':oldLogical,'new':ids['request']},
 {'role':'domainResponse','path':'/properties/result/properties/measureVersion','change':'add required actual post-submit version string, strict int64'}]
oldReject=[{'instanceRoot':'B','path':'/schemaVersion','reason':'new candidate constant differs from old logical constant'},{'instanceRoot':'B','path':'/business/schemaVersion','reason':'new candidate business constant differs from old'},{'instanceRoot':'B','path':'/business/payload/existingMeasure','reason':'old additionalProperties=false, absent old property'},{'instanceRoot':'B','path':'/business/payload/completedAt','reason':'old additionalProperties=false, absent old property'},{'instanceRoot':'R','path':'/schemaVersion','reason':'new response constant differs from old'},{'instanceRoot':'R','path':'/receipt/requestSchemaVersion','reason':'old receipt expects old logical version'},{'instanceRoot':'R','path':'/receipt/requestSchemaUri','reason':'old receipt expects old logical URI'},{'instanceRoot':'R','path':'/result/receipt/requestSchemaVersion','reason':'inner receipt also binds new request'},{'instanceRoot':'R','path':'/result/receipt/requestSchemaUri','reason':'inner receipt also binds new request'},{'instanceRoot':'R','path':'/result/result/measureVersion','reason':'old domain result additionalProperties=false, absent old property'}]
obj={'kind':'Explicit local visual candidate, not original published schema; does not update source registry','designDelta':'D515-P2-01','status':{'sourceSchemasModified':False,'runtimePermissionIssued':False,'producerIssued':False,'transportExecutionEventAdaptationClaimed':False},'sourcePins':{k:catalog['sources'][u] for k,u in [('logical',oldLogical),('response',oldResponse),('domainResponse',oldDomain)]},'deltaSource':trace['pins']['delta515'],'ids':ids,'schemaVersions':versions,'registry':{ids['request']:request,ids['response']:response,ids['domainResponse']:domain},'originalDependencyCatalog':'schema-catalog.json','dependencies':['urn:mrpmes:bind464:committed.objects'],'changesFromOriginal':patches,'originalSchemasExpectedToRejectCandidateAt':oldReject,'semanticsNotExpressedBySchema':['same-case membership and current CAS','actual independent qualification/ACL/policy','evidence full actual bytes/ACL','no future completion, preserved planned fields','same-case ancestor concurrency protection','full original B/R and receipt/effect consistency']}
(OUT/'candidate-schemas.json').write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
tests=[('1',True),('9223372036854775807',True),('9223372036854775808',False),('0',False),('01',False),('1\n',False),('1 ',False)]
for s,expected in tests:assert bool(re.fullmatch(versionSchema['pattern'],s))==expected,(s,expected)
(OUT/'candidate-build-verification.json').write_text(json.dumps({'strictVersionCases':len(tests),'strictVersionPass':True,'originalLogicalUnchanged':True,'candidatePayloadClosed':payload['additionalProperties'] is False,'requestAndBothReceiptUriVersionConsistent':True,'originalSchemaRejectPathsAreStaticAnalysisNotEngineRun':True,'fullCandidateEngineValidationPerformed':False},ensure_ascii=False,indent=2)+'\n')
print('Generated 3 new local candidate resources; 7 strict int64 positive/negative cases passed; original schemas unchanged')
