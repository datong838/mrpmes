import React,{useState} from 'react';
import {reviewPresentationRevision} from './ReviewScenario';
export function fieldQualityScenario(objectKey,{kind='measured',type='numeric',raw='',boolean='',reason='',origin='manual_entry'}={}){
 const measured=kind==='measured',isBoolean=measured&&type==='boolean';
 const hasValue=measured&&(isBoolean?['true','false'].includes(boolean):String(raw).trim()!=='');
 const value=hasValue?(isBoolean?boolean==='true':String(raw)):null;
 return {prototypeOnly:true,advisoryOnly:true,presentationRevision:reviewPresentationRevision,pageId:'QLT-02',objectKey,title:'现场质量原值准备',
  groups:[{title:'本次未保存的观察准备',rows:[['对象',objectKey],['观察类别',kind],['实际来源方式',origin],['本地试填类型',measured?type:'不产生测量值'],['是否明确填写',hasValue],['本次原值',value,measured?(isBoolean?'布尔false不按未填处理':'保输入原文本，不自动舍入/转数据库值'):'本类不产生测量值，不补0或false',{literal:true,nullLabel:measured?'尚未填写':kind==='missing'?'无测量值（缺测）':'无测量值（不适用）'}],['缺测/不适用说明',!measured?reason||null:'本处不适用',undefined,{literal:true}],['实际检测人/时点/仪器校准','尚未采集，不以登录人/现在时间补'],['原观察/正式结果集','尚未形成']]}],
  limitations:['本地准备不是原生检验正文；数值精度/单位、真实指标与样本、原物理效果/方法校准及固定来源仍核准确表单。','没有创建测量尝试、原观察、结果集或质量放行；缺测和NA不带隐藏的旧测量值。']};
}
export function FieldQualityReview({objectKey,actions,openAction}){
 const [kind,setKind]=useState('measured'),[type,setType]=useState('numeric'),[raw,setRaw]=useState(''),[boolean,setBoolean]=useState(''),[reason,setReason]=useState(''),[origin,setOrigin]=useState('manual_entry');
 const snapshot=fieldQualityScenario(objectKey,{kind,type,raw,boolean,reason,origin}),row=snapshot.groups[0].rows.find(r=>r[0]==='本次原值'),value=row[1];
 const numericNeedsReview=kind==='measured'&&type==='numeric'&&raw.trim()!==''&&!/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(raw);
 const action=actions.find(a=>a.code==='inspection.submitResult');
 return <section className="field-count-review"><h3>检验原值准备</h3>
 <label className="stack-label">实际来源方式<select value={origin} onChange={e=>setOrigin(e.target.value)}><option value="manual_entry">人工原值录入</option><option value="received_input">已有原输入接收</option></select></label>
 <p className="muted">{origin==='manual_entry'?'人工记录不用先上传每个值，但仍核实际测量和方法/校准。':'接收原输入须固定真实原件与映射；本处没有生成或选择虚构原件。'}</p>
 <label className="stack-label">观察类别<select value={kind} onChange={e=>setKind(e.target.value)}><option value="measured">实测原值</option><option value="missing">缺测事实</option><option value="not_applicable">有据不适用</option></select></label>
 {kind==='measured'?<><label className="stack-label">本次试填类型<select value={type} onChange={e=>{setType(e.target.value);setRaw('');setBoolean('')}}><option value="numeric">数值原文本</option><option value="boolean">明确布尔值</option><option value="text">文本原值</option></select></label>
 {type==='boolean'?<label className="stack-label">布尔原值<select value={boolean} onChange={e=>setBoolean(e.target.value)}><option value="">尚未测得</option><option value="true">true · 明确为是</option><option value="false">false · 明确为否</option></select></label>:<label className="stack-label">{type==='numeric'?'数值原文本':'文本原值'}<input aria-label={type==='numeric'?'质量数值原文本':'质量文本原值'} inputMode={type==='numeric'?'decimal':'text'} value={raw} onChange={e=>setRaw(e.target.value)} placeholder="未测保持空白；0明确填写"/></label>}
 {numericNeedsReview&&<p className="notice error">本处格式需核对；原文本仍保留，不自动截取或舍入。实际类型与精度守卫另核准确正文。</p>}
 </>:<><label className="stack-label">{kind==='missing'?'缺测原因说明':'不适用依据说明'}<textarea value={reason} onChange={e=>setReason(e.target.value)} placeholder="说明原因；真实证据仍在准确表单核对"/></label><p className="notice">不产生数值、文本或布尔测量；也不夹带本页先前隐藏的试填值。说明文字本身不证明NA获准。</p></>}
 <div className="field-count-value" role="status"><span>本次未保存原值</span><strong>{kind!=='measured'?(kind==='missing'?'缺测 · 无测量值':'不适用 · 依据另核'):value===null?'尚未填写':typeof value==='boolean'?String(value)+'（明确布尔值）':value}</strong><small>不判定合格，不直接放行</small></div>
 <p>实际检测人、报告人、时点与仪器/校准分别核对；预留不等启动，失败也可能损坏，unknown只取原尝试证据，不重发测量。</p>
 <button className="primary" disabled={!action} onClick={()=>openAction({...action,reviewObject:objectKey,reviewScenario:snapshot})} data-drilldown-kind="task">进入准确检验结果准备</button>
 <p className="footnote">这里只准备三种值类型；证据附件及完整结果选择仍在原准确表单。原值摘要不自动填入原生正文，也不创建use/attempt占位。同对象已有原评审时先恢复原记录，当前试填不覆盖原摘要。</p>
 </section>;
}
