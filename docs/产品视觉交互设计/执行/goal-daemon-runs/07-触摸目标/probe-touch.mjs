// probe-touch.mjs —— 只测量，不改稿。
// 目的：12 个「看」按钮实测 24×21，低于 24 下限。要修成 ≥44，先得知道
//      行高够不够 44——不够的话单纯加 padding 会让热区互相盖住，
//      触屏从"误触相邻行"变成"点到上一行的按钮"，更糟。
//
// 用法：node probe-touch.mjs --html <设计稿绝对路径> --out <输出目录>
//
// 测四组：
//   base  现状
//   A     min-width/min-height:44（真加高，行会变高）
//   B     伪元素扩热区（inset:-10px，行高不变，热区会重叠）
//   C     只加内边距到 44 宽 + 行高补到 44（折中）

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
const PORT = 9800 + Math.floor(Math.random() * 150);
if (!HTML) { console.error("缺 --html"); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = "/tmp/goald-touch-" + process.pid;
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

// 量一组：按钮矩形、所在行高、相邻行的垂直间距（pitch）
const MEASURE = `
(function(){
  var out = { buttons: [], rows: [], pitch: [] };
  var btns = Array.prototype.slice.call(document.querySelectorAll(".t-act button"));
  btns.forEach(function(b, i){
    var r = b.getBoundingClientRect();
    var tr = b.closest("tr");
    var trr = tr.getBoundingClientRect();
    // 有效热区：元素本身 + 伪元素（用 getClientRects 拿不到伪元素，改为读 computed）
    out.buttons.push({
      i: i, no: b.getAttribute("data-no"),
      w: Math.round(r.width * 10) / 10,
      h: Math.round(r.height * 10) / 10,
      cx: Math.round((r.left + r.width / 2) * 10) / 10,
      cy: Math.round((r.top + r.height / 2) * 10) / 10,
      top: Math.round(r.top * 10) / 10,
      bottom: Math.round(r.bottom * 10) / 10,
      rowH: Math.round(trr.height * 10) / 10,
      rowTop: Math.round(trr.top * 10) / 10,
      rowBottom: Math.round(trr.bottom * 10) / 10
    });
    out.rows.push(Math.round(trr.height * 10) / 10);
  });
  for (var k = 1; k < out.buttons.length; k++) {
    out.pitch.push(Math.round((out.buttons[k].cy - out.buttons[k-1].cy) * 10) / 10);
  }
  out.tableH = (function(){ var t = document.querySelector("#tbody"); return t ? Math.round(t.getBoundingClientRect().height) : null; })();
  out.pageOverflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  return out;
})()
`;

// 伪元素扩热区后的实际可点矩形：用 elementFromPoint 反查（真命中测试）
const HIT_TEST = `
(function(){
  // elementFromPoint 只认真实视口坐标；表格在折叠线以下会全判 null。
  // 逐个滚动进视口再探。
  var btns = Array.prototype.slice.call(document.querySelectorAll(".t-act button"));
  var res = [];
  btns.forEach(function(b, i){
    b.scrollIntoView({ block: "center", inline: "nearest" });
    var r = b.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    function hit(dx, dy){
      var e = document.elementFromPoint(cx + dx, cy + dy);
      if (!e) return "none";
      var btn = e.closest ? e.closest("button") : null;
      return btn === b ? "self" : (btn ? "other" : "other-el");
    }
    var up = 0, down = 0, left = 0, right = 0;
    while (up < 60 && hit(0, -up - 1) === "self") up++;
    while (down < 60 && hit(0, down + 1) === "self") down++;
    while (left < 60 && hit(-left - 1, 0) === "self") left++;
    while (right < 60 && hit(right + 1, 0) === "self") right++;
    res.push({ i: i, h: up + down + 1, w: left + right + 1, up: up, down: down, left: left, right: right });
  });
  window.scrollTo(0, 0);
  return res;
})()
`;

const CANDIDATES = {
  base: "",
  // A：真把按钮做成 44×44（行会变高）
  A: ".t-act button{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}",
  // B：不动布局，用伪元素把热区外扩（会与相邻行重叠）
  B: ".t-act button{position:relative}.t-act button::after{content:'';position:absolute;inset:-12px}",
  // C：加宽 td + 按钮做成 44 高，但用负外边距抵消对行高的影响（热区仍可能重叠）
  C: ".t-act{width:56px}.t-act button{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;margin:-11px -6px}",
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
  await sleep(120);
  const geo = await cdp.eval(MEASURE);
  const hit = await cdp.eval(HIT_TEST);
  return { width: w, height: h, geo, hit };
}

const result = { html: HTML, at: new Date().toISOString(), runs: {} };

const cdp = await launch();
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await navigate(cdp, fileUrl);

  for (const [name, css] of Object.entries(CANDIDATES)) {
    result.runs[name] = {};
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const m = await measureAt(cdp, w, h, css);
      // 从 hit 里取真实热区尺寸
      const hw = m.hit.map((x) => x.w), hh = m.hit.map((x) => x.h);
      const minPitch = m.geo.pitch.length ? Math.min(...m.geo.pitch) : null;
      result.runs[name][w] = {
        btnW: [...new Set(m.geo.buttons.map((b) => b.w))],
        btnH: [...new Set(m.geo.buttons.map((b) => b.h))],
        hotW: [Math.min(...hw), Math.max(...hw)],
        hotH: [Math.min(...hh), Math.max(...hh)],
        minPitchVertical: minPitch,
        // 热区高 >= 行间距 → 相邻按钮热区重叠
        overlapsNeighbor: minPitch !== null ? Math.max(...hh) > minPitch : null,
        rowH: [...new Set(m.geo.rows)].slice(0, 4),
        tbodyH: m.geo.tableH,
        pageOverflowX: m.geo.pageOverflowX,
        reach44: Math.min(...hw) >= 44 && Math.min(...hh) >= 44,
        reach24: Math.min(...hw) >= 24 && Math.min(...hh) >= 24,
      };
      if (name !== "base") await cdp.shot("touch-" + name + "-" + w + ".png");
    }
  }
  await cdp.shot("touch-base-390.png");
} finally {
  cdp.close();
  cdp.child?.kill("SIGKILL");
  // Chrome 还没退干净时 rm 会 ENOTEMPTY；清理失败不该吞掉测量结果
  try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
}

writeFileSync(path.join(OUT, "probe-touch.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(result.runs, null, 1));
