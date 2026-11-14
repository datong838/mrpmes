"""M2 finite consumer witnesses, never a birth issuer or proposed-row existence proof."""
from pathlib import Path
from uuid import uuid5, NAMESPACE_URL
import copy
import hashlib
import importlib.util
import json

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').is_file())
SOURCE = ROOT / 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-008-采样集合初生B候选/语义守卫/sampling_birth_guard.py'
EXPECTED = '6f249e2c8a277ba39dda0e7ead592023bebe0d4c3e484b804eac701b51295986'
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == EXPECTED
spec = importlib.util.spec_from_file_location('m2_received_sampling_guard', SOURCE)
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)
fixed = json.loads((HERE / 'M2-record固定输入与原件.json').read_text())
B = fixed['B']['business']['business']['payload']
ident = lambda key: str(uuid5(NAMESPACE_URL, 'M2-UNISSUED-CONSUMER-WITNESS/' + key))
at = fixed['observedAt']
audit = {'tenant_id': fixed['B']['business']['tenantId'], 'created_at': at, 'created_by': fixed['B']['business']['actorId']}
resolution = {**audit, 'id': ident('resolution'), 'collection_id': ident('collection'), 'control_id': ident('control'), 'inspection_id': B['inspection']['id'], 'before_version': '0', 'after_version': '1', 'before_status': None, 'after_status': 'active', 'action': 'created', 'impact_snapshot_id': None, 'approval_binding_id': None, 'source_input_revision_id': B['sourceInputRevisionId'], 'receipt_id': ident('receipt'), 'occurred_at': at, 'actual_operator_id': B['actualCollectorId'], 'reason': 'Only a finite unissued M2 relational witness, not an allocated birth.', 'previous_resolution_id': None}
control = {**audit, 'id': ident('control'), 'collection_id': ident('collection'), 'inspection_id': B['inspection']['id'], 'version': '1', 'status': 'active', 'current_resolution_id': ident('resolution'), 'formal_subject_id': ident('subject'), 'formal_subject_kind': 'quality_sampling_collection_control'}
subject = {'id': ident('subject'), 'tenant_id': audit['tenant_id'], 'created_at': at, 'row_version': '11', 'subject_kind': 'quality_sampling_collection_control', 'object_id': ident('control')}
base = {'mode': 'ordinary_new_birth', 'resolution': resolution, 'after_control': control, 'subject': subject}
cases = []
def check(name, case, expected):
    result = guard.inspect_resolution(**case)
    ok = result['structuralStatus'] == expected and result['admission'] != 'passed' and result['actualR'] is None and result['actualWriterAuthorized'] is False
    cases.append({'name': name, 'input': copy.deepcopy(case), 'result': result, 'passed': ok})
check('ordinary null-pair shape is not birth admission', base, 'passed')
mutations = [
    ('one proof NULL is rejected', lambda c: c['resolution'].update(impact_snapshot_id=ident('impact'))),
    ('wrong current resolution cannot qualify', lambda c: c['after_control'].update(current_resolution_id=ident('other'))),
    ('bridge object is the actual control', lambda c: c['subject'].update(object_id=ident('other'))),
    ('UUID account cannot replace true bridge kind', lambda c: c['subject'].update(subject_kind='quality_sample_piece_control')),
    ('int64 version is never JSON number', lambda c: c['after_control'].update(version=1)),
    ('generated subject kind is required in complete read DTO', lambda c: c['after_control'].pop('formal_subject_kind')),
    ('closed raw mirror rejects public-body extra field', lambda c: c['resolution'].update(clientPieceKey='S1')),
    ('created cannot masquerade as second resolution', lambda c: c['resolution'].update(before_version='1', after_version='2')),
    ('complete read mirror does not accept changed tenant', lambda c: c['after_control'].update(tenant_id=ident('other-tenant'))),
]
for name, mutate in mutations:
    case = copy.deepcopy(base)
    mutate(case)
    check(name, case, 'rejected')
case = copy.deepcopy(base)
case['mode'] = 'historical_head_read'
case['resolution'].update(impact_snapshot_id=ident('impact'), approval_binding_id=ident('approval'))
check('dual-proof historical shape remains incomplete without actual originals and qualified reader', case, 'passed')
after = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
report = {'scope': 'M2 actual execution of received candidate guard with independent finite inputs; standard schema engine plus pinned Node ECMA used by received guard; no original/input receipt issuance or full writeset claim', 'candidateVersion': guard.VERSION, 'sourceSHA256Before': EXPECTED, 'sourceSHA256After': after, 'runtime': '/tmp/mrpmes-q1-jsonschema-01a17d97/venv/bin/python', 'earlierBundledRuntime': 'jsonschema absent; did not install; reused received documented isolated existing runtime', 'cases': cases, 'passed': all(x['passed'] for x in cases) and after == EXPECTED}
(HERE / 'M5初生guard消费者有限见证.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'passed': sum(x['passed'] for x in cases), 'total': len(cases), 'sourceStable': after == EXPECTED}))
assert report['passed']
