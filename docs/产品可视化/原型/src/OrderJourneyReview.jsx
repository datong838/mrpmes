import {orderStoryTaskHref,orderStoryTaskTargets} from './order-story-task-location';
import React,{useState} from 'react';
import {navigate} from './router';
import {orderStoryCases,orderStorySteps,orderStoryReview,orderStorySources} from './order-story-review';
const amount=(value,unit='件')=>value===null?'未知 / 待核':value.toLocaleString('zh-CN')+' '+unit;
export function OrderJourneyReview({source,product,model,initialOpen=false,initialCase='normal',initialStep=0}){
 const [open,setOpen]=useState(initialOpen),[caseId,setCase]=useState(initialCase),[stepIndex,setStep]=useState(initialStep);
 const d=orderStoryReview(caseId,stepIndex),s=d.step,f=d.facts;
 const taskTargets=orderStoryTaskTargets(product,model,s.id);
 const changeCase=value=>{setCase(value);setStep(value==='unknown'||value==='delete_rejected'?4:0)};
 return <section className="card order-story" aria-label="一笔订单贯通教学样例">
  <div className="section-head"><div><p className="eyebrow">FOLLOW ONE ORDER</p><h2>跟一笔1000件订单，读懂岗位交接</h2></div><button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'收起贯通样例':'展开贯通样例'}</button></div>
  <p className="section-intro">沿方案54原有教学例：两批600/400，100件返工，分别登记收款和核销。点选步骤，查看该截点的数量、责任与下一岗。</p>
  {open&&<>
   <div className="notice"><strong>同一教学订单 · 方案原例，不是真实业务</strong><p>匿名企业A/工厂F；本例单位“件”、投入产出同维度1:1，工程R1/价格P1/检验Q1/政策B1。金额沿原例10元/件、只核不含税，税额另测，不推定税率0。数量只含本例，不代当前库存可用量或正式债务。</p><p>这条教学线独立于各工作区DEMO对象；进入工作区后须另核对象和事实。按方案54/U4阅读，现行具体字段、权限、批准与效力仍沿MEM-0518准确合同。</p></div>
   <div className="filterbar"><label>贯通阅读情境<select value={d.scenario} onChange={e=>changeCase(e.target.value)}>{orderStoryCases.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><button onClick={()=>source({title:'1000件订单原教学例',reference:orderStorySources.example,content:{范围:'共同假设及U4-S01—S07；其它独立模块不强挂订单',边界:'历史设计教学例，非现行字段合同或真实企业数据'}})} data-drilldown-kind="source">原算例与出处</button></div>
   <div className="order-story-steps" role="group" aria-label="十二步教学截点">
    {orderStorySteps.map((step,i)=><button key={step.id} aria-pressed={i===d.selected} aria-label={'教学步骤'+(i+1)+'：'+step.title} className={i===d.selected?'selected':''} onClick={()=>setStep(i)}><small>{String(i+1).padStart(2,'0')} / {step.pages[0]}</small><strong>{step.title}</strong><span>{d.scenario==='unknown'&&i>4?'后续尚未推进':d.scenario==='unknown'&&i===4?'结果未知 · 原键核对':step.quantity}</span></button>)}
   </div>
   {d.warning&&<div className="notice order-story-warning" role="status">{d.warning}</div>}
   <section className="order-story-detail" aria-label="所选教学步骤">
    <div className="section-head"><h3>{d.selected+1}. {s.title}</h3><span className="pill">{d.state==='not_started'?'尚未推进':d.state==='unknown'?'结果未知':'教学截点'}</span></div>
    {d.state==='not_started'?<p>首批原尝试尚未取得明确结果。本分支没有继续执行这一教学步骤，不能借正常分支补出后续产出、发运、结算或款项。下方保留首批未知处的教学截点；先核对原键和原结果。</p>:<div className="order-story-handoff"><div><small>拿到什么</small><p>{s.input}</p></div><div><small>本岗核什么</small><p>{s.check}</p></div><div><small>交给下一责任</small><p>{d.state==='unknown'?'本次首批发运结果未知，不能确认已发600或假定失败未扣。保原输入与原键，查询真实回执；不生成后续完成结论。':s.output}</p></div></div>}
    <div className="order-story-actions"><button onClick={()=>source({title:s.title+' · 原例 '+s.example,reference:orderStorySources.example,content:{章节:s.example,教学输入:s.input,核对:s.check,下一责任:s.output,边界:'本地教学定义，非运行签收或自动执行'}})} data-drilldown-kind="source">本步原例</button><button onClick={()=>source({title:s.title+' · 领域控制依据',reference:orderStorySources[s.authority],content:{说明:s.authority==='finance'?'514第1—2节和第3节入口1—9：债务、实际款、核销分别产生效力':s.authority==='production'?'515-P2第3—7/10节：计划、现场、质量分别核实际效力':'03第1—5节及现行准确源：节点箭头不自动产生业务事实'}})} data-drilldown-kind="source">领域控制依据</button></div>
    {taskTargets.length>0&&<aside className="notice"><strong>从这个截点找到准确办理任务</strong><p>只定位相关任务，不带入本例订单、6000/4000等金额或来源，不自动打开表单。{d.state==='not_started'?'本例此步尚未推进，定位仅供阅读职责。':''}</p><p>{taskTargets.length>1?'按实际分支选择下面的独立职责；任务列表不表示必须依次执行，也不表示本教学事实已获准。':''}</p><div className="order-story-task-links">{taskTargets.map(target=><a key={target.unit} data-order-story-task={target.unit} className="source-link" href={orderStoryTaskHref(product,model,s.id,d.scenario,target.unit)}>{taskTargets.length===1?'在专业桌面定位本步准确任务':target.title} →</a>)}</div></aside>}
    <details className="order-story-workspaces"><summary>相关岗位与工作区（{s.pages.length}）</summary><div className="order-story-actions">{s.pages.map(pageId=><button key={pageId} onClick={()=>navigate('workspace',pageId)} data-drilldown-kind="navigation">进入{product.pages.find(p=>p.pageId===pageId)?.name||pageId}</button>)}</div></details>
    <details><summary>AI在这一岗可以帮什么</summary><p>{d.scenario==='ai_off'?'本分支AI不可用，不影响人工按同一业务链继续；以下仅说明原可协助职责。':''}{s.ai} 这里是预写的方案说明，未请求模型；正式责任仍由本域动作与获权人员承担。</p></details>
   </section>
   <section className="order-story-facts" aria-label="教学截点数量与金额">
    <h3>只看这个截点，别把几个“完成”混成一个</h3>
    <div className="order-story-metrics">
     {[
      ['工程引用',f.engineering,f.newEngineeringPublished?'新R2已发布，原引用保R1':'本例固定工程版'],
      ['订单与需求',amount(f.order),f.allocatedDemand?'已释放需求1000件，非现货':'本步尚未释放需求'],
      ['原报工产出',amount(f.reported),'原报告含20件报废处置归向；返工另列'],
      ['合格产出累计',amount(f.firstGoodTotal),'返工处理 '+amount(f.reworkHandled)+'，不重复算首次产出'],
      ['放行未发（教学）',amount(f.goodUnshipped),'不是当前有权查询的正式可用量'],
      ['累计实际发运',amount(f.shipped),'通知和签收不重复扣一次'],
      ['待检 / 隔离',amount(f.pending)+' / '+amount(f.isolated),'处置批准不等实际返工或放行'],
      ['报废处置累计',amount(f.scrapCumulative),'不据此判定当前在库或销毁'],
      ['教学应收已确认',f.netReceivable===null?'本例尚未形成':amount(f.netReceivable,'元'),'只核原例不含税金额'],
      ['实际收款累计（本例）',amount(f.registered,'元'),'与核销累计分别读取'],
      ['核销累计 / 应收未核',amount(f.allocated,'元')+' / '+(f.outstanding===null?'本例尚未形成':amount(f.outstanding,'元')),'到账本身不把应收未核改小'],
      ['款项未分配（本例）',f.unallocated===null?'本例尚未登记款':amount(f.unallocated,'元'),'明确本例无其它用途，非企业账户余额']
     ].map(([label,value,note])=><div key={label}><small>{label}</small><strong>{value}</strong><p>{note}</p></div>)}
    </div>
   </section>
   <section aria-label="放行未发数量演进"><h3>同一批货，900 − 600 ＋ 100 − 400</h3><p className="muted">只展示所选截点已到达的步骤；后续“尚未推进”不是0。</p><div className="order-story-quantity">{d.arithmetic.map(item=><div key={item.at} className={item.state}><small>{item.label}</small><strong>{item.state==='known'?amount(item.value):item.state==='unknown'?'未知 / 原键核对':'尚未推进'}</strong><span>{item.state==='known'?item.expression+' 件':item.state==='unknown'?'600是否已提交未证':'保留步骤，不补后续数值'}</span></div>)}</div></section>
   <div className="filterbar"><button disabled={d.selected===0} onClick={()=>setStep(d.selected-1)}>上一步教学截点</button><span>{d.selected+1} / {orderStorySteps.length}</span><button disabled={d.selected===orderStorySteps.length-1} onClick={()=>setStep(d.selected+1)}>下一步教学截点</button></div>
   <button onClick={()=>navigate('flows','warehouse')} data-drilldown-kind="navigation">另读正常发完后的退货分支</button>
   <p className="footnote">这里只读方案教学快照。切换情境和步骤不提交订单、返工、放行、发运、付款或核销；正常、未知和拒绝分支不互相回填真实结果。此例未包含全部采购/委外/税/成本/工资/期间和企业政策，不代全链路验收。</p>
  </>}
 </section>;
}
