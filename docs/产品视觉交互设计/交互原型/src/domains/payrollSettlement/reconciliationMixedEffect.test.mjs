import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {verifyReconciliationEffectContent as verify} from './reconciliationMixedEffect.mjs';
const evidence=new URL('../../../../执行/任务队列/Q5/P19.03/02-原发布责任与原款清偿核实/混合用途接续/',import.meta.url);
const load=p=>JSON.parse(readFileSync(new URL(p,evidence)));
test('saved actual correct mixed receipt remains valid after document and approval tightening',async()=>{
 const original=load('四源私有写者作者原件-时间修后-9a401f8d-7006-4388-815c-6ba4d5bfdff4/05-首完整原B与原R.json');assert.equal((await verify(original.effect)).newAllocationCount,1);
});
for(const [name,pattern] of [['formalIssuerIssued',/五字段封套|正式签发/],['roleCodec',/角色|Schema/],['unknownMetadata',/五字段封套/]])test('preserved real document-envelope counterexample now rejects: '+name,async()=>{
 await assert.rejects(verify(load('私有接合独立读源/实际Effect封套-'+name+'首红输入.json')),pattern);
});
test('preserved actual full-DAG rehash of two accounts sharing one natural person now rejects',async()=>{
 await assert.rejects(verify(load('私有接合独立读源/实际原批准两岗同自然人全DAG首红输入.json')),/三岗三名不同自然人/);
});
