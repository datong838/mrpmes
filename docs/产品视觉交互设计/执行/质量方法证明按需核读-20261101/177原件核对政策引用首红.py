from pathlib import Path
import gzip,json,hashlib
r=Path.cwd();b=r/'docs/产品视觉交互设计/执行/质量方法证明按需核读-20261101';records=json.loads(gzip.decompress((b/'177完整标准原结果.json.gz').read_bytes()));assert len(records)==1;x=records[0];payload=x['revision']['payload'];source=json.loads((b/'177五来源实际原件.json').read_text());docs={v['kind']:v for v in source['sources']};scope=source['delegation']['scope'];checks=[]
def check(n,v):assert v,n;checks.append({'name':n,'passed':True})
check('一份原稿第1版与原键原回执一致',x['draft']['version']=='1' and x['draft']['state']=='draft' and x['draft']['create_key']==x['key'] and x['response']['result']['draftId']==x['draft']['id'] and x['response']['result']['draftRevisionId']==x['revision']['id'])
check('原请求正文与实际修订一致',x['request']['payload']==payload)
check('正文摘要可独立重算',hashlib.sha256(json.dumps(payload,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()==x['response']['result']['contentDigest'])
check('同父规格路线原版本',payload['specBinding']['specDraft']==scope['origin']['specDraft'] and payload['routeBinding']['routeDraft']==scope['origin']['routeDraft'])
check('覆盖编制采用具名已签发来源',payload['coveragePolicyRevisionId']==docs['coverage_policy']['revisionId'] and payload['draftPolicyRevisionId']==docs['draft_policy']['revisionId'])
check('一工序真实覆盖',len(payload['groups'])==1 and payload['groups'][0]['routeStepKey']=='S1' and payload['groups'][0]['inspectionRequirement']=='inspect')
g=payload['groups'][0];s=g['standards'][0]
check('抽样判定政策原修订',g['samplingPolicyRevision']['id']==docs['sampling_policy']['revisionId'] and g['criterionResolverPolicyRevision']['id']==docs['criterion_resolver_policy']['revisionId'])
check('厚度9至11微米2件必检',s['lowerLimit']=='9.000000' and s['upperLimit']=='11.000000' and s['sampleSize']==2 and s['required'] is True and s['uom']['id']==scope['nativeUnitId'])
check('原特性与原方法固定版',s['characteristicRevisionId']==scope['nativeCharacteristicRevisionId'] and s['samplingMethods']['methods'][0]['methodRevisionId']==scope['methodId'])
check('内部标准来源不冒客户批准',s['standardOrigin']=='internal' and s['evidenceRevisionIds']==[docs['standard_evidence']['revisionId']])
check('原稿物理行引用完整保留',len(x['allLines'])==2 and len(x['allReferences'])==12 and len(x['schemaRows'])>0)
check('草稿尚未转换发布且未决来源资格保持',x['draft']['converted_receipt_id'] is None and len(x['remainingSourceQualifications'])==2)
(b/'177完整标准独立核对.json').write_text(json.dumps({'passed':True,'checks':checks,'draftId':x['draft']['id'],'revisionId':x['revision']['id'],'originalKey':x['key'],'scope':'实际177同父完整标准第1版原结果；不冒整包批准/发布或真实企业生效','remainingSourceQualifications':x['remainingSourceQualifications']},ensure_ascii=False,indent=2)+'\n')
(b/'177完整标准独立核对.py').write_bytes(Path(__file__).read_bytes().split("(b/'177完整标准独立核对.py')".encode())[0])
print(len(checks),'actual quality-original checks passed')
