from pathlib import Path
import hashlib,json
here=Path(__file__).resolve().parent;old=here.parent;log=[]
for name in ['独立ref与字段核查.py','独立字段与门反例.py']:
 p=old/name;source=p.read_text();s=source.replace("/完整候选';o=","/完整候选-修订2';o=")
 assert s!=source
 s=s.replace("json.loads((c/'交审文件SHA.json').read_text())","json.loads((c/'修订2全部文件SHA.json').read_text())['files']")
 changes=['input candidate directory amendment2; output new independent amendment2 directory only']
 if name=='独立字段与门反例.py':
  s=s.replace("(o/'首红-product_spec原节点与SHA.json')","(o.parent/'首红-product_spec原节点与SHA.json')")
  assert "assert 'product_spec.version' in assignment" in s
  s=s.replace("assert 'product_spec.version' in assignment","assert 'product_spec.row_version' in assignment")
  assert "frame['product_spec'].get('version')" in s
  s=s.replace("frame['product_spec'].get('version')","frame['product_spec'].get('row_version')")
  changes+=['read original immutable model snapshot from parent audit directory','old R1 physical-read seam corrected to actual row_version; actual == B.expectedVersion assertion unchanged']
 log.append(dict(original=str(p),sha256=hashlib.sha256(p.read_bytes()).hexdigest(),memoryAdaptations=changes,expectedWeakened=False,productSourceChanged=False))
 exec(compile(s,str(here/('memory-'+name)),'exec'),{'__file__':str(here/('memory-'+name)),'__name__':'__main__'})
(here/'原断言接缝说明.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n')
