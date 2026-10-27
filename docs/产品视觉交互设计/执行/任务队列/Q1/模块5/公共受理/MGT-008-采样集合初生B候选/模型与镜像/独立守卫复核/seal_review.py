from pathlib import Path
import json,hashlib,sys
P=Path(__file__).resolve().parent;N='独立复核SHA.json';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
f=[p for p in sorted(P.iterdir())if p.is_file()and p.name!=N];x={'scope':'independent bounded guard review evidence only; mirror package body separately sealed','files':[{'file':p.name,'sha256':sha(p),'bytes':p.stat().st_size}for p in f],'count':len(f)};text=json.dumps(x,ensure_ascii=False,indent=2)+'\n'
if '--check'in sys.argv:assert(P/N).read_text()==text
else:(P/N).write_text(text)
print(json.dumps({'files':len(f),'indexSHA256':sha(P/N)}))
