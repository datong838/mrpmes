import unittest
from unittest.mock import patch
from session_bridge import SESSION, dispatch


class BridgeTests(unittest.TestCase):
    def test_scene_failure_cannot_bypass_product_pause(self):
        event = {'session_id': SESSION, 'hook_event_name': 'PreToolUse', 'tool_name': 'apply_patch',
                 'tool_input': {'command': '*** Begin Patch\n*** Add File: /Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/never-created.txt\n+x\n*** End Patch'}}
        with patch('session_bridge.begin_lookup', side_effect=OSError('simulated broken observer')) as observer:
            self.assertEqual(dispatch(event)['hookSpecificOutput']['permissionDecision'], 'deny')
            observer.assert_not_called()

    def test_scene_failure_warns_without_suppressing_other_context(self):
        event = {'session_id': SESSION, 'hook_event_name': 'PreToolUse', 'tool_name': 'Bash',
                 'tool_input': {'command': 'status=$?'}}
        with patch('session_bridge.begin_lookup', side_effect=OSError('simulated broken observer')), patch('session_bridge.handle', return_value={}):
            note = dispatch(event)['hookSpecificOutput']['additionalContext']
            self.assertIn('status', note)
            self.assertIn('观察记录本次未能更新', note)

    def test_mirror_failure_cannot_remove_product_pause_denial(self):
        event = {'session_id': SESSION, 'hook_event_name': 'PreToolUse', 'tool_name': 'apply_patch',
                 'tool_input': {'command': '*** Begin Patch\n*** Add File: /Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/never-created.txt\n+x\n*** End Patch'}}
        with patch('session_bridge.handle', side_effect=OSError('simulated broken mirror')) as mirror:
            self.assertEqual(dispatch(event)['hookSpecificOutput']['permissionDecision'], 'deny')
            mirror.assert_not_called()

    def test_other_chat_does_not_touch_any_project_state(self):
        with patch('session_bridge.handle') as mirror:
            self.assertEqual(dispatch({'session_id': 'another-chat', 'hook_event_name': 'Stop'}), {})
            mirror.assert_not_called()


if __name__ == '__main__':
    unittest.main()
