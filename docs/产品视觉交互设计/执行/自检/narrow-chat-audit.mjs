import {spawn} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT=9373;
const udd=mkdtempSync(join(tmpdir(),'chrome-nc-'));
const chrome=spawn(CH,['--headless=new','--no-sandbox','--disable-setuid-sandbox','--disable-crash-reporter','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${PORT}`,`--user-data-dir=${udd}`,'--window-size=390,844','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map();const errors=[];
const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,200));return r.result?.value;};
let fails=0,total=[];const check=(n,ok,d='')=>{total.push(n);if(!ok){fails++;console.log('FAIL',n,d)}else console.log('PASS ',n,d?' '+d:'')};
(async()=>{
  for(let i=0;i<60;i++){try{const l=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p?.webSocketDebuggerUrl){ws=new WebSocket(p.webSocketDebuggerUrl);break;}}catch{}await sleep(250);}
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{res,rej}=pending.get(m.id);pending.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(String(m.params?.exceptionDetails?.exception?.description||'').slice(0,120));});
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(3400);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);await sleep(700);
  const base=await ev(`(()=>{const p=document.querySelector('.mes-chat-panel');const m=document.querySelector('.mes-chat-messages');const s=document.querySelector('.mes-chat-side');const t=document.querySelector('.mes-chat-side-toggle');
    return {pw:Math.round(p.getBoundingClientRect().width), vw:innerWidth, ml:Math.round(m.getBoundingClientRect().width),
      sideX:s?Math.round(s.getBoundingClientRect().left):0, bodyRight:Math.round(document.querySelector('.mes-chat-body').getBoundingClientRect().right),
      toggle:!!t, toggleVisible:t?getComputedStyle(t).display!=='none':false,
      bubbleMax:(()=>{const b=document.querySelector('.mes-chat-message>div');return b?Math.round(b.getBoundingClientRect().width):0})(),
      overflow:document.documentElement.scrollWidth-innerWidth};})()`);
  check('窄屏面板铺满视口', Math.abs(base.pw-base.vw)<=1, `panel=${base.pw} vw=${base.vw}`);
  check('消息区拿回宽度（>=330）', base.ml>=330, `msg=${base.ml}`);
  check('侧栏默认收起（移出聊天区）', base.sideX>=base.bodyRight-1, `sideLeft=${base.sideX} bodyRight=${base.bodyRight}`);
  check('头部有群列表开关且可见', base.toggleVisible, String(base.toggleVisible));
  check('无整页横向溢出', base.overflow<=1, String(base.overflow));
  // 打开抽屉
  await ev(`document.querySelector('.mes-chat-side-toggle')?.click()`);await sleep(450);
  const opened=await ev(`(()=>{const s=document.querySelector('.mes-chat-side');const r=s.getBoundingClientRect();return {left:Math.round(r.left),right:Math.round(r.right),vw:innerWidth,on:document.querySelector('.mes-chat-panel').className.includes('is-side-open')};})()`);
  check('抽屉可展开且贴右边', opened.on && opened.right<=opened.vw+1 && opened.left<opened.vw-60, JSON.stringify(opened));
  const s1=await send('Page.captureScreenshot',{format:'png'});writeFileSync('/tmp/narrow-drawer.png',Buffer.from(s1.data,'base64'));
  // 选群后自动收起
  await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-side-list button')].find(x=>x.textContent.includes('质量协作群'));if(b)b.click();return 'ok';})()`);await sleep(550);
  const after=await ev(`(()=>{const s=document.querySelector('.mes-chat-side');const r=s.getBoundingClientRect();const b=document.querySelector('.mes-chat-body').getBoundingClientRect();return {left:Math.round(r.left),bodyRight:Math.round(b.right),head:document.querySelector('.mes-chat-head strong')?.textContent};})()`);
  check('选群后抽屉自动收起', after.left>=after.bodyRight-1, JSON.stringify(after));
  check('群已切换', String(after.head).includes('质量'), String(after.head));
  const s2=await send('Page.captureScreenshot',{format:'png'});writeFileSync('/tmp/narrow-chat.png',Buffer.from(s2.data,'base64'));
  check('无脚本异常', errors.length===0, errors.slice(0,2).join(' | '));
  console.log(`\n结果 ${total.length-fails}/${total.length} 通过${fails?' ｜失败 '+fails:''}`);
  ws.close();chrome.kill();process.exit(fails?1:0);
})();
