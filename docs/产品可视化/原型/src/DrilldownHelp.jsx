import React,{useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {destinationHelp,normalizeHelp,routeHelp,workspaceHelp} from './drilldown-help';
import './drilldown-help.css';
const compact=t=>String(t||'').replace(/\s+/g,' ').trim();
const readVerbs=/^(查看|查阅|查此|查本|查原|查完整|展开|打开|进入|阅读|比较|放大|继续展开|准确原文|方案依据|读图|表与关系|四成员|从工作区|选择本组)/;
function helpFor(el,product,model){
 if(!el||el.closest('[role="tooltip"]')||el.disabled||el.getAttribute('data-node-help')==='off')return null;
 const title=el.getAttribute('data-node-help-title')||compact(el.querySelector('strong,h2,h3,h4')?.textContent)||compact(el.getAttribute('aria-label')||el.textContent.replace(/ⓘ/g,''));
 if(el.hasAttribute('data-node-help'))return normalizeHelp(title,el.getAttribute('data-node-help'));
 const parent=el.parentElement?.closest('[data-node-help]');if(parent)return normalizeHelp(parent.getAttribute('data-node-help-title')||title,parent.getAttribute('data-node-help'));
 const table=model?.tables?.find(t=>title===t.name||title===t.title);if(table)return normalizeHelp(table.title||table.name,(table.grain||table.title)+'。点开可看全部字段、真实关系及历史保留责任。');
 const kind=el.getAttribute('data-drilldown-kind');
 if(kind==='source')return normalizeHelp(title,'核对这项内容采用的详细方案、原始定义或字段依据，查看出处和适用要求；这里只打开阅读。');
 if(kind==='task'){const context=compact(el.closest('article,section')?.querySelector('h2,h3,h4')?.textContent);return normalizeHelp(title,`在${context||'当前岗位'}办理“${title.slice(0,50)}”。点开先核对本项的业务输入、来源和影响；进入准备页不代表已经保存、批准或执行。`);}
 if(el.matches('a[href]')){const linked=routeHelp(el.getAttribute('href'),product,model);if(linked)return linked;if(el.classList.contains('source-link')||/方案|原文|依据|定义/.test(title))return normalizeHelp(title,'打开这项内容对应的详细方案或原始定义，核对来源、适用范围和字段要求。');}
 if(el.matches('a[href]'))return normalizeHelp(title,'打开相关页面，进一步查看“'+title+'”的具体内容与说明。');
 if(el.matches('summary')){const detail=el.parentElement;const first=[...detail.querySelectorAll(':scope > p,:scope > div > p')].find(p=>!p.closest('pre,code')&&compact(p.textContent).length>12);return normalizeHelp(title,first?.textContent||`展开“${title.replace(/必填|可选/g,'')}”，查看这一组的具体内容、字段要求或依据；只展开阅读，不会提交业务。`);}
 const page=product?.pages?.find(p=>title.includes(p.pageId)||title===p.name);if(page)return normalizeHelp(page.name,workspaceHelp(page));
 const panelHelp={'任务':'查看当前岗位的任务清单、待办状态和需要接手的事项。','对象详情':'查看当前对象的具体业务内容、不同记录层次及仍待核实的资料。','操作与交接':'选择准确的办理任务，核对输入和条件，再查看结果与下一责任岗位。','字段与关系':'查看页面字段来自哪里，以及相关对象之间的实际关系。','报表与知识':'查看本岗位的报表口径、知识资料与可追溯出处。','字段':'逐项查看本表字段的业务含义、类型、是否可空和默认值。','约束与索引':'查看主键、唯一性、检查条件和索引各自限制什么。','关系图与外键':'从本表向外或反向查看实际外键，逐列核对两边如何关联。','分区与生命周期':'查看这张表怎样放置、按哪个时间定位，以及历史数据的保留责任。','业务页面':'查看哪些工作区已有明确的数据读取关联，不凭表名猜业务用途。'};
 if(panelHelp[title])return normalizeHelp(title,panelHelp[title]);
 const ownDescription=el.querySelector('span:not(.drilldown-help-marker),p');
 if(el.matches('[class*="card"],[class*="node"],[class*="stage"],[class*="tile"],.terminal-gallery-image,[role="tab"],.flow-tabs button,.primary-nav button,.workspace-nav button')||readVerbs.test(title)||kind==='navigation'||el.hasAttribute('aria-expanded')||el.closest('[role="tablist"],.tabs,.segmented,[class$="tabs"]')){
  const desc=compact(ownDescription?.textContent);if(desc&&desc!==title&&desc.length>8)return normalizeHelp(title,desc+'。点开可继续查看这一部分的详细内容。');
  const category=/来源|依据|原文|定义|准确位置|指纹/.test(title)?'查看本项采用的方案出处、原始定义和适用边界，方便核对说明是否有据。':/截图|端面|放大/.test(title)?'放大查看这一端的界面样例、页面布局和任务安排。':/工作区/.test(title)?'进入相应岗位，继续查看业务任务、对象详情和办理步骤。':/关系|数据表|字段/.test(title)?'查看这一对象的字段含义、实际关系及相关数据职责。':`查看“${title}”对应的分组内容、业务状态和进一步阅读入口。`;
  return normalizeHelp(title,category);
 }
 return null;
}
export function DrilldownHelp({product,model}){
 const [active,setActive]=useState(null),[position,setPosition]=useState({left:12,top:12});const id='drilldown-help-'+useId().replace(/:/g,''),panel=useRef(null),current=useRef(null);
 useEffect(()=>{
  const root=document.querySelector('.app');if(!root)return;let timer,frame,scanFrame,disposed=false;let decorated=new Set();
  function restore(){const el=current.current;if(el){const tokens=(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==id);if(tokens.length)el.setAttribute('aria-describedby',tokens.join(' '));else el.removeAttribute('aria-describedby');}current.current=null;}
  function close(){clearTimeout(timer);restore();setActive(null);}
  function show(el){const help=helpFor(el,product,model);if(!help)return close();clearTimeout(timer);restore();current.current=el;const tokens=new Set((el.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));tokens.add(id);el.setAttribute('aria-describedby',[...tokens].join(' '));setActive({...help,anchor:el});}
  const target=e=>e.target?.closest?.('[data-node-help],[data-drilldown-kind],summary,a[href],button');
  function over(e){if(e.pointerType==='touch')return;if(e.target.closest?.('[data-drilldown-tooltip]')){clearTimeout(timer);return;}const el=target(e);if(!el||!helpFor(el,product,model))return;if(current.current===el)return;show(el);}
  function out(e){const to=e.relatedTarget;if(to?.closest?.('[data-drilldown-tooltip]')||current.current?.contains(to))return;clearTimeout(timer);timer=setTimeout(close,140);}
  function focus(e){const el=target(e);if(el)show(el);}
  function click(e){if(e.target.closest?.('[data-drilldown-marker]')){e.preventDefault();e.stopPropagation();show(target(e));}else close();}
  function key(e){if(e.key==='Escape'&&current.current){close();e.stopImmediatePropagation();}}
  function scan(){scanFrame=null;if(disposed)return;for(const el of decorated)if(!el.isConnected)decorated.delete(el);for(const el of root.querySelectorAll('[data-node-help],[data-drilldown-kind],summary,a[href],button')){const help=helpFor(el,product,model);if(!help)continue;el.setAttribute('aria-description',help.text);if(el.namespaceURI!=='http://www.w3.org/1999/xhtml')continue;if(getComputedStyle(el).position==='static')el.classList.add('drilldown-help-relative');el.classList.add('drilldown-help-target');decorated.add(el);if(!el.querySelector(':scope > [data-drilldown-marker]')){const badge=document.createElement('span');badge.className='drilldown-help-marker';badge.dataset.drilldownMarker='true';badge.setAttribute('aria-hidden','true');badge.textContent='ⓘ';el.append(badge);}}}
  function schedule(){if(!scanFrame)scanFrame=requestAnimationFrame(scan);}
  const observer=new MutationObserver(records=>{if(records.every(r=>[...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&(n.hasAttribute('data-drilldown-marker')||n.closest?.('[data-drilldown-tooltip]')))))return;schedule();});observer.observe(root,{childList:true,subtree:true});scan();
  document.addEventListener('pointerover',over);document.addEventListener('pointerout',out);document.addEventListener('mouseover',over);root.addEventListener('focusin',focus);root.addEventListener('focusout',out);root.addEventListener('click',click,true);document.addEventListener('keydown',key,true);window.addEventListener('hashchange',close);window.addEventListener('resize',close);document.addEventListener('scroll',close,true);
  return()=>{disposed=true;clearTimeout(timer);cancelAnimationFrame(frame);cancelAnimationFrame(scanFrame);observer.disconnect();restore();document.removeEventListener('pointerover',over);document.removeEventListener('pointerout',out);document.removeEventListener('mouseover',over);root.removeEventListener('focusin',focus);root.removeEventListener('focusout',out);root.removeEventListener('click',click,true);document.removeEventListener('keydown',key,true);window.removeEventListener('hashchange',close);window.removeEventListener('resize',close);document.removeEventListener('scroll',close,true);for(const el of decorated){el.querySelector(':scope > [data-drilldown-marker]')?.remove();el.classList.remove('drilldown-help-relative','drilldown-help-target');el.removeAttribute('aria-description');}};
 },[product,model,id]);
 useEffect(()=>{if(!active)return;const rect=active.anchor.getBoundingClientRect(),height=panel.current?.offsetHeight||140,width=Math.min(352,window.innerWidth-24),left=Math.max(12,Math.min(rect.left,window.innerWidth-width-12)),below=rect.bottom+10;setPosition({left,top:below+height<=window.innerHeight-12?below:Math.max(12,rect.top-height-10)});},[active]);
 return active&&typeof document!=='undefined'?createPortal(<aside id={id} ref={panel} role="tooltip" data-drilldown-tooltip className="drilldown-help-popover" style={position} onPointerEnter={()=>{}}><strong>{active.title}</strong><p>{active.text}</p><small>概要提示 · 按 Esc 收起</small></aside>,document.body):null;
}
