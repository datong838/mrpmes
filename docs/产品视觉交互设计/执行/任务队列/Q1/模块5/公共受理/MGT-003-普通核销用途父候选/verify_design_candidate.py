"""Grouped candidate design tests only, not a source collector or business writer."""
import json,copy,hashlib,functools,subprocess
from decimal import Decimal
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker,ValidationError,validators
P=Path(__file__).parent;R=next(x for x in P.parents if(x/'HANDOFF.md').exists());read=lambda n:json.loads((P/n).read_bytes())
files={x.name:json.loads(x.read_bytes())for x in P.glob('*.schema.json')};resources={s['$id']:s for s in files.values()};assert len(files)==7
for s in files.values():Draft202012Validator.check_schema(s)
@functools.lru_cache(None)
def ecma(pattern,value):
 r=subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node','--input-type=module','-e','let t="";for await(const c of process.stdin)t+=c;const [p,v]=JSON.parse(t);process.stdout.write(String(new RegExp(p,"u").test(v)));'],input=json.dumps([pattern,value]),text=True,capture_output=True,check=True).stdout;assert r in ['true','false'];return r=='true'
def pattern(v,p,x,s):
 if isinstance(x,str)and not ecma(p,x):yield ValidationError('original ECMA pattern false')
V=validators.extend(Draft202012Validator,{'pattern':pattern})
def expand(x,chain=()):
 if isinstance(x,list):return[expand(i,chain)for i in x]
 if not isinstance(x,dict):return x
 if '$ref'in x:
  assert set(x)=={'$ref'}and x['$ref']in resources and x['$ref']not in chain;return expand(resources[x['$ref']],chain+(x['$ref'],))
 return{k:expand(v,chain)for k,v in x.items()if k not in ['$id','$schema']}
def valid(n,x):return V(expand(files[n]),format_checker=FormatChecker()).is_valid(x)
groups={}
def ck(group,name,x):
 assert x,(group,name);groups.setdefault(group,[]).append({'name':name,'passed':True})
pins=read('source15-pins.json')
for key,pin in pins['sources'].items():ck('original-sources',key,hashlib.sha256((R/pin['path']).read_bytes()).hexdigest()==pin['sha256'])
root=json.loads((R/pins['root23EvidencePin']['path']).read_bytes());ck('original-sources','root23 evidence preserved and positive',len(root['checks'])==23 and all(x['passed']for x in root['checks'])and hashlib.sha256((R/pins['root23EvidencePin']['path']).read_bytes()).hexdigest()==pins['root23EvidencePin']['sha256'])
model=json.loads((R/pins['sources']['model']['path']).read_bytes());tables={t['name']:t for t in model['tables']};delta=read('161-model-delta.proposal.json');fk=delta['addForeignKey'];ck('model-delta','FK target exact existing5 unique',fk['target_columns']in tables[fk['target']]['unique'])
sourcecols={c['name']:c for c in tables['payment_use_event']['columns']};sourcecols['origin_allocation_id']=delta['addColumn'];targetcols={c['name']:c for c in tables['settlement_allocation']['columns']};ck('model-delta','five FK types exact',all(sourcecols[a]['type']==targetcols[b]['type']for a,b in zip(fk['columns'],fk['target_columns'])))
ck('model-delta','mirror/direct CHECK unchanged',delta['keepOtherChecksByteEquivalent']==tables['payment_use_event']['check_constraints'][1:]);ck('model-delta','no original model mutation',delta['migrationAndDDLExecuted']is False)
# Test-only UUID-shaped literals are not runtime instances/parents. No raw writes.
u=lambda n:'11111111-1111-4111-8111-'+format(n,'012x');h='a'*64
codes={'independent_persistence_fact':'OrdinaryPaymentPersistenceEvidence.local.1','complete_negative_coverage':'OrdinaryPurposeCompleteNegativeCoverage.local.1','current_predicate_capture':'OrdinaryPurposePredicateCaptureEvidence.local.1','approved_policy_and_scope':'OrdinaryPurposePolicyScopeEvidence.local.1','original_value_and_conversion':'OrdinaryPurposeOriginalValueEvidence.local.1','disjoint_component_partition':'OrdinaryPurposeDisjointPartitionEvidence.local.1'}
ref=lambda role:{'role':role,'schemaCode':codes[role],'schemaRevisionId':u(90),'documentRevisionId':u(91),'contentDigest':h}
allocation={}
for c in tables['settlement_allocation']['columns']:
 t=c['type'];allocation[c['name']]=None if c['nullable']else u(1)if t=='uuid'else'2026-10-27T00:00:00Z'if t=='timestamptz'else'2026-10-27'if t=='date'else'1'if t=='bigint'else'60.0000'if t=='numeric(20,4)'else'1.000000'if t=='numeric(20,6)'else'x'
