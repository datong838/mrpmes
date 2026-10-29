import React from 'react';
import {useWorkspaceSnapshot} from '../../shared/WorkspaceSession';
import {readFixedMethodHandoff} from './fixedMethodHandoff';
import '../inventory/sameOrderReturn.css';
export default function FixedMethodHandoff(){
 const handoff=useWorkspaceSnapshot('quality.fixed-method.handoff.v1'),view=readFixedMethodHandoff(handoff?.reader),p=view.proof;
 return <main className="same-return-workspace"><header className="same-return-heading"><div><small>固定方法原件交接 · 本地评审</small><h1>{p?.row.method_name||'核对已签发的采样方法'}</h1></div><span className="badge">{view.status==='known'?'原件可读':view.status==='none'?'尚未交来原件':view.status==='restricted'?'当前读取受限':'原件状态待核'}</span></header><section className="surface same-return-panel">
 {!p?<p role="status">{view.status==='none'?'先沿工程方法任务完成签发，再由原任务交来本版原件。':view.status==='restricted'?'原任务或原件当前不可读，保留交接定位；恢复后重核，不新建方法或复制旧资料。':'原方法状态尚未确定，只核原任务，不当已具备新用途许可。'}</p>:<><dl className="same-return-facts"><div><dt>固定方法修订</dt><dd>第{p.row.revision_no}版 · {p.row.method_code}</dd></div><div><dt>方法当前状态</dt><dd>{p.available?'本地控制启用':'当前不可用于新任务'}</dd></div><div><dt>同编码后续修订</dt><dd>{p.latestForCode?'本版是当前已知最新修订':'已有后续修订，本原件仍保留'}</dd></div><div><dt>样件与破坏性</dt><dd>{p.row.destructive?'破坏性测量':'非破坏性测量'} · {p.row.sharing_allowed?'允许按原条件核共享':'本方法不授共样'}</dd></div><div><dt>许可器具</dt><dd>{p.instruments.length}项原许可成员；有效校准仍在执行时核</dd></div><div><dt>签发与原批准</dt><dd>原签发回执、校验及批准链均随本版保留</dd></div></dl><p role="status">本地固定方法原件已交质量岗核对。正式系统契约采纳尚未完成；本次没有发布检验标准、补改旧任务或放行实物。</p><details className="product-page-intro"><summary>核固定内容与当前许可的边界</summary><p>操作规程原修订、器具完整成员、方法固定内容与出生回执分别保留。历史报告过期不删除已发生的签发；新采样仍重核人员、校准、实样、批次和时间窗口。此交接只读，不交出原作者的写权限。</p></details><details><summary>查看本版方法、操作规程引用和完整出生原件</summary><pre className="same-return-code">{JSON.stringify(p,null,2)}</pre></details></>}
 <div className="same-return-actions"><a className="button" href="#engineering-bundle">返回工艺路线与用料任务</a><a className="button" href="#inspection">查看采样与检验办理</a></div></section></main>;
}
