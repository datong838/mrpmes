import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const src=path.resolve('docs/产品视觉交互设计/交互原型/src/domains/qualityPolicyMaterials/sources'),out=path.resolve('docs/产品视觉交互设计/领域/质量/政策组合接续/QPOL-SOURCES-ROOT-1/A32第四修微秒作者核查.json');
const {timestampMicros:us,timestampMillis:ms,calendarDateDays:day,assertSchema}=await import(path.join(src,'sourceCodec.js'));
const results=[];function test(name,fn){try{fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:String(e.message)});}}
for(const [text,expected]of [['1970-01-01T00:00:00.000000Z',0n],['1969-12-31T23:59:59.999999Z',-1n],['1970-01-01T00:00:00.000001Z',1n],['1970-01-01T01:00:00+01:00',0n],['1969-12-31T21:00:00-03:00',0n],['0001-01-01T00:00:00Z',-62135596800000000n]])test('准确epoch '+text,()=>assert.equal(us(text),expected));
test('跨offset同瞬间完整微秒',()=>assert.equal(us('2026-10-27T09:30:00.123456+08:00'),us('2026-10-27T01:30:00.123456Z')));
test('相差1微秒不可冒同瞬间',()=>assert.equal(us('2026-10-27T09:30:00.123457+08:00')-us('2026-10-27T01:30:00.123456Z'),1n));
test('字符串日期更早但实际时刻更晚',()=>assert.ok(us('2026-10-23T23:00:00-03:00')>us('2026-10-24T01:00:00Z')));
test('窗口截止前1微秒仍合法',()=>assert.ok(us('2026-10-24T01:00:00.000000Z')<us('2026-10-24T01:00:00.000001Z')));
test('整毫秒兼容函数不得静默截微秒',()=>assert.throws(()=>ms('2026-10-24T01:00:00.000001Z'),/LOSE_PRECISION/));
test('整毫秒兼容函数保无损',()=>assert.equal(BigInt(ms('2026-10-24T01:00:00.123000Z'))*1000n,us('2026-10-24T01:00:00.123000Z')));
test('额外0精度可精确表示不改原值',()=>assert.equal(us('2026-10-24T01:00:00.123456000Z'),us('2026-10-24T01:00:00.123456Z')));
for(const s of ['2026-10-24T01:00:00.123456001Z','2026-10-24T01:00:00.0000001Z'])test('非零子微秒明确拒 '+s,()=>assert.throws(()=>us(s),/PRECISION_EXCEEDS_MICROSECONDS/));
for(const s of ['2026-02-30T01:00:00.000000Z','1900-02-29T01:00:00Z','2026-10-24T24:00:00Z','2026-10-24T01:00:00+24:00'])test('日历与时区严格拒 '+s,()=>assert.throws(()=>us(s)));
test('闰日日期ordinal',()=>assert.equal(day('2000-03-01')-day('2000-02-28'),2n));
test('非闰百年日期ordinal',()=>assert.equal(day('1900-03-01')-day('1900-02-28'),1n));
test('Date.UTC整毫秒独立oracle加456微秒',()=>assert.equal(us('2000-02-29T23:59:59.123456Z'),BigInt(Date.UTC(2000,1,29,23,59,59,123))*1000n+456n));
test('原Schema format接受合法6位微秒',()=>assertSchema('2026-10-24T01:00:00.000001Z',{type:'string',format:'date-time'}));
const fingerprints=Object.fromEntries(fs.readdirSync(src).filter(f=>fs.statSync(path.join(src,f)).isFile()).map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join(src,f))).digest('hex')]));const report={scope:'作者准确微秒/日历/时区核查，不代A独立原11；无源包或签发算法改写',passed:results.filter(x=>x.passed).length,total:results.length,sourceFingerprints:fingerprints,results};fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,total:report.total,failures:results.filter(x=>!x.passed)}));process.exitCode=report.passed===report.total?0:1;
