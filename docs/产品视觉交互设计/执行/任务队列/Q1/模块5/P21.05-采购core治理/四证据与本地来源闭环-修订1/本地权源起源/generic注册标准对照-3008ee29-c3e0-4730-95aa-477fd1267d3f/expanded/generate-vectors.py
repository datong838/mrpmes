from pathlib import Path
import json,copy
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');d=Path(Path('/tmp/m5-generic-test-dir').read_text());s=root/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';c=json.loads((s/'coreGenericDraftRoleCatalog.json').read_text());vectors=[];resources={u:r['schema'] for u,r in c['resources'].items()}
def index(sc,base):
 if not isinstance(sc,dict):return
 base=sc.get('$id',base)
 if '$id' in sc:resources[base]=sc
 for k in ['properties','$defs']:
  for v in sc.get(k,{}).values():index(v,base)
 for k in ['oneOf','anyOf','allOf']:
  for v in sc.get(k,[]):index(v,base)
 for k in ['items','contains','additionalProperties','if','then','else','not']:index(sc.get(k),base)
for u,sc in list(resources.items()):index(sc,u)
def sample(sc,base,depth=0):
 if depth>50:return None
 base=sc.get('$id',base)
 if '$ref' in sc:
  u,_,frag=sc['$ref'].partition('#');u=u or base;x=resources[u]
  for p in frag.split('/')[1:]:x=x[p.replace('~1','/').replace('~0','~')]
  return sample(x,u,depth+1)
 if 'const' in sc:return sc['const']
 if 'enum' in sc:return sc['enum'][0]
 for k in ['oneOf','anyOf']:
  if k in sc:return sample(sc[k][0],base,depth+1)
 t=sc.get('type')
 if t=='object':return {k:sample(sc['properties'][k],base,depth+1) for k in sc.get('required',[])}
 if t=='array':return [sample(sc.get('items',{}),base,depth+1) for _ in range(sc.get('minItems',0))]
 if t=='boolean':return False
 if t in ['integer','number']:return sc.get('minimum',0)
 if sc.get('format')=='uuid':return '11111111-1111-4111-8111-111111111111'
 if sc.get('format')=='date':return '2026-10-28'
 if sc.get('format')=='date-time':return '2026-10-28T05:00:00.000001Z'
 if 'pattern' in sc:
  if '64' in sc['pattern']:return 'a'*64
  if '922337' in sc['pattern']:return '1'
 return 'x'*max(sc.get('minLength',1),1)
for cmd in c['commands']:
 name=cmd['identity']['command'];selected=cmd['selectedNative']['request'];b=sample(selected['schema'],selected['baseUri'])
 if name=='draft.submitForApproval':b['payload']['intendedCommand']='master.legalEntity.publishDraft'
 def add(label,value,kind='request'):vectors.append({'name':name+':'+label,'command':name,'kind':kind,'value':value})
 add('positive_shape_only',b)
 for label,field,value in [('unicode2000','reason','😀'*2000),('unicode2001','reason','😀'*2001),('empty_reason','reason',''),('extra','foreign',True),('invalid_leap','businessDate','2026-02-29'),('date_newline','businessDate','2026-10-28\n'),('valid_leap','businessDate','2028-02-29')]:
  v=copy.deepcopy(b);v[field]=value;add(label,v)
 for key in b:
  v=dict(b);del v[key];add('missing_'+key,v)
 for val in [None,[],True,42,'x']:add('wrong_type_'+str(val),val)
 selected=cmd['selectedNative']['response'];r=sample(selected['schema'],selected['baseUri'])
 if name=='draft.reviewApproval':r['result']['approvalId']='11111111-1111-4111-8111-111111111111'
 add('response_sample_shape_only',r,'response')
 for label,time in [('seconds','2026-10-28T05:00:00Z'),('no_seconds','2026-10-28T05:00Z'),('lowercase','2026-10-28t05:00:00z'),('newline','2026-10-28T05:00:00Z\n'),('long_fraction','2026-10-28T05:00:00.1234567890123Z'),('offset','2026-10-28T05:00:00+08:00'),('invalid_offset','2026-10-28T05:00:00+24:00')]:
  z=copy.deepcopy(r);z['receipt']['completedAt']=time;add('response_'+label,z,'response')
 for role,ref in cmd['roles'].items():
  sc=c['resources'][ref['schemaCode']]['schema'];z=sample(sc,ref['schemaCode'])
  # The generic sampler does not enforce cross-field conditional relationships.
  if role=='logicalRequest' and name=='draft.submitForApproval':z['business']['payload']['intendedCommand']='master.legalEntity.publishDraft'
  if role=='execution' and name=='draft.submitForApproval':z['actualNativeRequest']['payload']['intendedCommand']='master.legalEntity.publishDraft'
  def fix_review(x):
   if isinstance(x,dict):
    if x.get('decision')=='approved' and 'approvalRequestId' in x:x['approvalId']='11111111-1111-4111-8111-111111111111'
    for v in list(x.values()):fix_review(v)
   elif isinstance(x,list):
    for v in x:fix_review(v)
  if name=='draft.reviewApproval':fix_review(z)
  for label,val in [('role_sample_shape_only',z),('role_extra',{**z,'foreign':True}),('role_null',None)]:vectors.append({'name':name+':'+role+':'+label,'command':name,'role':role,'value':val})
(d/'vectors.json').write_text(json.dumps(vectors,ensure_ascii=False,indent=2)+'\n');(d/'source-before.js').write_bytes((s/'coreGenericDraftRoleRegistry.js').read_bytes());print(len(vectors))
