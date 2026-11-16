import React, {useEffect,useRef,useState} from 'react';
import './mesAssistantChat.css';
import {Chats, UserCircle, Stack, UsersThree, Paperclip, Image as ImageIcon, PaperPlaneTilt} from '@phosphor-icons/react';
import {useWorkspaceState,useWorkspaceNavigationState,useWorkspaceSnapshot} from '../../shared/WorkspaceSession';
import {reminderThemes} from './reminderThemes';

const groups = {
  finance:{name:'财务协作群',members:'我、结算会计、出纳、销售跟单、MES 助理',context:'结算与收付款资料',initial:[{id:1,sender:'结算会计',text:'退款情况需要核对原收款和退款记录。',kind:'person'}]},
  engineering:{name:'工程协作群',members:'我、产品工程师、张工、工艺负责人、MES 助理',context:'图纸、规格与工艺资料',initial:[{id:2,sender:'张工',text:'产品图纸和规格版本需要一起核对。',kind:'person'}]},
  sales:{name:'销售协作群',members:'我、销售跟单、销售主管、客服、MES 助理',context:'客户需求、报价与订单资料',initial:[{id:3,sender:'销售跟单',text:'客户订单的交期需要继续核对。',kind:'person'}]},
  production:{name:'生产协作群',members:'我、计划员、班组长、操作员、MES 助理',context:'生产任务、工序与现场记录',initial:[{id:4,sender:'班组长',text:'开工前请核对设备和材料准备。',kind:'person'}]},
  quality:{name:'质量协作群',members:'我、检验员、质量负责人、仓管、MES 助理',context:'检验批次、隔离与处置资料',initial:[{id:5,sender:'检验员',text:'来料批次的检验记录请质量岗位查看。',kind:'person'}]},
  purchasing:{name:'采购协作群',members:'我、采购员、采购主管、仓管、MES 助理',context:'采购申请、供应商报价与到货资料',initial:[{id:6,sender:'采购员',text:'后续批次的到货时间需要向供应商确认。',kind:'person'}]},
  warehouse:{name:'仓储协作群',members:'我、仓管、收货员、发货员、MES 助理',context:'收货、库存与发货资料',initial:[{id:7,sender:'仓管',text:'到货后请核对收货单和实际数量。',kind:'person'}]},
  tooling:{name:'模具协作群',members:'我、模具管理员、试模员、维修员、MES 助理',context:'模具交接、试模与维护资料',initial:[{id:8,sender:'模具管理员',text:'模具交接前请核对编号和当前位置。',kind:'person'}]},
  equipment:{name:'设备能源协作群',members:'我、设备管理员、维修员、能源管理员、MES 助理',context:'设备状态、维修与能源计量资料',initial:[{id:9,sender:'设备管理员',text:'设备维修后请核对复验与现场状态。',kind:'person'}]},
  people:{name:'人事薪资协作群',members:'我、人事专员、薪资专员、班组负责人、MES 助理',context:'人员任职、考勤与薪资资料',initial:[{id:10,sender:'人事专员',text:'岗位变更资料请相关人员核对。',kind:'person'}]},
  document:{name:'文件协作群',members:'我、文控员、文件编制人、审阅人、MES 助理',context:'受控文件、岗位知识与输出资料',initial:[{id:11,sender:'文控员',text:'作业文件请核对版本及适用岗位。',kind:'person'}]},
  management:{name:'经营协作群',members:'我、经营负责人、计划负责人、财务负责人、MES 助理',context:'经营指标、风险与改进资料',initial:[{id:12,sender:'经营负责人',text:'交付指标与改善措施请分别核对。',kind:'person'}]},
};

const secondBatchPlannedTons = 8;
const kindCount=(previous,group)=>(previous[group]||[]).length;

function readRequestedTons(text) {
  const quantities = [...text.matchAll(/(-?\d+(?:\.\d+)?)\s*吨/g)];
  if (quantities.length !== 1 || /[＋+－−~～至到,，]\s*-?\d+(?:\.\d+)?\s*吨/.test(text)) return null;
  return Number(quantities[0][1]);
}

