#!/usr/bin/python3
"""User-layer entry scoped exclusively to the user-authorized MES chat."""
import json
import sys
from anti_rework import check
from progress_mirror import handle
from completion_gate import check_completion
from scene_monitor import observe, summary, begin_lookup

SESSION = '01a1a4cd-1df0-74f2-8237-2507fca5d2cc'


def dispatch(event):
    if not isinstance(event, dict) or event.get('session_id') != SESSION:
        return {}
    if event.get('hook_event_name') == 'PostToolUse':
        return observe(event)
    result = check_completion(event) or check(event)
    if result.get('decision') == 'block' or result.get('hookSpecificOutput', {}).get('permissionDecision') == 'deny':
        return result
    if event.get('hook_event_name') == 'PreToolUse':
        try:
            begin_lookup(event)
        except (OSError, ValueError, TypeError, AttributeError):
            output = result.setdefault('hookSpecificOutput', {'hookEventName': 'PreToolUse'})
            output['additionalContext'] = '\n'.join(filter(None, [output.get('additionalContext'),
                    '原会话观察记录本次未能更新；状态未知，不得据此重建。']))
    if event.get('hook_event_name') == 'SessionStart':
        output = result.setdefault('hookSpecificOutput', {'hookEventName': 'SessionStart'})
        try:
            scene = summary()
        except (OSError, ValueError, TypeError, AttributeError, KeyError):
            scene = '原会话观察摘要未能读取；状态未知，不得据此重建。'
        output['additionalContext'] = '\n'.join(filter(None, [output.get('additionalContext'), scene]))
    try:
        observed = handle(event)
    except (OSError, ValueError, TypeError, AttributeError, KeyError):
        warning = '防返工进度镜像本次失败，未统计；不能视为无变化。'
        result['systemMessage'] = '\n'.join(filter(None, [result.get('systemMessage'), warning]))
        return result
    if result and observed:
        left, right = result.get('hookSpecificOutput', {}), observed.get('hookSpecificOutput', {})
        if right.get('additionalContext'):
            left['additionalContext'] = '\n'.join(filter(None, [left.get('additionalContext'), right['additionalContext']]))
        result['hookSpecificOutput'] = left
        if observed.get('systemMessage'):
            result['systemMessage'] = observed['systemMessage']
        return result
    return result or observed


if __name__ == '__main__':
    try:
        print(json.dumps(dispatch(json.load(sys.stdin)), ensure_ascii=False))
    except (OSError, ValueError, TypeError, AttributeError, KeyError):
        print(json.dumps({'systemMessage': 'MES机制入口本次运行失败，未完成检查。'}, ensure_ascii=False))
