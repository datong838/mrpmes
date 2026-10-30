import json,subprocess,select,time
from pathlib import Path
q=Path(__file__).resolve().parent;expected=json.loads((q/'goal-original.json').read_text())['goal'];tid='01a178f0-f0fa-76e2-9ec2-8caf50841fb3';assert expected['threadId']==tid and expected['status']=='blocked'
err=(q/'app-server-stderr.log').open('w');p=subprocess.Popen(['/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex','app-server'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=err,text=True,bufsize=1);trans=(q/'rpc-transcript.jsonl').open('w')
def rpc(i,method,params):
 req={'id':i,'method':method,'params':params};p.stdin.write(json.dumps(req)+'\n');p.stdin.flush();end=time.time()+45
 while time.time()<end:
  ready,_,_=select.select([p.stdout],[],[],1)
  if not ready:continue
  line=p.stdout.readline()
  if not line:raise RuntimeError('official server ended')
  r=json.loads(line);trans.write(json.dumps({'request':req,'received':r},ensure_ascii=False)+'\n');trans.flush()
  if r.get('id')==i:return r
 raise RuntimeError('official response observation timeout')
def save(name,value):(q/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
try:
 init=rpc(1,'initialize',{'clientInfo':{'name':'mes-root-goal-recovery','version':'1.0'},'capabilities':{'experimentalApi':True}});save('official-initialize.json',init);assert 'result'in init
 p.stdin.write(json.dumps({'method':'initialized'})+'\n');p.stdin.flush()
 before=rpc(2,'thread/goal/get',{'threadId':tid});save('official-before-get.json',before);g=before['result']['goal'];assert g['threadId']==tid and g['status']=='blocked' and g['objective']==expected['objective'] and g['createdAt']==expected['createdAt'];assert g.get('tokenBudget') is None
 clear=rpc(3,'thread/goal/clear',{'threadId':tid});save('official-clear.json',clear);assert clear.get('result',{}).get('cleared') is True
 after=rpc(4,'thread/goal/get',{'threadId':tid});save('official-after-clear-get.json',after);assert after['result']['goal'] is None
 print('official clear succeeded; goal confirmed empty')
except Exception as e:save('official-failure.json',{'error':str(e)});raise
finally:
 p.terminate();p.wait(timeout=10);trans.close();err.close()
