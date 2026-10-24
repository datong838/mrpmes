const nativePath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json';
const nativeHash='a664b8f1e33c190f4468d9443c848ecf19c7ba7022dc2003f95ecbc74a18ea81';
const nativeRoot='/$defs/logical-AV458-27e2063ef9830d8d3f25/properties/business';
const deltaPath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/P1-企业规则风险改进22/22准确入口业务来源写者岗位精简目录516.json';
const deltaHash='86411be7b7d43c639f931a1df2d8b504fcc47d374be8fda8e22516d594c0fb5a';
export function isCommodityTradeField(field){
 const s=field?.source;
 return Boolean(s&&(s.path===nativePath&&s.sha256===nativeHash&&(s.pointer===nativeRoot||s.pointer?.startsWith(nativeRoot+'/'))||s.path===deltaPath&&s.sha256===deltaHash&&s.pointer==='/minimalCandidateDeltas/1/nativeBusinessCandidate/add'&&field.adoptedSource?.path===deltaPath&&field.adoptedSource?.pointer==='/minimalCandidateDeltas/1'&&field.adoptedSource?.sha256===deltaHash));
}
export function commodityTradeLabel(f){if(!isCommodityTradeField(f))return '';return ({'payload.direction':'原成交买卖方向','payload.operationKind':'原成交开平类型','payload.quantityPerLot':'原冻结合约每手数量','payload.quantityPerLot.value':'每手数量值','payload.quantityPerLot.uomId':'原合约计量单位','payload.legalEntityId':'受权报告或托管法人','payload.ownerKind':'实际经济所有者类别','payload.ownerEmployeeId':'真实个人所有者（员工）','payload.contractRevisionId':'原冻结合约修订','payload.sourceAuthorityCode':'受控经纪或场所来源编码'})[f.path]||'';}
export function commodityTradeOption(f,value){
 if(!isCommodityTradeField(f))return '';
 return ({'payload.direction':{buy:'买入成交',sell:'卖出成交'},'payload.operationKind':{open:'开仓成交',close:'平仓成交'},'payload.ownerKind':{entity:'企业所有者',employee:'个人所有者（已登记员工）'}})[f.path]?.[value]||'';
}
export function commodityTradeHint(f){if(!isCommodityTradeField(f))return '';return ({'payload.direction':'按已经发生的真实成交原件填写，不向市场发送买卖指令。','payload.operationKind':'按原成交开平类型登记；后续逐腿匹配、独立核准和付款分别办理。','payload.quantityPerLot':'与本次冻结合约原件的单位、每手数量、交货月及币种一起核对，不默认换算为1。','payload.legalEntityId':'个人成交时仅为受权报告或托管范围，不把法人字段解释成经济所有者或企业资金预算。','payload.contractRevisionId':'须是真实合约固定修订及可信发行者；普通文档身份不自证合约资格。','payload.sourceAuthorityCode':'由受准原件解码核实的稳定来源，不可自选另一个编码绕过同来源成交号防重。'})[f.path]||'';}
export function commodityOwnerFields(rows,prefix=''){
 if(prefix)return null;
 const kind=rows.find(f=>f.path==='payload.ownerKind'&&isCommodityTradeField(f)),employee=rows.find(f=>f.path==='payload.ownerEmployeeId'&&isCommodityTradeField(f));
 return kind&&employee&&kind.source.path===deltaPath&&employee.source.path===deltaPath&&JSON.stringify(kind.constraints?.enum)===JSON.stringify(['entity','employee'])&&Array.isArray(employee.type)&&employee.type.includes('null')?{kind,employee}:null;
}
export function commodityOwnerReview(fields,values){
 if(!fields||!isCommodityTradeField(fields.kind)||!isCommodityTradeField(fields.employee))return null;
 const raw=values[fields.kind.path];let mode='';try{const parsed=JSON.parse(raw);if(['entity','employee'].includes(parsed))mode=parsed}catch{if(['entity','employee'].includes(raw))mode=raw}
 const value=values[fields.employee.path],present=Object.hasOwn(values,fields.employee.path)&&value!==undefined;
 return {mode,value,present,explicitNull:present&&value===null,hasText:typeof value==='string'&&value.trim()!==''};
}
export function commodityOwnerNullChanges(fields){return fields&&isCommodityTradeField(fields.kind)&&isCommodityTradeField(fields.employee)?[{key:fields.employee.path,value:null}]:[];}
