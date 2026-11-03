import tempfile
import unittest
from pathlib import Path
from impact_scan import scan, state_key_candidates


class ImpactTests(unittest.TestCase):
    def test_unchanged_key_via_local_variable_and_reducer(self):
        text = "const caseKey='quality.result:' + raw.id; useWorkspaceState(caseKey, {}); useWorkspaceReducer('quality.task:', reducer, init);"
        self.assertEqual(state_key_candidates(text), ['quality.result:', 'quality.task:'])
        self.assertEqual(state_key_candidates("useWorkspaceSnapshot(variableFromOtherModule)"), [])
    def test_imported_member_and_shared_key_candidates(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'TaskJourney.jsx').write_text('export function TaskUnavailable() {}')
            (src / 'App.jsx').write_text("import {TaskUnavailable} from './TaskJourney';\nconst key='quality.result:';")
            (src / 'Other.jsx').write_text("const key='quality.result:';")
            result = scan('TaskJourney.jsx', 'quality.result:', src)
            self.assertEqual(result['status'], 'candidates_only')
            self.assertIn('TaskUnavailable', result['direct_static_import_candidates'][0]['import'])
            self.assertEqual({x['file'] for x in result['literal_key_candidates']}, {'App.jsx', 'Other.jsx'})

    def test_bad_source_cannot_report_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                scan('../outside.jsx', src=Path(tmp))
            with self.assertRaises(ValueError):
                scan('missing.jsx', src=Path(tmp))

    def test_transitive_static_chain_and_unconnected_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'Target.jsx').write_text('export default 1')
            (src / 'Middle.jsx').write_text("import Target from './Target';")
            (src / 'App.jsx').write_text("import Middle from './Middle';")
            (src / 'Isolated.jsx').write_text('export default 0')
            chain = scan('Target.jsx', src=src)['static_path_to_app_candidate']
            self.assertEqual([x['file'] for x in chain], ['Middle.jsx', 'App.jsx'])
            self.assertIsNone(scan('Isolated.jsx', src=src)['static_path_to_app_candidate'])


if __name__ == '__main__':
    unittest.main()
