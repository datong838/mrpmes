import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = str(Path(__file__).with_name('run_check.py'))


class LauncherTests(unittest.TestCase):
    def invoke(self, cwd, *command):
        return subprocess.run([sys.executable, SCRIPT, '--cwd', cwd, '--', *command], text=True, capture_output=True)

    def test_exit_preserved_and_shell_text_not_evaluated(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = self.invoke(tmp, sys.executable, '-c', 'import sys; print(sys.argv[1]); sys.exit(37)', '$(false); status=$?')
            self.assertEqual(result.returncode, 37)
            self.assertIn('$(false); status=$?', result.stdout)
            self.assertEqual(json.loads(result.stdout.splitlines()[-1])['exit_code'], 37)

    def test_invalid_inputs_never_start_command(self):
        with tempfile.TemporaryDirectory() as tmp:
            for cwd, program in [(tmp + '/missing', sys.executable), ('relative', sys.executable), (tmp, '/missing/executable'), (tmp, './relative')]:
                result = self.invoke(cwd, program)
                self.assertEqual(result.returncode, 125)
                self.assertEqual(json.loads(result.stdout)['status'], 'not_started')


if __name__ == '__main__':
    unittest.main()
