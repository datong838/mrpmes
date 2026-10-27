# coding: utf-8
"""Unissued offline candidate: resolution/control relationships, never write authority.

Inputs are full internal rows, not additions to the closed public B. Schema
validation is performed against fixed candidate mirror files before relationships.
Proofs/history/source qualification deliberately remain incomplete here.
"""
import json
import hashlib
import re
import atexit
import subprocess
from pathlib import Path
from uuid import UUID

from jsonschema import Draft202012Validator, FormatChecker, validators, exceptions

HERE = Path(__file__).resolve().parent
MIRRORS = HERE.parent / '模型与镜像'
VERSION = 'sampling.collection.birth.local.1'
RESOLUTION = 'quality_sampling_collection_resolution'
CONTROL = 'quality_sampling_collection_control'
ROOT_FIELDS = ('tenant_id', 'control_id', 'collection_id', 'inspection_id')
MAX_BIGINT = 9223372036854775807
MIRROR_PINS = {
    CONTROL: '2cc3101b384d06f038087a2b26c6a387a205d16f7042c252d37654a9379472e1',
    RESOLUTION: '0dfc8cb6ad0432ea01ca1ae086fa2c5cafa2aa5e2d208b74d8e1823f17b6b375',
}
_bridge = None


def _close_bridge():
    if _bridge is not None and _bridge.poll() is None:
        _bridge.stdin.close()
        _bridge.wait(timeout=5)


atexit.register(_close_bridge)


