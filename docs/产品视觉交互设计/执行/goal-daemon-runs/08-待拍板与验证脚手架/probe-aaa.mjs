// probe-aaa.mjs —— 只测量，不改稿。
// 目的：上一包把 12 个「看」按钮从 24×22 修到 44×44，同一批测量里还剩 8 个
//      目标是 29–39 高：**过 AA(24)、不过 AAA(44)**。是否要为一律 44 付出
//      "全稿按钮各高 5px、整页变松"的代价，是视觉决策。
//
// 本探针不替你决策，只把"变松"量化成数字：
//   - 全稿有多少个可交互目标、各自多大、卡在哪一档
//   - 注入 button{min-height:44px} 之后：整页高多少、有多少目标转达标、
//     有没有新的横向溢出、有没有文字被裁
//
// 用法：node probe-aaa.mjs --html <设计稿绝对路径> --out <输出目录>

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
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
const PROFILE = "/tmp/goald-aaa-" + process.pid;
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
    const r = await this.send("Page.captureScreenshot", { format: "png", fullPage: true });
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

// 全稿可交互目标普查：不只 button，也包括 a[href] 与 role=button。
// 判定用真实矩形（getBoundingClientRect），不读 CSS 声明 —— 后者会被
// padding / line-height / inline 布局骗过去，实测过。
const CENSUS = `
(function(){
  var sel = "button, a[href], [role=button], input[type=button], input[type=submit]";
  var nodes = Array.prototype.slice.call(document.querySelectorAll(sel));
  var rows = [];
  nodes.forEach(function(n, i){
    var r = n.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;          // 隐藏元素不计
    var cs = getComputedStyle(n);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    var label = (n.innerText || n.value || n.getAttribute("aria-label") || n.id || "").replace(/\\s+/g, " ").trim();
    rows.push({
      i: rows.length,
      tag: n.tagName.toLowerCase(),
      cls: n.className && n.className.toString().slice(0, 40),
      label: label.slice(0, 30),
      w: Math.round(r.width * 10) / 10,
      h: Math.round(r.height * 10) / 10,
      clipped: n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1
    });
  });
  var doc = document.documentElement;
  return {
    total: rows.length,
    failAA: rows.filter(function(r){ return r.w < 24 || r.h < 24; }).length,
    underAAA: rows.filter(function(r){ return (r.w < 44 || r.h < 44) && r.w >= 24 && r.h >= 24; }).length,
    okAAA: rows.filter(function(r){ return r.w >= 44 && r.h >= 44; }).length,
    pageH: Math.round(doc.scrollHeight),
    overflowX: doc.scrollWidth - doc.clientWidth,
    clipped: rows.filter(function(r){ return r.clipped; }).length,
    small: rows.filter(function(r){ return r.w < 44 || r.h < 44; })
  };
})()
`;

// 候选：全稿 button 一律补到 44 高。这是上一包留在报告里的那行备选 CSS。
const CANDIDATES = {
  base: "",
  uniform: "button{min-height:44px}",
  // 为什么要再试 !important：min-height 对 inline 元素无效，也给不过
  // 优先级更高的 height/line-height 组合。这一档用来分清"CSS 没生效"
  // 和"改了也白改"。
  strict: "button{min-height:44px!important;min-width:44px!important}",
};

function injectCSS(css) {
  return "(() => { var s = document.getElementById('__probe'); if (s) s.remove(); "
    + " if (!" + JSON.stringify(css) + ") return 'none'; "
    + " var e = document.createElement('style'); e.id='__probe'; e.textContent = "
    + JSON.stringify(css) + "; document.head.appendChild(e); return 'ok'; })()";
}

async function measureAt(cdp, w, h, css) {
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: w, height: h, deviceScaleFactor: w < 500 ? 3 : 1, mobile: w < 500,
  });
  await sleep(200);
  await cdp.eval(injectCSS(css));
  await sleep(150);
  return await cdp.eval(CENSUS);
}

const result = { html: HTML, at: new Date().toISOString(), runs: {} };

const cdp = await launch();
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  for (const [vw, vh] of [[1440, 900], [390, 844]]) {
    await navigate(cdp, fileUrl);
    const key = String(vw);
    result.runs[key] = {};
    for (const [name, css] of Object.entries(CANDIDATES)) {
      result.runs[key][name] = await measureAt(cdp, vw, vh, css);
    }
    await cdp.eval(injectCSS(""));
    await cdp.shot("aaa-" + vw + ".png");
  }
} finally {
  cdp.close();
  try { cdp.child.kill(); } catch {}
}

writeFileSync(path.join(OUT, "probe-aaa.json"), JSON.stringify(result, null, 2));

// 控制台摘要
for (const [vw, runs] of Object.entries(result.runs)) {
  const b = runs.base, u = runs.uniform;
  console.log("");
  console.log("== " + vw + " ==");
  console.log("  可交互目标 " + b.total + " 个 | AA 不过 " + b.failAA + " | AA过AAA不过 " + b.underAAA + " | AAA 达标 " + b.okAAA);
  console.log("  现状整页高 " + b.pageH + "px，横向溢出 " + b.overflowX + "px，文字被裁 " + b.clipped + " 个");
  console.log("  一律 44 后整页高 " + u.pageH + "px（+" + (u.pageH - b.pageH) + "px），横向溢出 " + u.overflowX + "px，文字被裁 " + u.clipped + " 个");
  console.log("  达标数 AA不过 " + u.failAA + " / AAA不过 " + u.underAAA + " / AAA 达标 " + u.okAAA);
  if (b.small && b.small.length) {
    console.log("  现状 <44 的目标：");
    for (const s of b.small) console.log("    " + s.w + "×" + s.h + "  [" + s.tag + "] " + s.label);
  }
  if (u.small && u.small.length) {
    console.log("  min-height:44 之后仍 <44 的：" + u.small.length + " 个");
    for (const s of u.small) console.log("    " + s.w + "×" + s.h + "  [" + s.tag + "] " + s.label);
  }
  const s2 = runs.strict;
  console.log("  硬 44（!important，含 min-width）后：AA不过 " + s2.failAA + " / AAA不过 " + s2.underAAA + " / 达标 " + s2.okAAA + "，整页 " + s2.pageH + "px（+" + (s2.pageH - b.pageH) + "），横向溢出 " + s2.overflowX);
  if (s2.small && s2.small.length) {
    for (const s of s2.small) console.log("    仍 <44：" + s.w + "×" + s.h + "  " + s.label);
  }
}
