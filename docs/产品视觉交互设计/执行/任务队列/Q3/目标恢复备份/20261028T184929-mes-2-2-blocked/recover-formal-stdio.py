import json, subprocess, selectors, time
from pathlib import Path

d=Path(__file__).resolve().parent
target='01a17d4d-ea86-7102-ac3d-dfb07a6650e2'
old=json.loads((d/'01-get-goal-original.json').read_text())['goal']
cli='/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
err=(d/'formal-stderr.txt').open('w')
p=subprocess.Popen([cli,'app-server'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=err,text=True,bufsize=1)
def call(i,method,params):
    req={'id':i,'method':method,'params':params}
    (d/f'formal-{i:02d}-{method.replace("/","-")}.request.json').write_text(json.dumps(req,ensure_ascii=False,indent=2)+'\n')
    p.stdin.write(json.dumps(req,ensure_ascii=False)+'\n');p.stdin.flush()
    sel=selectors.DefaultSelector();sel.register(p.stdout,selectors.EVENT_READ)
    until=time.monotonic()+45
    while time.monotonic()<until:
        if not sel.select(timeout=max(0,until-time.monotonic())): break
        line=p.stdout.readline()
        if not line: raise RuntimeError('official server stdout closed')
        value=json.loads(line)
        if value.get('id')==i:
            (d/f'formal-{i:02d}-{method.replace("/","-")}.response.json').write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
            if 'error' in value: raise RuntimeError(str(value['error']))
            return value['result']
    raise TimeoutError(method)
try:
    call(1,'initialize',{'clientInfo':{'name':'mes-q3-goal-recovery','version':'1.0.0'},'capabilities':{'experimentalApi':True}})
    p.stdin.write(json.dumps({'method':'initialized','params':{}})+'\n');p.stdin.flush()
    current=call(2,'thread/goal/get',{'threadId':target})['goal']
    assert current['status']=='blocked' and current['threadId']==target
    for k in ['objective','createdAt','updatedAt','tokensUsed','timeUsedSeconds']:
        assert current[k]==old[k],k
    assert current.get('tokenBudget') is None
    clear=call(3,'thread/goal/clear',{'threadId':target})
    assert clear['cleared'] is True
    empty=call(4,'thread/goal/get',{'threadId':target})
    assert empty['goal'] is None
    print(json.dumps({'cleared':True,'confirmedEmpty':True,'onlyThread':target}))
except Exception as e:
    (d/'formal-failure.json').write_text(json.dumps({'type':type(e).__name__,'message':str(e)},ensure_ascii=False,indent=2)+'\n')
    raise
finally:
    p.stdin.close()
    try:p.wait(timeout=5)
    except subprocess.TimeoutExpired:p.terminate();p.wait(timeout=5)
    err.close()
