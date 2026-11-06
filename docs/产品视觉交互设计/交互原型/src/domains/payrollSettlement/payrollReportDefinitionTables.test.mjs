import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {decodePayrollReportDefinitionRowTypes as decode,payrollReportDefinitionTableNames as names,payrollReportDefinitionTableDescriptors as descriptors,payrollReportDefinitionRawCodec as codec,payrollReportDefinitionModelSHA as modelSHA} from './payrollReportDefinitionTables.mjs';
const clone=x=>structuredClone(x),id='00000000-0000-0000-0000-000000000001',at='2024-02-29T09:15:20.123456+08:00';
// Syntax fixtures only, not actual parents, issuer rows or SQL-valid records.
function value(type){if(type==='uuid')return id;if(type==='timestamptz')return at;if(type==='bigint')return'0';if(type==='integer')return 0;if(type==='boolean')return false;if(type==='jsonb')return{literal:[null,true,1.25,'LOCAL']};return'';}
const row=table=>Object.fromEntries(descriptors[table].map(c=>[c.name,value(c.type)]));
const fields=type=>names.flatMap(table=>descriptors[table].filter(c=>c.type===type).map(c=>({table,...c})));
test('exact current161 nine-table140-column descriptors, raw vocabulary and independent frozen row',()=>{
 const path=new URL('../../../../../dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',import.meta.url),bytes=fs.readFileSync(path),model=JSON.parse(bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),modelSHA);assert.equal(codec,'LOCAL161.raw_jsonb_values.1');assert.equal(names.length,9);assert.equal(Object.values(descriptors).reduce((n,cols)=>n+cols.length,0),140);
 for(const table of names){const actual=model.tables.find(t=>t.name===table);assert.deepEqual(descriptors[table],actual.columns.map(({name,type,nullable})=>({name,type,nullable})));assert(Object.isFrozen(descriptors[table][0]));const input=row(table),out=decode(table,input);assert.deepEqual(out,input);assert.notEqual(out,input);assert(Object.isFrozen(out));const j=descriptors[table].find(c=>c.type==='jsonb');if(j){input[j.name].literal[1]=false;assert.equal(out[j.name].literal[1],true);assert(Object.isFrozen(out[j.name].literal));}}
 assert(Object.isFrozen(names));assert(Object.isFrozen(descriptors));
});
test('every original column is required even nullable, no extra column, nonJSON nullability exact',()=>{
 for(const table of names){for(const c of descriptors[table]){const missing=row(table);delete missing[c.name];assert.throws(()=>decode(table,missing));const nullable=row(table);nullable[c.name]=null;if(c.nullable||c.type==='jsonb')assert.equal(decode(table,nullable)[c.name],null);else assert.throws(()=>decode(table,nullable));}const extra=row(table);extra.formalIssuerIssued=true;assert.throws(()=>decode(table,extra));}
});
test('signedBIGINT full range strings retained; type decoder never imposes positiveCAS',()=>{
 for(const {table,name}of fields('bigint')){for(const v of ['-9223372036854775808','-1','0','1','9007199254740993','9223372036854775807']){const r=row(table);r[name]=v;assert.equal(decode(table,r)[name],v);}for(const v of ['-9223372036854775809','9223372036854775808','-0','01','-01','+1','1\n','-1\n',' 1','1\u0000','١','1e3',1,1n]){const r=row(table);r[name]=v;assert.throws(()=>decode(table,r));}}
});
test('integer exact32-bit numbers and boolean primitives; algorithm.version remains varchar',()=>{
 for(const {table,name}of fields('integer')){for(const v of [-2147483648,0,2147483647]){const r=row(table);r[name]=v;assert.equal(decode(table,r)[name],v);}for(const v of [-2147483649,2147483648,1.1,'1',true]){const r=row(table);r[name]=v;assert.throws(()=>decode(table,r));}}
 for(const {table,name}of fields('boolean'))for(const v of [false,true,0,1,'true']){const r=row(table);r[name]=v;if(typeof v==='boolean')assert.equal(decode(table,r)[name],v);else assert.throws(()=>decode(table,r));}
 const r=row('product_algorithm_revision');r.version='v1.α';r.lifecycle_version='-1';assert.equal(decode('product_algorithm_revision',r).version,'v1.α');r.version=1;assert.throws(()=>decode('product_algorithm_revision',r));
});
test('varchar countsUnicode code points at each actual limit; text unbounded and empty allowed by type',()=>{
 for(const table of names)for(const c of descriptors[table]){const m=/^varchar\((\d+)\)$/.exec(c.type);if(m){const r=row(table),max=+m[1];r[c.name]='😀'.repeat(max);assert.equal(decode(table,r)[c.name],r[c.name]);r[c.name]+='😀';assert.throws(()=>decode(table,r));}else if(c.type==='text'){const r=row(table);r[c.name]='😀'.repeat(5000);assert.equal(decode(table,r)[c.name],r[c.name]);}}
});
test('UUID strict whole string and timestamp explicit calendar/zone/microseconds, no normalization',()=>{
 for(const {table,name}of fields('uuid'))for(const v of [id+'\n',id+'\u0000',id.replaceAll('-','－'),1]){const r=row(table);r[name]=v;assert.throws(()=>decode(table,r));}
 const valid=['0001-01-01T00:00:00Z','9999-12-31T23:59:59.999999Z','2000-02-29T10:12:13.1-03:30',at],invalid=['1900-02-29T00:00:00Z','2026-04-31T00:00:00Z','0000-01-01T00:00:00Z',at+'\n',at+'\u0000','2024-02-29','2024-02-29T24:00:00Z','2024-02-29T23:60:00Z','2024-02-29T23:59:60Z','2024-02-29T00:00:00.1234567Z','2024-02-29T00:00:00','2024-02-29T00:00:00+24:00','2024-02-29T00:00:00+08:60',new Date()];
 for(const {table,name}of fields('timestamptz')){for(const v of valid){const r=row(table);r[name]=v;assert.equal(decode(table,r)[name],v);}for(const v of invalid){const r=row(table);r[name]=v;assert.throws(()=>decode(table,r));}}
});
test('raw JSONB null is JSONB value, wrapper never unwrapped and arbitrary JSON shapes not typed-body proof',()=>{
 for(const {table,name}of fields('jsonb'))for(const v of [null,false,0,-1.25,'text',[],{},[null,{literal:true}],{jsonValue:null}]){const r=row(table);r[name]=v;assert.deepEqual(decode(table,r)[name],v);}
 const r=row('contract_schema_revision');r.schema_document=JSON.parse('{"__proto__":{"polluted":true},"constructor":"ordinary key"}');const out=decode('contract_schema_revision',r);assert(Object.hasOwn(out.schema_document,'__proto__'));assert.equal(Object.getPrototypeOf(out.schema_document),Object.prototype);assert.equal({}.polluted,undefined);assert.equal(out.schema_document.__proto__.polluted,true);
});
test('ordinary JSON snapshots reject accessors without execution, hidden/symbol/holes/array metadata/cycles/nonfinite',()=>{
 let calls=0;const table='contract_schema_revision';for(const mutate of [r=>Object.defineProperty(r,'schema_code',{enumerable:true,get(){calls++;return'bad';}}),r=>r.schema_document=Object.defineProperty({},'key',{enumerable:true,get(){calls++;return'bad';}}),r=>{r.schema_document=[];Object.defineProperty(r.schema_document,'0',{enumerable:true,get(){calls++;return'bad';}});},r=>Object.defineProperty(r,'hidden',{value:1}),r=>r[Symbol('x')]=1,r=>r.schema_document=Object.assign([],{extra:true}),r=>r.schema_document=Array(1),r=>r.schema_document=Object.assign({}, {[Symbol('x')]:1}),r=>r.schema_document={value:Infinity},r=>r.schema_document={value:NaN},r=>r.schema_document={value:undefined},r=>r.schema_document={value:1n},r=>r.schema_document=new Map(),r=>r.schema_document=r,r=>Object.setPrototypeOf(r,null)]){const r=row(table);mutate(r);assert.throws(()=>decode(table,r));}assert.equal(calls,0);
 assert.throws(()=>decode('__proto__',row(table)));assert.throws(()=>decode('payroll_run',row(table)));assert.throws(()=>decode(new String(table),row(table)));
});
test('CHECK, status, digest, parent existence and body meaning deliberately outside pure type decoding',()=>{
 const r=row('access_policy_revision');r.status='not_a_real_status';r.version='-1';r.valid_to='2020-01-01T00:00:00Z';r.body_schema_revision_id=id;r.body_document_revision_id=null;r.body_digest='not_a_real_hash';const out=decode('access_policy_revision',r);assert.equal(out.version,'-1');assert.equal(out.body_digest,'not_a_real_hash');
 const schema=row('contract_schema_revision');schema.schema_document=null;schema.validation_status='not_validated';schema.lifecycle_version='0';schema.schema_digest='z'.repeat(64);assert.equal(decode('contract_schema_revision',schema).schema_document,null);
 const d=row('document_revision');d.status='not_published';d.byte_size='-1';d.revision_no=0;assert.equal(decode('document_revision',d).byte_size,'-1');
});
