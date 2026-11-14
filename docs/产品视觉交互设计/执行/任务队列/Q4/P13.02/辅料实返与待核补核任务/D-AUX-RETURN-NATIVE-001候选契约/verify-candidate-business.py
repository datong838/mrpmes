# coding: utf-8
# Finite B-node candidate shape checks only. Fixtures are not issued sources.
from pathlib import Path
import json,re,uuid,datetime,copy
p=Path(__file__).resolve().parent
root=next(x for x in p.parents if(x/'AGENTS.md').is_file() and(x/'docs').is_dir())
base=root/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/supply467/contracts'
visited=set()
def errors(x,s,p='$'):
    visited.add(p)
    out=[]
    if '$ref' in s:
        ref=s['$ref']
        if ref=='urn:mrpmes:equivalence447:document.ref':return errors(x,doc_schema,p)
        if ref=='urn:mrpmes:integration465:subcontract454.outcome-AV458-ea658ca3a0872ffb91c4':return errors(x,outcome_schema,p)
        if ref=='urn:mrpmes:layout462:committed.objects':
            key=x['objectType'];assert {'$ref':'#/$defs/'+key}in committed_schema['oneOf']
            return errors(x,committed_schema['$defs'][key],p)
        raise AssertionError(ref)
    typ=s.get('type')
    good={'object':isinstance(x,dict),'array':isinstance(x,list),'string':isinstance(x,str),'null':x is None,'boolean':isinstance(x,bool)}
    if typ and not good[typ]:return [p+':type']
    if 'const'in s and x!=s['const']:out.append(p+':const')
    if 'enum'in s and x not in s['enum']:out.append(p+':enum')
    if isinstance(x,str):
        for k,op in [('minLength',lambda n:len(x)<n),('maxLength',lambda n:len(x)>n)]:
            if k in s and op(s[k]):out.append(p+':'+k)
        if 'pattern'in s and not re.search(s['pattern'],x):out.append(p+':pattern')
        if s.get('format')in ['uuid','date','date-time']:
            try:
                if s['format']=='uuid':uuid.UUID(x)
                elif s['format']=='date':datetime.date.fromisoformat(x)
                else:assert datetime.datetime.fromisoformat(x.replace('Z','+00:00')).tzinfo is not None
            except (ValueError,AssertionError):out.append(p+':format')
    if isinstance(x,dict):
        props=s.get('properties',{})
        out += [p+':required:'+k for k in s.get('required',[])if k not in x]
        if s.get('additionalProperties')is False:out += [p+':extra:'+k for k in x if k not in props]
        for k,v in x.items():
            if k in props:out+=errors(v,props[k],p+'/'+k)
    if isinstance(x,list):
        if len(x)<s.get('minItems',0)or len(x)>s.get('maxItems',float('inf')):out.append(p+':length')
        for i,v in enumerate(x):
            if 'items'in s:out+=errors(v,s['items'],p+'/'+str(i))
        if 'contains'in s:
            count=sum(not errors(v,s['contains'],p+'/contains')for v in x)
            if count<s.get('minContains',1):out.append(p+':contains')
    if 'anyOf'in s and not any(not errors(x,b,p+'/anyChoice')for b in s['anyOf']):out.append(p+':anyOf')
    if 'oneOf'in s and sum(not errors(x,b,p+'/choice')for b in s['oneOf'])!=1:out.append(p+':oneOf')
    for b in s.get('allOf',[]):out+=errors(x,b,p+'/allOf')
    if 'not'in s and not errors(x,s['not'],p+'/not'):out.append(p+':not')
    if 'if'in s:
        branch=s.get('then',{})if not errors(x,s['if'],p+'/if')else s.get('else',{})
        out+=errors(x,branch,p+'/conditional')
    return out

