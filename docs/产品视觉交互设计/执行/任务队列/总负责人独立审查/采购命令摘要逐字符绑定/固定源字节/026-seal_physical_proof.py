from pathlib import Path
import hashlib,json,sys
P=Path(__file__).resolve().parent;name='physical-proof-SHA.json';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
files=[p for p in sorted(P.rglob('*'))if p.is_file()and p.name!=name and'__pycache__'not in p.parts]
x={'scope':'only this isolated physical teaching proof folder; no role Schema or DB authority','files':[{'file':str(p.relative_to(P)),'sha256':sha(p),'bytes':p.stat().st_size}for p in files],'fileCount':len(files)};text=json.dumps(x,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert(P/name).read_text()==text,'proof folder changed'
else:(P/name).write_text(text)
print(json.dumps({'files':len(files),'indexSHA256':sha(P/name),'stable':True}))
