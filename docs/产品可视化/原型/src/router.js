// These parameters select review views only. They never become runtime authorization.
const currentHash=()=>typeof location==='undefined'?'':location.hash;
export const clientLabels={desktop:'专业桌面',web:'Web协同',touch:'车间触摸',mobile:'移动任务',management:'经营管理',edge:'设备与同步'};
const clients=new Set(Object.keys(clientLabels));
const validRole=r=>r==='all'||/^ROLE-(0[1-9]|1[0-9]|2[0-5])$/.test(r||'');
export function getRoute(hash=currentHash()){
 const raw=hash.replace(/^#/,'').split('?')[0]||'overview';
 try{return raw.split('/').map(decodeURIComponent)}catch{return ['overview']}
}
export function readViewParameters(hash=currentHash()){
 const q=new URLSearchParams(hash.split('?')[1]||''),route=getRoute(hash);
 const role=route[0]==='role'&&validRole(route[1])?route[1]:q.get('role');
 return {client:clients.has(q.get('client'))?q.get('client'):'desktop',role:validRole(role)?role:'all'};
}
export const workspacePanelLabels={tasks:'任务',details:'对象详情',handoff:'操作与交接',fields:'字段与关系',knowledge:'报表与知识'};
export function readWorkspacePanel(hash=currentHash()){
 const q=new URLSearchParams(hash.split('?')[1]||'');
 return getRoute(hash)[0]==='workspace'&&Object.hasOwn(workspacePanelLabels,q.get('panel'))?q.get('panel'):'tasks';
}
const storyStepIndexes={order:0,plan:1,report:2,quality:3,ship1:4,rework:5,ship2:6,settle:7,receive1:8,allocate1:9,receive2:10,allocate2:11};
const storyCases=new Set(['normal','revision','unknown','delete_rejected','ai_off']);
const taskUnitPattern=/^UNIT515-[a-f0-9]{24}$/;
export function readWorkspaceTaskFocus(hash=currentHash()){
 const q=new URLSearchParams(hash.split('?')[1]||'');
 return getRoute(hash)[0]==='workspace'&&taskUnitPattern.test(q.get('task')||'')&&Object.hasOwn(storyStepIndexes,q.get('storyStep'))&&storyCases.has(q.get('storyCase'))?{unit:q.get('task'),storyStep:q.get('storyStep'),storyCase:q.get('storyCase')}:null;
}
export function readOrderStoryPosition(hash=currentHash()){
 const q=new URLSearchParams(hash.split('?')[1]||''),r=getRoute(hash);
 return r[0]==='flows'&&r[1]==='main'&&Object.hasOwn(storyStepIndexes,q.get('storyStep'))&&storyCases.has(q.get('storyCase'))?{initialOpen:true,initialStep:storyStepIndexes[q.get('storyStep')],initialCase:q.get('storyCase')}:{};
}
export function hrefFor(view,id='',overrides={},hash=currentHash()){
 const settings={...readViewParameters(hash),...overrides};
 if(view==='role'&&id&&validRole(id))settings.role=id;
 const q=new URLSearchParams();
 if(clients.has(settings.client)&&settings.client!=='desktop')q.set('client',settings.client);
 if(validRole(settings.role)&&settings.role!=='all')q.set('role',settings.role);
 if(view==='workspace'&&Object.hasOwn(workspacePanelLabels,overrides.panel)&&overrides.panel!=='tasks')q.set('panel',overrides.panel);
 if(view==='workspace'&&taskUnitPattern.test(overrides.task||''))q.set('task',overrides.task);
 if(['workspace','flows'].includes(view)&&Object.hasOwn(storyStepIndexes,overrides.storyStep)&&storyCases.has(overrides.storyCase)){q.set('storyStep',overrides.storyStep);q.set('storyCase',overrides.storyCase);}
 const query=q.toString();
 return '#'+view+(id?'/'+encodeURIComponent(id):'')+(query?'?'+query:'');
}
export const navigate=(view,id='',overrides={})=>{location.hash=hrefFor(view,id,overrides).slice(1)};
