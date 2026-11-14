import catalog from './准确合同读核/原值接续六角色全文.json' with {type:'json'};
import {parseBirthJSON,encodeBirthJSON,deepFreeze} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
import {validateSchema} from './originalValueSchema.mjs';

const files={measurement:'modern_measurement.item.schema.json',missing:'modern_missing.item.schema.json',
  notApplicable:'modern_not_applicable.item.schema.json',choice:'sample_result_choice.request.schema.json',
  submissionInput:'result_submission.input.schema.json',consumerInput:'sample_result_consumer.input.schema.json'};
const schemas=deepFreeze(Object.fromEntries(Object.entries(files).map(([role,file])=>{
  const entries=catalog.roots.filter(e=>e.path.endsWith('/'+file));
  if(entries.length!==1)throw Error('准确原值角色来源不唯一 '+role);
  return[role,entries[0].node];
})));
export const originalValueDraftBoundary=Object.freeze({version:'LOCAL.QLT02.original-value-draft.1',
  purpose:'exact original six schema JSON drafts, not value reception or source admission',
  finite:true,standardEngine:false,sourceVerified:false,producerIssued:false,resultSetSubmitted:false,
  canonicalBytes:'local birth codec only; not an adopted formal result-input signature'});

export function decodeOriginalValueDraft(role,input){
  if(typeof role!=='string'||!Object.hasOwn(schemas,role))throw Error('未知原值草稿角色');
  const schema=schemas[role];
  // Text/UTF8 only: JSON data admission occurs before schema traversal, avoiding
  // caller getters, lossy int64 numbers, duplicate keys and fake empty values.
  const body=parseBirthJSON(input);
  const validation=validateSchema(schema,body);
  if(!validation.valid){const error=Error('原值草稿不符合准确Schema');error.validation=validation;throw error;}
  return deepFreeze({role,schemaUri:schema.$id??null,body,validation,boundary:originalValueDraftBoundary});
}

export function encodeOriginalValueDraft(role,body){
  const encoded=encodeBirthJSON(body);
  const decoded=decodeOriginalValueDraft(role,encoded.canonicalText);
  return deepFreeze({...decoded,localCanonicalText:encoded.canonicalText,localDigest:encoded.digest});
}
