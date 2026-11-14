import React,{useCallback,useState,useSyncExternalStore} from 'react';
import {createRoot} from 'react-dom/client';
import * as profile from '../../交互原型/src/domains/parameterProfiles/profileModel.js';
import * as store from './profileExternalSession.candidate.mjs';
const owner=store.createLocalProfileExternalSession();
function App(){const subscribe=useCallback(fn=>store.subscribeLocalProfileSnapshot(owner,fn),[]),get=useCallback(()=>store.readLocalProfileSnapshot(owner),[]),state=useSyncExternalStore(subscribe,get,get),[reader,setReader]=useState(null),[notice,setNotice]=useState('');
 function act(a){if(!store.dispatchLocalProfile(owner,a))throw Error('dispatch_failed');const error=profile.current(store.readLocalProfileSnapshot(owner)).error;if(error)throw Error(error);}
 function prepare(){try{const execute=()=>{act({type:'read'});act({type:'open'});act({type:'ack',value:true});act({type:'submit'});};execute();act({type:'read'});act({type:'submitReview'});for(const role of ['processReviewer','engineeringReviewer']){act({type:'role',role});act({type:'read'});act({type:'reviewStep',decision:'approve',comment:'合成独立核对'});}act({type:'role',role:'publisher'});execute();const r=store.issueLocalProfileReader(owner);if(!r)throw Error('reader_unavailable');profile.subscribeProfilePublicationInvalidation(r,()=>setNotice('参数读取条件已变化，请重新核对。'));setReader(r);setNotice('已取得本次合成发布资料。');}catch(e){setNotice('准备失败：'+e.message);}}
 return <main><h1>参数发布状态核查</h1><p>仅限合成LOCAL，不代表企业发布。</p><p>当前读取许可：{profile.current(state).currentAuthority.reader?'可读取':'已撤销'}</p><button disabled={!!reader} onClick={prepare}>准备合成发布</button><button disabled={!reader} onClick={()=>act({type:'observeRead',value:false})}>撤销参数读取</button><p role="status">{notice}</p></main>}
createRoot(document.getElementById('root')).render(<App/>);
