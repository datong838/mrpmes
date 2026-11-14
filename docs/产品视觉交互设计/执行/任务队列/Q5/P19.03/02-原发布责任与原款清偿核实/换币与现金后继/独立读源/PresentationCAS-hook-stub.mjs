const useWorkspaceState=()=>[globalThis.__casLateSlot.read(),globalThis.__casLateSlot.set];
import {presentationCAS,preserveLatePresentation} from "/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationPresentationCommit.mjs";

// Requires the new stable Map setter and its same-Map readonly getter. Retain
// the actual returned DTO; do not clone, rebuild, grant authority or retry it.
export function usePresentationCommit(key,expected,setNative,getCurrent){
 const[late,setLate]=useWorkspaceState(key+'.late-presentations.1',()=>[]);
 function commit(next){
  if(!next)return true;
  if(typeof getCurrent!=='function'){setLate(list=>preserveLatePresentation(list,expected,next));return false;}
  setNative(presentationCAS(expected,next));
  const adopted=getCurrent()===next;
  if(!adopted)setLate(list=>preserveLatePresentation(list,expected,next));
  return adopted;
 }
 return{commit,late,setLate};
}
