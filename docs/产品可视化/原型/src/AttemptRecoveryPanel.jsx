import React from 'react';
import {browserAttemptStore,reviewScope} from './attempt-store';
import {actionName} from './design';
export function AttemptRecoveryPanel({page,product,role='all',client='desktop',openAction}){
 const records=browserAttemptStore().list({scope:reviewScope(role,client),units:page.actualActions.map(a=>a.unit)}).filter(r=>r.step==='result'&&r.scenario==='unknown');
 if(!records.length)return null;
 return <details className="notice error"><summary>{records.length}个原评审尝试仍unknown · 按原键恢复</summary><p>只列本标签同origin、当前评审岗位/端与本工作区的合成记录；不是正式待办、receipt或运行授权。另一个对象的尝试不混入本对象提交。</p><div className="attempt-recovery-list">{records.map(r=>{const a=product.actions.find(a=>a.unit===r.unit);return <div className="constraint" key={r.requestKey}><strong>{r.values.object} · {a?actionName(a):r.unit}</strong><p>原修订{r.version} · 已查{r.lookupCount||0}次 · unknown</p><code>{r.requestKey}</code>{a&&<button onClick={()=>openAction({...a,reviewObject:r.values.object,reviewRequestKey:r.requestKey})} data-drilldown-kind="task">恢复此原尝试</button>}</div>})}</div></details>
}
