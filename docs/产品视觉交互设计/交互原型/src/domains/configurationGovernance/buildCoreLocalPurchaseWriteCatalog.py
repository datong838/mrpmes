from pathlib import Path
import hashlib
import json
import sys

here = Path(__file__).resolve().parent
root = next(p for p in here.parents if (p / 'AGENTS.md').exists() and (p / 'docs/dbmodule').exists())
model = root / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
binding = root / 'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/采购命令摘要逐字符绑定/根本地绑定采用决定.json'
assert hashlib.sha256(model.read_bytes()).hexdigest() == '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
assert hashlib.sha256(binding.read_bytes()).hexdigest() == '308daa4e5a1655098dbecebfe62a8b355fefd54ac5fb125ee903985b1573abf0'
names = ['document', 'document_revision', 'outbox_event', 'command_receipt', 'business_subject', 'business_state_event',
         'business_state_event_data', 'domain_draft', 'domain_draft_revision', 'domain_draft_line', 'domain_draft_reference',
         'draft_reference_kind_mode', 'command_receipt_snapshot', 'command_execution_binding', 'command_result_document', 'command_result_document_data']
tables = {t['name']: {'pointer': '/tables/' + str(i), 'definition': t}
          for i, t in enumerate(json.loads(model.read_text())['tables']) if t['name'] in names}
assert len(tables) == 16
result = {'namespace': 'LOCAL-PURCHASE-WRITE-CATALOG.1', 'source': str(model.relative_to(root)),
          'modelSHA256': hashlib.sha256(model.read_bytes()).hexdigest(), 'canonicalAdoptionSource': str(binding.relative_to(root)),
          'canonicalAdoptionSHA256': hashlib.sha256(binding.read_bytes()).hexdigest(), 'canonicalAdoption': json.loads(binding.read_text()),
          'tables': tables, 'nativeParentQualification': False}
output = here / 'coreLocalPurchaseWriteCatalog.json'
data = (json.dumps(result, ensure_ascii=False, indent=2) + '\n').encode('utf-8')
if '--write' in sys.argv:
    output.write_bytes(data)
else:
    assert output.read_bytes() == data, 'selected write catalog differs; inspect source before intentional --write'
print(json.dumps({'status': 'exact-current16-table-catalog', 'columns': sum(len(t['definition']['columns']) for t in tables.values()),
                  'sha256': hashlib.sha256(data).hexdigest(), 'nativeParentsQualified': False}))
