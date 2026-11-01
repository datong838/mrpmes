import fs from 'node:fs';import zlib from 'node:zlib';import assert from 'node:assert/strict';import {engineeringDigest} from '../../交互原型/src/domains/engineeringBundle/localEngineeringCodec.js';
const d=new URL('./',import.meta.url),read=n=>JSON.parse(fs.readFileSync(new URL(n,d),'utf8')),gz=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(n,d))));
const h=read('责任席修后/03-实际工程依据办理历史.json'),u=gz('责任席修后/03-第1项实际完整原件.json.gz'),p=gz('责任席修后/03-第14项已保存完整原件.json.gz'),v=read('责任席修后/04-390实际范围.json'),checks=[];
function c(name,ok){assert.ok(ok,name);checks.push({name,pass:true});}
c('实际42次办理包含16保存13独审13签发',h.history.length===42&&h.history.filter(x=>x.action==='draft').length===16&&h.history.filter(x=>x.action==='review').length===13&&h.history.filter(x=>x.action==='issue').length===13);
c('13项均同一修订经过三阶段',Array.from({length:13},(_,i)=>h.history.filter(x=>x.index===i)).every(rows=>rows.map(x=>x.action).join(',')==='draft,review,issue'&&new Set(rows.map(x=>x.revisionId)).size===1));
c('14至16项各仅一保存未冒签发',Array.from({length:3},(_,i)=>h.history.filter(x=>x.index===i+13)).every(rows=>rows.length===1&&rows[0].action==='draft'));
c('17至22项未产生办理历史',!h.history.some(x=>x.index>=16));
c('单位签发原文与原编制正文同一摘要',engineeringDigest(u.original.body)===u.original.contentDigest&&engineeringDigest(u.original.record.request.body)===u.original.contentDigest&&u.original.review.contentDigest===u.original.contentDigest&&u.original.issuance.contentDigest===u.original.contentDigest);
c('单位实际三岗身份不同',new Set([u.original.review.authorId,u.original.review.reviewerId,u.original.issuance.issuedBy]).size===3);
c('单位原文仍为微米长度6位精度',u.original.body.label==='微米'&&u.original.body.dimension==='length'&&u.original.body.precision===6&&u.original.state==='issued');
c('参数清单正文同原候选且保持可选false',engineeringDigest(p.original.body)===p.original.contentDigest&&engineeringDigest(p.candidate)===p.original.contentDigest&&p.original.body.members.length===2&&p.original.body.members[0].required===true&&p.original.body.members[1].required===false);
c('单位与参数清单属于同一工程父链',JSON.stringify(u.original.origin)===JSON.stringify(p.original.origin));
c('390页面未出现整体横向溢出',v.inner===390&&v.client===390&&v.body===390&&v.document===390);
fs.writeFileSync(new URL('实际原记录独核.json',d),JSON.stringify({passed:true,checks,scope:'浏览器175实际DOM原件及42次办理历史；不是从JSON恢复owner，也非正式MES写入',limits:['22项中13已签3待审6待编，未整体采用或整包发布','三岗身份/正文摘要独核只覆盖完整保存的第1项原件；历史核同修订覆盖前13项','本轮未保存完整方法原件，不替前批方法验收','窄屏为当前参数清单布局，未证明六端全验','操作和观察超时没有单独业务性能计时，延迟及提速未知']},null,2)+'\n');console.log('PASS '+checks.length+' original checks');
