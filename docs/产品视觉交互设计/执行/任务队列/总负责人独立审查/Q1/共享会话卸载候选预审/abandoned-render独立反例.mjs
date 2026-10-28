import './react-client-fixture.mjs';import React,{act,useLayoutEffect,Suspense}from'react';import{createRoot}from'react-dom/client';import{container}from'./react-client-fixture.mjs';import assert from'node:assert/strict';import{writeFileSync}from'node:fs';import*as candidate from'./candidate.fixture.mjs';import*as canonical from'./canonical.fixture.mjs';
const results=[];
for(const[label,api]of[['canonical10b4',canonical],['candidate4e',candidate]]){
 const root=createRoot(container());let resolve;const pending=new Promise(r=>resolve=r),ownerA=Object.freeze({opaque:'abandoned-A'}),ownerB=Object.freeze({opaque:'committed-B'});let initA=0,initB=0,committedA=0,observed=null;
 function Abandoned(){api.useWorkspaceState('only-key',()=>{initA++;return{owner:ownerA,head:0};});useLayoutEffect(()=>{committedA++;},[]);throw pending;}
 function Actual(){const[v]=api.useWorkspaceState('only-key',()=>{initB++;return{owner:ownerB,head:1};});observed=v;return null;}
 const tree=children=>React.createElement(React.StrictMode,null,React.createElement(api.WorkspaceSessionProvider,null,children));
 await act(()=>root.render(tree(React.createElement(Suspense,{fallback:null},React.createElement(Abandoned)))));assert.equal(committedA,0);await act(()=>root.render(tree(React.createElement(Actual))));const result={version:label,initA,committedA,initB,observedOwner:observed.owner.opaque,observedHead:observed.head,expectedOwner:ownerB.opaque,initialUncommittedDTOLeaked:observed.owner===ownerA};
 await act(async()=>{resolve();await pending;});await act(()=>root.unmount());results.push(result);console.log(label,result);
}
assert.equal(results[0].initialUncommittedDTOLeaked,false);assert.equal(results[1].initialUncommittedDTOLeaked,true);writeFileSync(new URL('./abandoned-render独立首红.json',import.meta.url),JSON.stringify({risk:'WORKSPACE-UNCOMMITTED-INITIAL-01',results,scope:'actual React client Suspense fallback, abandoned Probe never committed; Provider survives; no browser or real business authority'},null,2));
