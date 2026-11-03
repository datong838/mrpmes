import tempfile
import unittest
from pathlib import Path
from impact_scan import scan


class ImpactTests(unittest.TestCase):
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


if __name__ == '__main__':
    unittest.main()
