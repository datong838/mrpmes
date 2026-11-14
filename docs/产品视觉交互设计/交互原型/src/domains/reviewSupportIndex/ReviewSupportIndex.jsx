import React, {useState} from 'react';
import './reviewSupportIndex.css';

const entries = [
  {id:'tooling',name:'模具管理',description:'查看模具资料、保管交接和维护跟进。',href:'#tooling-journey',action:'查看模具跟进'},
  {id:'settlement',name:'财务结算',description:'查看结算资料、发票、收款和核销环节。',href:'#settlement-journey',action:'查看结算跟进'},
  {id:'finance',name:'资金与票据',description:'查看收付款、资金和票据相关工作入口。',href:'#finance-task-route',action:'查看财务路线'},
  {id:'cost',name:'成本对比',description:'查看材料、能源和人工费用的对照差异。',href:'#cost-comparison',action:'查看成本对比'},
  {id:'people',name:'人员与薪资',description:'查看人员资料、工资草算和结算环节。',href:'#people-journey',action:'查看人员薪资跟进'},
  {id:'maintenance',name:'设备维修',description:'查看设备问题、维修和后续核对环节。',href:'#maintenance-journey',action:'查看维修跟进'},
  {id:'energy',name:'能源计量',description:'查看能源读数、用量分摊和成本资料。',href:'#energy-journey',action:'查看能源跟进'},
  {id:'document',name:'文件与知识',description:'查看文件审阅、知识文章和受控输出。',href:'#document-journey',action:'查看文件知识跟进'},
  {id:'management',name:'经营与改进',description:'查看经营指标、改进措施和效果验证。',href:'#improvement-journey',action:'查看经营改进跟进'},
];

export default function ReviewSupportIndex() {
  const [query,setQuery] = useState('');
  const results = entries.filter(item=>[item.name,item.description].some(value=>value.includes(query.trim())));
  return <main className="rsi-page">
    <header className="rsi-header"><div><p>客户评审 / 支持业务</p><h1>查看支持业务页面</h1><span>按主题进入现有工作路线和代表画面。</span></div><a href="#review-portal">返回评审入口</a></header>
    <div className="rsi-notice">这里汇集可查看的代表性对照，不表示所有业务页面或交互均已完成。各页面资料独立，进入后请重新选择单据。</div>
    <section className="rsi-card"><div className="rsi-heading"><div><h2>支持业务入口</h2><p>选择主题查看相关页面。</p></div><span aria-live="polite">{results.length} 个入口</span></div><label className="rsi-search">查找主题<input value={query} onChange={event=>setQuery(event.target.value)} placeholder="例如：模具、结算、能源" /></label>{results.length ? <div className="rsi-grid">{results.map(item=><article key={item.id}><div className="rsi-icon" aria-hidden="true">{item.name.slice(0,1)}</div><div><h3>{item.name}</h3><p>{item.description}</p><a href={item.href}>{item.action} →</a></div></article>)}</div> : <div className="rsi-empty"><strong>没有找到相关主题</strong><p>试试其他业务名称。</p><button type="button" onClick={()=>setQuery('')}>查看全部入口</button></div>}</section>
  </main>;
}
