import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
import {CostPublishTaskReview} from './CostPublishTaskReview';
export function CostObjectDetails({detail,page,model,product,source,initialSection='sources'}){
 const [section,setSection]=useState(initialSection),b=detail.contributionExample;
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 const sources=[['材料','真实耗用 / 用途重归 / 原估值'],['人工','实际劳动 / 共享分摊 / 原更正'],['能源','原量 → 分摊 → 估值 → 费用分量'],['委外','实际回收当前已接受计价版'],['制造费用','费用 / 模具 / 期初承接同经济根']];
 return <section className="card"><div className="section-head"><div><p className="eyebrow">五源 / 分母 / 原计算档 / 今日发布头</p><h2>成本冻结与经济来源预算</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['sources','五类来源与分母'],['archive','原计算与今日比较'],['budget','同经济来源净替换'],['publication','发布结果与用途更正'],['exercise','完整发布演练']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='sources'&&<>{card(detail.calculation)}<div className="period-scope-grid">{sources.map(([title,note])=><article className="order-grain-card" key={title}><h3>{title}</h3><p>{note}</p><small>真实当前集合、金额与完整性尚未读取</small></article>)}</div>
 <div className="compare-grid"><article className="order-grain-card"><h3>缺源：不完整预览</h3><p>总成本/单位成本未知，已知小计另列；不新建calculation/context/allocation，不为五个非空列补0。无权或估值缺失不冒真实空集。</p></article><article className="order-grain-card"><h3>独立完整100，分母确知0</h3><p>总成本100可知，单位成本未定义NULL；不填0、不除0，也不与缺来源混为一类。企业分母定义、WIP及舍入分别受控。</p></article></div>
 <p className="notice">专业选择“来源齐全”只切本地情境，不代真实included/not_in_scope/incomplete判定。数量、工资净应付和订单单价都不能直接冒对应成本金额。</p></>}
 {section==='archive'&&<>{card(detail.context)}<div className="compare-grid"><article className="order-grain-card"><h3>原计算档案</h3><p>原Schema、输入/结果字节、计算者、sourceAsOf、算法和受准政策固定；原context行ID与档案文档引用不同，不按同名/金额/最新日期猜对应。</p></article><article className="order-grain-card"><h3>今日来源比较</h3><p>当前scope/head、权限、经济依赖和完整集合另查；不能把今天发布者/来源回写旧档，也不只换模型SHA冒适配。原档无法解释则阻断复用。</p></article></div>
 <p className="notice">来源变化按真实经济影响解释，水位不同不机械过期，相同也不证明完整。需重算出新计算版，不把草算和发布合成“重新算并立即发布”。</p></>}
 {section==='budget'&&<>{card(detail.allocation)}<div className="period-scope-grid">{[['原经济预算',b.budget],['本范围旧贡献',b.oldScope],['其它范围',b.otherScopes],['拟替本范围',b.proposedScope],['其它保留＋新贡献',b.contribution],['来源余量',b.remaining]].map(([label,value])=><div className="stat" key={label}><span>{label} CNY · 独立例</span><strong>{value===null?'未知':value}</strong></div>)}</div>
 <p className={b.remaining!==null&&b.remaining<0?'notice error':'notice'}>先替本scope旧60，保其它后纳新；不是旧60再加新贡献。默认其它40＋新70=110，预算100余−10保异常，拒发布，不裁成0。任意非整数输入在本独立整数示例保持未知，不代正式四位金额算法。</p>
 <p>同经济分量沿直接费用/能源/模具/期初连续，换scope、政策、atom键不生新预算。E100分能源40模具60可承接100，直接100已覆盖时不能再叠40/60；能源A30/B70不各记100。</p>
 <p className="notice">期初沿原closing分量承接，不作为新本期投入。能源归属深链不虚构line_source_id列，也不同时填expense父；真实原币预算和成本币转换分开。</p></>}
 {section==='publication'&&<><div className="two-column">{card(detail.scope)}{card(detail.event)}</div><div className="handoff-steps"><span>完整草算固定结果</span><b>→</b><span>当前源 / 双侧预算 / 独立批准</span><b>→</b><span>替本scope头并保历史</span></div>
 <p>发布只登记固定成本结果，不自动总账、库存估值或付款。不可变context/event不造row_version，真实可变scope/root版本仍核。新产品按cost_native.2候选，不因历史NULL分支开放新正式旁路。</p>
 <div className="compare-grid"><article className="order-grain-card"><h3>数量用途重归</h3><p>独立A100→B60再B→C40，A40/B20/C40。反原A→B30还受B当前20限制；先真实有据回转才另核，不用原未反60冒可逆30。</p></article><article className="order-grain-card"><h3>估值与物理分别负责</h3><p>用途重归不改原耗料、库存、质量、劳动或已发布成本。金额待独立估值/新计算/受权发布，不能用将来重算承诺清已占来源。</p></article></div>
 <button onClick={()=>navigate('workspace','FIN-06')} data-drilldown-kind="navigation">核期间范围与受限恢复</button><button onClick={()=>navigate('workspace','ENE-02')} data-drilldown-kind="navigation">能源分摊与独立估值</button></>}
 {section==='exercise'&&<><p className="eyebrow">独立任务教案 · 与当前合成对象分开</p><CostPublishTaskReview product={product} model={model} source={source}/></>}
 </section>;
}
