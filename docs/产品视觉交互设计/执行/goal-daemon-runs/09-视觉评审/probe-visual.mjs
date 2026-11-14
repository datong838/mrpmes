// probe-visual.mjs —— vd-003-f5 第 5/6 项的视觉评审量具。只测量、只截图，不改稿。
//
// 两件事：
//   第 5 项 .btn 39→44：变松了多少？有没有真的挤到布局？（量页高、行距、按钮间距、是否换行）
//   第 6 项 逐段五块按钮 59×18 → 44×44：.sec-head 那行高了 26px。能不能"要热区不要行高"？
//         候选做法：44 高热区 + margin-block:-13px，让溢出落在 14px 的内边距里，
//         行高回到原样，再用 elementFromPoint 证热区没被裁、没被别的东西盖住。
//
// 用法：node probe-visual.mjs --html <设计稿绝对路径> --out <输出目录>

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
const PROFILE = "/tmp/goald-vis-" + process.pid;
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
  // clip 必须给页面坐标（加 scrollY），并且要开 captureBeyondViewport。
  // 只给 clip 不开这个开关时，Chrome 按"视口坐标"裁 —— 首屏外的目标拍到全白。
  async shotClip(file, clip) {
    const r = await this.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: clip.scale || 2 },
    });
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
  await sleep(200);
}

const MEASURE = `
(function(){
  var R = function(n){ var r = n.getBoundingClientRect();
    return {w: Math.round(r.width*10)/10, h: Math.round(r.height*10)/10,
            x: Math.round(r.left), y: Math.round(r.top + window.scrollY)}; };

  // 文本实际占位的矩形（只用文字节点，不含按钮的 44 高盒子）。
  // 判断"标题和右侧提示是否还在一条线上"必须用这个，
  // 用 .hint 的盒子会被 44 高的按钮撑大，看起来永远居中。
  function textRect(root){
    if (!root) return null;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, best = null;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      var rg = document.createRange(); rg.selectNodeContents(n);
      var r = rg.getBoundingClientRect();
      if (!r.height) continue;
      if (!best || r.height > best.h) best = {x: r.left, y: r.top, w: r.width, h: r.height, bottom: r.bottom};
    }
    if (!best) return null;
    return {y: Math.round(best.y * 10)/10, h: Math.round(best.h*10)/10,
            bottom: Math.round(best.bottom*10)/10};
  }

  var heads = Array.prototype.slice.call(document.querySelectorAll(".sec-head")).map(function(h, i){
    var h2 = h.querySelector("h2");
    var btn = h.querySelector(".hint button");
    var hint = h.querySelector(".hint");
    var row = R(h);
    var tT = textRect(h2), tH = textRect(hint);
    return {
      i: i, rowH: row.h, y: row.y, x: row.x, w: row.w,
      h2H: h2 ? R(h2).h : null,
      btn: btn ? R(btn) : null,
      btnText: btn ? (btn.innerText||"").trim() : "",
      titleText: tT, hintText: tH,
      // 两条文字中心线的高差：0 = 齐平；正 = 右侧提示更低
      textCenterDelta: (tT && tH) ? Math.round(((tH.y + tH.h/2) - (tT.y + tT.h/2)) * 10)/10 : null,
      // 文字相对行的上/下留白，看"多出来的高度是不是堆在下面"
      titleTopGap: tT ? Math.round((tT.y - row.y) * 10)/10 : null,
      titleBottomGap: tT ? Math.round((row.y + row.h - tT.bottom) * 10)/10 : null
    };
  });

  // ── 第 5 项：.btn 的尺寸与间距（间距决定"看起来松不松"）──
  var btns = Array.prototype.slice.call(document.querySelectorAll(".btn"));
  var bs = btns.map(function(b){ return { r: R(b), label: (b.innerText||"").replace(/\\s+/g," ").trim().slice(0,18) }; });
  var heights = {};
  bs.forEach(function(b){ heights[b.r.h] = (heights[b.r.h]||0) + 1; });
  // 同一 .acts 容器内、相邻两行之间的净空隙
  var rowGaps = [];
  var acts = Array.prototype.slice.call(document.querySelectorAll(".acts"));
  acts.forEach(function(a){
    var kids = Array.prototype.slice.call(a.querySelectorAll(".btn")).map(R);
    for (var i = 1; i < kids.length; i++) {
      var prevBottom = kids[i-1].y + kids[i-1].h;
      var gap = kids[i].y - prevBottom;
      if (gap > 0.5) rowGaps.push(Math.round(gap*10)/10);   // 只记换行后的行距
    }
  });

  // ── 是否真的挤到卡片：按钮右边界 vs 容器右边界 ──
  var crowd = [];
  document.querySelectorAll(".acts").forEach(function(a){
    var ar = a.getBoundingClientRect();
    Array.prototype.slice.call(a.querySelectorAll(".btn")).forEach(function(b){
      var br = b.getBoundingClientRect();
      var slack = Math.round((ar.right - br.right)*10)/10;
      if (slack < 0) crowd.push({ label: (b.innerText||"").trim().slice(0,18), overflow: -slack });
    });
  });

  // ── .btn 变高之后，下面那段说明文字会不会被挤：按钮行底 → 下一个兄弟顶 ──
  var belowGap = null, acts0 = document.querySelector(".acts");
  if (acts0 && acts0.nextElementSibling) {
    var ab2 = acts0.getBoundingClientRect(), nb = acts0.nextElementSibling.getBoundingClientRect();
    belowGap = Math.round((nb.top - ab2.bottom) * 10)/10;
  }

  var doc = document.documentElement;
  return {
    viewport: window.innerWidth,
    pageH: Math.round(doc.scrollHeight),
    overflowX: doc.scrollWidth - doc.clientWidth,
    btnCount: bs.length,
    btnHeights: heights,
    btnRowGaps: rowGaps.length ? { n: rowGaps.length, min: Math.min.apply(null,rowGaps), max: Math.max.apply(null,rowGaps) } : null,
    btnCrowd: crowd,
    actsBelowGap: belowGap,
    heads: heads
  };
})()
`;

