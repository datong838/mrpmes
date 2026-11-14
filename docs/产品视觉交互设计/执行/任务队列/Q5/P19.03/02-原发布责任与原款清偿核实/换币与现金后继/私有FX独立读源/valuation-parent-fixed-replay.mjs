import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {verifyReconciliationEffectContent as verify} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxEffect.mjs';
const source=new URL('file:///Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationFxEffect.mjs'),bytes=await fs.readFile(source),results=[];
for(const name of ['first-private-USD-original.json','wrong-payment-valuation-rehashed-full.json']){const raw=JSON.parse(await fs.readFile(new URL(name,import.meta.url),'utf8'));let accepted=false,error=null;try{await verify(raw.effect??raw);accepted=true;}catch(e){error=e.message;}results.push({name,accepted,error});}
console.log(JSON.stringify({scope:'replay immutable first red and baseline only',sourceSHA:crypto.createHash('sha256').update(bytes).digest('hex'),results},null,2));
