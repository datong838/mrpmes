// UI persistence only. These helpers never decide source/actor authority,
// commit/rollback a business effect or restore a private owner from an archive.
export const presentationCAS=(expected,next)=>current=>current===expected?next:current;
export function preserveLatePresentation(current,expected,next){
 if(!Array.isArray(current)||!next||typeof next.caseId!=='string')throw Error('晚到状态须实际返回的原任务DTO');
 const previous=current.find(item=>item.caseId===next.caseId);
 // A newer head for this same original task cannot be replaced by an older
 // callback. Its actual receipt/key must instead be read through that head.
 if(previous&&BigInt(previous.dto.generation)>BigInt(next.generation))return current;
 const item={caseId:next.caseId,expectedGeneration:expected?.generation??null,dto:next,meaning:'late_original_task_state_not_current_owner',doesNotGrantWrite:true};
 return [...current.filter(x=>x.caseId!==next.caseId),item];
}
