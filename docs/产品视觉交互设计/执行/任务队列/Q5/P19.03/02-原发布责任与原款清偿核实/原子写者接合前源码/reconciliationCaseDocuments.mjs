import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {reconciliationProfile} from './reconciliationSources.mjs';
const roles=['published_origin','intent','source_frame','payment_budget','liability_state','scope_review','conversion','payment_evidence','reconciliation_source','party_source','party_admission','recipient_plan','cohort_guard','approval_binding'];
export function reconciliationCaseDocumentStore(originals=[]){
 const documents=structuredClone(originals),ids=new Set(documents.map(d=>d.reference.documentRevisionId));if(ids.size!==documents.length)throw Error('清偿原文身份重复');
 return{documents,async add(role,body){if(!roles.includes(role))throw Error('未知清偿办理文档角色');const ref={documentRevisionId:crypto.randomUUID(),schemaRevisionId:'19500000-0000-4000-8000-'+String(1000+roles.indexOf(role)).padStart(12,'0'),digest:await digest(body)};ids.add(ref.documentRevisionId);documents.push({reference:ref,codec:reconciliationProfile+'.case.'+role,localSchemaRole:role,formalIssuerIssued:false,body:structuredClone(body)});return freeze(structuredClone(ref));},resolve(ref){const d=documents.find(d=>d.reference.documentRevisionId===ref?.documentRevisionId);if(!d||canonical(d.reference)!==canonical(ref))throw Error('清偿原文完整引用不符');return freeze(structuredClone(d.body));}};
}
