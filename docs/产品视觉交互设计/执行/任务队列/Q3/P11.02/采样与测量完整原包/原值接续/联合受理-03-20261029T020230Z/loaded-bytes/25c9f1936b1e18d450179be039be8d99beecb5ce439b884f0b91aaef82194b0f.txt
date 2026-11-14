import {types} from 'node:util';
import * as R from '../receivedMeasurementOriginals.v2.mjs';
import * as P from '../measurementPhysicalReader.v3.mjs';
import * as M from '../方法与人员来源/measurementMethodSource.mjs';
import * as ActualRoot from '../../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';

// Desktop LOCAL preview adapter. No server, timers, domain owner creation,
// receipt reconstruction, approval producer or result-set submission here.
const VERSION='LOCAL.P11.02.receiver-preview-controller.2';
const must=(ok,message)=>{if(!ok)throw Error(message);};
const own=(o,k)=>{
  must(o&&typeof o==='object'&&!types.isProxy(o),'direct retained reference required');
  const d=Object.getOwnPropertyDescriptor(o,k);
  must(d&&Object.hasOwn(d,'value'),'own data reference required: '+k);
  return d.value;
};
const copy=x=>structuredClone(x);
const immutable=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))immutable(v);Object.freeze(x);}return x;};
const text=(x,n)=>typeof x==='string'&&[...x].length>0&&[...x].length<=n;
const shapes={receive:['json','key'],query:[],readOriginal:['key'],transport:['mode'],sourceRead:['allowed'],sourceIssue:['allowed'],renewRead:[],renewBoth:[]};
function commandShape(c){
  must(c&&typeof c==='object'&&!Array.isArray(c)&&!types.isProxy(c)&&Object.getPrototypeOf(c)===Object.prototype,'plain command required');
  for(const k of Reflect.ownKeys(c)){
    const d=Object.getOwnPropertyDescriptor(c,k);
    must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'command accessors/symbols/nonenumerables denied');
  }
  must(Object.hasOwn(shapes,c.type),'known command type required');
  const fields=['type','expectedRevision',...shapes[c.type]];
  must(Object.keys(c).length===fields.length&&fields.every(k=>Object.hasOwn(c,k)),'closed command fields required');
  must(typeof c.expectedRevision==='string'&&/^(?:0|[1-9][0-9]*)$/.test(c.expectedRevision),'exact controller revision string required');
  if(c.type==='receive')must(typeof c.json==='string'&&text(c.key,128),'raw JSON string and stable key required');
  if(c.type==='readOriginal')must(text(c.key,128),'known original key required');
  if(c.type==='transport')must(['normal','lost','notfound'].includes(c.mode),'known LOCAL transport mode required');
  if(c.type==='sourceRead'||c.type==='sourceIssue')must(typeof c.allowed==='boolean','explicit boolean required');
}

/**
 * Requires the live case4 retained object. No archived JSON/fallback bootstrap.
 * read() is a JSON view and never queries a pending key or issues a grant.
 * dispatch uses {type,expectedRevision,...}; all accepted command attempts,
 * including source rejections, consume one preview revision. Bad shape/CAS do
 * not. This revision is UI concurrency only, never a domain/inspection CAS.
 * Only readOriginal returns the full actual original as independent result.
 * knownKeys are re-read from the same genuine owner only at idle setup. Their
 * insertion order is UI-known history order, not a domain created-at ordering.
 * A lost receive keeps its exact submitted draft privately; this draft is never
 * described as a confirmed receipt. Confirmation selects the latest known
 * original template. Rendering never queries the unresolved original key.
 */