// 热区真命中测试：44 高热区若靠 margin-block 溢出，四角是否还能点到自己。
// 注意 elementFromPoint 只认视口坐标 —— 目标在首屏下方时一律返回 null（踩过），
// 必须先 scrollIntoView 再用 scroll 后的 rect。
const HIT = `
(function(){
  var res = [];
  document.querySelectorAll(".sec-head .hint button").forEach(function(b, i){
    b.scrollIntoView({block: "center", inline: "center"});
    var r = b.getBoundingClientRect();
    var pts = [
      ["左上", r.left + 2, r.top + 2],
      ["右上", r.right - 2, r.top + 2],
      ["左下", r.left + 2, r.bottom - 2],
      ["右下", r.right - 2, r.bottom - 2],
      ["中心", r.left + r.width/2, r.top + r.height/2],
      ["上溢1px", r.left + r.width/2, r.top - 1],
      ["下溢1px", r.left + r.width/2, r.bottom + 1]
    ];
    var row = {i: i, label: (b.innerText||"").trim(),
      rect: {w: Math.round(r.width*10)/10, h: Math.round(r.height*10)/10},
      inViewport: r.top >= 0 && r.bottom <= window.innerHeight, hits: []};
    pts.forEach(function(p){
      var el = document.elementFromPoint(p[1], p[2]);
      var self = el === b || (el && b.contains(el));
      row.hits.push(p[0] + "=" + (self ? "self" : (el ? el.tagName.toLowerCase() + "." + (el.className||"").toString().split(" ")[0] : "null")));
    });
    res.push(row);
    // 右下角内缩扫描：找"从第几个像素起才点得到自己"。
    // 2×2 的空白角如果是圆角造成的，扫描会给出确定的半径；
    // 如果是布局溢出，扫描会一直 miss 到很深处。
    var scan = [];
    [1,2,3,4,6,8,10,12].forEach(function(d){
      var el = document.elementFromPoint(r.right - d, r.bottom - d);
      scan.push(d + ":" + (el === b || (el && b.contains(el)) ? "hit" : "miss"));
    });
    row.cornerScan = scan.join(" ");
    row.radius = getComputedStyle(b).borderRadius;
  });
  window.scrollTo(0, 0);
  return res;
})()
`;

const VARIANTS = {
  // f3 时的状态：.btn 39 高、右侧是行内小字按钮（实测 47×18 / 1440）
  f3: ".btn{min-height:39px} .sec-head .hint button{margin-block:0;min-height:18px;min-width:0;padding:0}",
  // f4 交付时的状态：热区 44，但没做行高补偿
  f4: ".sec-head .hint button{margin-block:0}",
  // 现行文件：热区 44 + 负边距补偿（行高回到 f3 水平）
  now: "",
};

