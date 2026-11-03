import hashlib
import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch as mock_patch
import business_preflight
import anti_rework
import session_bridge
from business_preflight import REQUIRED, prepare, validate_patch_targets, verify


class BusinessPreflightTests(unittest.TestCase):
    def test_generator_checks_exact_patch_paths_before_creating_record(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            one, two = src / 'one.jsx', src / 'two.jsx'
            patch_text = f'*** Begin Patch\n*** Update File: {one}\n*** Update File: {two}\n*** End Patch'
            validate_patch_targets(patch_text, [str(one), str(two)], root)
            with self.assertRaises(ValueError):
                validate_patch_targets(patch_text, [str(one)], root)
            with self.assertRaises(ValueError):
                validate_patch_targets('*** Begin Patch\n*** Update File: relative.jsx\n*** End Patch', ['relative.jsx'], root)
            with self.assertRaises(ValueError):
                validate_patch_targets(f'*** Begin Patch\n*** Update File: {one}\n*** Update File: {root / "outside.md"}\n*** End Patch', [str(one)], root)

    def test_generator_and_hypothetical_guard_work_end_to_end(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) + '\nCARD END')
            source = root / 'source.md'
            source.write_text('independent source')
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            src.mkdir(parents=True)
            target = src / 'Author.jsx'
            target.write_text("const key='quality.result:' + id; useWorkspaceState(key, {});")
            consumer = src / 'Consumer.jsx'
            consumer.write_text("useWorkspaceSnapshot('quality.result:' + id);")
            patch_text = f'*** Begin Patch\n*** Update File: {target}\n-old\n+new\n*** End Patch'
            patch_file = root / 'proposal.patch'
            patch_file.write_text(patch_text)
            anchor_file = root / 'anchors.json'
            anchor_file.write_text(json.dumps({field: 'evidence ' + field for field in REQUIRED} |
                                             {'section_start': 'CARD START', 'section_end': 'CARD END'}))
            argv = ['business_preflight.py', '--patch-file', str(patch_file), '--task-record', 'task.md',
                    '--anchors-file', str(anchor_file), '--target', str(target), '--reference', 'source.md']
            with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', argv), redirect_stdout(io.StringIO()):
                business_preflight.main()
            event = {'session_id': session_bridge.SESSION, 'hook_event_name': 'PreToolUse', 'tool_name': 'apply_patch',
                     'tool_input': {'command': patch_text}}
            def hypothetical_check(value):
                return anti_rework.check(value, root, product_paused=False)
            with mock_patch.object(session_bridge, 'check', side_effect=hypothetical_check), mock_patch.object(session_bridge, 'handle', return_value={}):
                decision = session_bridge.dispatch(event)['hookSpecificOutput']
                self.assertNotIn('permissionDecision', decision)
                bad_argv = argv.copy()
                bad_argv[bad_argv.index('--target') + 1] = str(src / 'missing.jsx')
                with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', bad_argv), redirect_stdout(io.StringIO()), self.assertRaises(SystemExit):
                    business_preflight.main()
                self.assertEqual(session_bridge.dispatch(event)['hookSpecificOutput']['permissionDecision'], 'deny')
                with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', argv), redirect_stdout(io.StringIO()):
                    business_preflight.main()
                consumer.write_text('changed consumer')
                decision = session_bridge.dispatch(event)['hookSpecificOutput']
                self.assertEqual(decision['permissionDecision'], 'deny')
            self.assertEqual(target.read_text(), "const key='quality.result:' + id; useWorkspaceState(key, {});")

    def test_anchors_outside_task_section_do_not_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\nevidence entry\nCARD END\n' + '\n'.join('evidence ' + field for field in REQUIRED if field != 'entry'))
            target = root / 'existing.jsx'
            target.write_text('original')
            source = root / 'source.md'
            source.write_text('source')
            record = {'patch_sha256': hashlib.sha256(b'patch').hexdigest(), 'task_record': 'task.md', 'task_section_sha256': hashlib.sha256(b'CARD START\nevidence entry\nCARD END').hexdigest(),
                      'task_section': {'start': 'CARD START', 'end': 'CARD END'},
                      'task_anchors': {field: 'evidence ' + field for field in REQUIRED},
                      'target_baselines': {'existing.jsx': hashlib.sha256(target.read_bytes()).hexdigest()},
                      'reference_baselines': {'source.md': hashlib.sha256(source.read_bytes()).hexdigest()}}
            self.assertIn('task record evidence missing: source', verify(record, 'patch', [target], root))
            record['task_section'] = {'start': 'CARD END', 'end': 'CARD START'}
            self.assertIn('task section boundaries missing, ambiguous or reversed', verify(record, 'patch', [target], root))

    def test_detected_consumer_is_bound_and_new_candidate_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) + '\nCARD END')
            (root / 'source.md').write_text('business source')
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            src.mkdir(parents=True)
            target = src / 'Author.jsx'
            target.write_text("const key='quality.result:' + id; useWorkspaceState(key, {});")
            consumer = src / 'Consumer.jsx'
            consumer.write_text("useWorkspaceSnapshot('quality.result:' + id);")
            anchors = {field: 'evidence ' + field for field in REQUIRED} | {'section_start': 'CARD START', 'section_end': 'CARD END'}
            record = prepare('patch', 'task.md', anchors, [str(target)], root, ['source.md'])
            name = str(consumer.relative_to(root))
            self.assertIn(name, record['reference_baselines'])
            self.assertEqual(verify(record, 'patch', [target], root), [])
            consumer.write_text('changed consumer')
            self.assertIn('reference baseline changed: ' + name, verify(record, 'patch', [target], root))
            consumer.write_text("useWorkspaceSnapshot('quality.result:' + id);")
            added = src / 'NewConsumer.jsx'
            added.write_text("useWorkspaceSnapshot('quality.result:' + id);")
            self.assertIn('detected candidate not bound: ' + str(added.relative_to(root)), verify(record, 'patch', [target], root))

    def test_prepare_reuses_card_and_rejects_missing_anchor_or_nonprototype(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) + '\nCARD END')
            target = root / 'docs/产品视觉交互设计/交互原型/src/Existing.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('old')
            (root / 'source.md').write_text('source')
            anchors = {field: 'evidence ' + field for field in REQUIRED} | {'section_start': 'CARD START', 'section_end': 'CARD END'}
            record = prepare('patch', 'task.md', anchors, [str(target)], root, ['source.md'])
            self.assertEqual(verify(record, 'patch', [target], root), [])
            original = card.read_text()
            card.write_text(original + '\nUnrelated next task')
            self.assertEqual(verify(record, 'patch', [target], root), [])
            card.write_text(original.replace('evidence entry', 'evidence entry changed'))
            self.assertIn('task section changed since preflight', verify(record, 'patch', [target], root))
            card.write_text(original + '\nCARD START')
            self.assertIn('task section boundaries missing, ambiguous or reversed', verify(record, 'patch', [target], root))
            card.write_text(original)
            with self.assertRaises(ValueError):
                prepare('patch', 'task.md', anchors, [str(target)], root, ['task.md'])
            with self.assertRaises(ValueError):
                prepare('patch', 'task.md', anchors, [str(target)], root, [str(target)])
            with self.assertRaises(ValueError):
                prepare('patch', 'task.md', {}, [str(target)], root, ['source.md'])
            with self.assertRaises(ValueError):
                prepare('patch', 'task.md', anchors, [str(card)], root)

    def test_exact_patch_task_anchors_and_original_target_are_bound(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) + '\nCARD END')
            target = root / 'existing.jsx'
            target.write_text('original')
            source = root / 'source.md'
            source.write_text('upstream source')
            patch = 'proposed exact patch'
            record = {'patch_sha256': hashlib.sha256(patch.encode()).hexdigest(), 'task_record': 'task.md', 'task_section_sha256': hashlib.sha256(card.read_bytes()).hexdigest(),
                      'task_section': {'start': 'CARD START', 'end': 'CARD END'},
                      'task_anchors': {field: 'evidence ' + field for field in REQUIRED},
                      'target_baselines': {'existing.jsx': hashlib.sha256(target.read_bytes()).hexdigest()},
                      'reference_baselines': {'source.md': hashlib.sha256(source.read_bytes()).hexdigest()}}
            self.assertEqual(verify(record, patch, [target], root), [])
            source.write_text('upstream changed')
            self.assertIn('reference baseline changed: source.md', verify(record, patch, [target], root))
            source.write_text('upstream source')
            self.assertTrue(verify(record, patch + ' changed', [target], root))
            target.write_text('modified by another actor')
            self.assertTrue(verify(record, patch, [target], root))
            target.write_text('original')
            card.write_text('evidence entry only')
            self.assertTrue(verify(record, patch, [target], root))

    def test_missing_new_target_and_external_card_are_distinct(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join(REQUIRED) + '\nCARD END')
            source = root / 'source.md'
            source.write_text('source')
            patch = 'new file patch'
            record = {'patch_sha256': hashlib.sha256(patch.encode()).hexdigest(), 'task_record': 'task.md', 'task_section_sha256': hashlib.sha256(card.read_bytes()).hexdigest(),
                      'task_section': {'start': 'CARD START', 'end': 'CARD END'},
                      'task_anchors': {field: field for field in REQUIRED}, 'target_baselines': {'new.jsx': None},
                      'reference_baselines': {'source.md': hashlib.sha256(source.read_bytes()).hexdigest()}}
            self.assertEqual(verify(record, patch, [root / 'new.jsx'], root), [])
            (root / 'new.jsx').write_text('unexpected existing work')
            self.assertTrue(verify(record, patch, [root / 'new.jsx'], root))
            record['task_record'] = '../outside.md'
            self.assertTrue(verify(record, patch, [root / 'new.jsx'], root))
