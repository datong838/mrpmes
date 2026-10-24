import pins from './ai-extraction-review-sources.json';
export function extractionLengthReview(value,unit){
 const raw=typeof value==='string'?value:'';
 if(raw==='')return {kind:'missing',matches:false,message:'尚未填写候选长度；不把空白当0。'};
 if(raw.length>64||!/^\d+(?:\.\d+)?$/.test(raw)||!['mm','m'].includes(unit))return {kind:'invalid',matches:false,message:'本例需明确十进制长度与mm或m；原试填保留，不自动改写。'};
 const [whole,fraction='']=raw.split('.'),numerator=BigInt(whole+fraction),denominator=10n**BigInt(fraction.length),factor=unit==='m'?1000n:1n;
 if(numerator===0n)return {kind:'invalid',matches:false,message:'0不能代本例原尺寸；不补造缺失长度。'};
 const matches=numerator*factor===1200n*denominator;
 return {kind:matches?'matched':'mismatch',matches,message:matches?'与合成第1页尺寸线1200 mm等值；本判断不是工程规格批准。':'与合成原位置1200 mm不等值。先核原位置、数量与单位，不因勾选确认覆盖差异。'};
}
export function extractionDraftTarget(product){
 return product?.actions?.find(a=>a.unit===pins.target.unit&&a.av===pins.target.av&&a.code===pins.target.code&&JSON.stringify(a.source)===JSON.stringify(pins.target.source))||null;
}
export function extractionHandoffReview({run,context,dimension,unit,checked,scenario,mode,prompt}){
 const length=extractionLengthReview(dimension,unit),snapshotMatches=typeof context?.key==='string'&&context.key.length>0&&run?.mode==='文件提取'&&run.contextKey===context?.key&&run.extraction?.dimension===dimension&&run.extraction?.unit===unit&&run.prompt===prompt,eligibleRun=mode==='文件提取'&&snapshotMatches&&run.scenario==='normal'&&scenario==='normal'&&run.result?.kind==='extraction_review'&&run.result?.state==='waiting_input';
 return {length,snapshotMatches,eligibleRun,canConfirm:eligibleRun&&length.matches,canHandoff:eligibleRun&&length.matches&&checked===true,missing:['材质与牌号','公差及单位','客户与产品适用范围','原受准工程修订'],formalFieldsWritten:false,actualSourcePermissionRead:false};
}
export function extractionDraftHandoff(product,review,{dimension,unit,contextKey}){
 const action=extractionDraftTarget(product);if(!action||!review?.canHandoff)return null;
 return {...action,referenceOnly:true,aiPreparation:{fromExtraction:true,note:`合成图纸DEMO-DRAWING-01第1页下方尺寸线：${dimension} ${unit}，已核本例位置及等值单位；材质/公差/适用/批准版待核。这里只转交核对说明，不填写正式工程值，另选真实对象和完整来源。`,contextKey}};
}
