#!/usr/bin/python3
"""Small, deliberately narrow Codex hook; no workspace mutations."""
import json
import fcntl
import re
import shlex
import sys
from pathlib import Path
from impact_scan import scan_many, state_key_candidates, HANDOFF_FIELD, MAX_STATE_KEYS
from policy import PROTOTYPE_WRITES_PAUSED, local_frontend_path
from business_preflight import verify as verify_business_preflight, UNKNOWN_RESULT_RE
from visual_preflight import verify as verify_visual_preflight

ROOT = Path(__file__).resolve().parents[2]
ANCHOR = ("MES视觉目标覆盖六端、岗位、工作区以及跨岗跨端的客户可评审任务，按主波次收尾并保留未完成范围。"
          "当前仅交付客户演示的合成LOCAL视觉稿和动态HTML交互稿；"
          "用户已授权继续合成LOCAL产品视觉与交互稿设计，但不授权功能开发；仅调整视觉、布局、文案和交互呈现，不新增或修改业务功能和办理逻辑。"
          "视觉补丁核对LOCAL前端范围与目标基线；路径与指纹不证明纯视觉，须核实际差异和副作用。"
          "正式开发、业务逻辑改动及真实服务仍未授权，五个旧模块继续暂停。"
          "续接核当前断点，保留他人WIP和现有业务行为；依据修改范围验证可见交互，未验如实说明。")


def original_result_warning(record):
    anchors = record.get('task_anchors', {}) if isinstance(record, dict) else {}
    original = anchors.get('original_result', '') if isinstance(anchors, dict) else ''
    if isinstance(original, str) and UNKNOWN_RESULT_RE.search(original):
        return '原结果依据片段含未核、待核或未知等词；不得把片段存在当作原结果已确认。先判断本次是否依赖该原结果；若依赖，须先核原件。'
    return ''


