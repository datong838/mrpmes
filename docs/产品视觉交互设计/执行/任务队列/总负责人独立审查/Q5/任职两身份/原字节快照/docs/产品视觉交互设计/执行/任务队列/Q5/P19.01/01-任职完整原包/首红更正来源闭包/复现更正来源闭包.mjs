import * as m from './assignmentCase.mjs';
import {writeFile} from 'node:fs/promises';
const s=m.createAssignmentCase('existing'),input={...m.initialResolutionInput(s,s.assignments[0].id),action:'correct',effectiveAt:s.clock};
const prepared=await m.prepareAssignment(s,'resolve',input),after=await m.executeAssignment(s,prepared),next=await m.prepareAssignment(after,'register',m.initialAssignmentInput(after));
const target=prepared.preview.corrected;
const result={scope:'independent finding author reproduced against frozen .1',targetKnown:after.scopeCatalog.some(x=>x.departmentId===target.departmentId&&x.positionId===target.positionId),correctedSourceContainsOriginalBody:JSON.stringify(next.documents.source).includes(prepared.refs.correction.contentDigest),initial:s,input,prepared,after,nextPreparation:next};
await writeFile(new URL('首红完整模型原件.json',import.meta.url),JSON.stringify(result,null,2));console.log(JSON.stringify({targetKnown:result.targetKnown,correctedSourceContainsOriginalBody:result.correctedSourceContainsOriginalBody,recorded:after.attempts[0].status}));
