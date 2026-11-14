import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {createDeclaredPayrollReportUniverse as create,verifyDeclaredPayrollReportUniverseContent as verify} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportInitialSource.mjs';
import {projectPayrollReportPreviewContent as project,payrollReportColumns} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportPreview.mjs';
import {assertPayrollReportRow} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportTables.mjs';
const root='/Users/ddt/work/projects/aiagent/mrpmes/',domain=root+'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/',modelPath=root+'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),names=['payrollReportInitialSource.mjs','payrollReportInitialSource.test.mjs','payrollReportPreview.mjs','payrollReportTables.mjs'],pins=()=>Object.fromEntries(names.map(n=>[n,sha(domain+n)]));
const startPins=pins(),u=await create();
// Save born content before any assertion, preserving a full first input if a
// producer or independent metadata check fails. This is a new LOCAL birth.
fs.writeFileSync(new URL('03-首个完整LOCAL初始宇宙.json',import.meta.url),JSON.stringify(u,null,2));
const verified=await verify(u),model=JSON.parse(fs.readFileSync(modelPath)),definitions=model.tables.filter(t=>t.name in u.tables),tableMap=new Map(definitions.map(t=>[t.name,t])),internalFKs=[],uniques=[];
let cells=0,internalRowLinks=0;
for(const [table,rows] of Object.entries(u.tables)){
 const t=tableMap.get(table);assert(t);
 for(const row of rows){assertPayrollReportRow(table,row);assert.deepEqual(Object.keys(row).sort(),t.columns.map(c=>c.name).sort());cells+=Object.keys(row).length;}
 const constraints=[{columns:t.primary_key,kind:'primary'},...t.unique.map(columns=>({columns,kind:'unique'})),...(t.nulls_not_distinct_uniques??[]).map(columns=>({columns,kind:'nulls_not_distinct'}))];
 for(const {columns,kind} of constraints){const keys=new Set();for(const row of rows){const tuple=columns.map(k=>row[k]);if(kind==='unique'&&tuple.some(v=>v===null))continue;const key=JSON.stringify(tuple);assert(!keys.has(key),table+' duplicate '+columns.join('/'));keys.add(key);}uniques.push({table,kind,columns,rows:keys.size});}
 for(const fk of t.foreign_keys.filter(f=>f.target in u.tables)){
  let checked=0;for(const row of rows){const tuple=fk.columns.map(k=>row[k]);if(tuple.some(v=>v===null))continue;const parent=u.tables[fk.target].find(p=>fk.target_columns.every((column,i)=>p[column]===tuple[i]));assert(parent,table+' missing '+fk.target+' '+fk.columns.join('/'));checked++;internalRowLinks++;}
  internalFKs.push({table,columns:fk.columns,target:fk.target,target_columns:fk.target_columns,checkedRows:checked});
 }
}
const result=await project({rowEncoding:u.rowEncoding,tables:u.tables,complete:u.complete,scope:u.scope,selectedStatementIds:u.selections.primaryStatementIds,selectedColumns:[...payrollReportColumns],grainVariants:['component','system.statement_total'],roundingPolicyRevisionId:u.selections.roundingPolicyRevisionId,asOf:u.declaredAt,knowledgeCut:u.declaredAt,adjustmentApplications:u.adjustmentApplications});
const byRoot=Object.fromEntries(result.summaryContext.map(x=>[x.liabilityRootId,{statementId:x.statementId,currentBasisId:x.currentBasisId,liability:x.currentLiability,paid:x.paidNet,remaining:x.remaining,componentProofComplete:x.componentProofComplete}]));
assert.equal(byRoot[u.ids.statementOldA].paid.value,'30.0000');assert.equal(byRoot[u.ids.statementOldA].remaining.value,'90.0000');assert.equal(byRoot[u.ids.statementB].paid.value,'0.0000');assert.equal(byRoot[u.ids.statementB].remaining.value,'80.0000');
const endPins=pins();assert.deepEqual(startPins,endPins);
const report={kind:'author new LOCAL factory content evidence plus direct current161 internal metadata comparison; not independent audit or SQL execution',startPins,endPins,modelSHA:sha(modelPath),tableDefinitions:definitions.length,columnDefinitions:definitions.reduce((n,t)=>n+t.columns.length,0),actualCellsChecked:cells,documentCount:u.documents.length,rowCounts:verified.rowCounts,internalFKSignaturesChecked:internalFKs.length,internalRowLinksChecked:internalRowLinks,internalFKs,uniqueSignaturesChecked:uniques.length,uniques,sourceScope:u.sourceScope,byRoot,scopeFlags:{sourceOnlyNotCurrentHeads:u.sourceOnlyNotCurrentHeads,formalIssuerIssued:u.formalIssuerIssued,nativeCollectorQualified:u.nativeCollectorQualified,sourceCompletenessEstablished:u.sourceCompletenessEstablished},limits:['no external119FK validation or SQL execution','LOCAL calculation/assignment JSONB only, not U21 native JSON schema','mandatory approval/receipt IDs are explicit declaration placeholders without actual approval or receipt rows','no collector/current-owner/SourceUsed/native139/native264/report publication authority','B empty payment is complete only within this declared universe'],wholeUniverseFile:'03-首个完整LOCAL初始宇宙.json'};
fs.writeFileSync(new URL('04-首个LOCAL宇宙与内部关系核对.actual.json',import.meta.url),JSON.stringify(report,null,2));fs.writeFileSync(new URL('05-内容投影实际结果.json',import.meta.url),JSON.stringify(result,null,2));console.log(JSON.stringify({definitions:report.tableDefinitions,columns:report.columnDefinitions,rows:verified.rowCounts,documents:report.documentCount,internalFKSignatures:report.internalFKSignaturesChecked,internalRowLinks,uniques:report.uniqueSignaturesChecked,startPins,endPins,byRoot},null,2));