def business_preflight_check(patch, paths, root):
    record_path = root / '.git/codex-antirework/business-preflight.json'
    try:
        with (record_path.parent / 'business-preflight.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_SH | fcntl.LOCK_NB)
            record = json.loads(record_path.read_text(encoding='utf-8'))
            issues = verify_business_preflight(record, patch, paths, root)
            return issues, original_result_warning(record)
    except BlockingIOError:
        return ['业务前置记录正在准备，暂不可检查'], ''
    except ValueError as exc:
        if str(exc).startswith('识别状态键超过'):
            return [str(exc)], ''
        return ['业务前置记录无法读取或检查过程异常；未完成检查'], ''
    except Exception:
        return ['业务前置记录无法读取或检查过程异常；未完成检查'], ''


def visual_preflight_check(patch, paths, root):
    directory = root / '.git/codex-antirework'
    try:
        with (directory / 'visual-preflight.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_SH | fcntl.LOCK_NB)
            record = json.loads((directory / 'visual-preflight.json').read_text(encoding='utf-8'))
            return verify_visual_preflight(record, patch, paths, root)
    except Exception:
        return ['视觉补丁基线不可读取或检查未完成']


def plain_shell_product_write(command, root, cwd=None):
    if not isinstance(command, str) or any(x in command for x in ('\n', '`', '$(', '${')):
        return False
    try:
        lexer = shlex.shlex(command, posix=True, punctuation_chars=';&|<>()')
        lexer.whitespace_split = True
        lexer.commenters = ''
        tokens = list(lexer)
    except ValueError:
        return False
    if not tokens or any(t and all(c in ';&|<>()' for c in t) for t in tokens):
        return False
    program = Path(tokens[0]).name
    args = tokens[1:]
    if program not in ('rm', 'touch', 'mkdir', 'rmdir', 'cp', 'mv'):
        return False
    if program != 'rm' and any(a.startswith('-') and a != '--' for a in args):
        return False
    operands = [a for a in args if not a.startswith('-')]
    if program in ('cp', 'mv'):
        if len(operands) < 2:
            return False
        candidates = [(value, program == 'mv' and index < len(operands) - 1)
                      for index, value in enumerate(operands) if program == 'mv' or index == len(operands) - 1]
    else:
        candidates = [(value, program in ('rm', 'rmdir')) for value in operands]
    product = (root / 'docs/产品视觉交互设计/交互原型').resolve()
    base = Path(cwd) if isinstance(cwd, str) and Path(cwd).is_absolute() else None
    for value, ancestor_can_remove in candidates:
        path = Path(value)
        if not path.is_absolute():
            if base is None:
                continue
            path = base / path
        path = path.resolve()
        if path.is_relative_to(product) or (ancestor_can_remove and product.is_relative_to(path)):
            return True
    return False


def product_patch_preconditions(operations):
    created, removed = set(), set()
    current_source = None
    for operation, path in operations:
        exists = path in created or (path.exists() and path not in removed)
        if operation == 'Add File':
            if exists:
                return '拟新增文件已存在，先核现有WIP，不能覆盖：' + str(path)
            created.add(path)
            removed.discard(path)
            current_source = None
        elif operation in ('Update File', 'Delete File'):
            if not exists or (path not in created and not path.is_file()):
                return '拟修改或删除的原文件不存在，先核路径：' + str(path)
            current_source = path if operation == 'Update File' else None
            if operation == 'Delete File':
                created.discard(path)
                removed.add(path)
        elif operation == 'Move to':
            if exists:
                return '拟移动目标已存在，先核现有WIP，不能覆盖：' + str(path)
            if current_source is not None:
                created.discard(current_source)
                removed.add(current_source)
                created.add(path)
                removed.discard(path)
            current_source = None
    return None


def impact_note(paths, root, patch):
    root = root.resolve()
    paths = [path.resolve() for path in paths]
    src = root / 'docs/产品视觉交互设计/交互原型/src'
    sources = [str(path.relative_to(src)) for path in paths if path.is_relative_to(src)]
    other_count = len(paths) - len(sources)
    if not sources:
        return (' 目标不在可扫描源码目录；不得推断无影响。', True)
    try:
        keys = state_key_candidates(patch)
        fields = HANDOFF_FIELD.findall(patch)
        for source in sources:
            path = (src / source).resolve()
            if path.is_relative_to(src) and path.is_file():
                source_text = path.read_text(encoding='utf-8')
                keys.extend(state_key_candidates(source_text))
                fields.extend(HANDOFF_FIELD.findall(source_text))
        keys = list(dict.fromkeys(keys))
        if len(keys) > MAX_STATE_KEYS:
            return (' 识别状态键超过%d个，影响扫描未完成；需缩小范围或先完善检查。' % MAX_STATE_KEYS, False)
        result = scan_many(sources, keys, src, list(dict.fromkeys(fields)))
        parts = ['%d个非src原型目标未扫描' % other_count] if other_count else []
        for name, hits in list(result['targets'].items())[:8]:
            shown = ['%s:%s (%s)' % (x['file'], x['line'], x['import']) for x in hits[:4]]
            parts.append(name + ' 导入候选：' + ('；'.join(shown) if shown else '无静态命中') + ('（其余%d处未展示）' % (len(hits)-4) if len(hits)>4 else ''))
            source_text = (src / name).read_text(encoding='utf-8') if (src / name).is_file() else ''
            default_component = re.search(r'\bexport\s+default\s+function\s+([A-Za-z_$][\w$]*)\s*\(', source_text)
            if default_component:
                direct_defaults = [x for x in hits if re.match(r'^import\s+[A-Za-z_$][\w$]*\s*(?:,|from\b)', x['import'])]
                if not direct_defaults:
                    parts.append(name + ' 的默认函数 ' + default_component.group(1) + ' 未发现可识别的直接默认导入；具名导入不能证明该函数被挂载，须核实际路由与组件，间接导出和动态用法未排除')
            chains = result['entry_alternatives'].get(name, [])
            if not chains:
                parts.append(name + ' 未发现到App.jsx的静态链；不能推断未挂载')
            for index, chain in enumerate(chains, 1):
                steps = ['%s:%s (%s)' % (x['file'], x['line'], x['import']) for x in chain[:6]]
                parts.append('到App.jsx的静态链候选%d（由目标向入口）：' % index + (' → '.join(steps) if steps else '目标本身为App.jsx') + ('；其余%d层未展示' % (len(chain)-6) if len(chain)>6 else ''))
            if result['entry_search_truncated'].get(name):
                parts.append(name + ' 的静态链搜索已截断，可能还有其他路径')
        if len(result['targets']) > 8:
            parts.append('另有%d个已扫描文件未展示' % (len(result['targets'])-8))
        if result['not_checked']:
            parts.append('未检查目标：' + '、'.join(result['not_checked'][:8]) + ('等共%d个' % len(result['not_checked']) if len(result['not_checked'])>8 else ''))
        for key, hits in list(result['keys'].items())[:8]:
            shown = ['%s:%s' % (x['file'], x['line']) for x in hits[:4]]
            parts.append('共享键片段 ' + key + '：' + ('；'.join(shown) if shown else '无静态命中') + ('（其余%d处未展示）' % (len(hits)-4) if len(hits)>4 else ''))
        if len(result['keys']) > 8:
            parts.append('另有%d个已扫描共享键未展示' % (len(result['keys'])-8))
        for field, hits in result['dynamic_handoff_candidates'].items():
            if hits:
                shown = ['%s:%s' % (x['file'], x['line']) for x in hits[:4]]
                parts.append('动态交接字段 ' + field + ' 的待核消费者：' + '；'.join(shown) + ('（其余%d处未展示）' % (len(hits)-4) if len(hits)>4 else ''))
        if fields:
            parts.append('同名交接字段不证明同一对象；须追查具体交接作者、键、权限及结果')
        for bridge in result['handoff_bridges'][:4]:
            parts.append('交接桥候选：键 %s → %s:%s 导入 → %s:%s 读取字段 %s（须核属性传递和条件）' %
                         (bridge['key'], bridge['importer']['file'], bridge['importer']['line'],
                          bridge['consumer']['file'], bridge['consumer']['line'], bridge['field']))
        if len(result['handoff_bridges']) > 4:
            parts.append('另有%d条交接桥候选未展示' % (len(result['handoff_bridges'])-4))
        if keys:
            parts.append('键片段相同不证明完整键、对象身份或同一原结果；涉及共享状态：改前沿实际办理路径核对当前未保存输入、已保存原值、原结果、下一责任，以及适用的撤权和未知恢复；同屏和消费者须一致')
        return (' ' + '；'.join(parts) + '。仅供定位，须实核挂载成员、动态消费者、权限及原结果；扫描不构成验收。', True)
    except Exception:
        return (' 影响扫描未完成；不得视为无影响。', False)


def check(event, root=ROOT, *, product_paused=PROTOTYPE_WRITES_PAUSED):
    kind = event.get("hook_event_name")
    if kind == "SessionStart":
        return {"hookSpecificOutput": {"hookEventName": kind, "additionalContext": ANCHOR}}
    if kind == 'PreToolUse' and event.get('tool_name') == 'mcp__cua_repl__js':
        tool_input = event.get('tool_input')
        code = tool_input.get('code') if isinstance(tool_input, dict) else None
        if isinstance(code, str) and re.search(r'(?m)^\s*(?:await\s+)?[A-Za-z_$][\w.$]*\s*\.\s*(?:close|reload|goto|navigate|goBack|goForward)\s*\(', code):
            return {'hookSpecificOutput': {'hookEventName': kind, 'additionalContext':
                    '浏览器代码包含可能关闭、刷新或导航的调用。先确认具体目标不是受保护的原演示会话；清单缺失或控制接口失败不等于原结果丢失，不得据此重建原会话。若用户明确要求操作，按其要求处理。此提示可能匹配文本，未提示也不证明安全。'}}
        return {}
    if kind == "PreToolUse" and event.get("tool_name") == "Bash":
        tool_input = event.get("tool_input")
        command = tool_input.get("command") if isinstance(tool_input, dict) else None
        cwd = tool_input.get('workdir', event.get('cwd')) if isinstance(tool_input, dict) else None
        if plain_shell_product_write(command, root, cwd):
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                    'permissionDecisionReason': '视觉设计已获授权，但当前产品技术锁仍开启；该直接写命令涉及原型目录，须先确定视觉任务写界并通过前置检查。功能开发未获授权。'}}
        if isinstance(command, str) and '<<' not in command and re.search(r"(?m)^\s*status=\$\?\s*(?:#.*)?$", command):
            return {"hookSpecificOutput": {"hookEventName": kind, "additionalContext":
                    "检测到独立的 status=$? 赋值：zsh 中 status 只读。先核本次实际 shell；若为 zsh，改用任务专用变量并保留原退出码。"}}
        return {}
    if kind != "PreToolUse" or event.get("tool_name") != "apply_patch":
        return {}
    tool_input = event.get("tool_input")
    if not isinstance(tool_input, dict) or not isinstance(tool_input.get("command"), str):
        return {}
    patch = tool_input["command"]
    if not patch.startswith("*** Begin Patch\n") or "\n*** End Patch" not in patch:
        return {}
    created = set()
    root = root.resolve()
    product = root / 'docs/产品视觉交互设计/交互原型'
    product_paths, product_operations, outside_paths = [], [], []
    for line in patch.splitlines():
        match = re.match(r'^\*\*\* (Add File|Update File|Delete File|Move to): (.+)$', line)
        if not match:
            continue
        path = Path(match.group(2))
        if not path.is_absolute():
            cwd = event.get('cwd')
            if not isinstance(cwd, str) or not Path(cwd).is_absolute():
                return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                        'permissionDecisionReason': '补丁含相对路径，工作目录未知，无法判断是否涉及原型；请先核实工作目录并使用绝对路径。'}}
            path = Path(cwd) / path
        path = path.resolve()
        if path.is_relative_to(product):
            product_operations.append((match.group(1), path))
            if path not in product_paths:
                product_paths.append(path)
        else:
            outside_paths.append(path)
    if product_paths:
        frontend_patch = all(local_frontend_path(path, root) for op, path in product_operations)
        if product_paused:
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                    'permissionDecisionReason': '用户暂停中的产品技术锁仍开启；未执行影响扫描，不得据此推断无影响。'}}
        if not frontend_patch:
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                    'permissionDecisionReason': '该补丁超出合成LOCAL前端写界，产品技术锁仍开启；服务、数据库、部署与依赖配置不因视觉授权放开。请处理本补丁范围，不据此停止整体Goal。'}}
        if outside_paths:
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                    'permissionDecisionReason': '补丁同时涉及原型内外文件，前置基线未覆盖全部目标；请先核各自原件，分别检查。当前门禁不支持跨范围移动。'}}
        invalid = product_patch_preconditions(product_operations)
        if invalid:
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny', 'permissionDecisionReason': invalid}}
        issues = visual_preflight_check(patch, product_paths, root)
        if issues:
            return {'hookSpecificOutput': {'hookEventName': kind, 'permissionDecision': 'deny',
                    'permissionDecisionReason': '视觉补丁基线缺失或已变化：' + '；'.join(issues[:4]) + '。'}}
        return {'hookSpecificOutput': {'hookEventName': kind, 'additionalContext': '视觉补丁路径与目标基线一致；仅授权 LOCAL 视觉与交互呈现，不得修改业务逻辑或真实服务。路径和指纹不能识别语义，须人工核实际差异并保留他人工作。'}}
    for line in patch.splitlines():
        for operation in ("Add File", "Update File", "Delete File", "Move to"):
            prefix = "*** " + operation + ": "
            if not line.startswith(prefix):
                continue
            path = Path(line[len(prefix):])
            if not path.is_absolute():
                cwd = event.get('cwd')
                if not isinstance(cwd, str) or not Path(cwd).is_absolute():
                    break  # No reliable base: do not guess.
                path = Path(cwd) / path
            path = path.resolve()
            if not path.is_relative_to(root):
                break
            if operation == "Move to":
                break
            if operation == "Add File":
                created.add(path)
            elif path not in created and not path.is_file():
                reason = (f"防返工：补丁要修改或删除的项目文件不存在：{path}。"
                          "先核实际路径、现有实现和工作目录，再重新提交补丁。")
                return {"hookSpecificOutput": {"hookEventName": kind,
                        "permissionDecision": "deny", "permissionDecisionReason": reason}}
            elif operation == "Delete File":
                created.discard(path)
            break
    return {}


def main():
    try:
        event = json.load(sys.stdin)
        print(json.dumps(check(event), ensure_ascii=False))
    except (ValueError, OSError, TypeError, AttributeError):
        # Failure is not a pass; avoid guessing whether the pending action is unsafe.
        print(json.dumps({"systemMessage": "防返工检查本次无法读取输入，未完成检查；请人工核对，不能记为通过。"}, ensure_ascii=False))


if __name__ == "__main__":
    main()
