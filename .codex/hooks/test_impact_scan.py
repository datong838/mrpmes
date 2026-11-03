import tempfile
import unittest
from pathlib import Path
from impact_scan import scan, scan_many, state_key_candidates


class ImpactTests(unittest.TestCase):
    def test_navigation_writer_keys_find_receiving_workspace_candidates(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            author = "const x=other(),navigate=useWorkspaceNavigationState(); navigate('report.area:' + id, 'definition');"
            (src / 'Execution.jsx').write_text(author)
            (src / 'Reporting.jsx').write_text("useWorkspaceState('report.area:' + id, 'draft');")
            keys = state_key_candidates(author)
            self.assertIn('report.area:', keys)
            result = scan_many(['Execution.jsx'], keys, src)
            self.assertIn('Reporting.jsx', [hit['file'] for hit in result['keys']['report.area:']])
            self.assertEqual(state_key_candidates("const navigate=other(); navigate('report.area:', 1);"), [])

    def test_dynamic_handoff_consumer_is_candidate_not_direct_proof(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'Producer.jsx').write_text("setOffer({producerKey:caseKey});")
            (src / 'Consumer.jsx').write_text("const x=useWorkspaceSnapshot(offer?.producerKey || 'missing'), y=useWorkspaceSnapshot(offer?.upstream?.producerKey || 'missing');")
            (src / 'Unrelated.jsx').write_text("const label=offer?.producerKey;")
            result = scan_many(['Producer.jsx'], src=src, handoff_fields=['producerKey'])
            self.assertEqual([x['file'] for x in result['dynamic_handoff_candidates']['producerKey']], ['Consumer.jsx'])
            self.assertEqual(result['status'], 'candidates_only')

    def test_shared_offer_reader_importing_dynamic_consumer_forms_candidate_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'Producer.jsx').write_text("useWorkspaceState('quality.offer'); setOffer({producerKey:caseKey});")
            (src / 'Consumer.jsx').write_text("useWorkspaceSnapshot(offer?.producerKey);")
            (src / 'Entry.jsx').write_text("import Consumer from './Consumer';\nconst offer=useWorkspaceSnapshot('quality.offer');\nconst mode=useWorkspaceSnapshot('quality.mode');\n<Consumer offer={offer}/>;")
            (src / 'Unrelated.jsx').write_text("useWorkspaceSnapshot(offer?.producerKey);")
            result = scan_many(['Producer.jsx'], ['quality.offer', 'quality.mode'], src, ['producerKey'])
            bridges = result['handoff_bridges']
            self.assertEqual(len(bridges), 1)
            self.assertEqual(bridges[0]['importer']['file'], 'Entry.jsx')
            self.assertEqual(bridges[0]['consumer']['file'], 'Consumer.jsx')
            self.assertEqual(result['status'], 'candidates_only')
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

    def test_distinct_named_and_view_paths_are_not_collapsed(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'Target.jsx').write_text('export function Unavailable() {}')
            (src / 'View.jsx').write_text("import {Unavailable} from './Target';")
            (src / 'App.jsx').write_text("import {Unavailable} from './Target';\nimport View from './View';")
            result = scan('Target.jsx', src=src)
            paths = result['static_paths_to_app_candidates']
            self.assertEqual([[x['file'] for x in chain] for chain in paths], [['App.jsx'], ['View.jsx', 'App.jsx']])
            self.assertIn('Unavailable', paths[0][0]['import'])
            self.assertIn('View', paths[1][1]['import'])
            self.assertFalse(result['entry_search_truncated'])

    def test_alternate_static_import_is_shown_even_with_dynamic_paths(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp)
            (src / 'Target.jsx').write_text('export function Unavailable() {}')
            for name in ('DynamicA', 'DynamicB', 'DynamicC', 'View'):
                (src / (name + '.jsx')).write_text("import {Unavailable} from './Target';")
            (src / 'App.jsx').write_text("import {Unavailable} from './Target';\nimport('./DynamicA');\nimport('./DynamicB');\nimport('./DynamicC');\nimport View from './View';")
            result = scan('Target.jsx', src=src)
            paths = result['static_paths_to_app_candidates']
            self.assertEqual([x['file'] for x in paths[1]], ['View.jsx', 'App.jsx'])
            self.assertTrue(result['entry_search_truncated'])


if __name__ == '__main__':
    unittest.main()
