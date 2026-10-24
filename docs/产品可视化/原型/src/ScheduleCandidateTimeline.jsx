import React from 'react';

export function candidateTimelineReview(candidate,hard){
 if(!['A','B'].includes(candidate))return null;
 const start=candidate==='A'?10:12,end=start+2;
 return {prototypeOnly:true,candidate,start,end,actualState:'not_read',formalBookingsCreated:false,
  rows:[{key:'equipment',label:'设备E1',risk:hard==='occupancy'},
   {key:'mold',label:'模具M1',risk:hard==='qualification'},
   {key:'people',label:'人员组',risk:hard==='qualification'}].map(row=>({...row,start,end})),
  explanation:hard==='material'?'本例材料质量或可用分量待核；时间窗对齐也不能补齐材料。':
   hard==='qualification'?'本例模具或人员资格未满足；调整时段不自动恢复资格。':
    hard==='occupancy'?'本例现场实际占用未知；向后移动候选不证明现场已清空。':
     '本例选择必要硬条件满足；真实资格、占用与完整来源仍未读取，正式采纳继续另核。'};
}
export function ScheduleCandidateTimeline({candidate,hard}){
 const review=candidateTimelineReview(candidate,hard);
 if(!review)return <div className="notice">尚未识别该候选，不默认套用另一份时间安排。</div>;
 return <>
  <div className="section-head"><strong>候选{candidate} · {review.start}:00—{review.end}:00</strong><span className="pill">多资源合成样例 · 非正式预约</span></div>
  <div className="schedule-review-axis"><svg viewBox="0 0 840 220" role="img" aria-label={'候选'+candidate+'多资源同窗示例，现场实际状态未读取'}>
   <g fill="#64748b" fontSize="13">{[8,10,12,14,16].map(hour=><text key={hour} x={130+(hour-8)*80} y="20" textAnchor="middle">{hour}:00</text>)}</g>
   {review.rows.map((row,i)=>{const y=40+i*55;return <g key={row.key}>
    <text x="10" y={y+17} fill="#334155" fontSize="14">{row.label}</text><text x="10" y={y+34} fill="#64748b" fontSize="11">实际状态未读取</text>
    <rect x="130" y={y} width="640" height="38" rx="5" fill="#f0f4fa"/>
    {[8,10,12,14,16].map(hour=><line key={hour} x1={130+(hour-8)*80} x2={130+(hour-8)*80} y1={y} y2={y+38} stroke="#d9e2ee"/>)}
    <rect x={130+(row.start-8)*80} y={y+3} width={(row.end-row.start)*80} height="32" rx="4" fill={row.risk?'#fff1df':'#dce5ff'} stroke={row.risk?'#ae6514':'#586eb2'}/>
    <text x={140+(row.start-8)*80} y={y+24} fill={row.risk?'#824f11':'#3a4d83'} fontSize="12">{row.risk?'候选时窗 · 条件待核':'候选时窗 · 未正式预约'}</text>
   </g>})}
   <text x="130" y="213" fill="#64748b" fontSize="12">三条候选同窗只解释本例资源配合，不证明真实可用、可行或已采纳。</text>
  </svg></div>
  <p className="notice">{review.explanation}</p>
  <p>本例设备、模具和人员候选一起移动；正式资源行及原仿真身份仍须核对，不改写原候选。实际生产可按真实资源模型选择纯人工等方式，不强迫每项任务都有设备。</p>
 </>;
}
