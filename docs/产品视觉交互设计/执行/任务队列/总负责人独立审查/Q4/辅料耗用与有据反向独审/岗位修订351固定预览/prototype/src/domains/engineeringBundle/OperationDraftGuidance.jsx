import React,{useState} from 'react';
import catalog from './engineeringGuidanceCatalog.json' with {type:'json'};
import {prepareOperationExplanation,readOperationExplanation} from './operationTypeSessionModel.js';

export default function OperationDraftGuidance({session}){
 const [attempt,setAttempt]=useState(null),[contextOpen,showContext]=useState(false),[librariesOpen,showLibraries]=useState(false),[output,setOutput]=useState(null);
 const reading=attempt?.token?readOperationExplanation(session,attempt.token):null;
 const prepare=()=>{setAttempt(prepareOperationExplanation(session));showContext(false);};
 const report=catalog.reports.find(x=>x.reportId===output);
 return <section className="surface eb-card eb-explanation" aria-label="工序类型解释与知识输出适用">
 <h3>读懂本稿，再选下一项任务</h3><p>按当前获准读取的输入解释字段和待补材料。这里采用本地固定规则，尚未连接AI服务。</p>
 <button disabled={session.busy} onClick={prepare}>准备当前工序类型解释</button>
 {attempt?.error&&<p role="status">{attempt.error}</p>}
 {reading&&reading.state!=='available'&&<p role="status">{reading.message}</p>}
 {reading?.state==='available'&&<div aria-label="当前稿受限解释"><p>{reading.context.draft.hasUnsavedChanges?'解释包含当前未保存输入，请先核对再保存。':'解释对应当前已保存草稿。'}</p>{reading.paragraphs.map((text,i)=><p key={i}>{text}</p>)}<small>{reading.note}</small><p>更改输入、保存新版本、撤权或更新来源后，需要重新准备解释。</p><button aria-expanded={contextOpen} onClick={()=>showContext(x=>!x)}>查看允许解释的字段</button>{contextOpen&&<><p>只保留定义字段、草稿版本与状态；原回执、完整来源正文、租户/操作者身份和批准材料留在原办理链路。</p><pre className="eb-operation-explanation-context">{JSON.stringify(reading.context,null,2)}</pre></>}</div>}
 <hr/><h4>工程知识从哪里查</h4><p>本页帮助依据当前设计合同。企业制度需另核受权文章原版，岗位知识入口也要逐篇核来源和用途。</p><button aria-expanded={librariesOpen} onClick={()=>showLibraries(x=>!x)}>查看工程知识目录依据</button>{librariesOpen&&<><p>下列为本工作区选定的知识目录，尚未连接实际企业文章；同一批准文章跨库引用时保持同版。</p><ul className="eb-source-list">{catalog.libraries.map(lib=><li key={lib.libraryId}><strong>{lib.name}</strong><span>{lib.contentScope}</span><details><summary>适用范围与版本规则</summary><p>{lib.authorization}</p><p>{lib.versionPolicy}</p><code>{lib.libraryId}</code></details></li>)}</ul></>}
 <hr/><h4>草稿与工程输出怎样衔接</h4><p>工序类型草稿还不是实际工序任务，也不是切割模拟结果。先按要办的事选择输出，核其完整来源。</p><div className="eb-actions">{catalog.reports.map(r=><button key={r.reportId} aria-pressed={output===r.reportId} onClick={()=>setOutput(r.reportId)}>了解{r.name}所需材料</button>)}</div>
 {report&&<section className="eb-step" aria-label="输出适用说明"><h4>{report.name} · 本稿粒度不适用</h4>{report.reportId==='RPT-003'?<><p>需从真实现场工序任务找到固定工单、规格和路线，再核同版工程转换、独立批准及该目标的客户资格。</p><p>当前没有这条任务来源链，不能用草稿编码代任务身份，也不能用最新发布版替在制固定版。</p></>:<><p>需同一切割模拟运行、案例及原场景的固定输入和结果，并匹配准确切割政策与单位。</p><p>头尾、锯缝、成品与余料分别守恒；BOM说明数值或工序类型草稿不能代替切割试算。多品种套裁等扩展须另有受准算法与输入输出。</p></>}<p>本次只显示适用说明，没有生成报表行、正式合计、输出任务或文件。</p><details><summary>查看准确输出粒度与字段</summary><code>{report.reportId}</code><p>来源粒度：{report.grainVariants.join('、')}</p><p>主字段：{report.columns.map(c=>c.column).join('、')}</p><p>必要来源未知时保留不完整，不能补零。实际数据集、固定模板、生成与下载权限另核。</p></details></section>}
 <details><summary>查看本页设计依据及消费边界</summary><p>当前517选定ENG-02知识、输出和切割规则。目录与解释结构不授权限，也不是企业文章检索或AI回答；普通解释不接收私有完整回执。撤权先停用读取，已发出的字节不能伪称追回。</p><pre>{JSON.stringify({selection:catalog.selection,ruleSelection:catalog.ruleSelection,sources:catalog.sources},null,2)}</pre></details>
 </section>;
}
