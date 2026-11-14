import assert from 'node:assert/strict';
import {publicationBomMaterialGaps as gaps} from '../../交互原型/src/domains/engineeringBundle/localEngineeringPublicationPlan.js';
const fixed={clientLineKey:'a',quantityKind:'fixed',componentResolution:{kind:'terminal_input'}};
assert.deepEqual(gaps([fixed]),[]);
let both=gaps([{...fixed,quantityKind:'formula',componentResolution:{kind:'fixed_child_bom'}}]);assert.deepEqual(both.map(x=>x.code),['actual_formula_program_producer_required','actual_child_bom_closure_producer_required']);assert.ok(both.every(x=>x.subjectLabel==='第1项用料'&&x.nextAction));
assert.deepEqual(gaps([{...fixed,quantityKind:'unknown',componentResolution:null}]).map(x=>x.code),['bom_quantity_kind_unresolved','bom_resolution_unresolved']);
assert.equal(gaps([fixed,{...fixed,clientLineKey:'b',quantityKind:'formula'}])[0].subjectLabel,'第2项用料');
console.log('固定量不阻断，公式、子清单、未知和多行定位分别保缺口；不生成来源或发布');
