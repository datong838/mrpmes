import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function ActualObservationObjectDetails({detail,page,model,product,source,initialSection='current'}){
 const [section,setSection]=useState(initialSection);
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source} valueLabels={{idle:'空闲（idle）',occupied:'占用（occupied）',unknown:'未知（unknown）'}}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">当前认知 / 原观察 / 未归属事实 / 有据限制</p><h2>现场观察与独立清空</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['current','当前认知与清空'],['history','原观察与采纳'],['unassigned','未归属占用'],['occurrence','已发生核实与交接']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='current'&&<><div className="qualification-preview"><div><b>本例最后已知占用</b><strong>{detail.clearedExample?'已清空例':'仍待核实'}</strong></div><div><b>本例当前认知</b><strong>{detail.currentExample}</strong></div><div><b>真实全资源状态</b><strong>尚未读取</strong></div></div>
 <div className="notice"><strong>{detail.clearedExample?'清最后已知占用后仍未知':detail.idle?'本例假定新完整空闲观察':'未知不等空闲'}</strong><p>{detail.clearedExample?'原空闲选择不沿用为清空后的新证明。正式清空要追加同资源unknown观察并更新当前来源；本地按钮没有生成真实观察或resolution。':'现有hold、原观察及新鲜度、真实资源范围另核。零条查询结果与没有现场确认不能证明空闲。'}</p></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>物理占用解除</h3><p>同原hold、资源、版本、真实释放时间与证据。是否独立批准按已准企业政策，不硬写所有清空都审批或都免审批。</p></article><article className="order-grain-card"><h3>管理限制解除</h3><p>有据范围及原处置独立解除，不代物理清空；人员劳动关系结束、取消预约、报工完成也不等实际释放。</p></article></div>
 <button onClick={()=>navigate('workspace','PLN-02')} data-drilldown-kind="navigation">携当前事实回计划重评</button></>}
 {section==='history'&&<>{card(detail.observation)}
 <div className="compare-grid"><article className="order-grain-card"><h3>观察发生与可信接收</h3><p>两个时间分别保留；此例原分钟显示仅情境提示，实际完整observed_at未读，不补秒或将created_at当发生。新鲜度来自已准规则，不写死五分钟。</p></article><article className="order-grain-card"><h3>采纳与历史归档</h3><p>历史adopted_to_current=false保原占用明细；它不覆盖较新当前头、不造今天active hold。当前未采纳不等原报告不存在。</p></article></div>
 <p className="notice">本例切换只改变所选独立观察投影；全部原观察、真实当前头/CAS和采纳顺序未读。空闲例true也不自证当前现场可开工；清空后须新的完整idle观察。</p></>}
 {section==='unassigned'&&<><div className="qualification-preview"><div><b>现场确有占用</b><strong>事实照实记录</strong></div><div><b>任务身份未明</b><strong>不造assignment</strong></div><div><b>人员资格</b><strong>另核准入</strong></div></div>
 <p>{detail.unassigned?'本地未归属占用例：occupied可是真实认知，归属未明不能改idle以通过校验。':'当前未选择未归属例；该分支仍保留，无来源时不假造一条无主hold。'}</p>
 <p className="notice">未归属占用保存真实原观察明细，不造预约、execution、phase或临时员工。无资格人员实际占机，事实仍occupied；登记事实不颁发操作资格。共享需求未知不填0，实际容量计算仍待完整来源。</p>
 <button onClick={()=>navigate('database','resource_observation_hold_detail')} data-drilldown-kind="navigation">历史占用明细与当前真实占用关系</button>
 <button onClick={()=>navigate('workspace','SHOP-01')} data-drilldown-kind="navigation">返回实际执行与独立准入</button></>}
 {section==='occurrence'&&<>{card(detail.occurrence)}{card(detail.restriction)}
 <div className="handoff-steps"><span>原发生报告</span><b>→</b><span>发生 / 身份 / 对账三核验</span><b>→</b><span>受控处置</span><b>→</b><span>独立正式效果</span></div>
 <p>assurance_state与posting_state分别读取；确认确实发生不等已经入账、取得客户认可或清除限制。发生时刻unknown保原因及NULL，不用收件时间代替；本页没有核验/入账数据，不默认reported或not_requested。</p>
 <p className="notice">原应用与回执才证明真实效果，不再走一次实物流。交接发出、本人接收、实际解决分开；消息已读不算已办。离线只保观察草稿待同步，不离线过账或清占用。</p></>}
 </section>;
}
