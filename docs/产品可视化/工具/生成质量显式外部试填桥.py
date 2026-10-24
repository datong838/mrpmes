#!/usr/bin/env python3
"""Generate one source-pinned external trial bridge; never alter source Schemas."""
import hashlib
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
UNIT = 'UNIT515-e8c6aa2254da435cd990d1df'
AV = 'AV458-3f747805207eca954093'
CODE = 'quality.releaseExemptQuantity'
AT = 'payload.scope'
BASE = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse463/contracts/'
OUT = REPO / 'docs/产品可视化/原型/src/quality-external-branch-trial-sources.json'
EVIDENCE = REPO / 'docs/产品可视化/核查/质量显式外部试填桥来源验证.json'
checks = []


def require(ok, message):
    if not ok:
        raise ValueError(message)
    checks.append(message)


def read(path):
    raw = (REPO / path).read_bytes()
    return json.loads(raw), hashlib.sha256(raw).hexdigest()


def pointer(data, location):
    node = data
    for part in location.split('/')[1:]:
        part = part.replace('~1', '/').replace('~0', '~')
        node = node[int(part)] if isinstance(node, list) else node[part]
    return node


def pinned(ref):
    data, sha = read(ref['path'])
    require(sha == ref['sha256'], 'source SHA: ' + ref['path'])
    return pointer(data, ref.get('pointer', ''))


def identity(row):
    require(row['unitKey'] == UNIT and row['actionVariantKey'] == AV and row['commandCode'] == CODE,
            'exact selected identity')


state, _ = read('docs/project-memory/10-当前设计状态.json')
require(state['working_model']['version'] == '161-integrated516', 'explicit selected161 model')
pinned(state['working_model'])
selection_ref = state[state['current_candidate_submission_selection_key']]
selection = pinned(selection_ref)
ri = next(i for i, r in enumerate(selection['rows']) if r['unitKey'] == UNIT)
row = selection['rows'][ri]
identity(row)
require(row['designCandidateSelected'] is True and row['callerMode'] == 'interactive_main', 'selected candidate not runtime grant')
ei = next(i for i, r in enumerate(selection['entries']) if r['unitKey'] == UNIT)
entry = selection['entries'][ei]
identity(entry)
require(entry['pageId'] == 'QLT-03' and entry['designCandidateSelected'] is True
        and entry['runtimePermissionIssued'] is False, 'actual QLT03 entry, runtime permission not issued')
selection_source = {**selection_ref, 'pointer': '/rows/' + str(ri)}
selection_chain = [selection_source]
# Follow only this actual identity's declared inheritance to its selected five roles.
ledger, current = selection, row
for _ in range(5):
    if 'fiveSchemaRoles' in current:
        break
    inherited = current['inheritFrom']
    parent_ref = ledger[inherited['source']]
    ledger = pinned(parent_ref)
    current = pointer(ledger, inherited['pointer'])
    identity(current)
    selection_chain.append({**parent_ref, 'pointer': inherited['pointer']})
require('fiveSchemaRoles' in current, 'selected role resolved through declared inheritance')
logical = current['fiveSchemaRoles']['logicalRequest']
require(logical['path'] == BASE + 'normal443.releaseExemptQuantity.logicalRequest.schema.json', 'only allowed logical role path')
logical_schema = pinned(logical)
require(logical_schema['$id'] == logical['uri'], 'selected logical URI matches actual resource id')

forms, _ = read('docs/产品可视化/原型/public/data/forms.json')
form = next(f for f in forms['actions'] if f['unit'] == UNIT)
require(form['av'] == AV and form['code'] == CODE and form['selection'] == 'logicalRequest.business', 'exact current form selection')
require(not form.get('selectedDeltas') and not form.get('overlayFields') and not form.get('semanticDelta'), 'no unmaterialized form overlay or semantic delta')
root = form['rootSource']
require(root['path'] == logical['path'] and root['sha256'] == logical['sha256']
        and root['pointer'] == '/properties/business', 'B root equals selected logical business')
