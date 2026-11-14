import React,{lazy,Suspense,useRef,useState} from 'react';
import {useWorkspaceState} from '../../shared/WorkspaceSession';
import {initialPhysicalSession,physicalView,physicalReducer,physicalIssues,executePhysical,readPhysicalOriginal} from './physical/physicalSession.mjs';
import {physicalSources as S} from './physical/来源/physicalSources.mjs';
import './physical.css';

const PhysicalBirthWorkspace=lazy(()=>import('./PhysicalBirthWorkspace.jsx'));
const PhysicalMeasurementJourney=lazy(()=>import('./PhysicalMeasurementJourney.jsx'));
const PhysicalStartJourney=lazy(()=>import('./PhysicalStartJourney.jsx'));
const PhysicalOutcomeJourney=lazy(()=>import('./PhysicalOutcomeJourney.jsx'));
const PhysicalCancelJourney=lazy(()=>import('./PhysicalCancelJourney.jsx'));
const PhysicalCancelZeroOutcomeJourney=lazy(()=>import('./PhysicalCancelZeroOutcomeJourney.jsx'));
const names={record:'登记实际采样',reserve:'准备测量尝试',start:'记录实际开始',cancel:'确证未开始取消',outcome:'记录逐件效果',reconcile:'归约原未知效果'};
const statuses={none:'尚无尝试',reserved:'已准备',started:'实际已开始',unknown:'效果或实际人待核',completed:'物理事实已齐',failed:'测量失败',cancelled:'确证未开始取消',available:'可用',consumed:'已消耗',unusable:'不可再用',damaged:'已损坏',in_storage:'在库保管',not_started:'确证未开始',confirmed:'已知本人'};
const ends={desktop:'专业桌面',web:'Web协同',touch:'车间触摸',mobile:'移动任务',management:'经营管理摘要',deviceSync:'设备与同步观察'};
const modes={normal:'正常可读',lost:'本地记录后响应丢失',notfound:'原键暂未查到',offline:'离线保留',revoked:'撤回当前读取权',noWrite:'仅保读取权',stale:'来源或当前头变化',expired:'政策或批准过期'};
const cases=[{id:'actualCancelZero',title:'确证未开始取消',note:'保留五件未开始双证，只取消预占，实际测量次数保持零；旧候选另列只读。'},{id:'actualCancel',title:'旧取消候选 · 只读封存',note:'先核原执行全成员未开始与封派发双证，取消保持身份与零计次。'},{id:'actualOutcome',title:'同一任务 · 逐件实际效果',note:'从真实采样到原开始，接独立原值与逐件效果，保原键与历史。'},{id:'actualStart',title:'采样到实际开始 · 同一原尝试',note:'实际采样与准备后，分别核原人工派工和已发生开始证据，保同组原尝试。'},{id:'integrated',title:'从采样交给测量 · 5件 / 7用途',note:'实际登记采样原包后，同一组当前头继续测量准备；原键与历史分别保留。'},{id:'shared',title:'相容共享 · 5件 / 7用途',note:'两个来源分别要求2件与5件；完全相容后共用5件实物。',seed:{origin:'existing',scenario:'shared'}},{id:'independent',title:'独立采样 · 7件 / 7用途',note:'来源A两件、来源B五件，各组分别准备与记录。',seed:{origin:'existing',scenario:'independent'}},{id:'new',title:'新采样登记 · 五件实物',note:'核原采样与五件交接，保留两来源七用途；登记结果与测量准备分别办理。',seed:{origin:'new',scenario:'shared'}},{id:'unknownCustody',title:'实样存在 · 保管交接待核',note:'保管未知不等物理消耗，也不支持直接准备测量。',seed:{origin:'existing',scenario:'unknownCustody'}}];
const js=x=>JSON.stringify(x,null,2),short=x=>x?x.slice(0,8)+'…':'尚无';
const label=x=>statuses[x]||x;
const effectLabel=x=>x==='none'?'无消耗或损坏':x==='unknown'?'实物效果未知':label(x);
const custodyLabel=x=>x==='unknown'?'保管交接待核':x==='confirmed_storage'?'已确认在库':label(x);
const scenarioNames={normal:'正常独立原事实',retest:'真实复测 · 独立批准与原尝试',native:'原设备执行授权（仅记录）',mixedUnknown:'一件已消耗，其余效果未知',failedDamaged:'测量失败，实际样件已损坏',shared:'相容共享来源',independent:'独立采样来源',unknownCustody:'保管交接待核来源'};
const userIssue=x=>x.includes('QLT02-COLLECTION-CREATED-ORIGIN-01')?'新采样集合出生原件与内部装配尚未完成准确采用，当前不能登记成功。':x.includes('explicit来源观察时点早于本动作原时序')?'刚才的来源对应已办理的旧头。请选择后续动作，或按当前头重读完整来源。':x;
function JsonOriginal({title,value}){return <details className="qphysical-original"><summary>{title}</summary><pre>{js(value)}</pre></details>;}
function PhysicalCase({definition}){
 const [state,setState]=useWorkspaceState('quality.physical.full-owner.v1.'+definition.id,()=>initialPhysicalSession(definition.seed));
 const s=physicalView(state),[busy,setBusy]=useState(false),busyRef=useRef(false),[selectedKey,setSelectedKey]=useState('');
 const send=e=>setState(current=>physicalReducer(current,e)),set=(key,value)=>send({type:'set',key,value});
 const chooseKind=kind=>setState(current=>physicalReducer(physicalReducer(current,{type:'set',key:'kind',value:kind}),{type:'set',key:'scenario',value:definition.id==='new'?'shared':'normal'}));
 const save=async()=>{if(busyRef.current)return;busyRef.current=true;setBusy(true);const event={id:crypto.randomUUID(),at:s.at};try{setState(await executePhysical(state,event));}finally{busyRef.current=false;setBusy(false);}};
 if(!s.owner)return <div className="qphysical-withdrawn"><h3>原私有会话已不可达</h3><p>原记录仍属于原会话，不能用归档、旧界面副本或新会话重签恢复。另开任务会从独立合成输入开始。</p><button type="button" className="button" onClick={()=>{setSelectedKey('');setState(initialPhysicalSession(definition.seed));}}>另开独立合成任务</button></div>;
 if(!s.readable)return <div className="qphysical-withdrawn"><h3>当前不能读取本任务原件</h3><p>任务输入、完整来源、对象当前头与历史均已遮蔽。</p>{s.pending&&<p>保留原键：<code>{s.pending.key}</code></p>}<p role="status">{s.error}</p><button type="button" className="button" onClick={()=>send({type:'restoreRead'})}>观察到同一任务当前读权恢复（合成）</button></div>;
 const locked=busy||!!s.pending,issues=physicalIssues(state),raw=s.rawReadable;
 const record=raw?readPhysicalOriginal(state,selectedKey||s.history.at(-1)?.key):{status:'restricted'};
 const a=s.aggregate,payload=s.payload,group=a?.groups.find(g=>g.id===(a.selectedGroupId||a.groups[0]?.id)),effects=payload?.pieceEffects||[];
 const selectedMembers=a?.attemptPieces||[],currentPieces=a?.pieces||payload?.pieces||[];
 const allowedScenarios=['normal',...(s.kind==='reserve'?['retest']:s.kind==='start'?['native']:s.kind==='outcome'?['mixedUnknown','failedDamaged']:[])];
 return <>
  <div className="qphysical-controls">
   <label>本次办理<select value={s.kind} disabled={locked||!raw} onChange={e=>chooseKind(e.target.value)}>{Object.entries(names).map(([id,t])=><option key={id} value={id} disabled={definition.id==='new'?id!=='record':id==='record'}>{t}</option>)}</select></label>
   <label>当前本人职责<select value={s.actorKey} disabled={locked||!raw} onChange={e=>set('actorKey',e.target.value)}>{Object.entries(S.actors).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}</select></label>
   <label>端能力<select value={s.end} disabled={busy} onChange={e=>set('end',e.target.value)}>{Object.entries(ends).map(([id,t])=><option key={id} value={id}>{t}</option>)}</select></label>
   <label>当前合成条件<select value={s.mode} disabled={busy} onChange={e=>set('mode',e.target.value)}>{Object.entries(modes).map(([id,t])=><option key={id} value={id}>{t}</option>)}</select></label>
  </div>
  {!raw?<aside className="qphysical-note"><h3>当前端只读有权摘要</h3><p>尝试状态：{label(s.summary.attemptStatus)}；原键待核：{s.summary.pending?'是':'否'}。</p><p>此视图不提供办理输入、实物明细、SOP、完整原件与回执。返回有权办理端后仍使用同一私有任务。</p></aside>:<>
   <div className="qphysical-facts"><div><small>完整实物 / 采样用途</small><strong>{currentPieces.length}件 / {a?.uses.length||payload?.requirements.reduce((n,r)=>n+r.samplePieceKeys.length,0)||0}用途</strong></div><div><small>原尝试</small><strong>{label(a?.attempt?.status||'none')}</strong><span>{short(a?.attempt?.id)}</span></div><div><small>保管与物理分开</small><strong>{a?.pieces.some(p=>p.custodyStatus==='unknown')?'保管待核':'按逐件原事实'}</strong></div><div><small>本任务已确认原包</small><strong>{s.history.length}条{s.pending?' · 另有原键待核':''}</strong></div></div>
   {a&&<div className="qphysical-group"><label>本次方法组<select value={group?.id||''} disabled={locked} onChange={e=>send({type:'selectGroup',groupId:e.target.value})}>{a.groups.map((g,i)=><option key={g.id} value={g.id}>组{i+1} · {g.pieceIds.length}件 · {g.sharingMode==='independent'?'独立':'相容共享'}</option>)}</select></label><span>切组保留另一组尝试与原记录，不释放正在测量或未知的件。</span></div>}
   <div className="qphysical-body">
    <section><h3>{names[s.kind]}</h3>
     {s.kind==='record'?<aside className="qphysical-note qphysical-warning"><strong>新集合出生材料仍待采用</strong><p>已有实际采样输入已保留；目前不产生集合、首决议或成功响应。采样人、时间和真实保管来源不会由按钮补造。</p></aside>:<>
      <p>{s.kind==='reserve'?'核本组全部实物、用途、处理政策和责任人。准备完成也不表示仪器已开始。':s.kind==='start'?'只记录已有实际开始与受控人工派工或原设备授权，不发送测量指令。':s.kind==='cancel'?'须同时确证未开始并封闭后续派发；失败、超时或未出值不能改作未开始。':s.kind==='outcome'?'按逐件原证据记录效果。失败与损坏分开，实际操作者未知时保留NULL。':'固定原尝试与执行定位，按独立取证及必要批准追加原未知效果，不重发测量。'}</p>
      {['start','outcome','reserve'].includes(s.kind)&&<label>本次具名来源<select disabled={locked} value={s.scenario} onChange={e=>set('scenario',e.target.value)}>{!allowedScenarios.includes(s.scenario)&&<option value={s.scenario} disabled>当前来源：{scenarioNames[s.scenario]||s.scenario}</option>}<option value="normal">正常独立原事实</option>{s.kind==='reserve'&&<option value="retest">真实复测 · 独立批准与原尝试</option>}{s.kind==='start'&&<option value="native">原设备执行授权（仅记录）</option>}{s.kind==='outcome'&&<><option value="mixedUnknown">一件已消耗，其余效果未知</option><option value="failedDamaged">测量失败，实际样件已损坏</option></>}</select></label>}
      <dl className="qphysical-meta"><dt>本次原观察时点（UTC）</dt><dd>{s.at||'本动作尚未准备'}</dd><dt>原执行定位</dt><dd>{a?.attempt?.executionKey||'准备前尚无尝试；本次来源单独定位，不拿提交键代替'}</dd><dt>状态处置实际员工</dt><dd>{payload?.actualStateOperatorId||payload?.responsibleOperatorId||'按原采样事实'}</dd>{payload?.startedAt&&<><dt>实际开始时点</dt><dd>{payload.startedAt}</dd></>}{s.kind==='reserve'&&<><dt>原尝试类型</dt><dd>{payload?.attemptKind==='retest'?'复测，引用同根原尝试与独立批准':'首次（复测原尝试及批准明确为NULL）'}</dd></>}</dl>
     </>}
     <label>本次记录原因<textarea value={s.reason} rows={3} maxLength={2000} disabled={locked} onChange={e=>set('reason',e.target.value)}/></label>
     <label className="qphysical-check"><input type="checkbox" checked={s.confirmation} disabled={locked||issues.length>0} onChange={e=>send({type:'ack',value:e.target.checked})}/>核对完整输入、逐件原事实、当前头及本人职责；此确认不签发批准</label>
     <div className="qphysical-actions"><button type="button" className="button primary" disabled={locked||issues.length>0||!s.confirmation} onClick={save}>{busy?'正在保留本次原包…':names[s.kind]}</button><button type="button" className="button" disabled={locked} onClick={()=>send({type:'prepare'})}>按当前头重读完整来源</button></div>
     {!!issues.length&&<aside className="qphysical-note qphysical-warning"><strong>当前不能提交的原因</strong><ul>{issues.map((x,i)=><li key={i}>{userIssue(x)}</li>)}</ul></aside>}
    </section>
    <section><h3>逐件实物与本次效果</h3><div className="qphysical-scroll"><table><thead><tr><th>实物</th><th>物理 / 保管</th><th>已确认实际次数</th><th>本次原效果</th></tr></thead><tbody>{currentPieces.map(p=>{const member=selectedMembers.find(m=>m.pieceId===p.id),cancelled=s.kind==='cancel'&&a?.attempt?.status==='cancelled'?(a.outcomes||[]).find(o=>o.pieceId===p.id):null,effect=effects.find(e=>e.pieceId===p.id)||(cancelled?{...cancelled,actors:{actualReporterId:cancelled.actualReporterId,actualOperatorId:cancelled.actualOperatorId,operatorIdentityState:cancelled.operatorIdentityState}}:null);return <tr key={p.id||p.clientPieceKey}><td><strong>{p.sampleCode}</strong><small>{p.clientPieceKey} · {member?'本尝试成员':'本次未选入'}</small></td><td>{p.physicalStatus==='unknown'?'实物效果未知':label(p.physicalStatus||'尚未登记')}<small>{custodyLabel(p.custodyStatus||p.custody?.kind)}</small></td><td>{p.completedPhysicalAttempts??'尚未出生'}</td><td>{effect?<>{effectLabel(effect.physicalEffect)}<small>操作者：{effect.actors.operatorIdentityState==='unknown'?'未知 · NULL':effect.actors.operatorIdentityState==='not_started'?'未开始 · NULL':short(effect.actors.actualOperatorId)}</small><small>报告人：{short(effect.actors.actualReporterId)}</small><small>{effect.startedAt||'NULL'} → {effect.finishedAt||'NULL'}</small></>:<span>{!s.source?'本组尚未准备当前输入':s.kind==='cancel'&&member?'按未开始原证据记录逐件效果（实际操作者NULL）':'本动作不新增逐件效果'}</span>}</td></tr>;})}</tbody></table></div><p className="qphysical-footnote">只统计已确认实际发生的不同尝试；准备和未开始取消不计次。物理未知保留待核，补记或归约不重复计次。已消耗与已损坏实物不能因新记录或保管变化再生。</p>
     <details><summary>原来源义务与固定方法</summary><div className="qphysical-scroll"><table><thead><tr><th>独立来源</th><th>完整义务</th><th>方法与判据</th></tr></thead><tbody>{S.plan.sources.map(r=><tr key={r.id}><td>来源{r.key}<small>{r.standardOrigin==='customer'?'客户':'企业内部'}</small></td><td>{r.sampleSize}件；required={String(r.required)}<small>不因false删掉来源或实际记录义务</small></td><td>{r.lowerLimit}–{r.upperLimit}<small>固定方法名单与默认原绑定；数值不合并</small></td></tr>)}</tbody></table></div><p>只有方法、单位、窗口、破坏性和共享政策全部相容，才能共享实物；独立采样保留两组。</p></details>
    </section>
   </div>
   {s.pending&&<aside className="qphysical-pending"><h3>本次原结果待核</h3><p>保留当前原键：<code>{s.pending.key}</code></p><p>当前仍显示已确认的旧头；未确认响应不公开为成功。</p><button type="button" className="button primary" disabled={busy} onClick={()=>send({type:'query'})}>只按当前原键读取原结果</button></aside>}
   {(s.error||s.notice)&&<p className={'qphysical-feedback '+(s.error?'qphysical-error':'')} role={s.error?'alert':'status'}>{s.error||s.notice}</p>}
   <details className="qphysical-history"><summary>完整原包、历史与当前头</summary><label>本任务历史原包<select value={selectedKey} onChange={e=>setSelectedKey(e.target.value)}><option value="">最近已确认原包</option>{s.history.map((h,i)=><option key={h.key} value={h.key}>{i+1} · {names[h.kind]} · {h.at}</option>)}</select></label>{record.status==='completed'?<><p>历史原件只读；选择历史不会覆盖当前独立头。</p><JsonOriginal title="完整原逻辑输入 B" value={record.record.request}/><JsonOriginal title="完整原响应 R" value={record.record.response}/><JsonOriginal title="该原包的完整本地来源与引用原件" value={{source:record.record.sourceObservation,wireOriginals:record.record.wireOriginals}}/></>:<p>{s.history.length?'所选键不属于当前任务，请选择本任务已确认的原包。':'本任务尚无有权可读的已确认原包。'}旧归档和其他任务不导入为当前事实。</p>}<JsonOriginal title="独立当前头观察" value={s.observedHeads}/></details>
   <details className="qphysical-history"><summary>当前完整来源与办理输入</summary>{!s.source&&<p>本组尚无当前动作的完整准备；旧组输入不会作为本组当前来源展示。</p>}<JsonOriginal title="完整当前业务输入" value={s.payload}/><JsonOriginal title="当前具名来源原件" value={s.source}/><p>{S.method.sop.body}</p></details>
  </>}
 </>;
}
export default function PhysicalMeasurementWorkspace(){
 const [selected,setSelected]=useWorkspaceState('quality.physical.selected-case.v1','shared'),definition=cases.find(c=>c.id===selected)||cases[0];
 return <section className="qphysical" aria-label="采样与测量完整原包"><header><small>QLT-02 · 实样、实际发生与原记录</small><h2>认清每一件实样，保留每一次原事实</h2><p>采样、测量准备、实际开始与物理效果分别办理。原观察的选择和结果提交在后续工作面继续，不由本页自动通过或放行。</p></header>
  <details className="qphysical-guide"><summary>这件事怎么办 · 责任、分支与完成证据</summary><ol><li><strong>核实实际采样。</strong>采样人核固定检验、逐来源义务、实物和保管凭据；原件未齐保留输入，不能凭计划造实样。</li><li><strong>准备同一组尝试。</strong>责任测量岗核全部piece/use及处理政策；准备只保留本次成员，不操作仪器。</li><li><strong>记录已经发生的开始。</strong>引用原派工或原设备授权、实际人和时点；当前案例按整组同时开始，不代表全部分批开始已实现。</li><li><strong>逐件记录实际效果。</strong>报告岗分别核物理效果、实际操作者、报告人和原测量输入。未知效果或身份保未知；已消耗件仍保已消耗。</li><li><strong>按原分支收口。</strong>未开始须有未开始证明及封派发双证；物理未知须按原执行定位取证和独立批准。响应未知只读原键，不换键重提。</li><li><strong>交接后续记录。</strong>完整原包和原物理事实供原值/结果集工作面消费；本页不自动生成测值、选择最好结果或放行库存。</li></ol></details>
  <nav className="qphysical-cases" aria-label="独立采样测量任务">{cases.map(c=><button key={c.id} type="button" aria-pressed={selected===c.id} onClick={()=>setSelected(c.id)}>{c.title}</button>)}</nav><p className="qphysical-case-note">{definition.note} 每个任务使用独立私有会话，切换保留原记录。</p>
  {definition.id==='actualCancelZero'?<Suspense fallback={<p role="status">正在读取取消修正版…</p>}><PhysicalCancelZeroOutcomeJourney/></Suspense>:definition.id==='actualCancel'?<Suspense fallback={<p role="status">正在读取原尝试未开始取消任务…</p>}><PhysicalCancelJourney/></Suspense>:definition.id==='actualOutcome'?<Suspense fallback={<p role="status">正在读取同一任务逐件效果…</p>}><PhysicalOutcomeJourney/></Suspense>:definition.id==='actualStart'?<Suspense fallback={<p role="status">正在读取采样到实际开始的完整任务…</p>}><PhysicalStartJourney/></Suspense>:definition.id==='integrated'?<Suspense fallback={<p role="status">正在读取采样与测量完整任务…</p>}><PhysicalMeasurementJourney/></Suspense>:definition.id==='new'?<Suspense fallback={<p role="status">正在读取完整采样工作面…</p>}><PhysicalBirthWorkspace/></Suspense>:<PhysicalCase key={definition.id} definition={definition}/>}
  <details className="qphysical-boundary"><summary>设计证据与待完成范围</summary><p>当前为独立本地合成来源与有界交互原型，采用准确六动作输入与结果结构；完整原件按当前读取用途提供。来源与Schema发行、新集合已有具名本地出生工作单元；固定五件普通桌面登记的本地出生核心已有限采用；后继原头与测量消费正在接续，正式全局发行、测量后继完整写集、全部分批开始及实际六端验收仍未完成。既有集合为明确typed本地输入，不冒真实历史服务或旧版reader成功。</p><p>端视图切换不授权真实账号、设备或业务操作。AI仅能在当前有权字段内解释来源与差额，不能补造批准、实际人、物理效果或测量原值。</p></details>
 </section>;
}
