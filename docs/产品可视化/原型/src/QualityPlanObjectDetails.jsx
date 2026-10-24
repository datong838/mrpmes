import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function QualityPlanObjectDetails({detail,page,model,product,source,initialSection='inspection'}){
 const [section,setSection]=useState(initialSection);
 return <section className="card"><div className="section-head"><div><p className="eyebrow">正式任务 / 原标准 / 解析集合 / 固定方法</p><h2>检验要求与标准来源</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['inspection','正式任务与待检义务'],['sources','多来源与固定解析'],['criteria','十种判据原值'],['methods','方法内容与当前可用性']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='inspection'&&<><NativeRecordCard record={detail.inspection} page={page} model={model} product={product} source={source}/>
 <div className="qualification-preview"><div><b>待检义务</b><strong>全部来源及采样要求</strong></div><div><b>正式检验任务</b><strong>固定计划与真实批次</strong></div><div><b>测量与结果</b><strong>样件及原值独立形成</strong></div></div>
 <p>来料、工序、出厂和异常任务按真实来源分列。现行inspection列表不替全部待检义务，草稿也不生成已测结果。当前检验号、lot、plan_revision及原结果集均未读，不用所选演示对象号冒正式检验号。</p>
 <button onClick={()=>navigate('workspace','QLT-02')} data-drilldown-kind="navigation">后续真实样件、测量与原值</button></>}
 {section==='sources'&&<><div className="qualification-preview"><div><b>逐原标准</b><strong>固定指标修订与原判据</strong></div><div><b>逐源选择</b><strong>每来源恰一决定</strong></div><div><b>固定解析</b><strong>完整谓词与采样计划</strong></div></div>
 <div className={detail.standard==='matched'?'notice':'notice error'}><strong>{detail.standard==='matched'?'本地选择适用项明确例':detail.standard==='revoked'?'本地选择任务后撤回例':'本地选择来源冲突例'}</strong><p>实际全部source、selection、resolution/政策和当前许可尚未读取。选择matched不产生真实成功解析，冲突不伪装可执行正式计划。</p></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>来源与聚合指标不同</h3><p>独立例两原标准归一个指标，S=2、J=1；各自原行/父组、修订、来源标签、判据和选择都保留。未选/被替代来源也有理由，不能只留“赢家”。</p></article><article className="order-grain-card"><h3>合并结果不抄一条阈值</h3><p>现代criterion_set的上下限、文本、布尔、集合和单证据政策标量均NULL。完整条件走固定受控谓词，不用自由SQL或把原false塞聚合列。</p></article></div>
 <p className="notice">mandatory不能exclude/waive；record_only只对应原记录模式。优先级、mandatory及例外许可来自固定适用规则，不按客户备注或最后编辑自动覆盖。十种原模式与旧历史解释保留。</p>
 <button onClick={()=>navigate('database','quality_plan_item_criterion_source')} data-drilldown-kind="navigation">逐原标准来源与选择关系</button></>}
 {section==='criteria'&&<><p>专业区选择指标类型后，本视图同步展开该类型。四种值类共十种原模式；当前仅展示规则，不造真实上下限、单位身份或允许值。</p>
 <div className="table-wrap" tabIndex="0" aria-label="所选值类的原判据模式"><table><thead><tr><th>业务模式</th><th>原类型 / 模式</th><th>值与空值责任</th></tr></thead><tbody>{detail.selectedModes.map(m=><tr key={m.kind+':'+m.mode}><td>{m.label}</td><td>{m.kind} / {m.mode}</td><td>{m.rule}</td></tr>)}</tbody></table></div>
 <div className="compare-grid"><article className="order-grain-card"><h3>布尔准确匹配的独立例</h3><p>expected_boolean = false，是明确预期。是否满足还需真实原观察，不能按JS真值判断当缺项。</p></article><article className="order-grain-card"><h3>布尔仅记录的独立例</h3><p>expected_boolean = NULL，不造false或阈值0。真实记录仍要采样、required及证据；没有判据不自动accepted。</p></article></div>
 <p>数值域与单位沿固定characteristic revision；计划标准不新造一个独立uom列。required=false和记录项义务保真；标准定义证据不冒未来测量附件。</p></>}
 {section==='methods'&&<><div className="compare-grid"><article className="order-grain-card"><h3>固定方法内容</h3><p>每条标准源有完整允许方法与恰一默认。default_only只原默认，listed_alternative仅本源受准列表；不从全租户active方法目录任意选。</p></article><article className="order-grain-card"><h3>当前方法可用性</h3><p>发布方法程序与暂停/恢复独立授权。当前状态/可用窗/仪器校准/资格未读，不能用已发布、同名方法或SOP摘要当可执行。</p></article></div>
 <div className="handoff-steps"><span>原源义务A 2件 / B 5件</span><b>→</b><span>真实相容与共样政策</span><b>→</b><span>相容5件分2/5用途，否则7件</span></div>
 <p className="notice">破坏样本方法不能共享。免检组无standards，不造假方法/resolver；新尝试核当前许可，旧历史保当时固定版。实际bindings/完整sample_plan未读，不猜正式binding ID或把每源2/5都改5。</p>
 <button onClick={()=>navigate('database','quality_sampling_method_revision')} data-drilldown-kind="navigation">固定方法与破坏性约束</button><button onClick={()=>navigate('workspace','QLT-03')} data-drilldown-kind="navigation">免检义务及独立放行</button></>}
 </section>;
}
