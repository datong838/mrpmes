import React from 'react';
import {sha256} from '../../shared/localDigest';
const modeName=value=>value==='whole_batch'?'整批一起办理':value==='per_row'?'逐完整单元办理':'按原模式核对';
export default function ImportPreviewBasis({selected,preview,csv,mode,pending}){
 if(pending)return <section className="imports-preview-basis" aria-label="当前文件与原预览"><h3>本次办理结果待核</h3><p>请只查询原尝试，不更换输入或重复提交。下表保留所选原批次的已知记录，不表示这次已经成功。</p></section>;
 if(selected!=='working')return <section className="imports-preview-basis" aria-label="当前文件与原预览"><h3>所选独立原批次</h3><p>按这份原批次的冻结文件、模板、全部行集和原模式核对。当前编写的文件不会替换它的输入；原批准还须按当前条件与完整范围确认。</p></section>;
 if(!preview)return <section className="imports-preview-basis" aria-label="当前文件与原预览"><h3>当前文件尚无预览报告</h3><p>先预览全部文件内容，逐项定位错误。当前填写不代表已经冻结、取得批准或生成正式身份。</p></section>;
 const sameFile=sha256(csv)===preview.fileDigest,sameMode=mode===preview.mode,changed=!sameFile||!sameMode;
 return <section className={`imports-preview-basis${changed?' imports-preview-changed':''}`} aria-label="当前文件与原预览"><h3>{changed?'当前填写已变化，尚未重新预览':preview.status==='validated'?'当前文件、模式与上次预览相同':'上次预览有错误，未冻结'}</h3><dl>
  <div><dt>文件内容对照</dt><dd>{sameFile?'与上次预览相同':'已更改，不能把旧报告当新预览'}</dd></div>
  <div><dt>办理模式对照</dt><dd>当前：{modeName(mode)}<br/>上次：{modeName(preview.mode)}</dd></div>
  <div><dt>已保存的上次预览</dt><dd>{preview.rows.length}条法人记录 · {preview.status==='validated'?'已冻结':'有错误，未冻结'}</dd></div>
 </dl><p>下表显示上次预览保存的原记录。本处只对照文件与模式；完整范围、独立批准和当前权限仍须分别核对，预览不产生正式身份。</p></section>;
}