def _ecma_pattern(validator, pattern, value, schema):
    """Use the existing pinned Node Unicode RegExp engine, including child schemas."""
    global _bridge
    if not isinstance(value, str):
        return
    if _bridge is None:
        root = next(p for p in HERE.parents if (p / 'HANDOFF.md').is_file())
        bridge_path = root / 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs'
        assert hashlib.sha256(bridge_path.read_bytes()).hexdigest() == '61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23'
        _bridge = subprocess.Popen([
            '/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',
            str(bridge_path)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    _bridge.stdin.write(json.dumps({'pattern': pattern, 'value': value}) + '\n')
    _bridge.stdin.flush()
    result = json.loads(_bridge.stdout.readline())
    assert result['ok'], result
    if not result['matched']:
        yield exceptions.ValidationError('fixed Node ECMAScript Unicode pattern mismatch')


_VALIDATOR = validators.extend(Draft202012Validator, {'pattern': _ecma_pattern})
validators.validates('https://json-schema.org/draft/2020-12/schema')(_VALIDATOR)


def _uuid(value):
    return str(UUID(value)) if isinstance(value, str) else None


def _same(a, b):
    # UUID textual case is not a distinct physical identity in PostgreSQL.
    try:
        return _uuid(a) == _uuid(b) and a is not None and b is not None
    except (ValueError, AttributeError):
        return False


def _version(value):
    if not isinstance(value, str) or len(value) > 19 or not re.fullmatch(r'0|[1-9][0-9]*', value):
        return None
    n = int(value)
    return n if n <= MAX_BIGINT else None


def _schema_errors(table, row):
    path = MIRRORS / f'{table}.{VERSION}.schema.json'
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != MIRROR_PINS[table]:
        return [table + ':fixed mirror byte pin mismatch']
    schema = json.loads(raw)
    _VALIDATOR.check_schema(schema)
    return [f'{table}:{list(e.absolute_path)}:{e.message}'
            for e in _VALIDATOR(schema, format_checker=FormatChecker()).iter_errors(row)]


def inspect_resolution(*, mode, resolution, after_control, subject,
                       before_control=None, previous_resolution=None):
    """Check a fixed new birth, a proposed disposition, or a history head.

    Returns structuralStatus separately from admission. No truthy permission,
    approval UUID or caller-supplied `passed` flag can upgrade admission. This
    helper does not implement an issuer, authoritative source collector or DB.
    """
    errors = []
    missing = []
    if mode not in ('ordinary_new_birth', 'disposition', 'historical_head_read'):
        errors.append('unknown internal reader/writer mode')
    for table, row in [(RESOLUTION, resolution), (CONTROL, after_control)]:
        errors.extend(_schema_errors(table, row))
    if before_control is not None:
        errors.extend(_schema_errors(CONTROL, before_control))
    if previous_resolution is not None:
        errors.extend(_schema_errors(RESOLUTION, previous_resolution))
    # A full selected161 business_subject row has these six fields. No
    # synthetic nullable target slots and no bridge row_version as target CAS.
    expected_subject = {'id', 'tenant_id', 'created_at', 'row_version', 'subject_kind', 'object_id'}
    if not isinstance(subject, dict) or set(subject) != expected_subject:
        errors.append('full business_subject row required')
    elif (not isinstance(subject['created_at'], str)
          or not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z', subject['created_at'])
          or not FormatChecker().conforms(subject['created_at'], 'date-time')):
        errors.append('subject requires exact UTC-six server timestamp shape')
    if errors:
        return _result(errors, missing)
    r, c = resolution, after_control
    b, a = _version(r['before_version']), _version(r['after_version'])
    if b is None or a is None or a != b + 1 or a < 1:
        errors.append('exact signed64 continuous resolution versions required')
    if _version(c['version']) != a or c['status'] != r['after_status']:
        errors.append('current head must equal resolution after version/status')
    for key, target in [('tenant_id', 'tenant_id'), ('control_id', 'id'),
                        ('collection_id', 'collection_id'), ('inspection_id', 'inspection_id')]:
        if not _same(r[key], c[target]):
            errors.append('resolution/control wrong parent:' + key)
    if not _same(c['current_resolution_id'], r['id']):
        errors.append('current resolution must be the actual complete resolution')
    if (subject['subject_kind'] != CONTROL or not _same(subject['tenant_id'], c['tenant_id'])
            or not _same(subject['object_id'], c['id'])
            or not _same(subject['id'], c['formal_subject_id'])
            or c['formal_subject_kind'] != CONTROL):
        errors.append('full business_subject bridge must target this actual control')
    if _version(subject['row_version']) in (None, 0):
        errors.append('bridge row_version must be a real positive signed64 value')
    both_null = r['impact_snapshot_id'] is None and r['approval_binding_id'] is None
    both_present = r['impact_snapshot_id'] is not None and r['approval_binding_id'] is not None
    if not (both_null or both_present):
        errors.append('one NULL proof is never allowed')
    if r['action'] == 'created':
        if not (b == 0 and a == 1 and r['before_status'] is None
                and r['previous_resolution_id'] is None and r['after_status'] == 'active'):
            errors.append('created is exactly 0 to 1 active with empty predecessor')
        if before_control is not None or previous_resolution is not None:
            errors.append('created cannot reset an existing control/history')
        if mode == 'disposition':
            errors.append('disposition cannot use created')
        if mode == 'ordinary_new_birth' and not both_null:
            errors.append('ordinary new writer fixes both proofs NULL')
        if both_present:
            missing.extend(['named exact historical/special contract version and purpose',
                            'complete actual impact and approval originals with current qualified reader'])
    else:
        if mode == 'ordinary_new_birth':
            errors.append('ordinary birth cannot smuggle a later disposition')
        if not both_present:
            errors.append('later disposition requires both real proof references')
        targets = {'quarantine': 'quarantined', 'unquarantine': 'active', 'invalidate': 'invalidated'}
        if r['action'] not in targets or r['after_status'] != targets.get(r['action']):
            errors.append('disposition result must match the actual action')
        if b is None or b < 1 or r['before_status'] is None or r['previous_resolution_id'] is None:
            errors.append('later disposition must retain actual before state and predecessor')
        if r['before_status'] == 'invalidated' and r['after_status'] != 'invalidated':
            errors.append('invalidated is terminal')
        if previous_resolution is None:
            errors.append('complete predecessor row required, not only an ID')
        else:
            p = previous_resolution
            if _same(p['id'], r['id']):
                errors.append('two immutable resolution rows cannot share one SQL UUID primary key')
            pb, pa = _version(p['before_version']), _version(p['after_version'])
            if pb is None or pa is None or pa != pb + 1 or pa < 1:
                errors.append('predecessor itself must have exact continuous signed64 versions')
            if p['action'] != 'created' and p['after_status'] != targets.get(p['action']):
                errors.append('predecessor disposition result must match its actual action')
            if p['previous_resolution_id'] is not None and any(
                    _same(p['previous_resolution_id'], known['id']) for known in (p, r)):
                errors.append('predecessor cannot point to itself or this newer immutable resolution')
            for key in ROOT_FIELDS:
                if not _same(p[key], r[key]):
                    errors.append('predecessor wrong parent:' + key)
            if (not _same(p['id'], r['previous_resolution_id']) or _version(p['after_version']) != b
                    or p['after_status'] != r['before_status']):
                errors.append('exact predecessor ID, version and state required')
        if mode == 'disposition':
            if before_control is None:
                errors.append('disposition needs full locked before control')
            else:
                old = before_control
                for key in ('tenant_id', 'id', 'collection_id', 'inspection_id', 'formal_subject_id'):
                    if not _same(old[key], c[key]):
                        errors.append('before/after control changed identity:' + key)
                if (_version(old['version']) != b or old['status'] != r['before_status']
                        or not _same(old['current_resolution_id'], r['previous_resolution_id'])):
                    errors.append('actual before CAS/head mismatch')
        missing.extend(['complete actual impact snapshot, origin bridge/version and full impact membership',
                        'actual command-specific approval, independent actor, valid window and consumption CAS'])
    missing.extend(['fixed authoritative source set, current purpose/IAM/period and producer registration',
                    'complete atomic collection/member/subject/receipt/snapshot/outbox write-set qualification'])
    return _result(errors, missing)


def _result(errors, missing):
    return {'candidateVersion': VERSION,
            'structuralStatus': 'rejected' if errors else 'passed',
            'admission': 'rejected' if errors else 'incomplete',
            'errors': errors, 'missingEvidence': list(dict.fromkeys(missing)),
            'actualWriterAuthorized': False, 'historicalProofSuccessProven': False,
            'actualR': None}
