# coding: utf-8
from pathlib import Path
import datetime,re,json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');e=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价同稿审价发布接续';f=e/'报价微秒与跨时区独立复核.json';x=json.loads(f.read_text());checks=[]
def ns(text):
 m=re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:\d{2})',text);a=m.groups();day=datetime.date(int(a[0]),int(a[1]),int(a[2])).toordinal()-1;offset=0 if a[7]=='Z' else (1 if a[7][0]=='+' else -1)*(int(a[7][1:3])*60+int(a[7][4:]));return (day*86400+int(a[3])*3600+int(a[4])*60+int(a[5]or 0)-offset*60)*10**9+int((a[6]or'').ljust(9,'0'))
for c in x['checks']:
 if c['name'].startswith('原始纳秒helper/'):
  d=c['detail'];a,b=ns(d['start']),ns(d['end']);comparison=-1 if a<b else 1 if a>b else 0;checks.append({'name':c['name'],'pythonDateOrdinalStartNS':str(a),'pythonDateOrdinalEndNS':str(b),'comparison':comparison,'pass':str(a)==d['startNanoseconds']and str(b)==d['endNanoseconds']and comparison==d['expectedOrder']})
cat=json.loads((r/'docs/产品视觉交互设计/交互原型/src/domains/quotation/quoteDraftContractCatalog.json').read_text())['identities']['create']['roles'];content=json.loads((r/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/chain436/contracts/content.quote.schema.json').read_text());schema=[]
for a in x['originals']:
 rec=a['record']
 for key,value in [('nativeRequest',rec['nativeRequest']),('nativeResponse',rec['nativeResponse']),('pureBusiness',rec['pureBusiness']),('logicalRequest',rec['currentLogical']),('content',rec['head']['body'])]:
  s=content if key=='content' else cat[key]['schema'];errors=[z.message for z in Draft202012Validator(s,format_checker=FormatChecker()).iter_errors(value)];schema.append({'field':a['field'],'name':a['name'],'projection':key,'pass':not errors,'errors':errors})
o={'scope':'Independent Python datetime.date.toordinal + integer ns oracle (no JS time comparator/Date.parse), plus standard Schema of actual positive records; no SQL precision/official source claim','inputSHA':hashlib.sha256(f.read_bytes()).hexdigest(),'oracleCases':len(checks),'oraclePassed':sum(c['pass']for c in checks),'oracleFailed':sum(not c['pass']for c in checks),'actualRecords':len(x['originals']),'schemaChecks':len(schema),'schemaPassed':sum(c['pass']for c in schema),'schemaFailed':sum(not c['pass']for c in schema),'checks':checks,'schemas':schema};(e/'报价精确时刻独立Python与标准Schema交叉核对.json').write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n');print({k:v for k,v in o.items()if k not in ['checks','schemas','scope']})
