import fs from 'node:fs';
import * as D from './resultDeclarationSource.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const bridge=prefix.resultCandidateBridge,source=prefix.resultDeclarationSource;
  if(!bridge||!source?.ready)throw Error('原实际桥和声明来源不可达');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller),first=bridge.read(),checks=[];
  const check=(label,ok)=>{if(!ok)throw Error(label);checks.push({label,passed:true});};
  const reject=(label,fn)=>{let denied=false;try{fn();}catch{denied=true;}check(label,denied);};
  bridge.verify(first);check('actual complete frame has three distinct confirmed inputs and nine original items',first.originalPackets.length===3&&new Set(first.originalPackets.map(x=>x.original.id)).size===3&&first.originalPackets.reduce((n,p)=>n+p.original.body.items.length,0)===9);
  reject('JSON clone cannot obtain original bridge frame authority',()=>bridge.verify(structuredClone(first)));
  D.setResultDeclarationAccess(source.authority,{readAllowed:false,issueAllowed:true});
  reject('withdrawn source invalidates actual earlier bridge frame',()=>bridge.verify(first));
  D.setResultDeclarationAccess(source.authority,{readAllowed:true,issueAllowed:true});
  reject('source condition restore does not revive old frame/token',()=>bridge.verify(first));
  source.issue('reader','read_result_declarations');source.issue('responsible','declare_missing',source.role.id);source.issue('inspector','inspect_result_draft');
  reject('new explicit purpose token cannot rehabilitate earlier branded bridge frame',()=>bridge.verify(first));
  const next=bridge.read();bridge.verify(next);
  check('fresh actual frame keeps original input/receipt identities and exact source text',JSON.stringify(first.originalPackets)===JSON.stringify(next.originalPackets));
  check('new purpose grant changes observed source revision',first.revision!==next.revision);
  check('no declaration was fabricated during read recovery',next.directory.missingOriginals.length===0);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);check('same physical world and every inspect count preserved',JSON.stringify(before)===JSON.stringify(after));
  fs.writeFileSync(new URL('result-candidate-bridge-actual-epoch-recovery.json',outputDirectory),JSON.stringify({scope:'same live bridge/source actual epoch recovery; current retained R2 namespace only',checks,firstRevision:first.revision,nextRevision:next.revision,counts:next.counts,inputIds:next.originalPackets.map(x=>x.original.id),physicalBefore:before,physicalAfter:after,wholePackageComplete:false},null,2)+'\n');
  return{checks:checks.length,passed:true,newPhysicalPrefix:false,actualMissingDeclarations:next.directory.missingOriginals.length,resultSetSubmitted:false,wholePackageComplete:false};
}
