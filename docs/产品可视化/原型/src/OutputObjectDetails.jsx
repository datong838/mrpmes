import React,{useState} from 'react';
import {NativeRecordCard} from './NativeRecordCard';
import {navigate} from './router';
export function OutputObjectDetails({detail,page,model,product,source,initialSection='contract'}){
 const [section,setSection]=useState(initialSection);
 const card=record=><NativeRecordCard record={record} page={page} model={model} product={product} source={source}/>;
 return <section className="card"><div className="section-head"><div><p className="eyebrow">数据口径 / 固定模板 / 封存快照 / 原任务与真实产物</p><h2>受控输出与原执行责任</h2></div><span className="pill">{detail.objectKey} · 部分合成读取</span></div>
 <div className="tabs">{[['contract','数据集与现代模板'],['snapshot','封存完整性与创建任务'],['formula','公式阶段与独立批准'],['delivery','真实产物与补打取证']].map(([id,label])=><button key={id} className={section===id?'active':''} onClick={()=>setSection(id)}>{label}</button>)}</div>
 {section==='contract'&&<>{card(detail.dataset)}<div className="two-column">{card(detail.template)}{card(detail.legacyTemplate)}</div><div className="compare-grid"><article className="order-grain-card"><h3>固定数据口径</h3><p>受准resolver/算法、参数查询、粒度、源Schema、列用途和单位币种一起冻结；同名字段不证明同口径。列代码唯一，精度尺度合法，禁止自由SQL/脚本/网络。</p></article><article className="order-grain-card"><h3>现代模板与原字节</h3><p>现代job.template指report_definition_revision，真实文件另document_revision；旧label版不冒现代模板ID，无镜像双写。字体、纸张、分页、renderer及显示舍入固定，模板列不授数据权。</p></article></div></>}
 {section==='snapshot'&&<>{card(detail.snapshot)}<div className="compare-grid"><article className="order-grain-card"><h3>完整空结果：可为0行</h3><p>真实必要源全部满足且没有业务行，与未找到/缺源不同。独立完整空集rowCount=0，不生成假业务行。</p></article><article className="order-grain-card"><h3>缺源：仅受权诊断</h3><p>sealed只封存字节不证明完整，capture结束也不等业务全集齐。缺源仅带水印/缺项diagnostic，不工资、放行或正式对账，不补0。</p></article></div>
 <div className="handoff-steps"><span>真实同scope源与固定参数query</span><b>→</b><span>完整manifest及sealed快照</span><b>→</b><span>引用该快照创建queued任务</span></div>
 <p className="notice">create只snapshotId与准确Dataset/现代模板/摘要/用途等；参数、asOf从既存sealed及真query父读取，不另交一份覆盖。不可变快照不编CAS1，今天行不补历史；同asOf不自证跨源一致。</p></>}
 {section==='formula'&&<><div className="two-column">{card(detail.formula)}{card(detail.formulaControl)}</div><div className="content-stages">{['固定草稿','编译实际程序','完整案例模拟','冻结送审','独立步骤批准','限定发布'].map((label,i)=><div key={label}><small>{i+1}</small><strong>{label}</strong></div>)}</div>
 <p>内容row_version、流程lifecycle_version及revision_no不同。failed/incomplete编译只有真实run，不造程序或推进；必需案例全集且required&gt;0通过才送审。partial批准仍submitted无binding，全部批准才有限绑定，reject只改控制流程不抹草稿。</p>
 <p className="notice">正文变更另稿并清当前程序导航，旧程序报告保留；released不原地改。未来退役只是预约，后台到期fresh核原current，取消替换旧任务无效，不装人工后台按钮；延迟任务不延长新用途权。</p></>}
 {section==='delivery'&&<>{card(detail.job)}<div className="handoff-steps"><span>原创建回执queued</span><b>→</b><span>有限attempt / 暂存全片核</span><b>→</b><span>同job CAS获胜产物ready</span><b>→</b><span>当前权下载 / 真实设备执行</span></div>
 <div className="qualification-preview"><div><b>当前真实产物</b><strong>尚未读取</strong></div><div><b>当前真实打印结果</b><strong>尚未读取</strong></div><div><b>原unknown</b><strong>先原执行取证</strong></div></div>
 <p>ready不回写原queued创建响应，未知按原attempt核，租约到期不证明没文件。ready终态不换产物或原地重开，另新job；存储与DB分阶段，不永久URL，取消不追回在途打印。</p>
 <p className="notice">补打只经原对象/模板/份数/终端/打印机与独立批准生成queued补打任务；无executionPermitRequest实体不造ID，ready后原native.permit领真实artifact许可，成功另设备证据。不二次包装、库存、发货或造AI run。</p><button onClick={()=>navigate('reports','RPT-001')} data-drilldown-kind="navigation">22输出与完整受控旅程</button><button onClick={()=>navigate('workspace','DOC-01')} data-drilldown-kind="navigation">原件与受权逐段交付</button></>}
 </section>;
}
