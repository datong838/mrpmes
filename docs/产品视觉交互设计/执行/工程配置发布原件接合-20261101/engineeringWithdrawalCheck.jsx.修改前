import React,{useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider,useWorkspaceState} from '../shared/WorkspaceSession.jsx';
import {DesignReviewProvider,DesignTool} from '../shared/DesignReviewTools.jsx';
import EngineeringBundleTaskPanel from '../domains/engineeringBundle/EngineeringBundleTaskPanel.jsx';
import {createEngineeringWithdrawalCase} from './createEngineeringWithdrawalCase.js';
import '../styles.css';
import '../domains/engineeringBundle/localEngineeringMethodTask.css';
function Check(){const[s,set]=useWorkspaceState('engineering.withdrawal.check.setup',()=>({state:'not_started',phase:'',result:null})),busy=useRef(false);const enabled=new URLSearchParams(location.search).get('designReview')==='1';async function prepare(){if(busy.current||s.state!=='not_started')return;busy.current=true;set({state:'preparing',phase:'准备独立来源',result:null});const result=await createEngineeringWithdrawalCase(phase=>set(x=>({...x,phase})));set({state:result.ok?'ready':'failed',phase:result.ok?'来源及当前送审已准备':result.error,result});busy.current=false;}return <main className="workspace emt" style={{maxWidth:1180,margin:'32px auto',padding:'0 20px'}}><h1>工程整包</h1>{s.result?.ok?<EngineeringBundleTaskPanel cohortOwner={s.result.cohortOwner} qualityPolicyRevisionId={s.result.qualityPolicyRevisionId} workspaceKey={s.result.workspaceKey} ready initialOwner={s.result.bundleOwner}/>:<p role="status">{s.state==='preparing'?'正在准备当前整包，请稍候。':s.state==='failed'?'本次来源准备未完成，原准备记录保留。':'暂无待办理整包。'}</p>}<DesignTool title="受控撤销独立核查输入"><p>仅此验收入口准备独立LOCAL四稿，全部来源经实际生产者编制、独审及签发；不会恢复旧JSON拥有者。正式产品入口不含此准备控件。</p><button disabled={!enabled||s.state!=='not_started'} onClick={prepare}>准备独立核查四稿并送审</button><p role="status">{s.phase}</p><p>发生准备错误后保留当前上下文，不另起重复来源。</p></DesignTool></main>;}
createRoot(document.getElementById('root')).render(<WorkspaceSessionProvider><DesignReviewProvider><Check/></DesignReviewProvider></WorkspaceSessionProvider>);
