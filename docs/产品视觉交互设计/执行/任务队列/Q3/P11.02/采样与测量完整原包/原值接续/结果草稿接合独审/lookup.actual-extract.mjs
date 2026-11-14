export function lookup(frame,lastDeclarationAttemptKey){
      const found=lastDeclarationAttemptKey?frame.directory.missingOriginals.find(d=>d.receipt.key===lastDeclarationAttemptKey):null;
      const declarationLookup=lastDeclarationAttemptKey?{key:lastDeclarationAttemptKey,state:found?'completed':'not_found',...(found?{inputId:found.id,receiptId:found.receipt.id}:{})}:null;
return declarationLookup;
}
