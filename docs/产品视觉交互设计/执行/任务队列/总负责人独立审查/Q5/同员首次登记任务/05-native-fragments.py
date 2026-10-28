from pathlib import Path
import json,hashlib,subprocess
from copy import deepcopy
from jsonschema import Draft202012Validator,validators,FormatChecker,exceptions
from referencing import Registry
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;B=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01';rawPath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';raw=(R/rawPath).read_bytes();assert hashlib.sha256(raw).hexdigest()=='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';doc=json.loads(raw);rows=json.loads((B/'01-任职完整原包/两任职身份完整原请求响应.json').read_text());row=next(r for r in rows if r['av']=='AV458-36e838ff3b457c700b52');nodes=[]
for role in ['request','response']:
 schema=row[role];pointer='/$defs/'+schema['$id'].split(':')[-1];assert doc['$defs'][schema['$id'].split(':')[-1]]==schema;nodes.append({'source':{'path':rawPath,'sha256':hashlib.sha256(raw).hexdigest(),'pointer':pointer},'node':schema})
fragments={'B':row['request']['properties']['business'],'R':row['response']['properties']['result']};assert len(fragments['B']['properties']['payload']['required'])==12;assert 'validTo'not in fragments['B']['properties']['payload']['required'];assert '"$ref"'not in json.dumps(fragments)
bridge=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';assert hashlib.sha256(bridge.read_bytes()).hexdigest()=='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23';proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);calls=0
# typo-resistant expected bridge hash is checked above; no source edits.
def pattern(v,p,x,s):
 global calls
 if not isinstance(x,str):return
 proc.stdin.write(json.dumps({'pattern':p,'value':x})+'\n');proc.stdin.flush();r=json.loads(proc.stdout.readline());assert r['ok'];calls+=1
 if not r['matched']:yield exceptions.ValidationError('Node ECMA pattern rejected')
V=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(V);cases=[]
def run(name,role,value,expected=True):
 Draft202012Validator.check_schema(fragments[role]);err=list(V(fragments[role],format_checker=FormatChecker(formats=['uuid','date','date-time']),registry=Registry()).iter_errors(value));actual=not err;cases.append({'name':name,'role':role,'expectedValid':expected,'actualValid':actual,'errors':[{'path':list(e.path),'message':e.message}for e in err]});assert actual==expected,(name,err)
files=list(O.glob('03-live-public-*.json'));assert len(files)==1;live=json.loads(files[0].read_text());p=json.loads((B/'08-同员任职材料与完整登记/实际浏览器/15-同员完整任职实际准备.json').read_text());known=json.loads((B/'08-同员任职材料与完整登记/实际浏览器/18-同员首次登记原键found.json').read_text());run('actual browser complete B','B',p['business']);run('actual browser original R','R',known['attempt']['result']);run('own live complete B','B',live['prepared']['business']);run('own live read-recovered R','R',live['known']['attempts'][0]['result']);
x=deepcopy(live['prepared']['business']);x['payload']['validTo']=None;run('optional validTo not explicit NULL','B',x,False);x=deepcopy(live['prepared']['business']);del x['payload']['completePriorAssignmentSet'];run('missing whole prior set rejects','B',x,False)
proc.stdin.close();proc.wait();(O/'05-actual-native-nodes.json').open('x').write(json.dumps(nodes,ensure_ascii=False,indent=2));(O/'05-standard-results.json').open('x').write(json.dumps({'scope':'selected register original business/result fragments only, no SourceUsed/native outer/issuer proof','cases':cases,'NodePatternCalls':calls,'requiredPayloadFields':fragments['B']['properties']['payload']['required'],'actualPayloadFieldsWithOptionalValidTo':list(p['business']['payload'])},ensure_ascii=False,indent=2));print(len(cases),calls)
