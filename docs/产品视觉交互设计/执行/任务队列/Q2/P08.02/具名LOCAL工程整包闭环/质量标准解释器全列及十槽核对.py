import json,pathlib,hashlib
from jsonschema import Draft202012Validator,FormatChecker
q=pathlib.Path(__file__).resolve().parent
root=q.parents[6]
assert (root/'docs/project-memory').exists(),root
s=root/'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle'
d=json.loads((q/'同父质量真实原件首跑.json').read_text());c=json.loads((s/'localEngineeringQualityBodySchema.json').read_text());idx=json.loads((q/'独立准确读源索引.json').read_text());checks={}
for name,sch,v in [('body',c['schema'],d['candidate']),('result',c['resultSchema'],d['quality']['response']['result']),('memberTenSlots',idx['fullMemberSchemas']['items']['oneOf'][-1],d['quality']['member'])]:
 errors=[str(e) for e in Draft202012Validator(sch,format_checker=FormatChecker()).iter_errors(v)];assert not errors,(name,errors);checks[name]=True
catalog=json.loads((s/'localEngineeringRowCatalog.json').read_text())['tables'];r=d['quality'];rows=[('domain_draft',r['draft']),('domain_draft_revision',r['revision'])]+[('domain_draft_line',x)for x in r['allLines']]+[('domain_draft_reference',x)for x in r['allReferences']]+[('business_subject',x)for x in r['subjects']]+[('contract_schema_revision',x)for x in r['registryRows']]+[('contract_command_revision',r['sourceCommandRevision'])]
canonical=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
for table,row in rows:assert set(row)=={x['name'] for x in catalog[table]['columns']},table
member=r['member'];envelopes=[member[x]for x in ['sourceCommandRevision','sourceSchemaRevision','draft','revision']]+member['allLines']+member['allReferences']
for env in envelopes:
 body=json.loads(env['canonicalRowBytes']);assert canonical(body)==env['canonicalRowBytes'];assert hashlib.sha256(env['canonicalRowBytes'].encode()).hexdigest()==env['rowDigest'];assert set(body)=={x['name'] for x in catalog[env['table']]['columns']}
for material in d['materials']:
 assert material['review']['authorId']!=material['review']['reviewerId'];assert material['issuance']['reviewId']==material['review']['id'];assert hashlib.sha256(canonical(material['body']).encode()).hexdigest()==material['contentDigest']
checks.update(allPhysicalRowsCompleteColumns=len(rows),allEnvelopesCanonicalAndHash=len(envelopes),actualIndependentMaterialBirths=len(d['materials']),sourceStillIncomplete=member['sourceState']=='incomplete')
(q/'质量标准解释器全列及十槽核对.json').write_text(json.dumps({'checks':checks,'scope':'body/result and ten-slot shape plus canonical full-column LOCAL rows; not full source admission or whole engineering bundle completion'},ensure_ascii=False,indent=2));print(json.dumps(checks))
