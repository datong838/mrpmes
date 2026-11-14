// probe-multipage.mjs — 只测「多页 + 不透明 task 键」载体的路由特性，不评价其内容。
// 目标：让单页稿与它能在同一组可测维度上对比（深链 / 键保持 / 未知与重复键 / 后退）。
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8791/index.html";
const OUT = path.resolve(process.argv[3] || "out");
const PORT = 9601;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = `/tmp/goald-mp-${process.pid}`;
mkdirSync(OUT, { recursive: true });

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
      setTimeout(() => { if (this.waiters.delete(id)) reject(new Error("timeout " + method)); }, 20000);
    });
  }
  async eval(expression) {
    const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return { __error: r.exceptionDetails.exception?.description || r.exceptionDetails.text };
    return r.result.value;
  }
}

const child = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run",
  `--user-data-dir=${PROFILE}`, `--remote-debugging-port=${PORT}`, "about:blank"], { stdio: "ignore" });

let list;
for (let i = 0; i < 60; i++) {
  await sleep(200);
  try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.some(t => t.type === "page")) break; } catch {}
}
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
const cdp = new CDP(ws);
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
await cdp.send("Log.enable");
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1024, deviceScaleFactor: 1, mobile: false });

async function go(url, wait = 1200) {
  await cdp.send("Page.navigate", { url });
  await sleep(wait);
}
const snap = () => cdp.eval(`(() => ({
  hash: location.hash,
  path: location.pathname,
  title: document.title,
  textLen: (document.body.innerText || "").length,
  nodes: document.querySelectorAll("*").length,
  hasRecoveryText: /恢复|reopen|PLN04/i.test(document.body.innerText || ""),
  bodyHead: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 120)
}))()`);

const out = { base: BASE, at: new Date().toISOString(), steps: {} };

await go(BASE + "#task-route?task=recovery-five");
out.steps.knownKey = await snap();

await go(BASE + "#task-route?task=__no_such_task__");
out.steps.unknownKey = await snap();

await go(BASE + "#task-route?task=recovery-five&task=recovery-five");
out.steps.duplicateKey = await snap();

await go(BASE + "#task-route");
out.steps.noKey = await snap();

await go(BASE + "#task-route?task=recovery-five");
await cdp.eval(`history.back()`); await sleep(900);
out.steps.backFromKey = await snap();

// 键是否跟着后续导航走（B 载体的固有传播成本）
await go(BASE + "#recovery-scheduling?task=recovery-five");
out.steps.nextPageWithKey = await snap();
await go(BASE + "#recovery-scheduling");
out.steps.nextPageNoKey = await snap();

out.errors = cdp.events.filter(e => e.method === "Runtime.exceptionThrown").map(e => e.params.exceptionDetails?.exception?.description || "exception");

writeFileSync(path.join(OUT, "multipage.json"), JSON.stringify(out, null, 2), "utf8");
console.log(JSON.stringify(out, null, 2));
ws.close(); child.kill("SIGKILL");
try { rmSync(PROFILE, { recursive: true, force: true, maxRetries: 2 }); } catch {}
