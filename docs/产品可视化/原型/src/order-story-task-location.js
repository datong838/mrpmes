import pins from './order-story-task-sources.json';
import upstream from './order-story-upstream-task-sources.json';
import {hrefFor} from './router';
const catalogs=[pins,upstream];
const sameSource=(a,b)=>!!a&&!!b&&['path','sha256','pointer'].every(k=>a[k]===b[k]);
function currentTargets(product,model,catalog,step){
 if(model?.source?.path!==catalog.modelSource.path||model.source.sha256!==catalog.modelSource.sha256||product?.source?.actions?.path!==catalog.selectionSource.path||product.source.actions.sha256!==catalog.selectionSource.sha256)return [];
 return catalog.links.filter(p=>p.step===step).filter(p=>{const action=product.actions.find(a=>a.unit===p.unit),page=product.pages.find(x=>x.pageId===p.pageId);return action&&action.av===p.av&&action.code===p.code&&action.caller===p.caller&&sameSource(action.source,p.actionSource)&&page?.actualActions.some(a=>a.unit===p.unit&&a.exposedAsButton===true)}).map(p=>({...p}));
}
export function orderStoryTaskTargets(product,model,step){return catalogs.flatMap(c=>currentTargets(product,model,c,step));}
export function orderStoryTaskTarget(product,model,step,unit){const targets=orderStoryTaskTargets(product,model,step);return (unit?targets.find(p=>p.unit===unit):targets[0])||null;}
export function orderStoryTaskFocus(product,model,focus,pageId){const p=focus&&orderStoryTaskTarget(product,model,focus.storyStep,focus.unit);return p&&p.pageId===pageId?{...p,caseId:focus.storyCase}:null;}
export function orderStoryTaskHref(product,model,step,caseId,unit){const p=orderStoryTaskTarget(product,model,step,unit);return p?hrefFor('workspace',p.pageId,{client:'desktop',panel:'handoff',task:p.unit,storyStep:step,storyCase:caseId}):null;}
