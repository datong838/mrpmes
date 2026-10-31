import React,{useEffect,useRef,useState} from 'react';
import {DesignTool} from '../../shared/DesignReviewTools';
import {observeComposeReadiness} from './composeReadinessModel.js';
import './composeSourceReadiness.css';
const names={spec:'技术规格',route:'工艺路线',bom:'用料清单',quality:'检验标准'};
const relationName={spec_route_id:'工艺路线对应本技术规格',spec_route_version:'路线引用的规格版本一致',route_bom_id:'用料清单对应本工艺路线',route_bom_version:'用料清单引用的路线版本一致',quality_spec_id:'检验标准对应本技术规格',quality_spec_version:'检验标准引用的规格版本一致',quality_route_id:'检验标准对应本工艺路线',quality_route_version:'检验标准引用的路线版本一致',quality_tenant:'检验标准与技术规格属于同一企业',quality_route_coverage:'检验标准完整覆盖路线各工序',spec_route_tenant:'技术规格与路线属于同一企业',route_bom_tenant:'路线与用料清单属于同一企业',all_route_step_keys:'全部用料均对应路线中的工序'};
const statuses={missing:'尚未关联原稿',current_received:'当前原稿已保存',pending_original:'保存结果待查询',pending:'保存结果待查询',denied:'无原稿读取权限',owner_ended:'原稿会话已结束',missing_owner_or_reader:'原稿未接入',unsaved:'尚未保存',source_changed:'上游原稿已变化',not_received:'保存结果尚未收到',readable:'当前可读'};
const gapName=g=>({'trustedContext.currentAuthorizationRows':'核对整包编制岗位和企业范围的当前授权','specOriginal + specObservation':'补齐产品规格主资料与当前版本原件','primaryDependencyOriginal':'固定本次规格对应的完整工程依赖','engineeringPolicyOriginal':'核对本工程适用的工程治理规则','members/*/physical source':'补齐技术规格、路线、用料清单的原始编制记录与引用','members/quality':'关联本工程的检验标准原稿','codecConformance':'核对各份原始编制记录是否完整、可被整包接收','qualityApplicability':'完成当前检验标准的适用要求审签','programPremises':'补齐全部公式用料的固定程序及适用依据','members/quality/sourceQualification/0':'补齐路线工序、参数配置与定义的完整受控来源','members/quality/sourceQualification/1':'核对各工序检验标准原记录的完整性'})[g.slot]||'核对本项来源及责任';
export default function ComposeSourceReadiness({sessions,initialOpen=false,onReturn}){
 const [open,setOpen]=useState(initialOpen),[view,setView]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),reading=useRef(false);
 const readOriginal=()=>{if(reading.current)return;reading.current=true;setBusy(true);setError('');requestAnimationFrame(()=>requestAnimationFrame(()=>{try{setView(observeComposeReadiness(sessions));}catch{setError('当前原稿暂时不能读取，请保留本次原稿后重新核对。');}finally{reading.current=false;setBusy(false);}}));};
 useEffect(()=>{if(open)readOriginal();},[open,sessions?.specSession,sessions?.routeSession,sessions?.bomSession,sessions?.rootSession,sessions?.qualityOwner,sessions?.qualityParticipationOwner]);
 return <section className="emt-card csr" aria-label="工程整包四稿核对"><h3>工程整包四稿核对</h3><p>核对同一产品的技术规格、工艺路线、用料清单和检验标准，再办理整包校验与独立审查。</p><div className="emt-actions"><button aria-expanded={open} onClick={()=>setOpen(x=>!x)}>{open?'收起四稿核对':'核对本次四份原稿'}</button>{open&&<button disabled={busy} onClick={readOriginal}>重新读取当前原稿</button>}{onReturn&&<button onClick={onReturn}>返回检验标准与适用要求</button>}</div>{busy&&<p role="status">正在读取四份原稿及当前来源，请稍候。</p>}{error&&<p role="alert">{error}</p>}{open&&view&&<>
 <div className="emt-table-scroll"><table><thead><tr><th>工程原稿</th><th>当前版本</th><th>原稿状态</th><th>发布来源核对</th></tr></thead><tbody>{view.roles.map(r=><tr key={r.role}><td>{names[r.role]}</td><td>{r.currentHead?'第'+r.currentHead.version+'版':'待核对'}</td><td>{statuses[r.state]||'当前状态待核'}</td><td>{r.physicalSourceState==='typed_LOCAL_rows_received'?'标准原记录已核，适用来源待齐':r.physicalSourceState==='typed_LOCAL_rows_references_unresolved'?'编制记录已核，关联依据待补齐':r.currentHead?'原始编制记录与引用待接续':'请先取得当前原稿'}</td></tr>)}</tbody></table></div>
 <details><summary>四稿关联：{view.relations.filter(r=>r.state==='matched').length}项一致，{view.relations.filter(r=>r.state!=='matched').length}项待处理</summary><ul>{view.relations.map(r=><li key={r.code}>{r.state==='matched'?'已核一致':r.state==='mismatch'?'关联不一致':'尚不能核对'} · {relationName[r.code]||'原稿关联待核'}</li>)}</ul></details>
 {sessions?.qualityOwner&&<p>检验要求适用规则：{view.qualityParticipation.state==='current_received'?'已签发，覆盖本版'+view.qualityParticipation.sourceCount+'条要求':'待核对本版已签发规则'}</p>}
 <h4>提交前需要完成</h4><ol>{view.gaps.map(g=><li key={g.slot}>{gapName(g)}</li>)}</ol>
 {view.programRequirement==='required_for_every_formula_line'&&<p role="status">本用料清单包含公式用量，须逐项核对其程序与适用依据。</p>}
 <button disabled={!view.canPrepareCompose}>组合并提交工程整包校验</button><p role="status">上述来源尚未齐全，当前不能提交整包校验。已保存的原稿保留，可继续补齐相应材料。</p>
 <DesignTool title="工程整包四稿完整来源与缺项"><p>本次按实际原拥有者读取，不将旧JSON、四个摘要、typed行解码或其它事项的批准当作完整来源资格；本动作不生成控制单、校验报告或发布结果。</p><pre>{JSON.stringify(view,null,2)}</pre></DesignTool>
 </>}</section>;
}