const taskCards={
  delivery:{title:'第二批发货安排',knowledge:'KB-D01 · 分批交付边界 · v1 已批准',anchor:'#order-journey',plan:['查清：核对 XS-2026-018 第二批 8 吨交付状态','草稿：预填发货通知单（数量/库位/收货方）','缺项：运输方式未选择'],draft:tons=>`发货通知草稿 · XS-2026-018 第二批 · 计划 ${secondBatchPlannedTons} 吨 / 本次申请 ${tons} 吨 · 待选运输方式`,evidence:'依据：知识库 KB-D01（分批交付边界 v1）与订单 XS-2026-018 分批交付页；发货草稿为本地合成预览，运输方式与实际签收待核对。'},
  drawing:{title:'图纸升版申请',knowledge:'KB-D02 · 工程包发布与修订边界 · v1 已批准',anchor:'#drawing-spec-demo',plan:['查清：核对铝型材 A-01 的图纸 A-01-03 第 3 版','草稿：预填升版申请（变更段：壁厚公差）','缺项：变更原因未填写'],draft:'升版申请 SG-2026-0xx · A-01-03 第 3 版 → 拟修订第 4 版 · 待变更原因',evidence:'依据：知识库 KB-D02（工程包发布与修订边界 v1）与图纸规格页；升版草稿为本地合成预览，变更原因与正式发布待人工确认。'},
};

// 侧栏功能列：图标 + 悬浮提示（title），不再竖排文字占宽度。
const sideFunctions=[
  {id:'identity',label:'查看身份（协作群总览 / 具体岗位）',Icon:UserCircle},
  {id:'domain',label:'按业务领域筛选群',Icon:Stack},
  {id:'members',label:'查看当前群成员',Icon:UsersThree},
];

