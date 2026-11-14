from pathlib import Path
import json,hashlib,copy
from jsonschema import Draft202012Validator,FormatChecker
r=Path('.').resolve();e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环';p=e/'组包及四stage修后全消息独立标准输入.json';d=json.loads(p.read_text());tests=[]
for x in d['matrix']:
 v=Draft202012Validator(x['schemaRow']['schema_document'],format_checker=FormatChecker());es=list(v.iter_errors(x['actual']));tests.append({'id':x['label']+'.'+x['kind']+'.full','pass':not es,'schemaId':x['schemaRow']['id'],'errors':[a.message for a in es]});bad=copy.deepcopy(x['actual']);bad['callerClaimsPassed']=True;tests.append({'id':x['label']+'.'+x['kind']+'.extra-wrapper-rejected','pass':bool(list(v.iter_errors(bad)))});
 if x['kind']=='response':
  bad=copy.deepcopy(x['actual']);bad['receipt']='not-a-receipt';tests.append({'id':x['label']+'.response.bad-receipt-rejected','pass':bool(list(v.iter_errors(bad)))})
 if x['kind']=='event':
  bad=copy.deepcopy(x['actual']);bad.pop('receiptId');tests.append({'id':x['label']+'.event.missing-receipt-rejected','pass':bool(list(v.iter_errors(bad)))})
 if x['kind']=='request':
  bad=copy.deepcopy(x['actual']);bad.pop('business'if x['label']=='compose'else'body');tests.append({'id':x['label']+'.request.inner-required-rejected','pass':bool(list(v.iter_errors(bad)))})
out={'scope':'15 actual full registered B/R/E messages + wrapper and inner-required negatives; std Draft202012 only, no source/admission qualification','input':str(p),'inputSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'tests':tests,'passed':sum(t['pass']for t in tests),'total':len(tests),'fullMessageCount':15};(e/'组包与四stage完整BRE登记修复独立标准复核.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));(e/'组包与四stage完整BRE登记修复独立标准复核.py').write_text(Path('/tmp/validate-full-message-matrix.py').read_text());print(json.dumps({'passed':out['passed'],'total':out['total'],'failed':[t for t in tests if not t['pass']]},ensure_ascii=False))
