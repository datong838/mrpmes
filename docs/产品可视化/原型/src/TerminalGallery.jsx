import React,{useState} from 'react';
import {clientLabels,navigate} from './router';
import {useModalFocus} from './useModalFocus';
import sources from './terminal-gallery-sources.json';
import {TerminalLifecycleReview} from './TerminalLifecycleReview';
import {DesktopDraftReview} from './DesktopDraftReview';
export const terminalExamples=[
 {client:'desktop',pageId:'SAL-03',title:'订单批次与履约',purpose:'专业表格、对象详情、影响预览和准确办理',scene:'任务 → 订单行与独立承诺批次',scope:'订单示例100kg分履约60、关闭10、待交30；不同系列分开。',limit:'桌面原生工具、多窗口及键盘批量仍待深化。'},
 {client:'web',pageId:'DOC-01',title:'文件修订与独立审阅',purpose:'共享业务合同与组件，开展有权协同',scene:'任务 → 固定修订与审阅',scope:'固定稿、来源依赖与独立审阅并列；待发布不当现行制度。',limit:'当前复用专业任务布局；已补工具状态与替代流程阅读，真实能力发现和绑定仍待实施验证。'},
 {client:'touch',pageId:'SHOP-02',title:'现场人工报工准备',purpose:'本人任务、扫描定位、原值与现场交接',scene:'任务002 → 人工报工准备',scope:'实物数量、件数、重量、耗用路线及劳动分别准备。',limit:'浏览器触摸端型演示；未连接真实触摸/扫码/称重硬件。'},
 {client:'mobile',pageId:'QLT-02',title:'随身检验原值记录',purpose:'随身待办、现场记录与适用的审阅查询',scene:'任务002 → 检验原值准备',scope:'原文本0明确保存为试填；不自动判合格或放行。',limit:'1280容器中的430px端面框；未作真实手机宽度与全部移动任务验收。'},
 {client:'management',pageId:'MGT-01',title:'指标、缺项与责任',purpose:'从获权指标进入来源、责任任务及独立验证',scene:'经营驾驶舱 → 相关输出主题',scope:'欠交、负荷、采购、委外各自保单位与粒度，不拼总分。',limit:'合成指标供阅读，不代表真实企业经营或完整查询授权。'},
 {client:'edge',pageId:'ADM-02',title:'设备材料与同步',purpose:'来源队列、云收件、领域核验及设备结果核对',scene:'同步中心 → 材料队列与原打印尝试',scope:'两条采集材料与一条打印unknown分开；收件不当正式过账。',limit:'仅内存队列演示；正式离线白名单为空，未发设备命令。'}
];
const shotPath=client=>'./terminal-previews/'+client+'.jpg';
function TerminalScreenshot({example,onClose}){
 const root=useModalFocus(onClose);
 return <div className="modal-backdrop" onClick={onClose}><section ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={clientLabels[example.client]+'端面截图'} className="terminal-shot-dialog" onClick={e=>e.stopPropagation()}><header><div><h2>{clientLabels[example.client]} · {example.title}</h2><p>2026-10-23本地原型实屏 · 1280×720 · {example.scene}</p></div><button onClick={onClose}>关闭</button></header><img src={shotPath(example.client)} width="1280" height="720" alt={example.title+'的本地原型截图'}/><p className="footnote">{example.limit} 截图固定在采集时点；进入工作区后可切换任务及情境。</p></section></div>;
}
export function TerminalGallery({source,client,role,product}){
 const [preview,setPreview]=useState(null);
 return <><div className="page-title"><div><p className="eyebrow">PRODUCT SURFACES / 六端产品概览</p><h1>同一业务体系，六种工作方式</h1><p>先看端面样例，再进入交互工作区。每端共用业务事实、来源和责任规则。</p></div><button onClick={()=>source({title:'六端职责与数据归属',reference:sources[0],content:{共性来源:sources,端面样例:terminalExamples,边界:'原型展示候选不授运行权限；77历史139等数字不覆盖当前10/161。正式离线白名单保持空。'}})} data-drilldown-kind="source">端面职责依据</button></div>
 <div className="terminal-gallery-note">以下六图是本地评审原型的固定实屏，含合成数据。截图场景可在对应工作区切换查看；进入工作区不会自动恢复截图中的对象、试填或子页。</div>
 <div className="terminal-gallery-grid">{terminalExamples.map(example=><article className="terminal-gallery-card" key={example.client}><button data-node-help-title={clientLabels[example.client]+'端面样例'} data-node-help={example.purpose+' 点开可放大查看界面。'} className="terminal-gallery-image" aria-label={'放大'+clientLabels[example.client]+'端面截图'} onClick={()=>setPreview(example)}><img src={shotPath(example.client)} width="1280" height="720" loading="lazy" alt={clientLabels[example.client]+'：'+example.title+'原型实屏'}/><span>放大端面截图</span></button><div className="terminal-gallery-body"><small>{example.pageId} · 当前端面样例</small><h2>{clientLabels[example.client]}</h2><p>{example.purpose}</p><strong>{example.title}</strong><p className="muted">{example.scope}</p><details><summary>样例路径与制作边界</summary><p>{example.scene}</p><p>{example.limit}</p></details><button data-node-help-title={clientLabels[example.client]+'工作区'} data-node-help={example.purpose+' 点开以这个端的任务方式进入工作区。'} className="primary" onClick={()=>navigate('workspace',example.pageId,{client:example.client,panel:'tasks'})}>进入{clientLabels[example.client]}工作区</button></div></article>)}</div>
 <DesktopDraftReview key={role+':'+client} product={product} role={role} client={client} source={source}/><TerminalLifecycleReview key={client} client={client} source={source}/>{preview&&<TerminalScreenshot example={preview} onClose={()=>setPreview(null)}/>}
 </>;
}
