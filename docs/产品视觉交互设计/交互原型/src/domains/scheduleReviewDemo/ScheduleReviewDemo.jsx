import React, {useState} from 'react';
import './scheduleReviewDemo.css';

const plans = [
  {id:'a',label:'候选方案 A',time:'11 月 25 日 08:00–12:00',equipment:'挤压机 EX-01',material:'6063 铝棒 · 计划领用 1,000 千克',check:'核对 EX-01 现场状态和铝棒准备情况。'},
  {id:'b',label:'候选方案 B',time:'11 月 26 日 13:00–17:00',equipment:'挤压机 EX-02',material:'6063 铝棒 · 计划领用 1,000 千克',check:'核对 EX-02 计划时段、现场状态和材料到位情况。'},
];

export default function ScheduleReviewDemo() {
  const [selected,setSelected] = useState('a');
  const [equipment,setEquipment]=useState('挤压机 EX-01'),[date,setDate]=useState('2026-11-25'),[quantity,setQuantity]=useState('100'),[draft,setDraft]=useState(null);
  const valid=date&&quantity!==''&&Number(quantity)>0&&Number(quantity)<=100&&Number.isFinite(Number(quantity));
  const current = plans.find(item=>item.id===selected);
  return <main className="srd-page">
    <header className="srd-header"><div><p>计划与排程 / 方案审阅</p><h1>查看排程候选方案</h1><span>选择候选，核对时间、设备和材料条件。</span></div><a href="#planning-journey">返回计划跟进</a></header>
    <div className="srd-notice">以下为本地资料，查看不会生成生产单或下达派工。</div>
    <section className="srd-summary"><div><span>生产单</span><strong>SC-2026-101</strong><small>6063 型材 · 100 支</small></div><div><span>计划数量</span><strong>100 支</strong><small>挤压工序</small></div><div><span>方案状态</span><strong>待审阅</strong><small>两项候选均未发布</small></div></section>
    <div className="srd-layout"><section className="srd-card"><h2>选择候选</h2><p>分别查看两种计划安排。</p><div className="srd-options" aria-label="排程候选">{plans.map(item=><button key={item.id} type="button" aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)}><span>{item.label}</span><small>{item.equipment} · {item.time}</small></button>)}</div><div className="srd-reminder"><strong>候选不等于已承诺</strong><p>仿真不等于释放排程；EX-01、EX-02 的时段与 6063 铝棒到位情况仍需人工核对，资源池保持可调整。</p></div><details className="srd-draft"><summary>编辑排程草稿</summary><p>本草稿不改变上方候选方案。</p><label>计划设备<select value={equipment} onChange={e=>{setEquipment(e.target.value);setDraft(null)}}><option>挤压机 EX-01</option><option>挤压机 EX-02</option></select></label><label>计划日期<input type="date" value={date} onChange={e=>{setDate(e.target.value);setDraft(null)}} /></label><label>计划数量（支）<input type="number" min="1" max="100" step="1" value={quantity} onChange={e=>{setQuantity(e.target.value);setDraft(null)}} /></label>{!valid&&<p role="status">请填写日期和大于 0、不超过 100 支的数量。</p>}<button type="button" disabled={!valid} onClick={()=>setDraft({equipment,date,quantity})}>预览安排</button>{draft&&<div className="srd-draft-preview" aria-live="polite"><strong>草稿预览 · 未发布</strong><p>{draft.date} · {draft.equipment} · {draft.quantity} 支</p><small>预约不等于设备实际空闲；本预览不预留设备、不发布或派工。</small></div>}</details></section>
      <section className="srd-card srd-detail" aria-live="polite"><div className="srd-detail-head"><div><p className="srd-kicker">生产单 SC-2026-101 / 排程候选</p><h2>{current.label}</h2></div><span>待审阅 · 未发布</span></div><dl className="srd-facts"><div><dt>计划时间</dt><dd>{current.time}</dd></div><div><dt>计划设备</dt><dd>{current.equipment}</dd></div><div><dt>材料条件</dt><dd>{current.material}</dd></div><div><dt>任务数量</dt><dd>100 支</dd></div></dl><div className="srd-note"><strong>待核事项</strong><p>{current.check}</p></div><div className="srd-next"><strong>下一步</strong><p>计划员与设备岗位核对 EX-01、EX-02 条件后再讨论方案；本页不批准或发布。</p><a href="#planning">查看计划工作区 →</a><small>进入工作区后请重新选择生产单，页面不会自动带入。</small></div></section></div>
  </main>;
}
