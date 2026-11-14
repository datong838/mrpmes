# -*- coding: utf-8 -*-
import json, pathlib, subprocess, selectors, time, sys
folder = pathlib.Path(__file__).resolve().parent
backup = json.loads((folder / '恢复前完整备份.json').read_text())['actualGetGoal']['goal']
thread_id = '01a17d4d-eb39-71b2-99e0-5895b3ee9b25'
assert backup['threadId'] == thread_id and backup['status'] == 'blocked'
cli = '/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
stderr = (folder / 'stdio-正式接口stderr.txt').open('w')
process = subprocess.Popen([cli, 'app-server', '--listen', 'stdio://'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=stderr, text=True, bufsize=1)
selector = selectors.DefaultSelector(); selector.register(process.stdout, selectors.EVENT_READ)
def send(value):
    process.stdin.write(json.dumps(value, ensure_ascii=False)+'\n'); process.stdin.flush()
def request(identifier, method, params, filename):
    req = {'id':identifier, 'method':method, 'params':params}
    send(req); deadline = time.monotonic()+20
    while time.monotonic() < deadline:
        if not selector.select(timeout=max(0, deadline-time.monotonic())): break
        line = process.stdout.readline()
        if not line: raise RuntimeError('formal proxy ended before response: '+method)
        value = json.loads(line)
        if value.get('id') != identifier: continue
        (folder/('stdio-'+filename)).write_text(json.dumps({'request':req,'response':value},ensure_ascii=False,indent=2))
        if 'error' in value: raise RuntimeError('formal API error: '+json.dumps(value['error'],ensure_ascii=False))
        return value['result']
    raise TimeoutError('formal API response timeout: '+method)
try:
    request(1,'initialize',{'clientInfo':{'name':'mes3-goal-recovery','version':'1.0.0'},'capabilities':{'experimentalApi':True}},'01-initialize.json')
    send({'method':'initialized','params':{}})
    before = request(2,'thread/goal/get',{'threadId':thread_id},'02-clear前正式get.json')
    goal = before.get('goal')
    assert goal and goal['threadId']==thread_id and goal['status']=='blocked' and goal['objective']==backup['objective'], 'blocked goal identity/objective mismatch'
    assert goal.get('tokenBudget')==backup.get('tokenBudget'), 'budget mismatch'
    request(3,'thread/goal/clear',{'threadId':thread_id},'03-clear正式证据.json')
    after = request(4,'thread/goal/get',{'threadId':thread_id},'04-clear后空目标get.json')
    assert after.get('goal') is None, 'clear did not result in empty goal'
    (folder/'stdio-正式clear结果.json').write_text(json.dumps({'result':'cleared_and_verified_empty','threadId':thread_id},ensure_ascii=False,indent=2))
    print('FORMAL_CLEAR_VERIFIED_EMPTY')
except Exception as error:
    (folder/'stdio-正式恢复失败.json').write_text(json.dumps({'result':'failed','error':str(error),'threadId':thread_id},ensure_ascii=False,indent=2))
    print('FORMAL_RECOVERY_FAILED: '+str(error)); sys.exitCode=1
finally:
    process.terminate()
    try: process.wait(timeout=3)
    except subprocess.TimeoutExpired: process.kill(); process.wait()
    stderr.close()
if getattr(sys,'exitCode',0): sys.exit(sys.exitCode)
