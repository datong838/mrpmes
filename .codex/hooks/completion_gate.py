"""Stop callback for explicit, scoped MES demo verification declarations."""
import json
import re
from pathlib import Path
from delivery_gate import ROOT, verify


def check_completion(event, root=ROOT):
    if event.get('hook_event_name') != 'Stop':
        return {}
    message = event.get('last_assistant_message')
    if not isinstance(message, str):
        return {}
    lines = [line.strip() for line in message.splitlines() if line.lstrip().startswith('MES-DEMO-RECEIPT:')]
    if not lines:
        return {}
    issues = []
    for line in lines:
        match = re.fullmatch(r'MES-DEMO-RECEIPT:\s*(\S+)\s*', line)
        if not match:
            issues.append('收据标记格式无效：须独立一行并提供不含空格的绝对路径')
            continue
        name = match.group(1)
        try:
            path = Path(name)
            if not path.is_absolute() or not path.resolve().is_relative_to(root.resolve()):
                raise ValueError()
            issues.extend(verify(json.loads(path.read_text()), root))
        except (OSError, ValueError, TypeError, KeyError, AttributeError):
            issues.append('收据不存在、格式无效或不在本项目内')
    if not issues:
        return {}
    reason = 'MES演示声明证据检查未通过：' + '；'.join(issues[:4]) + '。请据实撤回已验声明或补充真实证据，不重建原现场，不恢复暂停中的产品改动。'
    if event.get('stop_hook_active'):
        return {'systemMessage': reason + ' 本轮已要求纠正一次，不再触发自动续跑。'}
    return {'decision': 'block', 'reason': reason}
