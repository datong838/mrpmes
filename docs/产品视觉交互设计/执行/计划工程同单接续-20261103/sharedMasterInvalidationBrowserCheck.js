import {createSharedLocalMaster,createSharedLocalMasterReader,readSharedLocalMaster,setSharedLocalMasterRead,subscribeSharedLocalMasterInvalidation} from './sharedLocalMasterInvalidation.candidate.mjs';
const output=document.getElementById('result');
try{
 const check=(v,message)=>{if(!v)throw Error(message);};
 const a=createSharedLocalMaster({tenantId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',itemCode:'I',itemName:'合成型材',customerCode:'C',customerName:'合成客户',uomCode:'P',uomName:'支',currencyCode:'CNY',paymentTermsDays:30});
 check(a.ok,'创建失败');const reader=createSharedLocalMasterReader(a.owner),seen=[];
 check(subscribeSharedLocalMasterInvalidation({...reader},()=>{})===null,'伪造reader未拒绝');
 const stop=subscribeSharedLocalMasterInvalidation(reader,()=>seen.push(readSharedLocalMaster(reader).ok));check(typeof stop==='function','订阅失败');
 check(setSharedLocalMasterRead(a.owner,false).ok&&seen.join(',')==='false','撤权未同步通知');
 check(subscribeSharedLocalMasterInvalidation(reader,()=>{})===null,'失权后仍可订阅');
 check(setSharedLocalMasterRead(a.owner,true).ok&&seen.join(',')==='false,true','恢复未通知');
 stop();stop();check(setSharedLocalMasterRead(a.owner,false).ok&&seen.join(',')==='false,true','取消订阅失败');
 check(!setSharedLocalMasterRead({...a.owner},true).ok,'伪造owner未拒绝');
 output.textContent='通过：合成主资料原作者撤权和恢复均通知订阅者；伪造句柄拒绝，取消订阅生效。';
}catch(error){output.textContent='失败：'+error.message;}
