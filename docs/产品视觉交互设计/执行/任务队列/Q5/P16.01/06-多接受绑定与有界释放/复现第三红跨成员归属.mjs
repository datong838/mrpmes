import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import * as m from '../../../../../交互原型/src/domains/salesSettlement/acceptanceCase.mjs';
async function path(order){let s=m.createAcceptanceCase();s=await m.executeAcceptance(s,await m.prepareAcceptanceBind(s,m.initialAcceptanceBindings()));s=m.transitionAcceptance(s,'capture_credit');for(const i of order)s=await m.executeAcceptance(s,await m.prepareAcceptanceRelease(s,{allocationId:s.allocations[i].id,quantity:'0.000020'}));return {order,allocations:s.allocations,releases:s.releases,credit:m.acceptanceCurrent(s).credit,originalAttempts:s.attempts};}
const a=await path([0,1]),b=await path([1,0]);
const source=await readFile(new URL('../../../../../交互原型/src/domains/salesSettlement/acceptanceCase.mjs',import.meta.url));
const actual={modelVersion:'p1601-acceptance-order.3',sha256:createHash('sha256').update(source).digest('hex'),firstA:a,firstB:b};
await writeFile(new URL('第三红跨成员归属完整原件.json',import.meta.url),JSON.stringify(actual,null,2));
assert.equal(a.releases[0].recovered.net,'0.0001');assert.equal(a.releases[1].recovered.net,'0.0000');assert.equal(b.releases[0].recovered.net,'0.0001');assert.equal(b.releases[1].recovered.net,'0.0000');
console.log(JSON.stringify({reproduced:true,firstA:a.releases.map(x=>({allocationId:x.allocationId,net:x.recovered.net,quantity:x.recovered.quantity})),firstB:b.releases.map(x=>({allocationId:x.allocationId,net:x.recovered.net,quantity:x.recovered.quantity})),expectedUnderOriginalMemberHalfUp:'Each original member 0.000020kg at frozen net 2.5/kg rounds to 0.0001. Global cumulative assigns second member 0.0000 instead; non-final member ownership depends on order. This is counterexample evidence, not a passing business test.'},null,2));