raw=json.loads((p.parent/'当前真实owner供耗来源读.json').read_text())['actualRead']['source']
s=raw['sourceSupply'];supplyB=raw['supplyResult']['body']['business'];common=supplyB['payload'];uid=s['id'];ref=raw['supplyCore']['reference'];proof={'documentRevisionId':ref['id'],'contentDigest':ref['contentDigest']}
post={'businessDate':'2026-10-28','reason':'schema-shape fixture only','approvalRef':supplyB['approvalRef'],'dependencySnapshotId':supplyB['dependencySnapshotId'],'payload':{k:copy.deepcopy(common[k])for k in ['subcontractOrder','agreementRevision','lotId','quantity','occurredAt','custodyPartnerId','ownershipKind','ownershipPartnerId','includedInPrice','originEventKey','physicalProof']}}
post['payload'].update(sourceSupply={'id':uid,'expectedVersion':s['version']},quantity={'value':'5.000000','uomId':s['uom_id']},destination={'kind':'native_only','clientTargetKey':'candidate-hold-parent','destinationLocationId':raw['stockRead']['parents'][0]['location_id'],'bucketIdentityDigest':'0'*64,'targetPattern':'parent_create'},qualityResolution={'kind':'pending','unresolvedEvidence':proof,'resolutionPolicyRevision':ref})
originalPost=json.loads((base/'business.AV460-5e7d569ebb8a161a2d93.schema.json').read_text());candidatePost=json.loads((p/'business.postReturn.native-candidate.local.1.schema.json').read_text());originalResolve=json.loads((base/'business.AV467-7f0e667bc8997996921d.schema.json').read_text());candidateResolve=json.loads((p/'business.resolveReturnQuality.native-candidate.local.1.schema.json').read_text());checks=[]
def check(ok,label):
 assert ok,label
 checks.append(label)
check(bool(errors(post,originalPost)),'native destination rejected by original467')
check(not errors(post,candidatePost),'native create candidate shape accepted')
existing=copy.deepcopy(post);existing['payload']['destination'].update(targetPattern='parent_existing',parentBalance={'id':raw['stockRead']['parents'][0]['id'],'expectedVersion':'9007199254741002'});check(not errors(existing,candidatePost),'native existing exact CAS shape accepted')
missing=copy.deepcopy(existing);del missing['payload']['destination']['parentBalance'];check(bool(errors(missing,candidatePost)),'native existing missing parent CAS rejected')
zero=copy.deepcopy(existing);zero['payload']['destination']['parentBalance']['expectedVersion']='0';check(bool(errors(zero,candidatePost)),'zero CAS not missing/born parent')
item={'kind':'native_only','balance':{'id':uid,'expectedVersion':'1'},'creditInventoryLine':{'id':uid,'createdAt':'2026-10-28T00:00:00.000001Z'},'creditAllocation':ref,'quantity':{'value':'5','uomId':s['uom_id']},'lineageProof':proof}
resolve={'businessDate':'2026-10-28','reason':'schema-shape fixture only','approvalRef':post['approvalRef'],'dependencySnapshotId':post['dependencySnapshotId'],'payload':{'sourceSupply':post['payload']['sourceSupply'],'actualReturn':ref,'subcontractOrder':common['subcontractOrder'],'agreementRevision':common['agreementRevision'],'quantity':{'value':'5','uomId':s['uom_id']},'currentReturnedStock':[item],'qualityScope':{'purpose':'aux_return_quality_resolution','scopeAllocations':[],'otherEligibilityProofs':[],'coveredQuantity':{'value':'5','uomId':s['uom_id']}},'resolvedAt':'2026-10-28T00:00:00.000001Z','resolutionPolicyRevision':ref}}
check(bool(errors(resolve,originalResolve)),'native stock item rejected by original467 group-only')
check(not errors(resolve,candidateResolve),'native resolve candidate shape accepted, semantic qualification still absent')
wrong=copy.deepcopy(resolve);del wrong['payload']['currentReturnedStock'][0]['creditAllocation'];check(bool(errors(wrong,candidateResolve)),'missing native attribution rejected')
wrong=copy.deepcopy(resolve);wrong['payload']['currentReturnedStock'][0]['dimensionGroupId']=uid;check(bool(errors(wrong,candidateResolve)),'native does not accept fake group field')
check(candidatePost['properties']['payload']['properties']['destination']['oneOf'][:4]==originalPost['properties']['payload']['properties']['destination']['oneOf'],'old four group target branches exact')
check(candidateResolve['properties']['payload']['properties']['currentReturnedStock']['items']['oneOf'][0]==originalResolve['properties']['payload']['properties']['currentReturnedStock']['items'],'old group stock branch exact')
report={'result':'pass','scope':'finite B-schema shape/difference checks only; fixture references borrowed solely for types, not genuine return/qualification/lineage evidence; no writer called','checks':checks,'writeAdmission':False,'nativeAdmission':False}
(p/'候选B形状与原分支保真核.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
