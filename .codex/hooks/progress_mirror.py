#!/usr/bin/python3
"""Record observed prototype file changes; never infer feature completion."""
import hashlib
import fcntl
import json
import os
import sys
import tempfile
from pathlib import Path
from policy import PROTOTYPE_WRITES_PAUSED, local_frontend_path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "docs/产品视觉交互设计/交互原型/src"
STATE = ROOT / ".git/codex-antirework"
EXTENSIONS = {".js", ".jsx", ".ts", ".tsx", ".css", ".html"}


def snapshot(source):
    if not source.is_dir():
        raise OSError("prototype source unavailable")
    result = {}
    for path in source.rglob("*"):
        if path.is_file() and path.suffix in EXTENSIONS and not path.is_symlink():
            result[str(path.relative_to(source))] = hashlib.sha256(path.read_bytes()).hexdigest()
    return result


def handle(event, source=SOURCE, state_dir=STATE):
    kind, session = event.get("hook_event_name"), event.get("session_id")
    if kind not in ("SessionStart", "Stop", "UserPromptSubmit", "PreToolUse") or not isinstance(session, str) or not session:
        return {}
    key = hashlib.sha256(session.encode()).hexdigest()[:24]
    state_dir.mkdir(parents=True, exist_ok=True)
    with (state_dir / (key + '.lock')).open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        return handle_locked(event, source, state_dir, key)


def handle_locked(event, source, state_dir, key):
    kind = event['hook_event_name']
    path = state_dir / (key + ".json")
    if kind in ("UserPromptSubmit", "PreToolUse"):
        if not path.is_file():
            return {}
        state = json.loads(path.read_text())
        pending = state.get("pending")
        if not pending:
            return {}
        state["pending"] = None
        save(state_dir, path, state)
        return {"hookSpecificOutput": {"hookEventName": kind, "additionalContext": pending}}
    state_dir.mkdir(parents=True, exist_ok=True)
    current = snapshot(source)
    observed_baseline = path.exists()
    if observed_baseline:
        state = json.loads(path.read_text())
    else:
        state = {"last": current, "turns": [], "changes": []}
    if kind == "Stop":
        turn = event.get("turn_id")
        if not isinstance(turn, str) or not turn or turn in state["turns"]:
            return {}
        prior = state["last"]
        changed = sorted(name for name in set(prior) | set(current) if prior.get(name) != current.get(name))
        main = [name for name in changed if not name.startswith("designChecks/")]
        state["turns"].append(turn)
        state["changes"].append({"main_source": len(main), "design_checks": len(changed) - len(main), "baseline": observed_baseline})
        state["last"] = current
    messages = []
    if kind == 'Stop' and observed_baseline and changed:
        names = '、'.join(changed[:3])
        if len(changed) > 3:
            names += '等共%d个文件' % len(changed)
        visual_paths = {str(SOURCE.relative_to(ROOT) / name) for name in changed}
        if all(local_frontend_path(ROOT / name, ROOT) for name in visual_paths):
            messages.append('产品技术锁仍开启时观察到限定视觉路径发生变化：' + names +
                            '。来源未知：路径在前端范围不等于该次变更已授权；请核对实际差异、任务记录与前置证据，核实前不得继续修改产品。')
        else:
            messages.append('产品技术锁仍开启时观察到原型源码发生变化：' + names +
                            '。变化来源未知，不自动回滚；先核实归属与授权，不得继续修改产品。')
    if kind == "Stop" and len(state["turns"]) % 10 == 0:
        last = state["changes"][-10:]
        message = ("防返工观察：近10个已观察到结束事件的对话轮次，"
                f"{sum(x['main_source'] > 0 for x in last)}轮原型src下非designChecks文件内容变化，"
                f"{sum(x['design_checks'] > 0 for x in last)}轮设计检查源码变化。"
                f"其中{sum(not x['baseline'] for x in last)}轮没有前置快照。"
                "这是文件事实，不证明页面已接入、演示通过或业务完成；"
                "无文件变化也可能是必要核查或用户沟通。结合真实任务核对是否偏离客户可操作入口，再决定下一动作。")
        messages.append(message)
    if messages:
        state['pending'] = '\n'.join(filter(None, [state.get('pending'), *messages]))
        save(state_dir, path, state)
        return {'systemMessage': '\n'.join(messages)}
    save(state_dir, path, state)
    return {}


def save(state_dir, path, state):
    with tempfile.NamedTemporaryFile("w", dir=state_dir, delete=False) as out:
        json.dump(state, out, ensure_ascii=False)
        temporary = out.name
    os.replace(temporary, path)


if __name__ == "__main__":
    try:
        print(json.dumps(handle(json.load(sys.stdin)), ensure_ascii=False))
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        print(json.dumps({"systemMessage": "防返工进度镜像本次未能读取或保存，未统计；不能视为无变化。"}, ensure_ascii=False))
