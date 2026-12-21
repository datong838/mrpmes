"""M1 批 4 页截图 + 溢出巡检（临时验证脚本，非交付物）。"""
import os
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:5173/#"
OUT = "/Users/ddt/work/projects/aiagent/mrpmes/tasknet/shots/m1"
os.makedirs(OUT, exist_ok=True)

PAGES = [
    ("shop-material-pick", "/more/shop-material-pick"),
    ("shop-material-use", "/more/shop-material-use"),
    ("shift-handoff", "/more/shift-handoff"),
    ("shift-task-progress", "/more/shift-task-progress"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    for name, route in PAGES:
        page.goto(BASE + route, wait_until="networkidle", timeout=30000)
        page.wait_for_timeout(1200)
        # 页面级横向溢出：documentElement / body
        doc = page.evaluate(
            """() => ({
              docScroll: document.documentElement.scrollWidth,
              docClient: document.documentElement.clientWidth,
              bodyScroll: document.body.scrollWidth,
              bodyClient: document.body.clientWidth
            })"""
        )
        overflow = doc["docScroll"] - doc["docClient"]
        # section 标题
        sections = page.eval_on_selector_all(
            ".proto-section .section-heading h2", "els => els.map(e => e.textContent.trim())"
        )
        # 卡片内溢出（排除 .table-scroll 自身的合法滚动）
        card_over = page.evaluate(
            """() => {
              const bad = [];
              document.querySelectorAll('.proto-section').forEach((s, i) => {
                const r = s.getBoundingClientRect();
                if (r.right > window.innerWidth + 1) bad.push('section#' + i + ' right=' + Math.round(r.right));
              });
              return bad;
            }"""
        )
        shot = os.path.join(OUT, f"{name}.png")
        page.screenshot(path=shot, full_page=True)
        print(
            f"{route} | overflow={overflow} doc {doc['docScroll']}/{doc['docClient']} "
            f"| sections={sections} | cardOver={card_over} | shot={shot}"
        )
    browser.close()
