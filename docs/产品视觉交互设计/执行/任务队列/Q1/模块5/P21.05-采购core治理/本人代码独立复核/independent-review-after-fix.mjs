import { writeFileSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root='/Users/ddt/work/projects/aiagent/mrpmes';
const src=root+'/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/';
const {auditCoreDraftRows}=await import(src+'coreDraftRows.js');
const {coreCanonical,coreCopy,coreDigest,coreLogicalRequest,parseCoreJson}=await import(src+'corePurchaseCodec.js');
const cat=JSON.parse(readFileSync(src+'coreDraftRowCatalog.json','utf8'));
const uuid=n=>`aeeeeeee-bbbb-4ccc-8ddd-${n.toString(16).padStart(12,'0')}`;
const h='0123456789abcdef'.repeat(4), t=uuid(1), by=uuid(2), draft=uuid(3),rev=uuid(4),ln=uuid(5),sub=uuid(6);
const created={tenant_id:t,created_at:'2026-10-26T23:59:00Z',created_by:by};
// Independently assembled fixed source case; no author test import or fixture reuse.
const baseline={
 business_subject:[{id:sub,tenant_id:t,created_at:created.created_at,row_version:'2',subject_kind:'item',object_id:uuid(7)}],
 domain_draft:[{...created,id:draft,draft_kind:'purchase.request',create_key:'INDEPENDENT-READ-1',creator_id:by,current_revision_id:rev,version:'2',state:'draft',converted_receipt_id:null}],
 domain_draft_revision:[{...created,id:rev,draft_id:draft,revision_no:1,command_revision_id:uuid(8),schema_revision_id:uuid(9),previous_revision_id:null,payload:{lines:[]},content_digest:h,legal_entity_id:null,business_date:null}],
 domain_draft_line:[{...created,id:ln,draft_revision_id:rev,client_line_key:'独立行甲',line_no:1,schema_revision_id:uuid(9),line_payload:{purpose:'ordinary-local'},line_digest:h,line_kind:'flat',parent_line_id:null,parent_line_kind:null}],
 domain_draft_reference:[{...created,id:uuid(10),draft_revision_id:rev,draft_line_id:ln,reference_path:'/lines/0/item',reference_kind:'item',subject_id:sub,expected_version:'2',purpose:'purchase-draft',target_kind:'item',reference_mode:'cas',content_schema_revision_id:null,content_digest:null}],
 draft_reference_kind_mode:[{...created,id:uuid(11),subject_kind:'item',reference_mode:'cas',version_column:'row_version',publisher_manifest_digest:h}]
};
const results=[];const reds=[];
function check(name,fn){try{const detail=fn();results.push({name,passed:true,detail});}catch(e){const r={name,passed:false,error:e.message};results.push(r);reds.push(r);}}
function mutate(name,edit,wantPass=false){check(name,()=>{const x=coreCopy(baseline);edit(x);const before=JSON.stringify(x);let observed;try{observed=auditCoreDraftRows(x);}catch(e){throw Error('audit crashed: '+e.message);}assert.equal(JSON.stringify(x),before,'must not mutate caller source');assert.equal(observed.authorSourcesComplete,false);assert.equal(observed.reportAuthorized,false);if(observed.structuralPassed!==wantPass){throw Error(JSON.stringify({expectedStructuralPassed:wantPass,actual:observed,input:x}));}return observed;});}
check('独立正常结构正控且无报告授权',()=>{const r=auditCoreDraftRows(baseline);assert.equal(r.structuralPassed,true,JSON.stringify(r));assert.equal(r.authorSourcesComplete,false);assert.equal(r.reportAuthorized,false);return r;});
mutate('bigint规范数字字符串不接受末尾换行',x=>x.domain_draft[0].version='2\n');
mutate('主体类型CHECK不接受末尾换行',x=>{x.business_subject[0].subject_kind='item\n';x.domain_draft_reference[0].target_kind='item\n';x.draft_reference_kind_mode[0].subject_kind='item\n';});
mutate('UUID字段不接受末尾换行',x=>x.domain_draft[0].created_by=by+'\n');
mutate('date字段不接受末尾换行',x=>x.domain_draft_revision[0].business_date='2026-10-27\n');
mutate('varchar不接受U0000',x=>x.domain_draft_line[0].client_line_key='独立\u0000行');
// Case-insensitive UUID input denotes same UUID in PostgreSQL; must not false-red internal FK.
mutate('UUID大小写不应把同一内部父判不存在',x=>x.domain_draft_revision[0].draft_id=draft.toUpperCase(),true);
mutate('同UUID大小写绕过primary_key去重',x=>x.business_subject.push({...x.business_subject[0],id:sub.toUpperCase(),object_id:uuid(777)}));
mutate('jsonb值不接受U0000',x=>x.domain_draft_revision[0].payload={nested:['a\u0000b']});
mutate('jsonb键不接受U0000',x=>x.domain_draft_line[0].line_payload={'a\u0000b':true});
mutate('自前版相同UUID大写仍拒绝',x=>x.domain_draft_revision[0].previous_revision_id=rev.toUpperCase());
mutate('缺失表不冒空集',x=>delete x.domain_draft_reference);
check('六空表只通过结构不冒来源齐',()=>{const x=Object.fromEntries(Object.keys(cat.tables).map(n=>[n,[]]));const r=auditCoreDraftRows(x);assert.equal(r.structuralPassed,true);assert.equal(r.authorSourcesComplete,false);assert.equal(r.reportAuthorized,false);return r;});
mutate('同稿previous_revision跨父拒绝',x=>{x.domain_draft_revision[0].previous_revision_id=uuid(99);});
mutate('SQL NULL根行稳定键重复拒绝',x=>x.domain_draft_line.push({...x.domain_draft_line[0],id:uuid(99)}));
mutate('SQL NULL可选行引用允许且不造行父',x=>x.domain_draft_reference[0].draft_line_id=null,true);
mutate('revision布尔序号拒绝',x=>x.domain_draft_revision[0].revision_no=true);
mutate('行payload数组拒绝',x=>x.domain_draft_line[0].line_payload=[]);
mutate('已知表非对象成员不崩溃',x=>x.domain_draft_reference.push(1));
check('codec astral键顺序为UTF16且不正规化',()=>{const s=coreCanonical({'\ue000':'bmp','𐀀':'astral'});assert.equal(s,'{"𐀀":"astral","":"bmp"}');assert.notEqual(coreDigest('T','é'),coreDigest('T','e\u0301'));return s;});
check('codecSHA独立crypto语料核验',()=>{for(let n=0;n<60;n++){const v={n,body:['任意文本😀'.repeat(n),false,null,String(9007199254740990n+BigInt(n))]};const bytes=coreCanonical({codec:'q1.purchase.core.canonical.1',role:'input',projection:v});assert.equal(coreDigest('input',v),createHash('sha256').update(bytes).digest('hex'));}return {samples:60};});
check('parse转义双引号与反斜线原文严格同JSON结果',()=>{const values=['\\','"','\\"','a\tb\nc','\u0000','😀',{'__proto__':null}];for(const v of values){const s=JSON.stringify(v);assert.deepEqual(parseCoreJson(s),JSON.parse(s));}});
check('coreLogicalRequest不执行访问器',()=>{let reads=0;const identity={unit:'u',command:'c',get av(){reads++;return 'a';}};assert.throws(()=>coreLogicalRequest(identity,'k',{}));assert.equal(reads,0,'identity getter executed before rejecting non-JSON identity');});
check('coreCanonical不修改frozen历史',()=>{const x=Object.freeze({history:Object.freeze([Object.freeze({v:'1',ok:true})])});const before=JSON.stringify(x);coreDigest('T',x);assert.equal(JSON.stringify(x),before);});
const files=['corePurchaseCodec.js','coreDraftRows.js','buildCoreDraftRowCatalog.py','coreDraftRowCatalog.json','verify-core-purchase-codec.mjs','verify-core-draft-rows.mjs'];const pins=files.map(name=>({name,sha256:createHash('sha256').update(readFileSync(src+name)).digest('hex')}));
const out={scope:'只读独立构造；非全部SQL/collector/政策/生命周期，authorSourcesComplete/reportAuthorized应始终false',pins,results,redCount:reds.length,greenCount:results.length-reds.length};
writeFileSync(new URL('修复后独立复核.json',import.meta.url),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({redCount:out.redCount,greenCount:out.greenCount,results:results.map(({name,passed,error})=>({name,passed,error:error?.slice(0,280)}))},null,2));
