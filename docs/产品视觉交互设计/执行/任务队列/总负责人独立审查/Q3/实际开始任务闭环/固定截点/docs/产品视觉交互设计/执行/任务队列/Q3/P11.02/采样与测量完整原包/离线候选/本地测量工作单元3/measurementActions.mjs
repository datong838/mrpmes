import {executeReserveInRoot} from './reserveAction.mjs';
import {executeStartInRoot} from './startAction.mjs';
export function executeMeasurementInRoot(kind,v,s,event,owner,frame,options,hooks){if(kind==='reserve')return executeReserveInRoot(v,s,event,owner,frame,options,hooks);if(kind==='start')return executeStartInRoot(v,s,event,owner,frame,options,hooks);return Promise.resolve(hooks.deny('该同工作单元后继动作仍在接续，未产生领域效果。'));}
