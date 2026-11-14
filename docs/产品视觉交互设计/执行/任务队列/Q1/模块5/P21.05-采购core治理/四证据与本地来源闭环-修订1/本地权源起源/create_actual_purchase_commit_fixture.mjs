// Actual protected LOCAL write setup; four originals issued, no commit until caller.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseFourFixture } from './create_actual_purchase_four_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { auditPurchaseWriteState } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWriteCodec.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalEvidenceStore.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createActualPurchaseCommitFixture() { const x = await createActualPurchaseFourFixture(), issued = x.producer.client.captureAndIssue(); assert.equal(issued.status, 'issued'); return { ...x, issued }; }
