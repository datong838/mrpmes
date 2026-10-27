import fs from'node:fs';import crypto from'node:crypto';import assert from'node:assert/strict';
import{pathToFileURL}from'node:url';
const base='/Users/ddt/work/projects/aiagent/mrpmes/',p=base+'docs/产品视觉交互设计/交互原型/src/domains/qualityPolicyMaterials/qpolCodec.js';
const sha=()=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),before=sha();
const{assertJsonValue,canonical}=await import(pathToFileURL(p));let getterCalls=0;const results=[];
function test(name,fn){try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:String(e)});}}
test('array index accessor refused without evaluation',()=>{const a=[];Object.defineProperty(a,'0',{enumerable:true,get(){getterCalls++;return 1;}});assert.throws(()=>assertJsonValue(a));assert.equal(getterCalls,0);});
test('non-enumerable array extra refused',()=>{const a=[1];Object.defineProperty(a,'hidden',{value:2});assert.throws(()=>assertJsonValue(a));});
test('custom array prototype map getter refused without evaluation',()=>{const a=[1],proto=Object.create(Array.prototype);Object.defineProperty(proto,'map',{get(){getterCalls++;return Array.prototype.map;}});Object.setPrototypeOf(a,proto);assert.throws(()=>canonical(a));assert.equal(getterCalls,0);});
test('ordinary arrays and UTF16 sorted object keys retain content',()=>{assert.equal(canonical({z:[1,'🙂',null],a:{v:'9007199254740993'}}),'{"a":{"v":"9007199254740993"},"z":[1,"🙂",null]}');});
const out={kind:'ROOT5 early targeted codec regression only, not complete author/source acceptance',source:p,sha256Before:before,sha256After:sha(),sourceStable:before===sha(),getterCalls,results};fs.writeFileSync(base+'docs/产品视觉交互设计/执行/质量完整材料接续/ROOT5数组编码边界早审实跑.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));assert.equal(out.sourceStable,true);assert.equal(results.filter(x=>!x.passed).length,0);
