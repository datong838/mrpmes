#!/usr/bin/env python3
"""Generate narrowly source-pinned business labels; never change input or Schema."""
import hashlib
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
OUT = REPO / 'docs/产品可视化/原型/src/quality-branch-business-labels.json'
EVIDENCE = REPO / 'docs/产品可视化/核查/质量分支业务标签来源.json'
checks = []


def require(ok, text):
    if not ok:
        raise ValueError(text)
    checks.append(text)


def read(path):
    raw = (REPO / path).read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()


def pointer(data, location):
    for part in location.split('/')[1:]:
        part = part.replace('~1', '/').replace('~0', '~')
        data = data[int(part)] if isinstance(data, list) else data[part]
    return data


def pinned(ref):
    data, sha = read(ref['path'])
    require(sha == ref['sha256'], 'actual bytes SHA: ' + ref['path'])
    return pointer(data, ref.get('pointer', ''))


def fields(obj):
    yield from obj.get('fields', [])
    for branch in obj.get('branches', []):
        for variant in branch.get('variants', []):
            yield from fields(variant)


state, _ = read('docs/project-memory/10-当前设计状态.json')
require(state['working_model']['version'] == '161-integrated516', 'explicit current161')
pinned(state['working_model'])
selection_ref = state[state['current_candidate_submission_selection_key']]
selection = pinned(selection_ref)
forms, _ = read('docs/产品可视化/原型/public/data/forms.json')
direct, _ = read('docs/产品可视化/原型/src/direct-branch-trial-sources.json')
external, _ = read('docs/产品可视化/原型/src/quality-external-branch-trial-sources.json')
require(direct['modelSource'] == state['working_model'] == external['modelSource'], 'both actual trial directories use current model')
identities = {
 'quality.releaseExemptQuantity': ('UNIT515-e8c6aa2254da435cd990d1df', 'AV458-3f747805207eca954093', 'payload.scope'),
 'quality.approveDisposition': ('UNIT515-d807f8b06406a9dfb7276a82', 'AV458-5182b6244a9ed1a19ced', 'payload.scope'),
 'quality.measurementAttempt.recordStarted': ('UNIT515-9acf21ffd7649ddb046ef0c4', 'AV458-8cece25a405c3911a4cb', 'payload.startAuthority'),
}
labels = {
 'payload.scope.purpose': '用途类型',
 'payload.scope.customerId': '指定客户',
 'payload.scope.workOperationId': '指定工序任务',
 'payload.startAuthority.kind': '开始依据类型',
 'payload.startAuthority.nativeExecutionId': '原生执行记录',
 'payload.startAuthority.manualAssignmentInputRevisionId': '受控人工派工资料修订',
 'payload.attemptControl.id': '测量尝试控制身份',
 'payload.attemptControl.expectedVersion': '尝试控制读取版本',
 'payload.sourceInputRevisionId': '真实开始证据资料修订',
 'payload.actualStateOperatorId': '实际状态登记员工',
 'payload.startedAt': '实际开始时刻',
}
options = {
 'production': '生产用途',
 'specified_customer': '指定客户用途',
 'specified_operation': '指定工序用途',
 'scrap_disposal': '报废处置用途',
 'supplier_return': '供应商退货用途',
 'native': '原生执行记录依据',
 'controlled_manual': '受控人工派工依据',
}
output_forms = []
selected_sources = []
for code, (unit, av, at) in identities.items():
    form = next(f for f in forms['actions'] if f['unit'] == unit)
    require(form['av'] == av and form['code'] == code, 'current form identity ' + code)
    require(not any(form.get(k) for k in ['selectedDeltas', 'overlayFields', 'semanticDelta']), 'no form overlay ' + code)
    ri = next(i for i, r in enumerate(selection['rows']) if r['unitKey'] == unit)
    row = selection['rows'][ri]
    require(row['actionVariantKey'] == av and row['commandCode'] == code and row['designCandidateSelected'] is True, 'actual516 identity ' + code)
    selected_sources.append({**selection_ref, 'pointer': '/rows/' + str(ri)})
    pin = next(b for b in direct['branches'] + external['branches'] if b['unit'] == unit and b['at'] == at)
    require(all(pin[k] == form[k] for k in ['unit', 'av', 'code', 'selection', 'rootSource']), 'exact trial directory identity/root ' + code)
    pinned(form['rootSource'])
    branch = next(b for b in form['branches'] if b['at'] == at and b['kind'] == 'oneOf')
    original = pinned(branch['source'])
    require(original['oneOf'] == branch['schema'] == pin['branchSchema'], 'complete original oneOf equality ' + code)
    container_path = at
    container_label = {'quality.releaseExemptQuantity': '免检适用范围', 'quality.approveDisposition': '处置批准用途范围', 'quality.measurementAttempt.recordStarted': '真实启动依据'}[code]
    container_count = 0
    selected = []
    seen = set()
    for field in fields(form):
        path = field['path']
        if '[]' in path:
            continue
        is_container = path == container_path
        if code != 'quality.measurementAttempt.recordStarted' and path not in list(labels)[:3] and not is_container:
            continue
        if code == 'quality.measurementAttempt.recordStarted' and path not in list(labels)[3:] and not is_container:
            continue
        source = field['source']
        identity = (path, source['path'], source['sha256'], source['pointer'])
        if identity in seen:
            continue
        seen.add(identity)
        node = pinned(source)
        excluded = ['type', 'description', 'title', '$comment'] + (['properties', 'required', 'oneOf', 'not'] if is_container else [])
        constraints = {k: v for k, v in node.items() if k not in excluded}
        require(field['constraints'] == constraints, 'exact original leaf constraints ' + code + ':' + path + ':' + source['pointer'])
        require(not any(k in node for k in ['$ref', 'anyOf', 'allOf', 'items']) and (is_container or not any(k in node for k in ['oneOf', 'properties'])), 'exact direct container or nonarray scalar ' + path)
        if is_container:
            container_count += 1
        raw_options = node.get('enum', [node['const']] if 'const' in node else [])
        require(all(v in options for v in raw_options), 'all exact raw options have reviewed labels ' + path)
        selected.append({'path': path, 'source': source, 'constraints': field['constraints'], 'label': container_label if is_container else labels[path],
                         'options': {v: options[v] for v in raw_options}})
    expected = 9 if code == 'quality.measurementAttempt.recordStarted' else (6 if code == 'quality.approveDisposition' else 5)
    require(len(selected) == expected + container_count, 'bounded exact source positions ' + code)
    require(container_count == len({(f['source']['path'], f['source']['pointer']) for f in fields(form) if f['path'] == container_path}), 'only actually projected containers, none invented ' + code)
    output_forms.append({k: form[k] for k in ['unit', 'av', 'code', 'selection', 'rootSource']} | {'fields': selected})
