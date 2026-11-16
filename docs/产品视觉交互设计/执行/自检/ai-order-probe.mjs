import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT=9383;
const udd=mkdtempSync(join(tmpdir(),'chrome-aio-'));
const chrome=spawn(CH,['--headless=new','--no-sandbox','--disable-setuid-sandbox','--disable-crash-reporter','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${PORT}`,`--user-data-dir=${udd}`,'--window-size=1440,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map();
const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result?.value;};
const routes=['reporting','engineering-bundle','improvement-cases','actual-observation','correction-recovery','sales-handoff','energy-allocation','costing','engineering-change','master-imports','customer-engineering','terminal-governance','rule-drafts','production-remainder','period-close','product-specification','inventory','sales-orders','workbench'];
(async()=>{
  for(let i=0;i<60;i++){try{const l=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p?.webSocketDebuggerUrl){ws=new WebSocket(p.webSocketDebuggerUrl);break;}}catch{}await sleep(250);}
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{res,rej}=pending.get(m.id);pending.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);}});
  await send('Page.enable');await send('Runtime.enable');
  const out=[];
  for(const route of routes){
    await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#${route}`});
    await sleep(2500);
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('恢复设计资料查阅条件'));if(b)b.click();return 'ok';})()`);
    await sleep(400);
    const d=await ev(`(()=>{
      const all=[...document.querySelectorAll('details')];
      let target=null;
      for(const el of all){const s=el.querySelector(':scope > summary');if(s&&/AI 辅助/.test(s.textContent)){target=el;break;}}
      const h1=document.querySelector('h1');
      if(!target) return {route:${JSON.stringify(route)},no:true,h1:h1?.textContent||''};
      const t=target.getBoundingClientRect(), h=h1?h1.getBoundingClientRect():null;
      return {route:${JSON.stringify(route)},h1:h1?.textContent?.slice(0,22)||'',aiTop:Math.round(t.top+window.scrollY),h1Top:h?Math.round(h.top+window.scrollY):-1};
    })()`);
    out.push(d); console.log(JSON.stringify(d));
  }
  console.log('\n--- AI 块在页面标题之上（需调整）---');
  out.filter(x=>x.no||(x.h1Top>=0&&x.aiTop<x.h1Top)).forEach(x=>console.log(' ',x.route, 'ai',x.aiTop,'h1',x.h1Top, x.h1));
  ws.close();chrome.kill();process.exit(0);
})();
