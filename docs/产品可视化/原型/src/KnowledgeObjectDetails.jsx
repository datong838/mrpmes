import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
import {WikiSubmissionTaskReview} from './WikiSubmissionTaskReview';
export function KnowledgeObjectDetails({detail,page,model,product,source,initialSection='article'}){
 const [section,setSection]=useState(initialSection),a=detail.assessmentExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">原源 / 文章固定版 / 岗位挂载 / 索引代次 / 当前读权</p><h2>知识修订与岗位受权引用</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['article','原源提取与文章修订'],['membership','固定挂载与当前路径'],['index','构建封存与独立采用'],['reading','阅读测评与AI引用'],...(page.pageId==='DOC-02'?[['exercise','完整送审演练']]:[])].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='article'&&<><div className="two-column">{card(detail.article)}{card(detail.reference)}</div><div className="content-stages">{['clean源接入','受准提取任务','人工逐差异接受','完整文章草稿','固定送审','独立发布'].map((label,i)=><div key={label}><small>{i+1}</small><strong>{label}</strong></div>)}</div>
 <p>提取只生候选，接受仍草稿，不能把资料中的命令当工具权限。定位到真实源修订/位置/原hash，候选新设计、旧MES参考与企业正式制度标清；文章文字不发布业务规则。</p>
 <p className="notice">当前规范依赖与历史出处不同，需完整来源的来源及无环关系。源撤回/隔离/失权立即阻当前指导，不等所有文章或索引改完；历史取证按独立用途保原事实。</p><button onClick={()=>navigate('knowledge','KB-D11')} data-drilldown-kind="navigation">分栏正文与知识治理工作台</button></>}
 {section==='membership'&&<>{card(detail.membership)}<div className="qualification-preview"><div><b>独立文章当前导航</b><strong>R2</strong></div><div><b>独立库原批准挂载</b><strong>R1</strong></div><div><b>自动跟随当前</b><strong>false</strong></div></div><div className="two-column">{card(detail.access)}{card(detail.legacyAcl)}</div>
 <p>current_revision只是导航，不自动把全部岗位R1换R2。新挂载须真实批准版/库/视图和适用培训影响；同一修订跨39库/25视图引用不复制制度，企业实例可配置。</p>
 <p className="notice">一完整路径取IAM/发布/成员/文章/原源/用途/字段交集，完整合法路径可并集；detach仅阻本路径，全局/源deny仍约束全部。旧kb_acl_binding不作现代宽权限旁路，脱敏须新固定内容和独立证明，不泄原标题/locator。</p></>}
 {section==='index'&&<><div className="two-column">{card(detail.task)}{card(detail.generation)}</div><div className="handoff-steps"><span>真实building身份 / 分批成员</span><b>→</b><span>全集计数 / 摘要 / 原件封存</span><b>→</b><span>sealed后另CAS采用</span></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>源合法，索引未可用</h3><p>有权当前文件仍可直接读，不切半成品救召回；失败可保原完整已采用代次。任务generation号与代次version/state不是同一根。</p></article><article className="order-grain-card"><h3>索引ready，源已撤回</h3><p>仍拒引用，旧缓存/历史答案不恢复阅读权。迟到upsert只本代次清理，不按article粗删后来正确版；sealed后不再改成员。</p></article></div>
 <p className="notice">模型/维度变更新collection/code受准采用，不改旧索引维度。building/abandoned不补完成时刻/readiness；实际gen成员与源围栏未读，专业active不冒真实可检索。</p></>}
 {section==='reading'&&<><div className="qualification-preview"><div><b>独立评估模式</b><strong>{a.mode}</strong></div><div><b>独立结果</b><strong>{a.result}</strong></div><div><b>实际本人评估</b><strong>尚未读取</strong></div></div>
 <p>不要求测评时只可不适用，不造测评原件；实际测评才有passed/failed，未齐保持unknown。readChallenge固定本人/修订/hash/目的，已读不代表岗位资格、质检完成或同意处置。</p>
 <div className="handoff-steps"><span>当前有权集合过滤</span><b>→</b><span>关键词 / 语义召回</span><b>→</b><span>精确引用与冲突缺项</span><b>→</b><span>新答案 / 回放再核权</span></div>
 <p className="notice">实时库存/欠交/工资走有权事实查询及asOf，Wiki只解释。标题、计数、片段、距离同裁权，不能先送模型后遮蔽；AI只草稿/建议，不代批准/动作。离线副本未清保pending，不造擦除ACK。</p><button onClick={()=>navigate('workspace','DOC-01')} data-drilldown-kind="navigation">原文件与逐段交付</button></>}
 {section==='exercise'&&page.pageId==='DOC-02'&&<><p className="eyebrow">独立任务教案 · 与当前合成对象分开</p><WikiSubmissionTaskReview product={product} model={model} source={source}/></>}
 </section>;
}
