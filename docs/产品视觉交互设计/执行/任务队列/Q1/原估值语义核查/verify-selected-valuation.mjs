import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../..');
const helpersPath=resolve(root,'docs/产品视觉交互设计/交互原型/src/shared/financialValuation.js');
const {numeric20_4,format20_4,allocationValuationFromWire,inspectAllocationValuation,inspectOriginalRecovery}=await import(helpersPath);
const modelPath='docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';
const raw=readFileSync(resolve(root,modelPath));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(raw),'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63');
const table=JSON.parse(raw).tables.find(t=>t.name==='allocation_valuation_snapshot');
assert.deepEqual(table.check_constraints.map(c=>c.expression),["payment_carrying_base>=0 AND payment_carrying_base<>'NaN'::numeric","debt_carrying_base>=0 AND debt_carrying_base<>'NaN'::numeric","fx_difference_base<>'NaN'::numeric",'payment_carrying_base-debt_carrying_base=fx_difference_base']);
for(const name of ['payment_carrying_base','debt_carrying_base','fx_difference_base'])assert.equal(table.columns.find(c=>c.name===name).type,'numeric(20,4)');
const results=[];
function check(name,fn){fn();results.push({name,passed:true});}
const row=(payment,debt,fx)=>({payment_carrying_base:payment,debt_carrying_base:debt,fx_difference_base:fx});
check('signed negative original difference: 14000 - 14200 = -200',()=>assert.equal(inspectAllocationValuation(row('14000.0000','14200.0000','-200.0000')).valid,true));
check('old positive difference is a semantic red despite shape validity',()=>assert.equal(inspectAllocationValuation(row('14000.0000','14200.0000','200.0000')).issues.at(-1).code,'SIGNED_FX_EQUATION'));
check('positive and zero differences, including real zero carrying amounts',()=>{for(const r of [row('14200','14000','200'),row('0','0','0'),row('0','1','-1')])assert.equal(inspectAllocationValuation(r).valid,true);});
check('native scale and sign retained without Number',()=>{assert.equal(format20_4(numeric20_4('-0.0001')),'-0.0001');assert.equal(format20_4(numeric20_4('9999999999999999.9999')),'9999999999999999.9999');});
check('very large carrying subtraction exact to last unit',()=>assert.equal(inspectAllocationValuation(row('9999999999999999.9999','9999999999999999.9998','0.0001')).valid,true));
check('NaN, exponent, JS Number, null, unsafe range and unapproved rounding rejected',()=>{for(const x of ['NaN','1e3',1,null,'10000000000000000','1.00001'])assert.throws(()=>numeric20_4(x));});
check('negative carrying amounts reject, negative signed difference allowed',()=>{assert.equal(inspectAllocationValuation(row('-1','0','-1')).valid,false);assert.equal(inspectAllocationValuation(row('1','2','-1')).valid,true);});
const original={documentAmount:'2000.0000',paymentAmount:'2000.0000',paymentCarryingBase:'14000.0000',debtCarryingBase:'14200.0000',fxDifferenceBase:'-200.0000'};
const part=(n)=>({documentAmount:String(n),paymentAmount:String(n),paymentCarryingBase:String(n*7),debtCarryingBase:(n*71/10).toFixed(4),fxDifferenceBase:(-n/10).toFixed(4)});
check('partial recovery preserves signed original residual',()=>{const r=inspectOriginalRecovery(original,[part(500)]);assert.equal(r.valid,true);assert.equal(r.remaining.fxDifferenceBase,'-150.0000');assert.equal(r.remaining.paymentAmount,'1500.0000');});
check('500 + 700 + 800 final recovery leaves all five exact zero',()=>{const r=inspectOriginalRecovery(original,[part(500),part(700),part(800)]);assert.equal(r.valid,true);for(const v of Object.values(r.remaining))assert.equal(v,'0.0000');});
check('restoring more than original is rejected',()=>assert.equal(inspectOriginalRecovery(original,[part(2000),part(1)]).valid,false));
check('wrong recovery FX sign is rejected independently',()=>{const p=part(1000);p.fxDifferenceBase='100';assert.equal(inspectOriginalRecovery(original,[p]).valid,false);});
check('wire projection is explicit, never a physical model row',()=>assert.deepEqual(allocationValuationFromWire(original),row('14000.0000','14200.0000','-200.0000')));
// Archived old and corrected captures are inspected separately, not edited or replayed.
const evidenceDir=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/03-五维汇差方向修正');
const captures=[];
for(const name of ['首红-员工模型原始BR.json','首红-供应商模型原始BR.json','校正模型原始BR.json']){
 const path=resolve(evidenceDir,name),bytes=readFileSync(path),observations=[];
 function visit(value,pointer=''){
  if(!value||typeof value!=='object')return;
  if(['paymentCarryingBase','debtCarryingBase','fxDifferenceBase'].every(k=>Object.hasOwn(value,k)))observations.push({pointer,...inspectAllocationValuation(allocationValuationFromWire(value))});
  for(const [key,child] of Object.entries(value))visit(child,pointer+'/'+key);
 }
 visit(JSON.parse(bytes));
 captures.push({path:path.slice(root.length+1),sha256:hash(bytes),stable:hash(readFileSync(path))===hash(bytes),observations});
}
for(const c of captures){assert.ok(c.observations.length>0,c.path);assert.equal(c.stable,true);}
assert.ok(captures[0].observations.some(x=>!x.valid));assert.ok(captures[1].observations.some(x=>!x.valid));assert.ok(captures[2].observations.every(x=>x.valid));
const result={scope:'selected model161 numeric types and four valuation CHECKs, plus five-axis exact residual; not SQL/FKs/512 collectors/policy/producer/transaction acceptance',source:{path:modelPath,sha256:hash(raw),table:table.name,checks:table.check_constraints},helperSha256:hash(readFileSync(helpersPath)),checks:results,captures};
writeFileSync(resolve(here,'根估值语义核查.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({passed:results.length,archivedOld:[captures[0].observations.filter(x=>!x.valid).length,captures[1].observations.filter(x=>!x.valid).length],corrected:captures[2].observations.length,helperSha256:result.helperSha256}));
