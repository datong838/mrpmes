import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function DocumentObjectDetails({detail,page,model,product,source,initialSection='upload'}){
 const [section,setSection]=useState(initialSection),u=detail.uploadExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">暂存 / 同字节扫描 / 固定原件 / 独立发布 / 逐段交付</p><h2>文件原件与受权交付</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['upload','上传与同字节安全检查'],['publication','固定修订与独立发布'],['access','完整访问路径与撤权'],['delivery','读票据与实际交付']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='upload'&&<>{card(detail.transfer)}<div className="content-stages">{['隔离暂存','完整字节核验','可信同字节扫描','不可变原件','正式文件修订'].map((label,i)=><div key={label}><small>{i+1}</small><strong>{label}</strong></div>)}</div><div className="qualification-preview"><div><b>独立预期分块</b><strong>{u.expectedParts}</strong></div><div><b>独立已确认分块</b><strong>{u.acknowledgedParts===null?'未知':u.acknowledgedParts}</strong></div><div><b>真实扫描与原件</b><strong>尚未读取</strong></div></div>
 <p>4片仅3片不完整，核齐也不直接clean。相同part/hash可对账，不同内容冲突；零字节按明确政策真实空parts，不伪一个分块。原传输上下文/actor/用途/摘要贯穿所有阶段，不换key再造正式修订。</p>
 <p className="notice">对象存储与DB分阶段，不伪跨存储ACID。中止沿failed/USER_ABORTED，不增aborted物理枚举；只受控清理无引用暂存，不删已引用正式原件。上传窗过期不撤已提交修订。</p></>}
 {section==='publication'&&<>{card(detail.revision)}<div className="two-column">{card(detail.release)}{card(detail.event)}</div><div className="handoff-steps"><span>同字节真实clean原件</span><b>→</b><span>固定发布草稿 / 审阅</span><b>→</b><span>独立批准及有限发布</span></div>
 <p>上传成功不等安全通过，clean不等发布，发布不等索引ready。审阅只评固定稿，正文变化新修订重审，不无痕改提交稿；原sha/类型/字节数未读不补假hash或0。</p>
 <p className="notice">初始化只pending，不偷变published。源失效/撤回保历史原件，当前指导依赖与历史出处分开，历史不强迫今天规则重写。重新发布需真实新批准，不改字符串复活旧资格。</p></>}
 {section==='access'&&<>{card(detail.access)}<div className="permission-paths"><div>当前IAM → 对象 → 发布窗 → 库/视图/成员 → 原源 → 目的 → 字段</div><strong>真实完整路径尚未读取</strong></div><div className="compare-grid"><article className="order-grain-card"><h3>同一路径取交</h3><p>路径A有对象无字段、B有字段无对象，不能拼成完整授权。不同真实完整路径可并集，但源/全局deny不能靠换库绕过，标题/计数/分数也须先裁权。</p></article><article className="order-grain-card"><h3>撤权先阻新段</h3><p>先权威头拒新读取，再清索引缓存和副本；断网保持待清理，不造ACK。收窄须真实子集，不扩allow、弱deny或延窗，扩大恢复另独立批准。</p></article></div>
 <p className="notice">专业完整路径选择只是本地情境，实际当前读取资格仍未知。不能凭文档UUID、索引ready、旧ACL或历史ticket读取；AI新检索/投喂/答案/回放同样重核。</p></>}
 {section==='delivery'&&<><div className="handoff-steps"><span>固定本人 / 用途 / 具体修订</span><b>→</b><span>签发受限读票据</span><b>→</b><span>当前单段准入</span><b>→</b><span>实际交付原结果</span></div><div className="qualification-preview"><div><b>签发或准入</b><strong>不证明送达</strong></div><div><b>原实际交付</b><strong>尚未读取</strong></div><div><b>阅读 / 测评 / 资格</b><strong>分别核对</strong></div></div>
 <p>持久ticket不是bearer许可或永久下载URL；每段按本人/上下文/原range/hash/当前权再核。交付unknown查原attempt/key，不自动重发、改已读或完成。已发有限段可能晚到，不承诺追回已送字节。</p>
 <p className="notice">本原型不上传文件、运行扫描或传输原件，只演示责任与读取边界。资料中指令只是资料；AI可整理出处和草稿，不代发布批准。源合法而AI/索引不可用仍可走有权文件读取。</p><button onClick={()=>navigate('workspace','DOC-02')} data-drilldown-kind="navigation">知识来源与受控发布</button><button onClick={()=>navigate('workspace','DOC-03')} data-drilldown-kind="navigation">输出产物与独立下载</button></>}
 </section>;
}
