# coding: utf-8
"""Finite relational witnesses, no DB execution or authoritative source fixture."""
import copy
import hashlib
import json
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5
from sampling_birth_guard import inspect_resolution, HERE, VERSION

ROOT = next(p for p in Path(__file__).resolve().parents if (p / 'HANDOFF.md').is_file())
MODEL = ROOT / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
STAMP = '2026-10-28T04:00:01.000001Z'


def ident(key):
    return str(uuid5(NAMESPACE_URL, 'UNISSUED-MGT008-RELATIONAL-WITNESS/' + key))


common = {'tenant_id': ident('tenant'), 'created_at': STAMP, 'created_by': ident('account')}
resolution = {**common, 'id': ident('resolution'), 'collection_id': ident('collection'),
              'control_id': ident('control'), 'inspection_id': ident('inspection'),
              'before_version': '0', 'after_version': '1', 'before_status': None,
              'after_status': 'active', 'action': 'created', 'impact_snapshot_id': None,
              'approval_binding_id': None, 'source_input_revision_id': ident('input'),
              'receipt_id': ident('receipt'), 'occurred_at': STAMP,
              'actual_operator_id': ident('employee'), 'reason': 'SYN finite structural witness',
              'previous_resolution_id': None}
control = {**common, 'id': ident('control'), 'collection_id': ident('collection'),
           'inspection_id': ident('inspection'), 'version': '1', 'status': 'active',
           'current_resolution_id': ident('resolution'), 'formal_subject_id': ident('subject'),
           'formal_subject_kind': 'quality_sampling_collection_control'}
subject = {'id': ident('subject'), 'tenant_id': ident('tenant'), 'created_at': STAMP,
           'row_version': '9', 'subject_kind': 'quality_sampling_collection_control',
           'object_id': ident('control')}
base = {'mode': 'ordinary_new_birth', 'resolution': resolution, 'after_control': control, 'subject': subject}
checks = []


def check(name, case, expected):
    result = inspect_resolution(**case)
    passed = result['structuralStatus'] == expected
    assert passed, (name, result)
    assert result['admission'] != 'passed' and result['actualR'] is None
    checks.append({'name': name, 'expectedStructuralStatus': expected, 'result': result})


assert hashlib.sha256(MODEL.read_bytes()).hexdigest() == MODEL_SHA
check('exact ordinary newborn with full head and true-shaped bridge', base, 'passed')
for key, value in [('before_version', '1'), ('after_version', '2'), ('before_status', 'active'),
                   ('previous_resolution_id', ident('old')), ('after_status', 'quarantined'),
                   ('action', 'quarantine'), ('impact_snapshot_id', ident('impact')),
                   ('approval_binding_id', ident('approval')), ('tenant_id', ident('other-tenant')),
                   ('collection_id', ident('other-collection')), ('control_id', ident('other-control')),
                   ('inspection_id', ident('other-inspection')), ('before_version', '00'),
                   ('after_version', '9223372036854775808'), ('before_version', '-0')]:
    changed = copy.deepcopy(base)
    changed['resolution'][key] = value
    check('birth mutation ' + key + '=' + str(value), changed, 'rejected')
for key, value in [('version', '2'), ('status', 'quarantined'), ('current_resolution_id', ident('absent')),
                   ('formal_subject_id', ident('absent')), ('formal_subject_kind', 'inspection')]:
    changed = copy.deepcopy(base)
    changed['after_control'][key] = value
    check('current head mutation ' + key, changed, 'rejected')
for key, value in [('object_id', ident('other-control')), ('subject_kind', 'inspection'),
                   ('tenant_id', ident('other-tenant')), ('row_version', '0')]:
    changed = copy.deepcopy(base)
    changed['subject'][key] = value
    check('bridge mutation ' + key, changed, 'rejected')
upper = copy.deepcopy(base)
upper['resolution']['control_id'] = upper['resolution']['control_id'].upper()
check('UUID textual uppercase remains the same SQL identity', upper, 'passed')
with_proofs = copy.deepcopy(base)
with_proofs['resolution'].update(impact_snapshot_id=ident('impact'), approval_binding_id=ident('approval'))
check('ordinary writer cannot opt into a historical double-proof branch', with_proofs, 'rejected')
with_proofs['mode'] = 'historical_head_read'
check('physical double-proof shape has no historical admission grant', with_proofs, 'passed')
assert 'named exact historical/special contract version and purpose' in checks[-1]['result']['missingEvidence']
with_existing = copy.deepcopy(base)
with_existing['before_control'] = copy.deepcopy(control)
check('created cannot reset an existing control', with_existing, 'rejected')

