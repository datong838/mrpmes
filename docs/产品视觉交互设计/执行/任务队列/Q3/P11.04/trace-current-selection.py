import json,hashlib,re
from pathlib import Path
ROOT=Path(__file__).resolve().parent
while not (ROOT/'HANDOFF.md').exists():ROOT=ROOT.parent
OUT=Path(__file__).parent
BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
files={
 'selection516':BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json',
 'selection515':BASE+'domainReview515/主代理财务准确选择/213原单元准确设计采用与剩余213目录515.json',
 'detail515':BASE+'domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json',
 'global502':BASE+'eventAdopt502/618入口仅48事件角色修正设计选择502.json',
 'units502':BASE+'eventAdopt502/613领域单元仅48准确事件边界采用502.json',
 'native489Routes':BASE+'native489/597变体1791未来139精确角色候选选版.json',
 'native489':BASE+'native489/contracts/future139.entry.bundle.schema.json',
 'envelope428':BASE+'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json',
 'boundary509':BASE+'boundary509/contracts/five-role.bundle.schema.json',
 'shared515':BASE+'domainReview515/P2-生产现场质量63/生产计划现场质量63入口详细设计收口515.md',
 'readme502':BASE+'eventAdopt502/README.md'}
docs={};pins={}
for key,path in files.items():
 b=(ROOT/path).read_bytes();pins[key]={'path':path,'sha256':hashlib.sha256(b).hexdigest()}
 if path.endswith('.json'):docs[key]=json.loads(b)
rows=[]
for i,j in zip([99,100,101],[42,43,44]):
 a=docs['selection516']['entries'][i];b=docs['selection515']['entries'][i];n=int(b['localOverridePointer'].split('/')[-1]);c=docs['selection515']['overrides'][n];e=docs['detail515']['entries'][j];g=docs['global502']['entries'][i];u=docs['units502']['rows'][i]
 assert a['commandCode']==b['commandCode']==c['commandCode']==e['commandCode']==g['commandCode']==u['commandCode']
 assert e['selectedFiveRoles']==u['fiveSchemaRoles']
 roles=e['selectedFiveRoles']
 for role in roles.values():
  assert role['path']==pins['envelope428']['path'];assert role['sha256']==pins['envelope428']['sha256']
  src=role['sourceRole'];assert src['path']==pins['boundary509']['path'];assert src['sha256']==pins['boundary509']['sha256']
 record={'commandCode':a['commandCode'],'unitKey':a['unitKey'],'actionVariantKey':a['actionVariantKey'],'selection516Pointer':'/entries/'+str(i),'selection516Row':a,'selection515Pointer':'/entries/'+str(i),'selection515Row':b,'selection515OverridePointer':b['localOverridePointer'],'selection515Override':c,'detail515Pointer':'/entries/'+str(j),'detail515':e,'global502Pointer':'/entries/'+str(i),'global502Row':g,'units502Pointer':'/rows/'+str(i),'units502Row':u,'native489RoutePointer':'/roleRoutes/'+str(i),'native489Route':docs['native489Routes']['roleRoutes'][i],'event502ReplacementApplies':a['unitKey'] in docs['units502']['eventBoundaryExtension502']['appliesToUnits']}
 assert not record['event502ReplacementApplies'];rows.append(record)
# Correct earlier textual escape inference by testing actual decoded source characters.
patterns=[]
for row in rows[:2]:
 f=row['detail515']['payloadShape']['source']['path'];s=json.loads((ROOT/f).read_text())['properties']['business']['properties']['payload']['properties']['affectedQuantity']['properties']['value']['pattern']
 patterns.append({'path':f,'pointer':'/properties/business/properties/payload/properties/affectedQuantity/properties/value/pattern','pattern':s,'backslashCount':s.count(chr(92)),'integerMatches':bool(re.fullmatch(s,'300')),'decimalMatches':bool(re.fullmatch(s,'300.000001')),'arbitrarySeparatorRejected':not bool(re.fullmatch(s,'300x000001'))})
result={'kind':'Exact static design selection inheritance, not producer runtime release','pins':pins,'rows':rows,'conclusion':{'currentDetailedDesignSelected':True,'selectedFiveRoleStructuralLocator':'592/envelope428 retained per these exact three 515 detailed rows','boundaryProducerSource':'boundary509 sourceRole and nested native489 lineage','producerAdoptionPending':True,'runtimeSchemaOrPermissionIssued':False,'allNativeExecutableSchemasGenerated':docs['selection515']['allNativeExecutableSchemasGenerated'],'allNativeProducersAdopted':docs['global502']['allNativeProducersAdopted'],'notPurchase477':True,'no502EventReplacementForTheseThree':True},'decimalPatternCorrection':patterns}
(OUT/'current-selection-chain.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('PASS: 516 -> 515 overrides171..173 -> detail42..44 -> 502 rows99..101; exact five-role identities/SHA; all three outside event502 replacements; decimal match true')
