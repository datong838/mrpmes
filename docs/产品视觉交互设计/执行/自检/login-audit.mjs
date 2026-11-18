import {spawn} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT=9395;
const udd=mkdtempSync(join(tmpdir(),'chrome-login-'));
const chrome=spawn(CH,['--headless=new','--no-sandbox','--disable-setuid-sandbox','--disable-crash-reporter','--disable-gpu','--hide-scrollbars',`--remote-debugging-port=${PORT}`,`--user-data-dir=${udd}`,'--window-size=1440,1000','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,id=0;const pending=new Map();const errors=[];
const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method:m,params:p}));});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,200));return r.result?.value;};
let fails=0;const total=[];
const check=(n,ok,d='')=>{total.push(n);if(!ok){fails++;console.log('FAIL',n,d)}else console.log('PASS ',n,d?' '+d:'')};
(async()=>{
  for(let i=0;i<60;i++){try{const l=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p?.webSocketDebuggerUrl){ws=new WebSocket(p.webSocketDebuggerUrl);break;}}catch{}await sleep(250);}
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const{res,rej}=pending.get(m.id);pending.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(String(m.params?.exceptionDetails?.exception?.description||'').slice(0,140));});
  await send('Page.enable');await send('Runtime.enable');

  // 1) 首次打开站点（无 hash）→ 登录页
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}`});
  await sleep(3200);
  const first=await ev(`(()=>({hash:location.hash, h2:document.querySelector('.session-card h2')?.textContent||'',
    person:document.querySelector('.session-card select')?.value||'',
    hasReviewNote:document.body.textContent.includes('评审用登录'),
    enterprise:(document.querySelector('.session-card input')||{}).value||'',
    brand:document.querySelector('.session-brand span')?.textContent||'',
    brandSmall:document.querySelector('.session-brand small')?.textContent||''}))()`);
  check('未登录打开站点进登录页', first.hash==='#session-preview' && first.h2==='进入工作台', JSON.stringify(first).slice(0,120));
  check('默认人员为张工', first.person==='张工', first.person);
  check('登录页无「评审用登录」字样', !first.hasReviewNote, String(first.hasReviewNote));
  check('品牌区为旭德智造', first.brand.includes('旭德智造') && first.brandSmall==='旭德智造', `${first.brand} | ${first.brandSmall}`);

  // 2) 下一步 → 企业名 + 岗位分组
  await ev(`(()=>{const b=[...document.querySelectorAll('.session-card button')].find(x=>x.textContent.trim()==='下一步');b.click();return 'ok';})()`);
  await sleep(400);
  const second=await ev(`(()=>{
    const sel=document.querySelector('select[aria-label="岗位"]');
    return {h2:document.querySelector('.session-card h2')?.textContent||'',
      enterprise:[...document.querySelectorAll('.session-card input')].map(i=>i.value).join('|'),
      groups:sel?[...sel.querySelectorAll('optgroup')].map(g=>g.label):[],
      opts:sel?[...sel.options].length:0,
      current:sel?sel.options[sel.selectedIndex]?.textContent:''};
  })()`);
  check('选择范围页企业为旭德智造', second.enterprise==='旭德智造', second.enterprise);
  check('岗位下拉按主链路分组', second.groups.length>=10 && second.groups[0].includes('需求'), JSON.stringify(second.groups).slice(0,120));
  check('岗位 25 项仍在', second.opts===25, String(second.opts));

  // 3) 进入工作台 → 顶栏显示张工 + 岗位
  await ev(`(()=>{const b=[...document.querySelectorAll('.session-card button')].find(x=>x.textContent.trim()==='进入工作台');b.click();return 'ok';})()`);
  await sleep(1500);
  const top=await ev(`(()=>({hash:location.hash,
    name:document.querySelector('.account-button strong')?.textContent||'',
    role:document.querySelector('.account-button small')?.textContent||'',
    clickable:document.querySelector('.account-button')?.tagName||''}))()`);
  check('登录后进入工作台', top.hash==='#workbench', top.hash);
  check('顶栏显示登录人员与岗位', top.name==='张工' && top.role==='计划员', `${top.name} / ${top.role}`);
  check('顶栏账号区可点击切换', top.clickable==='BUTTON', top.clickable);

  // 4) 刷新站点（无 hash）→ 不再回登录页
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}`});
  await sleep(3000);
  const after=await ev(`(()=>({hash:location.hash, h1:document.querySelector('h1')?.textContent||'', name:document.querySelector('.account-button strong')?.textContent||''}))()`);
  check('已登录再打开站点直接进工作台', after.hash!=='#session-preview' && after.h1.includes('我的工作'), JSON.stringify(after).slice(0,100));

  // 5) 点顶栏 → 切换页，带返回工作台
  await ev(`document.querySelector('.account-button')?.click()`);await sleep(900);
  const back=await ev(`(()=>({hash:location.hash, hasBack:!!document.querySelector('.session-card .session-close'), h2:document.querySelector('.session-card h2')?.textContent||'', person:document.querySelector('select[aria-label="当前人员"]')?.value||''}))()`);
  check('顶栏可进入切换页', back.hash==='#session-preview' && back.h2==='选择工作范围', JSON.stringify(back).slice(0,90));
  check('切换页有返回工作台且记住人员', back.hasBack && (back.person==='张工'||back.h2==='选择工作范围'), `${back.hasBack}/${back.person}`);

  // 6) 专项页：不再出现第二个「返回我的工作」
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#mobile-tasks`});
  await sleep(2600);
  const special=await ev(`(()=>{
    const card=document.querySelector('.bcn-special-card');
    return {hasCard:!!card, cardBack:card?[...card.querySelectorAll('a')].map(a=>a.textContent.trim()).filter(t=>t.includes('返回我的工作')).length:0,
      pageBack:[...document.querySelectorAll('button,a')].filter(x=>x.textContent.trim()==='返回我的工作').length};
  })()`);
  check('页内有返回时卡内不再重复', special.hasCard && special.cardBack===0 && special.pageBack>=1, JSON.stringify(special));

  // 7) 我的工作：按钮顺序 + 岗位分组
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(2600);
  const home=await ev(`(()=>{
    const box=[...document.querySelectorAll('section')].find(s=>s.textContent.includes('生产任务与现场报工'));
    const btns=box?[...box.querySelectorAll('a.button')].map(a=>a.textContent.trim()):[];
    const sel=document.querySelector('select[aria-label="岗位视图"]');
    return {btns, groups:sel?[...sel.querySelectorAll('optgroup')].length:0, topName:document.querySelector('.account-button strong')?.textContent||'', topSite:document.querySelector('.site-label')?.textContent||'', hasShort:!!document.querySelector('.role-home-demo-context')};
  })()`);
  check('生产任务按钮按执行顺序（齐套最前）', home.btns[0]==='查看齐套与排程', JSON.stringify(home.btns));
  check('我的工作岗位下拉也有分组', home.groups>=10, String(home.groups));
  check('登录人员与工厂只在顶栏显示一次', home.topName.includes('张工')&&home.topSite.includes('厂')&&!home.hasShort, `${home.topName}/${home.topSite}/short=${home.hasShort}`);

  const homeCard=await ev(`(()=>({special:!!document.querySelector('.bcn-special-card'), locator:!!document.querySelector('.bcn-locator-card'), back:[...document.querySelectorAll('a,button')].filter(x=>x.textContent.trim()==='返回我的工作').length}))()`);
  check('我的工作页不再出现专项卡与返回按钮', !homeCard.special && homeCard.locator && homeCard.back===0, JSON.stringify(homeCard));

  // 8) 岗位视图必须跟随登录人：原来写死 ROLE-06，销售登录也看到计划员的核对块，
  //    转交还会落到生产协作群（2026-11-17 客户截图发现）。
  await ev(`localStorage.setItem('mes-login-v1',JSON.stringify({person:'李伟',factory:'一号工厂',role:'ROLE-01',roleName:'销售业务员'}))`);
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(2600);
  const salesHome=await ev(`(()=>{const small=document.querySelector('[class*=role-home-id-main] small')?.innerText||'';const sel=document.querySelector('select[aria-label="岗位视图"]');return {small,value:sel?sel.value:''};})()`);
  check('岗位视图跟随登录人（销售登录≠计划员）', salesHome.small.includes('ROLE-01')&&salesHome.value==='ROLE-01', JSON.stringify(salesHome));
  // 还原默认登录，避免影响后续截图与人工核对
  await ev(`localStorage.setItem('mes-login-v1',JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);
  await send('Page.navigate',{url:`http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(2200);

  const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync('/tmp/login-workbench.png',Buffer.from(shot.data,'base64'));
  check('无脚本异常', errors.length===0, errors.slice(0,2).join(' | '));
  console.log(`\n结果 ${total.length-fails}/${total.length} 通过${fails?' ｜失败 '+fails:''}`);
  ws.close();chrome.kill();process.exit(fails?1:0);
})();
