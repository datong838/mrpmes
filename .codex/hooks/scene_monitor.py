#!/usr/bin/python3
"""Extract only protected-tab metadata from supported browser observations."""
import datetime
import fcntl
import json
import os
import re
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STATE_DIR = ROOT / '.git/codex-antirework'
SESSION = '01a1a4cd-1df0-74f2-8237-2507fca5d2cc'
TAB_ID = '28'
PROVIDER = 'browser-use:aab5e34a-d2b6-43b9-ae23-5f0e21536574'
TAB_CALL = re.compile(r"\s*(?:(?:let|const|var)\s+\w+\s*=\s*)?await\s+cua\.getTab\(\s*['\"]28['\"]\s*,\s*\{\s*browser\s*:\s*['\"]iab['\"]\s*\}\s*\)\s*;?\s*")


def update_state(directory, updates):
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / 'protected-scene-28.json'
    with (directory / 'protected-scene-28.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        saved = json.loads(path.read_text()) if path.exists() else {'tab_id': TAB_ID, 'provider_tab_id': PROVIDER}
        previous = dict(saved)
        saved.update(updates)
        with tempfile.NamedTemporaryFile('w', dir=directory, delete=False) as out:
            json.dump(saved, out, ensure_ascii=False)
            temporary = out.name
        os.replace(temporary, path)
    return previous


def begin_lookup(event, directory=STATE_DIR):
    if event.get('session_id') != SESSION or event.get('hook_event_name') != 'PreToolUse' or event.get('tool_name') != 'mcp__cua_repl__js':
        return
    args = event.get('tool_input')
    code = args.get('code', '') if isinstance(args, dict) else ''
    if isinstance(code, str) and TAB_CALL.fullmatch(code):
        update_state(directory, {'lookup_observation': 'result_not_reported',
                                 'lookup_started_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat()})


def summary(directory=STATE_DIR):
    path = directory / 'protected-scene-28.json'
    if not path.exists():
        return '原演示现场尚无自动观察记录；不要据此判断已丢失或自动重建。'
    try:
        saved = json.loads(path.read_text())
        return ('原演示标签上次观察（不是当前存活证明）：清单=%s，时间=%s；接口=%s，时间=%s；最后查询机制接收结果=%s。'
                '只能读取原句柄核对，不得凭清单或接口异常重建原结果。' %
                (saved.get('inventory', '未知'), saved.get('inventory_observed_at_utc', '未知'),
                 saved.get('access', '未知'), saved.get('access_observed_at_utc', '未知'),
                 saved.get('lookup_observation', '未知')))
    except (OSError, ValueError, TypeError):
        return '原演示现场观察记录不可读；状态未知，不得自动重建。'


def text_blocks(value, depth=0):
    if depth > 6:
        return []
    if isinstance(value, str):
        return [value]
    if isinstance(value, list):
        return [s for v in value for s in text_blocks(v, depth + 1)]
    if isinstance(value, dict):
        return [s for k, v in value.items() if k in ('content', 'text', 'output', 'result') for s in text_blocks(v, depth + 1)]
    return []


def observe(event, directory=STATE_DIR):
    if event.get('session_id') != SESSION or event.get('hook_event_name') != 'PostToolUse' or event.get('tool_name') != 'mcp__cua_repl__js':
        return {}
    args = event.get('tool_input')
    code = args.get('code', '') if isinstance(args, dict) else ''
    if not isinstance(code, str):
        return {}
    state_call = re.fullmatch(r'\s*(?:await\s+)?cua\.getState\(\)\s*;?\s*', code)
    tab_call = TAB_CALL.fullmatch(code)
    if not state_call and not tab_call:
        return {}
    response = event.get('tool_response')
    blocks = text_blocks(response)
    observation = None
    if state_call:
        if isinstance(response, dict) and isinstance(response.get('browsers'), list):
            blocks.insert(0, json.dumps(response))
        for block in blocks:
            try:
                parsed = json.JSONDecoder().raw_decode(block.lstrip())[0]
            except (ValueError, TypeError):
                continue
            if isinstance(parsed, dict) and isinstance(parsed.get('browsers'), list):
                browsers = [b for b in parsed['browsers'] if isinstance(b, dict) and b.get('type') == 'iab' and isinstance(b.get('tabs'), list)]
                if not browsers:
                    observation = ('inventory', 'browser_not_listed')
                    break
                tabs = [t for b in browsers for t in b['tabs'] if isinstance(t, dict)]
                observation = ('inventory', 'present' if any(str(t.get('id')) == TAB_ID and t.get('providerTabId') == PROVIDER for t in tabs) else 'not_listed')
                break
    else:
        if any(re.search(r'^Browser tab: 28,', block) for block in blocks):
            observation = ('access', 'tab_id_readable_provider_unconfirmed')
        elif any('browser.user is unavailable' in block for block in blocks):
            observation = ('access', 'unavailable')
        elif any(re.fullmatch(r'Tab not found in browser \d+\.\s*', block.strip()) for block in blocks):
            observation = ('access', 'tab_not_found')
    if observation is None:
        return {}
    updates = {observation[0]: observation[1], observation[0] + '_observed_at_utc': datetime.datetime.now(datetime.timezone.utc).isoformat()}
    if tab_call:
        updates['lookup_observation'] = 'result_observed'
    previous = update_state(directory, updates).get(observation[0])
    if previous != observation[1]:
        if observation == ('inventory', 'not_listed'):
            message = '受保护的原演示标签本次未列在浏览器清单中；这不证明原结果丢失。保留现场，不刷新、不重建，按原句柄核对。'
        elif observation == ('inventory', 'browser_not_listed'):
            message = '本次浏览器清单没有可核对的内置浏览器；原演示现场状态未知，不得推断丢失或重建。'
        elif observation == ('access', 'unavailable'):
            message = '原演示标签控制接口本次不可用；这不证明原结果丢失，不得因此刷新或重建。'
        elif observation == ('access', 'tab_not_found'):
            message = '当前浏览器找不到原演示标签句柄；这不能证明原结果可恢复或已丢失，不得自动重建。'
        elif observation == ('inventory', 'present') and previous is not None:
            message = '原演示标签再次出现在清单中；清单存在不证明原业务结果或权限当前可读。'
        else:
            message = None
        if message:
            return {'hookSpecificOutput': {'hookEventName': 'PostToolUse', 'additionalContext': message}}
    return {}
