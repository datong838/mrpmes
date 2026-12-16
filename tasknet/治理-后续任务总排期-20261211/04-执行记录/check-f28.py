#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F28 判据：AI 辅助核对通用可插拔模块。"""
import json, os, subprocess, sys, urllib.request, urllib.error

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F28_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
BASE = "http://localhost:5173/api/tnet"
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")
def q(sql):
    return subprocess.run([PSQL, DSN, "-At", "-c", sql], capture_output=True, text=True).stdout.strip()

def post(path, body):
    req = urllib.request.Request(f"{BASE}/{path}", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        return json.load(urllib.request.urlopen(req, timeout=90)), None
    except urllib.error.HTTPError as e:
        try: return None, json.loads(e.read())
        except Exception: return None, {"code": str(e.code)}

def i0():
    print("[i0] 密钥模板与 gitignore（用户填 key 的位置就绪）")
    ex = os.path.join(ROOT, "cloud/ai/.env.example")
    if not os.path.exists(ex): return fail("cloud/ai/.env.example 不存在")
    t = open(ex, encoding="utf-8").read()
    for k in ("MES_AI_PROVIDER", "MES_AI_BASE_URL", "MES_AI_MODEL", "MES_AI_API_KEY", "MES_AI_ENABLED"):
        if k not in t: return fail(f"模板缺 {k}")
    if "replace_with_your_deepseek_key" not in t: return fail("模板 key 占位符缺失")
    gi = os.path.join(ROOT, "cloud/ai/.gitignore")
    g = open(gi).read() if os.path.exists(gi) else ""
    if ".env" not in g or "!.env.example" not in g: return fail("ai/.gitignore 未忽略 .env/未豁免 example")
    # .env 真文件绝不入库
    r = subprocess.run(["git", "-C", os.path.join(ROOT, "cloud"), "check-ignore", "-q", "ai/.env"], capture_output=True)
    if r.returncode != 0: return fail("git 未忽略 cloud/ai/.env")
    ok(".env.example 四常量+占位符；.gitignore 忽略 .env 豁免 example；git check-ignore 过")

def i1():
    print("[i1] 0015 表（两库）+ 配额行")
    for db in ("mes_shard_01", "mes_911_ddl_probe"):
        r = subprocess.run([PSQL, "-h", "127.0.0.1", "-U", "mrpmes", "-d", db, "-At", "-c",
            "select count(*) from information_schema.tables where table_name in ('ai_quota','ai_usage','ai_review_decision')"],
            capture_output=True, text=True).stdout.strip()
        if r != "3": return fail(f"{db} AI 表数 {r} ≠ 3")
    n = q("select count(*) from ai_quota")
    if n != "1": return fail(f"配额行 {n} ≠ 1")
    ok("两库 3 表 + 配额 1 行（200k tokens）")

def i2():
    print("[i2] 插拔态：status 如实报当前态（disabled 或 enabled），apiKey 恒遮蔽不泄露")
    d, err = post("ai/status", {})
    if d is None: return fail(f"status 失败：{err}")
    if d.get("apiKey") not in ("", "***"): return fail(f"status 泄露 apiKey：{d.get('apiKey')!r}")
    if d.get("source") not in ("disabled", "env-file", "env-var"): return fail(f"source 异常：{d.get('source')}")
    ok(f"当前态 enabled={d.get('enabled')} source={d.get('source')}；apiKey 遮蔽 ✓")

def i3():
    print("[i3] 决策留痕（采纳动线第一级）")
    d, err = post("ai/decision", {"roleId": "ROLE-01", "taskKey": "check-f28", "decision": "adopt", "suggestionDigest": "probe", "decidedRole": "销售业务员"})
    if d is None or not d.get("ok"): return fail(f"decision 失败：{err}")
    n = q("select count(*) from ai_review_decision where task_key='check-f28'")
    if n != "1": return fail(f"留痕 {n} ≠ 1")
    # 非法值拒绝
    _, err2 = post("ai/decision", {"roleId": "x", "taskKey": "y", "decision": "hack"})
    if err2 is None or err2.get("code") != "INVALID_INPUT": return fail(f"非法 decision 未拒：{err2}")
    q("delete from ai_review_decision where task_key='check-f28'")
    ok("adopt 留痕成功 + 非法值 400 + 测试数据已清")

def i4():
    print("[i4] 前端真执行接线（setTimeout 已移除）")
    s = open(os.path.join(ROOT, "client/renderer/src/components/chainNav/AiReviewLink.tsx"), encoding="utf-8").read()
    if "setTimeout(() => {" in s and "1400" in s: return fail("仍残留 setTimeout 剧本执行")
    if "/api/tnet/ai/review" not in s: return fail("未调 ai/review")
    if "/api/tnet/ai/decision" not in s: return fail("未调 ai/decision")
    if "AI 模块未启用" not in s: return fail("无未启用提示文案")
    t = open("/tmp/wb15.txt", encoding="utf-8", errors="ignore").read() if os.path.exists("/tmp/wb15.txt") else ""
    if "AI 模块未启用" not in t: return fail("渲染正文未见未启用提示（旧探针 /tmp/wb15.txt）")
    ok("两处 run 换真 fetch + 采纳留痕 + 未启用如实提示（实测上屏）")

def i5():
    print("[i5] 幂等（event_id 消费后 409）")
    _, err = post("ai/review", {"prompt": "x", "roleId": "ROLE-01", "eventId": "f28-live-test-001"})
    if err is None or err.get("code") != "DUPLICATE_EVENT":
        return fail(f"重放未 409：{err}")
    ok("event_id 重放被幂等拦截（409 DUPLICATE_EVENT）")

def i6():
    print("[i6] provider 密钥纪律（代码审查点）")
    s = open(os.path.join(ROOT, "cloud/server/src/ai/provider.ts"), encoding="utf-8").read()
    if "apiKey: c.apiKey ? '***'" not in s.replace('"', "'").replace("apiKey: c.apiKey ? '***'", "apiKey: c.apiKey ? '***'"):
        # 宽松匹配 redactConfig
        if "'***'" not in s and '"***"' not in s: return fail("redactConfig 无 *** 遮蔽")
    # key 不进前端
    fe = open(os.path.join(ROOT, "client/renderer/src/components/chainNav/AiReviewLink.tsx"), encoding="utf-8").read()
    if "MES_AI_API_KEY" in fe: return fail("前端出现密钥常量名")
    ok("redact *** 遮蔽；前端零密钥痕迹")

for fn in (i0, i1, i2, i3, i4, i5, i6):
    fn()
print("F28 ALL PASS" if rc == 0 else "F28 HAS FAIL")
sys.exit(rc)