export default function MesAssistantChat({route=''}) {
  const [open,setOpen]=useState(false);
  const messagesArea=useRef(null);
  const [member,setMember]=useState('overview');
  const [selectedGroup,setGroup]=useState('finance');
  const joinedGroups=Object.entries(groups).filter(([id])=>member==='overview'||id===member);
  const group=joinedGroups.some(([id])=>id===selectedGroup)?selectedGroup:joinedGroups[0][0];
  const [outsideGroup,setOutsideGroup]=useState(false);
  const [sideView,setSideView]=useState('groups');
  const [drafts,setDrafts]=useState({});
  const text=drafts[group]||'';
  const setText=value=>setDrafts(previous=>({...previous,[group]:typeof value==='function'?value(previous[group]||''):value}));
  const [domain,setDomain]=useState('all');
  const [mentionOpen,setMentionOpen]=useState(false);
  const [confirmedTasks,setConfirmedTasks]=useWorkspaceState('mes-chat-confirmed-tasks',[]);
  const navigateWithState=useWorkspaceNavigationState();
  const workbenchPrefs=useWorkspaceSnapshot('role-task-home-presentation-v1');
  function confirmTask(message, card) {
    const delivery=message.taskCard==='delivery';
    const task={
      id:message.id, role:delivery?'ROLE-02':'ROLE-04', title:card.title,
      document:delivery?'XS-2026-018 · 第二批':'A-01-03 · 第 3 版',
      quantity:delivery?`${message.requestedTons} 吨`:'—',
      status:delivery?'待选运输方式':'待填写变更原因',
      nextRole:delivery?'客服跟单':'产品工程师', href:card.anchor,
    };
    setConfirmedTasks(tasks=>tasks.some(item=>item.id===task.id)?tasks:[...tasks,task]);
  }
  const mentionQuery=text.match(/@([^\s@]*)$/)?.[1]||'';
  const mentionMembers=groups[group].members.split('、').filter(member=>member!=='我'&&member.replace(/\s/g,'').toLowerCase().includes(mentionQuery.toLowerCase()));
  const insertMention=member=>{setText(previous=>/@[^\s@]*$/.test(previous)?`${previous.replace(/@[^\s@]*$/,'')}@${member.replace(/\s/g,'')} `:`${previous}${previous&&!/\s$/.test(previous)?' ':''}@${member.replace(/\s/g,'')} `);setMentionOpen(false);document.getElementById('mes-chat-input')?.focus();};
  const [messages,setMessages]=useState(()=>Object.fromEntries(Object.entries(groups).map(([id,item])=>[id,item.initial])));
  useEffect(()=>{
    const openChat=event=>{
      const themeId=event.detail&&typeof event.detail==='object'?event.detail.theme||event.detail.themeId:event.detail;
      const theme=themeId?reminderThemes[themeId]:null;
      const targetGroup=theme?.group||(groups[event.detail]?event.detail:null);
      const outside=member!=='overview'&&targetGroup&&targetGroup!==member;
      setOutsideGroup(Boolean(outside));
      if(outside){
        setOpen(true);
        return;
      }
      if(theme){
        if(groups[theme.group]){setGroup(theme.group);setDomain('all');}
        setMentionOpen(false);
        setMessages(previous=>({...previous,[theme.group]:[...previous[theme.group],{id:`theme-${themeId}-${Date.now()}`,sender:'MES助理',kind:'assistant',theme:themeId,text:`【提醒主题 · ${theme.title}】`}]}));
      }else if(event.detail&&groups[event.detail]){setGroup(event.detail);setDomain("all");setMentionOpen(false);}
      setOpen(true);
    };
    window.addEventListener('mes-chat-open',openChat);
    return ()=>window.removeEventListener('mes-chat-open',openChat);
  },[member]);
  useEffect(()=>{
    const current=String(route).replace(/^#/,'');
    setDomain('all');
    if(/^(finance|settlement|sales-settlement|payment|invoice|invoicing|tax-comparison|costing|cost-|expense|mobile-expense|cash-|mobile-cash|bill-tracking|bank-account|foreign-currency|period-)/.test(current)) setGroup('finance');
    else if(/^(engineering|product-specification|spec-entry|customer-engineering|drawing-spec|process-route|material-substitution)/.test(current)) setGroup('engineering');
    else if(/^(tooling|mold|mobile-mold)/.test(current)) setGroup('tooling');
    else if(/^(equipment|energy|meter|maintenance|mobile-repair|device-sync|terminal-version|terminal-sync)/.test(current)) setGroup('equipment');
    else if(/^(people|payroll|personnel|payslip|employee-qualification|mobile-payroll)/.test(current)) setGroup('people');
    else if(/^(document|mobile-document|knowledge|wiki|controlled-output|output-history|report-preview|report-output)/.test(current)) setGroup('document');
    else if(/^(management|operations|improvement|mobile-improvement|delivery-risk|exposure-review|aluminium-exposure|fund-plan|aluminium-risk)/.test(current)) setGroup('management');
    else if(/^(sales|order|quotation|quote|demand-conversion|customer-demand|customer-confirm)/.test(current)) setGroup('sales');
    else if(/^(production|recovery-execution|recovery-scheduling|actual-observation|shop|reporting|work-report|report-amend|shift|labor-entry|dispatch|planning|schedule|scheduling|resource-load|mobile-tasks|mobile-task-handoff)/.test(current)) setGroup('production');
    else if(/^(quality|inspection|complaint|mobile-inspection)/.test(current)) setGroup('quality');
    else if(/^(purchase|procurement|supplier|subcontract|aluminium-exchange|mobile-approval-view-demo)/.test(current)) setGroup('purchasing');
    else if(/^(warehouse|inventory|stocktake|blind-stocktake|shipping|transport|freight-handoff|delivery-return|cross-device-handoff|mobile-receiving|mobile-pick)/.test(current)) setGroup('warehouse');
    setMentionOpen(false);
  },[route]);
  useEffect(()=>{if(open&&messagesArea.current) messagesArea.current.scrollTop=messagesArea.current.scrollHeight;},[open,group,messages]);
  // 面板贴合视口高度后，窗口尺寸变化会改变可视区，保持在最新一条消息贴底。
  useEffect(()=>{
    if(!open)return;
    const stick=()=>{const area=messagesArea.current;if(area)area.scrollTop=area.scrollHeight;};
    stick();
    window.addEventListener('resize',stick);
    return ()=>window.removeEventListener('resize',stick);
  },[open]);
  // 切群 / 切侧栏视图后回到底部，避免换群停在上一群滚动位置。
  useEffect(()=>{if(open&&messagesArea.current) messagesArea.current.scrollTop=messagesArea.current.scrollHeight;},[group,sideView]);
  const [attachments,setAttachments]=useWorkspaceState('mes-chat-attachments',{});
  const pickFiles=(kind,files)=>{
    if(!files||!files.length)return;
    const picked=[...files];
    const room=remaining=>Math.max(0,4-kindCount({...attachments},group)-((attachments[group]||[]).length));
    setAttachments(previous=>({...previous,[group]:[...(previous[group]||[]),...picked.slice(0,Math.max(0,4-(previous[group]||[]).length))]}));
  };
  const attachInput=useRef(null);
  const send=()=>{
    const value=text.trim();
    const pending=(attachments[group]||[]);
    if(!value&&!pending.length)return;
    const stamp=Date.now();
    const isAssistant=value.includes('@MES助理');
    const isColleague=groups[group].members.split('、').some(member=>member!=='我'&&member!=='MES 助理'&&value.includes(`@${member.replace(/\s/g,'')}`));
    const own={id:`${stamp}-own`,sender:'我',text:value||'（附件）',kind:isAssistant?'request':isColleague?'mention':'person',files:pending};
    const refund=group==='finance'&&/^@MES助理\s*退款了吗[？?。！!]*$/.test(value);
    const orderDelivery=group==='sales'&&/订单.*(交付|发货)/.test(value)&&String(route).replace(/^#/,'')==='order-journey';
    const qualityStatus=group==='quality'&&/(来料|批次|检验).*(情况|结果|进度|怎样|如何)/.test(value)&&String(route).replace(/^#/,'')==='quality-journey';
    const purchaseDelivery=group==='purchasing'&&/(采购|到货).*(情况|进度|怎样|如何)/.test(value)&&String(route).replace(/^#/,'')==='purchase-journey';
    const warehouseDelivery=group==='warehouse'&&/(发货|交付|运输).*(情况|进度|怎样|如何)/.test(value)&&String(route).replace(/^#/,'')==='warehouse-journey';
    const arrangeDelivery=isAssistant&&group==='sales'&&/(安排|帮我|办理)/.test(value)&&value.includes('第二批');
    const drawingTask=isAssistant&&group==='engineering'&&/(安排|帮我|办理)/.test(value)&&value.includes('图纸');
    const requestedTons = arrangeDelivery ? readRequestedTons(value) : null;
    const deliveryIssue = !arrangeDelivery ? null
      : requestedTons === null || requestedTons <= 0 ? '请明确填写本次发货数量，例如「第二批发货 3 吨」。'
      : requestedTons > secondBatchPlannedTons ? `本次申请 ${requestedTons} 吨，超过第二批计划 ${secondBatchPlannedTons} 吨。请核对订单后重新填写数量。` : null;
    const taskCard=arrangeDelivery&&!deliveryIssue?'delivery':drawingTask?'drawing':null;
    const response=isAssistant ? {id:`${stamp}-reply`,sender:'MES助理',kind:'assistant',refund,orderDelivery,qualityStatus,purchaseDelivery,warehouseDelivery,taskCard,requestedTons,text:deliveryIssue|| (taskCard?`已理解请求：${taskCards[taskCard].title}。按「理解 → 查清 → 办理 → 协同 → 写回」生成办理任务卡（草稿），不直接产生业务记录。`:refund?'退款状态待核：当前资料不足以确认是否退款。':orderDelivery?'订单 XS-2026-018 共 20 吨：第一批 12 吨已发出，第二批 8 吨待安排。':qualityStatus?'合成收货批次 SH-2026-FOLLOW-01 的检验结果显示不合格，隔离和质量处置仍待核对。':purchaseDelivery?'采购单 CG-2026-027 共 500 千克，首批 300 千克已到货，后续 200 千克待到货。':warehouseDelivery?'成品批次 FG-2026-031 页面显示发货记录 60 支，运输与签收情况待查看。':`当前${groups[group].context}不足，暂无法分析这个问题。请核对对应业务资料。`)} : null;
    setMessages(previous=>({...previous,[group]:response?[...previous[group],own,response]:[...previous[group],own]}));
    setText('');
    setAttachments(previous=>({...previous,[group]:[]}));
  };
  const visibleGroups=joinedGroups.filter(([id])=>domain==='all'||id===domain);
  const memberOptions=[['overview','协作群总览'],['finance','结算会计'],['engineering','产品工程师']];
  return <div className="mes-chat-root">
    {!open&&<button className="mes-chat-launch" type="button" onClick={()=>setOpen(true)} aria-label="打开 MES 协同对话">协同对话 <span>消息</span></button>}
    {open&&<aside className="mes-chat-panel" aria-label="MES 协同对话">
      <header className="mes-chat-head"><div><strong>{groups[group].name}（5）</strong><small>{groups[group].members}</small></div><button type="button" aria-label="收起对话" onClick={()=>setOpen(false)}>−</button></header>
      <div className="mes-chat-body">
        <div className="mes-chat-side">
          <nav className="mes-chat-side-fn" aria-label="面板功能">
            <button type="button" className={sideView==='groups'?'is-on':''} aria-pressed={sideView==='groups'} aria-label="我加入的群" title="我加入的群" onClick={()=>setSideView('groups')}><Chats size={18} weight={sideView==='groups'?'fill':'regular'}/></button>
            {sideFunctions.map(fn=><button type="button" key={fn.id} className={sideView===fn.id?'is-on':''} aria-pressed={sideView===fn.id} aria-label={fn.label} title={fn.label} onClick={()=>setSideView(sideView===fn.id?'groups':fn.id)}><fn.Icon size={18} weight={sideView===fn.id?'fill':'regular'}/></button>)}
          </nav>
          <div className="mes-chat-side-list" role="listbox" aria-label="群与联系人">
            {sideView==='groups'&&<>
              <button type="button" className="mes-chat-side-item mes-chat-assistant" onClick={()=>{insertMention('MES 助理');setSideView('groups');}} title="在当前群 @MES 助理提问">
                <span className="mes-chat-avatar is-bot" aria-hidden="true">MES</span>
                <span className="mes-chat-side-text"><strong>MES 助理</strong><small>机器人 · 点击 @ 提问</small></span>
              </button>
              <span className="mes-chat-side-caption">我加入的群</span>
              {visibleGroups.map(([id,item])=><button type="button" key={id} role="option" aria-selected={group===id} className={`mes-chat-side-item${group===id?' is-active':''}`} onClick={()=>{setGroup(id);setOutsideGroup(false);setMentionOpen(false);}}>
                <span className="mes-chat-side-glyph" aria-hidden="true">{item.name.replace('协作群','').slice(0,2)}</span>
                <span className="mes-chat-side-text"><strong>{item.name}</strong><small>{item.context}</small></span>
              </button>)}
              {visibleGroups.length===0&&<p className="mes-chat-side-empty">当前领域没有已加入的群</p>}
            </>}
            {sideView==='identity'&&<>
              <span className="mes-chat-side-caption">查看身份</span>
              {memberOptions.map(([id,label])=><button type="button" key={id} className={`mes-chat-side-item${member===id?' is-active':''}`} onClick={()=>{setMember(id);setDomain('all');setOutsideGroup(false);setMentionOpen(false);setSideView('groups');}}>
                <span className="mes-chat-side-glyph" aria-hidden="true">{label.slice(0,2)}</span>
                <span className="mes-chat-side-text"><strong>{label}</strong><small>{id==='overview'?'全部协作群视角':'仅显示该岗位加入的群'}</small></span>
              </button>)}
            </>}
            {sideView==='domain'&&<>
              <span className="mes-chat-side-caption">业务领域</span>
              <button type="button" className={`mes-chat-side-item${domain==='all'?' is-active':''}`} onClick={()=>{setDomain('all');setSideView('groups');}}>
                <span className="mes-chat-side-glyph" aria-hidden="true">全部</span>
                <span className="mes-chat-side-text"><strong>全部已加入群</strong><small>不按领域筛选</small></span>
              </button>
              {joinedGroups.map(([id,item])=><button type="button" key={id} className={`mes-chat-side-item${domain===id?' is-active':''}`} onClick={()=>{setDomain(id);setSideView('groups');}}>
                <span className="mes-chat-side-glyph" aria-hidden="true">{item.name.replace('协作群','').slice(0,2)}</span>
                <span className="mes-chat-side-text"><strong>{item.name}</strong><small>{item.context}</small></span>
              </button>)}
            </>}
            {sideView==='members'&&<>
              <span className="mes-chat-side-caption">{groups[group].name} · 群成员</span>
              {groups[group].members.split('、').map(name=><button type="button" key={name} className="mes-chat-side-item" onClick={()=>{insertMention(name);setSideView('groups');}} title={`在输入框 @${name.replace(/\s/g,'')}`}>
                <span className="mes-chat-side-glyph" aria-hidden="true">{name.replace('MES 助理','MES').slice(0,2)}</span>
                <span className="mes-chat-side-text"><strong>{name}</strong><small>{name==='MES 助理'?'机器人 · 点击 @ 提问':name==='我'?'当前登录身份':'点击 @ 该成员'}</small></span>
              </button>)}
            </>}
          </div>
        </div>
        <div className="mes-chat-main">
          {outsideGroup&&<p className="mes-chat-notice" role="status">当前身份未加入提醒所属的协作群。</p>}
          <div className="mes-chat-context-line" title={groups[group].context}><span>所属领域</span>{groups[group].context}<small>本地合成资料 · 各工作区资料请分别核对</small></div>
          <div ref={messagesArea} className="mes-chat-messages" role="log" aria-label="群聊消息" aria-live="polite">{messages[group].map(message=><article className={`mes-chat-message ${message.sender==='我'?'is-own':''}`} key={message.id}><span className="mes-chat-avatar" aria-hidden="true">{message.sender==='MES助理'?'MES':message.sender.slice(0,1)}</span><div><small>{message.sender}{message.kind==='mention'?' · 提及同事，未实际发送':message.kind==='request'?' · 助理分析':''}</small><div className="mes-chat-bubble"><p>{message.text}</p>{(message.files||[]).length>0&&<div className="mes-chat-bubble-files">{message.files.map((file,index)=><span className="mes-chat-attachment-chip" key={`${message.id}-${index}`}>{String(file.type||'').startsWith('image/')?<ImageIcon size={14}/>:<Paperclip size={14}/>}{file.name}</span>)}</div>}{message.theme&&reminderThemes[message.theme]&&<div className="mes-chat-theme"><ul>{reminderThemes[message.theme].points.map(point=><li key={point}>{point}</li>)}</ul><a href={reminderThemes[message.theme].anchor}>完整规则见 {reminderThemes[message.theme].anchor} 页面 →</a></div>}{message.refund&&<div className="mes-chat-task"><strong>退款核对任务 · 本地查看</strong><ol><li>已接收：核对订单退款情况</li><li>分析：当前对话缺少退款单和实际收款记录</li><li>结果待核：无法判断是否退款</li></ol><p>下一步：请财务在收付款工作区选择退款单和原收款记录核对。</p></div>}{message.orderDelivery&&<div className="mes-chat-task"><strong>订单交付跟进</strong><p>下一步：仓储核对第二批发货安排，销售跟进客户交期；实际签收情况待核对。</p><a href="#order-batch-review-demo">查看分批交付资料 →</a></div>}{message.qualityStatus&&<div className="mes-chat-task"><strong>来料质量跟进</strong><p>下一步：仓储核对隔离情况，质量负责人查看处置；处置和库存状态仍待确认。</p><a href="#quality-journey">查看来料质量跟进 →</a></div>}{message.purchaseDelivery&&<div className="mes-chat-task"><strong>分批到货跟进</strong><p>下一步：采购向供应商确认后续到货时间，仓储核对已到货数量。</p><a href="#purchase-delivery-demo">查看分批催交 →</a></div>}{message.warehouseDelivery&&<div className="mes-chat-task"><strong>发货与运输跟进</strong><p>下一步：发货员核对发货单，物流调度查看运输和签收资料。</p><a href="#transport-handoff-demo">查看运输交接 →</a></div>}{message.taskCard&&(()=>{const card=taskCards[message.taskCard];const confirmed=confirmedTasks.find(task=>task.id===message.id);return <div className={`mes-chat-taskcard${confirmed?' is-confirmed':''}`}><header><strong>办理任务 · {card.title}</strong><span className="task-state">{confirmed?'已转待办 · 待责任岗办理':'草稿待确认'}</span></header><div className="task-knowledge">知识依据：<a href="#knowledge-journey">{card.knowledge}</a></div><ol className="task-plan">{card.plan.map(step=><li key={step}>{step}</li>)}</ol><div className="task-draft"><strong>草稿预览</strong><p>{typeof card.draft==='function'?card.draft(message.requestedTons):card.draft}</p></div><footer><button type="button" className="task-confirm" onClick={()=>confirmTask(message,card)}>确认转待办</button>{confirmed&&<span className="task-confirm-done">已转待办</span>}<small>{card.evidence}</small><a className="task-workbench-link" href="#workbench" onClick={navigateWithState?event=>navigateWithState(event,'#workbench'):undefined}>去我的工作查看待办 →</a></footer></div>})()}{message.deliveryIssue&&<div className="mes-chat-task"><strong>数量核对提示</strong><p>{message.deliveryIssue}</p></div>}</div></div></article>)}</div>
          <div className="mes-chat-compose">
            {mentionOpen&&<div className="mes-chat-mention" role="group" aria-label="选择当前群成员">{mentionMembers.map(member=><button key={member} type="button" onClick={()=>insertMention(member)}>{member}</button>)}{mentionMembers.length===0&&<p role="status">当前群没有匹配的成员</p>}</div>}
            <div className="mes-chat-compose-label"><label htmlFor="mes-chat-input">输入消息</label><span className="mes-chat-compose-chips"><button type="button" onClick={()=>{setText(previous=>/@\S*$/.test(previous)?previous:`${previous}${previous&&!/\s$/.test(previous)?' ':''}@`);setMentionOpen(true);document.getElementById('mes-chat-input')?.focus();}} title="输入 @ 提及成员或 MES 助理">@ 成员</button><button type="button" onClick={()=>setText(group==='finance'?'@MES助理 退款了吗？':group==='engineering'?'@MES助理 图纸版本是什么？':'@MES助理 ')} title="一键 @MES 助理提问">@MES助理</button></span></div>
            <div className="mes-chat-input-shell">
              <textarea id="mes-chat-input" rows="3" value={text} onChange={event=>{const value=event.target.value;setText(value);setMentionOpen(/@[^\s@]*$/.test(value));}} onKeyDown={event=>{if(event.key==='Escape'&&mentionOpen){event.stopPropagation();setMentionOpen(false);}else if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();if(mentionOpen){if(mentionMembers.length)insertMention(mentionMembers[0]);}else send();}}} placeholder="输入消息，或 @MES助理 提问"/>
              <span className="mes-chat-inline-tools">
                <input ref={attachInput} id="mes-chat-attachment-input" type="file" multiple className="mes-chat-file-input" onChange={event=>pickFiles('file',event.target.files)}/>
                <button type="button" title="发送文件" aria-label="发送文件" onClick={()=>attachInput.current?.click()}><Paperclip size={17}/></button>
                <button type="button" title="发送图片" aria-label="发送图片" onClick={()=>{const input=document.getElementById('mes-chat-image-input');input?.click();}}><ImageIcon size={17}/></button>
                <input id="mes-chat-image-input" type="file" accept="image/*" multiple className="mes-chat-file-input" onChange={event=>{pickFiles('image',event.target.files);event.target.value='';}}/>
                <button type="button" className="mes-chat-inline-send" disabled={!text.trim()&&!(attachments[group]||[]).length} onClick={send} title="发送（Enter）" aria-label="发送"><PaperPlaneTilt size={16}/></button>
              </span>
            </div>
            {(attachments[group]||[]).length>0&&<div className="mes-chat-attachment-row">{attachments[group].map((file,index)=><span className="mes-chat-attachment-chip" key={`${file.name}-${index}`}>{String(file.type||'').startsWith('image/')?<ImageIcon size={14}/>:<Paperclip size={14}/>}{file.name}<button type="button" aria-label={`移除 ${file.name}`} onClick={()=>setAttachments(previous=>({...previous,[group]:previous[group].filter((_,i)=>i!==index)}))}>×</button></span>)}</div>}
          </div>
        </div>
      </div>
    </aside>}
  </div>;
}
