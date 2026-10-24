import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function PeriodObjectDetails({detail,page,model,product,source,initialSection='scope'}){
 const [section,setSection]=useState(initialSection);
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 const scopes=[['inventory','库存'],['receivable','应收'],['payable','应付'],['payroll','工资'],['cost','成本'],['general_ledger','总账']];
 return <section className="card"><div className="section-head"><div><p className="eyebrow">法人期间 / 叶范围 / 全集检查 / 有限恢复</p><h2>关账范围与受限恢复</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['scope','期间头与六个叶范围'],['precheck','完整来源与实际阻断'],['grant','原关闭与有限重开'],['recovery','全部写入与后续再关']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='scope'&&<><div className="two-column">{card(detail.period)}{card(detail.scope)}</div><div className="period-scope-grid">{scopes.map(([id,label])=><div className="stat" key={id}><span>{label}</span><strong>状态待核</strong><small>{id} · 候选范围目录，非六条已读实记录</small></div>)}</div>
 <p className="notice">期间头open/closed不能代各叶范围open/closed/restricted。当前真实法人、日期、scope及版本未读，不用一个全局解锁授全部域写权。</p></>}
 {section==='precheck'&&<>{card(detail.precheck)}<div className="compare-grid"><article className="order-grain-card"><h3>必要来源未齐</h3><p>阻断数未知，不补0；某域查完或用户期望0不能证明全writer全集。原始来源齐全后才能生成本次真实预检，不预造未来precheck ID。</p></article><article className="order-grain-card"><h3>真实来源齐且阻断为0</h3><p>可准备关闭仍须正式提交保护内重核源、在途写和批准。专业选择ready只合成条件，不生成真实ready记录或关闭结果。</p></article></div>
 <div className="qualification-preview"><div><b>当前实际阻断</b><strong>未知</strong></div><div><b>当前准入版本</b><strong>未知</strong></div><div><b>当前写入水位</b><strong>未知</strong></div></div>
 <p className="notice">真实水位0合法，缺scope行不是0；准入版本必须正，不能伪版本0。水位、准入版本和预检版本各有职责，不能互相复制数字证明可关。</p></>}
 {section==='grant'&&<>{card(detail.grant)}<div className="handoff-steps"><span>具体原关闭记录</span><b>→</b><span>对象 / 准确命令 / 有效窗 / 次数</span><b>→</b><span>受限恢复写并需再关</span></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>许可范围逐轴核</h3><p>当前原close/scope、subject及版本、允许命令修订、starts/validUntil/maxUses、完整已用与解决集合。历史已用不丢，不能从最高版本猜当前许可。</p></article><article className="order-grain-card"><h3>当前资格仍未知</h3><p>过期、撤销、耗尽、不同对象或命令均不能执行。专业valid只是独立情境，不补grant ID、生命周期版本、时刻或剩余次数。</p></article></div>
 <p className="notice">restricted是限定原关闭范围的写资格，不是把整个期间永久open；重开必须明确需要再关，不能借旧批准绕过当前权源和写入保护。</p></>}
 {section==='recovery'&&<>{card(detail.use)}<div className="handoff-steps"><span>导入 / 纠正 / 修复 / 正常写</span><b>→</b><span>同范围当前保护与来源水位</span><b>→</b><span>真实完成回执 / 后续再关</span></div>
 <p>同key已完成回放不再消耗许可次数或推进水位，只读/AI不冒正式写。迟到离线或银行事实与新经济效力分开核，不带旧批准跨期间。</p>
 <p className="notice">报表定义影响不等已发布报表字节；原快照保留，恢复不自动重算库存、工资、核销或付款。FIN02与本页各保准确AV但共用同一期间事实，不重复关闭。</p>
 <button onClick={()=>navigate('workspace','FIN-02')} data-drilldown-kind="navigation">同一期间的会计责任页</button><button onClick={()=>navigate('database','period_reopen_use')} data-drilldown-kind="navigation">许可使用与原回执关系</button></>}
 </section>;
}
