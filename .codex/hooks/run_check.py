#!/usr/bin/python3
"""Explicit validation launcher: no shell, no retries, original exit status."""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path


def run(cwd, command):
    directory = Path(cwd)
    if not directory.is_absolute() or not directory.is_dir():
        print(json.dumps({'status': 'not_started', 'reason': 'working directory must exist and be absolute'}))
        return 125
    if not command:
        print(json.dumps({'status': 'not_started', 'reason': 'missing executable'}))
        return 125
    program = command[0]
    if '/' in program:
        if not Path(program).is_absolute():
            print(json.dumps({'status': 'not_started', 'reason': 'executable path must be absolute'}))
            return 125
        executable = program
    else:
        executable = shutil.which(program)
    if not executable or not Path(executable).is_file():
        print(json.dumps({'status': 'not_started', 'reason': 'executable unavailable'}))
        return 125
    try:
        result = subprocess.run([executable, *command[1:]], cwd=directory)
    except OSError:
        print(json.dumps({'status': 'not_started', 'reason': 'executable could not be launched'}))
        return 125
    code = result.returncode if result.returncode >= 0 else 128 - result.returncode
    print(json.dumps({'status': 'finished', 'exit_code': code,
                      'interpretation': 'process exit only; inspect assertions and scope separately'}), flush=True)
    return code


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cwd', required=True)
    parser.add_argument('command', nargs=argparse.REMAINDER)
    args = parser.parse_args()
    command = args.command[1:] if args.command[:1] == ['--'] else args.command
    sys.exit(run(args.cwd, command))
