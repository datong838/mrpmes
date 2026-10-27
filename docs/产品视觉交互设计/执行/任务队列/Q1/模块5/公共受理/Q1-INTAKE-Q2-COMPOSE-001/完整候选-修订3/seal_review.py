from pathlib import Path
import json,hashlib,sys
P=Path(__file__).resolve().parent
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
name='修订3全部文件SHA.json'
files=[p for p in sorted(P.rglob('*')) if p.is_file() and '__pycache__' not in p.parts and p.name!=name]
x={'scope':'isolated candidateAmendment3 review bytes; excludes this hash index only','files':[{'file':str(p.relative_to(P)),'sha256':sha(p),'bytes':p.stat().st_size}for p in files],'fileCount':len(files)}
text=json.dumps(x,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert (P/name).read_text()==text,'amendment3 package changed'
else:(P/name).write_text(text)
print(json.dumps({'files':len(files),'indexSHA256':sha(P/name),'stable':True}))
