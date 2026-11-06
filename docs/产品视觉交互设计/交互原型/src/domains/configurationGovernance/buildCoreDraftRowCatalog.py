"""Pin six exact 161 tables for the finite row audit; never modify model source."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[6]
SOURCE = Path('docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json')
EXPECTED = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
NAMES = {'domain_draft', 'domain_draft_revision', 'domain_draft_line', 'domain_draft_reference', 'business_subject', 'draft_reference_kind_mode'}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    raw = (ROOT / SOURCE).read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != EXPECTED:
        raise SystemExit('161 selected source changed; re-review required')
    model = json.loads(raw)
    tables = {t['name']: {'pointer': f'/tables/{i}', 'definition': t}
              for i, t in enumerate(model['tables']) if t['name'] in NAMES}
    if len(tables) != len(NAMES):
        raise SystemExit('six-table selection not unique/complete')
    data = {'scope': 'six-table finite row audit, not full SQL/FK or source authority',
            'source': str(SOURCE), 'sha256': digest, 'tables': tables}
    text = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    target = Path(__file__).with_name('coreDraftRowCatalog.json')
    if args.check:
        if not target.exists() or target.read_text() != text:
            raise SystemExit('row catalog differs from selected source')
    else:
        target.write_text(text)
    print(json.dumps({'mode': 'check' if args.check else 'generate', 'tables': len(tables), 'sha256': digest}))

if __name__ == '__main__':
    main()
