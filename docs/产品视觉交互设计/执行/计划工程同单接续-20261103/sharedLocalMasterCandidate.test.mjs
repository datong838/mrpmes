import assert from 'node:assert/strict';
import {createSharedLocalMaster,createSharedLocalMasterReader,readSharedLocalMaster,setSharedLocalMasterRead} from './sharedLocalMasterCandidate.mjs';
const input={tenantId:crypto.randomUUID(),itemCode:'LOCAL-ITEM-1',itemName:'合成型材',customerCode:'LOCAL-CUSTOMER-1',customerName:'合成客户',uomCode:'PCS',uomName:'支',currencyCode:'CNY',paymentTermsDays:30};
assert.equal(createSharedLocalMaster({...input,currencyCode:''}).ok,false);const a=createSharedLocalMaster(input);assert.ok(a.ok);const b=createSharedLocalMaster(input);assert.notEqual(a.record.rows.item.id,b.record.rows.item.id);
const r=createSharedLocalMasterReader(a.owner),first=readSharedLocalMaster(r);assert.ok(first.ok);assert.equal(first.record.rows.item.primary_uom_id,first.record.rows.uom.id);assert.equal(first.record.rows.item.tenant_id,first.record.rows.customer.tenant_id);assert.equal(first.record.rows.customer.row_version,'1');assert.equal(first.record.formalAdmission,false);
first.record.rows.item.name='changed';assert.equal(readSharedLocalMaster(r).record.rows.item.name,input.itemName);assert.equal(readSharedLocalMaster({...r}).ok,false);
setSharedLocalMasterRead(a.owner,false);assert.equal(readSharedLocalMaster(r).ok,false);setSharedLocalMasterRead(a.owner,true);const after=readSharedLocalMaster(r);assert.equal(after.record.id,first.record.id);assert.notEqual(after.observation.epoch,first.observation.epoch);
console.log('PASS: explicit synthetic shared rows, immutable read copy, opaque reader and access ABA');
