import * as m from './subcontractDraftModel.candidate.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const results=['crossMissing','crossMeasured'].map(name=>{
 const s=m.subcontractDraftInitial(name);s.form={...s.form,priceUomId:m.subcontractDraftUnits.piece,priceBasis:'per_piece'};
 const source=m.subcontractDraftSource(s),payload=m.subcontractDraftPayload(s),gaps=m.subcontractDraftSourceGaps(s);
 return {name,sourcePriceUomId:source.agreement.priceUomId,payload,errors:m.subcontractDraftErrors(s),gaps,pass:gaps.some(x=>x.includes('协议原价单位'))};
});
const output={modelSha256:createHash('sha256').update(readFileSync(new URL('./subcontractDraftModel.candidate.mjs',import.meta.url))).digest('hex'),pass:results.every(x=>x.pass),results};
writeFileSync(new URL('./协议价单位原反例修后.json',import.meta.url),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output,null,2));if(!output.pass)process.exitCode=1;
