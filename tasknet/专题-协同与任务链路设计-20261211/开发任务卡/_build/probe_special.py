#!/usr/bin/env python3
"""专题卡（B01–B08/D01–D03/V01）来源方案细读 + 系统实查探针（只读）。
（00-研究纪律与执行规程.md 是踩坑经验/全局纪律，不拆任务卡，故无 G01。）

对每张专题卡：
  1) 从来源方案文档（Q0–Q4、00-审核维护、00-整改清单、00-单据生命周期、00-研究纪律、00-专题大纲）抽取指定章节原文；
  2) 逐条实查卡内引用的系统事实（PG 行数/列/约束、端点 GET/POST、源码文件/行、grep 计数、运行时基线）。
输出 `_build/special_facts.json`，由 gen_cards.py 渲染进专题卡 §2.1/§2.2。
用法：python3 _build/probe_special.py
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.request
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
SPEC_DIR = HERE.parent.parent
REPO = SPEC_DIR.parent.parent
PSQL = "/Users/ddt/pgenv18/bin/psql"
URI = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
API = "http://127.0.0.1:8080"
OUT = HERE / "special_facts.json"
UI = "http://127.0.0.1:5173"
CHROME = "http://127.0.0.1:9223"


# ---------- helpers ----------
def sql(q: str) -> str:
    p = subprocess.run([PSQL, URI, "-tAc", q], capture_output=True, text=True, timeout=90)
    return (p.stdout or p.stderr or "").strip().replace("\n", " | ")


def http_code(path: str, method: str = "GET", body: bytes | None = None) -> str:
    req = urllib.request.Request(API + path, method=method, data=body,
                                 headers={"content-type": "application/json"} if body is not None else {})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            return str(r.status)
    except urllib.error.HTTPError as e:
        return str(e.code)
    except Exception as e:  # noqa: BLE001
        return f"ERR {type(e).__name__}"


def http_json(path: str):
    try:
        with urllib.request.urlopen(API + path, timeout=8) as r:
            return json.loads(r.read().decode("utf-8", "ignore"))
    except Exception:  # noqa: BLE001
        return None


def file_exists(rel: str) -> bool:
    return (REPO / rel).is_file()


def file_lines(rel: str) -> int:
    p = REPO / rel
    return p.read_text(encoding="utf-8", errors="ignore").count("\n") + 1 if p.is_file() else 0


def grep(pattern: str, rel: str, count_only: bool = True) -> str:
    """生产源码（排除 node_modules/.git/dist 与测试文件）按正则统计：N 文件 / M 行。"""
    root = REPO / rel
    rx = re.compile(pattern)
    files = hits = 0
    targets = [root] if root.is_file() else [x for x in root.rglob("*") if x.is_file()]
    for f in targets:
        if f.suffix not in (".ts", ".tsx", ".js", ".mjs", ".cjs"):
            continue
        if any(x in f.parts for x in ("node_modules", ".git", "dist", "build")) or ".test." in f.name:
            continue
        try:
            t = f.read_text(encoding="utf-8", errors="ignore")
        except Exception:  # noqa: BLE001
            continue
        n = sum(1 for line in t.splitlines() if rx.search(line))
        if n:
            files += 1
            hits += n
    return f"{files} 文件 / {hits} 行"


def grep_lines(pattern: str, rel: str, maxn: int = 4) -> str:
    p = REPO / rel
    try:
        out = subprocess.run(["grep", "-rEn", pattern, str(p)], capture_output=True, text=True, timeout=30)
        lines = [l for l in (out.stdout or "").splitlines() if l.strip()]
        return " ; ".join(lines[:maxn]) if lines else "无匹配"
    except Exception as e:  # noqa: BLE001
        return f"ERR {e}"


def section(doc: str, needle: str) -> dict | None:
    """抽取标题包含 needle 的章节（到下一个同级或更高级标题）。"""
    t = (SPEC_DIR / doc).read_text(encoding="utf-8")
    lines = t.splitlines()
    start = None
    level = 0
    for i, l in enumerate(lines):
        m = re.match(r"^(#{1,6})\s+(.*)$", l)
        if m and needle in m.group(2):
            start, level = i, len(m.group(1))
            title = m.group(2).strip()
            break
    if start is None:
        return None
    end = len(lines)
    for j in range(start + 1, len(lines)):
        m = re.match(r"^(#{1,6})\s+", lines[j])
        if m and len(m.group(1)) <= level:
            end = j
            break
    body = "\n".join(lines[start + 1:end]).strip()
    body = re.sub(r"\n{3,}", "\n\n", body)
    return {"doc": doc, "title": title, "body": body}


def q0_rows(ids: list[str]) -> dict | None:
    t = (SPEC_DIR / "Q0-待用户决策.md").read_text(encoding="utf-8")
    out = []
    for l in t.splitlines():
        for d in ids:
            if re.match(rf"^\|\s*{d}\s*\|", l):
                out.append(l.strip())
    if not out:
        return None
    return {"doc": "Q0-待用户决策.md", "title": "Q0 决策/输入行（" + "、".join(ids) + "）", "body": "\n".join(out)}


def trim(body: str, limit: int = 1500) -> tuple[str, bool]:
    if len(body) <= limit:
        return body, False
    return body[:limit].rsplit("\n", 1)[0].rstrip() + "\n…", True




def _http_ok(url: str) -> str:
    try:
        with urllib.request.urlopen(url, timeout=4) as r:
            return str(r.status)
    except Exception as e:  # noqa: BLE001
        return f"ERR {type(e).__name__}"


def env_status() -> str:
    return f"{http_code('/api/tnet/page/collaboration')} / {_http_ok(UI)} / {_http_ok(CHROME + '/json/version')}"


# ---------- per-card plan ----------
EXCERPTS = {
    "B01": [("Q2-协同实体模型.md", "0. 建模总原则"), ("Q2-协同实体模型.md", "协同任务（"),
            ("Q2-协同实体模型.md", "协同事件（"), ("Q2-协同实体模型.md", "3. 落地路线")],
    "B02": [("Q2-协同实体模型.md", "3. 落地路线"), ("Q2-协同实体模型.md", "4. 与 Q0 的衔接"),
            ("Q3-协同交接消息待办关系.md", "5. 派生视图清单")],
    "B03": [("Q3-协同交接消息待办关系.md", "0. 一句话总答案"), ("Q3-协同交接消息待办关系.md", "4. 四词边界硬规则"),
            ("Q3-协同交接消息待办关系.md", "5. 派生视图清单")],
    "B04": [("Q4-协同与IM群.md", "0. 现状实查"), ("Q4-协同与IM群.md", "2. 三条路径定版"),
            ("Q4-协同与IM群.md", "4. 落地排序")],
    "B05": [("00-审核维护-技术方案-20261216.md", "6) 状态机/publish 缺陷仍在"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "E8 排程双轨与 publish"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "5.2 方案 A 分五步")],
    "B06": [("00-审核维护-技术方案-20261216.md", "三、方案缺口详情"), ("00-审核维护-技术方案-20261216.md", "9.1 端点与表复核结果")],
    "B07": [("00-单据生命周期与事件状态机检查-20261216.md", "〇、结论"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "5.2 方案 A 分五步"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "E3 事件层与回执")],
    "B08": [("00-全站页面紧凑度与链路节点整改清单-20261216.md", "一、判定口径"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "四、三套整改模板"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "七、线框图的定位"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "八、原页面维度继承"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "九、实现口径")],
    "D01": [("Q0-待用户决策.md", "@@ROWS:D-07,D-15,D-85"),
            ("00-审核维护-技术方案-20261216.md", "19.3 Q0 修订"), ("00-审核维护-技术方案-20261216.md", "19.5 五源核查记录")],
    "D02": [("00-单据生命周期与事件状态机检查-20261216.md", "E7 锚点工单"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "E13 锚点销售订单"),
            ("Q0-待用户决策.md", "@@ROWS:D-81,D-82,D-84,D-89,D-91")],
    "D03": [("00-单据生命周期与事件状态机检查-20261216.md", "E5 承接断点"),
            ("00-单据生命周期与事件状态机检查-20261216.md", "E12 领料单"),
            ("Q0-待用户决策.md", "@@ROWS:D-83")],
    "V01": [("00-全站页面紧凑度与链路节点整改清单-20261216.md", "三、汇总与优先序"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "七、线框图的定位"),
            ("00-全站页面紧凑度与链路节点整改清单-20261216.md", "九、实现口径")],
}

WIN = "client/renderer/src"
SRV = "cloud/server/src"


def build_checks():
    C: dict[str, list] = {}
    C["B01"] = [
        ("协同/治理类表数量（like 'collaboration%'）", sql("select count(*) from pg_tables where schemaname='public' and tablename like 'collaboration%'")),
        ("records_data kind=collaborationTask 行数", sql("select count(*) from records_data where kind='collaborationTask'")),
        ("KIND_COLLABORATION 定义位置", grep_lines("KIND_COLLABORATION = ", f"{SRV}/page/final-closing.page.ts", 2)),
        ("collaboration/tasks 路由出现次数（final-closing.page.ts）", grep("collaboration/tasks", f"{SRV}/page/final-closing.page.ts")),
        ("GET /api/tnet/page/collaboration/tasks", http_code("/api/tnet/page/collaboration/tasks")),
        ("POST 空体 {} → 校验拒绝", http_code("/api/tnet/page/collaboration/tasks", "POST", b"{}")),
        ("position / employee / document / document_revision 行数", sql("select (select count(*) from position)||' / '||(select count(*) from employee)||' / '||(select count(*) from document)||' / '||(select count(*) from document_revision)")),
        ("command_receipt：总行 / 非迁移回执", sql("select count(*)||' / '||count(*) filter (where command_code not like 'LEGACY_MIGRATION%') from command_receipt")),
        ("command_receipt 列数", sql("select count(*) from information_schema.columns where table_name='command_receipt'")),
        ("business_state_event / _data 行数", sql("select (select count(*) from business_state_event)||' / '||(select count(*) from business_state_event_data)")),
        ("迁移目录文件数（cloud/server/db/migrations）", str(len(list((REPO / "cloud/server/db/migrations").glob("*"))) if (REPO / "cloud/server/db/migrations").is_dir() else 0)),
    ]
    mc = http_json("/api/tnet/page/messageCenter") or {}
    items = {i.get("id"): i.get("count") for i in (mc.get("items") or [])}
    C["B02"] = [
        ("messageCenter 四段计数（qc-diff / wh-task / cash-audit / req-pending）", f"{items.get('qc-diff')} / {items.get('wh-task')} / {items.get('cash-audit')} / {items.get('req-pending')}"),
        ("messageCenter 返回 total", str(mc.get("total") if mc else "ERR")),
        ("GET /api/tnet/page/messageCenter", http_code("/api/tnet/page/messageCenter")),
        ("records_data kind=collaborationTask 行数（悬单任务落地前）", sql("select count(*) from records_data where kind='collaborationTask'")),
        ("GET /api/tnet/page/collaboration/tasks", http_code("/api/tnet/page/collaboration/tasks")),
    ]
    C["B03"] = [
        ("records_data kind in (collaborationTask, conversation, conversationMessage)", sql("select count(*) from records_data where kind in ('collaborationTask','conversation','conversationMessage')")),
        ("business_notice / im_archive_message 行数", sql("select (select count(*) from business_notice)||' / '||(select count(*) from im_archive_message)")),
        ("messageCenter 聚合 total（无表兜底）", str(mc.get("total") if mc else "ERR")),
        ("GET /api/tnet/page/my-work", http_code("/api/tnet/page/my-work")),
        ("会话端点路由（conversations.page.ts）", grep_lines("conversations/\\{\\}/messages", f"{SRV}/page/conversations.page.ts", 2)),
        ("handoffFacts.ts 存在", "存在（%d 行）" % file_lines(f"{WIN}/pages/d/collaborationVisual/handoffFacts.ts") if file_exists(f"{WIN}/pages/d/collaborationVisual/handoffFacts.ts") else "不存在"),
    ]
    C["B04"] = [
        ("im_archive_message 列数（不扩基线）", sql("select count(*) from pg_attribute where attrelid='public.im_archive_message'::regclass and attnum>0 and not attisdropped")),
        ("im_archive_message 行数 / 群分布", sql("select count(*) from im_archive_message") + " / " + sql("select string_agg(group_id||':'||msg_type||':'||c, ', ') from (select group_id,msg_type,count(*) c from im_archive_message group by 1,2) t")),
        ("im_push_outbox 现状", "不存在（to_regclass=" + sql("select coalesce(to_regclass('public.im_push_outbox')::text,'null')") + "）"),
        ("public 表 im_* 清单", sql("select string_agg(tablename, ', ' order by tablename) from pg_tables where schemaname='public' and tablename ~ '^im_'")),
        ("migrate-archive.ts", f"存在（{file_lines(f'{SRV}/im/migrate-archive.ts')} 行）" if file_exists(f"{SRV}/im/migrate-archive.ts") else "不存在"),
        ("cloud/server/src 中 im_push_outbox 出现（文件/行）", grep("im_push_outbox", f"{SRV}/")),
        ("cloud/server/src 中推送发送点（SendMessage/sendGroupMessage/im_push）", grep("SendMessage|sendGroupMessage|im_push", f"{SRV}/")),
    ]
    C["B05"] = [
        ("records_data scheduleDraft", sql("select string_agg(key||'='||coalesce(doc::jsonb->>'status','?'), ', ') from records_data where kind='scheduleDraft'")),
        ("scheduleDraft events 条数", sql("select coalesce(jsonb_array_length(doc::jsonb->'events'),0) from records_data where kind='scheduleDraft'")),
        ("records_data schedulePlanRelease：行数 / keys", sql("select count(*) from records_data where kind='schedulePlanRelease'") + " / " + sql("select string_agg(key, ', ' order by key) from records_data where kind='schedulePlanRelease'")),
        ("dispatch_order / dispatch_item / dispatch_event 行数", sql("select (select count(*) from dispatch_order)||' / '||(select count(*) from dispatch_item)||' / '||(select count(*) from dispatch_event)")),
        ("schedule_assignment / schedule_assignment_resource / schedule_assignment_material 行数", sql("select (select count(*) from schedule_assignment)||' / '||(select count(*) from schedule_assignment_resource)||' / '||(select count(*) from schedule_assignment_material)")),
        ("schedule_revision 行数 / status 分布", sql("select count(*)||' / '||string_agg(status||':'||c, ', ') from (select status, count(*) c from schedule_revision group by 1) t")),
        ("GET /api/tnet/page/schedule-drafts", http_code("/api/tnet/page/schedule-drafts")),
        ("PLAN_STATUS 与 ALLOWED（schedule-drafts.page.ts）", grep_lines("const PLAN_STATUS|dispatched: \\[\\]|approved: \\[", f"{SRV}/page/schedule-drafts.page.ts", 3)),
        ("publish 处理行（schedule-drafts.page.ts）", grep_lines("publish", f"{SRV}/page/schedule-drafts.page.ts", 3)),
    ]
    C["B06"] = [
        ("pln01-production-sources-v1：client（文件/行） / server（文件/行）", grep("pln01-production-sources-v1", f"{WIN}/") + " / " + grep("pln01-production-sources-v1", f"{SRV}/")),
        ("ProductionPlanIntakeWorkspace.tsx 行数 / 快照用法行", f"{file_lines(f'{WIN}/pages/d/productionSourcesVisual/ProductionPlanIntakeWorkspace.tsx')} 行 / " + grep_lines("useWorkspaceSnapshot\\('pln01-production-sources-v1'", f"{WIN}/pages/d/productionSourcesVisual/ProductionPlanIntakeWorkspace.tsx", 2)),
        ("production_source_origin 行数", sql("select count(*) from production_source_origin")),
        ("cloud/server/src 中 production-plan-intake 出现（文件/行）", grep("production-plan-intake", f"{SRV}/")),
        ("cloud/server/src 中 production_source_origin 引用（文件/行）", grep("production_source_origin", f"{SRV}/")),
    ]
    C["B07"] = [
        ("business_state_event / business_state_event_data 行数", sql("select (select count(*) from business_state_event)||' / '||(select count(*) from business_state_event_data)")),
        ("business_state_event_data 中 from_state 非空行数（业务流转事件）", sql("select count(*) from business_state_event_data where from_state is not null")),
        ("事件数据表契约列（from_state/to_state/actor_id/occurred_at/reason/receipt_id）", sql("select count(*)||'/6' from information_schema.columns where table_name='business_state_event_data' and column_name in ('from_state','to_state','actor_id','occurred_at','reason','receipt_id')")),
        ("business_state_event_data 总列数", sql("select count(*) from information_schema.columns where table_name='business_state_event_data'")),
        ("command_receipt：总行 / 非迁移", sql("select count(*)||' / '||count(*) filter (where command_code not like 'LEGACY_MIGRATION%') from command_receipt")),
        ("business_subject 列", sql("select string_agg(column_name, ', ' order by ordinal_position) from information_schema.columns where table_name='business_subject'")),
        ("4 张表 status CHECK 约束数（material_requisition / _line / legal_entity / supplier_agreement_revision）", sql("select count(*) from pg_constraint where contype='c' and conrelid::regclass::text in ('material_requisition','material_requisition_line','legal_entity','supplier_agreement_revision') and pg_get_constraintdef(oid) ilike '%status%'")),
        ("cloud/server/src 中 business_state_event 引用（文件/行）", grep("business_state_event", f"{SRV}/")),
        ("排程双轨值域（源码）", grep_lines("const PLAN_STATUS", f"{SRV}/page/schedule-drafts.page.ts", 1) + " ; schedule_revision CHECK=" + sql("select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.schedule_revision'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%status%'")),
    ]
    wire_dir = SPEC_DIR / "04-执行记录"
    wires = list(wire_dir.glob("线框图-N*-紧凑版-20261216.html"))
    C["B08"] = [
        ("ExecutionStepper.tsx / prototype.css", f"{file_lines(f'{WIN}/components/visualShared/ExecutionStepper.tsx')} 行 / {file_lines(f'{WIN}/styles/prototype.css')} 行"),
        ("NodeStepper.tsx 现状", ("存在（%d 行）" % file_lines(f"{WIN}/components/visualShared/NodeStepper.tsx")) if file_exists(f"{WIN}/components/visualShared/NodeStepper.tsx") else "尚未创建（dev 交付物）"),
        ("visualShared 共享件数量", str(len(list((REPO / f"{WIN}/components/visualShared").glob("*.tsx"))))),
        ("紧凑版线框图数量（04-执行记录）", f"{len(wires)} 张"),
        ("线框图索引存在", "存在" if (wire_dir / "线框图索引-20261216.html").is_file() else "不存在"),
        ("page_probe 禁词清单", "临时/测试/演示/示例/mock/Mock" if "const BANNED = ['临时', '测试', '演示', '示例', 'mock', 'Mock']" in (HERE.parent / "checks/page_probe.mjs").read_text(encoding="utf-8") else "未按清单"),
        ("近 30 天内绿色状态色检查（prototype.css 中 #22c55e/#16a34a/#10b981）", grep("#22c55e|#16a34a|#10b981", f"{WIN}/styles/prototype.css")),
    ]
    C["D01"] = [
        ("product_yield_standard 行数", sql("select count(*) from product_yield_standard")),
        ("purchase_order_line：总行 / unit_price 空 / price_state 分布", sql("select count(*)||' / '||count(*) filter (where unit_price is null)||' / '||string_agg(distinct price_state, ',') from purchase_order_line")),
        ("purchase_commercial_revision：总行 / price_state 分布", sql("select (select count(*) from purchase_commercial_revision)||' / '||string_agg(ps||':'||c, ', ') from (select price_state ps, count(*) c from purchase_commercial_revision group by 1) t")),
        ("老库分批交付 kinds（records_data）", sql("select string_agg(kind||'='||c, ', ' order by kind) from (select kind, count(*) c from records_data where kind in ('legacy.full.fhdml','legacy.full.fhdnr','legacy.full.xsfhdml','legacy.full.xsfhdnr','legacy.full.xsfhdFlow') group by 1) t")),
        ("purchase_order_line.request_line_id 列存在", sql("select count(*) from information_schema.columns where table_name='purchase_order_line' and column_name='request_line_id'")),
    ]
    C["D02"] = [
        ("锚点工单 LEGACY_DEFAULT_production_order 工时行数", sql("select count(*) from labor_entry e join production_report r on r.id=e.report_id join work_operation w on w.id=r.work_operation_id join production_order p on p.id=w.production_order_id where p.order_no='LEGACY_DEFAULT_production_order'")),
        ("锚点报工数（origin_system 非 LEGACY_MES） / 涉及员工数", sql("select count(*) from production_report where origin_system is distinct from 'LEGACY_MES'") + " / " + sql("select count(distinct employee_id) from labor_entry e join production_report r on r.id=e.report_id join work_operation w on w.id=r.work_operation_id join production_order p on p.id=w.production_order_id where p.order_no='LEGACY_DEFAULT_production_order'")),
        ("goods_receipt_line：总行 / 采购行空 / planned 空 / unplanned 空", sql("select count(*)||' / '||count(*) filter (where gl.purchase_order_line_id is null)||' / '||count(*) filter (where gr.receipt_mode='planned' and gl.purchase_order_line_id is null)||' / '||count(*) filter (where gr.receipt_mode='unplanned' and gl.purchase_order_line_id is null) from goods_receipt_line gl join goods_receipt gr on gr.id=gl.receipt_id")),
        ("unplanned 收货单全部有暂收例外（有例外 / 总数）", sql("select count(*) filter (where exception_permission_id is not null)||' / '||count(*) from goods_receipt where receipt_mode='unplanned'")),
        ("LEGACY_DEFAULT_sales_order：行数 / ordered_qty=0 行", sql("select count(*)||' / '||count(*) filter (where l.ordered_qty=0) from sales_order_line l join sales_order o on o.id=l.order_id where o.order_no='LEGACY_DEFAULT_sales_order'")),
        ("锚点销售订单行挂发货行 / 涉及发货单数", sql("select count(*) from delivery_line l join sales_order_line sl on sl.id=l.sales_order_line_id join sales_order o on o.id=sl.order_id where o.order_no='LEGACY_DEFAULT_sales_order'") + " / " + sql("select count(distinct d.id) from delivery d join delivery_line l on l.delivery_id=d.id join sales_order_line sl on sl.id=l.sales_order_line_id join sales_order o on o.id=sl.order_id where o.order_no='LEGACY_DEFAULT_sales_order'")),
    ]
    C["D03"] = [
        ("production_order 行数 / 无 sales_order_line_id 列", sql("select count(*) from production_order") + " / sales_order_line_id 列数=" + sql("select count(*) from information_schema.columns where table_name='production_order' and column_name='sales_order_line_id'")),
        ("工单号同号弱关联（order_no 命中销售订单）", sql("select count(distinct p.id) from production_order p join sales_order o on o.order_no=p.order_no")),
        ("sales_order_line.spec_revision_id 空 / 按 spec_revision 匹配工单", sql("select count(*) from sales_order_line where spec_revision_id is null") + " / " + sql("select count(distinct p.id) from production_order p where exists (select 1 from sales_order_line sl where sl.spec_revision_id=p.spec_revision_id)")),
        ("purchase_order_line：总行 / request_line_id 非空 / purchase_request_line / purchase_request", sql("select (select count(*) from purchase_order_line)||' / '||(select count(*) from purchase_order_line where request_line_id is not null)||' / '||(select count(*) from purchase_request_line)||' / '||(select count(*) from purchase_request)")),
        ("material_requisition / _line 行数", sql("select (select count(*) from material_requisition)||' / '||(select count(*) from material_requisition_line)")),
        ("领料行→工单键非空 / 总行", sql("select count(*) filter (where production_order_id is not null)||' / '||count(*) from material_requisition_line")),
        ("material_requisition / _line 的 CHECK 约束数", sql("select count(*) from pg_constraint where contype='c' and conrelid::regclass::text in ('material_requisition','material_requisition_line')")),
        ("production_source_origin 行数", sql("select count(*) from production_source_origin")),
    ]
    rt = json.loads((HERE / "runtime_baseline.json").read_text(encoding="utf-8")) if (HERE / "runtime_baseline.json").is_file() else {}
    rt_nodes = rt.get("nodes") or {}
    bad = {k: (v.get("banned") or []) for k, v in rt_nodes.items() if not v.get("ok")}
    C["V01"] = [
        ("运行时基线（2026-12-17 采）：通过 / 总数", f"{sum(1 for v in rt_nodes.values() if v.get('ok'))} / {len(rt_nodes)}"),
        ("基线未过节点（禁词）", "; ".join(f"{k}:{'/'.join(v)}" for k, v in sorted(bad.items())) or "无"),
        ("探针检出节点条（stepper）的节点数", str(sum(1 for v in rt_nodes.values() if v.get("stepper"))) + " / " + str(len(rt_nodes))),
        ("节点页面清单 pages-all-nodes.txt 行数", str(len([l for l in (HERE / "pages-all-nodes.txt").read_text(encoding="utf-8").splitlines() if l.strip()]))),
        ("verify-pages.cjs / check_all_nodes_runtime.py", ("存在" if (REPO / "cloud/server/scripts/verify-pages.cjs").is_file() else "缺失") + " / " + ("存在" if (HERE.parent / "checks/check_all_nodes_runtime.py").is_file() else "缺失")),
        ("环境：server8080 / renderer5173 / Chrome9223", env_status()),
    ]
    return C


def main() -> int:
    plans = build_checks()
    doc = {"at": datetime.now().isoformat(timespec="seconds"), "cards": {}}
    for cid, specs in EXCERPTS.items():
        ex = []
        for docname, needle in specs:
            if needle.startswith("@@ROWS:"):
                s = q0_rows(needle[7:].split(","))
            else:
                s = section(docname, needle)
            if not s:
                ex.append({"doc": docname, "title": needle, "body": "（未匹配到章节）", "trimmed": False})
                continue
            body, tr = trim(s["body"])
            ex.append({"doc": s["doc"], "title": s["title"], "body": body, "trimmed": tr})
        checks = []
        for label, got in plans.get(cid, []):
            try:
                got = str(got)
            except Exception as e:  # noqa: BLE001
                got = f"ERR {e}"
            checks.append({"label": label, "got": got})
        doc["cards"][cid] = {"excerpts": ex, "checks": checks}
        print(f"{cid}: excerpts={len(ex)} checks={len(checks)}")
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print("written", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
