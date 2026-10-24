// Preserve the stored type. Never decode old strings or normalize a saved attempt.
export function nullTrialState(value){
 if(value===null)return {kind:'explicit_null',text:'已试填明确空值（NULL）；仍须核本分支真实适用。'};
 if(value===undefined)return {kind:'unset',text:'尚未试填明确空值；缺项不等于NULL。'};
 if(value==='null')return {kind:'legacy_string',text:'原字符串/旧编码“null”保留，未自动改成明确空值。'};
 if(value==='')return {kind:'empty_string',text:'原空白文字保留，不等于NULL。'};
 return {kind:'other',text:'原'+(typeof value==='string'?'文字':typeof value==='number'?'数值':typeof value==='boolean'?'布尔值':'试填')+'：'+(typeof value==='object'?JSON.stringify(value):String(value))+'；保留原类型，不等于NULL。'};
}
