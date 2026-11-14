// shot-table.mjs —— 只拍台账表格那一块，用来肉眼确认「看」按钮放大后没被裁/不居中。
// 用法：node shot-table.mjs --html <设计稿> --out <目录>

import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";

const argv = process.argv.slice(2);
const arg = (k, d = "") => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const HTML = arg("--html"), OUT = path.resolve(arg("--out", "out"));
const PORT = 9890 + Math.floor(Math.random() * 50);
mkdirSync(OUT, { recursive: true });
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = "/tmp/goald-shot-" + process.pid;
const fileUrl = "file://" + encodeURI(HTML);

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.waiters = new Map();
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.waiters.has(m.id)) {
        const { resolve, reject } = this.waiters.get(m.id);
        this.waiters.delete(m.id);
        m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => {
      this.waiters.set(id, { resolve: res, reject: rej });
      setTimeout(() => { if (this.waiters.has(id)) { this.waiters.delete(id); rej(new Error("timeout " + method)); } }, 30000);
    });
  }
  async eval(expr) {
    const r = await this.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
}

const child = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
  "--no-default-browser-check", "--disable-extensions", "--allow-file-access-from-files",
  "--user-data-dir=" + PROFILE, "--remote-debugging-port=" + PORT, "about:blank"],
  { stdio: ["ignore", "pipe", "pipe"] });

let list = null;
for (let i = 0; i < 60; i++) {
  await sleep(200);
  try { const r = await fetch("http://127.0.0.1:" + PORT + "/json/list"); list = await r.json(); if (list.some(t => t.type === "page")) break; } catch {}
}
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, { once: true }); ws.addEventListener("error", j, { once: true }); });
const cdp = new CDP(ws);
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Page.navigate", { url: fileUrl });
await sleep(900);

const info = {};
for (const w of [390, 1440]) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: w < 500 ? 3 : 1, mobile: w < 500 });
  await sleep(300);
  const box = await cdp.eval(`(() => {
    var t = document.querySelector(".table-scroll");
    if (!t) return null;
    window.scrollTo(0,0);
    var r = t.getBoundingClientRect();
    var btn = document.querySelector(".t-act button");
    var br = btn.getBoundingClientRect();
    var td = btn.closest("td").getBoundingClientRect();
    return {
      x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY),
      width: Math.round(r.width), height: Math.min(520, Math.round(r.height)),
      btnW: Math.round(br.width*10)/10, btnH: Math.round(br.height*10)/10,
      tdW: Math.round(td.width*10)/10,
      textClipped: btn.scrollWidth > btn.clientWidth + 1,
      btnBg: getComputedStyle(btn).backgroundColor,
      tableScrollW: Math.round(t.scrollWidth), tableClientW: Math.round(t.clientWidth)
    };
  })()`);
  info[w] = box;
  const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { ...box, scale: 1 } });
  writeFileSync(path.join(OUT, "table-" + w + ".png"), Buffer.from(shot.data, "base64"));
}
console.log(JSON.stringify(info, null, 1));
cdp.ws.close(); child.kill("SIGKILL");
try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
