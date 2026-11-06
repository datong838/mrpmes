import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceSessionProvider} from '../shared/WorkspaceSession.jsx';
import {DesignReviewProvider,DesignTool} from '../shared/DesignReviewTools.jsx';
import NestedBomMaterials from '../domains/engineeringBundle/NestedBomMaterials.jsx';
import * as sp from '../domains/productSpecification/specDraftSessionModel.js';
import * as rt from '../domains/engineeringBundle/routeSessionModel.js';
import * as bm from '../domains/engineeringBundle/bomSessionModel.js';
import '../styles.css';
import '../domains/engineeringBundle/nestedBomMaterials.css';
function Check(){
 const [state,setState]=useState({phase:'idle'}),lock=useRef(false),enabled=new URLSearchParams(location.search).get('designReview')==='1';
 async function prepare(){if(!enabled||lock.current||state.phase!=='idle')return;lock.current=true;setState({phase:'preparing'});try{
  let spec=await sp.initialSpecDraftSession();spec=await sp.submitSpecDraft(sp.confirmSpecDraftInput(sp.markSpecDraftSourcesRead(spec),true));if(!spec.draft)throw Error(spec.error||'规格未保存');
  let route=rt.initialRouteSessionFromSpec(sp.createSpecEngineeringReader(spec));route=await rt.submitRoute({...route,read:true,ack:true});if(!route.draft)throw Error(route.error||'路线未保存');
  let bom=await bm.initialBomSession(route),body=JSON.parse(bom.bodyText);body.lines.push({...structuredClone(body.lines[0]),clientLineKey:'L2',fixedQuantity:'3.000000'});bom=await bm.submitBom({...bom,bodyText:JSON.stringify(body),read:true,ack:true},route);if(!bom.draft)throw Error(bom.error||'用料未保存');setState({phase:'ready',spec,route,bom});
 }catch(e){setState({phase:'failed',error:e.message});}finally{lock.current=false;}}
 return <DesignReviewProvider><main className="workspace emt" style={{maxWidth:1180,margin:'32px auto',padding:'0 20px'}}><h1>嵌套根稿核查</h1>{state.phase==='ready'?<NestedBomMaterials specSession={state.spec} routeSession={state.route} bomSession={state.bom}/>:<p role="status">{state.phase==='preparing'?'正在准备同父规格、路线与双行用料。':state.phase==='failed'?'准备未完成：'+state.error:'尚未准备核查原稿。'}</p>}<DesignTool title="独立核查输入"><p>本入口实际通过 LOCAL 作者保存同父双行用料，以核查产品组件的选择；不授正式治理、采用或发布。</p><button disabled={!enabled||state.phase!=='idle'} onClick={prepare}>准备同父双行用料</button></DesignTool></main></DesignReviewProvider>;
}
createRoot(document.getElementById('root')).render(<WorkspaceSessionProvider><Check/></WorkspaceSessionProvider>);
