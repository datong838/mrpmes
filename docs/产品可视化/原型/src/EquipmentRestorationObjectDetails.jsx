import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function EquipmentRestorationObjectDetails({detail,page,model,product,source,initialSection='acceptance'}){
 const [section,setSection]=useState(initialSection),u=detail.downtimeUnionExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">同依据双验收 / 技术资格 / 实际现场 / 停机区间</p><h2>设备验收与有限恢复</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['acceptance','安全与功能两类验收'],['restoration','有限范围与当前资格'],['downtime','真实停机与并集时长'],['handoff','现场开工与计划重核']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='acceptance'&&<><div className="two-column">{card(detail.safetyAcceptance)}{card(detail.functionAcceptance)}</div><div className="handoff-steps"><span>同设备 / 同完成或投用依据</span><b>→</b><span>真实安全与功能两类合格</span><b>→</b><span>自然人独立与完整测试映射</span></div>
 <p>两条功能合格不代安全加功能。投用依据不造维修单/完成ID；安全验收不造假产品批次，真实试产才核产品检验。不同账号不证明不同自然人，完整参与人/提交人都核。</p>
 <p className="notice">数值/文本/布尔/未知每项恰一，false是原值不是空；必检未知不能pass。1—1000检查输入与结果逐项完整映射，下载失败原key重读，不重新验一次。专业pass只是合成选择，原验收值仍未读。</p></>}
 {section==='restoration'&&<><div className="two-column">{card(detail.restoration)}{card(detail.qualification)}</div><div className="compare-grid"><article className="order-grain-card"><h3>限定原依据、范围、时窗</h3><p>同设备真实资源关系、工序/产品/负载、有限窗或明确直到撤销分别核。未知有效期不当无限期；equipment.id不冒resource.id，原批准与最早到期另核。</p></article><article className="order-grain-card"><h3>当前资格要重新读取</h3><p>历史restoration保留，旧posted/ready不授永久开工。新失败按同basis/当前依赖及范围判影响，必要同步限制；无关旧失败不机械撤全机。</p></article></div>
 <p className="notice">初生unknown不自动合格，台账active不等技术ready。全部故障、占用、日历能力、质量及当前批准另核，关一维修单不放掉另一故障。</p></>}
 {section==='downtime'&&<>{card(detail.downtime)}{u?<><div className="assignment-timeline" role="img" aria-label="独立停机08至10与09至11重叠示例"><div style={{left:0,top:8,width:'66.66%'}}>原因A 08—10</div><div style={{left:'33.33%',top:66,width:'66.66%'}}>原因B 09—11</div></div><div className="qualification-preview"><div><b>独立设备不可用并集</b><strong>3小时</strong></div><div><b>独立原因责任累计</b><strong>4小时</strong></div><div><b>当前真实时长</b><strong>尚未读取</strong></div></div></>:<p className="notice error">本例一段起点未知，不补午夜，不计0小时，不能归约成完整不可用时长。</p>}
 <p className="notice">独立已知区间例的并集3小时与原因2+2=4小时是两种口径；未知起点情境不采用这两个数值，不能冒设备不可用4。真实结束逐区间核现场依据，不把验收时间复制结束所有停机；NULL结束标原open不冒已恢复。</p><button onClick={()=>navigate('reports','RPT-020')} data-drilldown-kind="navigation">设备停机输出原粒度</button></>}
 {section==='handoff'&&<><div className="qualification-preview"><div><b>技术资格</b><strong>当前待核</strong></div><div><b>现场空闲与占用</b><strong>当前待核</strong></div><div><b>具体作业准入</b><strong>当前待核</strong></div></div>
 <p>验收合格或有限技术恢复不清无关hold、不重排旧预约、不放行产品、不下达PLC开机。现场idle观察也不代技术资格或任务准入；未知不从专业checkbox补成现场空闲。</p>
 <div className="handoff-steps"><span>原恢复事实及当前限制</span><b>→</b><span>计划重核资源 / 材料</span><b>→</b><span>现场当前开工条件</span></div>
 <p className="notice">原unknown只查原key/原Schema，通知重投不重做验收或恢复。AI整理有权证据与缺项，不代签自然人独立性或发送启停指令。</p><button onClick={()=>navigate('workspace','SHOP-03')} data-drilldown-kind="navigation">真实观察与独立占用</button><button onClick={()=>navigate('workspace','PLN-02')} data-drilldown-kind="navigation">计划重新核当前可用</button></>}
 </section>;
}
