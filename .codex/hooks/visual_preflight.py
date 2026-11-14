#!/usr/bin/python3
"""Bind a LOCAL visual patch to its exact targets and current file bytes.

This is an overwrite guard, not a classifier or permission to change logic.
"""
import argparse
import fcntl
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path
from policy import local_frontend_path

ROOT = Path(__file__).resolve().parents[2]

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None

def prepare(patch, root=ROOT):
    root = Path(root).resolve()
    if not patch.startswith('*** Begin Patch\n') or not patch.rstrip().endswith('*** End Patch'):
        raise ValueError('需要完整 apply_patch 内容')
    targets = set()
    for line in patch.splitlines():
        m = re.match(r'^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$', line)
        if not m:
            continue
        path = Path(m.group(1))
        if not path.is_absolute():
            raise ValueError('目标须为绝对路径')
        path = path.resolve()
        if not local_frontend_path(path, root):
            raise ValueError('目标超出 LOCAL 前端范围')
        targets.add(path)
    if not targets:
        raise ValueError('没有产品目标')
    return {'patch_sha256': hashlib.sha256(patch.encode()).hexdigest(),
            'target_baselines': {str(path.relative_to(root)): digest(path) for path in sorted(targets)}}

def verify(record, patch, paths, root=ROOT):
    root = Path(root).resolve()
    expected = prepare(patch, root)
    names = {str(Path(p).resolve().relative_to(root)) for p in paths}
    if names != set(expected['target_baselines']):
        return ['补丁目标与检查目标不一致']
    if not isinstance(record, dict) or record.get('patch_sha256') != expected['patch_sha256']:
        return ['补丁指纹缺失或已变化']
    if record.get('target_baselines') != expected['target_baselines']:
        return ['目标文件或基线已变化']
    return []

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--patch-file', required=True)
    args = parser.parse_args()
    record = prepare(Path(args.patch_file).read_text(encoding='utf-8'))
    directory = ROOT / '.git/codex-antirework'
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / 'visual-preflight.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        with tempfile.NamedTemporaryFile('w', encoding='utf-8', dir=directory, delete=False) as f:
            json.dump(record, f, ensure_ascii=False)
            f.flush()
            os.fsync(f.fileno())
            temp = f.name
        os.replace(temp, directory / 'visual-preflight.json')
    print(json.dumps({'status': 'visual_patch_baselines_recorded', 'targets': len(record['target_baselines']),
                      'scope': '不判断视觉质量、业务逻辑或授权'}, ensure_ascii=False))

if __name__ == '__main__':
    main()
