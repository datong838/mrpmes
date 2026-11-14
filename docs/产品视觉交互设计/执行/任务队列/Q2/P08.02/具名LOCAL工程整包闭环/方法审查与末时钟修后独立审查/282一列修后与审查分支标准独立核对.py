from pathlib import Path
import json,gzip,hashlib
from jsonschema import Draft202012Validator,FormatChecker
root=Path.cwd();E=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/方法审查与末时钟修后独立审查';old=Path((E/'当前目录.txt').read_text());new=Path((E/'282正文组合FK修后/当前目录.txt').read_text());catalog=json.loads((old/'完整运行依赖/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodRowCatalog.json').read_text())['tables'];canon=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True);sha=lambda x:hashlib.sha256(canon(x).encode()).hexdigest()
def verify(r,bindingExpected):
 h=r['head'];reg=r['registry'];schemas={s['id']:s for s in reg['schemas']};n=0
 for part in ['request','response','event']:Draft202012Validator(schemas[reg['commands']['review'][part+'_schema_id']]['schema_document'],format_checker=FormatChecker()).validate(r[part]);n+=1
 assert r['requestDigest']==sha(r['request'])==r['receiptRow']['payload_digest'];assert r['response']['receipt']['id']==r['event']['receiptId']==r['receiptRow']['id'];assert r['response']['result']['draft']['state']==h['draft']['state'];n+=3
 for table,row in [('approval_instance',h['approval']),('approval_step',h['step']),('command_receipt',r['receiptRow'])]:
  assert set(row)==set(c['name'] for c in catalog[table]['columns']);assert any(x['table']==table and x['canonicalRowBytes']==canon(row) and x['rowDigest']==sha(row) for x in r['encodedRows']) or table=='approval_step' and h['review']['decision']=='return';n+=2
 assert h['approval']['subject_id']==h['subject']['id'] and h['subject']['object_id']==h['draft']['id'] and h['subject']['subject_kind']=='domain_draft';assert h['step']['instance_id']==h['approval']['id'];assert h['step']['assignee_id']==r['request']['actorId']==reg['manifest']['roles']['reviewer'] and h['step']['assignee_id']!=h['approval']['requester_id'];assert h['step']['subject_row_version']=='2';n+=4
 if not bindingExpected:
  assert h['approvalBinding'] is None
  if h['review']['decision']=='return':assert h['draft']['state']=='draft' and h['approval']['status']=='cancelled' and h['step']['decision']=='pending' and h['step']['row_version']=='1' and h['step']['comment'] is None and h['step']['decided_at'] is None
  else:assert h['draft']['state']=='rejected' and h['approval']['status']=='rejected' and h['step']['decision']=='rejected' and h['step']['row_version']=='2'
  return {'relations':n+2,'binding':False}
 b=h['approvalBinding'];assert set(b)==set(c['name'] for c in catalog['approval_command_binding']['columns']);assert b['starts_at']<b['expires_at']<=h['validation']['report']['expires_at'];assert b['state']=='active' and int(b['lifecycle_version'])>0 and b['validation_outcome']=='passed';assert h['approval']['payload_digest']==sha(h['publishIntent']);n+=4
 rows={'approval_instance':[h['approval']],'contract_command_revision':list(reg['commands'].values()),'domain_draft_revision':[h['revision']],'draft_dependency_snapshot':[h['validation']['snapshot']],'draft_validation_report':[h['validation']['report']]};fks=[]
 for i,fk in enumerate(catalog['approval_command_binding']['foreign_keys']):
  if fk['target'] in ['tenant','user_account']:continue
  src=tuple(b[c] for c in fk['columns']);matches=[x for x in rows[fk['target']] if tuple(x[c] for c in fk['target_columns'])==src];fks.append({'pointer':'/tables/282/foreign_keys/'+str(i),'target':fk['target'],'columns':fk['columns'],'pass':len(matches)==1});n+=1
 return {'relations':n,'binding':True,'fks':fks,'all8FK':all(x['pass'] for x in fks),'bodyDigest':b['content_digest'],'reportDigest':h['validation']['report']['content_digest'],'approvalIntentDigest':h['approval']['payload_digest']}
oldResults={}
for name in ['独立实际approved原件-旧282摘要pin','独立实际expired-return原件','独立实际reject原件','独立实际stale-parent-return原件']:
 r=json.loads(gzip.decompress((old/(name+'.json.gz')).read_bytes()));oldResults[name]=verify(r,'approved' in name)
assert sum(x['pass'] for x in oldResults['独立实际approved原件-旧282摘要pin']['fks'])==7;assert oldResults['独立实际approved原件-旧282摘要pin']['fks'][-1]['pass'] is False
r=json.loads(gzip.decompress((new/'一列修后真实approve完整原件.json.gz').read_bytes()));newResult=verify(r,True);assert newResult['all8FK'] and len(newResult['fks'])==8;assert newResult['bodyDigest']==newResult['reportDigest'];assert newResult['bodyDigest']!=newResult['approvalIntentDigest'];mechanical=json.loads((new/'一列补丁机械核对.json').read_text());assert mechanical['exactSingleReplacement'];out={'scope':'new review BRE/actual independent decisions and native282 all8 non-tenant/user FK; no prior20/5851 or clock suite replay','oldCases':oldResults,'newSingleColumnApprove':newResult,'exactOnlyOneColumnSourceChange':True,'relations':sum(x['relations'] for x in oldResults.values())+newResult['relations']};(E/'282一列修后与审查分支标准独立核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(E/'282一列修后与审查分支标准独立核对.py').write_text(Path('/tmp/method-review-standard.py').read_text());print(json.dumps({'relations':out['relations'],'oldFKPassed':7,'oldFKTotal':8,'newFKPassed':8,'newFKTotal':8,'allNonApprovalCasesPassed':True}))
