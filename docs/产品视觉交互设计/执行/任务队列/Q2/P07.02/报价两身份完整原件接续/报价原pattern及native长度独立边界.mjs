import fs from'node:fs';import assert from'node:assert/strict';import{createHash}from'node:crypto';import{quoteSchemaErrors}from'/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/quotation/quoteDraftSchema.js';
const root='/Users/ddt/work/projects/aiagent/mrpmes/',src=root+'docs/产品视觉交互设计/交互原型/src/domains/quotation/',dir=root+'docs/产品视觉交互设计/执行/任务队列/Q2/P07.02/报价两身份完整原件接续/',catalog=JSON.parse(fs.readFileSync(src+'quoteDraftContractCatalog.json')),cases=[];
const add=(label,schema,values)=>{for(const[value,expected]of values){const errors=quoteSchemaErrors(schema,value);cases.push({label,value,expected,schema,finitePassed:errors.length===0,pass:(errors.length===0)===expected,errors});}};
for(const mode of['create','revise']){const b=catalog.identities[mode].roles.nativeRequest.schema,r=catalog.identities[mode].roles.nativeResponse.schema,l=b.properties.payload.properties.lines.items.properties;
 add(mode+'/B.idempotencyKey',b.properties.idempotencyKey,[['',false],['𠀀'.repeat(128),true],['𠀀'.repeat(129),false]]);
 add(mode+'/B.reason',b.properties.reason,[['',false],['𠀀'.repeat(2000),true],['𠀀'.repeat(2001),false]]);
 add(mode+'/R.receipt.key',r.properties.receipt.properties.idempotencyKey,[['𠀀'.repeat(2000),true],['𠀀'.repeat(2001),false]]);
 add(mode+'/version',r.properties.result.properties.draftVersion,[['9007199254740993',true],['9223372036854775807',true],['9223372036854775808',false],['0',false],['01',false],[9007199254740992,false]]);
 add(mode+'/digest',r.properties.result.properties.contentDigest,[['a'.repeat(64),true],['A'.repeat(64),false],['a'.repeat(63),false]]);
 add(mode+'/unitPrice',l.unitPrice,[['0',true],['999999999999.12345678',true],['1000000000000',false],['1.123456789',false],['1e2',false],['-1',false]]);
 add(mode+'/totalAmount',l.totalAmount,[['0.0000',true],['9999999999999999.9999',true],['10000000000000000',false],['1.00001',false]]);
 add(mode+'/quantity',l.quantityLimit.properties.value,[['0',false],['0.000000',false],['0.000001',true],['99999999999999.999999',true],['1.0000001',false],['100000000000000',false]]);
 add(mode+'/tax',l.taxRate,[['0',true],['1',true],['1.000000',true],['1.000001',false],['0.0000001',false]]);
 add(mode+'/date',b.properties.businessDate,[['2028-02-29',true],['2026-02-29',false],['2026-13-01',false]]);
 add(mode+'/conditions.code',l.conditions.properties.materialGrade.properties.value,[['𠀀'.repeat(128),true],['𠀀'.repeat(129),false],['',false]]);
}
const out={scope:'Independent selected native/schema leaf boundary checks; separate from runtime records or formal codec. Exact original schema leaf retained, no source edits.',pins:Object.fromEntries(['quoteDraftSchema.js','quoteDraftContractCatalog.json'].map(n=>[n,createHash('sha256').update(fs.readFileSync(src+n)).digest('hex')])),total:cases.length,passed:cases.filter(x=>x.pass).length,failed:cases.filter(x=>!x.pass).length,cases};fs.writeFileSync(dir+'报价原pattern及native长度独立边界.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({total:out.total,passed:out.passed,failed:out.failed,failures:cases.filter(x=>!x.pass)}));
