import {executeReconcileInRoot} from '../本地归约工作单元/reconciliationAction.mjs';
import {executeReserveInRoot} from './reserveAction.mjs';
import {executeStartInRoot} from './startAction.mjs';
import {executeOutcomeInRoot} from './outcomeAction.mjs';
import {executeCancelInRoot} from './cancelAction.mjs';
export function executeMeasurementInRoot(kind,v,s,event,owner,frame,options,hooks){if(kind==='reserve')return executeReserveInRoot(v,s,event,owner,frame,options,hooks);if(kind==='start')return executeStartInRoot(v,s,event,owner,frame,options,hooks);if(kind==='outcome')return executeOutcomeInRoot(v,s,event,owner,frame,options,hooks);if(kind==='cancel')return executeCancelInRoot(v,s,event,owner,frame,options,hooks);if(kind==='reconcile')return executeReconcileInRoot(v,s,event,owner,frame,options,hooks);return Promise.resolve(hooks.deny('该同工作单元后继动作仍在接续，未产生领域效果。'));}
