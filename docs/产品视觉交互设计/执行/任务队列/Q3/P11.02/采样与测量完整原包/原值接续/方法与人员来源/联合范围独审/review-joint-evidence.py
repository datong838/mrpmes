"""Read archived actual artifacts only. Does not import JS or invoke any owner."""
from pathlib import Path
import json, hashlib

HERE=Path(__file__).resolve().parent
BASE=HERE.parent.parent
RUN=BASE/'联合受理-01'
sha=lambda b:hashlib.sha256(b).hexdigest()
files=[BASE/'joint-scenario.mjs',BASE/'receivedMeasurementOriginals.mjs',BASE/'measurementPhysicalReader.v3.mjs',BASE/'physicalObservationBinding.mjs',HERE.parent/'measurementMethodSource.mjs',HERE.parent/'buildSyntheticMethodSource.mjs',RUN/'scenario-1-result.json',RUN/'actual-root-source-observation.json',RUN/'actual-received-original-and-receipt.json',RUN/'scenario-1-start-source-graph.json',RUN/'scenario-1-end-source-graph.json']
before={str(p):sha(p.read_bytes()) for p in files}
root=json.loads((RUN/'actual-root-source-observation.json').read_text())
packet=json.loads((RUN/'actual-received-original-and-receipt.json').read_text())
result=json.loads((RUN/'scenario-1-result.json').read_text())['result']
method=root['method']['body']['method']; instrument=root['method']['body']['instrument']; actors=root['identity']['body']['actors']
original=packet['original'];checks=[]
def check(name,actual,expected,source):
    checks.append({'name':name,'passed':actual==expected,'actual':actual,'expected':expected,'source':source})
