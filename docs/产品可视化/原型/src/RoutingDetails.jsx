import React from 'react';
const decisions={ALL_TIME_TENANT_NORMAL:'租户业务分片的全时间普通表',ALL_TIME_IDENTITY_ANCHOR:'全时间身份锚',RANGE_UTC_MONTH_PAYLOAD:'按UTC月放置的载荷',CONTROL_PLANE_NORMAL:'控制面普通表',ALL_TIME_EXCLUSION_NORMAL:'全时间排斥约束普通表',BUSINESS_NODE_LOCAL_NORMAL:'业务节点本地普通表'};
const routes={
 'authenticated tenant_id -> one active business shard':['已认证租户','当前唯一活动业务分片'],
 'authenticated tenant_id -> one active business shard -> created_at UTC month':['已认证租户','当前唯一活动业务分片','created_at所属UTC月'],
 'tenant.id -> same tenant business shard':['tenant.id','同一租户业务分片'],
 'actual local shard identity':['实际本地分片身份'],
 'control-plane actual identity, tenant where defined':['控制面实际身份（按定义携租户）']
};
export function routingSummaryReview(table,row,incomingCount){
 const uniqueDeclarations=['unique','nulls_not_distinct_uniques','partial_unique_indexes'].reduce((n,k)=>n+(table[k]?.length||0),0);
 const a=String(row.reason||'').match(/及(\d+)个普通\/NULL\/部分唯一/),b=String(row.reason||'').match(/、(\d+)个入向引用/);
 const statedUnique=a?Number(a[1]):null,statedIncoming=b?Number(b[1]):null;
 return {uniqueDeclarations,incomingCount,statedUnique,statedIncoming,
  uniqueDiff:statedUnique!==null&&statedUnique!==uniqueDeclarations,
  incomingDiff:statedIncoming!==null&&statedIncoming!==incomingCount};
}
export function RoutingDetails({table,model,incomingCount}){
 const rows=model.routing.filter(r=>r.table===table.name);
 if(!rows.length)return <p className="notice">本表有效路由原行尚未找到；按现行选择补核，不从时间字段猜分区。</p>;
 return <section className="routing-details"><h3>当前有效路由原行 · 分项阅读</h3>{rows.map((row,i)=>{
 const review=routingSummaryReview(table,row,incomingCount),drift=review.uniqueDiff||review.incomingDiff;
 return <article key={i} className="routing-detail-card"><h3>{decisions[row.decision]||'路由决定按原行核对'}</h3>
 <ol className="routing-steps" aria-label="本表路由步骤">{(routes[row.routingUnit]||[row.routingUnit||'本行未列路由单元']).map((text,j)=><li key={j}><span>{j+1}</span><strong>{text}</strong></li>)}</ol>
 <dl className="routing-facts"><div><dt>完整主键列</dt><dd>{row.primaryKey||'本行未列'}</dd></div><div><dt>分区键</dt><dd>{row.partitionKeys||'本行未声明分区键'}</dd></div><div><dt>分区粒度原值</dt><dd>{row.partitionGranularity||'本行未声明分区粒度'}</dd></div><div><dt>业务时间列</dt><dd>{row.businessTimeColumns||'本行未单列，不据此断言无业务时间'}</dd></div></dl>
 <p className="footnote">先路由到相应物理职责，再按本表明确键放置；业务日期、发生时间和登记时间分别看原列。时间分区不等于多机扩展。</p>
 {drift&&<div className="notice"><strong>本行理由计数与161声明不一致 · 待复核</strong><p>当前模型声明：普通/NULL/部分唯一合计{review.uniqueDeclarations}项，入向外键{review.incomingCount}条。下方理由原文保留原计数，不当当前统计。</p><a href="/产品可视化/方案差异/路由摘要计数差异提案.html" target="_blank" rel="noreferrer">查看VIS-DB-0002差异说明</a></div>}
 <details className="business-group"><summary>放置理由与依据（保留原文）</summary><div className="group-content"><p>{row.reason||'本行未单列理由'}</p><p className="muted">{row.basis||'本行未单列依据'}</p></div></details>
 <details className="business-group"><summary>技术路由原值与完整原行</summary><div className="group-content"><p>决定：<code>{row.decision}</code> · 物理范围：<code>{row.physicalScope}</code></p><p><code>{row.routingUnit}</code></p><pre>{JSON.stringify(row,null,2)}</pre></div></details>
 </article>})}</section>;
}
