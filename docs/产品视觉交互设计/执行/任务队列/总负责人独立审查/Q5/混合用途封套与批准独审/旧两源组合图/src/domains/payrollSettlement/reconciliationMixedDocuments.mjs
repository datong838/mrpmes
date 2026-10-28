// Separate LOCAL161.4 mixed-consumer successor; fixed FX .3 originals remain immutable.
// Versioned successor; do not rewrite adopted .1 document decoder.
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {reconciliationProfile} from './reconciliationMixedIdentity.mjs';
const roles=['published_origin','intent','source_frame','payment_budget','liability_state','scope_review','conversion','payment_evidence','reconciliation_source','party_source','party_admission','recipient_plan','cohort_guard','approval_binding','transaction_evidence','actual_objects','actual_uses','payment_budget_after','local_source_trace','local_receipt_snapshot','task_handoff','clearing_policy'];
export function reconciliationCaseDocumentStore(originals=[]){
 const documents=structuredClone(originals),ids=new Set(documents.map(d=>d.reference.documentRevisionId));if(ids.size!==documents.length)throw Error('清偿原文身份重复');
 return{documents,async add(role,body,reservedId){if(!roles.includes(role))throw Error('未知清偿办理文档角色');const id=reservedId??crypto.randomUUID();if(ids.has(id))throw Error('清偿文档ID重复');const ref={documentRevisionId:id,schemaRevisionId:'20500000-0000-4000-8000-'+String(1000+roles.indexOf(role)).padStart(12,'0'),digest:await digest(body)};ids.add(ref.documentRevisionId);documents.push({reference:ref,codec:reconciliationProfile+'.case.'+role,localSchemaRole:role,formalIssuerIssued:false,body:structuredClone(body)});return freeze(structuredClone(ref));},resolve(ref){const d=documents.find(d=>d.reference.documentRevisionId===ref?.documentRevisionId);if(!d||canonical(d.reference)!==canonical(ref))throw Error('清偿原文完整引用不符');return freeze(structuredClone(d.body));}};
}
