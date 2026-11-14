import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as R from './receivedMeasurementOriginals.v2.mjs';
import * as P from './measurementPhysicalReader.v3.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';

const must=(ok,message)=>{if(!ok)throw Error(message);};
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const copy=x=>structuredClone(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

// Trusted existing-process bootstrap only. There is deliberately no public
// createReader(owner,authority) API: R2 does not expose a same-private-store
// proof for arbitrary owner/authority pairs. This particular tuple was born
// and retained by actual run04 in this very process, with its source graph.
export async function runJointScenario({prefix,Root,outputDirectory}){
  must(Root===ActualRoot,'actual pinned Root namespace required');
  must(!prefix.resultCandidateBridge,'do not duplicate the current result candidate bridge');
  const reception=prefix.retainedFixedMethodReception,decl=prefix.resultDeclarationSource;
  must(reception&&decl?.ready&&prefix.originalValuePreview,'actual retained reception/declaration/preview required');
  const owner=reception.receiver.owner,authority=reception.receiver.authority,physicalReader=reception.physicalReader;
  must(decl.physicalReader===physicalReader,'same captured physical reader required');
  const initialView=prefix.originalValuePreview.controller.read();
  must(initialView.readable&&!initialView.pendingKey,'actual original reception must be readable and resolved');
  let keys=initialView.history.map(x=>x.key);
  const frames=new WeakMap();
  const inspect=()=>R.inspectReceivedMeasurementRuntime(authority);
  function countFence(counts,knownKeys){
    must(!counts.pending&&counts.schemaState==='active_local','unresolved original receipt cannot form a confirmed candidate directory');
    must(new Set(knownKeys).size===knownKeys.length&&knownKeys.length===counts.inputCount&&knownKeys.length===counts.receiptCount&&knownKeys.length===counts.sourceKeyCount,'this R2 namespace candidate set is incomplete; do not select a latest subset');
  }
  function read(){
    const before=inspect();
    if(before.inputCount!==keys.length){
      const v=prefix.originalValuePreview.controller.read();
      must(v.readable&&!v.pendingKey,'changed original receipt set is not currently readable/resolved');keys=v.history.map(x=>x.key);
    }
    countFence(before,keys);
    const reader=decl.readers.read_result_declarations,context=D.readResultDeclarationContext(reader);
    const physical=P.readMeasurementPhysicalContext(physicalReader);P.verifyMeasurementPhysicalContext(physicalReader,physical);
    must(context.inspectionId===physical.inspectionId&&context.attemptId===physical.attemptId&&context.tenantId===physical.tenantId&&context.siteId===physical.siteId,'declaration source and original candidate parent differ');
    const originalPackets=keys.map(key=>{
      const packet=R.readReceivedMeasurementByKey(owner,key);
      must(packet.status==='completed'&&packet.key===key&&packet.receipt.key===key&&packet.receipt.inputRevisionId===packet.original.id&&packet.receipt.inputDigest===packet.original.bodyDigest,'actual original receipt/identity/digest mismatch');
      must(packet.original.tenantId===physical.tenantId&&packet.original.siteId===physical.siteId,'candidate source tenant/site differs');
      for(const item of packet.original.body.items){
        const proof=packet.original.sourceChecks.find(x=>x.recordKey===item.recordKey)?.physical;
        must(proof&&proof.inspectionId===physical.inspectionId&&proof.collectionId===physical.collectionId&&proof.attemptId===physical.attemptId,'candidate is not an original of this physical attempt');
      }
      return packet;
    });
    must(new Set(originalPackets.map(x=>x.original.id)).size===keys.length,'candidate original input identity repeated');
    const directory=D.readResultDeclarationDirectory(reader);
    const rootView=Root.localPhysicalBirthView(prefix.state);
    must(rootView.readable&&rootView.rawReadable&&rootView.aggregate?.inspection.id===physical.inspectionId,'actual current physical labels unavailable');
    const labels=rootView.aggregate.pieces.map(x=>({pieceId:x.id,label:x.clientPieceKey}));
    const characteristic=copy(reception.method.bodies.characteristic);
    must(physical.facts.every(f=>f.coverage.every(c=>c.requirement.characteristicId===characteristic.characteristicId&&c.requirement.characteristicRevisionId===characteristic.characteristicRevisionId)),'actual LOCAL characteristic must match fixed original requirements');
    const after=inspect();must(same(before,after),'original source changed while reading candidate set');
    D.verifyResultDeclarationContext(reader,context);P.verifyMeasurementPhysicalContext(physicalReader,physical);
    const revision=hash({counts:after,worldRevision:physical.worldRevision,inspectionVersion:physical.inspectionVersion,attemptVersion:physical.attemptVersion,grantId:context.grant.id,missingIds:directory.missingOriginals.map(x=>x.id),originals:originalPackets.map(x=>({key:x.key,id:x.original.id,digest:x.original.bodyDigest,receiptId:x.receipt.receiptId}))});
    const frame=freeze({version:'LOCAL.P11.02.actual-retained-candidate-bridge.1',revision,physical,labels,characteristic:{id:characteristic.characteristicId,revisionId:characteristic.characteristicRevisionId,valueKind:characteristic.valueKind,numberDomain:characteristic.numberDomain,uomId:characteristic.uomId},originalPackets,directory,counts:after,coverageScope:'complete only for this actually wired retained R2 namespace, not all external candidate providers',trustedBootstrapTupleProvenance:true,arbitraryOwnerAuthorityPairProven:false,submissionAuthority:false,wholePackageComplete:false});
    frames.set(frame,{reader,context,physical,counts:after});return frame;
  }
  function verify(frame){
    const proof=frames.get(frame);must(proof,'actual current bridge frame required; JSON cannot restore it');
    must(proof.reader===decl.readers.read_result_declarations,'candidate source purpose token replaced; reread current source');
    D.verifyResultDeclarationContext(proof.reader,proof.context);P.verifyMeasurementPhysicalContext(physicalReader,proof.physical);
    must(same(inspect(),proof.counts),'candidate input source changed; old selection frame is stale');
    const directory=D.readResultDeclarationDirectory(proof.reader);
    must(same(directory.missingOriginals.map(x=>x.id),frame.directory.missingOriginals.map(x=>x.id)),'missing declaration set changed; reread the complete current source');
    for(const packet of frame.originalPackets){
      const current=R.readReceivedMeasurementByKey(owner,packet.key);
      must(current.status==='completed'&&current.original.id===packet.original.id&&current.original.bodyDigest===packet.original.bodyDigest&&current.receipt.receiptId===packet.receipt.receiptId,'original candidate is not currently readable or has changed');
    }
    return frame;
  }
  function readSelectedItem(frame,inputRevisionId,recordKey){
    verify(frame);
    const packet=frame.originalPackets.find(x=>x.original.id===inputRevisionId);
    must(packet?.original.body.items.some(x=>x.recordKey===recordKey),'explicit selected item must belong to this complete known candidate set');
    const item=R.readReceivedMeasurementItem(owner,inputRevisionId,recordKey);R.verifyReceivedMeasurementItem(owner,item);return item;
  }
  const bridge=Object.freeze({read,verify,readSelectedItem});
  prefix.resultCandidateBridge=bridge;
  const frame=read();verify(frame);
  const receipt={scope:frame.coverageScope,revision:frame.revision,counts:frame.counts,originals:frame.originalPackets.map(p=>({key:p.key,inputRevisionId:p.original.id,receiptId:p.receipt.receiptId,bodyDigest:p.original.bodyDigest,sourceSystem:p.original.body.sourceSystem,sourceKey:p.original.body.sourceKey,items:p.original.body.items.map(i=>({recordKey:i.recordKey,measurement:i.measurement}))})),physical:frame.physical,labels:frame.labels,characteristic:frame.characteristic,trustedBootstrapTupleProvenance:true,arbitraryOwnerAuthorityPairProven:false,frameRestoredFromJSON:false,sourceEpochGuard:true,submissionAuthority:false,wholePackageComplete:false};
  fs.writeFileSync(new URL('result-candidate-bridge-actual-read.json',outputDirectory),JSON.stringify(receipt,null,2)+'\n');
  return {actualReceivedOriginals:frame.originalPackets.length,actualItems:frame.originalPackets.reduce((n,p)=>n+p.original.body.items.length,0),namespaceComplete:true,allExternalCandidatesComplete:false,sourceEpochGuard:true,strongRetainedBridge:true,newPhysicalPrefix:false,resultSetSubmitted:false,wholePackageComplete:false};
}
