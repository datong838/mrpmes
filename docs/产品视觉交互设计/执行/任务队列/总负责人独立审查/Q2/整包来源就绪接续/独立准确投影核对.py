from pathlib import Path
import json,hashlib
out=Path(__file__).resolve().parent;d=Path('docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle');c=json.loads((d/'composeReadinessCatalog.json').read_text());source=Path(c['sourcePin']['path']);raw=source.read_bytes();s=json.loads(raw);index=json.loads((out/'原字节快照/docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/整包真实来源适配读源/完整读源索引及语义说明.json').read_text());checks=[];pins=[]
def ck(name,value,detail=None):checks.append({'name':name,'pass':bool(value),'detail':detail})
def pointer(obj,p):
 for k in p.strip('/').split('/') if p else []:obj=obj[int(k)] if isinstance(obj,list)else obj[k.replace('~1','/').replace('~0','~')]
 return obj
ck('frozen R3 whole original exact bytes',hashlib.sha256(raw).hexdigest()=='215be353605d7b39a64d0d843872b74d58cc3eeddb7d266f982945bb1847b2d0');ck('source index full source equals original',index['sourceSchemaFull']==s);ck('top-level 15 full required exact',c['topLevelRequired']==s['required'] and len(s['required'])==15);ck('amendment3 exact',c['candidateAmendment']==s['properties']['candidateAmendment']['const']==3)
for i,m in enumerate(s['properties']['members']['items']['oneOf']):
 role=m['properties']['role']['const'];v=c['memberRoles'][role];ck(role+' exact complete decodedBody subtree',v['bodySchema']==m['properties']['decodedBody']);ck(role+' 10 fields exact',v['required']==m['required']and len(v['required'])==10);ck(role+' exact source pointer',pointer(s,v['sourcePointer'])==m)
ck('physical row original four required',c['physicalRowFields']==s['properties']['specOriginal']['required']);ck('spec observation exact frozen interface',c['specObservation']==s['properties']['specObservation'])
wrong=[]
for node in index['fullSchemaNodeIndex']:
 v=pointer(s,node['pointer']);h=hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
 if h!=node['subtreeSha256']:wrong.append(node['pointer'])
ck('1035 index subtree pointers recompute against actual full source',len(index['fullSchemaNodeIndex'])==1035 and not wrong,wrong[:6])
for ref in index['directRefsResolved']:
 p=Path(ref['actualPath']);b=p.read_bytes();h=hashlib.sha256(b).hexdigest();node=pointer(json.loads(b),ref['pin']['pointer']);ck(ref['pointer']+' actual ref bytes and full subtree',h==ref['actualSha256']==ref['pin']['sha256'] and node==ref['schema']);pins.append({'path':str(p),'sha256':h,'bytes':len(b)})
for row in index['originalTables']:
 p=Path(row['pin']['path']);b=p.read_bytes();h=hashlib.sha256(b).hexdigest();t=pointer(json.loads(b),row['pin']['pointer']);ck(row['name']+' actual161 full table/pointer',h==row['pin']['sha256'] and t==row['definition']);pins.append({'path':str(p),'sha256':h,'bytes':len(b)})
base=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P08.02');a=base/'整包真实来源适配读源/来源适配后根第2版原BR.json';b=base/'嵌套BOM完整来源/修后新浏览器根第2版完整BR.json';ck('actual archived root2 before/after adapter original bytes equal',a.read_bytes()==b.read_bytes(),{'before':hashlib.sha256(b.read_bytes()).hexdigest(),'after':hashlib.sha256(a.read_bytes()).hexdigest()});pins.append({'path':str(b),'sha256':hashlib.sha256(b.read_bytes()).hexdigest(),'bytes':b.stat().st_size})
unique={p['path']:p for p in pins}
for p in unique:
 t=out/'原字节快照'/p;t.parent.mkdir(parents=True,exist_ok=True);t.write_bytes(Path(p).read_bytes())
r={'scope':'frozen R3 source projection/index plus direct4refs and12table pointer audit; not full76 resources business audit, SQL/codec/runtime issuance','pass':sum(x['pass']for x in checks),'fail':sum(not x['pass']for x in checks),'checks':checks,'additionalOriginalPins':list(unique.values())};(out/'独立准确投影首跑.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'pass':r['pass'],'fail':r['fail'],'failed':[x for x in checks if not x['pass']]},ensure_ascii=False));assert not r['fail']
