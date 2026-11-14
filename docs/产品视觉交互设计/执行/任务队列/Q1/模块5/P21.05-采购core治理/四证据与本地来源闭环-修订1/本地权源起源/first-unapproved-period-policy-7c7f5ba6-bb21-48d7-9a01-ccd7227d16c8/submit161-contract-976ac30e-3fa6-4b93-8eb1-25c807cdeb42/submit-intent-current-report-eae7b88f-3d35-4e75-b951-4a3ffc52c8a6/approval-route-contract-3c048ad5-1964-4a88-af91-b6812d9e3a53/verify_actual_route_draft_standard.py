from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
D=Path(Path('/tmp/m5-approval-route-contract-dir').read_text().strip());S=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');d=json.loads((D/'actual-route-draft-originals.json').read_text());schema=json.loads((S/'corePurchaseSubmitApprovalRows.schema.json').read_text());cat=json.loads((S/'corePurchaseSubmitApprovalRowCatalog.json').read_text());v=Draft202012Validator(schema,format_checker=FormatChecker());rows=d['result']['rows'];n=0;fk=0
for table,values in rows.items():
 for row in values:
  errs=list(v.iter_errors({'namespace':cat['namespace'],'table':table,'row':row}));assert not errs,(table,[e.message for e in errs]);n+=1
  for key in cat['tables'][table]['definition'].get('foreign_keys',[]):
   if key['target'] not in rows:continue
   vals=[row[c] for c in key['columns']]
   if any(v is None for v in vals):continue
   assert len([r for r in rows[key['target']] if [r[c] for c in key['target_columns']]==vals])==1;fk+=1
p=d['result']['parameters'];assert p['reviewer']['userAccountId']==rows['approval_route_node'][0]['approver_user_id'];assert rows['business_rule_revision'][0]['parameter_payload']==p;assert rows['business_rule_revision'][0]['status']=='draft';assert rows['business_rule_revision'][0]['profile_adoption_id'] is None;assert rows['business_rule_revision'][0]['simulation_adoption_id'] is None;assert d['result']['routePublished'] is False;assert d['result']['businessApprovalProduced'] is False
out={'actualRowsStandard':n,'internalNonNullFK':fk,'actualReviewerNodeAndTypedParametersEqual':True,'raw154StillDraftUnapprovedUnreleased':True,'nativeProfileAdoptionAndSimulationAdoptionQualified':False,'externalParentsOrSQLQualified':False};(D/'actual-route-draft-standard.json').write_text(json.dumps(out,indent=2));(D/'verify_actual_route_draft_standard.py').write_text(Path('/tmp/m5-route-draft-standard.py').read_text());print(out)
