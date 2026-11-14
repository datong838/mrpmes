# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
E=Path(__file__).parent;run=E/sys.argv[1];d=json.loads((run/'完整原件.json').read_text());lock=json.loads((run/'完整运行依赖锁.json').read_text());base=run/'完整运行依赖';catPath=next(x['path'] for x in lock['files'] if x['path'].endswith('localEngineeringMethodRowCatalog.json'));cat=json.loads((base/catPath).read_text())['tables'];checks=[]
def check(name,ok):
 assert ok,name
 checks.append(name)
def sha(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
for f in lock['files']:check('dependency '+f['path'],hashlib.sha256((base/f['path']).read_bytes()).hexdigest()==f['sha256'])
reg=d['registry']['registry'];check('real registered publish contract',reg['commands']['publish']['command_code']=='local.engineering.method.publish');check('all six commands present',set(reg['commands'])=={'draft','revise','validate','submit','review','publish'})
policy=d['policyRead'];schemas={s['id']:s for s in policy['registry']['schemas']}
for n,r in enumerate(d['policyRecords']):
 op=r['command'].rsplit('.',1)[1];cmd=policy['registry']['commands'][op]
 for part,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
  schema=schemas[cmd[key]]['schema_document'];Draft202012Validator.check_schema(schema);check(str(n)+' full '+part,not list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(r[part])))
 check(str(n)+' request sha',sha(r['request'])==r['requestDigest']);check(str(n)+' receipt event',r['response']['receipt']['id']==r['event']['receiptId'] and r['response']['result']==r['event']['result'])
 for kind,en in r['rowImages'].items():
  table='business_rule_'+kind;row=json.loads(en['canonicalRowBytes']);check(str(n)+' exact '+table,set(row)=={x['name'] for x in cat[table]['columns']});check(str(n)+' model '+table,en['modelPointer']==cat[table]['modelPointer']);check(str(n)+' raw row '+table,hashlib.sha256(en['canonicalRowBytes'].encode()).hexdigest()==en['rowDigest'])
for kind,ruleKind in [('validation','quality'),('workflow','approval')]:
 rows=[r['response']['result']['revision'] for r in d['policyRecords'] if r['response']['result']['kind']==kind];check(kind+' actual lifecycle',[(r['row_version'],r['status']) for r in rows]==[('1','draft'),('2','validated'),('3','approved'),('4','released')]);p=policy['policies'][kind];definition=p['definition'];revision=p['revision'];check(kind+' full definitions and real FK',len(definition)==17 and len(revision)==20 and revision['definition_id']==definition['id'] and definition['rule_kind']==ruleKind);check(kind+' actual publish target',revision['parameter_payload']['targetCommandRevisionId']==reg['commands']['publish']['id']);check(kind+' independent actual approval',revision['approved_by']==p['review']['reviewerId']!=p['validation']['actorId']);check(kind+' explicit local adoption NULLs',definition['current_profile_adoption_id'] is None and definition['current_simulation_adoption_id'] is None and revision['profile_adoption_id'] is None and revision['simulation_adoption_id'] is None)
check('source actual count',d['source']['data']['unit']['row']['dimension']=='count' and d['source']['data']['unit']['row']['id']==d['methodInput']['samplePieceUom']['id']);check('source actual published SOP',d['source']['data']['sop']['record']['formal']['revision']['id']==d['methodInput']['sop']['id']);check('passed real source diagnostics',d['checked']['outcome']=='passed' and len(d['checked']['checks'])==5);check('blocked actual instrument changes outcome',d['failed']['outcome']=='failed' and d['staleSource']['consumptionDigest']!=d['source']['consumptionDigest']);check('no issued method/report claim',not any('validationReportId' in r['response']['result'] for r in d['policyRecords']))
out={'run':run.name,'passed':len(checks),'checks':checks,'scope':'actual153/154 policies and selected source diagnostics; no501 report/582/binding/conversion claim'};(run/'标准核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps({'run':run.name,'passed':len(checks),'dependencies':len(lock['files'])},ensure_ascii=False))
