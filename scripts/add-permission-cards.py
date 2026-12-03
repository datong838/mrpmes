#!/usr/bin/env python3
"""add-permission-cards.py -- 补齐权限体系缺口（认证 + 模块授权），幂等。

背景：演习前核对发现两个真缺口——
  A. 云端认证接口 0 张（前端 T-D2-login 无处可登）；
  B. 按 module 的授权开关 0 张（12+ 收费模块无法按订阅开放）。
本脚本补 9 张卡，并把 module 授权断言补进既有卡验收。

设计：认证表不入业务 DDL（不走 X0-ddl-gen 门1），由 T-auth.seed 自建 auth 表，
      因此认证/授权接口在 S4-pg 就绪后即可开工（服务骨架先行）。

用法：python3 scripts/add-permission-cards.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

SCHEMAS = "cloud/contracts/schemas"

def card(cid, api, domain, module_id, line, hd, deps, deliverables, verify, ifaces, refs, write_set, accept, module="D-basic"):
    return {
        "card_id": cid, "api_id": api, "domain": domain, "module_id": module_id,
        "line": line, "human_days": hd, "depends_on": deps,
        "deliverables": deliverables, "verify_cmd": verify,
        "dep_interfaces": ifaces, "contract_refs": refs, "write_set": write_set,
        "accept": accept, "status": "todo", "module": module,
    }

NEW = [
    # ① 契约（auth/authz 6 个 api 的 req/resp，注册进 INDEX.json）
    card(
        "T-S2-authz-contracts", "authz.contracts", "authz", "TNET", "S", 1.5,
        ["T-S2-contracts"],
        [f"{SCHEMAS}/auth.login.request.schema.json",
         f"{SCHEMAS}/auth.login.response.schema.json",
         f"{SCHEMAS}/auth.session.request.schema.json",
         f"{SCHEMAS}/auth.session.response.schema.json",
         f"{SCHEMAS}/auth.whoami.response.schema.json",
         f"{SCHEMAS}/authz.entitlement.request.schema.json",
         f"{SCHEMAS}/authz.entitlement.response.schema.json",
         f"{SCHEMAS}/authz.guard.error.schema.json",
         f"{SCHEMAS}/authz.menu.response.schema.json",
         "scripts/register-authz-contracts.py"],
        "set -e; test -s \"cloud/contracts/schemas/auth.login.request.schema.json\" && test -s \"cloud/contracts/schemas/authz.menu.response.schema.json\" && test -s scripts/register-authz-contracts.py && echo \"VERIFY-PASS: authz contracts present\"",
        {"T-S2-contracts": "提供 cloud/contracts/schemas/INDEX.json 与 schemas.sha256；本卡按同格式新增 auth/authz 契约并注册索引，不改动既有 605 契约"},
        [f"{SCHEMAS}/INDEX.json"],
        [f"{SCHEMAS}/auth.*", f"{SCHEMAS}/authz.*", "scripts/register-authz-contracts.py"],
        "G0: auth/authz 9 份 schema + 注册脚本齐; G1: register-authz-contracts.py 跑完 INDEX.json 含 auth.login/auth.session/auth.whoami/authz.entitlement/authz.guard/authz.menu 6 个 api_id",
    ),
    # ② 认证表 + 初始账号种子（自建 auth 表，不依赖业务 DDL）
    card(
        "T-auth.seed", "auth.seed", "auth", "M-auth", "A", 1.0,
        ["T-S4-pg"],
        ["cloud/db/auth/auth.ddl.sql", "cloud/db/auth/seed_admin.sql"],
        "set -e; test -s cloud/db/auth/auth.ddl.sql && grep -qi \"create table\" cloud/db/auth/auth.ddl.sql && test -s cloud/db/auth/seed_admin.sql && echo \"VERIFY-PASS: auth ddl+seed present\"",
        {"T-S4-pg": "提供已就绪的 PG 实例与迁移通道；本卡在其上建 auth_credential/auth_session 两张表并插初始租户+管理员，不碰业务表"},
        ["cloud/db/auth/auth.ddl.sql"],
        ["cloud/db/auth/**"],
        "G0: auth.ddl.sql + seed_admin.sql 齐; G1: 在空库 psql -f 零错误建出 auth_credential/auth_session，seed 后能查到 1 个管理员（密码存 bcrypt 哈希，不存明文）",
    ),
    # ③ 登录：凭据 → token
    card(
        "T-auth.login", "auth.login", "auth", "M-auth", "A", 2.5,
        ["T-S2-authz-contracts", "T-S4-pg"],
        ["cloud/server/src/auth/login/auth.login.handler.ts",
         "cloud/server/src/auth/login/auth.login.test.ts"],
        "set -e; test -s cloud/server/src/auth/login/auth.login.handler.ts && test -s cloud/server/src/auth/login/auth.login.test.ts && echo \"VERIFY-PASS: login handler+test present\"",
        {"T-S2-authz-contracts": "提供 auth.login.request/response.schema.json；按 schema 取 username/password/tenantCode 入参与 token/expiresAt 出参",
         "T-S4-pg": "提供 auth_credential/auth_session 表（T-auth.seed 产物）与 PG 连接；本卡读凭据、写会话"},
        [f"{SCHEMAS}/auth.login.request.schema.json", f"{SCHEMAS}/auth.login.response.schema.json"],
        ["cloud/server/src/auth/login/**"],
        "G0: handler+test 齐; G1: 真 HTTP POST /auth/login 正确密码返回 200+token，错误密码返回 401，单测覆盖两种分支",
    ),
    # ④ 会话：校验/刷新/登出
    card(
        "T-auth.session", "auth.session", "auth", "M-auth", "A", 2.0,
        ["T-auth.login"],
        ["cloud/server/src/auth/session/auth.session.handler.ts",
         "cloud/server/src/auth/session/auth.session.test.ts"],
        "set -e; test -s cloud/server/src/auth/session/auth.session.handler.ts && test -s cloud/server/src/auth/session/auth.session.test.ts && echo \"VERIFY-PASS: session handler+test present\"",
        {"T-auth.login": "提供签发 token 的会话表与签名逻辑；本卡实现校验/刷新/登出，复用同一 auth_session 表"},
        [f"{SCHEMAS}/auth.session.request.schema.json", f"{SCHEMAS}/auth.session.response.schema.json"],
        ["cloud/server/src/auth/session/**"],
        "G0: handler+test 齐; G1: 有效 token 校验 200 / 过期 token 401 / 刷新后旧 token 失效 / 登出后 token 立即不可用，单测覆盖 4 分支",
    ),
    # ⑤ 当前用户（含已授权 module）
    card(
        "T-auth.whoami", "auth.whoami", "auth", "M-auth", "A", 1.5,
        ["T-auth.session"],
        ["cloud/server/src/auth/whoami/auth.whoami.handler.ts",
         "cloud/server/src/auth/whoami/auth.whoami.test.ts"],
        "set -e; test -s cloud/server/src/auth/whoami/auth.whoami.handler.ts && test -s cloud/server/src/auth/whoami/auth.whoami.test.ts && echo \"VERIFY-PASS: whoami handler+test present\"",
        {"T-auth.session": "提供 token → actorId 的解析；本卡据此返回 actor/租户/角色/已授权 module 列表"},
        [f"{SCHEMAS}/auth.whoami.response.schema.json"],
        ["cloud/server/src/auth/whoami/**"],
        "G0: handler+test 齐; G1: 带有效 token GET /auth/whoami 返回 {actorId,tenantId,roles[],modules[]}，modules 来自 authz entitlement；无 token 401",
    ),
    # ⑥ 租户模块订阅（授权开关的数据源）
    card(
        "T-authz.entitlement", "authz.entitlement", "authz", "M-authz", "A", 2.5,
        ["T-S2-authz-contracts", "T-auth.whoami"],
        ["cloud/server/src/authz/entitlement/authz.entitlement.handler.ts",
         "cloud/server/src/authz/entitlement/authz.entitlement.test.ts",
         "cloud/db/authz/entitlement.ddl.sql"],
        "set -e; test -s cloud/server/src/authz/entitlement/authz.entitlement.handler.ts && test -s cloud/db/authz/entitlement.ddl.sql && echo \"VERIFY-PASS: entitlement handler+ddl present\"",
        {"T-S2-authz-contracts": "提供 authz.entitlement.request/response.schema.json",
         "T-auth.whoami": "提供 tenantId/actorId 上下文与角色；本卡按其租户查 module_entitlement 表返回已开通模块"},
        [f"{SCHEMAS}/authz.entitlement.request.schema.json", f"{SCHEMAS}/authz.entitlement.response.schema.json"],
        ["cloud/server/src/authz/entitlement/**", "cloud/db/authz/**"],
        "G0: handler+test+ddl 齐; G1: module_entitlement(tenant_id,module,enabled,expires_at) 建表幂等；查询返回已开通 module 列表；开通/停用写审计日志",
    ),
    # ⑦ 接口鉴权中间件（按 module 拦截）
    card(
        "T-authz.guard", "authz.guard", "authz", "M-authz", "A", 3.0,
        ["T-authz.entitlement", "T-auth.whoami"],
        ["cloud/server/src/authz/guard/authz.guard.ts",
         "cloud/server/src/authz/guard/authz.guard.test.ts",
         "cloud/server/src/authz/guard/module-map.ts"],
        "set -e; test -s cloud/server/src/authz/guard/authz.guard.ts && test -s cloud/server/src/authz/guard/module-map.ts && echo \"VERIFY-PASS: guard+module-map present\"",
        {"T-authz.entitlement": "提供租户已开通 module 集合；本卡据此判断接口所属 module 是否放行",
         "T-auth.whoami": "提供 actor 角色与租户上下文；本卡叠加 RBAC 角色校验"},
        [f"{SCHEMAS}/authz.guard.error.schema.json"],
        ["cloud/server/src/authz/guard/**"],
        "G0: guard+module-map+test 齐; G1: 未授权 module 的接口返回 403（错误体含 requiredModule）；授权 module 放行；角色不足返回 403；单测覆盖 3 分支",
    ),
    # ⑧ 菜单可见性下发
    card(
        "T-authz.menu", "authz.menu", "authz", "M-authz", "A", 2.0,
        ["T-authz.entitlement", "T-auth.whoami"],
        ["cloud/server/src/authz/menu/authz.menu.handler.ts",
         "cloud/server/src/authz/menu/authz.menu.test.ts"],
        "set -e; test -s cloud/server/src/authz/menu/authz.menu.handler.ts && test -s cloud/server/src/authz/menu/authz.menu.test.ts && echo \"VERIFY-PASS: menu handler+test present\"",
        {"T-authz.entitlement": "提供已开通 module 集合；本卡按 module 过滤菜单树",
         "T-auth.whoami": "提供角色；本卡叠加角色可见性"},
        [f"{SCHEMAS}/authz.menu.response.schema.json"],
        ["cloud/server/src/authz/menu/**"],
        "G0: handler+test 齐; G1: GET /authz/menu 返回按已授权 module + 角色过滤后的菜单树；未开通 module 的菜单节点不下发；单测断言过滤结果",
    ),
    # ⑨ 端上模块门
    card(
        "T-D3-module-gate", "d3.moduleGate", "roles", "M-roles", "D", 2.5,
        ["T-D3-iam", "T-D2-api-client", "T-authz.menu"],
        ["client/renderer/src/authz/module-gate.ts", "client/renderer/src/authz/module-gate.test.ts"],
        "set -e; test -s client/renderer/src/authz/module-gate.ts && test -s client/renderer/src/authz/module-gate.test.ts && echo \"VERIFY-PASS: module-gate present\"",
        {"T-D3-iam": "提供角色模型与当前 actor 的 module 白名单",
         "T-D2-api-client": "提供已注入 token 的类型化请求；本卡调用 /authz/menu 与 /auth/whoami",
         "T-authz.menu": "提供已过滤的菜单树与已开通 module 集合；本卡据此隐藏未授权端/菜单/路由"},
        [f"{SCHEMAS}/authz.menu.response.schema.json"],
        ["client/renderer/src/authz/**"],
        "G0: module-gate+test 齐; G1: 未授权 module 的端壳/菜单/路由在端上不可见（路由守卫拦截）；单测覆盖 已授权放行/未授权拦截 两分支；与原型视觉一致",
    ),
]

# 既有卡验收补 module 授权断言
ACCEPT_PATCH = {
    "T-D3-iam": "G0: 产物齐; G1: 角色权限模型(租户/actor/岗位/端型/module 白名单)（单测过）；未授权 module 不出现在角色可视图",
    "T-D2-api-client": "G0: 产物齐且写域合规; G1: HTTP 客户端：类型化请求+错误码+幂等key+token 自动注入+401 登出+403 统一提示",
    "T-D1-shell": "G0: 产物齐[main.ts, preload.ts, electron-builder.yml]且写域合规; G1: 含模块门钩子——未授权端整端不可进（降级为基础模块）；高速验收: 存在性+非空",
    "T-W1-shell": "G0: 产物齐; G1: W端壳(入口/导航/端型专属布局)可起、加载共享组件；未授权 W 模块时整端不可进",
    "T-H1-shell": "G0: 产物齐; G1: H端壳(入口/导航/端型专属布局)可起、加载共享组件；未授权 H 模块时整端不可进",
    "T-M1-shell": "G0: 产物齐; G1: M端壳(入口/导航/端型专属布局)可起、加载共享组件；未授权 M 模块时整端不可进",
    "T-N1-shell": "G0: 产物齐; G1: N端壳(入口/导航/端型专属布局)可起、加载共享组件；未授权 N 模块时整端不可进",
    "T-U1-shell": "G0: 产物齐; G1: U端壳(入口/导航/端型专属布局)可起、加载共享组件；未授权 U 模块时整端不可进",
}

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = {c["card_id"] for c in cards}

    added, skipped = [], []
    for c in NEW:
        if c["card_id"] in ids:
            skipped.append(c["card_id"])
        else:
            cards.append(c)
            ids.add(c["card_id"])
            added.append(c["card_id"])

    patched = []
    for c in cards:
        if c["card_id"] in ACCEPT_PATCH and c.get("accept") != ACCEPT_PATCH[c["card_id"]]:
            c["accept"] = ACCEPT_PATCH[c["card_id"]]
            patched.append(c["card_id"])

    data["total_cards"] = len(cards)
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in cards), 1)

    print(f"新增卡 {len(added)}: {added}")
    if skipped: print(f"已存在跳过 {len(skipped)}: {skipped}")
    print(f"补验收 {len(patched)}: {patched}")
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")

    if a.dry_run:
        print("--dry-run：未写盘")
        return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
