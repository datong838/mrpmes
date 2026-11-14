# coding: utf-8
from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
p=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价两身份完整原件接续');f=p/'报价原pattern及native长度独立边界.json';x=json.loads(f.read_text());out=[]
for i,c in enumerate(x['cases']):
 errors=[e.message for e in Draft202012Validator(c['schema'],format_checker=FormatChecker()).iter_errors(c['value'])];passed=not errors;out.append({'index':i,'label':c['label'],'expected':c['expected'],'finitePassed':c['finitePassed'],'standardPassed':passed,'pass':passed==c['finitePassed']==c['expected'],'errors':errors})
y={'scope':'Standard Draft202012+FormatChecker comparison with finite leaf checks; no writer/source/registry conformance claim','inputSHA':hashlib.sha256(f.read_bytes()).hexdigest(),'total':len(out),'passed':sum(c['pass'] for c in out),'failed':sum(not c['pass'] for c in out),'checks':out};(p/'报价原pattern及native长度标准交叉核对.json').write_text(json.dumps(y,ensure_ascii=False,indent=2)+'\n');print({k:y[k] for k in ['total','passed','failed']})
