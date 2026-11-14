import React, { useState } from 'react';
import './crossDeviceHandoffDemo.css';

const steps=[
 {id:'desktop',label:'桌面发起',status:'已发起 · 待移动接续',title:'桌面创建来料核对单',description:'仓管员在桌面端核对供应商、物料与到货数量，发起接力后交移动端继续。',facts:[['接力单据','DH-2026-052'],['供应商 / 物料','华源材料 · 6063 铝棒'],['数量 / 状态','1,000 千克 · 待移动接续']],href:'#warehouse-receiving-demo',action:'查看桌面收货'},
 {id:'mobile',label:'移动续办',status:'待续办 · 已核 2/3',title:'移动端接续核对与拍照',description:'仓管员在移动端接续同一张 DH-2026-052，核对包装、磅重并补拍照片；未完成前不提交收货。',facts:[['接力单据','DH-2026-052'],['已核 / 待核','供应商、物料已核；外包装待核'],['允许动作','接续、补拍、退回桌面']],href:'#warehouse-mobile-receiving-demo',action:'查看移动收货'},
 {id:'quality',label:'质量跟进',status:'待检查',title:'质量岗位另行查看待检资料',description:'移动端提交后交质量岗位查看待检批次；暂收不代表质量已合格。',facts:[['待检批次','SH-2026-016'],['数量 / 状态','1,000 千克 · 待检'],['下一步责任岗','质量检验']],href:'#quality-task-route',action:'查看质量工作路线'},
];
const handoff={desktop:['桌面收货单 DH-2026-052','仓管员 · 移动续办','供应商、物料与到货数量'],mobile:['移动接续单 DH-2026-052','质量人员 · 检查准备','外包装、磅重与待检状态'],quality:['待检批次 SH-2026-016','仓管员 · 后续核对','检查状态及收货后续事项']};
import {TodoTable} from '../endpointOverview/EndpointOverview';
export default function CrossDeviceHandoffDemo(){return <TodoTable title="跨端接力 · 待办（桌面发起 → 移动续办）" kicker="终端协同 / 跨端接力" rows={[
 {no:'JL-2026-006',item:'桌面发起 → 移动续办 · 来料核对',state:'待续办',tone:'warning',owner:'质检员 李岚',stage:'移动续办',detail:'桌面发起的草稿在移动端续办，单号 JL-2026-006 不变。'},
 {no:'JL-2026-007',item:'续办记录回传桌面',state:'待回传',tone:'info',owner:'计划员 何静',stage:'回传核对',detail:'续办完成后回传，桌面端按同一单号查看。'},
]} doc={[['发起端','桌面工作区'],['续办端','移动作业'],['关联单号','JY-2026-036'],['待办','2 条']]} hint="桌面发起 → 移动续办为同一单据的跨端接力；单号不变，不新建单据。"/>;}
function __LegacyCrossDeviceHandoffDemo(){
 const [selected,setSelected]=useState('notice');const item=steps.find(step=>step.id===selected);
 const index=steps.findIndex(step=>step.id===selected);
 const [notes,setNotes]=useState({notice:'',desktop:'',mobile:'',quality:''});
 return <main className="cdh-page"><header className="cdh-header"><div><p>多端体验 / 任务接力</p><h1>来料核对跨端接力</h1><span>桌面发起、移动续办、质量跟进。</span><p className="cdh-state">当前状态：DH-2026-052 已在桌面发起，移动端已核 2 / 3 项，外包装待核，尚未提交收货。</p></div><a href="#endpoint-overview">返回六端工作体验</a></header>
 <div className="cdh-notice">桌面发起端为 #warehouse-receiving-demo，移动续办端为 #warehouse-mobile-receiving-demo；两页共用同一接力单 DH-2026-052，但本页不自动带入或提交业务。</div><div className="cdh-layout"><section className="cdh-card"><h2>选择接力环节</h2><p>选择环节查看工作内容。</p><div className="cdh-list">{steps.map((step,index)=><button type="button" key={step.id} aria-pressed={selected===step.id} onClick={()=>setSelected(step.id)}><b>0{index+1}</b><strong>{step.label}</strong><span>{step.status}{notes[step.id].trim()?' · 有草稿':''}</span></button>)}</div></section>
 <section className="cdh-card cdh-detail" aria-live="polite"><div className="cdh-title"><div><p>来料核对 / {item.label}</p><h2>{item.title}</h2></div><span>{item.status}</span></div><p>{item.description}</p><h3>查看资料</h3><dl>{item.facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><details className="cdh-check" key={selected}><summary>查看交接核对内容</summary><dl><div><dt>本环节资料</dt><dd>{handoff[selected][0]}</dd></div><div><dt>后续协作岗位</dt><dd>{handoff[selected][1]}</dd></div><div><dt>需要核对</dt><dd>{handoff[selected][2]}</dd></div><div><dt>本环节交接草稿</dt><dd>{notes[selected].trim()||'尚未填写'}</dd></div></dl><p>草稿仅在本页查看；进入相关工作区后，请重新选择并核对资料。</p></details>{index>0&&<details className="cdh-check"><summary>查看上一环节草稿</summary><p>{steps[index-1].label}：{notes[steps[index-1].id].trim()||'尚未填写'}</p><small>用于本页查看，不代表已发送或接收。</small></details>}<section className="cdh-draft"><h3>本环节交接说明</h3><p>各环节分别记录待核事项，切换时保留本页草稿。</p><label>交接说明<textarea rows="3" value={notes[selected]} onChange={event=>setNotes(previous=>({...previous,[selected]:event.target.value}))} placeholder="例如：到货数量待核对" /></label><div className="cdh-draft-result" role="status"><strong>{item.label} · 草稿</strong><p>{notes[selected].trim()||'尚未填写交接说明。'}</p><small>本地预览，不发送到其他端或改变单据。</small></div></section><div className="cdh-next"><strong>继续查看</strong><p>进入后请重新选择相应单据或任务。</p><a href={item.href}>{item.action} →</a><div className="cdh-switch">{index>0&&<button type="button" onClick={()=>setSelected(steps[index-1].id)}>← {steps[index-1].label}</button>}{index<steps.length-1&&<button type="button" onClick={()=>setSelected(steps[index+1].id)}>查看下一环节：{steps[index+1].label} →</button>}</div></div></section></div></main>;
}
