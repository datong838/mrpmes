// Local arithmetic illustration of the fixed 320 single-stock profile, not a rule evaluator.
const scale=1000000n;
export const cuttingLengths=['stockLengthMm','pieceLengthMm','headAllowanceMm','tailAllowanceMm','kerfMm','minimumReusableRemnantMm'];
const decimal=/^(0|[1-9][0-9]{0,13})(\.[0-9]{1,6})?$/;
export function cuttingFixed(value){
 if(typeof value!=='string'||!decimal.test(value))return null;
 const [whole,fraction='']=value.split('.');return BigInt(whole)*scale+BigInt(fraction.padEnd(6,'0'));
}
export function cuttingText(value){const whole=value/scale,fraction=(value%scale).toString().padStart(6,'0').replace(/0+$/,'');return whole.toString()+(fraction?'.'+fraction:'')}
export function cuttingReviewInput(input){return {...input,maximumPieceCount:String(input.maximumPieceCount)}}
export function cuttingCaseTrial(input){
 const parsed={};
 for(const key of [...cuttingLengths,'maximumPieceCount','lastKerf'])if(input[key]===undefined||input[key]===null||typeof input[key]==='string'&&!input[key].trim())return {kind:'waiting_input',field:key,prototypeOnly:true};
 for(const key of cuttingLengths){parsed[key]=cuttingFixed(input[key]);if(parsed[key]===null)return {kind:'invalid_structure',field:key,prototypeOnly:true};}
 const max=String(input.maximumPieceCount);
 if(!/^(0|[1-9][0-9]{0,6})$/.test(max)||BigInt(max)>1000000n||typeof input.lastKerf!=='boolean')return {kind:'invalid_structure',field:typeof input.lastKerf!=='boolean'?'lastKerf':'maximumPieceCount',prototypeOnly:true};
 const normalized=Object.fromEntries(cuttingLengths.map(key=>[key,cuttingText(parsed[key])]));normalized.maximumPieceCount=Number(max);normalized.lastKerf=input.lastKerf;
 if(parsed.pieceLengthMm===0n)return {kind:'invalid_business_input',field:'pieceLengthMm',normalized,prototypeOnly:true};
 const usable=parsed.stockLengthMm-parsed.headAllowanceMm-parsed.tailAllowanceMm;
 if(usable<0n)return {kind:'infeasible',normalized,prototypeOnly:true};
 const byLength=(usable+(input.lastKerf?0n:parsed.kerfMm))/(parsed.pieceLengthMm+parsed.kerfMm);
 const n=byLength<BigInt(max)?byLength:BigInt(max),cuts=n===0n?0n:input.lastKerf?n:n-1n;
 const product=n*parsed.pieceLengthMm,kerf=cuts*parsed.kerfMm,remainder=usable-product-kerf;
 const pieces=[['head',parsed.headAllowanceMm],['product',product],['kerf',kerf],['tail',parsed.tailAllowanceMm],['remainder',remainder]];
 return {kind:'calculated',prototypeOnly:true,normalized,output:{pieceCount:Number(n),kerfCount:Number(cuts),remainingLengthMm:cuttingText(remainder),remnantKind:remainder>=parsed.minimumReusableRemnantMm?'reusable':'scrap'},
  parts:pieces.map(([key,value])=>({key,length:cuttingText(value),width:parsed.stockLengthMm?Number(value*1000000n/parsed.stockLengthMm)/1000000:0})),
  conservation:pieces.reduce((sum,[,value])=>sum+value,0n)===parsed.stockLengthMm,formalEffect:false};
}
export function sameCuttingCaseInput(left,right){
 const a=cuttingCaseTrial(cuttingReviewInput(left)),b=cuttingCaseTrial(cuttingReviewInput(right));
 return !!a.normalized&&!!b.normalized&&JSON.stringify(a.normalized)===JSON.stringify(b.normalized);
}
