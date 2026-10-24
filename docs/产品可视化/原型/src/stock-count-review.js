const finite=value=>String(value??'').trim()!==''&&Number.isFinite(Number(value))?Number(value):null;
/** C0=Cm-M0m, D=C0-B0, after=currentBefore+D. Local illustrative arithmetic only. */
export function stockCountTrial({book=80,currentBefore=78,countText='',mode='lagging',measurementBasis='unresolved',netMovementText='-2'}={}){
 const entered=finite(countText),count=entered!==null&&entered>=0?entered:null;
 const movement=measurementBasis==='cutoff_consistent'?0:measurementBasis==='observed_vector'?finite(netMovementText):null;
 const comparable=mode==='physical'&&count!==null&&movement!==null;
 const atCutoff=comparable?count-movement:null,delta=comparable?atCutoff-book:null;
 return {book,currentBefore,count,entered,rawText:String(countText),mode,measurementBasis,movement,comparable,atCutoff,delta,after:delta===null?null:currentBefore+delta,noChange:delta===0,adjustmentPosted:false};
}
export function stockCountObjectReview(objectKey,options={}){
 const trial=stockCountTrial(options),sameCutKnown=['physical','drift'].includes(trial.mode);
 return {kind:'stock-count-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,trial,
  header:{table:'stock_count',key:objectKey+':COUNT',title:'盘点头的部分读取',values:{}},
  bookLine:{table:'stock_count_line',key:objectKey+':BOOKED-01',title:'既有账面维度的部分读取',values:{line_kind:'booked',...(sameCutKnown?{book_qty:trial.book.toFixed(6)}:{})}},
  observationCollection:'not_recorded_in_demo',adjustments:[]};
}
