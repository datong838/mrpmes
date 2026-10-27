# coding: utf-8
"""Seal only this unissued candidate, excluding self-index and Python caches."""
import hashlib
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
index = HERE / '静态候选交审SHA.json'
files = []
for path in sorted(HERE.rglob('*')):
    if (not path.is_file() or path == index or '__pycache__' in path.parts
            or path.suffix == '.pyc' or path.name == '.DS_Store'):
        continue
    raw = path.read_bytes()
    files.append({'path': str(path.relative_to(HERE)), 'sha256': hashlib.sha256(raw).hexdigest(),
                  'bytes': len(raw)})
data = {'issueId': 'QLT02-COLLECTION-CREATED-ORIGIN-01',
        'localHistoricalDirectoryAlias': 'MGT-008-采样集合初生B候选',
        'rootMGT008IsDifferentIssue': 'accepted_quote首次两表写集',
        'version': 'sampling.collection.birth.local.1',
        'reviewScope': 'unissued static model/read DTO/finite relationship guard/write assignment design',
        'adopted': False, 'localBirthRuntimeClosed': False,
        'actualR': None, 'formalDomainWrites': False, 'globalRuntimePermission': False,
        'payloadCount': len(files), 'files': files,
        'exclusions': ['this self-index', '__pycache__', '*.pyc', '.DS_Store']}
text = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
if '--check' in sys.argv:
    assert index.read_text() == text, 'candidate package drift'
else:
    index.write_text(text)
print(json.dumps({'payloadCount': len(files), 'indexSHA256': hashlib.sha256(text.encode()).hexdigest(),
                  'localBirthRuntimeClosed': False}, ensure_ascii=False))
