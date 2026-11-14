// probe-56.mjs —— 把「56 个工作区装单页」从"等拍板"变成"二选一"。
// 不改稿：克隆真实 .step 节点到 56 个，然后用注入 CSS 模拟两个候选方案，
// 都用真实 CSS 量。只回答"哪个方案在布局上成立"，不替产品做取舍。
//
// 用法：node probe-56.mjs --html <设计稿绝对路径> --out <输出目录>
//
// 三态：
//   now   现状（换行堆高）
//   A     两级：只留 12 常驻，其余折叠（用 nth-child 隐藏模拟，不含 JS 成本）
//   B     单行可收起：nowrap + 横向滚动（段条高度锁死）

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";

const argv = process.argv.slice(2);
const arg = (k, d = "") => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : d;
};
const HTML = arg("--html");
const OUT = path.resolve(arg("--out", "out"));
const PORT = 9950 + Math.floor(Math.random() * 40);
if (!HTML) { console.error("缺 --html"); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = "/tmp/goald-56-" + process.pid;
const fileUrl = "file://" + encodeURI(HTML);

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.waiters = new Map(); this.events = [];
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.waiters.has(m.id)) {
        const { resolve, reject } = this.waiters.get(m.id);
        this.waiters.delete(m.id);
        m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
      } else if (m.method) this.events.push(m);
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.waiters.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.waiters.has(id)) { this.waiters.delete(id); reject(new Error("timeout " + method)); }
      }, 30000);
    });
  }
  async eval(expr) {
    const r = await this.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
    if (r.exceptionDetails) throw new Error("求值异常：" + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async shot(file) {
    const r = await this.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(path.join(OUT, file), Buffer.from(r.data, "base64"));
  }
  close() { try { this.ws.close(); } catch {} }
}

async function launch() {
  const child = spawn(CHROME, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
    "--no-default-browser-check", "--disable-extensions", "--allow-file-access-from-files",
    "--user-data-dir=" + PROFILE, "--remote-debugging-port=" + PORT, "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let list = null;
  for (let i = 0; i < 60; i++) {
    await sleep(200);
    try {
      const res = await fetch("http://127.0.0.1:" + PORT + "/json/list");
      list = await res.json();
      if (list.some((t) => t.type === "page")) break;
    } catch {}
  }
  if (!list) throw new Error("Chrome 未起来");
  const t = list.find((x) => x.type === "page");
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });
  const cdp = new CDP(ws);
  cdp.child = child;
  return cdp;
}

async function navigate(cdp, url) {
  const loaded = new Promise((resolve) => {
    const t = setInterval(() => {
      const i = cdp.events.findIndex((e) => e.method === "Page.loadEventFired");
      if (i >= 0) { cdp.events.splice(i, 1); clearInterval(t); resolve(); }
    }, 30);
    setTimeout(() => { clearInterval(t); resolve(); }, 8000);
  });
  await cdp.send("Page.navigate", { url });
  await loaded;
  await sleep(150);
}

// 克隆真实段条节点到 56 个（不造假结构：复制的是真实 .step，含真实 class 与文案）
const INJECT56 = `
(function(){
  var bar = document.querySelector("#route");
  if (!bar) return { error: "no #route" };
  var steps = Array.prototype.slice.call(bar.querySelectorAll(".step"));
  var base = steps.length;
  if (base === 0) return { error: "no .step" };
  var last = steps[steps.length - 1];
  var parent = last.parentNode;
  for (var i = base; i < 56; i++) {
    var c = steps[i % base].cloneNode(true);
    c.setAttribute("data-probe", "1");
    parent.appendChild(c);
  }
  return { base: base, total: parent.querySelectorAll(".step").length };
})()
`;

const MEASURE = `
(function(){
  var bar = document.querySelector("#route");
  var wrap = bar;
  var steps = Array.prototype.slice.call(bar.querySelectorAll(".step"));
  var visible = steps.filter(function(s){ return s.getBoundingClientRect().width > 0; }).length;
  var r = bar.getBoundingClientRect();
  var hosts = steps.filter(function(s){ return s.getBoundingClientRect().width > 0; });
  var firstTop = hosts.length ? hosts[0].getBoundingClientRect().top : 0;
  var rows = 1, prevTop = null;
  hosts.forEach(function(s){
    var t = Math.round(s.getBoundingClientRect().top);
    if (prevTop !== null && t !== prevTop) rows++;
    prevTop = t;
  });
  var stepW = hosts.length ? hosts[0].getBoundingClientRect().width : 0;
  var cs = getComputedStyle(bar);
  return {
    barH: Math.round(r.height),
    barClientW: Math.round((bar.closest(".route-scroll")||bar).clientWidth),
    barScrollW: Math.round((bar.closest(".route-scroll")||bar).scrollWidth),
    flexWrap: cs.flexWrap,
    overflowX: cs.overflowX,
    rows: rows,
    visibleCount: visible,
    stepW: Math.round(stepW * 10) / 10,
    perScreen: (function(){ var sc = bar.closest(".route-scroll") || bar; return Math.max(1, Math.floor(sc.clientWidth / (stepW || 1))); })(),
    screens: Math.round((bar.scrollWidth / Math.max(1, bar.clientWidth)) * 10) / 10,
    pageOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    docH: document.documentElement.scrollHeight
  };
})()
`;

const STATE_CSS = {
  now: "",
  // A：两级——只留 12 常驻。真实实现需要一个"其余 44"的展开控件（JS），
  //    这里只用隐藏模拟，量的是"折叠后布局是否回到单行"。
  A: ".step:nth-child(n+13){display:none!important}",
  // B：单行可收起——nowrap + 横向滚动，高度锁死
  // B：单行可收起。.route 是 grid(12 列) 不是 flex，必须改成 56 列横向铺
  B: "#route{grid-template-columns:none!important;grid-auto-flow:column!important;grid-auto-columns:minmax(120px,1fr)!important}",
};

const cdp = await launch();
const out = { html: HTML, at: new Date().toISOString(), states: {} };
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  for (const [name, css] of Object.entries(STATE_CSS)) {
    out.states[name] = {};
    for (const [w, h] of [[1440, 900], [1080, 900], [768, 900]]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      // 每次重载，避免克隆叠加
      await navigate(cdp, fileUrl);
      const injected = await cdp.eval(INJECT56);
      if (injected.error) throw new Error(injected.error);
      if (css) {
        await cdp.eval(
          "(() => { var e=document.createElement('style'); e.textContent=" + JSON.stringify(css) +
          "; document.head.appendChild(e); return 1; })()"
        );
        await sleep(150);
      }
      const m = await cdp.eval(MEASURE);
      m.injected = injected;
      out.states[name][w] = m;
      if (w === 1440) await cdp.shot("56-" + name + "-1440.png");
    }
  }
} finally {
  cdp.close();
  cdp.child?.kill("SIGKILL");
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}

writeFileSync(path.join(OUT, "probe-56.json"), JSON.stringify(out, null, 2), "utf8");
for (const [name, byW] of Object.entries(out.states)) {
  for (const [w, v] of Object.entries(byW)) {
    console.log(
      name.padEnd(4), String(w).padEnd(5),
      "段数", String(v.injected.total).padEnd(3),
      "段条高", String(v.barH).padEnd(4),
      "排数", String(v.rows).padEnd(2),
      "每屏", String(v.perScreen).padEnd(3),
      "屏数", String(v.screens).padEnd(4),
      "wrap", v.flexWrap.padEnd(7),
      "页溢出", v.pageOverflowX,
      "文档高", v.docH
    );
  }
}
