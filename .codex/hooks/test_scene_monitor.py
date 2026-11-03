import tempfile
import unittest
import json
from pathlib import Path
from scene_monitor import SESSION, PROVIDER, observe, summary


class SceneTests(unittest.TestCase):
    def test_inventory_and_access_are_distinct_and_store_no_page_contents(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            base = {'session_id': SESSION, 'hook_event_name': 'PostToolUse', 'tool_name': 'mcp__cua_repl__js'}
            inventory = {'browsers': [{'type': 'iab', 'tabs': [{'id': '28', 'providerTabId': PROVIDER, 'title': 'private title'}]}]}
            observe({**base, 'tool_input': {'code': 'await cua.getState();'}, 'tool_response': {'content': [{'text': json.dumps(inventory)}]}}, directory)
            path = directory / 'protected-scene-28.json'
            saved = json.loads(path.read_text())
            self.assertEqual(saved['inventory'], 'present')
            self.assertNotIn('access', saved)
            self.assertNotIn('private title', path.read_text())
            observe({**base, 'tool_input': {'code': "let tab = await cua.getTab('28', {browser:'iab'});"}, 'tool_response': {'content': [{'text': 'browser.user is unavailable'}]}}, directory)
            self.assertEqual(json.loads(path.read_text())['access'], 'unavailable')
            observe({**base, 'tool_input': {'code': "let tab = await cua.getTab('28', {browser:'iab'});"}, 'tool_response': {'content': [{'text': 'Browser tab: 28, Title: synthetic\nprivate page content'}]}}, directory)
            saved = json.loads(path.read_text())
            self.assertEqual(saved['access'], 'tab_id_readable_provider_unconfirmed')
            self.assertNotIn('private page content', path.read_text())
            self.assertIn('不是当前存活证明', summary(directory))

    def test_unrelated_session_and_unrecognised_output_do_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            base = {'session_id': SESSION, 'hook_event_name': 'PostToolUse', 'tool_name': 'mcp__cua_repl__js', 'tool_input': {'code': 'await cua.getState();'}}
            self.assertEqual(observe({**base, 'session_id': 'other', 'tool_response': '{}'}, directory), {})
            self.assertEqual(observe({**base, 'tool_response': 'unknown output'}, directory), {})
            self.assertEqual(list(directory.iterdir()), [])
            self.assertIn('尚无自动观察记录', summary(directory))

    def test_raw_inventory_object_and_missing_tab_do_not_mean_lost(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            event = {'session_id': SESSION, 'hook_event_name': 'PostToolUse', 'tool_name': 'mcp__cua_repl__js',
                     'tool_input': {'code': 'await cua.getState();'}, 'tool_response': {'browsers': [{'type': 'iab', 'tabs': []}]}}
            first = observe(event, directory)
            self.assertIn('不证明原结果丢失', first['hookSpecificOutput']['additionalContext'])
            state = json.loads((directory / 'protected-scene-28.json').read_text())
            self.assertEqual(state['inventory'], 'not_listed')
            self.assertNotIn('lost', json.dumps(state))
            self.assertEqual(observe(event, directory), {})
            event['tool_response'] = {'browsers': []}
            message = observe(event, directory)['hookSpecificOutput']['additionalContext']
            self.assertIn('状态未知', message)
            self.assertEqual(json.loads((directory / 'protected-scene-28.json').read_text())['inventory'], 'browser_not_listed')


if __name__ == '__main__':
    unittest.main()
