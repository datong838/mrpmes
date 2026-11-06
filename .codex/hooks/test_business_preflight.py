import hashlib
import fcntl
import io
import json
import select
import subprocess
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
    def test_summary_exposes_references_and_truncation_without_claiming_correctness(self):
        record = {'reference_baselines': {'consumer-%02d.jsx' % i: 'hash' for i in range(22)}}
        result = business_preflight.preflight_summary(record)
        self.assertEqual(result['reference_count'], 22)
        self.assertEqual(len(result['reference_paths']), 20)
        self.assertTrue(result['references_truncated'])
        self.assertEqual(result['business_correctness'], 'not_determined')
        self.assertIn('写入前', result['next_check'])

    def test_english_unknown_terms_adjacent_to_chinese_are_detected(self):
        for text in ('开始unknown按原键查', '结果UNKNOWN待确认', 'not_observed按原键查询'):
            with self.subTest(text=text):
                self.assertTrue(business_preflight.UNKNOWN_RESULT_RE.search(text))
                self.assertTrue(anti_rework.original_result_warning({'task_anchors': {'original_result': text}}))
        self.assertFalse(business_preflight.UNKNOWN_RESULT_RE.search('unknownable'))

    def test_unknown_original_requires_dependency_and_independence_evidence(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) +
                            '\n原结果未核\n本次只改入口，不读取原结果\nCARD END')
            source = root / 'source.md'
            source.write_text('source')
            target = root / 'existing.jsx'
            target.write_text('original')
            record = {'patch_sha256': hashlib.sha256(b'patch').hexdigest(), 'task_record': 'task.md',
                      'task_section_sha256': hashlib.sha256(card.read_bytes()).hexdigest(),
                      'task_section': {'start': 'CARD START', 'end': 'CARD END'},
                      'task_anchors': {field: 'evidence ' + field for field in REQUIRED},
                      'target_baselines': {'existing.jsx': hashlib.sha256(target.read_bytes()).hexdigest()},
                      'reference_baselines': {'source.md': hashlib.sha256(source.read_bytes()).hexdigest()}}
            record['task_anchors']['original_result'] = '原结果未核'
            self.assertIn('原结果片段标为未核或未知，须明确本次是否依赖', verify(record, 'patch', [target], root))
            record['result_dependency'] = 'required'
            self.assertIn('本次依赖的原结果片段标为未核或未知，须先核原件', verify(record, 'patch', [target], root))
            record['result_dependency'] = 'independent'
            self.assertIn('原结果未核且声明不依赖时，须引用任务段内不依赖的具体依据', verify(record, 'patch', [target], root))
            record['result_independent_reason'] = '本次只改入口，不读取原结果'
            self.assertEqual(verify(record, 'patch', [target], root), [])
            card.write_text(card.read_text().replace('原结果未核', 'unknown按原键查原结果'))
            record['task_section_sha256'] = hashlib.sha256(card.read_bytes()).hexdigest()
            record['task_anchors']['original_result'] = 'unknown按原键查原结果'
            record['result_dependency'] = 'required'
            self.assertIn('本次依赖的原结果片段标为未核或未知，须先核原件', verify(record, 'patch', [target], root))

    def test_keys_beyond_sixteen_are_bound_and_excessive_input_fails_closed(self):
        from impact_scan import MAX_STATE_KEYS
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            card = root / 'task.md'
            card.write_text('CARD START\n' + '\n'.join('evidence ' + field for field in REQUIRED) + '\nCARD END')
            (root / 'source.md').write_text('source')
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            src.mkdir(parents=True)
            target = src / 'Author.jsx'
            target.write_text('\n'.join("useWorkspaceState('state.key.%02d:', null);" % i for i in range(17)))
            consumer = src / 'Consumer.jsx'
            consumer.write_text("useWorkspaceSnapshot('state.key.16:');")
            anchors = {field: 'evidence ' + field for field in REQUIRED} | {'section_start': 'CARD START', 'section_end': 'CARD END'}
            record = prepare('patch', 'task.md', anchors, [str(target)], root, ['source.md'])
            self.assertIn(str(consumer.relative_to(root)), record['reference_baselines'])
            target.write_text('\n'.join("useWorkspaceState('state.key.%02d:', null);" % i for i in range(MAX_STATE_KEYS + 1)))
            with self.assertRaisesRegex(ValueError, '扫描未完成'):
                prepare('patch', 'task.md', anchors, [str(target)], root, ['source.md'])
            note, checked = anti_rework.impact_note([target], root, 'patch')
            self.assertFalse(checked)
            self.assertIn('扫描未完成', note)

    def test_interrupted_preparation_releases_lock_and_does_not_restore_old_record(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            directory = root / '.git/codex-antirework'
            directory.mkdir(parents=True)
            (directory / 'business-preflight.json').write_text('{"old":true}')
            code = ("import fcntl, pathlib, sys\n"
                    "d=pathlib.Path(sys.argv[1])\n"
                    "f=(d/'business-preflight.lock').open('a')\n"
                    "fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)\n"
                    "(d/'business-preflight.json').unlink()\n"
                    "(d/'partial.tmp').write_text('partial')\n"
                    "print('locked', flush=True)\n"
                    "sys.stdin.read()\n")
            process = subprocess.Popen(['/usr/bin/python3', '-c', code, str(directory)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
            try:
                ready, _, _ = select.select([process.stdout], [], [], 5)
                self.assertTrue(ready, 'child did not acquire lock')
                self.assertEqual(process.stdout.readline().strip(), 'locked')
                self.assertIn('正在准备', anti_rework.business_preflight_check('patch', [], root)[0][0])
                process.terminate()
                process.wait(timeout=5)
                outcome = anti_rework.business_preflight_check('patch', [], root)
                self.assertNotIn('正在准备', outcome[0][0])
                self.assertIn('未完成检查', outcome[0][0])
                self.assertFalse((directory / 'business-preflight.json').exists())
            finally:
                if process.poll() is None:
                    process.kill()
                    process.wait(timeout=5)
                process.stdin.close()
                process.stdout.close()

    def test_busy_preflight_is_not_read_or_overwritten(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            directory = root / '.git/codex-antirework'
            directory.mkdir(parents=True)
            prior = directory / 'business-preflight.json'
            prior.write_text('{"preserve":"prior"}')
            argv = ['business_preflight.py', '--patch-file', 'unused', '--task-record', 'unused',
                    '--anchors-file', 'unused', '--target', 'unused', '--reference', 'unused']
            with (directory / 'business-preflight.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                self.assertIn('正在准备', anti_rework.business_preflight_check('patch', [], root)[0][0])
                with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', argv), redirect_stdout(io.StringIO()), self.assertRaises(SystemExit):
                    business_preflight.main()
                self.assertEqual(prior.read_text(), '{"preserve":"prior"}')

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
            history = root / '.git/codex-antirework/business-preflight-history.jsonl'
            first_events = [json.loads(line) for line in history.read_text().splitlines()]
            self.assertEqual([event['kind'] for event in first_events], ['prepared'])
            first_record = first_events[0]['record']
            event = {'session_id': session_bridge.SESSION, 'hook_event_name': 'PreToolUse', 'tool_name': 'apply_patch',
                     'tool_input': {'command': patch_text}}
            def hypothetical_check(value):
                return anti_rework.check(value, root, product_paused=False)
            with mock_patch.object(session_bridge, 'check', side_effect=hypothetical_check), mock_patch.object(session_bridge, 'handle', return_value={}):
                decision = session_bridge.dispatch(event)['hookSpecificOutput']
                self.assertNotIn('permissionDecision', decision)
                self.assertNotIn('原结果依据片段含未核', decision['additionalContext'])
                bad_argv = argv.copy()
                bad_argv[bad_argv.index('--target') + 1] = str(src / 'missing.jsx')
                with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', bad_argv), redirect_stdout(io.StringIO()), self.assertRaises(SystemExit):
                    business_preflight.main()
                self.assertEqual(session_bridge.dispatch(event)['hookSpecificOutput']['permissionDecision'], 'deny')
                with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', argv), redirect_stdout(io.StringIO()):
                    business_preflight.main()
                events = [json.loads(line) for line in history.read_text().splitlines()]
                self.assertEqual([event['kind'] for event in events], ['prepared', 'superseded', 'prepared'])
                self.assertEqual(events[1]['record'], first_record)
                consumer.write_text('changed consumer')
                decision = session_bridge.dispatch(event)['hookSpecificOutput']
                self.assertEqual(decision['permissionDecision'], 'deny')
            self.assertEqual(target.read_text(), "const key='quality.result:' + id; useWorkspaceState(key, {});")
            with mock_patch.object(business_preflight, 'ROOT', root), mock_patch('sys.argv', argv), \
                    mock_patch.object(business_preflight, 'archive_preflight', side_effect=OSError('archive failed')), \
                    redirect_stdout(io.StringIO()), self.assertRaises(SystemExit):
                business_preflight.main()
            self.assertFalse((root / '.git/codex-antirework/business-preflight.json').exists())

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


class GitBaselineObservationTests(unittest.TestCase):
    def test_real_repository_distinguishes_untracked_from_clean_and_reports_dependency_wip(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)

            def git(*args):
                return subprocess.run(['git', *args], cwd=root, check=True,
                                      stdout=subprocess.PIPE, stderr=subprocess.PIPE)

            git('init', '-q')
            for name in ('clean[1].jsx', 'dirty.jsx', 'deleted.jsx'):
                (root / name).write_text('original')
            (root / '.gitignore').write_text('ignored/\n')
            git('add', '.')
            git('-c', 'user.name=Local test', '-c', 'user.email=local@example.invalid',
                'commit', '-qm', 'baseline')
            (root / 'dirty.jsx').write_text('existing WIP')
            (root / 'deleted.jsx').unlink()
            (root / 'untracked.jsx').write_text('existing untracked WIP')
            (root / 'staged new.jsx').write_text('new in index only')
            git('add', '--', 'staged new.jsx')
            (root / 'ignored').mkdir()
            (root / 'ignored/file.jsx').write_text('ignored WIP')
            self.assertEqual(git('diff', '--', 'untracked.jsx').stdout, b'')
            names = ['clean[1].jsx', 'dirty.jsx', 'deleted.jsx', 'untracked.jsx',
                     'staged new.jsx', 'ignored/file.jsx', 'absent.jsx']
            observed = business_preflight.inspect_git_paths(root, names)
            self.assertTrue(observed['available'])
            paths = observed['paths']
            self.assertEqual(paths['clean[1].jsx']['classification'], 'clean_tracked')
            self.assertEqual(paths['untracked.jsx']['classification'], 'untracked')
            self.assertFalse(paths['untracked.jsx']['index_tracked'])
            self.assertFalse(paths['staged new.jsx']['head_present'])
            self.assertEqual(paths['staged new.jsx']['status'], 'A ')
            self.assertEqual(paths['dirty.jsx']['status'], ' M')
            self.assertEqual(paths['deleted.jsx']['status'], ' D')
            self.assertEqual(paths['ignored/file.jsx']['classification'], 'ignored')
            self.assertEqual(paths['absent.jsx']['classification'], 'unknown')
            summary = business_preflight.version_control_summary({
                'target_baselines': {'untracked.jsx': None},
                'reference_baselines': {'dirty.jsx': 'hash'}, 'version_control': observed})
            self.assertEqual(summary['reference_wip_paths'], ['dirty.jsx'])
            self.assertEqual(summary['target_git_state']['untracked.jsx']['classification'], 'untracked')
            target = root / 'docs/产品视觉交互设计/交互原型/src/Untracked.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('existing untracked prototype')
            (root / 'task.md').write_text('START\n' + '\n'.join(REQUIRED) + '\nEND')
            anchors = {field: field for field in REQUIRED}
            anchors.update(section_start='START', section_end='END')
            record = prepare('patch', 'task.md', anchors, [str(target.relative_to(root))],
                             root, ['dirty.jsx'])
            prepared = business_preflight.version_control_summary(record)
            self.assertEqual(prepared['target_git_state'][str(target.relative_to(root))]['classification'],
                             'untracked')
            self.assertIn('dirty.jsx', prepared['reference_wip_paths'])

    def test_unavailable_git_is_unknown_without_blocking_visual_edit_scope(self):
        with tempfile.TemporaryDirectory() as tmp:
            observed = business_preflight.inspect_git_paths(Path(tmp), ['prototype.jsx'])
            self.assertFalse(observed['available'])
            self.assertEqual(observed['paths']['prototype.jsx']['classification'], 'unknown')