allocation.update(id=u(2),payment_id=u(3),legal_entity_id=u(4),tenant_id=u(5),document_id=u(6),original_digest=h,payment_currency_code='CNY',document_currency_code='CNY',functional_currency_code='CNY',counterparty_kind='business_partner',partner_id=u(7),employee_id=None,payment_counterparty_line_id=None,exchange_mode='identity',exchange_rate='1.000000',effective_date_basis='source_value_date')
tuple_={'tenantId':u(5),'paymentId':u(3),'legalEntityId':u(4),'paymentCurrencyCode':'CNY'}
source={'sourceRevision':'OrdinaryAllocationPurposeSource.local.1','paymentTuple':tuple_,'origin':{'kind':'ordinary_allocation','originAllocationId':u(2),'originOriginalDigest':h,'independentPersistenceEvidence':ref('independent_persistence_fact')},'existingOriginalAllocation':allocation,'components':[{'economicSourceNamespace':'ordinary-payment-persistence.local.1','sourceStableKey':'TEST-ONLY-ECONOMIC-SOURCE','originComponentKey':'real-component-required','economicUseKey':'TEST-ONLY-NOT-REGISTERED','amountPayment':'60.0000','persistenceMeaning':'economic_use_survives_allocation_reversal','financialDocumentId':u(6),'independentEvidence':ref('independent_persistence_fact')}],'independentSourcePartition':ref('disjoint_component_partition'),'currentPolicyAndScope':ref('approved_policy_and_scope'),'readViewId':'test-only-read-view','sourceManifestDigest':h}
def tuple_and_parent(s):
 a=s['existingOriginalAllocation'];t=s['paymentTuple'];equal=lambda x,y:isinstance(x,str)and isinstance(y,str)and x.lower()==y.lower()
 return a['reversal_of_id']is None and Decimal(a['payment_amount'])>0 and Decimal(a['allocated_amount'])>0 and all(equal(a[k],t[v])for k,v in [('tenant_id','tenantId'),('payment_id','paymentId'),('legal_entity_id','legalEntityId')])and a['payment_currency_code']==t['paymentCurrencyCode']and equal(a['id'],s['origin']['originAllocationId'])and a['original_digest']==s['origin']['originOriginalDigest']and len({c['originComponentKey']for c in s['components']})==len(s['components']) and len({c['economicUseKey']for c in s['components']})==len(s['components']) and sum(Decimal(c['amountPayment'])for c in s['components'])<=Decimal(a['payment_amount']) and all(equal(c['financialDocumentId'],a['document_id'])and 0<Decimal(c['amountPayment'])<=Decimal(a['payment_amount'])for c in s['components'])
ck('schema-cases','seven candidate meta schemas checked',True);ck('schema-cases','typed source positive structure only',valid('ordinary-source.local.schema.json',source)and tuple_and_parent(source))
for label,edit in [('missing real allocation',lambda x:x.pop('existingOriginalAllocation')),('future/free parent field',lambda x:x['origin'].update(futureAllocationId=u(99))),('fake trade parent',lambda x:x['origin'].update(tradeSettlementId=u(99))),('wrong evidence role',lambda x:x['origin']['independentPersistenceEvidence'].update(role='approved_policy_and_scope')),('reversal as immutable origin',lambda x:x['existingOriginalAllocation'].update(reversal_of_id=u(99))),('payroll batch not ordinary parent',lambda x:x['existingOriginalAllocation'].update(counterparty_kind='payroll_batch')),('employee cannot fake BP with missing successful line',lambda x:x['existingOriginalAllocation'].update(counterparty_kind='employee',partner_id=None,employee_id=u(77),payment_counterparty_line_id=None)),('float amount',lambda x:x['components'][0].update(amountPayment=60.0))]:
 x=copy.deepcopy(source);edit(x);ck('schema-cases',label,not valid('ordinary-source.local.schema.json',x))