export function createReceiverPreviewController({prefix,Root,knownKeys=[]}){
  must(Array.isArray(knownKeys)&&!types.isProxy(knownKeys),'known keys must be a direct array');
  for(const key of Reflect.ownKeys(knownKeys)){
    if(key==='length')continue;
    const d=Object.getOwnPropertyDescriptor(knownKeys,key);
    must(typeof key==='string'&&/^(?:0|[1-9][0-9]*)$/.test(key)&&Number(key)<knownKeys.length&&d.enumerable&&Object.hasOwn(d,'value')&&text(d.value,128),'known keys require plain string entries');
  }
  must(Object.keys(knownKeys).length===knownKeys.length&&new Set(knownKeys).size===knownKeys.length,'known keys must be dense and unique');
  must(own(Root,'localPhysicalBirthView')===ActualRoot.localPhysicalBirthView,'exact actual Root API required');
  const retained=own(prefix,'retainedFixedMethodReception');
  must(retained,'actual fixed-method reception has not been born');
  const receiver=own(retained,'receiver'),method=own(retained,'method'),physicalReader=own(retained,'physicalReader');
  // The fixed reader is mandatory even though R2 owns its verification path.
  must(own(retained,'reader'),'actual fixed-method reader required');
  const received=own(retained,'received'),owner=own(receiver,'owner'),authority=own(receiver,'authority');
  const methodAuthority=own(method,'authority'),issue=own(method,'issue');
  must(typeof issue==='function','real LOCAL purpose issuer required');
  const physical=P.readMeasurementPhysicalContext(physicalReader);
  P.verifyMeasurementPhysicalContext(physicalReader,physical);
  must(!R.inspectReceivedMeasurementRuntime(authority).pending,'cannot adopt an unresolved attempt without its private original key');
  // Setup is the sole automatic issuance. Future renewals require an explicit
  // command; read/receive/query never quietly issue or restore permissions.
  let receiveToken=issue('receiver','receive_original_value');
  let readToken=issue('receiver','read_original');
  R.renewReceivedMeasurementReaders(owner,{receiveMethodReader:receiveToken,readMethodReader:readToken});
  const baselineKey=own(own(received,'receipt'),'key');
  must(text(baselineKey,128),'actual retained receipt key required');
  const baseline=R.readReceivedMeasurementByKey(owner,baselineKey);
  must(baseline.status==='completed'&&baseline.original?.body?.items?.length>0,'live confirmed baseline original required');
  must(baseline.receipt.receiptId===own(own(received,'receipt'),'receiptId'),'retained receipt does not identify the live original');
  const history=new Set([baselineKey,...knownKeys]);
  for(const key of history){
    must(!R.inspectReceivedMeasurementRuntime(authority).pending,'cannot adopt a pending original through known keys');
    const original=R.readReceivedMeasurementByKey(owner,key);
    must(original.status==='completed'&&original.receipt?.key===key&&original.original?.id===original.receipt?.inputRevisionId&&original.original?.body?.items?.length>0,'each known key must resolve to its actual same-owner completed original');
  }
  must(!R.inspectReceivedMeasurementRuntime(authority).pending,'pending changed while verifying known originals');
  let revision='0',pendingKey=null,pendingDraft=null,notice='',transportMode=null;
  const restricted=()=>immutable({version:VERSION,revision,readable:false,restricted:true,message:'当前来源不可读。'});

  function current(purpose='read_original'){
    const token=purpose==='read_original'?readToken:receiveToken;
    const c=M.readMeasurementReceiverContext(token,purpose);
    M.verifyMeasurementReceiverContext(token,c);
    must(c.tenantId===physical.tenantId&&c.siteId===physical.siteId,'preview and source scope differ');
    return c;
  }
  function actualPending(){
    const r=R.inspectReceivedMeasurementRuntime(authority);
    must(r.pending===(pendingKey!==null),'pending ownership changed outside this preview; do not infer a new key');
    return r;
  }
  function read(){
    try{
      const c=current(),p=P.readMeasurementPhysicalContext(physicalReader);
      P.verifyMeasurementPhysicalContext(physicalReader,p);
      const schemas=R.readReceivedMeasurementSchemas(owner);
      actualPending();
      // Only confirmed known keys are read. The unresolved key is kept private
      // until query/readOriginal explicitly reads that exact original key.
      const rows=[],packets=new Map();
      for(const key of history){
        must(key!==pendingKey,'pending original must not be queried by view rendering');
        const r=R.readReceivedMeasurementByKey(owner,key);
        must(r.status==='completed','known original no longer readable');
        packets.set(key,r);
        rows.push({key,itemCount:r.original.body.items.length});
      }
      const rootView=ActualRoot.localPhysicalBirthView(own(prefix,'state'));
      must(rootView.readable===true&&rootView.rawReadable===true&&rootView.aggregate,'current Root piece labels unreadable');
      const piecesById=new Map(rootView.aggregate.pieces.map(x=>[x.id,x]));
      const pieces=p.facts.map(f=>{
        const originalPiece=piecesById.get(f.pieceId);
        must(originalPiece,'piece not in current genuine Root');
        return {...copy(f),label:originalPiece.clientPieceKey??f.sampleCode??null};
      });
      let receiveAvailable=false;
      try{current('receive_original_value');receiveAvailable=true;}catch{/* no credential renewal or permission restoration */}
      P.verifyMeasurementPhysicalContext(physicalReader,p);
      M.verifyMeasurementReceiverContext(readToken,c);
      must(pendingKey===null||pendingDraft!==null,'pending draft unavailable; never substitute a confirmed original');
      const lastConfirmedKey=[...history].at(-1);
      const template=pendingKey===null?copy(packets.get(lastConfirmedKey).original.body):copy(pendingDraft.body);
      const draftText=pendingKey===null?JSON.stringify(template,null,2):pendingDraft.json;
      return immutable({version:VERSION,revision,readable:true,restricted:false,
        desktopLocalOnly:true,stage:pendingKey!==null?'pending':receiveAvailable?'ready':'read_only',
        pendingKey,pieces,currentActor:{tenantId:c.tenantId,siteId:c.siteId,accountId:c.accountId,
          employeeId:c.employeeId,personId:c.personId,observedAt:c.observedAt,purpose:c.purpose},
        receiveAvailable:receiveAvailable&&pendingKey===null,history:rows,
        inputTemplate:template,inputTemplateKind:pendingKey===null?'confirmed_original':'pending_submitted_draft',draftTemplate:draftText,transportMode,
        schemaIDs:schemas.declarations.map(x=>({role:x.role,id:x.id})),
        sourceBoundary:{...copy(M.measurementMethodSourceBoundary),...copy(R.receivedMeasurementBoundary),
          desktopLocalOnly:true,fullFixedMethodOriginalAdopted:false,formal161MethodSourceVerified:false,
          sourceGuardAndBodyAdoptionComplete:false,resultSetSubmitted:false,wholePackageComplete:false},
        notice});
    }catch{return restricted();}
  }

  function observeResult(key,r){
    if(r.status==='unknown'){
      must(pendingKey===null||pendingKey===key,'unknown result cannot replace another original key');
      pendingKey=key;notice='本次原回执待核，只能继续查询同一原键。';
    }else if(r.status==='completed'){
      must(r.receipt?.key===key&&r.original?.id===r.receipt?.inputRevisionId,'actual original and receipt mismatch');
      history.add(key);if(pendingKey===key){pendingKey=null;pendingDraft=null;}
      notice='原值原件回执已实际确认；未提交检验结果。';
    }else throw Error('unconfirmed original response; keep the private key');
  }
  function dispatch(command){
    try{commandShape(command);}catch{return immutable({ok:false,error:'invalid_command',view:read()});}
    if(command.expectedRevision!==revision)return immutable({ok:false,error:'revision_conflict',view:read()});
    let result=null,ok=true,error=null;
    try{
      const c=command;
      switch(c.type){
        case 'receive':{
          must(pendingKey===null,'only query the pending original key');
          actualPending();current('receive_original_value');
          const r=R.receiveMeasurementOriginal(owner,{key:c.key,json:c.json});
          if(r.status==='unknown')pendingDraft=immutable({json:c.json,body:JSON.parse(c.json)});
          observeResult(c.key,r);result={status:r.status};break;
        }
        case 'query':{
          must(pendingKey!==null,'no private pending original key');
          const key=pendingKey,r=R.readReceivedMeasurementByKey(owner,key);
          observeResult(key,r);result={status:r.status};break;
        }
        case 'readOriginal':{
          must(history.has(c.key)||c.key===pendingKey,'only known key or the exact pending original key may be read');
          const r=R.readReceivedMeasurementByKey(owner,c.key);
          observeResult(c.key,r);
          if(pendingKey!==null&&c.key!==pendingKey)notice='历史原件已实际读取；当前待核原键仍保留，只查该原键核本次回执。';
          result=r;break;
        }
        case 'transport':R.setReceivedMeasurementTransport(authority,c.mode);transportMode=c.mode;notice='本地传输演练模式已设置；未增加业务事实。';break;
        case 'sourceRead':M.setMeasurementSourceAccess(methodAuthority,{readAllowed:c.allowed});notice='LOCAL来源读状态已明确设置；旧凭据不会自动复活。';break;
        case 'sourceIssue':M.setMeasurementSourceAccess(methodAuthority,{issueAllowed:c.allowed});notice='LOCAL来源受理状态已明确设置；历史读与新受理目的分开。';break;
        case 'renewRead':{
          const next=issue('receiver','read_original');
          R.renewReceivedMeasurementReadAccess(owner,next);readToken=next;
          notice='已显式重发同policy历史读凭据；未恢复受理权。';break;
        }
        case 'renewBoth':{
          const receive=issue('receiver','receive_original_value'),historical=issue('receiver','read_original');
          R.renewReceivedMeasurementReaders(owner,{receiveMethodReader:receive,readMethodReader:historical});
          receiveToken=receive;readToken=historical;
          notice='已显式重发同policy双用途凭据；保全部原件和待核原键。';break;
        }
      }
    }catch{ok=false;error='command_rejected';notice='操作未完成，请核当前用途、来源与原输入。';result=null;}
    revision=String(BigInt(revision)+1n);
    const view=read();
    // Even a successful read must not escape if its final current-read fence
    // failed. No old successful view or full original is retained for fallback.
    if(!view.readable)return immutable({ok,error:ok?null:error,view});
    return immutable({ok,error,view,...(result===null?{}:{result:copy(result)})});
  }
  return Object.freeze({read,dispatch});
}
