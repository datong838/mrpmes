import React, {useState} from 'react';
import {ArrowLeft, CalendarBlank, FileText, Info, CaretRight, Clock} from '@phosphor-icons/react';
import './providerMaintenance.css';

export default function ProviderMaintenance({onBack,onExplain}) {
 const [tab,setTab]=useState('periods');
 const chooseTab=value=>setTab(value);
 return <div className="ops-maintenance">
  <div className="ops-heading"><div><button className="ops-back" onClick={onBack}><ArrowLeft/>返回任务首页</button><h1>维护与续维护</h1><p>对照客户 · 合同范围与服务期间分别核对</p></div><span className="ops-status">起算依据待确认</span></div>
  <div className="ops-maintenance-summary">
   <section className="ops-card"><span className="ops-kicker">安装 / 实施收费口径</span><strong>¥300,000</strong><p>包含首年维护</p><small>具体交付内容按确认合同范围</small></section>
   <section className="ops-card"><span className="ops-kicker">第二年起维护口径</span><strong>¥10,000<span> / 年</span></strong><p>按实际服务期间核对</p><small>当前不产生应收、收款或续期结果</small></section>
   <section className="ops-card ops-maintenance-next"><span className="ops-kicker">下一责任 · 商业运营</span><h2>补齐服务起算依据</h2><p>先核合同修订、服务范围和起算事件，再请客户授权管理人确认对应期间。</p><button className="ops-outline" onClick={onExplain}>查看合同口径<CaretRight/></button></section>
  </div>
  <div className="ops-maintenance-tabs" role="tablist" aria-label="维护信息" onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const value=e.key==='Home'?'periods':e.key==='End'?'evidence':tab==='periods'?'evidence':'periods';chooseTab(value);e.currentTarget.querySelector('#ops-maintenance-tab-'+value)?.focus();}}}>
   <button id="ops-maintenance-tab-periods" role="tab" aria-selected={tab==='periods'} aria-controls="ops-maintenance-periods" tabIndex={tab==='periods'?0:-1} onClick={()=>chooseTab('periods')}><CalendarBlank size={20}/>服务期间</button>
   <button id="ops-maintenance-tab-evidence" role="tab" aria-selected={tab==='evidence'} aria-controls="ops-maintenance-evidence" tabIndex={tab==='evidence'?0:-1} onClick={()=>chooseTab('evidence')}><FileText size={20}/>收费与生效证据</button>
  </div>
  {tab==='periods'?<section className="ops-card" id="ops-maintenance-periods" role="tabpanel" aria-labelledby="ops-maintenance-tab-periods"><div className="ops-maintenance-section-head"><h2>服务期间明细</h2><span className="ops-status">无已确认期间</span></div><div className="ops-maintenance-table"><table><thead><tr><th>服务项</th><th>金额口径</th><th>起止与依据</th><th>当前状态</th></tr></thead><tbody><tr><td data-label="服务项"><b>首年维护</b><small>包含在安装实施费内</small></td><td data-label="金额口径">首年不另收 ¥10,000</td><td data-label="起止与依据">起算事件 / 起止 / 时区待确认</td><td data-label="当前状态"><span className="ops-status">待合同依据</span></td></tr><tr><td data-label="服务项"><b>后续年度维护</b><small>对应准确续维护范围</small></td><td data-label="金额口径">¥10,000 / 年</td><td data-label="起止与依据">对应期间与空档待核</td><td data-label="当前状态"><span className="ops-status">尚无已激活证据</span></td></tr></tbody></table></div><p className="ops-inset ops-muted"><Clock size={22}/>起止未确认时不计算剩余天数，也不按自然年或当前日推断到期。</p><details><summary>提前、迟续与调整的核对要求</summary><p>提前续费、迟续、补录和跨期间均绑定实际范围，不自动补满空档或重复延长。重复确认只查询原结果；退款或已发生服务的调整保留原交易与反向证据，不删除历史。</p></details></section>:<section className="ops-card" id="ops-maintenance-evidence" role="tabpanel" aria-labelledby="ops-maintenance-tab-evidence"><div className="ops-maintenance-section-head"><h2>收费与生效证据</h2><span className="ops-status">各阶段分别核对</span></div><div className="ops-maintenance-evidence-grid">{[
   ['合同与报价','服务范围、期间、报价修订待提供','商业运营'],['客户确认','对应报价版本与客户确认记录待提供','客户授权管理人'],['收款 / 应收安排','原交易或获准应收安排证据待核','有权收费核对岗'],['服务激活','对应期间生效回执待提供','有权服务责任岗']
  ].map(([title,evidence,owner],i)=><article key={title}><span className="ops-stage-number">{i+1}</span><div><h3>{title}</h3><p>{evidence}</p><small>下一责任：{owner}</small></div></article>)}</div><p className="ops-inset ops-muted"><Info size={22}/>客户确认、款项到账与服务生效是独立事实。查看证据不确认收款，也不激活或延长服务。</p></section>}
  <aside className="ops-maintenance-boundary"><Info size={22}/><p><b>维护服务与软件许可分别判断</b><br/>维护到期不自动意味着停产。许可期限、维护包含项、支持时段和提醒阈值仍需确认。</p></aside>
 </div>;
}