x=copy.deepcopy(source);x['existingOriginalAllocation'].update(counterparty_kind='employee',partner_id=None,employee_id=u(77),payment_counterparty_line_id=u(78));ck('schema-cases','employee ordinary real line shape preserved without deriving purpose branch',valid('ordinary-source.local.schema.json',x))
for label,edit in [('wrong payment',lambda x:x['existingOriginalAllocation'].update(payment_id=u(98))),('wrong legal',lambda x:x['existingOriginalAllocation'].update(legal_entity_id=u(98))),('wrong currency',lambda x:x['existingOriginalAllocation'].update(payment_currency_code='USD')),('currency is not UUID case-normalized',lambda x:x['existingOriginalAllocation'].update(payment_currency_code='cny')),('wrong original digest',lambda x:x['origin'].update(originOriginalDigest='b'*64)),('zero independent purpose',lambda x:x['components'][0].update(amountPayment='0.0000'))]:
 x=copy.deepcopy(source);edit(x);ck('semantic-proposals',label+' cannot rely on shape',not tuple_and_parent(x))
# Four-way evidence logic is a pure design truth table, not a live classification API.
def classification(e):
 if not e.get('coverageComplete')or e.get('evidenceUnknown')or e.get('sameComponentConflict'):return'unknown_or_unprovable'
 if e.get('tradeBillVerified'):return'existing_trade_bill'
 if e.get('absenceVerified'):return'complete_no_independent_purpose'
 if e.get('ordinaryPersistenceVerified')and e.get('realOriginalAllocation')and e.get('typedParentAdopted'):return'ordinary_persistent_existing_allocation'
 return'unknown_or_unprovable'
for party in ['employee','business_partner']:
 for name,extra,want in [('existing origin',{'tradeBillVerified':True},'existing_trade_bill'),('complete negative',{'absenceVerified':True},'complete_no_independent_purpose'),('ordinary persistent existing parent',{'ordinaryPersistenceVerified':True,'realOriginalAllocation':True,'typedParentAdopted':True},'ordinary_persistent_existing_allocation'),('no allocation first-birth gap',{'ordinaryPersistenceVerified':True},'unknown_or_unprovable'),('empty page only',{},'unknown_or_unprovable'),('real parent but candidate not adopted',{'ordinaryPersistenceVerified':True,'realOriginalAllocation':True},'unknown_or_unprovable')]:
  ck('four-branch-design',party+' '+name,classification({'party':party,'coverageComplete':True,**extra})==want)
x=copy.deepcopy(source);x['components'].append(copy.deepcopy(x['components'][0]));ck('semantic-proposals','duplicate components cannot duplicate direct budget',not tuple_and_parent(x))
x=copy.deepcopy(source);other=copy.deepcopy(x['components'][0]);other.update(originComponentKey='other',economicUseKey='other');x['components'].append(other);ck('semantic-proposals','sum of disjoint source components bounded by existing original allocation in v1',not tuple_and_parent(x))
ck('four-branch-design','absence without complete evidence stays unknown',classification({'absenceVerified':True})=='unknown_or_unprovable')
# Full negatives must enumerate ALL exact predicates once and counts match branch status.
pred=read('collector-write-set.candidate.json')['sourcePredicatesRequired'];negative={'paymentTuple':tuple_,'readViewId':'same-test-view','absenceClaim':'no_independent_persistent_economic_purpose','independentAbsenceEvidence':ref('complete_negative_coverage'),'predicateCaptures':[{'predicateCode':p,'status':'complete_nonempty'if p in ['payment_root_and_stable_success_lines','all_net_allocations_and_reversals','all_payroll_and_other_real_consumers','policy_scope_iam_period_and_current_approval']else'complete_empty','actualCount':'1'if p in ['payment_root_and_stable_success_lines','all_net_allocations_and_reversals','all_payroll_and_other_real_consumers','policy_scope_iam_period_and_current_approval']else'0','evidence':ref('current_predicate_capture'),'notApplicablePolicyEvidence':None}for p in pred],'sourceManifestDigest':h}
def complete_negative(n):
 ps=n['predicateCaptures'];return len({p['predicateCode']for p in ps})==len(pred)and set(p['predicateCode']for p in ps)==set(pred)and all(p['status']=='complete_nonempty'and p['actualCount']is not None and int(p['actualCount'])>0 for p in ps if p['predicateCode']in['payment_root_and_stable_success_lines','policy_scope_iam_period_and_current_approval'])and all(p['status']in['complete_empty','complete_nonempty','not_applicable']and p['actualCount']is not None and (p['status']!='complete_empty'or p['actualCount']=='0')and(p['status']!='complete_nonempty'or int(p['actualCount'])>0)and(p['status']!='not_applicable'or p['actualCount']=='0'and p['notApplicablePolicyEvidence']is not None)for p in ps)
