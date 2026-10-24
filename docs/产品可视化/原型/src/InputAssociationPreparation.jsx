import React,{useState,useRef} from 'react';
import {EngineeringBomChildSourceReview} from './EngineeringBomChildSourceReview';
import {engineeringBomChildSourceMatches} from './engineering-bom-child-source';
import {ExecutionStartSourceInputReview} from './ExecutionStartSourceInputReview';
import {executionStartInputMatches} from './execution-start-source-input';
import {ReceiptActualSourceInputReview} from './ReceiptActualSourceInputReview';
import {receiptActualSourceInputPlan} from './receipt-actual-source-input';
import {RouteDraftStepSourceReview} from './RouteDraftStepSourceReview';
import {routeDraftStepSourceMatches} from './route-draft-step-source';
import {ReceiptCommercialScopeInputReview} from './ReceiptCommercialScopeInputReview';
import {receiptCommercialScopePlan} from './receipt-commercial-scope-input';
import {ReportExecutionAllocationInputReview} from './ReportExecutionAllocationInputReview';
import {reportExecutionAllocationMatches} from './report-execution-allocation-input';
import './input-association-preparation.css';
const bindings=[
 {unit:'UNIT515-9854435c1a9e7409ddf1d2b6',Component:ReportExecutionAllocationInputReview,matches:reportExecutionAllocationMatches},
 {unit:'UNIT515-4aa8cc194af07a6ac2b45917',Component:RouteDraftStepSourceReview,matches:routeDraftStepSourceMatches},
 {unit:'UNIT515-31690ccaa29d98ab9ea6b413',Component:ReceiptCommercialScopeInputReview,matches:(form,modelSource)=>!!receiptCommercialScopePlan({form,modelSource,values:{}})},
 {unit:'UNIT515-4ca5247b116041255e6d181f',Component:EngineeringBomChildSourceReview,matches:engineeringBomChildSourceMatches},
 {unit:'UNIT515-e5ae2e9df21b031514d8d730',Component:ExecutionStartSourceInputReview,matches:executionStartInputMatches},
 {unit:'UNIT515-1bba633384ca63126bf292a7',Component:ReceiptActualSourceInputReview,matches:(form,modelSource)=>!!receiptActualSourceInputPlan({form,modelSource,values:{}})}
];
export function InputAssociationPreparation({form,modelSource,values,source,children}){
 const [tab,setTab]=useState('graph'),refs=useRef({});const binding=bindings.find(b=>b.unit===form?.unit&&b.matches(form,modelSource));if(!binding)return children;
 const id='input-association-'+form.unit,C=binding.Component;const options=[['graph','图解关联'],['fields','原字段试填']];
 const choose=(next,focus=false)=>{setTab(next);if(focus)refs.current[next]?.focus()};
 const keyboard=(e,index)=>{let next;if(e.key==='ArrowRight')next=options[(index+1)%2][0];else if(e.key==='ArrowLeft')next=options[(index+1)%2][0];else if(e.key==='Home')next='graph';else if(e.key==='End')next='fields';if(next){e.preventDefault();choose(next,true)}};
 return <section className="input-association-preparation" data-input-association-preparation={form.unit}><div className="input-association-tabs" role="tablist" aria-label="业务关联与原字段阅读区">{options.map(([key,label],i)=><button type="button" key={key} ref={el=>{refs.current[key]=el}} id={id+'-tab-'+key} role="tab" aria-selected={tab===key} aria-controls={id+'-panel-'+key} tabIndex={tab===key?0:-1} onClick={()=>choose(key)} onKeyDown={e=>keyboard(e,i)}>{label}</button>)}</div><p className="input-association-intro">先在原字段试填，再看本次关联。切换保留原输入、已选分支和展开位置；图解不替完整校验或真实原件。</p><div id={id+'-panel-graph'} role="tabpanel" aria-labelledby={id+'-tab-graph'} data-input-association-panel="graph" hidden={tab!=='graph'}><C form={form} modelSource={modelSource} values={values} source={source}/></div><div id={id+'-panel-fields'} role="tabpanel" aria-labelledby={id+'-tab-fields'} data-input-association-panel="fields" hidden={tab!=='fields'}>{children}</div></section>;
}
