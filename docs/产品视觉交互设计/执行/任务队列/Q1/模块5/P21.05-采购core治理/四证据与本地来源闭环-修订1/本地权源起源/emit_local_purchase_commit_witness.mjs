import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseCommitFixture } from './create_actual_purchase_commit_fixture.mjs';
import { LOCAL_PURCHASE_FOUR_SCHEMAS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseFourEvidence.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex');
const names = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalPurchaseWriteCatalog.json',
  'coreLocalEvidenceStore.js', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js', 'coreLocalAuthorityCurrentFrame.js',
  'coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityEmploymentSource.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js', 'corePurchaseRoleRegistry.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
const x = await createActualPurchaseCommitFixture();
const response = x.f.writer.reader.commit(x.f.owner, x.prepared.token, x.producer, x.issued.evidence);
assert.equal(response.status, 'committed');
const state = x.f.writer.host.inspect(), fourJournal = x.producer.host.inspect(); assert.equal(state.stateEpoch, '1'); assert.equal(fourJournal.originals.length, 4);
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'local-purchase-complete-witness-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ purpose: 'one actual LOCAL create with complete archived four originals and16-table state for independent standard replay',
  sourcePins: pins, response, state, fourJournal, fourSchemas: LOCAL_PURCHASE_FOUR_SCHEMAS,
  trustedRootPublicKeySpkiBase64: x.f.f.x.f.x.f.publicRootKeySpkiBase64,
  limits: ['not SQL/native external parent qualification', 'not final browser workflow or entireQ1/OPS completion'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ output }));
