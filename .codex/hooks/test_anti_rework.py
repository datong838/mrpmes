import importlib.util
import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch
from pathlib import Path

SCRIPT = Path(__file__).with_name("anti_rework.py")
spec = importlib.util.spec_from_file_location("anti_rework", SCRIPT)
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)
mirror_spec = importlib.util.spec_from_file_location("progress_mirror", SCRIPT.with_name("progress_mirror.py"))
mirror = importlib.util.module_from_spec(mirror_spec)
mirror_spec.loader.exec_module(mirror)


def event(text):
    return {"hook_event_name": "PreToolUse", "tool_name": "apply_patch",
            "tool_input": {"command": "*** Begin Patch\n" + text + "\n*** End Patch"}}


class GuardTests(unittest.TestCase):
    def setUp(self):
        self.preflight = patch.object(guard, 'visual_preflight_check', return_value=[])
        self.preflight.start()
        self.addCleanup(self.preflight.stop)

    def test_visual_preflight_missing_denies(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/Existing.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('existing')
            self.preflight.stop()
            result = guard.check(event(f'*** Update File: {target}'), root, product_paused=False)
            self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny')
            self.assertIn('视觉补丁基线', result['hookSpecificOutput']['permissionDecisionReason'])

    def test_frontend_scope_and_service_boundary(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            css = root / 'docs/产品视觉交互设计/交互原型/src/view.css'
            css.parent.mkdir(parents=True)
            css.write_text('old')
            self.assertNotIn('permissionDecision', guard.check(event(f'*** Update File: {css}'), root, product_paused=False)['hookSpecificOutput'])
            for target in (root / 'docs/产品视觉交互设计/交互原型/server/api.js', root / 'docs/产品视觉交互设计/交互原型/package.json'):
                self.assertEqual(guard.check(event(f'*** Add File: {target}'), root, product_paused=False)['hookSpecificOutput']['permissionDecision'], 'deny')

    def test_mixed_scope_and_unknown_cwd_are_not_silently_allowed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/Existing.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('product work')
            other = root / 'existing.md'
            other.write_text('other work')
            for body in (f'*** Update File: {target}\n*** Update File: {other}',
                         f'*** Update File: {other}\n*** Move to: {target}',
                         f'*** Update File: {target}\n*** Move to: {other}'):
                outcome = guard.check(event(body), root, product_paused=False)['hookSpecificOutput']
                self.assertEqual(outcome['permissionDecision'], 'deny')
                self.assertIn('原型内外', outcome['permissionDecisionReason'])
            unknown = guard.check(event('*** Update File: unknown-relative.jsx'), root, product_paused=False)
            self.assertEqual(unknown['hookSpecificOutput']['permissionDecision'], 'deny')
            self.assertEqual(target.read_text(), 'product work')
            self.assertEqual(other.read_text(), 'other work')

    def test_visual_check_failure_denies(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/Existing.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('existing')
            self.preflight.stop()
            state = root / '.git/codex-antirework'
            state.mkdir(parents=True)
            (state / 'visual-preflight.json').write_text('{}')
            with patch.object(guard, 'verify_visual_preflight', side_effect=RuntimeError('simulated')):
                result = guard.check(event(f'*** Update File: {target}'), root, product_paused=False)
            self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny')

    def test_visual_preflight_binds_patch_and_target_without_business_card(self):
        from visual_preflight import prepare
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/Existing.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('original')
            request = event(f'*** Update File: {target}\n-old\n+new')
            state = root / '.git/codex-antirework'
            state.mkdir(parents=True)
            record = prepare(request['tool_input']['command'], root)
            (state / 'visual-preflight.json').write_text(json.dumps(record))
            self.preflight.stop()
            result = guard.check(request, root, product_paused=False)['hookSpecificOutput']
            self.assertNotIn('permissionDecision', result)
            altered = event(f'*** Update File: {target}\n-old\n+different')
            self.assertEqual(guard.check(altered, root, product_paused=False)['hookSpecificOutput']['permissionDecision'], 'deny')
            target.write_text('concurrent change')
            self.assertEqual(guard.check(request, root, product_paused=False)['hookSpecificOutput']['permissionDecision'], 'deny')
            self.assertEqual(target.read_text(), 'concurrent change')

    def test_visual_path_does_not_claim_semantic_safety(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/View.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('existing')
            output = guard.check(event(f'*** Update File: {target}'), root, product_paused=False)['hookSpecificOutput']
            self.assertIn('不能识别语义', output['additionalContext'])

    def test_paused_patch_denied_without_running_impact_scan(self):
        target = '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/never-created.jsx'
        request = event('*** Add File: ' + target + '\n+x')
        with patch.object(guard, 'impact_note', side_effect=RuntimeError('scan must not run')) as scan:
            result = guard.check(request, product_paused=True)
            self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny')
            self.assertIn('未执行影响扫描', result['hookSpecificOutput']['permissionDecisionReason'])
            scan.assert_not_called()

    def test_paused_source_change_alerts_without_attributing_or_reverting(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source, state = root / 'source', root / 'state'
            source.mkdir()
            target = source / 'existing.jsx'
            target.write_text('existing work')
            mirror.handle({'hook_event_name': 'SessionStart', 'session_id': 's'}, source, state)
            target.write_text('changed externally')
            result = mirror.handle({'hook_event_name': 'Stop', 'session_id': 's', 'turn_id': '1'}, source, state)
            self.assertIn('来源未知', result['systemMessage'])
            self.assertIn('existing.jsx', result['systemMessage'])
            self.assertEqual(target.read_text(), 'changed externally')
            note = mirror.handle({'hook_event_name': 'PreToolUse', 'session_id': 's'}, source, state)
            self.assertIn('不得继续修改产品', note['hookSpecificOutput']['additionalContext'])
            result = mirror.handle({'hook_event_name': 'Stop', 'session_id': 's', 'turn_id': '2'}, source, state)
            self.assertEqual(result, {})
    def test_visual_path_warning_requires_verification_and_mixed_changes_are_unknown(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source, state = root / 'source', root / 'state'
            target = source / 'domains/inspection/inspection.css'
            target.parent.mkdir(parents=True)
            target.write_text('before')
            mirror.handle({'hook_event_name': 'SessionStart', 'session_id': 's'}, source, state)
            target.write_text('after')
            result = mirror.handle({'hook_event_name': 'Stop', 'session_id': 's', 'turn_id': '1'}, source, state)
            self.assertIn('路径在前端范围不等于该次变更已授权', result['systemMessage'])
            self.assertIn('核实前不得继续修改产品', result['systemMessage'])
            (source / 'other.js').write_text('unknown')
            target.write_text('after again')
            result = mirror.handle({'hook_event_name': 'Stop', 'session_id': 's', 'turn_id': '2'}, source, state)
            self.assertIn('来源未知', result['systemMessage'])
            self.assertIn('other.js', result['systemMessage'])

    def test_hypothetical_approved_patch_protects_existing_files_and_missing_inputs(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            src.mkdir(parents=True)
            existing = src / 'existing.jsx'
            existing.write_text('preserve me')
            new = src / 'new.jsx'
            for body in (f'*** Update File: {new}', f'*** Delete File: {new}',
                         f'*** Add File: {existing}', f'*** Update File: {existing}\n*** Move to: {existing}'):
                outcome = guard.check(event(body), root, product_paused=False)['hookSpecificOutput']
                self.assertEqual(outcome['permissionDecision'], 'deny')
            outcome = guard.check(event(f'*** Add File: {new}\n+x\n*** Update File: {new}'), root, product_paused=False)['hookSpecificOutput']
            self.assertNotIn('permissionDecision', outcome)
            self.assertIn('目标基线一致', outcome['additionalContext'])
            self.assertEqual(existing.read_text(), 'preserve me')
            self.assertFalse(new.exists())
    def test_plain_shell_write_guard_does_not_block_reads_or_guess_complex_shell(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/file.txt'
            def run(command):
                return guard.check({'hook_event_name': 'PreToolUse', 'tool_name': 'Bash', 'tool_input': {'command': command}}, root)
            for command in (f'rm -f {target}', f'touch {target}', f'cp /tmp/in {target}', f'mv {target} /tmp/out'):
                self.assertEqual(run(command)['hookSpecificOutput']['permissionDecision'], 'deny')
            for command in (f'cat {target}', f'cp {target} /tmp/out', f'echo {target}', f'echo ok; rm -f {target}', 'touch relative.txt'):
                self.assertNotIn('permissionDecision', run(command).get('hookSpecificOutput', {}))

    def test_direct_relative_shell_write_requires_known_cwd(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = 'docs/产品视觉交互设计/交互原型/file.txt'
            base = {'hook_event_name': 'PreToolUse', 'tool_name': 'Bash', 'cwd': str(root)}
            for command in (f'rm -f {target}', f'touch {target}', f'cp /tmp/in {target}', f'mv {target} /tmp/out'):
                result = guard.check({**base, 'tool_input': {'command': command}}, root)
                self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny')
            result = guard.check({**base, 'tool_input': {'command': f'cat {target}'}}, root)
            self.assertNotIn('permissionDecision', result.get('hookSpecificOutput', {}))
            result = guard.check({'hook_event_name': 'PreToolUse', 'tool_name': 'Bash',
                                  'tool_input': {'command': f'touch {target}'}}, root)
            self.assertNotIn('permissionDecision', result.get('hookSpecificOutput', {}))

    def test_parent_removal_or_move_cannot_remove_paused_prototype(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            parent = root / 'docs/产品视觉交互设计'
            base = {'hook_event_name': 'PreToolUse', 'tool_name': 'Bash', 'cwd': str(root)}
            for command in (f'rm -rf {parent}', f'rmdir {parent}', f'mv {parent} /tmp/out'):
                result = guard.check({**base, 'tool_input': {'command': command}}, root)
                self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny')
            for command in (f'cat {parent}', f'cp {parent} /tmp/out', f'touch {parent}'):
                result = guard.check({**base, 'tool_input': {'command': command}}, root)
                self.assertNotIn('permissionDecision', result.get('hookSpecificOutput', {}))

    def test_scene_warning_is_nonblocking_and_other_browser_code_is_quiet(self):
        event_data = {'hook_event_name': 'PreToolUse', 'tool_name': 'mcp__cua_repl__js',
                      'tool_input': {'code': 'await tab.reload()'}}
        result = guard.check(event_data)['hookSpecificOutput']
        self.assertIn('受保护', result['additionalContext'])
        self.assertNotIn('permissionDecision', result)
        event_data['tool_input']['code'] = 'await cua.getState();'
        self.assertEqual(guard.check(event_data), {})
        event_data['tool_input']['code'] = "nodeRepl.write('literal .reload(');"
        self.assertEqual(guard.check(event_data), {})
    def test_visual_patch_does_not_depend_on_consumer_scan(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root / 'docs/产品视觉交互设计/交互原型/src/View.jsx'
            target.parent.mkdir(parents=True)
            target.write_text('existing')
            with patch.object(guard, 'impact_note', side_effect=RuntimeError('not required')):
                result = guard.check(event(f'*** Update File: {target}'), root, product_paused=False)['hookSpecificOutput']
            self.assertNotIn('permissionDecision', result)

    def test_visual_multi_target_does_not_modify_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            src = root / 'docs/产品视觉交互设计/交互原型/src'
            src.mkdir(parents=True)
            one, two = src / 'One.jsx', src / 'Two.jsx'
            one.write_text('one'); two.write_text('two')
            result = guard.check(event(f'*** Update File: {one}\n*** Update File: {two}'), root, product_paused=False)['hookSpecificOutput']
            self.assertNotIn('permissionDecision', result)
            self.assertEqual((one.read_text(), two.read_text()), ('one', 'two'))

    def test_concurrent_turns_are_not_lost_and_pending_delivered_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source, state = root / 'source', root / 'state'
            source.mkdir()
            (source / 'app.jsx').write_text('example')
            mirror.handle({'hook_event_name': 'SessionStart', 'session_id': 'concurrent'}, source, state)
            with ThreadPoolExecutor(max_workers=8) as pool:
                list(pool.map(lambda n: mirror.handle({'hook_event_name': 'Stop', 'session_id': 'concurrent', 'turn_id': str(n)}, source, state), range(20)))
            saved = json.loads(next(state.glob('*.json')).read_text())
            self.assertEqual(len(saved['turns']), 20)
            with ThreadPoolExecutor(max_workers=8) as pool:
                outputs = list(pool.map(lambda n: mirror.handle({'hook_event_name': 'PreToolUse', 'session_id': 'concurrent'}, source, state), range(8)))
            self.assertEqual(sum(bool(x) for x in outputs), 1)

    def test_user_pause_blocks_all_absolute_product_patch_operations(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            product = root / 'docs/产品视觉交互设计/交互原型/src/App.jsx'
            for op in ('Add File', 'Update File', 'Delete File', 'Move to'):
                result = guard.check(event(f'*** {op}: {product}'), root, product_paused=True)
                self.assertEqual(result['hookSpecificOutput']['permissionDecision'], 'deny', op)
                self.assertIn('产品技术锁仍开启', result['hookSpecificOutput']['permissionDecisionReason'])
            allowed = root / '.codex/hooks/mechanism.py'
            self.assertEqual(guard.check(event(f'*** Add File: {allowed}'), root), {})
            relative = event('*** Update File: docs/产品视觉交互设计/交互原型/src/App.jsx')
            relative['cwd'] = str(root)
            self.assertEqual(guard.check(relative, root)['hookSpecificOutput']['permissionDecision'], 'deny')
            relative.pop('cwd')
            self.assertIn('工作目录未知', guard.check(relative, root)['hookSpecificOutput']['permissionDecisionReason'])

    def test_zsh_readonly_status_warning_is_narrow(self):
        e = {"hook_event_name": "PreToolUse", "tool_name": "Bash", "tool_input": {"command": "npm run build\nstatus=$?\nexit $status"}}
        self.assertIn("zsh", guard.check(e)["hookSpecificOutput"]["additionalContext"])
        e["tool_input"]["command"] = "npm run build\nresult_code=$?\nexit $result_code"
        self.assertEqual(guard.check(e), {})
        e["tool_input"]["command"] = "echo 'status=$?'"
        self.assertEqual(guard.check(e), {})
        e["tool_input"]["command"] = "cat <<'END'\nstatus=$?\nEND"
        self.assertEqual(guard.check(e), {})

    def test_mirror_deduplicates_and_reports_only_observations(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source, state = root / "source", root / "state"
            source.mkdir()
            (source / "app.jsx").write_text("before")
            mirror.handle({"hook_event_name": "SessionStart", "session_id": "session"}, source, state)
            (source / "app.jsx").write_text("after")
            for index in range(10):
                ev = {"hook_event_name": "Stop", "session_id": "session", "turn_id": str(index)}
                result = mirror.handle(ev, source, state)
                if index == 0:
                    self.assertEqual(mirror.handle(ev, source, state), {})
            self.assertIn("1轮原型src下非designChecks", result["systemMessage"])
            self.assertIn("不证明", result["systemMessage"])
            delivery = {"hook_event_name": "PreToolUse", "session_id": "session"}
            self.assertIn("结合真实任务", mirror.handle(delivery, source, state)["hookSpecificOutput"]["additionalContext"])
            self.assertEqual(mirror.handle(delivery, source, state), {})

    def test_existing_missing_add_and_outside(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            existing = root / "existing.txt"
            existing.write_text("original")
            missing = root / "missing.txt"
            self.assertEqual(guard.check(event(f"*** Update File: {existing}"), root), {})
            denial = guard.check(event(f"*** Update File: {missing}"), root)
            self.assertEqual(denial["hookSpecificOutput"]["permissionDecision"], "deny")
            self.assertEqual(guard.check(event(f"*** Add File: {missing}"), root), {})
            self.assertEqual(guard.check(event("*** Update File: relative.txt"), root)['hookSpecificOutput']['permissionDecision'], 'deny')
            self.assertEqual(guard.check(event("*** Update File: /outside/missing"), root), {})
            self.assertEqual(existing.read_text(), "original")

    def test_create_then_update(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = root / "new.txt"
            self.assertEqual(guard.check(event(f"*** Add File: {path}\n+x\n*** Update File: {path}"), root), {})

    def test_subprocess_protocol_and_anchor(self):
        result = subprocess.run([sys.executable, str(SCRIPT)], input=json.dumps(
            {"hook_event_name": "SessionStart"}), text=True, capture_output=True, check=True)
        self.assertIn("合成LOCAL", json.loads(result.stdout)["hookSpecificOutput"]["additionalContext"])
        result = subprocess.run([sys.executable, str(SCRIPT)], input="invalid", text=True,
                                capture_output=True, check=True)
        self.assertIn("未完成检查", json.loads(result.stdout)["systemMessage"])


if __name__ == "__main__":
    unittest.main()