ck('negative-coverage','full negative structure + exact predicates',valid('complete-negative-coverage.local.schema.json',negative)and complete_negative(negative))
for name,edit in [('duplicate predicate',lambda x:x['predicateCaptures'].__setitem__(0,copy.deepcopy(x['predicateCaptures'][1]))),('unavailable',lambda x:x['predicateCaptures'][0].update(status='unavailable')),('unknown count not0',lambda x:x['predicateCaptures'][0].update(actualCount=None)),('nonempty disguised zero',lambda x:x['predicateCaptures'][2].update(actualCount='1'))]:
 x=copy.deepcopy(negative);edit(x);ck('negative-coverage',name,not complete_negative(x))
change={'economicUseKey':'TEST-COMP-A','originComponentKey':'TEST-A','existingScopeId':u(100),'expectedScopeVersion':'4','previousEventId':u(101),'immutableOriginAllocationId':u(2),'allocationMode':'direct_use','amountPayment':'30.0000','mirrorSettlementAllocationId':None,'sourceEventKey':'TEST-ONLY-EVENT'}
plan={'consumerRevision':'OrdinaryAllocationPurposeConsumer.local.1','paymentTuple':tuple_,'priorPurposeSetEvidence':ref('current_predicate_capture'),'sourcePartition':source,'changes':[change],'remainingMirrorsAfterEvidence':ref('current_predicate_capture'),'disjointnessAndConservationEvidence':ref('disjoint_component_partition'),'closureCompleteness':'incomplete'}
ck('plan-shape','direct keeps immutable origin while mirror link null, remains incomplete',valid('ordinary-reconciliation-plan.local.schema.json',plan))
x=copy.deepcopy(plan);x['changes'][0]['mirrorSettlementAllocationId']=u(2);ck('plan-shape','cannot reuse immutable origin as direct mirror link',not valid('ordinary-reconciliation-plan.local.schema.json',x))
x=copy.deepcopy(plan);x['changes'][0].update(allocationMode='settlement_mirror',mirrorSettlementAllocationId=u(2));ck('plan-shape','mirror requires actual original ID separately',valid('ordinary-reconciliation-plan.local.schema.json',x))
x['changes'][0]['mirrorSettlementAllocationId']=None;ck('plan-shape','mirror missing link rejected',not valid('ordinary-reconciliation-plan.local.schema.json',x))
x=copy.deepcopy(plan);x['changes'][0].update(existingScopeId=None);ck('plan-shape','new scope cannot pretend old head/version',not valid('ordinary-reconciliation-plan.local.schema.json',x))
x=copy.deepcopy(plan);x['changes'][0].update(allocationMode='withdrawn');ck('plan-shape','withdrawn cannot carry positive amount',not valid('ordinary-reconciliation-plan.local.schema.json',x))
x=copy.deepcopy(negative);x['predicateCaptures'][3].update(status='not_applicable',notApplicablePolicyEvidence=ref('approved_policy_and_scope'));ck('negative-coverage','NA requires explicit policy not absence guess',valid('complete-negative-coverage.local.schema.json',x)and complete_negative(x))
x['predicateCaptures'][3]['notApplicablePolicyEvidence']=None;ck('negative-coverage','NA missing policy rejected',not valid('complete-negative-coverage.local.schema.json',x))
x=copy.deepcopy(negative);x['predicateCaptures'][0].update(status='complete_empty',actualCount='0');ck('negative-coverage','payment root cannot be empty to assert absence',not valid('complete-negative-coverage.local.schema.json',x)and not complete_negative(x))
D=Decimal;budget=lambda net,direct,wage:D('100')-D(net)-D(direct)-D(wage)
ck('conservation','original 100-60-30 =10',budget('60','0','30')==D('10'));ck('conservation','persistent cancel30 => net30/direct30/wage30 =10',budget('30','30','30')==D('10'));ck('conservation','deleting real direct would wrong release30',budget('30','0','30')==D('40'));ck('conservation','full negative separate case residual40 not cash',budget('30','0','30')==D('40'));unknownBudget=None;ck('conservation','unknown never filled0',unknownBudget is None)
report={'scope':'source/Schema/model proposal and pure hypothetical truth tables/Decimal self-review, not real instance/collector/writer/permission/SQL or Q5 fixture adjudication','groups':groups,'counts':{k:len(v)for k,v in groups.items()},'publicUnit':None,'publicAV':None,'adopted':False,'actualInstancesCreated':False,'actualWriteAuthorized':False,'unknownBudget':None}
(P/'分组自审与有限场景.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report['counts'],ensure_ascii=False))
