import React,{useState} from 'react';
import {navigate} from './router';
import {sourceCaptureScenes,sourceCaptureJourney} from './source-capture-journey';
import refs from './source-capture-journey-sources.json';
export function SourceCaptureJourneyReview({source}){
 const [scene,setScene]=useState('offline'),[lookups,setLookups]=useState(0),d=sourceCaptureJourney(scene);
 const captureLabel=d.captureState?({received:'已安全收件',admitted:'来源准入已核',needs_review:'资料待审查',rejected:'来源已拒绝'})[d.captureState]:scene==='unknown'?'结果未知':'尚未云端收件';
 const showSource=(reference,title,scope)=>source?.({reference,title,content:{definitionOnly:true,scope,prototypeOnly:true}});
 return <section className="source-capture-journey card" aria-label="来源事件到正式业务交接教学"><div className="section-head"><div><p className="eyebrow">一条来源，分清四层责任</p><h2>同步收到了，生产就记账了吗</h2></div><span className="pill">独立教学 · 无业务调用</span></div><p>本图是另一条独立合成事件，不改变上方材料队列或当前任务。切换只读截点，背景捕获不变成人工执行按钮。</p>
  <div className="source-scene-tabs" role="group" aria-label="来源交接教学场景">{sourceCaptureScenes.map(([key,label])=><button key={key} className={scene===key?'active':''} aria-pressed={scene===key} onClick={()=>setScene(key)}>{label}</button>)}</div>
  <ol className="source-capture-flow">
   {[
    ['现场留原件','已保存原件A','现场观察、原时点与稳定来源键；不是正式报工'],
    ['云端收件与来源核验',captureLabel,'设备/绑定/范围、固定结构、原摘要及可信验证凭证分别核'],
    ['正式业务独立准入',d.formalReport,'任务、人员、期间、单位、数量及必要批准由领域职责核'],
    ['主消费与原回执',d.consumptionCount?'教学例：主消费1次':'尚无正式主消费','按原正式结果对账；库存、放行等仍沿准确领域结果读取']
   ].map(([title,state,note],i)=><li key={title}><small>{i+1} · {title}</small><strong>{state}</strong><p>{note}</p>{i<3&&<span>{['→ 独立收件核验','→ 另行正式业务准入','→ 原正式结果证据'][i]}</span>}</li>)}
  </ol>
  <div className="source-capture-metrics"><div><small>本例云捕获记录数</small><strong>{d.captureCount===null?'未知，不能补0':d.captureCount}</strong><p>来源收件与当前受理状态</p></div><div><small>重复或冲突新增capture</small><strong>{d.newCaptureCount===null?'原结果待核':['replay','conflict'].includes(scene)?'未追加':'本截点不适用'}</strong><p>重复不造新事实，冲突不覆盖原件</p></div><div><small>正式主消费</small><strong>{d.consumptionCount}次 · 仅本教学例</strong><p>捕获动作本身不写主消费</p></div></div>
  <div className="source-capture-two"><section><h3>这个截点要交接什么</h3>{d.notes.map(note=><p key={note}>{note}</p>)}<p><strong>当前资格：</strong>{d.currentBinding}。</p><p><strong>库存结果：</strong>{d.inventory}；不从收件或主消费数补出库存量。</p></section><section><h3>原件与两个时点</h3><dl><dt>原事件键（教学）</dt><dd>{d.originKey}</dd><dt>本次原命令键（教学）</dt><dd>{d.commandKey}</dd><dt>来源发生时刻</dt><dd>{d.reportedAt}</dd><dt>云收件时刻</dt><dd>{d.receivedAt||'尚未证实，不代填'}</dd><dt>原值处理</dt><dd>{d.payload}</dd></dl><details><summary>回看本例原capture身份与版本</summary><p>原capture：{d.capture||'尚未证实'}；版本：{d.captureVersion||'尚未证实，不编1'}。这些是合成阅读值，不是响应实例或真实UUID。</p></details></section></div>
  {d.canQueryOriginal&&<div className="notice"><strong>未知结果沿原身份对账</strong><p>{d.commandKey}与{d.originKey}保持，不因查询更换。</p><button onClick={()=>setLookups(n=>n+1)}>按原身份核对（教学）</button><p role="status">已核对{lookups}次；没有真实新证据，仍为unknown。此按钮只计本地阅读次数，不发送查询。</p></div>}
  <details className="source-data-chain"><summary>从业务交接看三个数据对象</summary><div className="source-capture-flow">{[['identity','source_event_identity','原事件全时间身份','租户/设备/来源系统/事件原键防重'],['capture','source_event_capture','云收件与当前受理状态','同一事件一份capture；收件回执非正式post'],['consumption','source_event_consumption','真实主业务消费','同一原事件只一主消费，保正式回执与目标']].map(([key,table,title,note])=><article key={table}><h4>{title}</h4><p>{note}</p><button onClick={()=>navigate('database',table)} data-drilldown-kind="navigation">查看对应数据对象</button><button onClick={()=>showSource(refs.tables[key],title+'的准确模型位置',note)}>查看原模型位置</button></article>)}</div></details>
  <div className="chips"><button onClick={()=>showSource(refs.authority,'来源捕获与正式业务职责','第9节：捕获不写主消费，admitted非报工/库存；原键与原源身份分别核')}>当前业务职责依据</button><button onClick={()=>showSource(refs.response,'准确来源捕获结果目录','四结果字段eventId/captureId/captureVersion/state；state的四值均非posted，不是设备执行回执')}>准确捕获结果依据</button><button onClick={()=>navigate('workspace','SHOP-02',{client:'desktop',panel:'tasks'})} data-drilldown-kind="navigation">进入现场报工岗位</button></div><p className="footnote">原事件身份的tenant/device/originSystem/originEventKey与命令幂等键是两组职责。正式离线白名单仍为空；本图不签发设备权限、真实验证凭证、报工批准或设备指令。原打印unknown继续沿独立attempt对账，不混到采集事件。</p>
 </section>;
}
