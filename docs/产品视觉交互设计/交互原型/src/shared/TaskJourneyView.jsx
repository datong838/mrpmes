import React from 'react';
import {useTaskJourney,TaskUnavailable} from './TaskJourney';
import {recoverySteps,taskHref} from './taskRoute.js';
import {recoveryJourneyPresentation} from './recoveryJourneyPresentation.js';
import Hint from './ContextHint';
import './taskJourney.css';
export function TaskContextBar({location}){
 const {handoff,planning}=useTaskJourney(),view=recoveryJourneyPresentation(handoff,planning);
 if(!location.taskKey||location.taskUnavailable)return null;
 if(!view.readable)return <aside className="task-context" aria-label="当前整件事"><div><strong>本次任务暂不可读取</strong><span>原提交与结果保留，当前不展示任务范围或办理进度。</span></div><a className="button secondary" href="#workbench">返回我的工作</a></aside>;
 return <aside className="task-context" aria-label="当前整件事"><div><small>当前整件事 · 原关闭恢复与排程</small><strong>恢复5支，形成新安排并交现场</strong><span>{view.homeState} · 本次终点为首项准备开始，其它安排各自核当前条件。</span></div><Hint text="返回同一任务路线，保留原提交、原结果及本页输入；返回不提交任何业务。"><a className="button secondary" href={taskHref()}>回到本任务全程</a></Hint></aside>;
}
export default function TaskJourneyView(){
 const {handoff,error,planning}=useTaskJourney(),view=recoveryJourneyPresentation(handoff,planning);
 if(!view.readable)return <TaskUnavailable/>;
 return <section className="task-journey"><header><small>生产计划 / 整件事路线</small><h1>把恢复的5支交给新排程与现场</h1><details className="product-page-intro"><summary>页面简介</summary><div><p>本次从原关闭形成新意图，经新冻结、仿真和独立审核，产生3支与2支两项新安排。现场逐项核当前条件后开始，保留其它未完责任。</p></div></details></header><div className="task-boundary"><strong>开始前明确范围</strong><p>原作业计划100、完成40、关闭20、移出10，旧余量30；此前恢复意图5支已用3支另列。本次恢复5支不会加回旧余量，也不会复活旧预约。岗位选择不产生业务许可。</p></div>
 <ol className="task-steps">{recoverySteps.map((step,i)=>{const status=view.steps[i];return <li key={step.id} className={i===view.currentStep?'task-step-current':status.done?'task-step-complete':''} aria-current={i===view.currentStep?'step':undefined}><span className="task-step-number">{i+1}</span><div><small>{step.owner}{i===view.currentStep?' · 当前待办':''}</small><h2>{step.title}</h2><p>{step.note}</p><strong className="task-step-state">{status.state}</strong>{status.href?<a className="button secondary" href={status.href}>{status.action}</a>:<p className="task-pending">{status.wait}</p>}</div></li>;})}</ol>
 {error&&<p role="alert">{error}</p>}{handoff&&<section className="surface task-source"><h2>上一岗交来的实际新意图</h2><dl><dt>本次新意图量</dt><dd>{handoff.line.quantity}支</dd><dt>本意图已采纳</dt><dd>{planning?.unknown?'原采纳结果待核':(planning?.current.capacity.used??handoff.capacity.used)+'支'} · 额度第{planning?.unknown?'待核':planning?.current.capacity.expectedVersion??handoff.capacity.expectedVersion}版</dd><dt>旧作业原余量</dt><dd>{handoff.oldBalance.remaining_qty}支 · 累计关闭{handoff.oldBalance.closed_qty}支</dd><dt>此前历史意图</dt><dd>{handoff.priorIntent.quantity}支／已用{handoff.priorIntent.used}支，单独保留</dd></dl><details><summary>核对实际原结果与内部读取来源</summary><p>当前内部接续仅消费本会话原件，不代正式MES服务；原结果与当前读取权限分别核。</p><pre>{JSON.stringify(handoff,null,2)}</pre></details></section>}</section>;
}
