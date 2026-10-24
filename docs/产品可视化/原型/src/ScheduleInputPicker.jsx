import React,{useState} from 'react';

const schemaDirectory='docs/system/新MES系统设计/全波次设计附件/U21完整契约/consumers444/contracts/';
const supported=['schedule.simulate','schedule.release','schedule.change'];
export function frozenScheduleInputFields(rows){
 const id=rows.find(f=>f.path==='payload.inputSnapshotId'),digest=rows.find(f=>f.path==='payload.inputDigest');
 if(!id||!digest||id.type!=='string'||digest.type!=='string'||id.constraints?.format!=='uuid'||digest.constraints?.pattern!=='^[0-9a-f]{64}$')return null;
 if(!supported.some(code=>id.source?.path===schemaDirectory+code+'--one.business.schema.json')||id.source.path!==digest.source?.path||id.source.sha256!==digest.source.sha256)return null;
 return {id,digest,simulation:id.source.path.endsWith('/schedule.simulate--one.business.schema.json')};
}
// Explicit local samples; these identifiers and digests do not attest to real captures.
export const frozenScheduleSamples=[
 {key:'A',name:'固定输入样例甲',id:'00000000-0000-4000-8000-000000000041',digest:'a'.repeat(64),available:true,note:'演示引用同一份原冻结输入；来源、任职帧和算法仍须按实际原件读取。'},
 {key:'B',name:'固定输入样例乙',id:'00000000-0000-4000-8000-000000000042',digest:'b'.repeat(64),available:true,note:'独立的另一份合成冻结输入；更换后旧仿真或批准不自动适用。'},
 {key:'missing',name:'必要来源未齐样例',available:false,note:'当前缺少必要原件，不能只补标识或摘要就当输入完整。'}
];
export function selectedFrozenScheduleSample(values,prefix=''){
 return frozenScheduleSamples.find(row=>row.available&&row.id===values[prefix+'payload.inputSnapshotId']&&row.digest===values[prefix+'payload.inputDigest'])||null;
}
export function ScheduleInputPicker({fields,values,onChange,prefix=''}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const idKey=prefix+'payload.inputSnapshotId',digestKey=prefix+'payload.inputDigest';
 const selected=selectedFrozenScheduleSample(values,prefix),existing=!!(values[idKey]||values[digestKey]);
 const choices=frozenScheduleSamples.filter(row=>(row.name+row.note).includes(query.trim()));
 return <div className="typed-field reference-field">
  <span>原冻结排程输入与内容摘要</span><small>两个必填位置 · 同一原输入一起选择</small>
  <div className="reference-selection"><div><strong>{selected?selected.name:existing?'已有试填引用，待核同一原件':'尚未选择原冻结输入'}</strong><small>{selected?'仅本地合成选择；完整性、可行性与授权仍待核':'不凭摘要字符串推定来源完整，也不静默改已有输入'}</small></div><button type="button" onClick={()=>setOpen(!open)}>{open?'收起冻结输入候选':'选择冻结输入样例'}</button>{existing&&<button type="button" onClick={()=>{onChange(idKey,undefined);onChange(digestKey,undefined)}}>清除冻结输入选择</button>}</div>
  <p>{fields.simulation?'仿真沿原冻结输入及原任职帧，不暗换今天人员或来源。':'释放或变更仍须另核当前人员窗口、资源预约、材料、批准及完整来源；选定原输入不代表已可正式采纳。'}</p>
  {open&&<section className="reference-candidates" aria-label="原冻结排程输入候选"><p>全部为本地合成样例，未查询排程服务。试选同时替换标识与摘要；求解种子和其它输入保持，旧仿真与批准不自动继承。</p><label className="stack-label">筛选冻结输入样例<input value={query} onChange={e=>setQuery(e.target.value)}/></label>{choices.length?choices.map(row=><article className="reference-option" key={row.key}><div><strong>{row.name}</strong><span className="pill">{row.available?'可试选 · 不证明ready':'缺源 · 不可试选'}</span></div><p>{row.note}</p><button type="button" disabled={!row.available} onClick={()=>{onChange(idKey,row.id);onChange(digestKey,row.digest);setOpen(false)}}>{row.available?'试选'+row.name:'缺少来源，不能试选'}</button></article>):<p role="status">没有匹配的本地样例；未查询真实输入。</p>}</section>}
  <details><summary>核对已选引用与两个原结构位置</summary><dl className="preview-values"><dt>原冻结输入标识</dt><dd>{values[idKey]||'尚未选择'}</dd><dt>原输入内容摘要</dt><dd>{values[digestKey]||'尚未读取'}</dd></dl><p>标识与摘要分别保留原UUID和64位小写十六进制结构；样例仅展示选择，未运行完整契约校验。</p><code>{idKey} / {digestKey}</code></details>
 </div>;
}
