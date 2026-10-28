// Exact selected161 debt valuation codec for the isolated mixed initial source.
// Content checks only: no source completeness, issuer or writer permission.
import {decimal} from "../payrollCalculation/payrollExact.mjs";
import {dateOnly} from "../peopleQualifications/peopleModel.js";
export const mixedSourceModelSHA="46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63";
const fields={"debt_valuation_snapshot":[["id","uuid",false],["tenant_id","uuid",false],["created_at","timestamptz",false],["created_by","uuid",false],["document_id","uuid",false],["legal_entity_id","uuid",false],["revision_no","integer",false],["original_currency_code","varchar(3)",false],["functional_currency_code","varchar(3)",false],["original_amount","numeric(20,4)",false],["base_amount","numeric(20,4)",false],["valuation_mode","varchar(16)",false],["rate","numeric(20,6)",false],["rate_revision_id","uuid",true],["policy_revision_id","uuid",false],["rounding_policy_revision_id","uuid",false],["algorithm_revision_id","uuid",false],["valued_at","timestamptz",false],["receipt_id","uuid",false]]};
export function assertMixedSourceRow(table,row){
 const definition=fields[table];if(!definition||!row||typeof row!=='object'||Array.isArray(row))throw Error('未具名LOCAL表或记录');
 const expected=definition.map(c=>c[0]);if(Object.keys(row).length!==expected.length||Object.keys(row).some(k=>!expected.includes(k)))throw Error(table+'列集合不符');
 for(const [name,type,nullable] of definition){const v=row[name],fail=()=>{throw Error(table+'.'+name+'须原类型 '+type);};if(v===null){if(!nullable)fail();continue;}if(v===undefined)fail();
  if(type==='uuid'){if(typeof v!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v))fail();}
  else if(type==='bigint'){if(typeof v!=='string'||! /^-?(?:0|[1-9][0-9]{0,18})$/.test(v)||BigInt(v)<-9223372036854775808n||BigInt(v)>9223372036854775807n)fail();}
  else if(type==='integer'){if(!Number.isInteger(v)||v<-2147483648||v>2147483647)fail();}
  else if(type==='date'){if(!dateOnly(v))fail();}
  else if(type==='timestamptz'){if(typeof v!=='string'||!dateOnly(v.slice(0,10))||! /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(v)||!Number.isFinite(Date.parse(v)))fail();}
  else if(type.startsWith('numeric')){const scale=Number(type.match(/,(\d+)\)/)?.[1]);try{decimal(v,scale);}catch{fail();}}
  else if(type==='jsonb'){try{const walk=x=>{if(x===null||typeof x==='string'||typeof x==='boolean')return;if(typeof x==='number'&&Number.isFinite(x))return;if(Array.isArray(x)){x.forEach(walk);return;}if(x&&typeof x==='object'){Object.values(x).forEach(walk);return;}fail();};walk(v);JSON.stringify(v);}catch{fail();}}
  else if(type.startsWith('varchar')){const length=Number(type.match(/\((\d+)\)/)?.[1]);if(typeof v!=='string'||[...v].length>length)fail();}
  else fail();
 }
 return true;
}
