import json, os, selectors, subprocess, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
THREAD = '01a17d4d-ec57-7e92-be6e-cf7f2a06e49b'
CLI = '/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex'
backup = json.loads((HERE.parent/'blocked-20261028T204629Z-4c25a7b4-c478-4530-8f97-5b804258d619.json').read_text())['get_goal']['goal']
again = json.loads((HERE/'01-get-before-clear.json').read_text())['goal']
assert backup['threadId'] == again['threadId'] == THREAD
assert backup['status'] == again['status'] == 'blocked'
assert backup['objective'] == again['objective'] and backup['createdAt'] == again['createdAt']
assert backup.get('tokenBudget') is None and again.get('tokenBudget') is None
events = []
stderr = (HERE/'04-app-server-stderr.txt').open('wb')
proc = subprocess.Popen([CLI, 'app-server', '--stdio'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=stderr)
selector = selectors.DefaultSelector()
selector.register(proc.stdout, selectors.EVENT_READ)
buffer = b''

def save():
    (HERE/'04-正式接口请求响应.json').write_text(json.dumps(events, ensure_ascii=False, indent=2)+'\n')

def send(value):
    events.append({'direction':'request','message':value})
    save()
    proc.stdin.write((json.dumps(value, ensure_ascii=False)+'\n').encode())
    proc.stdin.flush()

def receive(request_id):
    global buffer
    deadline = time.monotonic()+30
    while time.monotonic() < deadline:
        while b'\n' in buffer:
            line, buffer = buffer.split(b'\n', 1)
            if not line.strip():
                continue
            value = json.loads(line)
            events.append({'direction':'response','message':value})
            save()
            if value.get('id') == request_id:
                if 'error' in value:
                    raise RuntimeError(json.dumps(value['error'], ensure_ascii=False))
                return value['result']
        if not selector.select(max(0, deadline-time.monotonic())):
            break
        chunk = os.read(proc.stdout.fileno(), 65536)
        if not chunk:
            raise RuntimeError('official app-server stream ended')
        buffer += chunk
    raise TimeoutError('official request did not return within bounded observation')

try:
    send({'id':1,'method':'initialize','params':{'clientInfo':{'name':'mes4_goal_recovery','version':'1.0'},'capabilities':{'experimentalApi':True}}})
    receive(1)
    send({'method':'initialized'})
    send({'id':2,'method':'thread/goal/get','params':{'threadId':THREAD}})
    before = receive(2)
    current = before['goal']
    assert current and current['threadId'] == THREAD and current['status'] == 'blocked'
    assert current['objective'] == backup['objective'] and current['createdAt'] == backup['createdAt']
    assert current.get('tokenBudget') is None
    (HERE/'05-正式接口清理前同一blocked.json').write_text(json.dumps(before,ensure_ascii=False,indent=2)+'\n')
    send({'id':3,'method':'thread/goal/clear','params':{'threadId':THREAD}})
    cleared = receive(3)
    assert cleared['cleared'] is True
    (HERE/'06-clear实际响应.json').write_text(json.dumps(cleared,ensure_ascii=False,indent=2)+'\n')
    send({'id':4,'method':'thread/goal/get','params':{'threadId':THREAD}})
    empty = receive(4)
    assert empty['goal'] is None
    (HERE/'07-clear后确认空.json').write_text(json.dumps(empty,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'threadId':THREAD,'cleared':True,'confirmedEmpty':True}))
finally:
    save()
    selector.close()
    if proc.stdin:
        proc.stdin.close()
    if proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=5)
    stderr.close()
