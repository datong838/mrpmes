from pathlib import Path
import json,hashlib,sys
HERE=Path(__file__).resolve().parent;OLD=HERE.parent/'完整候选';snap=json.loads((HERE/'修订2输入与旧包保全.json').read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def equal(a,b):return json.dumps(a,ensure_ascii=False,sort_keys=True)==json.dumps(b,ensure_ascii=False,sort_keys=True)
def difference(a,b,path=''):
 if type(a)!=type(b):return [{'pointer':path,'change':'type_or_value','old':a,'new':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   p=path+'/'+k.replace('~','~0').replace('/','~1')
   if k not in a:out.append({'pointer':p,'change':'added','new':b[k]})
   elif k not in b:out.append({'pointer':p,'change':'removed','old':a[k]})
   else:out+=difference(a[k],b[k],p)
  return out
 if equal(a,b):return []
 return [{'pointer':path,'change':'value_or_array','old':a,'new':b}]
changed=[];unchanged=[]
for item in snap['oldFiles']:
 name=item['file'];assert Path(name).name==name;assert sha(OLD/name)==item['sha256'],('old package changed',name)
 if name=='交审文件SHA.json':continue
 current=HERE/name
 if not current.exists():changed.append({'file':name,'change':'not_copied'});continue
 now=sha(current)
 if now==item['sha256']:unchanged.append({'file':name,'sha256':now})
 else:
  record={'file':name,'oldSha256':item['sha256'],'newSha256':now}
  if name.endswith('.json'):record['fieldDifferences']=difference(json.loads((OLD/name).read_text()),json.loads(current.read_text()))
  changed.append(record)
oldmanifest=json.loads((OLD/'候选选择与差异manifest.json').read_text());newmanifest=json.loads((HERE/'候选选择与差异manifest.json').read_text())
for key in ['candidateSelectionKey','commandRevisionName','unit','av','newRoles']:assert equal(oldmanifest[key],newmanifest[key])
assert newmanifest['candidateAmendment']==2
schemas=sorted(p.name for p in HERE.glob('*.schema.json'));assert len(schemas)==14;assert [n for n in schemas if sha(HERE/n)!=sha(OLD/n)]==['source.schema.json']
value={'candidateAmendment':2,'sameLocalSelectionAndCommandNames':True,'publicVersionIssued':False,'oldPayloadFiles':36,'oldIndexFiles':1,'oldPackageAllPreserved':True,'sameRoleSchemaUris':True,'changedSchemaFiles':['source.schema.json'],'unchangedSchemaCount':13,'changedFiles':changed,'unchangedFiles':unchanged,'scope':'physical spec row_version correction and trusted observation design only; old codec/program/issuer/transaction gates remain unresolved'}
text=json.dumps(value,ensure_ascii=False,indent=2)+'\n';out=HERE/'修订1至2逐字段差异.json'
if '--check'in sys.argv:assert out.read_text()==text
else:out.write_text(text)
print(json.dumps({'oldPayloadFilesPreserved':36,'oldIndexPreserved':True,'changedSchemas':1,'unchangedSchemas':13,'changedFiles':len(changed),'unchangedFiles':len(unchanged),'publicVersionIssued':False}))
