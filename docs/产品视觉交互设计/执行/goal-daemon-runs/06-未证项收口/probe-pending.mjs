// probe-pending.mjs —— 收口 6 条未证点里"能自动化测"的那几条。
// 依赖：node >= 22（全局 WebSocket）、本机 Google Chrome。零第三方依赖。
//
// 用法：node probe-pending.mjs --html <设计稿绝对路径> --out <输出目录>
//
// 覆盖：
//   A 对比度全节点扫描（不是 8 个代表位置）
//   B 56 个工作区装进单页会怎样（克隆真实段条节点到 56，用真实 CSS 量）
//   C 触摸：模拟真机点击 + 触摸目标尺寸
//   D 无障碍树：真实 AX tree（屏幕阅读器读的就是这棵树）
// 不覆盖：真人走查、VoiceOver 实际朗读、真机与其余 5 端、真实 ACL。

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
const PORT = 9600 + Math.floor(Math.random() * 200);
if (!HTML) { console.error("缺 --html"); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = `/tmp/goald-probe-${process.pid}`;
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
    `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });

  let list = null;
  for (let i = 0; i < 60; i++) {
    await sleep(200);
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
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

// 页面里用的工具：WCAG 相对亮度、对比度、有效背景
const HELPERS = `
window.__c = (function(){
  function norm(c){ const m = c.match(/[\\d.]+/g); return m ? m.map(Number) : [0,0,0,0]; }
  function lum(rgb){
    const f = (v) => { v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); };
    return 0.2126*f(rgb[0]) + 0.7152*f(rgb[1]) + 0.0722*f(rgb[2]);
  }
  function blend(top, bot){
    const a = top[3] === undefined ? 1 : top[3];
    return [0,1,2].map(i => Math.round(top[i]*a + bot[i]*(1-a)).valueOf()).concat(1);
  }
  function effBg(el){
    let cur = el, acc = null;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      const bg = norm(cs.backgroundColor);
      const a = bg.length > 3 ? bg[3] : 1;
      if (a > 0) { acc = acc ? blend(acc.concat(a), bg) : bg; if (a >= 1) return bg; }
      cur = cur.parentElement;
    }
    return [255,255,255,1];
  }
  function ratio(fg, bg){
    const L1 = lum(fg), L2 = lum(bg);
    return (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
  }
  function path(el){
    const bits = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && bits.length < 4) {
      let s = cur.tagName.toLowerCase();
      if (cur.id) s += "#" + cur.id;
      else if (cur.className && typeof cur.className === "string") s += "." + cur.className.trim().split(/\\s+/).slice(0,2).join(".");
      bits.unshift(s);
      cur = cur.parentElement;
    }
    return bits.join(">");
  }
  return { norm, lum, effBg, ratio, path, blend };
})();
true;
`;

// ---------------------------------------------------------------- A 全节点对比度
async function scanContrast(cdp) {
  return cdp.eval(`(() => {
    const { norm, effBg, ratio, path } = window.__c;
    const out = [];
    const all = document.querySelectorAll("*");
    for (const el of all) {
      // 只测"直接含可见文本"的元素，避免把容器重复计数
      let hasText = false;
      for (const n of el.childNodes) {
        if (n.nodeType === 3 && n.textContent.trim().length) { hasText = true; break; }
      }
      if (!hasText) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const fg = norm(cs.color);
      const bg = effBg(el);
      const px = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = px >= 24 || (px >= 18.66 && bold);
      const need = large ? 3 : 4.5;
      const rt = ratio(fg, bg);
      out.push({
        sel: path(el),
        cls: (typeof el.className === "string" ? el.className : "").slice(0, 40),
        text: el.textContent.trim().slice(0, 28),
        fg: cs.color,
        bg: "rgb(" + bg[0] + "," + bg[1] + "," + bg[2] + ")",
        ratio: Math.round(rt * 100) / 100,
        px, need: need,
        pass: rt >= need,
      });
    }
    return out;
  })()`);
}

// ---------------------------------------------------------------- B 56 个工作区
async function probe56(cdp, widths) {
  await navigate(cdp, fileUrl);
  const res = [];
  for (const w of widths) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    await sleep(180);
    const r = await cdp.eval(`(() => {
      const bar = document.querySelector(".route-scroll") || document.querySelector("#route");
      if (!bar) return { error: "找不到段条容器" };
      const wrap = bar.querySelector(".steps") || bar;
      const steps = [...wrap.querySelectorAll(".step")];
      const base = steps.length;
      // 克隆真实节点到 56 个：不改文件、不改 CSS，量的就是真实布局
      const proto = steps[steps.length - 1];
      for (let i = base + 1; i <= 56; i++) {
        const c = proto.cloneNode(true);
        c.dataset.no = String(i);
        const nm = c.querySelector(".step-name");
        if (nm) nm.textContent = "工作区 " + i;
        wrap.appendChild(c);
      }
      const after = wrap.querySelectorAll(".step").length;
      const stepW = steps[0] ? steps[0].getBoundingClientRect().width : 0;
      const visible = Math.max(1, Math.floor(bar.clientWidth / (stepW || 1)));
      const wrapCs = getComputedStyle(wrap);
      const first = wrap.querySelector(".step");
      const fr = first ? first.getBoundingClientRect() : { width: 0, height: 0 };
      const fname = first ? first.querySelector(".step-name") : null;
      const nameOverflow = fname ? fname.scrollWidth > fname.clientWidth + 1 : null;
      return {
        base, after,
        barClient: Math.round(bar.clientWidth),
        barScroll: Math.round(bar.scrollWidth),
        screens: Math.round((bar.scrollWidth / Math.max(1, bar.clientWidth)) * 10) / 10,
        stepW: Math.round(stepW * 10) / 10,
        visiblePerScreen: visible,
        pageOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        canScroll: getComputedStyle(bar).overflowX,
        // 关键：56 段到底是"横向滚动"还是"被压扁/换行"
        flexWrap: wrapCs.flexWrap,
        stepAfterW: Math.round(fr.width * 10) / 10,
        stepAfterH: Math.round(fr.height * 10) / 10,
        barH: Math.round(bar.getBoundingClientRect().height),
        nameClipped: nameOverflow,
        stepShrunk: Math.round(fr.width * 10) / 10 < Math.round(stepW * 10) / 10 - 1,
      };
    })()`);
    r.width = w;
    res.push(r);
    await cdp.shot(`56-stages-${w}.png`);
    await navigate(cdp, fileUrl); // 还原
  }
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  return res;
}

// ---------------------------------------------------------------- C 触摸
async function probeTouch(cdp) {
  await navigate(cdp, fileUrl);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await sleep(250);

  // 触摸目标尺寸（Apple HIG 44pt / Material 48dp）
  const targets = await cdp.eval(`(() => {
    const nodes = [...document.querySelectorAll("button, a, [role=button], .step")];
    return nodes.map(el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || r.width < 1) return null;
      return {
        label: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 18),
        w: Math.round(r.width), h: Math.round(r.height),
        ok44: r.width >= 44 && r.height >= 44,
        ok24: r.width >= 24 && r.height >= 24,
      };
    }).filter(Boolean);
  })()`);

  // 真发触摸事件点开第 3 段，看抽屉开不开
  const box = await cdp.eval(`(() => {
    const s = document.querySelector('#route .step[data-no="3"]') || document.querySelector('.step');
    if (!s) return null;
    const r = s.getBoundingClientRect();
    return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) };
  })()`);

  let opened = null;
  if (box) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x, y: box.y }] });
    await sleep(60);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await sleep(400);
    opened = await cdp.eval(`!document.getElementById("layer").hidden`);
  }
  await cdp.shot("touch-390-drawer.png");

  // 触摸滚动段条
  const scrolled = await cdp.eval(`(() => {
    const bar = document.querySelector(".route-scroll");
    if (!bar) return null;
    const before = bar.scrollLeft;
    bar.scrollLeft = 200;
    return { before, after: bar.scrollLeft, scrollable: bar.scrollWidth > bar.clientWidth };
  })()`);

  await cdp.send("Emulation.clearDeviceMetricsOverride");
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false });
  return { targets, tapOpenedDrawer: opened, scroll: scrolled };
}

// ---------------------------------------------------------------- D 无障碍树
async function probeAX(cdp) {
  await navigate(cdp, fileUrl);
  await cdp.send("Accessibility.enable");
  async function tree() {
    const r = await cdp.send("Accessibility.getFullAXTree", {});
    return r.nodes;
  }
  const base = await tree();
  const roles = {};
  for (const n of base) {
    const role = n.role?.value || "?";
    roles[role] = (roles[role] || 0) + 1;
  }
  const interactive = new Set(["button", "link", "tab", "textbox", "checkbox", "combobox", "slider"]);
  const unnamed = base
    .filter((n) => interactive.has(n.role?.value) && !(n.name?.value || "").trim())
    .map((n) => n.role?.value);

  // 打开抽屉，看对话框语义
  await cdp.eval(`document.querySelector('#route .step[data-no="5"]')?.click()`);
  await sleep(400);
  const withDialog = await tree();
  const dialogs = withDialog.filter((n) => n.role?.value === "dialog");
  const dialogInfo = dialogs.map((d) => ({
    name: (d.name?.value || "").trim(),
    modal: (d.properties || []).find((p) => p.name === "modal")?.value?.value ?? null,
  }));

  // 焦点是否真的移进对话框
  const focusInDialog = await cdp.eval(`(() => {
    const layer = document.getElementById("layer");
    return !layer.hidden && layer.contains(document.activeElement);
  })()`);

  return { totalNodes: base.length, roles, unnamedInteractive: unnamed, dialogInfo, focusInDialog };
}

// ---------------------------------------------------------------- 主流程
const cdp = await launch();
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("DOM.enable");

  await navigate(cdp, fileUrl);
  await cdp.eval(HELPERS);

  const contrast = await scanContrast(cdp);
  await cdp.eval(HELPERS);
  const s56 = await probe56(cdp, [1440, 1080, 768]);
  await cdp.eval(HELPERS);
  const touch = await probeTouch(cdp);
  const ax = await probeAX(cdp);

  const fails = contrast.filter((c) => !c.pass);
  const result = {
    meta: { html: HTML, at: new Date().toISOString() },
    contrast: {
      scanned: contrast.length,
      fails: fails.length,
      worst: contrast.slice().sort((a, b) => a.ratio - b.ratio).slice(0, 6),
      failList: fails,
    },
    stages56: s56,
    touch,
    ax,
    errors: cdp.events
      .filter((e) => e.method === "Runtime.exceptionThrown" || e.method === "Log.entryAdded")
      .map((e) => e.method === "Runtime.exceptionThrown"
        ? e.params.exceptionDetails?.text
        : `${e.params.entry.level}: ${e.params.entry.text}`),
  };
  writeFileSync(path.join(OUT, "probe-pending.json"), JSON.stringify(result, null, 2), "utf8");
  console.log(JSON.stringify(result, null, 2));
} finally {
  cdp.close();
  cdp.child?.kill("SIGKILL");
  rmSync(PROFILE, { recursive: true, force: true });
}
