// run-regression.mjs — 用 Chrome DevTools Protocol 实测设计稿，不装任何依赖。
// 依赖：node >= 22（全局 WebSocket）、本机 Google Chrome。
//
// 用法：
//   node run-regression.mjs --html <绝对路径> --out <结果目录> [--tag before|after]
//
// 输出：out/<tag>.json（全部测量值）+ out/<tag>-*.png（窄屏与关键态截图）
// 设计原则：只测量，不改页面；每一项都给出可复算的数字或布尔，不写"看起来正常"。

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
const OUT = path.resolve(arg("--out"));
const TAG = arg("--tag", "run");
const PORT = 9333 + Math.floor(Math.random() * 200);

if (!HTML) {
  console.error("缺 --html");
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = `/tmp/goald-cdp-${process.pid}`;
const fileUrl = "file://" + encodeURI(HTML);

// ---------------------------------------------------------------- CDP 最小实现
class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.waiters = new Map();
    this.events = [];
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.waiters.has(msg.id)) {
        const { resolve, reject } = this.waiters.get(msg.id);
        this.waiters.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.waiters.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.waiters.has(id)) {
          this.waiters.delete(id);
          reject(new Error(`timeout ${method}`));
        }
      }, 30000);
    });
  }
  async eval(expr) {
    const r = await this.send("Runtime.evaluate", {
      expression: expr,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (r.exceptionDetails) {
      throw new Error("页面求值异常：" + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    }
    return r.result.value;
  }
  async shot(file) {
    const r = await this.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(path.join(OUT, file), Buffer.from(r.data, "base64"));
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function launch() {
  const child = spawn(CHROME, [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--allow-file-access-from-files",
    `--user-data-dir=${PROFILE}`,
    `--remote-debugging-port=${PORT}`,
    "about:blank",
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
  const target = list.find((t) => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });
  const cdp = new CDP(ws);
  cdp.child = child;
  return cdp;
}

// ---------------------------------------------------------------- 工具
async function navigate(cdp, url) {
  const loaded = new Promise((resolve) => {
    const t = setInterval(() => {
      const i = cdp.events.findIndex((e) => e.method === "Page.loadEventFired");
      if (i >= 0) {
        cdp.events.splice(i, 1);
        clearInterval(t);
        resolve();
      }
    }, 30);
    setTimeout(() => { clearInterval(t); resolve(); }, 8000);
  });
  await cdp.send("Page.navigate", { url });
  await loaded;
  await sleep(120);
}

function errs(cdp) {
  const out = [];
  for (const e of cdp.events) {
    if (e.method === "Runtime.exceptionThrown") {
      out.push({ kind: "exception", text: e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text });
    }
    if (e.method === "Log.entryAdded" && ["error", "warning"].includes(e.params.entry.level)) {
      out.push({ kind: "console." + e.params.entry.level, text: e.params.entry.text });
    }
  }
  return out;
}
const clearErrs = (cdp) => (cdp.events = cdp.events.filter((e) => e.method !== "Runtime.exceptionThrown" && e.method !== "Log.entryAdded"));

async function click(cdp, selector) {
  return cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return { ok:false, why:"no element" };
    const t0 = performance.now();
    el.click();
    return { ok:true, ms: +(performance.now() - t0).toFixed(2) };
  })()`);
}

// 焦点遍历：按 N 次 Tab，看焦点有没有跑出对话框
async function focusEscape(cdp, tabs = 24) {
  for (let i = 0; i < tabs; i++) {
    await cdp.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  }
  return cdp.eval(`(() => {
    const a = document.activeElement;
    const d = document.querySelector('#layer:not([hidden])') || document.querySelector('#permView:not([hidden])');
    if (!d) return { open:false };
    return { open:true, escaped: !d.contains(a), where: a ? (a.id || a.tagName) : "null" };
  })()`);
}

// 对比度：取元素有效背景（向上找第一个不透明背景），算 WCAG 比值
const CONTRAST_FN = `
window.__contrast = function(sel){
  const parse = (c) => {
    const m = c.match(/rgba?\\(([^)]+)\\)/); if(!m) return null;
    const p = m[1].split(",").map(x=>parseFloat(x));
    return { r:p[0], g:p[1], b:p[2], a:p.length>3?p[3]:1 };
  };
  const lum = (c) => {
    const f = (v) => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055,2.4); };
    return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);
  };
  const blend = (top, bot) => ({
    r: top.r*top.a + bot.r*(1-top.a),
    g: top.g*top.a + bot.g*(1-top.a),
    b: top.b*top.a + bot.b*(1-top.a), a:1
  });
  const effBg = (el) => {
    let cur = el, stack = [];
    while (cur && cur !== document.documentElement) {
      const bg = parse(getComputedStyle(cur).backgroundColor);
      if (bg && bg.a > 0) { stack.push(bg); if (bg.a === 1) break; }
      cur = cur.parentElement;
    }
    let base = { r:255, g:255, b:255, a:1 };
    for (let i = stack.length-1; i >= 0; i--) base = blend(stack[i], base);
    return base;
  };
  const el = document.querySelector(sel); if (!el) return null;
  const cs = getComputedStyle(el);
  const fg0 = parse(cs.color); const bg = effBg(el);
  const fg = fg0.a < 1 ? blend(fg0, bg) : fg0;
  const L1 = lum(fg), L2 = lum(bg);
  const ratio = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
  const px = parseFloat(cs.fontSize), bold = (parseInt(cs.fontWeight)||400) >= 700;
  const large = px >= 24 || (px >= 18.66 && bold);
  return { ratio:+ratio.toFixed(2), px, bold, large, need: large?3:4.5 };
}`;

// ---------------------------------------------------------------- 主流程
const result = { tag: TAG, html: HTML, at: new Date().toISOString(), sections: {} };

const cdp = await launch();
try {
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("DOM.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1024, deviceScaleFactor: 1, mobile: false });

  // ---------- A. 静态与首屏 ----------
  clearErrs(cdp);
  await navigate(cdp, fileUrl);
  result.sections.static = await cdp.eval(`(() => ({
    title: document.title,
    lang: document.documentElement.lang || "(缺失)",
    nodes: document.querySelectorAll("*").length,
    buttons: document.querySelectorAll("button").length,
    internalHashLinks: document.querySelectorAll('a[href^="#"]').length,
    externalRefs: [...document.querySelectorAll('[src],[href]')].filter(e=>{
      const v = e.getAttribute("src")||e.getAttribute("href")||"";
      return /^(https?:)?\\/\\//.test(v);
    }).length,
    scripts: document.querySelectorAll("script[src]").length,
    h1: document.querySelectorAll("h1").length,
    routeSteps: document.querySelectorAll("#route .step").length,
    tableRows: document.querySelectorAll("#tbody tr").length,
    permTabsBeforeOpen: document.querySelectorAll("#pvTabs [role=tab]").length,
    htmlBytes: performance.getEntriesByType("navigation")[0] ? null : null
  }))()`);
  result.sections.static.loadMs = await cdp.eval(
    `(() => { const n = performance.getEntriesByType("navigation")[0]; return n ? +(n.loadEventEnd - n.startTime).toFixed(1) : null; })()`
  );
  result.sections.static.domContentLoadedMs = await cdp.eval(
    `(() => { const n = performance.getEntriesByType("navigation")[0]; return n ? +(n.domContentLoadedEventEnd - n.startTime).toFixed(1) : null; })()`
  );

  // ---------- B. 交互回归 ----------
  const inter = { steps: [], opens: 0, fails: [] };

  for (let no = 1; no <= 12; no++) {
    const c = await click(cdp, `#route .step[data-no="${no}"]`);
    const st = await cdp.eval(`(() => {
      const l = document.getElementById("layer");
      return {
        visible: !l.hidden,
        eyebrow: document.getElementById("drawerEyebrow").textContent.trim(),
        title: document.getElementById("drawerTitle").textContent.trim(),
        blocks: document.querySelectorAll("#drawerBody .blk").length,
        fields: document.querySelectorAll("#drawerBody dt").length,
        acts: document.querySelectorAll("#drawerBody .blk:nth-child(3) li").length
      };
    })()`);
    inter.steps.push({ no, clickMs: c.ms, ...st, ok: st.visible && st.eyebrow.startsWith("第 " + no + " 段") });
    if (!inter.steps.at(-1).ok) inter.fails.push(`段${no} 抽屉未正确打开：${JSON.stringify(st)}`);
    inter.opens++;
  }

  // 抽屉内 prev/next 环绕
  const prevWrap = await cdp.eval(`(() => {
    const b = document.getElementById("drawerPrev"), n = document.getElementById("drawerNext");
    const e = () => document.getElementById("drawerEyebrow").textContent.trim();
    const t0 = performance.now();
    for (let i=0;i<12;i++) b.click();
    const afterPrev = e();
    for (let i=0;i<12;i++) n.click();
    const afterNext = e();
    return { afterPrev, afterNext, wrapMs:+(performance.now()-t0).toFixed(2) };
  })()`);
  inter.prevNext = prevWrap;

  // Esc 关闭 + 焦点归还
  const escClose = await cdp.eval(`(() => {
    const l = document.getElementById("layer");
    const opener = document.getElementById("openCurrent");
    opener.click();
    const before = !l.hidden;
    document.dispatchEvent(new KeyboardEvent("keydown", { key:"Escape", bubbles:true }));
    const after = l.hidden;
    return { opened: before, closedByEsc: after, focusReturned: document.activeElement === opener };
  })()`);
  inter.escClose = escClose;
  if (!escClose.closedByEsc) inter.fails.push("Esc 未关闭抽屉");

  // 台账行 / 三卡 / 展开 / 当前段 / 撤权屏
  const otherEntries = await cdp.eval(`(() => {
    const out = {};
    const eyebrow = () => document.getElementById("drawerEyebrow").textContent.trim();
    const closeIt = () => document.getElementById("closeDrawer").click();
    document.querySelector('#tbody tr[data-no="4"] button[data-no]').click();
    out.rowClick = eyebrow(); closeIt();
    document.querySelector('#route .step[data-no="1"]').click(); closeIt();
    document.querySelector('.tri-card[data-goto="8"]').click(); out.tri8 = eyebrow(); closeIt();
    document.getElementById("openCurrent").click(); out.openCurrent = eyebrow(); closeIt();
    document.getElementById("expandAll").click(); out.expandAll = eyebrow(); closeIt();
    const t0 = performance.now();
    document.getElementById("btnPerm").click();
    out.permOpen = !document.getElementById("permView").hidden;
    out.permTabs = document.querySelectorAll("#pvTabs [role=tab]").length;
    const tabTitles = [];
    document.querySelectorAll("#pvTabs [role=tab]").forEach(b => { b.click(); tabTitles.push(document.querySelector("#pvBody .lead").textContent.trim()); });
    out.permLeads = tabTitles;
    out.permSegCells = document.querySelectorAll("#pvBody .pv-seg i").length;
    out.permMs = +(performance.now()-t0).toFixed(2);
    document.getElementById("pvClose").click();
    out.permClosed = document.getElementById("permView").hidden;
    return out;
  })()`);
  inter.otherEntries = otherEntries;
  for (const [k, v] of [["台账行", otherEntries.rowClick], ["三卡8", otherEntries.tri8], ["当前段", otherEntries.openCurrent]]) {
    if (!v || !/^第 /.test(v)) inter.fails.push(`${k} 入口未打开抽屉：${v}`);
  }
  if (!otherEntries.permOpen || !otherEntries.permClosed) inter.fails.push("撤权屏开/关异常");
  if (otherEntries.permTabs !== 4) inter.fails.push(`撤权屏 tab 数 ${otherEntries.permTabs} != 4`);

  // ---------- C. 无障碍 ----------
  await navigate(cdp, fileUrl);
  const a11y = {};
  a11y.unnamedButtons = await cdp.eval(`(() => {
    const bad = [];
    document.querySelectorAll("button").forEach(b => {
      const name = (b.getAttribute("aria-label") || b.textContent || "").trim();
      if (!name) bad.push(b.outerHTML.slice(0, 90));
    });
    return bad;
  })()`);
  a11y.dialogSemantics = await cdp.eval(`(() => {
    const l = document.getElementById("layer");
    return { role: l.querySelector('[role=dialog]') !== null, ariaModal: l.querySelector('[aria-modal]') !== null,
             labelled: l.querySelector('[aria-labelledby]') !== null, hiddenWhenClosed: l.hidden };
  })()`);

  // 焦点陷阱
  await cdp.eval(`document.querySelector('#route .step[data-no="3"]').click()`);
  a11y.focusTrap = await focusEscape(cdp, 24);
  await cdp.eval(`document.getElementById("closeDrawer").click()`);

  // 撤权屏的 tab 语义
  await cdp.eval(`document.getElementById("btnPerm").click()`);
  a11y.tabs = await cdp.eval(`(() => ({
    tablist: document.querySelectorAll('[role=tablist]').length,
    tabs: document.querySelectorAll('[role=tab]').length,
    ariaSelected: document.querySelectorAll('[role=tab][aria-selected]').length,
    ariaControls: document.querySelectorAll('[role=tab][aria-controls]').length,
    tabpanel: document.querySelectorAll('[role=tabpanel]').length,
    kbdHint: /键盘|方向键|←|→/.test(document.querySelector("#pvTabs").textContent)
  }))()`);
  a11y.focusTrapPerm = await focusEscape(cdp, 24);
  await cdp.eval(`document.getElementById("pvClose").click()`);

  // 对比度（正文/小字/警示/成功/禁用）
  await cdp.eval(CONTRAST_FN);
  await cdp.eval(`document.querySelector('#route .step[data-no="9"]').click()`);
  a11y.contrast = await cdp.eval(`(() => {
    const sels = [
      ["页面正文", "body"],
      ["段条-未开始", "#route .step[data-state=todo] .step-name"],
      ["段条-阻断", "#route .step[data-state=blocked] .step-name"],
      ["抽屉小字", "#drawerBody p[style*='12px']"],
      ["抽屉字段值", "#drawerBody dd"],
      ["抽屉键名", "#drawerBody dt"],
      ["台账次要行", "#tbody .t-obj small"],
      ["状态标签-未知", "#tbody tr[data-state=unknown] .tag"]
    ];
    const out = [];
    for (const [name, sel] of sels) {
      const r = window.__contrast(sel);
      out.push({ name, sel, ...(r || { ratio: null }) });
    }
    return out;
  })()`);
  await cdp.eval(`document.getElementById("closeDrawer").click()`);

  // ---------- D. 窄屏 ----------
  const narrow = [];
  for (const w of [1440, 1080, 1024, 900, 768]) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    await sleep(150);
    const m = await cdp.eval(`(() => {
      const de = document.documentElement;
      const over = [];
      document.querySelectorAll("body *").forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > de.clientWidth + 1) over.push((el.id || el.className || el.tagName) + "@" + Math.round(r.right));
      });
      const tb = document.querySelector(".table-wrap") || document.querySelector("table");
      return {
        win: window.innerWidth,
        scrollW: de.scrollWidth,
        horizontalOverflow: de.scrollWidth > de.clientWidth + 1,
        overflowBy: de.scrollWidth - de.clientWidth,
        offenders: over.slice(0, 6),
        tableOverflow: tb ? tb.scrollWidth > tb.clientWidth + 1 : null
      };
    })()`);
    // 窄屏下打开抽屉，看是否可用
    await cdp.eval(`document.querySelector('#route .step[data-no="4"]').click()`);
    const dm = await cdp.eval(`(() => {
      const d = document.querySelector("#layer .drawer");
      const r = d.getBoundingClientRect();
      return { w: Math.round(r.width), fits: r.width <= window.innerWidth, scrollable: d.scrollHeight > d.clientHeight };
    })()`);
    await cdp.shot(`${TAG}-w${w}-drawer.png`);
    await cdp.eval(`document.getElementById("closeDrawer").click()`);
    narrow.push({ width: w, ...m, drawer: dm });
  }
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1024, deviceScaleFactor: 1, mobile: false });
  await sleep(120);

  // ---------- E. 深链 / 刷新 / 后退 ----------
  const deep = {};
  await navigate(cdp, fileUrl + "#stage=10");
  deep.openByUrl = await cdp.eval(`!document.getElementById("layer").hidden`);
  deep.eyebrowByUrl = await cdp.eval(`document.getElementById("drawerEyebrow").textContent.trim()`);
  deep.hashWhenOpenedByUrl = await cdp.eval(`location.hash`);
  await cdp.eval(`document.querySelector('#route .step[data-no="5"]').click()`);
  deep.hashAfterClick = await cdp.eval(`location.hash`);
  deep.eyebrowAfterClick = await cdp.eval(`document.getElementById("drawerEyebrow").textContent.trim()`);
  await cdp.eval(`history.back()`);
  await sleep(350);
  deep.backToPrev = {
    hash: await cdp.eval(`location.hash`),
    eyebrow: await cdp.eval(`document.getElementById("drawerEyebrow").textContent.trim()`),
    drawerOpen: await cdp.eval(`!document.getElementById("layer").hidden`),
  };
  // 刷新保持
  await navigate(cdp, fileUrl + "#stage=7");
  await cdp.send("Page.reload", { ignoreCache: false });
  await sleep(500);
  deep.afterReload = {
    hash: await cdp.eval(`location.hash`),
    drawerOpen: await cdp.eval(`!document.getElementById("layer").hidden`),
    eyebrow: await cdp.eval(`document.getElementById("drawerEyebrow").textContent.trim()`),
  };
  // 不带 hash 重新打开（新会话/分享链接退化情形）
  await navigate(cdp, fileUrl);
  deep.freshOpen = {
    hash: await cdp.eval(`location.hash`),
    drawerOpen: await cdp.eval(`!document.getElementById("layer").hidden`),
  };

  // ---------- D2. 段条横向承载力 ----------
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 768, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(120);
  result.sections.routeScroll = await cdp.eval(`(() => {
    const s = document.querySelector(".route-scroll");
    if (!s) return { found: false };
    return { found: true, clientW: s.clientWidth, scrollW: s.scrollWidth, needsScroll: s.scrollWidth > s.clientWidth + 1,
             stepsVisible: Math.round(s.clientWidth / 96) };
  })()`);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1024, deviceScaleFactor: 1, mobile: false });

  // ---------- F. 来源标注与写界（"已办"真实性 / 写界拦截的原型层可证部分）----------
  await navigate(cdp, fileUrl);
  result.sections.provenance = await cdp.eval(`(() => {
    const out = { perStage: [], submitControls: 0, cmds: 0, synthetic: 0, unbound: 0 };
    for (let no = 1; no <= 12; no++) {
      document.querySelector('#route .step[data-no="' + no + '"]').click();
      const lis = [...document.querySelectorAll("#drawerBody [data-cmd]")];
      const syn = lis.filter(l => l.dataset.provenance === "synthetic").length;
      // 写界：声明了命令码的位置上，有没有可提交控件（button/input/a[href]）
      const ctl = lis.reduce((n, l) => n + l.querySelectorAll("button,input,select,textarea,a[href]").length, 0);
      const note = document.querySelector("#drawerBody .prov-note");
      out.perStage.push({ no, acts: lis.length, synthetic: syn, submitControls: ctl, hasNote: !!note });
      out.cmds += lis.length; out.synthetic += syn; out.submitControls += ctl;
      out.unbound += lis.length - syn;
      document.getElementById("closeDrawer").click();
    }
    return out;
  })()`);
  result.sections.provenance.declarationVisible = await cdp.eval(
    `document.querySelectorAll(".prov-note").length > 0`
  );

  // ---------- G. tabs 键盘与面板关联 ----------
  await cdp.eval(`document.getElementById("btnPerm").click()`);
  result.sections.tabsKbd = await cdp.eval(`(() => {
    const before = document.querySelector("#pvBody .lead").textContent.trim();
    const t = document.getElementById("pvtab0");
    t.focus();
    t.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    const after = document.querySelector("#pvBody .lead").textContent.trim();
    const sel = document.querySelector('[role=tab][aria-selected="true"]').id;
    return { before: before.slice(0, 12), afterRight: after.slice(0, 12), changed: before !== after,
             selectedAfter: sel, labelledBy: document.getElementById("pvBody").getAttribute("aria-labelledby") };
  })()`);
  await cdp.eval(`document.getElementById("pvClose").click()`);

  // ---------- E2. 未知/越界/畸形 hash 的安全返回（对齐多页 task 键的统一安全返回规则）----------
  const hashSafety = [];
  for (const h of ["#stage=99", "#stage=abc", "#stage=", "#stage=-1", "#nonsense", "#stage=10&task=SO-20261031-0007"]) {
    await navigate(cdp, fileUrl + h);
    const r = await cdp.eval(`(() => ({
      hash: location.hash,
      drawerOpen: !document.getElementById("layer").hidden,
      eyebrow: document.getElementById("drawerEyebrow").textContent.trim(),
      echoesRawInput: (document.body.innerText || "").includes(${JSON.stringify(h)})
    }))()`);
    hashSafety.push({ input: h, ...r });
    await cdp.eval(`document.getElementById("layer").hidden = true`);
  }
  result.sections.hashSafety = hashSafety;

  // ---------- 汇总 ----------
  result.sections.interaction = inter;
  result.sections.a11y = a11y;
  result.sections.narrow = narrow;
  result.sections.deepLink = deep;
  result.sections.errors = errs(cdp);

  await navigate(cdp, fileUrl);
  await cdp.shot(`${TAG}-1440-full.png`);
} finally {
  // 先落盘再收尾：早先把写文件放在 finally 之后，清理一旦抛 ENOTEMPTY 就整轮白跑
  writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(result, null, 2), "utf8");
  cdp.close();
  cdp.child?.kill("SIGKILL");
  await sleep(300);
  try {
    rmSync(PROFILE, { recursive: true, force: true, maxRetries: 3 });
  } catch {
    /* Chrome 还在写缓存，留下临时目录不影响测量结果 */
  }
}

console.log(JSON.stringify(result, null, 2));
