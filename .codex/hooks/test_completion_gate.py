import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('completion_gate', Path(__file__).with_name('completion_gate.py'))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class CompletionTests(unittest.TestCase):
    def test_bad_marker_format_is_not_silently_ignored(self):
        for marker in ('MES-DEMO-RECEIPT:', 'MES-DEMO-RECEIPT: /tmp/with space.json',
                       '  MES-DEMO-RECEIPT: /tmp/a.json extra'):
            event = {'hook_event_name': 'Stop', 'last_assistant_message': marker}
            with self.subTest(marker=marker):
                self.assertEqual(gate.check_completion(event)['decision'], 'block')
                event['stop_hook_active'] = True
                self.assertNotIn('decision', gate.check_completion(event))

    def test_malformed_receipt_cannot_escape_as_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            receipt = Path(tmp) / 'malformed.json'
            receipt.write_text(json.dumps({'entry_url': 42}))
            event = {'hook_event_name': 'Stop', 'last_assistant_message': 'MES-DEMO-RECEIPT: ' + str(receipt)}
            self.assertEqual(gate.check_completion(event, Path(tmp))['decision'], 'block')

    def test_explicit_missing_receipt_requests_one_correction_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            event = {'hook_event_name': 'Stop', 'last_assistant_message': 'MES-DEMO-RECEIPT: ' + tmp + '/missing.json'}
            self.assertEqual(gate.check_completion(event, Path(tmp))['decision'], 'block')
            event['stop_hook_active'] = True
            self.assertNotIn('decision', gate.check_completion(event, Path(tmp)))
            event['last_assistant_message'] = '用户要求暂停，当前没有已验声明。'
            self.assertEqual(gate.check_completion(event, Path(tmp)), {})

    def test_other_events_never_continue_the_turn(self):
        self.assertEqual(gate.check_completion({'hook_event_name': 'Interrupt'}), {})


if __name__ == '__main__':
    unittest.main()
