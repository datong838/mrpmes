# coding: utf-8
import json,hashlib,collections
from pathlib import Path
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');p=Path(__file__).parent
model='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';raw=(root/model).read_bytes();sha=hashlib.sha256(raw).hexdigest();assert sha=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
m=json.loads(raw);names=['report_dataset_revision','report_definition_revision','contract_schema_revision','contract_query_revision','product_algorithm_revision','access_policy_revision','document','document_revision','business_rule_revision'];found={t['name']:(i,t) for i,t in enumerate(m['tables']) if t['name'] in names};assert len(found)==9
nodes={n:{'pointer':'/tables/'+str(found[n][0]),'node':found[n][1]} for n in names};desc={n:[{k:c[k] for k in ['name','type','nullable']} for c in found[n][1]['columns']] for n in names}
(p/'02-当前161九表完整原节点.json').write_text(json.dumps({'sourcePath':model,'sourceSHA':sha,'scope':'Author source reading; full selected columns/null/default/constraints/FK/unique/rules only. No SQL run or semantic validity claim.','tables':nodes},ensure_ascii=False,indent=2))
(p/'03-九表精确类型描述.json').write_text(json.dumps(desc,ensure_ascii=False,indent=2));(p/'04-类型读取统计.json').write_text(json.dumps({'tables':9,'columns':sum(map(len,desc.values())),'types':dict(collections.Counter(c['type'] for cols in desc.values() for c in cols)),'nullableColumns':sum(c['nullable'] for cols in desc.values() for c in cols),'checksReadNotExecuted':sum(len(t['node']['check_constraints']) for t in nodes.values()),'FKsReadNotVerified':sum(len(t['node']['foreign_keys']) for t in nodes.values())},ensure_ascii=False,indent=2))
header='''// Strict LOCAL raw161 row types only. JSON literal null is JSONB null, never
// evidence of SQL NULL. No CHECK/FK, state, typed body, issuer or parent validity.
// Reuse the existing raw_jsonb_values.1 vocabulary; never a native447 wrapper.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
import {dateOnly} from '../peopleQualifications/peopleModel.js';
import {payrollReportRawCodec,payrollReportModelSHA} from './payrollReportTables.mjs';
export const payrollReportDefinitionRawCodec=payrollReportRawCodec;
export const payrollReportDefinitionModelSHA=payrollReportModelSHA;
export const payrollReportDefinitionTableDescriptors=freeze('''
body='''
export const payrollReportDefinitionTableNames=freeze(Object.keys(payrollReportDefinitionTableDescriptors));
const full=(re,value)=>typeof value==='string'&&re.exec(value)?.[0]===value;
function jsonSnapshot(value,parents=new Set()){
 if(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return value;
 if(!value||typeof value!=='object'||parents.has(value))throw Error('定义父行须无循环的JSON值');
 const array=Array.isArray(value),keys=Reflect.ownKeys(value),descriptors=Object.getOwnPropertyDescriptors(value);
 if(!array&&Object.getPrototypeOf(value)!==Object.prototype||keys.some(key=>typeof key!=='string'))throw Error('定义父行须普通JSON对象');
 if(array&&(keys.length!==value.length+1||keys.some(key=>key!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(key)||Number(key)>=value.length))))throw Error('定义父行JSON数组拒绝空洞和附加键');
 parents.add(value);const out=array?[]:{};
 for(const key of keys){if(array&&key==='length')continue;const d=descriptors[key];if(!('value'in d)||!d.enumerable)throw Error('定义父行JSON拒绝访问器和隐藏属性');Object.defineProperty(out,key,{value:jsonSnapshot(d.value,parents),enumerable:true,writable:true,configurable:true});}
 parents.delete(value);return out;
}
// LOCAL interchange grammar, not PostgreSQL's complete date input language:
// four-digit AD calendar, explicit timezone, seconds and optional1..6 decimals.
function timestamp(value){
 const re=/^(\\d{4}-\\d{2}-\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.(\\d{1,6}))?(Z|[+-]\\d{2}:\\d{2})$/;
 if(!full(re,value))return false;const m=re.exec(value);
 return dateOnly(m[1])&&+m[2]<=23&&+m[3]<=59&&+m[4]<=59&&(m[6]==='Z'||+m[6].slice(1,3)<=23&&+m[6].slice(4,6)<=59);
}
export function decodePayrollReportDefinitionRowTypes(table,input){
 if(typeof table!=='string'||!Object.hasOwn(payrollReportDefinitionTableDescriptors,table))throw Error('仅解码九个具名定义父表');
 const row=jsonSnapshot(input),cols=payrollReportDefinitionTableDescriptors[table];
 if(!row||Array.isArray(row)||Object.getPrototypeOf(row)!==Object.prototype||Object.keys(row).length!==cols.length||cols.some(c=>!Object.hasOwn(row,c.name)))throw Error('定义父行完整列集合不符 '+table);
 for(const {name,type,nullable}of cols){const value=row[name],fail=()=>{throw Error('定义父行原类型不符 '+table+'.'+name);};
  // Raw JSONB null has its own value meaning even on SQL NOT NULL columns.
  if(type==='jsonb')continue;
  if(value===null){if(!nullable)fail();continue;}
  if(type==='uuid'){if(!full(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,value))fail();}
  else if(type==='bigint'){if(!full(/^-?(?:0|[1-9][0-9]{0,18})$/,value)||value==='-0'||BigInt(value)<-9223372036854775808n||BigInt(value)>9223372036854775807n)fail();}
  else if(type==='integer'){if(typeof value!=='number'||!Number.isInteger(value)||value<-2147483648||value>2147483647)fail();}
  else if(type==='boolean'){if(typeof value!=='boolean')fail();}
  else if(type==='timestamptz'){if(!timestamp(value))fail();}
  else if(type==='text'||type.startsWith('varchar(')){const max=/^varchar\\((\\d+)\\)$/.exec(type);if(typeof value!=='string'||max&&[...value].length>+max[1])fail();}
  else fail();
 }
 return freeze(row);
}
'''
file=root/'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportDefinitionTables.mjs';assert not file.exists();file.write_text(header+json.dumps(desc,ensure_ascii=False,separators=(',',':'))+');\n'+body)
print((p/'04-类型读取统计.json').read_text())
