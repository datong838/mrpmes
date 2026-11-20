# -*- coding: utf-8 -*-
"""统一查询入口：三种查询、三种索引（对应用户的"认知转变"）。

  plan   <词>           写方案阶段：语义+BM25（chunks/vec/fts）→ 调 search.hybrid_search
  api    <api_id|词>    开发准备阶段：结构化精确查（api_contracts + data_models）
  impact <符号|api|字段> 开发中：符号图/依赖图影响面（code_symbols/code_calls/module_deps）
  trace  <api_id>        全链路追溯：方案§ → 契约 → 符号 → 任务（闭环）
  page   <中文页面名>     定位页面级：路由 / 组件 / 源文件（读原型的路由索引，确定性匹配）

用法：
  python3 q.py plan "一致性策略怎么设计的"
  python3 q.py api rule.credit.createDraft
  python3 q.py api --table rule.credit.createDraft        # 列字段
  python3 q.py impact verify_token
  python3 q.py trace rule.credit.createDraft
  python3 q.py page "采购报价审核"
"""
import argparse
import json
import sqlite3

import config
import db


def q_plan(q, k=None, doc_type=None):
    import search
    res = search.hybrid_search(q, doc_type=doc_type, top_k=k)
    tip = f" · 限 {'/'.join(doc_type)}" if doc_type else ""
    print(f"【写方案 · 向量+BM25】查询：{q}{tip}  信号：{res['signals']}")
    for i, r in enumerate(res["results"], 1):
        hp = " > ".join(r["headings"])
        print(f"  [{i}] {r['score']}  {r['doc_type']}  {r['path']}")
        if hp:
            print(f"      锚点：{hp}")
        print(f"      {r['body'][:200].replace(chr(10),' ')}")


def q_api(key, show_table=False):
    conn = db.connect()
    rows = conn.execute(
        "SELECT api_id,kind,module_id,design_ref,design_hint,status,source_manifest FROM api_contracts "
        "WHERE api_id LIKE ? OR api_id LIKE ? ORDER BY api_id",
        (f"%{key}%", f"{key}%")).fetchall()
    if not rows:
        print(f"【开发准备 · 结构表】未找到契约：{key}")
        conn.close(); return
    print(f"【开发准备 · 结构表】匹配 {len(rows)} 条契约：")
    for r in rows:
        print(f"\n● {r['api_id']}  [{r['kind']}]  模块={r['module_id']}  状态={r['status']}")
        print(f"  依据(准确): {r['design_ref']}")
        if r["design_hint"]:
            print(f"  正文提示(推断,需核): {r['design_hint']}")
        if show_table:
            cols = conn.execute(
                "SELECT column_name,data_type,nullable,comment FROM data_models WHERE table_name=? ORDER BY column_name",
                (r["api_id"],)).fetchall()
            print(f"  字段({len(cols)}):")
            for c in cols[:40]:
                req = "" if c["nullable"] else " *必填"
                cm = f"  # {c['comment']}" if c["comment"] else ""
                print(f"    - {c['column_name']}: {c['data_type']}{req}{cm}")
            if len(cols) > 40:
                print(f"    ... 其余 {len(cols)-40} 个")
    conn.close()


