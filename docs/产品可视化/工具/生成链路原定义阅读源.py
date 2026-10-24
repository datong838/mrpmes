#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""仅六链实际结果/回执出处，按原字节和原JSON指针生成只读定义。"""
import argparse
import ast
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / 'docs/产品可视化/原型/src'
TARGET = SRC / 'journey-source-definitions.json'
MODEL_PATH = 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
MODEL_SHA = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
FAMILIES = {
    'procurement': ('procurement-receipt', 'bindings', ['resultSource']),
    'warehouse': ('warehouse-facts', 'references', ['rootSource', 'responseSource']),
    'mold': ('mold-custody', 'references', ['rootSource', 'responseSource']),
    'equipment': ('equipment-restoration', 'references', ['rootSource', 'responseSource']),
    'energy': ('energy-facts', 'bindings', ['resultSource']),
    'people': ('people-payroll', 'anchors', ['resultSource']),
}
COMPONENTS = {'procurement': 'ProcurementReceiptJourneyReview.jsx',
              'warehouse': 'WarehouseFactsJourneyReview.jsx', 'mold': 'MoldCustodyJourneyReview.jsx',
              'equipment': 'EquipmentRestorationJourneyReview.jsx', 'energy': 'EnergyFactsJourneyReview.jsx',
              'people': 'PeoplePayrollJourneyReview.jsx'}
# PeoplePayrollJourneyNode 调 peoplePayrollAnchors(node) 的准确 page/code 选择。
# 其余8条仅广义guard，没有该图节点结果按钮，不纳本目录。
PEOPLE_NODE_CODES = {
    'HR-01': {'master.employee.createDraft', 'master.employee.reviseDraft',
              'master.employee.publishDraft', 'employee.assignEffective',
              'employee.renewContract', 'qualification.approve'},
    'HR-02': {'payroll.calculateDraft'},
    'HR-03': {'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust'},
    'FIN-04': {'payment.registerActual'},
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read(path):
    data = (ROOT / path).read_bytes()
    return data, json.loads(data)


def reference(path, pointer=''):
    data = (ROOT / path).read_bytes()
    return {'path': path, 'sha256': digest(data), 'pointer': pointer}


def generate():
    state_path = 'docs/project-memory/10-当前设计状态.json'
    _, state = read(state_path)
    selected = state['working_model']
    assert selected['path'] == MODEL_PATH and selected['sha256'] == MODEL_SHA
    assert digest((ROOT / MODEL_PATH).read_bytes()) == MODEL_SHA
    # 固定采用本图真实节点的page/code，不以整个guard清单冒按钮范围。
    actual_people = {}
    people_js = (SRC / 'people-payroll-journey.js').read_text()
    for line in people_js.splitlines():
        match = re.match(r"^n\('[^']*','[^']*',\d+,'[^']*','[^']*','([^']*)',(\[[^\]]*\])", line)
        if match:
            codes = ast.literal_eval(match.group(2))
            if codes:
                actual_people.setdefault(match.group(1), set()).update(codes)
    assert actual_people == PEOPLE_NODE_CODES, '人员图节点选择已变化，需先复核真实回调范围'
    entries = {}
    inputs = []
    occurrences = 0
    excluded = []
    verified = {}
    for flow, (stem, key, properties) in FAMILIES.items():
        path = f'docs/产品可视化/原型/src/{stem}-journey-sources.json'
        _, pins = read(path)
        model = pins.get('modelSource', pins.get('guard', {}).get('model'))
        assert model['path'] == MODEL_PATH and model['sha256'] == MODEL_SHA
        inputs.append({'flow': flow, 'source': reference(path),
                       'selector': key, 'schemaProperties': properties,
                       'callbackComponent': reference(f'docs/产品可视化/原型/src/{COMPONENTS[flow]}'),
                       'callbackHelper': reference(f'docs/产品可视化/原型/src/{stem}-journey.js')})
        for index, item in enumerate(pins[key]):
            if flow == 'people' and item['code'] not in PEOPLE_NODE_CODES.get(item['pageId'], set()):
                excluded.append({'flow': flow, 'unit': item['unit'], 'reason': '广义守卫；无本图节点结果按钮'})
                continue
            for prop in properties:
                original = item[prop]
                q = {k: original[k] for k in ['path', 'sha256', 'pointer'] if k in original}
                assert 'pointer' not in q or (isinstance(q['pointer'], str) and (q['pointer'] == '' or q['pointer'].startswith('/')))
                if q['path'] not in verified:
                    raw, obj = read(q['path'])
                    verified[q['path']] = (digest(raw), obj)
                actual_sha, obj = verified[q['path']]
                assert actual_sha == q['sha256'], q
                for part in q.get('pointer', '').split('/')[1:]:
                    part = part.replace('~1', '/').replace('~0', '~')
                    obj = obj[int(part)] if isinstance(obj, list) else obj[part]
                assert isinstance(obj, (dict, bool)), ('not schema node', q)
                identity = (q['path'], q['sha256'], ('present:' + q['pointer']) if 'pointer' in q else 'absent')
                use = {'flow': flow, 'unit': item['unit'], 'av': item['av'], 'code': item['code'],
                       'pinSource': reference(path, f'/{key}/{index}/{prop}')}
                if identity not in entries:
                    entries[identity] = {'reference': q, 'schema': obj, 'uses': []}
                else:
                    assert entries[identity]['schema'] == obj
                entries[identity]['uses'].append(use)
                occurrences += 1
    return {
        'purpose': '六链实际结果/回执按钮的原Schema定义，只读、不展开外部引用、不生成业务值',
        'definitionOnly': True,
        'modelSource': {'path': MODEL_PATH, 'sha256': MODEL_SHA},
        'selectionRule': '10.working_model精确path/SHA；按六链现有pins实际回调结果/回执引用选取',
        'inputs': inputs,
        'counts': {'occurrences': occurrences, 'uniqueReferences': len(entries),
                   'uniqueSchemaFiles': len(verified), 'excludedPeopleGuardOnly': len(excluded)},
        'excluded': excluded,
        'entries': [entries[k] for k in sorted(entries)],
        'limits': ['非动作采用/正文节点不纳', '外部$ref原样保留，不猜展开',
                   '未执行Schema引擎/业务/API/浏览器', '原定义固定值和枚举不是已发生业务结果'],
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    obj = generate()
    output = (json.dumps(obj, ensure_ascii=False, indent=2) + '\n').encode()
    if args.check:
        assert TARGET.read_bytes() == output, '目录与原源不一致，须重新生成'
    else:
        TARGET.write_bytes(output)
    print(json.dumps({'status': 'PASS', 'mode': 'check' if args.check else 'generate',
                      **obj['counts'], 'sha256': digest(output), 'bytes': len(output)}, ensure_ascii=False))
