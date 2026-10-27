from pathlib import Path
import json,hashlib,sys
P=Path(__file__).resolve().parent;N='mirror-package-SHA.json';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
files=[p for p in sorted(P.iterdir())if p.is_file()and p.name!=N]
x={'scope':'model/mirror package immediate files only; independent guard review subfolder is separate evidence','files':[{'file':p.name,'sha256':sha(p),'bytes':p.stat().st_size}for p in files],'fileCount':len(files),'adopted':False,'registered':False};text=json.dumps(x,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert(P/N).read_text()==text
else:(P/N).write_text(text)
print(json.dumps({'files':len(files),'indexSHA256':sha(P/N)}))
