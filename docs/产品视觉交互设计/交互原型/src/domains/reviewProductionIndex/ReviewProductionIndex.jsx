import React, {useState} from 'react';
import './reviewProductionIndex.css';

const entries=[
 {id:'sales',name:'销售与客户需求',description:'查看客户需求、报价和订单交付对照。',href:'#sales-review-overview',action:'查看销售页面'},
 {id:'engineering',name:'产品与工程',description:'查看产品规格、图纸和工程资料跟进。',href:'#engineering-journey',action:'查看工程跟进'},
 {id:'planning',name:'计划与排程',description:'查看物料准备、排程和派工安排。',href:'#planning-journey',action:'查看计划跟进'},
 {id:'production',name:'生产现场',description:'查看生产单、现场作业和报工环节。',href:'#production-journey',action:'查看生产跟进'},
 {id:'quality',name:'质量与检验',description:'查看来料检验、质量处置和后续跟进。',href:'#quality-journey',action:'查看质量跟进'},
 {id:'purchase',name:'采购与到货',description:'查看采购申请、订单和到货进度。',href:'#purchase-journey',action:'查看采购跟进'},
 {id:'subcontract',name:'委外加工',description:'查看委外发出、加工和分次回收。',href:'#subcontract-journey',action:'查看委外跟进'},
 {id:'warehouse',name:'库存与交付',description:'查看库存、盘点、发货和运输。',href:'#warehouse-journey',action:'查看仓储跟进'},
];
export default function ReviewProductionIndex({onBack}){
 const [query,setQuery]=useState('');const visible=entries.filter(item=>(item.name+item.description).includes(query.trim()));
 return <main className="review-production-index"><header className="rp-head"><div><p>客户评审 / 业务页面</p><h1>业务页面入口</h1><span>按业务领域打开现有代表页面。</span></div><button type="button" onClick={()=>onBack?onBack():(window.location.hash='#review-portal')}>返回评审入口</button></header>
 <p className="rp-note">以下为当前可查看的代表性本地对照，不表示该领域的全部页面或业务能力已完成。各工作区资料独立，进入后请重新选择单据。</p>
 <section className="rp-panel"><div className="rp-heading"><div><h2>选择业务领域</h2><p aria-live="polite">显示 {visible.length} 个页面入口</p></div><label>查找领域<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="例如：采购、质量、仓储"/></label></div><div className="rp-grid">{visible.map(item=><article key={item.id}><div className="rp-icon" aria-hidden="true">{item.name.slice(0,1)}</div><div><h3>{item.name}</h3><p>{item.description}</p><a href={item.href}>{item.action} <span aria-hidden="true">→</span></a></div></article>)}</div>{!visible.length&&<div className="rp-empty" role="status"><strong>没有找到相关领域</strong><p>请尝试其他业务名称。</p><button type="button" onClick={()=>setQuery('')}>清除搜索</button></div>}</section></main>;
}