def q_impact(key):
    conn = db.connect()
    print(f"【开发中 · 符号/依赖图】影响面：{key}")
    # 1) 契约
    apis = conn.execute("SELECT api_id,module_id,design_ref FROM api_contracts WHERE api_id LIKE ?", (f"%{key}%",)).fetchall()
    for a in apis:
        print(f"\n[契约] {a['api_id']}  模块={a['module_id']}  依据={a['design_ref']}")
        impls = conn.execute("SELECT symbol_name,file_path FROM code_symbols WHERE implements_api=?", (a['api_id'],)).fetchall()
        print(f"  实现符号：{len(impls)}")
        for i in impls:
            print(f"    {i['symbol_name']} ({i['file_path']})")
        ts = conn.execute("SELECT task_id,title,status FROM dev_tasks WHERE title LIKE ?", (f"%{a['api_id']}%",)).fetchall()
        for t in ts:
            print(f"  任务：{t['task_id']} {t['title']} [{t['status']}]")
    # 2) 符号
    syms = conn.execute("SELECT symbol_id,symbol_name,file_path FROM code_symbols WHERE symbol_name LIKE ?", (f"%{key}%",)).fetchall()
    for s in syms:
        print(f"\n[符号] {s['symbol_name']}  ({s['file_path']})")
        callers = conn.execute("SELECT c.symbol_name,c.file_path FROM code_calls cc JOIN code_symbols c ON c.symbol_id=cc.caller_id WHERE cc.callee_id=?", (s['symbol_id'],)).fetchall()
        callees = conn.execute("SELECT c.symbol_name,c.file_path FROM code_calls cc JOIN code_symbols c ON c.symbol_id=cc.callee_id WHERE cc.caller_id=?", (s['symbol_id'],)).fetchall()
        print(f"  被 {len(callers)} 处调用；调用 {len(callees)} 个")
        for c in callers:
            print(f"    ← {c['symbol_name']} ({c['file_path']})")
    # 3) 表/字段改动的模块影响
    tabs = conn.execute("SELECT DISTINCT table_name FROM data_models WHERE table_name LIKE ? OR column_name LIKE ?", (f"%{key}%", f"%{key}%")).fetchall()
    for t in tabs:
        m = conn.execute("SELECT module_id FROM api_contracts WHERE api_id=?", (t["table_name"],)).fetchone()
        if m:
            al = conn.execute("SELECT parent_module,confidence FROM module_alias WHERE alias_module=?", (m["module_id"],)).fetchone()
            print(f"\n[数据表] {t['table_name']} → 契约模块 {m['module_id']} → 业务模块 {al['parent_module'] if al else '?'}（置信度 {al['confidence'] if al else '?'}）")
    if not (apis or syms or tabs):
        print("  （未找到匹配对象）")
    conn.close()


def q_trace(api_id):
    """全链路追溯：方案§ → 契约 → 符号 → 任务。"""
    conn = db.connect()
    a = conn.execute("SELECT * FROM api_contracts WHERE api_id=?", (api_id,)).fetchone()
    if not a:
        print(f"未找到契约 {api_id}"); conn.close(); return
    print(f"══ 全链路追溯：{api_id} ══\n")
    print(f"① 方案依据（design_ref）")
    print(f"   {a['design_ref']}")
    print(f"   源 manifest: {a['source_manifest']}")
    if a["design_hint"]:
        print(f"   正文提示（推断，需人工核）: {a['design_hint']}")
    print(f"\n② 契约（api_contracts）")
    print(f"   类型={a['kind']}  模块={a['module_id']}  状态={a['status']}")
    al = conn.execute("SELECT parent_module,confidence FROM module_alias WHERE alias_module=?", (a['module_id'],)).fetchone()
    if al:
        print(f"   → 业务模块 {al['parent_module']}（映射置信度 {al['confidence']}）")
    ncol = conn.execute("SELECT COUNT(*) FROM data_models WHERE table_name=?", (api_id,)).fetchone()[0]
    print(f"   字段数={ncol}")
    print(f"\n③ 实现符号（code_symbols.implements_api）")
    impls = conn.execute("SELECT symbol_name,file_path,line_start FROM code_symbols WHERE implements_api=?", (api_id,)).fetchall()
    if impls:
        for i in impls:
            print(f"   {i['symbol_name']}  {i['file_path']}:{i['line_start']}")
    else:
        print("   （尚无实现，待开发）")
    print(f"\n④ 开发任务（dev_tasks）")
    ts = conn.execute("SELECT task_id,title,acceptance_criteria,status FROM dev_tasks WHERE title LIKE ?", (f"%{api_id}%",)).fetchall()
    for t in ts:
        print(f"   {t['task_id']} {t['title']} [{t['status']}]")
        try:
            for c in json.loads(t["acceptance_criteria"] or "[]"):
                print(f"      ✓ {c}")
        except Exception:
            pass
    print(f"\n闭环：方案 § → 契约 → 符号 → 任务 →（design_ref 回指）方案 §")
    conn.close()


