import hashlib
import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('delivery_gate', Path(__file__).with_name('delivery_gate.py'))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class DeliveryGateTests(unittest.TestCase):
    def test_missing_isolation_stale_and_lost_scene_do_not_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = 'docs/产品视觉交互设计/交互原型/src/App.jsx'
            for name, text in [(source, 'example source'), ('observation.txt', 'synthetic test observation'), ('execution.md', 'task anchor')]:
                p = root / name
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(text)
            digest = lambda name: hashlib.sha256((root / name).read_bytes()).hexdigest()
            receipt = dict(scope='local_demo_increment', task_record={'path': 'execution.md', 'anchor': 'task anchor'},
                           entry_url='http://127.0.0.1:1234/#inspection', source_sha256={source: digest(source)},
                           evidence_sha256={'observation.txt': digest('observation.txt')}, entry_observation_evidence='observation.txt',
                           action='synthetic test action', observed_result='synthetic result', unverified='business acceptance',
                           next_action='review', scene={'state': 'observed_live', 'handle': 'test-only', 'rebuild_policy': 'isolated_new_case_only'})
            self.assertEqual(gate.verify(receipt, root), [])
            receipt['entry_url'] = 'http://127.0.0.1:1234/isolated.html#inspection'
            self.assertTrue(gate.verify(receipt, root))
            receipt['entry_url'] = 'http://127.0.0.1:1234/#inspection'
            receipt['scene']['state'] = 'lost'
            self.assertTrue(gate.verify(receipt, root))
            receipt['scene']['state'] = 'observed_live'
            (root / source).write_text('new source')
            self.assertTrue(gate.verify(receipt, root))
            self.assertTrue(gate.verify({}, root))


if __name__ == '__main__':
    unittest.main()
