import fs from 'node:fs';
import assert from 'node:assert/strict';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const before=read('六环境浏览器原记录-查看前第2版.json'),after=read('六环境浏览器原记录-查看清屏恢复后第2版.json');
assert.deepEqual(after,before,'environment views do not alter original draft');assert.equal(before.head.version,'2');
const web=read('六环境浏览器-Web投影.json'),mobile=read('六环境浏览器-移动投影.json'),management=read('六环境浏览器-管理投影.json'),device=read('六环境浏览器-设备投影.json'),touch=read('六环境浏览器-触摸投影.json');
assert.equal(web.savedVersion,'2');assert.equal(web.comparisonBaseVersion,'1');assert.deepEqual(web.changedFields,['name']);assert.equal(web.savedDefinition.name,'时效 · 第二版');assert.equal(web.hasUnsavedInput,true);assert.equal(web.savedDefinition.inventoryNormalization.expectedVersion,'9007199254740993');
assert.equal(mobile.savedVersion,'2');assert.equal(mobile.remaining.length,3);
assert.equal(management.draftObjectCount,1);assert.equal(management.deliveredRevisionCount,'2');assert.equal(management.enterpriseTotals,'not_requested');
assert.equal(device.binding,'not_connected');assert.equal(device.cloudReceipt,'not_observed');assert.equal(device.domainProcessing,'not_proven');assert.equal(device.deviceEffect,'not_proven');assert.equal(device.formalOfflineSubmission,'not_authorized');
assert.equal(touch.taskBinding,'missing');assert.equal(touch.publishedEngineeringBasis,'missing');
const privateValues=[before.head.id,before.head.revision,before.head.digest,before.locator.key,before.locator.requestDigest,before.nativeResponse.receipt.receiptId,before.nativeResponse.receipt.affectedObjects[0].objectKey.tenant_id,...Object.values(before.sourceSnapshot).map(x=>x.original.id)];
for(const projection of [web,mobile,management,device,touch]){
 assert.equal(projection.formalExecutionAuthorized,false);assert.equal(projection.syntheticOnly,true);
 for(const value of privateValues)assert.equal(JSON.stringify(projection).includes(value),false,'no private raw/source/receipt identity');
}
assert.equal(JSON.stringify(management).includes('SYN-HEAT'),false);assert.equal(JSON.stringify(management).includes('时效'),false);
const audit=read('六环境浏览器DOM状态核对.json'),event=name=>audit.find(x=>x.event===name);
assert.equal(event('web_close').savedReviewVisible,false);assert.equal(event('web_reopen_note_cleared').noteValue,'');assert.equal(event('mobile_reopen_checks_cleared').checked,0);
assert.match(event('device_offline').text,/不会换键重发/);assert.match(event('device_online').text,/不证明已收件/);assert.match(event('touch_identify').text,/尚无任务绑定的已发布工程依据/);
assert.equal(event('touch_end_person').taskVisible,false);assert.equal(event('touch_end_person').projectionVisible,false);assert.match(event('touch_no_auto_next_person').text,/当前不能打开这份案例资料/);
assert.equal(event('desktop_after_touch_end').definitionInputVisible,false);
assert.equal(event('reader_restore_no_writer').saveDisabled,true);assert.equal(event('reader_restore_no_writer').nameValue,'时效 · 未保存候选');assert.equal(event('reader_restore_no_writer').historyVersionButtons.length,2);
const result={scope:'five environment projections plus desktop return in one browser; not native-client/channel/whole-queue acceptance',projectionsChecked:5,privateValuesExcluded:privateValues.length,originalVersion2Unchanged:true,webSavedAndUnsavedSeparated:true,mobileLocalCheckCleared:true,managementOneObjectTwoVersions:true,deviceStagesUnproven:true,touchClearRevokesWholeCaseReadAndWrite:true,readerRestoreNoWriter:true,passed:true};
fs.writeFileSync(new URL('六环境浏览器实际有限核查.json',here),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