def q_page(word, k=6):
    """页面级定位：按「中文标题 / 路由 / 组件 / 文件路径」做确定性匹配。

    为什么单独做：向量+BM25 对「采购报价审核」这类页面别名召回不稳，
    而开发最先要的是「这个页面在哪个文件」。索引由
    交互原型/scripts/gen_route_index.py 生成，无需向量。
    """
    import json, difflib
    from pathlib import Path
    idx = Path(config.DOCS_SYSTEM).parent / "产品视觉交互设计" / "交互原型" / "路由与组件索引.json"
    if not idx.exists():
        print(f"缺少路由索引：{idx}\n先在 交互原型 目录执行 python3 scripts/gen_route_index.py")
        return
    rows = json.loads(idx.read_text(encoding="utf-8"))
    alias_path = idx.parent / "路由别名.json"
    aliases = json.loads(alias_path.read_text(encoding="utf-8")) if alias_path.exists() else {}
    q = word.strip().lower()
    scored = []
    for r in rows:
        title = (r.get("title") or "").lower()
        route = r["route"].lower()
        comp = r["component"].lower()
        path = (r.get("file") or "").lower()
        names = " ".join(aliases.get(r["route"], [])).lower()
        score = 0.0
        # 别名（页面口语名）权重最高：开发常说「排程台」「报价审核」，不是页面正式标题
        if q and q in names: score += 6
        elif names and any(a and a in q for a in aliases.get(r["route"], [])): score += 3
        if q and q in title: score += 4
        if q and q in route: score += 3
        if q and q in comp: score += 2.5
        if q and q in path: score += 2
        if title and title in q: score += 2
        # 别名/近义：按字符重合度兜底（"采购报价审核" vs "采购需求与报价"）
        ratio_title = difflib.SequenceMatcher(None, q, title).ratio() if title else 0
        score += ratio_title * 3
        if score < 1.2:
            continue
        scored.append((score, r, ratio_title))
    scored.sort(key=lambda x: -x[0])
    print(f"【定位页面】查询：{word}  匹配 {len(scored)} 条（索引 {len(rows)} 路由）")
    if not scored:
        print("  没匹配到；换个更接近页面标题的说法，或直接 q.py plan \"…\" --type frontend_interaction")
        return
    for i, (score, r, ratio) in enumerate(scored[:k], 1):
        alias = aliases.get(r["route"]) or []
        print(f"  [{i}] {score:.2f}  `#{r['route']}`  {r.get('title') or '（无标题）'}" + (f"（别名：{'、'.join(alias[:4])}）" if alias else ""))
        print(f"      组件 {r['component']}  文件 {r.get('file') or '—'}")
        parts = r.get("parts") or []
        if parts:
            print("      页内组件：" + "、".join(f"{x['name']}" for x in parts[:6]))
        st = r.get("steps") or {}
        if st.get("tabs"):
            print(f"      页内分段：{' / '.join(st['tabs'])}")
        if st.get("folds"):
            print(f"      折叠区块：{' / '.join(st['folds'][:4])}")
        if i == 1:
            print("      ↳ 落地细节：q.py plan \"%s\" --type frontend_interaction" % (r.get("title") or r["route"]))


def main():
    ap = argparse.ArgumentParser(description="RAG 三种查询统一入口")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p1 = sub.add_parser("plan"); p1.add_argument("query"); p1.add_argument("-k", type=int, default=None)
    p1.add_argument("--type", default="", help="逗号分隔：top_solution,new_delta,design_interaction")
    p2 = sub.add_parser("api"); p2.add_argument("key"); p2.add_argument("--table", action="store_true")
    p3 = sub.add_parser("impact"); p3.add_argument("key")
    p4 = sub.add_parser("trace"); p4.add_argument("api_id")
    p5 = sub.add_parser("page"); p5.add_argument("word")
    p5.add_argument("-k", type=int, default=6)
    args = ap.parse_args()
    if args.cmd == "plan":
        q_plan(args.query, args.k, [x for x in args.type.split(",") if x] or None)
    elif args.cmd == "api":
        q_api(args.key, args.table)
    elif args.cmd == "impact":
        q_impact(args.key)
    elif args.cmd == "trace":
        q_trace(args.api_id)
    elif args.cmd == "page":
        q_page(args.word, args.k)


if __name__ == "__main__":
    main()
