import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function AuthorityObjectDetails({detail,page,model,product,source,initialSection='assignment'}){
 const [section,setSection]=useState(initialSection),u=detail.usageExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">角色内容 / 实际派任 / 当前图 / 有限代理与紧急用途</p><h2>身份范围与有限授权</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['assignment','真实派任与当前条款'],['scope','完整路径与范围语义'],['delegation','有限代理与撤权传播'],['emergency','紧急请求与全部使用']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='assignment'&&<>{card(detail.control)}<div className="two-column">{card(detail.assignment)}{card(detail.terms)}</div><div className="handoff-steps"><span>固定角色 / 政策草稿</span><b>→</b><span>可授上限及独立批准</span><b>→</b><span>实际派任与当前条款</span></div>
 <p>复制预览只报告不授权。角色、派任、账号各有独立owner与控制代次；实际user_role/role_permission旧行不当现代宽旁路，管理员维护身份不自授工资/资金或业务批准。</p>
 <p className="notice">续期/范围变化新增真实条款，原期限保留。resume只核原当前条款仍有效和今日上限，不借恢复偷偷延期；未知期限不是无限期，已撤/过期重授另批准。</p></>}
 {section==='scope'&&<><div className="permission-paths"><div>当前身份 → 准确入口 → 作用域 → 对象 → 目的 → 字段 → 时窗与领域守卫</div><strong>当前完整授权图尚未读取</strong></div><div className="two-column">{[['维度未指定','仅该维不额外限制，仍核其它维'],['指定空集','匹配为空，不退化全租户'],['解析不完整','保incomplete，不填空集或0'],['显式tenant_all','须独占受准selector，不由空数组推导']].map(([title,note])=><article className="order-grain-card" key={title}><h3>{title}</h3><p>{note}</p></article>)}</div>
 <p>同维OR、跨维AND，一条路径内对象/字段/目的/期限取交，不能A取对象B取字段拼权。全部允许、deny、代理、紧急、ACL和组织及absence查询齐，命中allow不代全集；最早截止等于当前时即失效。</p>
 <p className="notice">预判formalEffect=none，不亮已生效；正式披露/业务提交当前重核，领域数量/质量/期间/独立审批仍单独核。源图无权或超预算不当0，普通页面不下发全工资或安全raw。</p></>}
 {section==='delegation'&&<>{card(detail.delegation)}<div className="handoff-steps"><span>原正常派任及具体条款</span><b>→</b><span>请求与当前可授范围 / 期限交集</span><b>→</b><span>有限代理本路径</span></div>
 <p>不把代理或紧急授权再转授。employee_self保原受益人含义，不随代理人换本人。父范围扩大不自动恢复旧代理，源条款变化须重核source_stale，不猜active。</p>
 <p className="notice">撤销只停本路径，其它真实合法路径重评；适用deny仍优先。权威先拒新准入再异步清缓存/离线副本，ACK不授权；已提交历史不回滚，已交付字节不承诺收回。AI续页工具按原人和服务交集重核。</p></>}
 {section==='emergency'&&<><div className="two-column">{card(detail.request)}{card(detail.grant)}</div>{card(detail.use)}<div className="qualification-preview"><div><b>独立原最大次数</b><strong>{u.maximum}</strong></div><div><b>独立已观察使用</b><strong>{u.observed===null?'未知':u.observed}</strong></div><div><b>独立剩余</b><strong>{u.remaining===null?'未知':u.remaining}</strong></div></div>
 <p>请求本身没有授权。真实独立自然人批准incident/角色范围/窗口/次数/复核期限，不绕deny或领域硬约束。全部use/outcome包含unknown计数，失败/未知不自动退次数，部分成功清单不冒完整复核。</p>
 <p className="notice">命令use连真实同事务receipt；query/export/AI读取use连真实read scope，不造命令签收。最大3已用未知不填0或可用3，本例数值不代真实grant。首位所有者/管理员丢失沿独立provisioning信任链，不因无管理员自授全权。</p><button onClick={()=>navigate('workspace','ADM-03')} data-drilldown-kind="navigation">审计与有限恢复责任</button></>}
 </section>;
}
