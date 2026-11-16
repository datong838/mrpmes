import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT=9381;
const udd=mkdtempSync(join(tmpdir(),'chrome-wsrev-'));
const chrome=spawn(CH,['--headless=new','--no-sandbox','--disable-setuid-sandbox','--disable-crash-reporter','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${PORT}`,`--user-data-dir=${udd}`,'--window-size=1440,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map();const errors=[];
const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,220));return r.result?.value;};
let fails=0;const total=[];
const check=(n,ok,d='')=>{total.push(n);if(!ok){fails++;console.log('FAIL',n,d)}else console.log('PASS ',n,d?' '+d:'')};

const cases=[
 ['reporting','报工与产出'],
 ['engineering-bundle','工程包'],
 ['improvement-cases','改进案例'],
 ['actual-observation','现场观察'],
 ['correction-recovery','更正恢复'],
 ['sales-handoff','履约接力'],
 ['energy-allocation','能源分摊'],
 ['costing','成本核算'],
 ['engineering-change','工程变更'],
 ['master-imports','主数据导入'],
 ['customer-engineering','客户工程确认'],
 ['terminal-governance','终端治理'],
 ['rule-drafts','规则草稿'],
 ['production-remainder','生产余量'],
 ['period-close','期间结账'],
 ['product-specification','产品规格'],
 ['inventory','库存与退料'],
];

(async()=>{
  for(let i=0;i<60;i++){try{const l=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p?.webSocketDebuggerUrl){ws=new WebSocket(p.webSocketDebuggerUrl);break;}}catch{}await sleep(250);}
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{res,rej}=pending.get(m.id);pending.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(String(m.params?.exceptionDetails?.exception?.description||'').slice(0,140));});
  await send('Page.enable');await send('Runtime.enable');

  for(const [route,label] of cases){
    await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#${route}`});
    await sleep(2600);
    // 受限页先恢复查阅
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('恢复设计资料查阅条件'));if(b)b.click();return 'ok';})()`);
    await sleep(500);
    // 展开 AI 块
    const opened=await ev(`(()=>{const s=[...document.querySelectorAll('summary')].find(x=>x.textContent.includes('AI 辅助核对')||x.textContent.includes('AI 辅助'));if(!s)return 'missing';const d=s.closest('details');if(d&&!d.open)s.click();return 'ok';})()`);
    await sleep(500);
    const d=await ev(`(()=>{
      const card=document.querySelector('.ai-review-task');
      const ta=document.querySelector('.ai-review-prompt');
      const run=document.querySelector('.ai-review-run');
      const body=document.body.textContent;
      return {opened:${JSON.stringify(opened)}!==undefined, card:!!card,
        title:card?card.querySelector('header strong')?.textContent:'',
        src:card?card.querySelector('.ai-review-line')?.textContent:'',
        state:card?card.querySelector('.ai-review-line.is-state b')?.textContent:'',
        points:card?card.querySelectorAll('.ai-sug-list li').length:0,
        promptLen:ta?ta.value.length:0, promptLines:ta?ta.value.split('\\n').length:0,
        run:!!run, adopt:!!document.querySelector('.ai-review-decide .is-adopt'),
        placeholder:body.includes('单据原文（当前工作区）')||body.includes('核对建议（AI 实时生成）')||body.includes('先核岗位职责、来源与当前状态')};
    })()`);
    const ok=d.card&&d.run&&d.promptLen>=30&&d.points>=2&&!d.placeholder&&d.state==='AI 已生成 · 待责任岗采纳';
    check(`${label}：剧本卡+可编辑提示词+具体结论`, ok, JSON.stringify(d).slice(0,150));
  }

  // 在期间结账页做一次完整采纳
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#period-close`});
  await sleep(2600);
  await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('恢复设计资料查阅条件'));if(b)b.click();return 'ok';})()`);await sleep(500);
  await ev(`(()=>{const s=[...document.querySelectorAll('summary')].find(x=>x.textContent.includes('AI 辅助核对'));if(s){const d=s.closest('details');if(d&&!d.open)s.click();}return 'ok';})()`);await sleep(500);
  const runRes=await ev(`(()=>{const b=document.querySelector('.ai-review-run');if(!b)return 'missing';b.click();return 'ok';})()`);
  await sleep(1900);
  const afterRun=await ev(`(()=>{const c=document.querySelector('.ai-review-task');return {points:c?c.querySelectorAll('.ai-sug-list li').length:0, head:c?.querySelector('.ai-sug-head')?.textContent||'', btn:document.querySelector('.ai-review-run')?.textContent};})()`);
  check('执行核对后给出结构化结果', runRes==='ok' && afterRun.points>=2 && afterRun.head.length>8 && afterRun.btn==='执行核对', JSON.stringify(afterRun).slice(0,120));
  const adopted=await ev(`(()=>{const b=document.querySelector('.ai-review-decide .is-adopt');if(!b)return 'missing';b.click();return 'ok';})()`);
  await sleep(400);
  const state=await ev(`document.querySelector('.ai-review-line.is-state b')?.textContent||''`);
  check('工作区卡也支持采纳回写', adopted==='ok' && state.startsWith('已采纳 ·'), state);

  check('无脚本异常', errors.length===0, errors.slice(0,2).join(' | '));
  console.log(`\n结果 ${total.length-fails}/${total.length} 通过${fails?' ｜失败 '+fails:''}`);
  ws.close();chrome.kill();process.exit(fails?1:0);
})();