def node_digest(node):return sha(json.dumps(node,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode())
check('author actual scenario result14 preserved, not rerun',len(result['checks']),14,'scenario-1-result.json#/result/checks')
check('bounded author result passed',result['passed'],True,'scenario-1-result.json#/result/passed')
check('result leaves physical world unchanged',result['physicalWorldUnchanged'],True,'scenario-1-result.json#/result/physicalWorldUnchanged')
check('result leaves resultSet unsubmitted',result['resultSetSubmitted'],False,'scenario-1-result.json#/result/resultSetSubmitted')
check('method formal adoption false',result['materialBoundary']['fullFixedMethodOriginalAdopted'],False,'scenario-1-result.json#/result/materialBoundary')
check('full161 false',result['full161MethodSourceVerified'],False,'scenario-1-result.json#/result')
check('three actual first-input items',len(original['body']['items']),3,'actual-received-original-and-receipt.json#/original/body/items')
check('root old calibration lacks quantity-range fields',set(instrument['calibration']),{'id','instrumentId','validFrom','validUntil','uomId'},'actual-root-source-observation.json#/method/body/instrument/calibration')
check('input original body text parses back exactly',json.loads(original['bodyBytes']),original['body'],'actual-received-original-and-receipt.json#/original/bodyBytes')
check('input original digest full original UTF8',sha(original['bodyBytes'].encode()),original['bodyDigest'],'actual-received-original-and-receipt.json#/original/bodyDigest')
for i,sc in enumerate(original['sourceChecks']):
    base=f'actual-received-original-and-receipt.json#/original/sourceChecks/{i}'
    a=sc['methodAdmission'];m=a['methodOriginal']['body'];c=a['characteristicOriginal']['body'];cal=a['calibrationOriginal']['body'];obs=original['body']['items'][i]['measurement']
    criterion=next(s for s in root['plan']['body']['sources'] if s['characteristicRevisionId']==c['characteristicRevisionId'])
    for lk,rk in [('methodRevisionId','id'),('destructive','destructive'),('sharingAllowed','sharingAllowed'),('samplePieceUomId','samplePieceUomId'),('applicableValueKinds','valueKinds'),('requiresInstrument','requiresInstrument'),('instrumentIds','instrumentIds')]:
        check(f'item{i} fixed {lk}',m[lk],method[rk],base+'/methodAdmission/methodOriginal/body/'+lk)
    for k in ['characteristicRevisionId','characteristicId','valueKind','numberDomain','uomId']:
        check(f'item{i} characteristic {k}',c[k],criterion[k],base+'/methodAdmission/characteristicOriginal/body/'+k)
    check(f'item{i} actual fixed instrument identity',a['instrumentOriginal']['body']['instrumentId'],instrument['id'],base+'/methodAdmission/instrumentOriginal/body/instrumentId')
    check(f'item{i} exact SOP text copied into NEW support',a['sopOriginal']['body']['statement'],method['sop']['body'],base+'/methodAdmission/sopOriginal/body/statement')
    check(f'item{i} SOP new supporting ID differs from old Root SOP',a['sopOriginal']['id']!=method['sop']['id'],True,base+'/methodAdmission/sopOriginal/id')
    check(f'item{i} named new method code',m['methodCode'],'LOCAL-RECEIVE-METHOD-REFERENCE',base+'/methodAdmission/methodOriginal/body/methodCode')
    check(f'item{i} new method original distinct from referenced Root revision',a['methodOriginal']['id']!=method['id'],True,base+'/methodAdmission/methodOriginal/id')
    check(f'item{i} calibration new reference, not altered old certificate',cal['calibrationRevisionId']!=instrument['calibration']['id'],True,base+'/methodAdmission/calibrationOriginal/body/calibrationRevisionId')
    check(f'item{i} measurement points to NEW calibration',obs['calibrationRevisionId'],cal['calibrationRevisionId'],base+'/methodAdmission/request/calibrationRevisionId')
    check(f'item{i} complete explicit new limits',cal['unitRanges'],[{'uomId':criterion['uomId'],'lowerLimit':'0','upperLimit':'10.000000'}],base+'/methodAdmission/calibrationOriginal/body/unitRanges')
    check(f'item{i} actual raw decimal preserved',a['request']['numericValue'],obs['numericValue'],base+'/methodAdmission/request/numericValue')
    check(f'item{i} actual raw domain nonnegative',a['request']['numericDomain'],'nonnegative',base+'/methodAdmission/request/numericDomain')
    check(f'item{i} actual measurer employee from explicit observation',a['actualMeasurerOriginal']['body']['employeeId'],actors['operator']['employeeId'],base+'/methodAdmission/actualMeasurerOriginal/body/employeeId')
    check(f'item{i} source supports local qualified range only',a['localRegisteredEvidenceVerified'],True,base+'/methodAdmission/localRegisteredEvidenceVerified')
    for k in ['enterpriseActorIdentityVerified','enterpriseMeasurerQualificationVerified','full161MethodSourceVerified','parentFKVerified','crossPhysicalFrameBindingVerified','sourceGuardAndBodyAdoptionComplete','inspectionSubmitAllowed','qualityReleaseAllowed']:
        check(f'item{i} boundary {k}',a[k],False,base+'/methodAdmission/'+k)
    for role in ['methodOriginal','characteristicOriginal','instrumentOriginal','calibrationOriginal','actualMeasurerOriginal','receiverGrant','policyOriginal','sopOriginal']:
        d=a[role];check(f'item{i} {role} exact text/object',json.loads(d['bodyBytes']),d['body'],base+'/methodAdmission/'+role+'/bodyBytes')
        check(f'item{i} {role} UTF8 SHA',sha(d['bodyBytes'].encode()),d['bodyDigest'],base+'/methodAdmission/'+role+'/bodyDigest')
        check(f'item{i} {role} UTF8 length',len(d['bodyBytes'].encode()),d['byteLength'],base+'/methodAdmission/'+role+'/byteLength')
    check(f'item{i} author actual LOCAL account',a['methodOriginal']['receipt']['actorId'],actors['reporter']['accountId'],base+'/methodAdmission/methodOriginal/receipt/actorId')
    check(f'item{i} independent author/reviewer natural persons',actors['reporter']['personId']!=actors['reviewer']['personId'],True,'actual-root-source-observation.json#/identity/body/actors')
    for events in a['localApprovals']:
        check(f'item{i} independently recorded approval',events[0]['receipt']['actorId'],actors['reviewer']['accountId'],base+'/methodAdmission/localApprovals')
        check(f'item{i} approval remains LOCAL',events[0]['body']['formal161Approval'],False,base+'/methodAdmission/localApprovals')
loaded=[]
g=json.loads((RUN/'scenario-1-end-source-graph.json').read_text())
for e in g['modules']:
    if e['path'] in before:
        p=RUN/e['bytes'];actual=sha(p.read_bytes());loaded.append({'path':e['path'],'loadedSHA256':actual,'graphSHA256':e['sha256'],'matchesGraph':actual==e['sha256'],'matchesCurrentRead':actual==before[e['path']]})
after={str(p):sha(p.read_bytes()) for p in files}
report={'reviewMode':'read-only artifact and source analysis; no JS import, Root owner, prefix, API or process operation','ownSourceStable':before==after,'sourceBefore':before,'sourceAfter':after,'loadedModuleCrossCheck':loaded,'checks':checks,'staticChecksPassed':all(c['passed'] for c in checks),'boundaries':{'allowed':'LOCAL registered/reviewed materials + same-root physical parent join + original reception/key/receipt lifecycle only','fullFixedMethodOriginalAdopted':False,'formal161MethodSourceVerified':False,'sourceGuardAndBodyAdoptionComplete':False,'qualityAccepted':False,'newIndependentRuntimeRun':False},'explicitResiduals':['SOP exact text preserved but Root SOP id/digest is not durably bound in the new material parent role; new sopOriginalId is LOCAL support, not old formal document_revision','receiver accepts method admission using method UUID/char/UOM/instrument, not a complete original fixed-method semantic digest; this exact positive can be statically matched, arbitrary same-UUID equivalence not established','new calibration is an independently authored and LOCAL reviewed synthetic definition; it does not prove the old Root calibration had range or that enterprise contemporaneous calibration occurred','declared scenario timestamps are LOCAL scenario clock values; authoredAt is computed from startedAt, not an enterprise historical issuer timestamp','raw 1.250000 exceeds original criterion upper bound1.10 despite being in LOCAL calibration[0,10]; reception must not imply accepted or release']}
# Sets appear only in one check, normalize deterministically for the audit file.
output=HERE/'只读范围复核.json'
if output.exists():raise RuntimeError('preserve existing review evidence')
output.write_text(json.dumps(report,ensure_ascii=False,indent=2,default=lambda x:sorted(x) if isinstance(x,set) else str(x))+'\n')
print(json.dumps({'staticChecks':len(checks),'passed':report['staticChecksPassed'],'stable':before==after,'loaded':loaded},ensure_ascii=False))
