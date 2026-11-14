"""Read-only extraction of the three selected operation-type contracts.

Only writes this package's evidence. No source edits, runtime permissions or
producer registrations follow from resolving a schema. Run --check to compare.
"""
import argparse
import copy
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').is_file())
U25 = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
SELECT = U25 + 'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
OUTPUT = HERE / '工序类型三身份准确合同.json'


def build():
    docs, pins, registry, duplicates = {}, {}, {}, {}

    def register(value, path, pointer='', base=''):
        if isinstance(value, dict):
            base = value.get('$id', base)
            if '$id' in value:
                location = (path, pointer)
                if base in registry and registry[base] != location:
                    duplicates.setdefault(base, [registry[base]]).append(location)
                else:
                    registry[base] = location
            for key, child in value.items():
                register(child, path, pointer + '/' + key.replace('~', '~0').replace('/', '~1'), base)
        elif isinstance(value, list):
            for index, child in enumerate(value):
                register(child, path, pointer + '/' + str(index), base)

    def load(path, expected=None):
        if path not in docs:
            raw = (ROOT / path).read_bytes()
            pins[path] = hashlib.sha256(raw).hexdigest()
            docs[path] = json.loads(raw)
            register(docs[path], path)
        if expected:
            assert pins[path] == expected, path
        return docs[path]

    def at(path, pointer):
        value = load(path)
        for key in pointer.lstrip('/').split('/') if pointer else []:
            key = key.replace('~1', '/').replace('~0', '~')
            value = value[int(key)] if isinstance(value, list) else value[key]
        return value

    def locate(source):
        path = source['path']
        load(path, source.get('sha256'))
        return path, source.get('pointer', '')

    def inline(value, path, pointer, base='', seen=(), trace=None):
        if isinstance(value, dict):
            base = value.get('$id', base)
            if '$ref' in value:
                # Keep the complete shared committed-object union once instead
                # of expanding hundreds of entity branches in every receipt.
                if value['$ref'] == 'urn:mrpmes:bind464:committed.objects':
                    return copy.deepcopy(value)
                uri, _, fragment = value['$ref'].partition('#')
                if (uri or base) in duplicates:
                    candidates = duplicates[uri or base]
                    assert all(at(*loc) == at(*candidates[0]) for loc in candidates), ('ambiguous URI', uri or base)
                target_path, target_pointer = registry[uri or base]
                target_pointer += fragment
                target = (target_path, target_pointer)
                assert target not in seen, ('recursive', target)
                trace.append({'path': path, 'pointer': pointer, 'ref': value['$ref'],
                              'targetPath': target_path, 'targetPointer': target_pointer})
                resolved = inline(at(*target), *target, uri or base, seen + (target,), trace)
                siblings = {k: v for k, v in value.items() if k != '$ref'}
                return {'allOf': [resolved, inline(siblings, path, pointer, base, seen, trace)]} if siblings else resolved
            return {k: inline(v, path, pointer + '/' + k.replace('~', '~0').replace('/', '~1'), base, seen, trace)
                    for k, v in value.items() if k != '$defs'}
        if isinstance(value, list):
            return [inline(v, path, pointer + '/' + str(i), base, seen, trace) for i, v in enumerate(value)]
        return copy.deepcopy(value)

    selection = load(SELECT)
    base_path = selection['base515']['path']
    base = load(base_path, selection['base515']['sha256'])
    # These are the exact schema resources named by the selected roles or their
    # references, not a scan for a numerically newer contract.
    for suffix in ['native489/contracts/future139.entry.bundle.schema.json',
                   'boundary509/contracts/five-role.bundle.schema.json',
                   'envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json',
                   'bind464/contracts/version.fork.bundle.schema.json',
                   'bind464/contracts/committed.objects.schema.json']:
        load(U25 + suffix)
    result = {'scope': 'P08.02 next bounded operation-type package: selected schema evidence only',
              'runtimePermissionIssued': False, 'identities': [], 'sources': []}
    for index in [428, 429, 430]:
        entry = selection['entries'][index]
        assert entry['inheritFrom'] == {'source': 'base515', 'pointer': '/entries/' + str(index)}
        inherited = base['entries'][index]
        override = at(base_path, inherited['localOverridePointer'])
        detail_source = override['selectedDetailedDesign']
        detail = at(*locate(detail_source))
        old_source = override['oldGlobalPosition']
        old = at(*locate(old_source))
        for candidate in [inherited, override, detail, old]:
            assert candidate['commandCode'] == entry['commandCode']
            assert candidate['actionVariantKey'] == entry['actionVariantKey']
        native_path = detail['nativeInput']['path']
        native_pointer = registry[detail['nativeInput']['uri']][1]
        roles = {}
        selected_roles = old['selectedFiveSchemaRoles']
        for role, source in [(key, val['sourceRole']) for key, val in selected_roles.items()]:
            path, pointer = locate(source)
            trace = []
            roles[role] = {'path': path, 'pointer': pointer, 'sha256': pins[path],
                           'schema': inline(at(path, pointer), path, pointer, trace=trace),
                           'referenceTrace': trace}
        for role, path, pointer in [
                ('nativeRequest', native_path, native_pointer),
                ('historicalReplay428', selected_roles['logicalRequest']['path'], selected_roles['logicalRequest']['pointer']),
                ('historicalResponse428', selected_roles['response']['path'], selected_roles['response']['pointer'])]:
            load(path)
            trace = []
            roles[role] = {'path': path, 'pointer': pointer, 'sha256': pins[path],
                           'schema': inline(at(path, pointer), path, pointer, trace=trace),
                           'referenceTrace': trace}
        current = roles['logicalRequest']['schema']
        assert 'idempotencyKey' not in current['properties']
        assert 'idempotencyKey' in roles['transport']['schema']['properties']
        assert current['properties']['commandCode']['const'] == entry['commandCode']
        assert roles['nativeRequest']['schema']['properties']['payload'] == current['properties']['business']['properties']['payload']
        result['identities'].append({'index516': index, 'identity': entry,
                                    'selectionChain': [
                                        {'path': SELECT, 'pointer': '/entries/' + str(index)},
                                        {'path': base_path, 'pointer': '/entries/' + str(index)},
                                        {'path': base_path, 'pointer': inherited['localOverridePointer']},
                                        detail_source, old_source],
                                    'businessReview': detail['businessReview'], 'roles': roles})
    result['sources'] = [{'path': path, 'sha256': digest} for path, digest in sorted(pins.items())]
    committed = U25 + 'bind464/contracts/committed.objects.schema.json'
    result['sharedReferenceSchemas'] = [{
        'path': committed, 'pointer': '', 'sha256': pins[committed],
        'schema': copy.deepcopy(docs[committed])}]
    result['limitations'] = [
        'Current five roles are preserved separately from historical428 wrappers; no wrapper substitution.',
        'Expanded views omit $defs after resolving references except the full committed.objects resource, retained once in sharedReferenceSchemas with its internal refs and $defs intact; complete originals remain at pinned source pointers.',
        'Resolved schema shapes do not prove current source/guard/rolebindings, execution binding or writer adoption.',
        'Publish report, snapshot and independent approval need their real producer; no synthetic success is inferred.',
        'No six-client, business acceptance, runtime registration or complete Q2 coverage is claimed.']
    return json.dumps(result, ensure_ascii=False, indent=2) + '\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    content = build()
    if args.check:
        assert OUTPUT.read_text() == content, 'Evidence differs from selected source extraction'
        print('PASS: three identities, current five roles and exact native/historical projections match sources')
    else:
        OUTPUT.write_text(content)
        print('Wrote', OUTPUT)
