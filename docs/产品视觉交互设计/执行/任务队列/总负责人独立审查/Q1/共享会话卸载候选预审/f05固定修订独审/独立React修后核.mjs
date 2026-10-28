import './react-client-fixture.mjs';
import React,{act,useLayoutEffect,useRef,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {container} from './react-client-fixture.mjs';
import * as api from './candidate.fixture.mjs';
import * as canonical from './canonical.fixture.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const results=[];let activeRoots=0;
const strict=(api,child)=>React.createElement(React.StrictMode,null,React.createElement(api.WorkspaceSessionProvider,null,child));
async function group(name,fn){try{const details=await fn();results.push({name,pass:true,details});console.log('PASS',name);}catch(e){results.push({name,pass:false,error:{name:e.name,message:e.message,stack:e.stack}});console.log('FAIL',name,e.message);}}
async function withRoot(fn){const root=createRoot(container());activeRoots++;try{return await fn(root);}finally{await act(()=>root.unmount());activeRoots--;}}
for(const[label,a]of[['canonical10b4',canonical],['f05',api]]) await group(`${label}:abandoned A不占已提交会话`,()=>withRoot(async root=>{
 let finish;const p=new Promise(r=>finish=r);let commits=0,initsB=0,seen;const b={owner:'B',head:1};
 function A(){a.useWorkspaceState('abandon',()=>({owner:'A',head:0}));useLayoutEffect(()=>{commits++;},[]);throw p;}
 function B(){[seen]=a.useWorkspaceState('abandon',()=>{initsB++;return b;});return null;}
 try{await act(()=>root.render(strict(a,React.createElement(Suspense,{fallback:null},React.createElement(A)))));assert.equal(commits,0);await act(()=>root.render(strict(a,React.createElement(B))));assert.equal(seen,b);assert.ok(initsB>0);return{commits,initsB,seen};}finally{await act(async()=>{finish();await p;});}
}));
for(const[label,a]of[['canonical10b4',canonical],['f05',api]]) await group(`${label}:首次子layout函数式setter先于父seed`,()=>withRoot(async root=>{
 let seen,layoutPrev;function Child({set}){const once=useRef(false);useLayoutEffect(()=>{if(once.current)return;once.current=true;set(v=>{layoutPrev=v;return v+1;});},[set]);return null;}
 function Parent(){const[v,set]=a.useWorkspaceState('layout-state',()=>0);seen=v;return React.createElement(Child,{set});}
 await act(()=>root.render(strict(a,React.createElement(Parent))));assert.equal(seen,1);assert.equal(layoutPrev,0);return{seen,layoutPrev};
}));
for(const[label,a]of[['canonical10b4',canonical],['f05',api]]) await group(`${label}:子layout dispatch使用当次已提交reducer`,()=>withRoot(async root=>{
 let seen;function Child({dispatch,mult}){const previous=useRef(null);useLayoutEffect(()=>{if(previous.current===mult)return;previous.current=mult;dispatch(1);},[dispatch,mult]);return null;}
 function Parent({mult}){const[v,dispatch]=a.useWorkspaceReducer('layout-reducer',(s,n)=>s+n*mult,()=>0);seen=v;return React.createElement(Child,{dispatch,mult});}
 await act(()=>root.render(strict(a,React.createElement(Parent,{mult:1}))));assert.equal(seen,1);await act(()=>root.render(strict(a,React.createElement(Parent,{mult:2}))));assert.equal(seen,3);return{first:1,updated:seen};
}));
await group('未提交reducer不得污染原已提交dispatch',()=>withRoot(async root=>{
 let seen,dispatch,finish;const p=new Promise(r=>finish=r);
 function W({mult,suspend=false}){[seen,dispatch]=api.useWorkspaceReducer('reducer-abort',(s,n)=>s+n*mult,()=>0);if(suspend)throw p;return null;}
 const tree=(mult,suspend)=>strict(api,React.createElement(Suspense,{fallback:null},React.createElement(W,{mult,suspend})));
 try{await act(()=>root.render(tree(1,false)));const original=dispatch;await act(()=>root.render(tree(100,true)));await act(()=>original(1));await act(()=>root.render(tree(1,false)));assert.equal(seen,1);return{seen,expected:1,abandonedMultiplier:100};}finally{await act(async()=>{finish();await p;});}
}));
await group('同key多mount同步/三函数更新/cleanup不移除另一订阅',()=>withRoot(async root=>{
 const slots={};function W({id,init}){const[v,set]=api.useWorkspaceState('shared',()=>init);slots[id]={v,set};return null;}
 const tree=(second=true)=>strict(api,React.createElement(React.Fragment,null,React.createElement(W,{id:'a',init:0}),second&&React.createElement(W,{id:'b',init:99})));
 await act(()=>root.render(tree()));assert.equal(slots.a.v,slots.b.v);const old=slots.a.set;await act(()=>{old(v=>v+1);old(v=>v+1);old(v=>v+1);});assert.equal(slots.a.v,3);assert.equal(slots.b.v,3);assert.equal(slots.a.set,old);
 await act(()=>root.render(tree(false)));await act(()=>old(v=>v+1));assert.equal(slots.a.v,4);return{afterTriple:3,afterPeerUnmount:slots.a.v};
}));
await group('不同key/Provider隔离与旧Provider setter不能写新Provider',()=>withRoot(async root=>{
 const slots={};function W({id,k,init}){const[v,set]=api.useWorkspaceState(k,()=>init);slots[id]={v,set};return null;}
 const tree=(providerKey='p')=>React.createElement(React.StrictMode,null,React.createElement(React.Fragment,null,React.createElement(api.WorkspaceSessionProvider,{key:providerKey},React.createElement(W,{id:'a',k:'same',init:0}),React.createElement(W,{id:'b',k:'other',init:20})),React.createElement(api.WorkspaceSessionProvider,{key:'q'},React.createElement(W,{id:'c',k:'same',init:30}))));
 await act(()=>root.render(tree()));const old=slots.a.set;await act(()=>old(1));assert.equal(slots.b.v,20);assert.equal(slots.c.v,30);await act(()=>root.render(tree('new-p')));await act(()=>old(99));assert.equal(slots.a.v,0);assert.equal(slots.c.v,30);return{newProvider:slots.a.v,otherKey:slots.b.v,otherProvider:slots.c.v};
}));
await group('卸载晚完成保原DTO+函数式consumer CAS允许同原帧',()=>withRoot(async root=>{
 let s,set,finish;const before=Object.freeze({owner:Object.freeze({}),head:0}),after=Object.freeze({...before,head:1}),p=new Promise(r=>finish=r);function W(){[s,set]=api.useWorkspaceState('late',()=>before);return null;}
 await act(()=>root.render(strict(api,React.createElement(W))));const expected=s,oldSet=set;const task=p.then(()=>oldSet(current=>current===expected?after:current));await act(()=>root.render(strict(api,null)));await act(async()=>{finish();await task;});await act(()=>root.render(strict(api,React.createElement(W))));assert.equal(s,after);return{sameOriginalOwner:s.owner===before.owner,head:s.head};
}));
await group('consumer严格DTO CAS拒旧结果覆盖显式新owner',()=>withRoot(async root=>{
 let s,set,finish;const before=Object.freeze({owner:Object.freeze({}),head:0}),newer=Object.freeze({owner:Object.freeze({}),head:99}),late=Object.freeze({...before,head:1}),p=new Promise(r=>finish=r);function W(){[s,set]=api.useWorkspaceState('replace',()=>before);return null;}
 await act(()=>root.render(strict(api,React.createElement(W))));const expected=s,oldSet=set;const task=p.then(()=>oldSet(current=>current===expected?late:current));await act(()=>root.render(strict(api,null)));await act(()=>root.render(strict(api,React.createElement(W))));await act(()=>set(newer));await act(async()=>{finish();await task;});assert.equal(s,newer);return{newerPreserved:s===newer,head:s.head,guard:'current === expected'};
}));
await group('无consumer CAS的直接旧setter仍可覆盖仅作责任边界',()=>withRoot(async root=>{
 let s,set;function W(){[s,set]=api.useWorkspaceState('unguarded',()=>({owner:'old',head:0}));return null;}
 await act(()=>root.render(strict(api,React.createElement(W))));const old=set;await act(()=>root.render(strict(api,null)));await act(()=>root.render(strict(api,React.createElement(W))));await act(()=>set({owner:'new',head:99}));await act(()=>old({owner:'old',head:1}));assert.deepEqual(s,{owner:'old',head:1});return{observed:s,meaning:'generic hook不解析owner；真实业务consumer尚须另验CAS/权限/原子性'};
}));
await group('reducer卸载晚dispatch/三动作与挂载内稳定',()=>withRoot(async root=>{
 let value,dispatch;const reduce=(s,n)=>s+n;function W(){[value,dispatch]=api.useWorkspaceReducer('reduce',reduce,()=>0);return null;}
 await act(()=>root.render(strict(api,React.createElement(W))));const old=dispatch;await act(()=>{old(1);old(2);old(3);});assert.equal(value,6);assert.equal(dispatch,old);await act(()=>root.render(strict(api,null)));await act(()=>old(4));await act(()=>root.render(strict(api,React.createElement(W))));assert.equal(value,10);return{value};
}));
await group('函数初值作为值与undefined自有key保真',()=>withRoot(async root=>{
 let value,set;const fn=()=>88;function W({k}){[value,set]=api.useWorkspaceState(k,k==='fn'?()=>fn:()=>undefined);return null;}
 await act(()=>root.render(strict(api,React.createElement(W,{k:'fn'}))));assert.equal(value,fn);await act(()=>root.render(strict(api,React.createElement(W,{k:'undef'}))));await act(()=>set(undefined));await act(()=>root.render(strict(api,null)));await act(()=>root.render(strict(api,React.createElement(W,{k:'undef'}))));assert.equal(value,undefined);return{functionValuePreserved:true,undefinedPreserved:true};
}));
const result={candidate:'f05f9448d2f4d16baefbfd26133c6ce36c48ae8bad5a102641c5e892ce5a25d5',actualReact:'19.2.0 actual client renderer/development StrictMode; null-render host only',groups:results.length,passed:results.filter(r=>r.pass).length,failed:results.filter(r=>!r.pass).length,activeRoots,results,limits:['无浏览器/服务/真实业务owner','consumer CAS为真实hook调用的隔离consumer，不代M4业务闭包验收','无canonical应用授权']};writeFileSync(new URL('./独立React修后首证.json',import.meta.url),JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
