"""Small exact 475 B projection; do not import the 31MB audit catalog in UI."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[6]
SOURCE = Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json')
PIN = '014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc'
SELECTION = Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json')
SELECTION_PIN = '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee'
ENTRIES = [
    ('create', 'purchase.request.createDraft', 'UNIT515-f431da9ad1840f6387e1d3bb', 'AV458-049e95d0a3755c9f0069'),
    ('revise', 'purchase.request.reviseDraft', 'UNIT515-8b90c72aaf382a7fb7512235', 'AV458-c02a25b13c904d7efc97'),
    ('submit', 'purchase.submitRequestDraft', 'UNIT515-b8010562e574f88f23666243', 'AV458-87af8b134681142b35dc'),
]

def build():
    raw = (ROOT / SOURCE).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == PIN
    document = json.loads(raw)
    selection_raw = (ROOT / SELECTION).read_bytes()
    assert hashlib.sha256(selection_raw).hexdigest() == SELECTION_PIN
    selection = json.loads(selection_raw)
    schemas = {}
    for i, (action, command, unit, av) in enumerate(ENTRIES):
        selected = selection['entries'][134 + i]
        assert (selected['commandCode'], selected['unitKey'], selected['actionVariantKey']) == (command, unit, av)
        key = 'business.' + av
        schema = document['$defs'][key]
        assert '$ref' not in json.dumps(schema), 'unexpected ref requires full closure review'
        schemas[action] = {'identity': {'command': command, 'unit': unit, 'av': av},
                           'selectionPin': {'path': str(SELECTION), 'sha256': SELECTION_PIN, 'pointer': '/entries/' + str(134 + i)},
                           'pin': {'path': str(SOURCE), 'sha256': PIN, 'pointer': '/$defs/' + key}, 'B': schema}
    return {'scope': 'exact 475 B only; not full 477/485 request, authority or producer',
            'source': {'path': str(SOURCE), 'sha256': PIN}, 'entries': schemas,
            'typedDraftProjection': {'code': 'PurchaseRequestDraftBody.local.1',
                'adoption': 'new-local-content-projection-pending-root-review',
                'schemaPin': {**schemas['create']['pin'], 'pointer': schemas['create']['pin']['pointer'] + '/properties/payload'},
                'create': 'B.payload', 'revise': 'B.payload excluding exactly draft and contentDigest; new full content',
                'notClaimed': 'not a pre-existing issued T schema or final digest codec; no revision Schema UUID assigned'}}

if __name__ == '__main__':
    data = json.dumps(build(), ensure_ascii=False, indent=2) + '\n'
    output = Path(__file__).with_name('corePurchaseBodyCatalog.json')
    if '--check' in sys.argv:
        assert output.read_text() == data
    else:
        output.write_text(data)
    print(json.dumps({'exactBusinessSchemas': 3, 'draftProjectionAdopted': False, 'reportAuthorized': False}))
