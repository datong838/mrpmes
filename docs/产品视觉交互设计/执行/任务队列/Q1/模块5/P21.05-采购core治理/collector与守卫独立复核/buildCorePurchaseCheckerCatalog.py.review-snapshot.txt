"""Copy the stable reviewed local candidates; no current/public Schema mutation."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[6]
BASE = Path('docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理')
SNAPSHOT = BASE / '第一轮稳定交审SHA与边界.json'
PIN = 'c145768626c2ad29c3ee409d6eadd34f45b78293d4403ace3cfebcf053043fe4'

def build():
    raw = (ROOT / SNAPSHOT).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == PIN, 'review snapshot changed'
    snapshot = json.loads(raw)
    pins = {Path(p['path']).name: p for p in snapshot['files']}
    names = ['validation-policy.body.json', 'approval-workflow.body.json',
             'validation-policy.schema.json', 'approval-workflow.schema.json',
             'checker-parameters.schema.json', 'checker-capture.schema.json',
             'checker-comparison.schema.json', 'checker-result.schema.json']
    values = {}
    for name in names:
        pin = pins[name]
        data = (ROOT / pin['path']).read_bytes()
        assert hashlib.sha256(data).hexdigest() == pin['sha256'], ('reviewed input changed', name)
        values[name] = {'pin': pin, 'value': json.loads(data)}
    return {'scope': 'independent-local-design-premise; not selected public issuance or producer acceptance',
            'reviewSnapshot': {'path': str(SNAPSHOT), 'sha256': PIN}, 'inputs': values}

if __name__ == '__main__':
    value = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    path = Path(__file__).with_name('corePurchaseCheckerCatalog.json')
    if '--check' in sys.argv:
        assert path.read_text() == value, 'candidate projection differs'
    else:
        path.write_text(value)
    print(json.dumps({'schemas': 6, 'bodies': 2, 'standardValidatorCompile': False, 'reportAuthorized': False}))
