import React from 'react';
import {nullTrialState} from './form-null-trial';
export function ExplicitNullTrialInput({field,label,value,onChange}){
 const state=nullTrialState(value);
 return <div className="typed-field explicit-null-trial" data-null-trial-path={field.path}><span>{label}</span><p>本分支要求明确空值（NULL）。阅读分支不会清掉旧试填；只有点击下方按钮才替换本字段。</p><output aria-live="polite">{state.text}</output><button type="button" onClick={()=>onChange(null)}>试填明确空值</button><small>只改本字段；其它行、原引用、版本、零值和原请求键保持。分支适用性与完整契约编码仍需核对。</small><code>{field.path}</code></div>;
}
