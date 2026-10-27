"""Deterministic candidate author registrations only; never changes selected sources."""
import argparse,copy,hashlib,json
from pathlib import Path
P=Path(__file__).parent;R=next(p for p in P.parents if(p/'HANDOFF.md').is_file())
MODEL='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
BASE='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
BPATH=BASE+'purchase475/contracts/twenty-one-business-and-result.bundle.schema.json'
SPATH=BASE+'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
DECISION='docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5采购正文T设计/正文注册候选制作与摘要前像裁定.md'
EXPECTED={MODEL:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',BPATH:'014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc',SPATH:'85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee'}
IDS=[('create','purchase.request.createDraft','UNIT515-f431da9ad1840f6387e1d3bb','AV458-049e95d0a3755c9f0069'),('revise','purchase.request.reviseDraft','UNIT515-8b90c72aaf382a7fb7512235','AV458-c02a25b13c904d7efc97'),('submit','purchase.submitRequestDraft','UNIT515-b8010562e574f88f23666243','AV458-87af8b134681142b35dc')]
DIALECT='https://json-schema.org/draft/2020-12/schema';AUTHOR='Q1-PURCHASE-AUTHOR.local.1';PROFILE='q1.purchase.author.canonical.local.1'
def digest(raw):return hashlib.sha256(raw).hexdigest()
def canonical_schema(value):
 if value is None:return 'null'
 if type(value)is bool:return 'true'if value else'false'
 if type(value)is int:
  assert abs(value)<=9007199254740991;return str(value)
 if type(value)is str:return json.dumps(value,ensure_ascii=False,separators=(',',':'))
 if type(value)is list:return '['+','.join(canonical_schema(x)for x in value)+']'
 assert type(value)is dict
 return '{'+','.join(canonical_schema(k)+':'+canonical_schema(value[k])for k in sorted(value,key=lambda k:k.encode('utf-16-be')))+'}'
def obj(props):return {'type':'object','additionalProperties':False,'properties':props,'required':list(props)}
def schema(code,body):return {'$schema':DIALECT,'$id':'urn:mrpmes:local-candidate:'+code,'title':code,'$comment':'New local candidate only; no issued Schema UUID, selected writer, IAM or final compatibility implied.',**copy.deepcopy(body)}
def build():
 sources={};docs={}
 for path,expected in EXPECTED.items():
  raw=(R/path).read_bytes();assert digest(raw)==expected,(path,digest(raw));docs[path]=json.loads(raw);sources[path]=expected
 sources[DECISION]=digest((R/DECISION).read_bytes());model=docs[MODEL];bundle=docs[BPATH];selected=docs[SPATH]
 out={};entries={}
 for i,(action,command,unit,av) in enumerate(IDS):
  row=selected['entries'][134+i];assert(row['commandCode'],row['unitKey'],row['actionVariantKey'])==(command,unit,av)
  B=copy.deepcopy(bundle['$defs']['business.'+av]);assert '$ref'not in json.dumps(B)
  entries[action]={'identity':{'command':command,'unit':unit,'av':av},'selectionPin':{'path':SPATH,'sha256':sources[SPATH],'pointer':'/entries/'+str(134+i)},'businessPin':{'path':BPATH,'sha256':sources[BPATH],'pointer':'/$defs/business.'+av},'B':B}
 pure=entries['create']['B']['properties']['payload'];line=pure['properties']['lines']['items']
 out['body.source475.schema.json']=schema('PurchaseRequestDraftBody.Source475.local.1',pure)
 out['line.source475.schema.json']=schema('PurchaseRequestDraftLine.Source475.local.1',line)
 local_line=copy.deepcopy(line);local_line['properties']['clientLineKey']['maxLength']=128;local_line['properties']['clientLineKey']['pattern']='^[^\\u0000]*$'
 out['line.local.schema.json']=schema('PurchaseRequestDraftLine.local.1',local_line)
 local_body=copy.deepcopy(pure);local_body['properties']['lines']['items']={'$ref':out['line.local.schema.json']['$id']}
 out['body.local.schema.json']=schema('PurchaseRequestDraftBody.local.1',local_body)
 for action in ['create','revise']:
  B=copy.deepcopy(entries[action]['B']);B['properties']['payload']['properties']['lines']['items']={'$ref':out['line.local.schema.json']['$id']}
  req=obj({'authorRevision':{'const':AUTHOR},'action':{'const':action},'business':B})
  out[action+'.local.request.schema.json']=schema('PurchaseRequestDraftAuthor.'+action+'.local.1',req)
  result=obj({'authorRevision':{'const':AUTHOR},'action':{'const':action},'effect':{'const':'proposal-only-not-executed'},'currentDraftId':{'type':['string','null'],'format':'uuid'},'newRevisionId':{'type':'null'},'newFixedContentDigest':{'type':['string','null'],'pattern':'^[0-9a-f]{64}$'},'sourceState':{'enum':['incomplete','ready-for-root-review']}})
  out[action+'.local.result.schema.json']=schema('PurchaseRequestDraftAuthor.'+action+'.Result.local.1',result)
 schemas=[]
 for name,value in list(out.items()):
  raw=(json.dumps(value,ensure_ascii=False,indent=2)+'\n').encode();schemas.append({'file':name,'code':value['title'],'uri':value['$id'],'sourceFileSha256':digest(raw),'schemaDigest':digest(canonical_schema(value).encode()),'bytesLength':len(raw),'registrationStatus':'candidate-not-issued','actualSchemaId':None})
 rules=[('site','site','cas','B.payload.site.expectedVersion'),('item','item','cas','B.payload.lines[].item.expectedVersion'),('productionOrder','production_order','cas','B.payload.lines[].productionOrder.expectedVersion'),('requestedSupplier','business_partner','cas','B.payload.lines[].requestedSupplier.expectedVersion'),('quantityUom','uom','cas','trusted same-frame uom.row_version; not in B'),('requestedPriceUom','uom','cas','trusted same-frame uom.row_version; not in B'),('draftPolicyRevision','business_rule_revision','immutable_identity','NULL only after actual immutable identity and registry verified')]
 reference_plan=[{'role':role,'targetKindCandidate':kind,'referenceModeCandidate':mode,'expectedVersionSource':source,'actualRegisteredMode':False,'resolvedSubjectId':None}for role,kind,mode,source in rules]
 tables={t['name']:(i,t)for i,t in enumerate(model['tables'])}
 names=['contract_schema_revision','contract_command_revision','domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference','business_subject','draft_reference_kind_mode','business_partner']
 out['161注册草稿与供方准确原表.json']={'source':{'path':MODEL,'sha256':sources[MODEL]},'tables':[{'pointer':'/tables/'+str(tables[n][0]),'definition':tables[n][1]}for n in names]}
 old58=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/161准确治理与业务原表.json';old= json.loads(old58.read_bytes());old_names=sorted(x['definition']['name']for x in old['tables']);assert 'business_partner'not in old_names
 out['source59.local.2.candidate.json']={'code':'Q1-PURCHASE-SOURCE-ROWS.local.2','adopted':False,'old58Pin':{'path':str(old58.relative_to(R)),'sha256':digest(old58.read_bytes())},'previousTableNames':old_names,'candidateTableNames':sorted(old_names+['business_partner']),'delta':[{'table':'business_partner','pointer':'/tables/13','definition':tables['business_partner'][1]}],'old58CodeOrCatalogModified':False,'supplierQualificationChain':{'facts':['business_partner.tenant_id/id/row_version','business_partner.supplier_enabled=true','business_partner.status=active'],'notSufficientFor':['current scope and IAM','draft/business validation policy eligibility','applicable supplier restrictions and exceptions','independent currency/current commercial policy'],'ordinaryProcurementNotAssumed':['operator_qualification','supplier_agreement_revision as universal procurement qualification'],'unresolved':'No dedicated supplier_qualification table found by model name scan; actual qualification policy predicates and issuer/ACL remain incomplete'}}
 out['candidate-registry.json']={'authorRevision':AUTHOR,'codecProfile':PROFILE,'adopted':False,'runtimeRegistered':False,'publicAuthorIssuance':'outside-selected-public-author-issuance','actualRowsCreated':False,'actualCommandRevisionIds':None,'schemas':schemas,'applicableExistingIdentities':[{k:v for k,v in e.items()if k!='B'}for e in entries.values()],'bodySchemaRegistrationProposal':{'table':'contract_schema_revision','id':'unallocated-not-a-raw-row','schema_code':'PurchaseRequestDraftBody.local.1','dialect':'json-schema-2020-12','schema_documentFile':'body.local.schema.json','schema_digest':'schemaDigest: canonical schema_document UTF8 SHA; sourceFileSha256 kept separately, publisher manifest not issued','validation_status':'not set: no registered row'},'lineSchemaRegistrationProposal':{'table':'contract_schema_revision','id':'unallocated-not-a-raw-row','schema_code':'PurchaseRequestDraftLine.local.1','schema_documentFile':'line.local.schema.json'},'commandRegistrationProposal':{'table':'contract_command_revision','newLocalAuthorRevision':AUTHOR,'createRequestFile':'create.local.request.schema.json','reviseRequestFile':'revise.local.request.schema.json','source475RequestUnchanged':True,'responseEventTransportExecutionAndPublisherManifest':'must be registered separately before writer use; not synthesized from old R'},'sourceGuardBindingCandidates':{'source':'single owner fixed raw frame: current draft+revision+all line/reference and actual reference targets plus registered policies/Schema/permissions; no caller complete/SQL/rows accepted','guard':['create only independent new same-tenant root; no old draft duplication','revise draft/CAS/currentRevision/old fixedContentDigest all from same private frame; editable/no freeze and current IAM required','new fixedContentDigest requires real typed source resolution/complete Scope; if pending leave null and incomplete','complete replacement removes old omitted optional fields/lines from new revision only; never overwrite history','frame captured before await; original idempotency B/L private, P1 resolution cannot clear P2 or overwrite newer head','Schema/command/line/reference all same tenant/revision; no provisional UUID to bypass FK','submit is not author and never generates T'], 'bindings':'new candidate target mappings/source/guard/transport/execution not registered; original477/485 selection remains unchanged'},'referencePlan':reference_plan,'noRuntimeAuthorization':True}
 out['codec-preimages.json']={'authorRevision':AUTHOR,'profile':PROFILE,'canonicalCodec':'q1.purchase.core.canonical.1','byteEnvelope':{'codec':'q1.purchase.core.canonical.1','role':'<registered role>','projection':{'profile':PROFILE,'value':'<role projection>'}},'canonicalRules':['UTF8 no BOM; key order UTF16 code unit via ordinary JS sort; no locale/no Unicode normalization','array original order; no implicit set sort; references fixed T traversal order','quantity/money/version decimal strings; JSON numbers only safe integer tokens; reject -0/exponent/fraction tokens','NULL/missing/false/empty remain distinct; duplicate JSON keys/nonJSON/lone surrogate/unsupported descriptors rejected','no raw row UUID, receipt/report/binding, generated time or current write outcome in content preimage'], 'roles':{'B':'{identity,originalBusiness:B}; local audit only, not original475/477 hash','L':'{authorRevision,action,identity,idempotencyKey,originalBusiness:B}; new local envelope, not original477 L','T':'complete pure T body; revise old observation omitted','line':'{lineSchema:{code,digest},clientLineKey,lineKind:flat,linePayload}; line order outside payload preserved by content.lines','reference':'array of resolved logical typed references {path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion}; no raw subject/row IDs','content':'{schemaPins:{bodyCode,bodyDigest,lineCode,lineDigest},tenantId,legalEntityId,businessDate,T,lines:[line role projections in T order],references:[resolved logical refs in fixed traversal order]}','scope':'{tenantId,legalEntityId,site,purposeCode,fieldPurposeContextDigest,authorizationContextDigest}; all inputs from actual trusted frame'},'revisionContentDigestDecision':'Different from pure T digest; only after adoption/real references the content-role digest may map to domain_draft_revision.content_digest. Unresolved obligation audit hash cannot fill it.','reviseObservation':'B.payload.contentDigest observes OLD fixed content digest; verify same draft+CAS+currentRevision+current source frame; never substitute new T/content digest','compatibility':'No claim of original475/477/485 canonical/hash equivalence; historical raw B/L and receipts not reinterpreted'}
 # V1 logical references are closed and narrow; raw reference rows require separate resolution.
 version=copy.deepcopy(pure['properties']['site']['properties']['expectedVersion']);uuid={'type':'string','format':'uuid'};hashschema={'type':'string','pattern':'^[0-9a-f]{64}$'}
 common={'path':{'type':'string','minLength':1,'pattern':'^/'},'lineKey':{'oneOf':[{'type':'string','minLength':1,'maxLength':128},{'type':'null'}]},'role':{'enum':[x[0]for x in rules]},'targetKind':{'enum':sorted(set(x[1]for x in rules))},'referenceMode':{'enum':['cas','immutable_identity']},'objectId':uuid,'expectedVersion':{'oneOf':[version,{'type':'null'}]}}
 refschema=obj(common);refschema['allOf']=[]
 for role,kind,mode,_ in rules:
  branch={'targetKind':{'const':kind},'referenceMode':{'const':mode},'expectedVersion':version if mode=='cas'else{'type':'null'}}
  if role in ['site','draftPolicyRevision']:branch.update(path={'const':'/site'if role=='site'else'/draftPolicyRevisionId'},lineKey={'type':'null'})
  else:
   suffix={'item':'item','productionOrder':'productionOrder','requestedSupplier':'requestedSupplier','quantityUom':'quantity/uomId','requestedPriceUom':'requestedPriceUomId'}[role]
   branch.update(path={'type':'string','pattern':'^/lines/(?:0|[1-9][0-9]*)/'+suffix+'$'},lineKey={'type':'string','minLength':1,'maxLength':128,'pattern':'^[^\\u0000]*$'})
  refschema['allOf'].append({'if':{'properties':{'role':{'const':role}},'required':['role']},'then':{'properties':branch}})
 out['logical-reference.local.schema.json']=schema('PurchaseRequestDraftLogicalReference.local.1',refschema)
 out['logical-reference-set.local.schema.json']=schema('PurchaseRequestDraftLogicalReferenceSet.local.1',{'type':'array','items':{'$ref':out['logical-reference.local.schema.json']['$id']},'minItems':2,'maxItems':10002,'uniqueItems':True})
 out['old-observation-frame.local.schema.json']=schema('PurchaseRequestDraftOldObservation.local.1',obj({'draftId':uuid,'expectedVersion':version,'currentRevisionId':uuid,'fixedContentDigest':hashschema}))
 out['candidate-scope.local.schema.json']=schema('PurchaseRequestDraftScopeCandidate.local.1',obj({'tenantId':uuid,'legalEntityId':uuid,'site':copy.deepcopy(pure['properties']['site']),'purposeCode':{'type':'string','minLength':1},'fieldPurposeContextDigest':hashschema,'authorizationContextDigest':hashschema}))
 out['candidate-registry.json']['referenceV1Restrictions']={'allowedModes':['cas','immutable_identity'],'contentMode':'not in v1; needs separately adopted three-mode schema with contentSchemaRevisionId+contentDigest','scopeDigest':None,'candidateScopeDigestOnly':True,'actualAuthorityProven':False,'governingPolicy':'must be independent previously governed source, never current pending draft self-signing'}
 out['candidate-registry.json']['schemas']=[{'file':name,'code':value['title'],'uri':value['$id'],'sourceFileSha256':digest((json.dumps(value,ensure_ascii=False,indent=2)+'\n').encode()),'schemaDigest':digest(canonical_schema(value).encode()),'registrationStatus':'candidate-not-issued','actualSchemaId':None}for name,value in out.items()if name.endswith('.schema.json')]
 out['compatibility-differences.json']={'revision':AUTHOR,'whole475Compatible':False,'originalSelectedFilesModified':False,'differences':[
  {'area':'request','old':'original475 B and original477 L remain exact history','new':'new local authorRevision/action/business wrapper, no retroactive reinterpretation'},
  {'area':'line-key','old':'475 original permits max2000 Unicode codepoints','new':'local body/line explicit max128 and reject NUL; no truncation/hash substitute; original valid old body preserved'},
  {'area':'revise observation','old':'94/475 old/new contentDigest preimage insufficiently explicit in reviewed original sources','new':'this revision chooses old fixedContentDigest from same draft/CAS/currentRevision/private source frame; never new digest'},
  {'area':'T','old':'no issued exact T Schema established by extraction','new':'independently named pending body/line candidates; create full payload, revise removes only draft/contentDigest'},
  {'area':'digest','old':'original475/477/485 hash semantics not proven equivalent','new':'new role-domain author profile with pureT vs fixedContent distinct and actualScopeDigest null'},
  {'area':'supplier source','old':'old58 raw catalog excludes business_partner','new':'independent59 local.2 proposal adds table13 and pending qualification chain; old58 untouched'},
  {'area':'reference','old':'body parser references are unresolved obligations, not raw rows','new':'v1 closed CAS/immutable identity logical references; UOM current version from real reader, policy independent immutable source; all kind/mode issuance pending'},
  {'area':'registration/result','old':'existing475/477 B/R and selected command/schema IDs unchanged','new':'candidate registration proposal only; no UUID allocation/writer/receipt/report or actual registered row'},
 ]}
 out['exact-original-B-pins.json']={'entries':entries,'sourcePins':[{'path':path,'sha256':sha}for path,sha in sources.items()]}
 return out

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');args=parser.parse_args();out=build()
 for name,value in out.items():
  text=json.dumps(value,ensure_ascii=False,indent=2)+'\n';target=P/name
  if args.check:assert target.is_file()and target.read_text()==text,('candidate differs',name)
  else:target.write_text(text)
 print(json.dumps({'mode':'check'if args.check else'generate','files':len(out),'schemas':sum(name.endswith('.schema.json')for name in out),'adopted':False,'runtimeRows':False}))
if __name__=='__main__':main()