root_node = pinned(root)
uri = 'urn:mrpmes:warehouse463:normal443.releaseExemptQuantity.business'
require(root_node == {'$ref': uri}, 'one exact root external ref node, no ignored siblings')
leaf_path = BASE + 'normal443.releaseExemptQuantity.business.schema.json'
leaf, leaf_sha = read(leaf_path)
require(leaf['$id'] == uri, 'external ref URI resolves exact business id')
leaf_ref = {'path': leaf_path, 'sha256': leaf_sha, 'pointer': ''}
branch_pointer = '/properties/payload/properties/scope'
branch_node = pointer(leaf, branch_pointer)
branch = next(b for b in form['branches'] if b['at'] == AT and b['kind'] == 'oneOf')
require(branch['source'] == {**leaf_ref, 'pointer': branch_pointer}, 'projection branch source is resolved node')
require(branch['schema'] == branch_node['oneOf'], 'projected oneOf equals original branch')
require(len(branch['variants']) == 3, 'three original scope variants only')
variants = []
for i, literal in enumerate(['production', 'specified_customer', 'specified_operation']):
    node = branch_node['oneOf'][i]
    require(node['type'] == 'object' and node['additionalProperties'] is False, 'original closed object variant ' + str(i))
    prop = node['properties']['purpose']
    require(prop == {'const': literal} and prop['const'] is not None and prop['const'] is not True,
            'only direct purpose string literal ' + str(i))
    variant = next(v for v in branch['variants'] if v['index'] == i)
    f = next(f for f in variant['fields'] if f['path'] == AT + '.purpose')
    source = {**leaf_ref, 'pointer': branch_pointer + '/oneOf/' + str(i) + '/properties/purpose'}
    require(f['source'] == source and f['constraints'] == prop, 'exact source field projection ' + str(i))
    variants.append({'index': i, 'fields': [{'path': f['path'], 'source': source,
                                         'constraints': prop, 'type': f['type']}]})
bridge_chain = [{'from': root, 'refUri': uri, 'to': {**leaf_ref, 'resourceId': uri},
                 'branchPathAfterResolution': branch_pointer}]
warning = ('Only trial scope purpose. Actual basis/control/quantity/UOM/source/current permission, '
           'independent approval and full-source validity remain UNKNOWN. Retained old customer/operation '
           'refs may violate the closed object; no cleanup, NULL, approval or compatibility is inferred.')
branch_pin = {'unit': UNIT, 'av': AV, 'code': CODE, 'selection': form['selection'], 'rootSource': root,
              'at': AT, 'source': branch['source'], 'branchSchema': branch_node['oneOf'],
              'variants': variants, 'selectionSource': selection_source,
              'selectionChain': selection_chain, 'selectedLogicalSource': logical,
              'selectionEntrySource': {**selection_ref, 'pointer': '/entries/' + str(ei)},
              'bridgeChain': bridge_chain, 'sourceWarning': warning}
output = {'kind': 'one_explicit_external_trial_bridge_not_runtime_admission',
          'modelSource': state['working_model'],
          'counts': {'branches': 1, 'units': 1, 'variants': 3, 'positions': 3, 'externalRefEdges': 1},
          'branches': [branch_pin], 'sourceWarning': warning,
          'excluded': ['grantPieceRelease.basis and all external variant refs', 'nested physicalSelection refs',
                       'requirement true constants', 'NULL constants or auto NULL/empty arrays',
                       'parent required/not/closed-object cleanup', 'any other external bridge']}
encoded = (json.dumps(output, ensure_ascii=False, indent=2) + '\n').encode()
require(encoded == (json.dumps(output, ensure_ascii=False, indent=2) + '\n').encode(), 'deterministic serialization')
OUT.write_bytes(encoded)
evidence = {'status': 'SOURCE_GENERATION_FINITE_CHECKS_NOT_UI_OR_RUNTIME_VALIDATION',
            'counts': output['counts'], 'checks': checks, 'finiteChecks': len(checks),
            'sources': {'selectionSource': selection_source, 'selectionChain': selection_chain,
                        'selectionEntrySource': branch_pin['selectionEntrySource'],
                        'selectedLogicalSource': logical, 'bridgeChain': bridge_chain,
                        'branch': branch['source']},
            'output': {'path': str(OUT.relative_to(REPO)), 'sha256': hashlib.sha256(encoded).hexdigest()},
            'generator': {'path': str(Path(__file__).resolve().relative_to(REPO)),
                          'sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest()},
            'excluded': output['excluded'], 'sourceWarning': warning,
            'idempotence': 'Deterministic bytes; re-running overwrites only two designated generated files.',
            'sharedFilesModified': False, 'schemaOrModelModified': False,
            'buildExecuted': False, 'browserExecuted': False, 'runtimePermissionIssued': False}
EVIDENCE.write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'counts': output['counts'], 'finiteChecks': len(checks), 'outputSha256': hashlib.sha256(encoded).hexdigest()}))