warning = '标签只解释原字段与原枚举，不表示已批准、已放行、仪器已启动或检测成功；不填写员工、时间、引用、NULL或其它业务值。'
output = {'modelSource': state['working_model'], 'forms': output_forms, 'scopeWarning': warning}
encoded = (json.dumps(output, ensure_ascii=False, indent=2) + '\n').encode()
OUT.write_bytes(encoded)
reading = []
for name, extent in [
 ('64-U9质量客诉模具生命周期详细方案.md', 'lines105-117: 原测量、判定、处置、真实放行分别负责；客户/工序受限'),
 ('269-U21采样物理尝试与样件处置十一公开契约设计.md', 'sections1-3: 实际员工与登录账号区分；recordStarted登记真实开始依据，不发仪器指令'),
 ('275-U21免检许可八动作公共候选与全源准入详细方案.md', 'sections1-2: 真basis/current control/本次范围/独立批准；purpose与客户工序关系由服务核'),
 ('277-U21强制质量义务免检政策与审批映射详细设计.md', 'sections3-5: 非豁免义务、独立批准、政策范围/事实/签发分责'),
]:
    path = 'docs/system/新MES系统设计/' + name
    sha = hashlib.sha256((REPO / path).read_bytes()).hexdigest()
    reading.append({'path': path, 'sha256': sha, 'actualReading': extent})
evidence = {'status': 'FINITE_SOURCE_LABEL_GENERATION_NOT_UI_OR_BUSINESS_VALIDATION',
 'counts': {'forms': len(output_forms), 'fieldSourcePositions': sum(len(f['fields']) for f in output_forms),
            'distinctFormPaths': sum(len(set(x['path'] for x in f['fields'])) for f in output_forms)},
 'finiteChecks': len(checks), 'checks': checks, 'actualReading': reading, 'selectionSources': selected_sources,
 'output': {'path': str(OUT.relative_to(REPO)), 'sha256': hashlib.sha256(encoded).hexdigest()},
 'generator': {'path': str(Path(__file__).resolve().relative_to(REPO)), 'sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest()},
 'scopeWarning': warning, 'samePathDifferentSourceRetained': True,
 'excluded': ['arrays and member fields', 'grantPieceRelease and other actions', 'automatic input adoption or cleanup', 'new approval/person/time fields'],
 'businessFactsGenerated': False, 'schemaOrModelModified': False, 'sharedFilesModified': False,
 'buildExecuted': False, 'browserExecuted': False}
EVIDENCE.write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'counts': evidence['counts'], 'finiteChecks': len(checks), 'outputSha256': evidence['output']['sha256']}))
