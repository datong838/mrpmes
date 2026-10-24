import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function EquipmentCapabilityObjectDetails({detail,page,model,product,source,initialSection='definition'}){
 const [section,setSection]=useState(initialSection),c=detail.capacityExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">设备定义 / 工序产能 / 并发容量 / 投用资格</p><h2>设备能力与现场准入四层</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['definition','当前档案与冻结定义'],['capacity','标准产能与并发容量'],['calendar','日历覆盖与真实占用'],['commission','投用保养与技术资格']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='definition'&&<>{card(detail.equipment)}<div className="compare-grid"><article className="order-grain-card"><h3>当前设备档案</h3><p>真实设备码/名称/厂区/部门及当前行版读取；档案active不证明投用、技术合格或空闲。当前值不是过去发布定义。</p></article><article className="order-grain-card"><h3>原冻结发布定义</h3><p>按真实草稿修订T、转换、原回执/Schema及已提交版完整读取。没有equipment_revision表，不按最大时间或今日父版本补原定义。</p></article></div>
 <p className="notice">原发布链缺证保持不可用，不补未来发布ID；专业fixed选择只是独立情境，不表示本对象原T已实际读取。状态版推进不造内容版，父今天权限与当时冻结观察分开。</p></>}
 {section==='capacity'&&<>{card(detail.operation)}{card(detail.capacity)}<div className="compare-grid"><article className="order-grain-card"><h3>标准小时产能</h3><p>值与单位同有同无。未知标准率独立例两者NULL，真实0另有含义；棒长、炉型等按类型化能力与受准定义，不写成所有设备通用常数。</p></article><article className="order-grain-card"><h3>同时使用容量</h3><p>{c.mode==='exclusive'?'独占例：容量数量和单位均不适用NULL，不传一份量再忽略；改模式仍核真实预约和影响。':`共享独立例：既有承诺2＋实际占用1，最低3；本次拟${c.capacity_qty===null?'未知':c.capacity_qty}，${c.sufficient===null?'不能判断':c.sufficient?'仅算术不低于3':'低于3，准备受阻'}。`}</p></article></div>
 <p className="notice">小时产能与并发容量不是同一量纲，不能直接互抄。真实预约/占用全集、UOM、单位换算、当前头/批准未读，算术3不授当前可用或开工。</p></>}
 {section==='calendar'&&<><div className="two-column">{card(detail.resource)}{card(detail.calendar)}</div><div className="handoff-steps"><span>真实资源与同父能力版</span><b>→</b><span>时区 / 半开覆盖 / 工作与保留</span><b>→</b><span>预约承诺与实际占用另核</span></div>
 <p>exclusive的工作/hold量均NULL，共享量按真实正容量和单位。未覆盖时间不补工作窗，未知时区不取浏览器时区。真实manual文档生命周期可有行版，不编常数1或一概抹版本。</p>
 <p className="notice">发布日历不抹原预约或清现场hold，注册资源也不自动有有效容量。变更须核完整承诺影响、当前资格与真实批准；维修人员不能改产能备注消除冲突。</p><button onClick={()=>navigate('workspace','PLN-03')} data-drilldown-kind="navigation">派工材料与资源承诺</button><button onClick={()=>navigate('workspace','SHOP-03')} data-drilldown-kind="navigation">当前现场认知与占用</button></>}
 {section==='commission'&&<><div className="two-column">{card(detail.commissioning)}{card(detail.qualification)}</div><div className="handoff-steps"><span>定义已发布</span><b>→</b><span>真实投用核验</span><b>→</b><span>同依据两类验收</span><b>→</b><span>有限技术恢复</span></div>
 <p>初次投用不造维修单；new_install/relocation/requalification/legacy_verified各有真实范围及时间。记录投用不自动ready，也不伪造过去批准或现场已开机。</p>
 <p className="notice">保养到期形成责任任务及适用限制，不伪造已保养。资格初生unknown；新故障/失效按原范围限制，旧恢复保历史。具体保养周期和独立验收采用企业受准政策。</p><button onClick={()=>navigate('workspace','EQ-02')} data-drilldown-kind="navigation">真实维修责任与完成</button><button onClick={()=>navigate('workspace','EQ-03')} data-drilldown-kind="navigation">双验收与有限恢复</button></>}
 </section>;
}
