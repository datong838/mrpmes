#!/usr/bin/env python3
"""只读检查视觉主波进度，不修改项目、不认证验收。

用法：
  python3 scripts/check_visual_wave_progress.py --wave P01 --started-at 2026-11-11T10:00:00+08:00 \
    --page 'docs/产品视觉交互设计/交互原型/src/App.jsx' \
    --evidence 'docs/产品视觉交互设计/交互原型/design-qa.md'
  python3 scripts/check_visual_wave_progress.py --wave P07 --started-at 2026-11-11T10:00:00+08:00

路径相对于项目根目录；--page 和 --evidence 可重复。输入本身不证明其与本波相符，
检查只验证文件存在且非空。P01 基础波允许设计资产作为阶段产物，但仍提示动态页面待核。
门禁失败返回非零；仅约束主动调用此脚本的关口，不自动拦截其他操作。
"""
from __future__ import annotations

import argparse
import datetime as dt
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def stamp(value: str) -> dt.datetime:
    try:
        parsed = dt.datetime.fromisoformat(value.replace('Z', '+00:00'))
        if parsed.tzinfo is None or parsed.utcoffset() is None:
            raise ValueError('需要时区')
        return parsed
    except ValueError as exc:
        raise argparse.ArgumentTypeError('时间须为带时区的 ISO 8601，例如 2026-11-11T10:00:00+08:00') from exc


def check_paths(paths: list[str], label: str) -> int:
    valid = 0
    for raw in paths:
        path = Path(raw).expanduser()
        path = path if path.is_absolute() else ROOT / path
        try:
            if path.is_file() and path.stat().st_size > 0:
                valid += 1
                print(f'  可读取非空{label}: {path}')
            else:
                print(f'  警示：{label}不存在、为空或不是文件: {path}')
        except OSError as exc:
            print(f'  警示：无法检查{label}: {path} ({exc})')
    return valid


def main() -> None:
    p = argparse.ArgumentParser(description='只读检查视觉波次节奏；检查不等验收。')
    p.add_argument('--wave', required=True, help='主波次，如 P01 或 P07')
    p.add_argument('--started-at', required=True, type=stamp, help='带时区的开始时间')
    p.add_argument('--page', action='append', default=[], help='本波实际页面产物文件，可重复')
    p.add_argument('--evidence', action='append', default=[], help='可核对验证证据文件，可重复')
    p.add_argument('--foundation', action='append', default=[], help='P00/P01 基础设计阶段产物，可重复')
    p.add_argument('--completion-record', action='append', default=[], help='超时后的明确完成记录文件')
    p.add_argument('--deviation-record', action='append', default=[], help='超时后的明确偏差及下一步记录文件')
    p.add_argument('--target-minutes', type=float, default=60, help='节奏目标，默认 60 分钟')
    a = p.parse_args()
    wave = a.wave.upper()
    if not (len(wave) == 3 and wave[0] == 'P' and wave[1:].isdigit() and 0 <= int(wave[1:]) <= 26):
        p.error('波次须为 P00–P26')
    if a.target_minutes <= 0:
        p.error('目标分钟数须大于零')
    now = dt.datetime.now(dt.timezone.utc)
    elapsed = (now - a.started_at.astimezone(dt.timezone.utc)).total_seconds() / 60
    print(f'波次 {wave} | 开始 {a.started_at.isoformat()} | 已过 {elapsed:.1f} 分钟 | 目标 {a.target_minutes:g} 分钟')
    failed = False
    if elapsed < 0:
        failed = True
        print('警示：开始时间在未来，请核对时间和时区。')
    elif elapsed >= a.target_minutes:
        print('警示：已达到或超过节奏目标，请检查实际产物、验证和下一步。')
    pages = check_paths(a.page, '页面产物')
    evidence = check_paths(a.evidence, '验证证据')
    foundations = check_paths(a.foundation, '基础设计产物')
    completion = check_paths(a.completion_record, '完成记录')
    deviation = check_paths(a.deviation_record, '偏差记录')
    if wave in ('P00', 'P01'):
        if not pages and not foundations:
            print('门禁未通过：基础波缺少可核对的基础设计产物或复用页面。')
            failed = True
        else:
            print('基础波：允许基础设计产物或复用页面，动态页面由后续承接。')
    elif not pages:
        print('门禁未通过：产品页面波次缺少可核对的实际页面产物。')
        failed = True
    if not evidence:
        print('门禁未通过：缺少可核对的动态验证证据。')
        failed = True
    if elapsed >= a.target_minutes and not (completion or deviation):
        print('门禁未通过：超过目标且缺少明确完成或偏差记录。')
        failed = True
    print('仅校验时间及文件非空；需人工核对内容与本波对应、动态验证有效性，不代表验收。仅约束主动调用的关口。')
    raise SystemExit(1 if failed else 0)


if __name__ == '__main__':
    main()