const result = { html: HTML, at: new Date().toISOString(), runs: {} };
const cdp = await launch();
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  for (const [vw, vh] of [[1440, 900], [768, 1024], [390, 844]]) {
    await navigate(cdp, fileUrl);
    result.runs[vw] = {};
    for (const [name, css] of Object.entries(VARIANTS)) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vw, height: vh, deviceScaleFactor: vw < 500 ? 3 : 1, mobile: vw < 500,
      });
      await sleep(200);
      await cdp.eval(`(() => { var s=document.getElementById('__v'); if(s) s.remove();
        if (!${JSON.stringify(css)}) return; var e=document.createElement('style'); e.id='__v';
        e.textContent=${JSON.stringify(css)}; document.head.appendChild(e); })()`);
      await sleep(150);
      const m = await cdp.eval(MEASURE);
      m.hit = await cdp.eval(HIT);
      result.runs[vw][name] = m;

      // 截图：第一个 .sec-head 整行（标题 + 右侧链接都要进画面，否则判不了对齐）
      const h0 = m.heads[0];
      if (h0 && h0.btn) {
        await cdp.shotClip(`head-${vw}-${name}.png`, {
          x: Math.max(0, h0.x), y: Math.max(0, h0.y - 10),
          width: Math.min(vw - Math.max(0, h0.x), h0.w || 600), height: h0.rowH + 20, scale: 2,
        });
      }
      // 截图：动作按钮区（.acts 第一个）
      const ab = await cdp.eval(`(function(){ var a=document.querySelector(".acts");
        if(!a) return null; var r=a.getBoundingClientRect();
        return {x:Math.round(r.left), y:Math.round(r.top+window.scrollY),
                w:Math.round(r.width), h:Math.round(r.height)}; })()`);
      if (ab) {
        await cdp.shotClip(`acts-${vw}-${name}.png`, {
          x: Math.max(0, ab.x - 12), y: Math.max(0, ab.y - 12),
          width: Math.min(vw, ab.w + 24), height: Math.min(420, ab.h + 24), scale: 2,
        });
      }
    }
  }
  // 最后一步：负边距会不会把 focus 描边挤出内边距（描边 2px + offset 1px = 3px）。
  // 光量 rect 看不出来 —— 描边是画出来的，不看图不算验过。
  // 注意：程序化 focus() 不触发 :focus-visible（实测描边不出现），
  // 必须用真实 Tab 键导航过去，否则截出来的"无描边"是假阴性。
  for (const [vw, vh] of [[1440, 900], [390, 844]]) {
    await navigate(cdp, fileUrl);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: vw, height: vh, deviceScaleFactor: 2, mobile: vw < 500 });
    await sleep(300);
    await cdp.eval("document.body.focus(); window.scrollTo(0,0);");
    let reached = false;
    for (let i = 0; i < 80; i++) {
      await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await sleep(25);
      const hit = await cdp.eval(`(function(){
        var a = document.activeElement;
        return !!(a && a.closest && a.closest(".sec-head")); })()`);
      if (hit) { reached = true; break; }
    }
    const box = await cdp.eval(`(function(){
      var b = document.activeElement;
      if (!b || !b.closest(".sec-head")) return null;
      b.scrollIntoView({block:"center"});
      var h = b.closest(".sec-head").getBoundingClientRect();
      return {x: h.left, y: h.top + window.scrollY, w: h.width, h: h.height,
              label: (b.innerText||"").trim(), isFocusVisible: b.matches(":focus-visible")};
    })()`);
    await sleep(200);
    if (box) {
      await cdp.shotClip(`focus-${vw}.png`, {
        x: Math.max(0, box.x + box.w - 260), y: Math.max(0, box.y - 10),
        width: 260, height: box.h + 20, scale: 3,
      });
    }
    result["focus" + vw] = { reached, box };
  }
} finally {
  cdp.close();
  try { cdp.child.kill(); } catch {}
}

writeFileSync(path.join(OUT, "probe-visual.json"), JSON.stringify(result, null, 2));

const fmt = (o) => Object.entries(o.btnHeights).map(([h, n]) => h + "px×" + n).join(" ");
for (const [vw, runs] of Object.entries(result.runs)) {
  console.log("\n== " + vw + " ==");
  for (const [name, m] of Object.entries(runs)) {
    const h0 = m.heads[0] || {};
    const hb = h0.btn || {};
    console.log(`  [${name}] 页高 ${m.pageH} | .btn ${m.btnCount} 个 高度分布 ${fmt(m)}
        | 行距 ${m.btnRowGaps ? m.btnRowGaps.min + "–" + m.btnRowGaps.max + "(" + m.btnRowGaps.n + "处)" : "单行无换行"}
        | 挤到容器 ${m.btnCrowd.length} 处 | 横向溢出 ${m.overflowX}`);
    console.log(`         sec-head[0] 行高 ${h0.rowH} / 标题高 ${h0.h2H} / 右侧按钮 ${hb.w}×${hb.h}
         | 文字中心高差 ${h0.textCenterDelta}px（0=齐平） | 标题上留白 ${h0.titleTopGap} 下留白 ${h0.titleBottomGap}`);
    if (m.hit && m.hit[0]) console.log(`         热区命中 ${m.hit[0].rect.w}×${m.hit[0].rect.h}: ${m.hit[0].hits.join("  ")}
         右下角扫描 ${m.hit[0].cornerScan}（圆角 ${m.hit[0].radius}）`);
  }
}
