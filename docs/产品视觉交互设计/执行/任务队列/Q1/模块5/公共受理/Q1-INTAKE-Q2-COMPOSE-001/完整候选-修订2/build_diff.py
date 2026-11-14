from pathlib import Path
import json,sys
P=Path(__file__).resolve().parent
old=json.loads((P/'旧版五角色与native原件.json').read_text())
def diff(a,b,p=''):
 if type(a)!=type(b):return [{'pointer':p,'change':'type_or_value','old':a,'new':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   q=p+'/'+k.replace('~','~0').replace('/','~1')
   if k not in a:out.append({'pointer':q,'change':'added','new':b[k]})
   elif k not in b:out.append({'pointer':q,'change':'removed','old':a[k]})
   else:out+=diff(a[k],b[k],q)
  return out
 if isinstance(a,list):return []if a==b else[{'pointer':p,'change':'array_replaced','old':a,'new':b}]
 return []if a==b else[{'pointer':p,'change':'value','old':a,'new':b}]
roles={**{r:r for r in ['transport','logicalRequest','execution','response','event']},'native-request':'native-B','native-response':'native-R','native-event':'native-E'}
x={'scope':'whole local role adoption unit; does not modify old selected contracts','roles':{oldname:{'oldPin':old[oldname]['pin'],'candidateSchema':newname+'.schema.json','changes':diff(old[oldname]['schema'],json.loads((P/(newname+'.schema.json')).read_text()))}for oldname,newname in roles.items()},'additionalCandidateRoles':['B','T','source','guard','bindings','checker-plan'],'nonSchemaDifferences':['four actual typed member source predicates','program-bound real historical original/Scope gate','codec compatibility unverified and prevents birth','67 born-field map and deferred same-parent transaction','independent private owner/unknown/current-read interface','planned mixed-formula7-customer8 exact20 role registry']}
text=json.dumps(x,ensure_ascii=False,indent=2)+'\n';p=P/'新旧逐字段差异.json'
if '--check'in sys.argv:assert p.read_text()==text
else:p.write_text(text)
print(json.dumps({'roles':len(roles),'fieldChanges':sum(len(v['changes'])for v in x['roles'].values()),'adopted':False}))
