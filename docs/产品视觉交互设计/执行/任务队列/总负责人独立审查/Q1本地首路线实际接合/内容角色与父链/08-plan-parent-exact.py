import json,pathlib
O=pathlib.Path(__file__).parent;a=json.loads((O/'original-actual-route-targets-076b2cf8-be8e-436b-b6ba-5d52c71478b0.json').read_text());rows=a['targetPublication']['records'];plan=a['actualInputPlan'];checks=[]
def get(kind,id):return next(r for r in rows if r['carrierKind']==kind and r['id']==id)
assert len(set((r['carrierKind'],r['id'].lower())for r in rows))==len(rows)
for target in (r for r in rows if r['carrierKind']=='target'):
 b=target['body'];definition=next(d for d in plan['roles'if b['targetKind']=='role'else'assignments']if d['clientKey']==b['clientKey']);body=definition['body']if b['targetKind']=='role'else definition;doc=get('document',b['bodyRef']['id']);assert json.loads(doc['body']['bytes'])==body
 approval=get('approval',b['approvalId']);steps=[get('step',id)for id in approval['body']['stepIds']];assert [(s['body']['stepNo'],s['body']['principalId'])for s in steps]==[(n['stepNo'],n['principalId'])for n in a['routePublication']['route']['body']['nodes']]
 binding=get('binding',b['bindingId']);assert binding['body']['expiresAt']==a['actualInputRequest']['requestedUntil'];assert binding['body']['startsAt']==target['createdAt'];assert all(s['body']['decidedAt']>=binding['body']['startsAt'] and s['body']['decidedAt']<binding['body']['expiresAt']for s in steps)
 if b['targetKind']=='assignment':
  ass=get('assignment',target['id']);rev=get('assignment_revision',b['revisionId']);assert rev['body']['scope']==definition['scope'];assert rev['body']['userId']==definition['userId'];assert ass['body']['userId']==definition['userId'];assert rev['body']['validFrom']==definition['validFrom'];assert rev['body']['validUntil']==definition['validUntil'];role=next(r for r in rows if r['carrierKind']=='target'and r['body']['clientKey']==definition['roleClientKey']);assert ass['body']['roleId']==role['id']
 checks.append({'targetKey':b['clientKey'],'completePlanBodyEqual':True,'actualOrderedNodeIdsEqual':True,'originalDecisionTimesWithinBinding':True,'actualPlanParentTupleEqual':True})
(O/'08-plan-parent-exact-results.json').write_text(json.dumps({'checks':checks,'uniqueCarrierIdCount':len(rows),'limitation':'archive parent mapping only; does not waive live order red'},ensure_ascii=False,indent=2));print('3 complete plan-to-parent mappings passed')
