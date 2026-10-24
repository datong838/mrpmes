import React from 'react';
import {navigate} from './router';
import sources from './terminal-gallery-sources.json';
export const webToolReviewState={kind:'DESIGN_PREVIEW_NO_RUNTIME_MANIFEST',manifest:null,nativePrint:'not_connected',weighing:'not_connected',fileBridge:'not_connected',offlineFormalAllowlist:[]};
export function WebToolsReview({page,source,onClientChange}){
 const output=page.reports?.[0];
 return <section className="web-tools-review" aria-label="Web协同与本地工具">
  <div className="web-tools-heading"><strong>Web协同</strong><span>业务表单与桌面共用 · 本地工具按终端能力启用</span><small>评审原型 · 尚未取得终端能力清单</small></div>
  <details><summary>查看打印、称重与文件办理方式</summary>
   <p>本页未连接原生代理、打印机或称重设备。以下入口用于查看候选流程，不会申请设备权限或执行现场操作。</p>
   <div className="web-tool-cards">
    <article><small>本地打印 · 未连接</small><h3>先固定输出，再核对纸张</h3><p>云输出、终端打印尝试、设备完成和人工核对分别查看。发送后结果未知，先查原尝试，不自动重打。</p>
     {output?<button onClick={()=>navigate('reports',output,{client:'web'})} data-drilldown-kind="navigation">查看本工作区输出</button>:<span>本工作区未单列输出族；按实际任务取得受控输出。</span>}
    </article>
    <article><small>扫码与称重 · 未连接</small><h3>保留真实采集来源</h3><p>原值、单位、设备、校准与发生时刻分别核对；重量不会自动成为收货、报工或质量放行。</p><p>缺设备时使用获准绑定终端；手工记录须由原动作和真实来源允许，不能用演示值补设备成功。</p></article>
    <article><small>文件原生桥 · 未连接</small><h3>选择原件后逐步审阅</h3><p>文件选择、受控上传、检查解析、人工核对及业务发布分开。解析结果先作草稿；只读取明确获准文件，不遍历磁盘。</p><button onClick={()=>navigate('workspace','DOC-01',{client:'web',panel:'tasks'})} data-drilldown-kind="navigation">查看受控文件修订流程</button></article>
   </div>
   <div className="web-tool-footer"><button onClick={()=>source({title:'Web与桌面工具职责',reference:sources[0],content:{原文:sources,当前能力:webToolReviewState,依据:'75第3/5节、77第2/4节；能力按类型/版本/租户岗位设备/用途/时窗与执行ID核，不由页面端型授予。',离线:'正式离线动作白名单为空；本地采集/草稿和云端posted回执分开。',转端:'只切换评审端面，不代表桌面已绑定设备，也不自动带入原试填或办理授权。'}})} data-drilldown-kind="source">工具职责依据</button>
    {onClientChange&&<button onClick={()=>onClientChange('desktop')}>转专业桌面评审</button>}
    <span>转端后重新核对对象、来源与当前能力；正式离线动作白名单为空。</span>
   </div>
  </details>
 </section>;
}
