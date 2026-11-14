"""Exact 58-table raw-row catalog for a finite local decoder, never a collector."""
import argparse, hashlib, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[6]
SOURCE = Path('docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json')
EXPECTED = '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
NAMES = frozenset('''access_authority_control access_policy_revision access_role_assignment access_role_revision access_role_rule access_scope_revision access_scope_selector accounting_period approval_command_binding approval_instance approval_route_node approval_step business_rule_binding business_rule_definition business_rule_revision business_state_event business_subject command_receipt contract_command_revision contract_schema_revision document document_revision domain_draft domain_draft_line domain_draft_reference domain_draft_revision draft_conversion draft_dependency_snapshot draft_dependency_snapshot_item draft_materialization_claim draft_validation_checker_revision draft_validation_dependency_member draft_validation_dependency_set draft_validation_issue draft_validation_report employee employment_assignment employment_assignment_scope item item_uom_conversion legal_entity period_command_scope_requirement period_scope_state permission product_algorithm_revision production_order purchase_request purchase_request_line role role_permission rule_approval_binding rule_revision_control rule_submission site tenant uom user_account user_role'''.split())
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    raw = (ROOT / SOURCE).read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != EXPECTED:
        raise SystemExit('selected 161 source changed; review required')
    model = json.loads(raw)
    selected = [(i, t) for i, t in enumerate(model['tables']) if t['name'] in NAMES]
    if len(selected) != 58 or {t['name'] for _, t in selected} != NAMES:
        raise SystemExit('58-table selection missing or duplicated')
    tables = {t['name']: {'pointer': f'/tables/{i}', 'definition': t} for i, t in selected}
    data = {'scope': '58 exact table definitions; finite raw decoding only, not typed source or full CHECK/FK/collector', 'source': str(SOURCE), 'sha256': sha, 'tableCount': len(tables), 'tables': tables}
    text = json.dumps(data, ensure_ascii=False, indent=2) + '\n'
    target = Path(__file__).with_name('corePurchaseSourceRowCatalog.json')
    if args.check:
        if not target.is_file() or target.read_text() != text:
            raise SystemExit('source row catalog differs from exact model')
    else:
        target.write_text(text)
    print(json.dumps({'mode': 'check' if args.check else 'generate', 'tables': len(tables), 'sha256': sha}))
if __name__ == '__main__':
    main()
