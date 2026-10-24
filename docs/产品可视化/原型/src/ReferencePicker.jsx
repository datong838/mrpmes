import React,{useState} from 'react';

// Deliberately not a document registry: these are synthetic chooser states.
const examples=[
 {key:'current',title:'当前字段的固定原件示例',revision:'R03',state:'候选可试选',available:true,note:'只演示选定固定修订；真实用途、租户、签发者、正文、摘要和当前权限仍由服务核验。'},
 {key:'withdrawn',title:'来源已失效的示例',revision:'R02',state:'不可选择',available:false,note:'当前指导用途所需来源已经失效；旧历史仍按其原用途保留。'},
 {key:'incomplete',title:'来源尚未采齐的示例',revision:'待核',state:'不可选择',available:false,note:'缺少固定正文或必要来源，不能用文件名、标识或complete常量补成完整。'}
];
export function ReferencePicker({label,requirement,fieldPath,value,onChange}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const id='DEMO-REF-'+encodeURIComponent(fieldPath)+'-R03';
 const selected=value===id;
 const choices=examples.filter(x=>(x.title+x.state+x.revision).includes(query.trim()));
 return <div className="typed-field reference-field">
  <span>{label}</span><small>{requirement}</small>
  <div className="reference-selection"><div><strong>{selected?'已选固定原件示例 · R03':value?'历史试填标识，尚待重新核对':'尚未选择'}</strong><small>{selected?'评审选择已保留，尚未证明业务准入':'从候选中查看版本和缺项后选择'}</small></div><button type="button" onClick={()=>setOpen(!open)}>{open?'收起候选':selected?'更换原件示例':'选择原件示例'}</button>{value&&<button type="button" onClick={()=>onChange('')}>清除选择</button>}</div>
  {open&&<section className="reference-candidates" aria-label={label+'原件候选'}><p>以下全部为合成选择器样例，未连接文件库，不含真实私有标题或正文。</p><label className="stack-label">筛选本地原件样例<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="按示例名称、版本或可选状态筛选"/></label>{choices.length?choices.map(x=><article className="reference-option" key={x.key}><div><strong>{x.title}</strong><span className="pill">{x.revision} · {x.state}</span></div><p>{x.note}</p><button type="button" disabled={!x.available} onClick={()=>{onChange(id);setOpen(false)}}>{x.available?'试选此固定修订':'缺项或失效，不能试选'}</button></article>):<p role="status">没有匹配的本地示例；不会假称查到真实原件。</p>}</section>}
  <small>真实系统应只返回当前受权候选；每次加载正文、预览、提交与交付仍重核，选择本身不批准或补齐来源。</small>
  <code>{fieldPath}</code>
 </div>;
}

export function ReferencePreviewValue({value}){const object=typeof value==='string'&&value.match(/^DEMO-OBJECT-payload\.(legalEntity|site|customer)-(A|B)$/);const reference=typeof value==='string'&&value.startsWith('DEMO-REF-');return reference||object?<><span>{object?({legalEntity:'法人主体',site:'工厂',customer:'客户'}[object[1]]+'示例'+(object[2]==='A'?'甲':'乙')):'已选固定原件示例 · R03'}（尚未核准真实来源）</span><details><summary>评审引用标识</summary><code>{value}</code></details></>:value||'尚未填写'}

export function ObjectReferencePicker({label,path,values,onChange}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const rows=[{id:'DEMO-OBJECT-'+path+'-A',name:label+'示例甲',version:'3'},{id:'DEMO-OBJECT-'+path+'-B',name:label+'示例乙',version:'5'}];
 const selected=rows.find(r=>r.id===values[path+'.id']&&r.version===values[path+'.expectedVersion']);
 function select(row){onChange(path+'.id',row.id);onChange(path+'.expectedVersion',row.version);setOpen(false)}
 return <div className="typed-field reference-field"><span>{label}</span><small>必填 · 对象身份与读取版本一起选择</small><div className="reference-selection"><div><strong>{selected?selected.name:'尚未选择本次对象'}</strong><small>{selected?'本例读取版本 '+selected.version+'；当前服务状态仍待核':'不凭名称猜标识，也不默认写版本1'}</small></div><button type="button" onClick={()=>setOpen(!open)}>{open?'收起对象候选':'选择'+label+'示例'}</button>{(values[path+'.id']||values[path+'.expectedVersion'])&&<button type="button" onClick={()=>{onChange(path+'.id','');onChange(path+'.expectedVersion','')}}>清除{label}选择</button>}</div>{open&&<section className="reference-candidates" aria-label={label+'对象候选'}><p>本地合成样例，未查询实际主数据。身份与版本不证明权限、客户信用、厂区适用或商业准入。</p><label>筛选{label}示例<input value={query} onChange={e=>setQuery(e.target.value)}/></label>{rows.filter(r=>r.name.includes(query.trim())).map(r=><article className="reference-option" key={r.id}><div><strong>{r.name}</strong><span className="pill">读取版本 {r.version}</span></div><p>选择后保留这次读取版本，不随今日新版静默推进。</p><button type="button" onClick={()=>select(r)}>选择{r.name}</button></article>)}</section>}<small>变更对象后须重新核对依赖、来源与批准；这里没有真实数据读取或正式校验。</small><code>{path+'.id'} / {path+'.expectedVersion'}</code></div>
}