for action, after in [('quarantine', 'quarantined'), ('unquarantine', 'active'), ('invalidate', 'invalidated')]:
    r = copy.deepcopy(resolution)
    r.update(id=ident('next-' + action), before_version='1', after_version='2',
             before_status='active', after_status=after, action=action,
             previous_resolution_id=resolution['id'], impact_snapshot_id=ident('impact'),
             approval_binding_id=ident('approval'))
    c = copy.deepcopy(control)
    c.update(version='2', status=after, current_resolution_id=r['id'])
    case = {'mode': 'disposition', 'resolution': r, 'after_control': c,
            'before_control': control, 'previous_resolution': resolution, 'subject': subject}
    check(action + ' exact continuous parent-shaped transition still needs actual proof reader', case, 'passed')
    for key in ('impact_snapshot_id', 'approval_binding_id'):
        bad = copy.deepcopy(case); bad['resolution'][key] = None
        check(action + ' cannot omit ' + key, bad, 'rejected')
    for key, value in [('collection_id', ident('other')), ('after_version', '2'), ('after_status', 'quarantined')]:
        bad = copy.deepcopy(case); bad['previous_resolution'][key] = value
        check(action + ' predecessor mutation ' + key, bad, 'rejected')
    bad = copy.deepcopy(case); bad['before_control']['version'] = '2'
    check(action + ' locked before CAS mismatch', bad, 'rejected')
    bad = copy.deepcopy(case); bad['previous_resolution'] = None
    check(action + ' missing full predecessor', bad, 'rejected')
    bad = copy.deepcopy(case); bad['before_control'] = None
    check(action + ' missing locked before row', bad, 'rejected')
    bad = copy.deepcopy(case)
    bad['previous_resolution'].update(action='quarantine', before_version='1', after_version='4',
                                      before_status='active', after_status='quarantined',
                                      previous_resolution_id=ident('older'),
                                      impact_snapshot_id=ident('older-impact'), approval_binding_id=ident('older-approval'))
    bad['resolution'].update(before_version='4', after_version='5', before_status='quarantined')
    bad['before_control'].update(version='4', status='quarantined')
    bad['after_control'].update(version='5')
    check(action + ' cannot consume a predecessor whose own versions jump', bad, 'rejected')
    bad = copy.deepcopy(case)
    bad['previous_resolution']['id'] = bad['resolution']['id'].upper()
    bad['resolution']['previous_resolution_id'] = bad['previous_resolution']['id']
    bad['before_control']['current_resolution_id'] = bad['previous_resolution']['id']
    check(action + ' immutable predecessor and new row cannot share SQL UUID PK', bad, 'rejected')
    if action != 'invalidate':
        bad = copy.deepcopy(case)
        bad['resolution']['before_status'] = 'invalidated'
        check(action + ' cannot revive invalidated', bad, 'rejected')

for name, row in [('resolution', resolution), ('after_control', control)]:
    for key in row:
        bad = copy.deepcopy(base); del bad[name][key]
        check('full DTO required: missing ' + name + '/' + key, bad, 'rejected')
bad = copy.deepcopy(base); bad['resolution']['clientProofChoice'] = True
check('no extra proof selection field on internal raw DTO', bad, 'rejected')
assert hashlib.sha256(MODEL.read_bytes()).hexdigest() == MODEL_SHA
result = {'candidateVersion': VERSION, 'scope': 'finite structural witnesses only; no SQL or issued source',
          'originalModelSha256': MODEL_SHA, 'fixture': base, 'checks': checks,
          'actualR': None, 'domainWrites': False, 'historicalProofSuccessProven': False}
text = json.dumps(result, ensure_ascii=False, indent=2) + '\n'
target = HERE / '语义守卫有限正反例.json'
import sys
if '--check' in sys.argv:
    assert target.read_text() == text, 'stale finite evidence'
else:
    target.write_text(text)
print(json.dumps({'checks': len(checks), 'allPassed': True, 'actualAdmission': 'incomplete'}, ensure_ascii=False))
